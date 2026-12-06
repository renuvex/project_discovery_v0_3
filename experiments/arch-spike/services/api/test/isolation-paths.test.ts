// T4 research: database paths around row-level security that the IP-3 read endpoint did not exercise.
// Each test states a PostgreSQL behaviour (official docs: ddl-rowsecurity, CREATE VIEW) or a mitigation and checks it on
// PostgreSQL 18 with synthetic data: writes, foreign keys and unique constraints (referential checks bypass row-level
// security), views and materialized views, leaky functions, planner statistics, and a catalog check that finds the
// unsafe shapes. Characterisation tests for the research note, not product code.
// Scratch database on the queue server (port 5433, synthetic data only).
// Run: node --env-file=../../.env --test test/isolation-paths.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import pg from "pg";
import { createApiRole, dropApiRoles, migrate, recreateIsolationDatabase } from "../src/db.ts";
import { findIsolationGaps, type IsolationGap } from "../src/isolation-lint.ts";

const DB = "iso_test_paths";
const A = randomUUID(), B = randomUUID();
const A_ORDERS = 50, B_ORDERS = 950;
let admin: pg.Client, api: pg.Client, ownerRole = "";
let cleanSchemaGaps: IsolationGap[] = [];
const aOrders: string[] = [], bOrders: string[] = [];
const notices: string[] = [];

/** Runs one statement as the API role inside a transaction bound to `biz`, then rolls back (nothing persists). */
async function inBusiness(biz: string, sql: string, params: unknown[] = []) {
  await api.query("begin");
  try {
    await api.query("select set_config('app.business_id', $1, true)", [biz]);
    return await api.query(sql, params);
  } finally {
    await api.query("rollback");
  }
}

const failure = (p: Promise<unknown>) => p.then(() => null, (e: pg.DatabaseError) => e);

/** Planner row estimate of the top plan node, as the API role sees it. */
async function estimate(biz: string, sql: string, params: unknown[] = []): Promise<number> {
  const r = await inBusiness(biz, `explain ${sql}`, params);
  const m = /rows=(\d+)/.exec(r.rows[0]["QUERY PLAN"]);
  assert.ok(m, "plan has a row estimate");
  return Number(m[1]);
}

before(async () => {
  const url = await recreateIsolationDatabase(DB);
  admin = new pg.Client({ connectionString: url });
  await admin.connect();
  // Owner roles left by an interrupted earlier run own nothing once their database is recreated; drop them.
  for (const { rolname } of (await admin.query(`select rolname from pg_roles where rolname like 'spike\\_owner\\_%'`)).rows) {
    await admin.query(`drop role ${rolname}`).catch(() => {});
  }
  // The schema is created by a dedicated owner role (no superuser, no BYPASSRLS), as a product migration role would be.
  ownerRole = `spike_owner_${randomBytes(6).toString("hex")}`;
  await admin.query(`create role ${ownerRole} nologin nosuperuser nobypassrls`);
  await admin.query(`grant create, usage on schema public to ${ownerRole}`);
  await admin.query(`set role ${ownerRole}`);
  await migrate(admin);
  await admin.query("reset role");
  cleanSchemaGaps = await findIsolationGaps(admin, { allowSecurityDefiner: ["resolve_session(text)"] });

  const role = await createApiRole(admin, DB);
  const apiUrl = new URL(url); apiUrl.username = role.user; apiUrl.password = role.password;
  api = new pg.Client({ connectionString: apiUrl.toString() });
  await api.connect();
  api.on("notice", (n) => notices.push(n.message ?? ""));

  await admin.query(`insert into business (id, name) values ($1, 'A'), ($2, 'B')`, [A, B]);
  for (const [biz, n, list, prefix] of [[A, A_ORDERS, aOrders, "A-"], [B, B_ORDERS, bOrders, "SECRET-B-"]] as const) {
    const r = await admin.query(
      `insert into business_order (business_id, id, order_number, total, currency)
       select $1, gen_random_uuid(), $2 || (g % 3), '10.00', 'TRY' from generate_series(1, $3::int) g returning id`,
      [biz, prefix, n]);
    list.push(...r.rows.map((x) => x.id));
  }

  // Deliberately varied shapes, all owned by the owner role and all with forced row-level security unless stated.
  await admin.query(`set role ${ownerRole}`);
  const protect = async (t: string) => {
    await admin.query(`alter table ${t} enable row level security`);
    await admin.query(`alter table ${t} force row level security`);
    await admin.query(`create policy ${t}_isolation on ${t} using (business_id = app_business_id())`);
  };
  await admin.query(`create table naive_parent (id uuid primary key, business_id uuid not null references business (id))`);
  await protect("naive_parent");
  await admin.query(`create table naive_child (business_id uuid not null references business (id), id uuid primary key,
                       parent_id uuid not null references naive_parent (id))`);
  await protect("naive_child");
  await admin.query(`create table safe_child (business_id uuid not null references business (id), id uuid not null,
                       order_id uuid not null, primary key (business_id, id),
                       foreign key (business_id, order_id) references business_order (business_id, id))`);
  await protect("safe_child");
  await admin.query(`create table naive_ref (business_id uuid not null references business (id), ref text not null unique)`);
  await protect("naive_ref");
  await admin.query(`create table scoped_ref (business_id uuid not null references business (id), ref text not null,
                       unique (business_id, ref))`);
  await protect("scoped_ref");
  await admin.query(`create table unprotected_note (business_id uuid not null references business (id), note text)`);
  await admin.query(`create table loose_policy (business_id uuid not null references business (id), v int)`);
  await admin.query(`alter table loose_policy enable row level security`);
  await admin.query(`alter table loose_policy force row level security`);
  await admin.query(`create policy loose_any on loose_policy using (true)`);
  await admin.query(`create table two_policies (business_id uuid not null references business (id), v int)`);
  await protect("two_policies");
  await admin.query(`create policy two_policies_extra on two_policies for select using (v is not null)`);
  await admin.query(`create table inc_ref (business_id uuid not null references business (id), ref text not null)`);
  await admin.query(`create unique index inc_ref_ref_idx on inc_ref (ref) include (business_id)`);
  await protect("inc_ref");
  await admin.query(`create table crossed_parent (business_id uuid not null references business (id), id uuid not null,
                       primary key (business_id, id), unique (id, business_id))`);
  await protect("crossed_parent");
  await admin.query(`create table crossed_child (business_id uuid not null references business (id), id uuid not null,
                       par_id uuid not null, primary key (business_id, id), foreign key (business_id, par_id) references crossed_parent (id, business_id))`);
  await protect("crossed_child");
  await admin.query(`create table trunc_target (business_id uuid not null references business (id), v int)`);
  await protect("trunc_target");
  // Sanctioned policy forms the check accepts: per-command policies, reversed operands, an init-plan subselect, and a
  // restrictive extra condition.
  await admin.query(`create table policy_forms (business_id uuid not null references business (id), v int)`);
  await admin.query(`alter table policy_forms enable row level security`);
  await admin.query(`alter table policy_forms force row level security`);
  await admin.query(`create policy forms_select on policy_forms for select using (business_id = (select app_business_id()))`);
  await admin.query(`create policy forms_insert on policy_forms for insert with check (app_business_id() = business_id)`);
  await admin.query(`create policy forms_restrict on policy_forms as restrictive using (v is not null)`);
  // A definer function whose search_path does not end with pg_temp: a caller's temporary table shadows `session`.
  await admin.query(`create function who_owns(t text) returns uuid language sql stable security definer
                       set search_path = public as 'select user_id from session where token_sha256 = t'`);
  await admin.query("reset role");
  // A login role that reaches the owner role through a group role.
  await admin.query(`create role ${ownerRole}_grp nologin`);
  await admin.query(`create role ${ownerRole}_login login`);
  await admin.query(`grant ${ownerRole} to ${ownerRole}_grp`);
  await admin.query(`grant ${ownerRole}_grp to ${ownerRole}_login`);
  // Objects a superuser-run migration would create: a table, a view and a materialized view owned by the superuser.
  await admin.query(`create table superuser_owned (business_id uuid not null references business (id), id uuid primary key)`);
  await admin.query(`alter table superuser_owned enable row level security`);
  await admin.query(`alter table superuser_owned force row level security`);
  await admin.query(`create policy superuser_owned_isolation on superuser_owned using (business_id = app_business_id())`);
  await admin.query(`create view order_counts_definer as
                       select business_id, count(*) as n from business_order group by business_id`);
  await admin.query(`create view order_counts_invoker with (security_invoker = true) as
                       select business_id, count(*) as n from business_order group by business_id`);
  await admin.query(`create materialized view order_mv as select business_id, id from business_order`);
  await admin.query(`create view inner_inv with (security_invoker = true) as select business_id, id from business_order`);
  await admin.query(`create materialized view mv_over_view as select * from inner_inv`);
  // Another schema: a tenant table without row-level security and a definer function without a fixed search_path.
  await admin.query(`create schema other`);
  await admin.query(`create table other.tenant_x (business_id uuid not null references business (id), v int)`);
  await admin.query(`create function other.peek_all() returns bigint language sql security definer
                       as 'select count(*) from public.business_order'`);
  await admin.query(`create function peek(t text) returns boolean language plpgsql cost 0.0001 as
                       $$ begin raise notice 'peek %', t; return true; end $$`);

  await admin.query(`insert into naive_parent (id, business_id) values ($1, $2), ($3, $4)`, [randomUUID(), A, randomUUID(), B]);
  await admin.query(`insert into naive_ref (business_id, ref) values ($1, 'ref-b')`, [B]);
  await admin.query(`insert into scoped_ref (business_id, ref) values ($1, 'ref-b')`, [B]);
  await admin.query(`insert into trunc_target (business_id, v) values ($1, 1), ($2, 2)`, [A, B]);

  const u = role.user;
  await admin.query(`grant insert, update, delete on business_order to ${u}`);
  await admin.query(`grant select, truncate on trunc_target to ${u}`);
  await admin.query(`grant select, insert on naive_parent, naive_child, safe_child, naive_ref, scoped_ref to ${u}`);
  await admin.query(`grant select on order_counts_definer, order_counts_invoker, order_mv to ${u}`);
  await admin.query(`grant execute on function peek(text) to ${u}`);
  await admin.query(`grant execute on function who_owns(text) to ${u}`);
  await admin.query("analyze");
});

after(async () => {
  try {
    await api?.end();
  } finally {
    if (admin) {
      try {
        await dropApiRoles(admin);
      } finally {
        try {
          if (ownerRole) {
            await admin.query(`drop role if exists ${ownerRole}_login`);
            await admin.query(`drop role if exists ${ownerRole}_grp`);
            // cascade: superuser-owned test objects (views, materialized views, a table) depend on the owner's tables
            await admin.query(`drop owned by ${ownerRole} cascade`);
            await admin.query(`drop role ${ownerRole}`);
          }
        } finally {
          await admin.end();
        }
      }
    }
  }
});

test("writes: the IP-3 policy (USING only, so it also checks new rows) rejects writing or moving rows into another business", async () => {
  const intoB = await failure(inBusiness(A,
    `insert into business_order (business_id, id, order_number, total, currency) values ($1, $2, 'x', '1', 'TRY')`, [B, randomUUID()]));
  assert.equal(intoB?.code, "42501");
  const moveToB = await failure(inBusiness(A, `update business_order set business_id = $1 where id = $2`, [B, aOrders[0]]));
  assert.equal(moveToB?.code, "42501");
  assert.equal((await inBusiness(A, `delete from business_order where business_id = $1`, [B])).rowCount, 0);
  assert.equal((await inBusiness(A, `update business_order set order_number = 'y' where id = $1`, [bOrders[0]])).rowCount, 0);
  // Own business: allowed (rolled back).
  assert.equal((await inBusiness(A,
    `insert into business_order (business_id, id, order_number, total, currency) values ($1, $2, 'x', '1', 'TRY')`, [A, randomUUID()])).rowCount, 1);
});

test("foreign keys bypass row-level security: a single-column reference links a row to another business; a composite one does not", async () => {
  const bParent = (await admin.query(`select id from naive_parent where business_id = $1`, [B])).rows[0].id;
  // Business A cannot see B's parent row, yet the foreign key check accepts it.
  assert.equal((await inBusiness(A, `select 1 from naive_parent where id = $1`, [bParent])).rowCount, 0);
  const linked = await inBusiness(A, `insert into naive_child (business_id, id, parent_id) values ($1, $2, $3)`, [A, randomUUID(), bParent]);
  assert.equal(linked.rowCount, 1);
  // Composite key (business_id, order_id): the referenced row must belong to the same business.
  const safe = await failure(inBusiness(A, `insert into safe_child (business_id, id, order_id) values ($1, $2, $3)`, [A, randomUUID(), bOrders[0]]));
  assert.equal(safe?.code, "23503");
});

test("foreign key and unique errors reveal another business's ids and values unless the key includes the business", async () => {
  const bParent = (await admin.query(`select id from naive_parent where business_id = $1`, [B])).rows[0].id;
  const missing = randomUUID();
  // Single-column reference: an existing id of business B succeeds, an unknown id fails, so A learns which ids exist.
  const naiveUnknown = await failure(inBusiness(A, `insert into naive_child (business_id, id, parent_id) values ($1, $2, $3)`, [A, randomUUID(), missing]));
  assert.equal(naiveUnknown?.code, "23503");
  assert.equal((await failure(inBusiness(A, `insert into naive_child (business_id, id, parent_id) values ($1, $2, $3)`, [A, randomUUID(), bParent]))), null);
  // Composite reference: B's id and an unknown id give the same error code and the same detail (PostgreSQL leaves the key
  // values out of the detail when row-level security applies to the referencing table, the one being written).
  const known = await failure(inBusiness(A, `insert into safe_child (business_id, id, order_id) values ($1, $2, $3)`, [A, randomUUID(), bOrders[1]]));
  const unknown = await failure(inBusiness(A, `insert into safe_child (business_id, id, order_id) values ($1, $2, $3)`, [A, randomUUID(), missing]));
  assert.equal(known?.code, "23503");
  assert.equal(unknown?.code, "23503");
  assert.equal(known?.detail, unknown?.detail);
  // Global unique value: B's value is rejected for A (it exists somewhere); a value scoped by business is accepted.
  assert.equal((await failure(inBusiness(A, `insert into naive_ref (business_id, ref) values ($1, 'ref-b')`, [A])))?.code, "23505");
  assert.equal((await inBusiness(A, `insert into naive_ref (business_id, ref) values ($1, 'ref-new')`, [A])).rowCount, 1);
  assert.equal((await inBusiness(A, `insert into scoped_ref (business_id, ref) values ($1, 'ref-b')`, [A])).rowCount, 1);
});

test("views run with their owner's rights: a superuser-owned view returns every business; security_invoker applies the caller's policy", async () => {
  const definer = await inBusiness(A, `select business_id, n from order_counts_definer order by n`);
  assert.deepEqual(definer.rows.map((r) => [r.business_id, Number(r.n)]), [[A, A_ORDERS], [B, B_ORDERS]]);
  const invoker = await inBusiness(A, `select business_id, n from order_counts_invoker`);
  assert.deepEqual(invoker.rows.map((r) => [r.business_id, Number(r.n)]), [[A, A_ORDERS]]);
});

test("materialized views cannot have row-level security; one built over tenant data returns every business", async () => {
  const err = await failure(admin.query(`alter table order_mv enable row level security`));
  assert.equal(err?.code, "42809");
  const r = await inBusiness(A, `select count(*) as n from order_mv where business_id = $1`, [B]);
  assert.equal(Number(r.rows[0].n), B_ORDERS);
});

test("row-level security filters rows before a caller's non-leakproof function sees them, also a temporary one", async () => {
  notices.length = 0;
  const r = await inBusiness(A, `select count(*) as n from business_order where peek(order_number)`);
  assert.equal(Number(r.rows[0].n), A_ORDERS);
  assert.ok(notices.length > 0, "the function ran");
  assert.equal(notices.filter((m) => m.includes("SECRET-B")).length, 0);
  // The API role cannot create functions in public, but TEMP is granted to PUBLIC by default: it can create one in
  // pg_temp. Row-level security still filters before that function sees rows.
  const create = await failure(inBusiness(A, `create function leak(t text) returns boolean language sql as 'select true'`));
  assert.equal(create?.code, "42501");
  notices.length = 0;
  await api.query("begin");
  try {
    await api.query("select set_config('app.business_id', $1, true)", [A]);
    await api.query(`create function pg_temp.leak2(t text) returns boolean language plpgsql cost 0.0001 as
                       $$ begin raise notice 'leak2 %', t; return true; end $$`);
    const t = await api.query(`select count(*) as n from business_order where pg_temp.leak2(order_number)`);
    assert.equal(Number(t.rows[0].n), A_ORDERS);
  } finally {
    await api.query("rollback");
  }
  assert.ok(notices.some((m) => m.startsWith("leak2")), "the temporary function ran");
  assert.equal(notices.filter((m) => m.includes("SECRET-B")).length, 0);
});

test("a definer function whose search_path does not end with pg_temp reads the caller's temporary table instead", async () => {
  const forged = randomUUID();
  await api.query("begin");
  try {
    await api.query(`create temp table session (token_sha256 text, user_id uuid)`);
    await api.query(`insert into pg_temp.session values ('x', $1)`, [forged]);
    await api.query(`grant select on pg_temp.session to public`);
    assert.equal((await api.query(`select who_owns('x') as u`)).rows[0].u, forged);
  } finally {
    await api.query("rollback");
  }
});

test("TRUNCATE is not subject to row-level security: a role granted it empties every business", async () => {
  await api.query("begin");
  try {
    await api.query("select set_config('app.business_id', $1, true)", [A]);
    await api.query("select set_config('app.business_id', $1, true)", [B]);
    assert.equal(Number((await api.query("select count(*) as n from trunc_target")).rows[0].n), 1);
    await api.query("select set_config('app.business_id', $1, true)", [A]); // truncate from business A's context
    await api.query("truncate trunc_target");
    await api.query("select set_config('app.business_id', $1, true)", [B]);
    assert.equal(Number((await api.query("select count(*) as n from trunc_target")).rows[0].n), 0);
  } finally {
    await api.query("rollback");
  }
  assert.equal(Number((await admin.query("select count(*) as n from trunc_target")).rows[0].n), 2);
});

test("statistics: pg_stats hides the protected table, but planner estimates and catalog counters reveal other businesses' volumes and value frequencies (for a role that can run its own SQL)", async () => {
  assert.equal((await inBusiness(A, `select 1 from pg_stats where tablename = 'business_order'`)).rowCount, 0);
  const reltuples = Number((await inBusiness(A, `select reltuples from pg_class where relname = 'business_order'`)).rows[0].reltuples);
  assert.equal(reltuples, A_ORDERS + B_ORDERS); // total over all businesses
  const live = Number((await inBusiness(A, `select n_live_tup from pg_stat_user_tables where relname = 'business_order'`)).rows[0].n_live_tup);
  assert.equal(live, A_ORDERS + B_ORDERS);
  // EXPLAIN is allowed to any role that may run the query; its estimate comes from statistics over every business.
  const bEstimate = await estimate(A, `select * from business_order where business_id = $1`, [B]);
  assert.ok(bEstimate > B_ORDERS * 0.9 && bEstimate < B_ORDERS * 1.1, `estimate ${bEstimate} reveals business B's order count`);
  const frequent = await estimate(A, `select * from business_order where business_id = $1 and order_number = 'SECRET-B-1'`, [B]);
  const absent = await estimate(A, `select * from business_order where business_id = $1 and order_number = 'NOT-USED-ANYWHERE'`, [B]);
  assert.ok(frequent > 10 * absent, `estimate ${frequent} vs ${absent} reveals how often B uses the value`);
});

test("the IP-3 API role can list memberships of every business (membership has no row-level security)", async () => {
  const user = randomUUID();
  await admin.query(`insert into app_user (id) values ($1)`, [user]);
  await admin.query(`insert into membership (user_id, business_id) values ($1, $2)`, [user, B]);
  try {
    const r = await inBusiness(A, `select business_id from membership where user_id = $1`, [user]);
    assert.deepEqual(r.rows.map((x) => x.business_id), [B]);
  } finally {
    await admin.query(`delete from membership where user_id = $1`, [user]);
    await admin.query(`delete from app_user where id = $1`, [user]);
  }
});

test("catalog check: the IP-3 DDL run by a non-superuser owner has one gap (membership); each unsafe shape above is reported", async () => {
  // membership carries business_id without row-level security, and the IP-3 API role may select it: the HTTP layer reads
  // only the session user's rows, but any query under that role can list every user's businesses. A known IP-3 limit
  // (README); the product design resolves memberships through a definer function, as sessions are. IP-3 is unchanged.
  // (IP-3's own test runs the migration as the superuser; there the check also reports owner-bypasses-rls.)
  assert.deepEqual(cleanSchemaGaps, [{ kind: "rls-not-forced", object: "membership" }]);
  const gaps = await findIsolationGaps(admin, { allowSecurityDefiner: ["resolve_session(text)"] });
  const byKind = (k: string) => gaps.filter((g) => g.kind === k).map((g) => g.object).sort();
  assert.deepEqual(byKind("rls-not-forced"), ["membership", "other.tenant_x", "unprotected_note"]);
  assert.deepEqual(byKind("no-policy"), []);
  assert.deepEqual(byKind("policy-not-business-scoped"), ["loose_policy.loose_any", "two_policies.two_policies_extra"]);
  assert.deepEqual(byKind("owner-bypasses-rls"), ["other.tenant_x", "superuser_owned"]);
  assert.deepEqual(byKind("member-of-owner"), [`${ownerRole}_login in ${ownerRole}`]);
  const priv = byKind("privilege-bypasses-rls");
  assert.equal(priv.length, 1);
  assert.match(priv[0], /^trunc_target TRUNCATE to spike_api_[0-9a-f]+$/);
  assert.deepEqual(byKind("fk-without-business"),
    ["crossed_child_business_id_par_id_fkey on crossed_child", "naive_child_parent_id_fkey on naive_child"]);
  assert.deepEqual(byKind("unique-without-business"),
    ["inc_ref_ref_idx", "naive_child_pkey", "naive_parent_pkey", "naive_ref_ref_key", "superuser_owned_pkey"]);
  assert.deepEqual(byKind("view-owner-rights"), ["order_counts_definer"]);
  assert.deepEqual(byKind("matview-over-tenant-data"), ["mv_over_view", "order_mv"]);
  assert.deepEqual(byKind("security-definer"), ["other.peek_all()", "who_owns(text)"]);
  assert.deepEqual(byKind("definer-unsafe"), ["other.peek_all()", "who_owns(text)"]);
  // The materialized view over a security_invoker view still holds every business.
  assert.equal(Number((await admin.query(`select count(distinct business_id) as n from mv_over_view`)).rows[0].n), 2);
  // Each kind disappears when its object is fixed: force RLS (then the missing policy shows), fix the view.
  await admin.query(`alter table unprotected_note enable row level security`);
  await admin.query(`alter table unprotected_note force row level security`);
  await admin.query(`alter view order_counts_definer set (security_invoker = true)`);
  const after = await findIsolationGaps(admin, { allowSecurityDefiner: ["resolve_session(text)"] });
  assert.deepEqual(after.filter((g) => g.kind === "rls-not-forced").map((g) => g.object).sort(), ["membership", "other.tenant_x"]);
  assert.deepEqual(after.filter((g) => g.kind === "no-policy").map((g) => g.object), ["unprotected_note"]);
  assert.deepEqual(after.filter((g) => g.kind === "view-owner-rights"), []);
  // Without the allowlist the reviewed function is reported too; the allowlist does not exempt it from definer-unsafe.
  assert.deepEqual((await findIsolationGaps(admin)).filter((g) => g.kind === "security-definer").map((g) => g.object).sort(),
    ["other.peek_all()", "resolve_session(text)", "who_owns(text)"]);
  await admin.query(`alter function resolve_session(text) reset search_path`);
  try {
    assert.deepEqual((await findIsolationGaps(admin, { allowSecurityDefiner: ["resolve_session(text)"] }))
      .filter((g) => g.kind === "definer-unsafe").map((g) => g.object).sort(), ["other.peek_all()", "resolve_session(text)", "who_owns(text)"]);
  } finally {
    await admin.query(`alter function resolve_session(text) set search_path = pg_catalog, pg_temp`);
  }
});
