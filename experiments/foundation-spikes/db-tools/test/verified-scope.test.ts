// The chosen access path (Kysely + pg, and psycopg) against the VERIFIED business scope of D-034, i.e. the schema of the
// integrated identity experiment (identity/integrated/schema.sql), not the İP-3 set_config mechanism. Covers the İP-3/T4
// contract points that depend on the access path: isolation per request, pooled connections, errors and rollbacks,
// savepoints, forged scope, shadowing, exact decimals. Synthetic data.
// Run: node --env-file=../.env --test --test-concurrency=1 test/verified-scope.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Kysely, PostgresDialect, sql, type Transaction } from "kysely";
import pg from "pg";

interface Database {
  "ledger.business_order": { business_id: string; id: string; total: string; currency: string };
}
const { SPIKE_PG_USER: U, SPIKE_PG_PASSWORD: P, SPIKE_PG_HOST: H, SPIKE_PG_PORT: PT } = process.env;
const DB = "vscope_test", roles = ["idint_owner", "idint_app", "idint_auth"];
const url = (u: string, p: string, db = DB) => `postgres://${encodeURIComponent(u)}:${encodeURIComponent(p)}@${H}:${PT}/${db}`;
const pw = randomBytes(18).toString("base64url");
let admin: pg.Client, root: pg.Client, owner: pg.Client;
const people: Array<{ session: string; user: string; business: string; totals: string[] }> = [];

before(async () => {
  admin = new pg.Client({ connectionString: url(U!, P!, "spike_admin") }); await admin.connect();
  await admin.query("set log_statement = 'none'; set log_min_error_statement = panic");
  await admin.query(`drop database if exists ${DB} with (force)`);
  await admin.query("drop database if exists idint_test with (force)"); // same roles as the integrated experiment
  for (const r of roles) { await admin.query(`drop role if exists ${r}`); await admin.query(`create role ${r} login nosuperuser nobypassrls password '${pw}'`); }
  await admin.query(`create database ${DB} owner idint_owner`);
  owner = new pg.Client({ connectionString: url("idint_owner", pw) }); await owner.connect();
  await owner.query(readFileSync(resolve(import.meta.dirname, "../../identity/integrated/schema.sql"), "utf8"));
  await owner.query("insert into sec.policy values (true, '1 day', '1 day', '0', '1 hour', '0')");
  await owner.query("insert into sec.idp_sync (issuer, cursor_ms, last_ok) values ('synthetic', 0, now())");
  root = new pg.Client({ connectionString: url(U!, P!) }); await root.connect();
  for (let i = 0; i < 6; i++) {
    const user = (await owner.query("insert into core.app_user default values returning id")).rows[0].id, business = randomUUID(), session = randomBytes(16).toString("hex");
    await owner.query("insert into core.business values ($1, $2)", [business, `B${i}`]);
    await owner.query("insert into core.membership (user_id, business_id, role) values ($1, $2, 'owner')", [user, business]);
    await owner.query("insert into sec.session (id, user_id, issuer, auth_time, level, expires_at) values ($1, $2, 'synthetic', now(), 2, now() + interval '1 hour')", [session, user]);
    const totals = Array.from({ length: 3 + i }, () => `${randomInt(1, 1e9)}${randomInt(1, 1e9)}.${String(randomInt(1, 1e9)).padStart(9, "0")}${randomInt(1, 9)}`);
    for (const t of totals) await root.query("insert into ledger.business_order values ($1, gen_random_uuid(), $2, 'TRY')", [business, t]);
    people.push({ session, user, business, totals: totals.sort() });
  }
});
after(async () => {
  await owner?.end(); await root?.end();
  await admin.query(`drop database if exists ${DB} with (force)`);
  for (const r of roles) await admin.query(`drop role if exists ${r}`);
  await admin.end();
});

const connect = (max: number) => { const pool = new pg.Pool({ connectionString: url("idint_app", pw), max }); pool.on("error", () => {}); return new Kysely<Database>({ dialect: new PostgresDialect({ pool }) }); };
/** The shape product code would use: one transaction, the verifying function first, then typed queries. */
const inBusiness = <T>(db: Kysely<Database>, session: string, business: string, fn: (trx: Transaction<Database>) => Promise<T>): Promise<T> =>
  db.transaction().execute(async (trx) => { await sql`select sec.enter_business(${session}, ${business}::uuid)`.execute(trx); return fn(trx); });
const list = async (trx: Transaction<Database>) => (await trx.selectFrom("ledger.business_order").select(["business_id", "total"]).execute());

test("random interleaved requests on one and on four pooled connections, with errors and rollbacks in between: every request sees exactly its own rows, exact decimals", async () => {
  for (const max of [1, 4]) {
    const db = connect(max);
    try {
      let refused = 0, failed = 0;
      await Promise.all(Array.from({ length: 300 }, async () => {
        const me = people[randomInt(people.length)], kind = randomInt(5);
        if (kind === 0) { // someone else's business
          const other = people[(people.indexOf(me) + 1) % people.length];
          await assert.rejects(inBusiness(db, me.session, other.business, list), /not a member/); refused++;
        } else if (kind === 1) { // an error after the scope was set
          await assert.rejects(inBusiness(db, me.session, me.business, async (trx) => { await sql`select 1/0`.execute(trx); }), /division by zero/); failed++;
        } else if (kind === 2) { // no scope at all
          await assert.rejects(db.selectFrom("ledger.business_order").selectAll().execute(), /no verified business scope/);
        } else {
          const rows = await inBusiness(db, me.session, me.business, async (trx) => { if (kind === 3) await sql`select pg_sleep(0.002)`.execute(trx); return list(trx); });
          assert.ok(rows.every((r) => r.business_id === me.business && typeof r.total === "string"));
          assert.deepEqual(rows.map((r) => r.total).sort(), me.totals);
        }
      }));
      assert.ok(refused > 0 && failed > 0);
    } finally { await db.destroy(); }
  }
});

test("scope lifetime: ends with commit, rollback and a rolled-back savepoint; a left-over record of the same backend is not usable later", async () => {
  const c = new pg.Client({ connectionString: url("idint_app", pw) }); await c.connect();
  const [a, b] = people, count = async () => (await c.query("select count(*)::int n from ledger.business_order")).rows[0].n;
  try {
    for (const end of ["commit", "rollback"]) {
      await c.query("begin"); await c.query("select sec.enter_business($1, $2)", [a.session, a.business]);
      assert.equal(await count(), a.totals.length);
      await c.query(end);
      await assert.rejects(count(), /no verified business scope/, end);
    }
    const pid = (await c.query("select pg_backend_pid() p")).rows[0].p;
    assert.ok((await root.query("select count(*)::int n from sec.scope where pid = $1", [pid])).rows[0].n > 0, "records of finished transactions exist");
    await c.query("begin"); await assert.rejects(count(), /no verified business scope/, "a later transaction of the same backend"); await c.query("rollback");
    await c.query("begin"); await c.query("savepoint s"); await c.query("select sec.enter_business($1, $2)", [a.session, a.business]); await c.query("rollback to s");
    await assert.rejects(count(), /no verified business scope/, "rolled-back savepoint"); await c.query("rollback");
    // Changing the business inside a transaction needs its own membership check; a refused change leaves no wider access.
    await c.query("begin"); await c.query("select sec.enter_business($1, $2)", [a.session, a.business]); await c.query("savepoint s");
    await assert.rejects(c.query("select sec.enter_business($1, $2)", [a.session, b.business]), /not a member/); await c.query("rollback to s");
    assert.equal(await count(), a.totals.length); await c.query("rollback");
  } finally { await c.end(); }
});

test("the runtime role cannot widen its access: scope table, settings, roles, shadowing objects, writes into another business", async () => {
  const c = new pg.Client({ connectionString: url("idint_app", pw) }); await c.connect();
  const [a, b] = people, refuse = async (q: string, re: RegExp, v: unknown[] = []) => { await c.query("savepoint r"); await assert.rejects(c.query(q, v), re, q); await c.query("rollback to r"); };
  try {
    await c.query("begin"); await c.query("select sec.enter_business($1, $2)", [a.session, a.business]);
    const denied = /permission denied|must be owner|must be able to SET ROLE|not permitted/;
    for (const q of ["insert into sec.scope values (pg_backend_pid(), pg_current_xact_id(), gen_random_uuid(), 'x')", "update sec.scope set business_id = gen_random_uuid()", "delete from sec.scope", "truncate sec.scope", "select * from sec.scope",
      "select * from sec.session", "select * from sec.api_key", "update core.membership set role = 'owner'", "insert into core.identity_link values ('i', 's', gen_random_uuid())", "alter table ledger.business_order disable row level security",
      "alter table ledger.business_order no force row level security", "drop policy business_order_isolation on ledger.business_order", "truncate ledger.business_order", "set role idint_owner", "set session authorization idint_owner",
      "create table ledger.x (a int)", "create function sec.x() returns int language sql as 'select 1'", "delete from ledger.business_order", "update ledger.business_order set total = 0",
      "select sec.open_session('x', 'i', 's', 'x', now(), 3, '1 hour')", "create schema evil"]) await refuse(q, denied);
    await refuse("insert into ledger.business_order values ($1, gen_random_uuid(), 1, 'TRY')", /row-level security/, [b.business]);
    await c.query("savepoint r"); await c.query("set local row_security = off");
    await assert.rejects(c.query("select * from ledger.business_order"), /would be affected by row-level security/); await c.query("rollback to r");
    // Temporary objects with the names used inside the verifying functions do not shadow them.
    await c.query("create temp table scope (pid int, xid xid8, business_id uuid, actor text)"); await c.query("create temp table membership (user_id uuid, business_id uuid, role text, active boolean)");
    await c.query("insert into scope values (pg_backend_pid(), pg_current_xact_id(), $1, 'x')", [b.business]);
    await c.query("set local search_path = pg_temp, sec, core, ledger");
    const rows = (await c.query("select distinct business_id from ledger.business_order")).rows;
    assert.deepEqual(rows, [{ business_id: a.business }]);
    // Hints in settings have no effect.
    for (const k of ["app.business_id", "app.user_id", "sec.business"]) await c.query("select set_config($1, $2, true)", [k, b.business]);
    assert.deepEqual((await c.query("select distinct business_id from ledger.business_order")).rows, [{ business_id: a.business }]);
    await c.query("rollback");
  } finally { await c.end(); }
});

test("revocation is judged inside the same transaction as the data: revoked, expired, low-level, blocked and stale-lease sessions are refused through Kysely", async () => {
  const db = connect(2), me = people[2], go = () => inBusiness(db, me.session, me.business, list);
  try {
    assert.equal((await go()).length, me.totals.length);
    const cases: Array<[string, string, RegExp]> = [
      ["update sec.session set revoked_at = now() where id = $1", "update sec.session set revoked_at = null where id = $1", /session not valid/],
      ["update sec.session set expires_at = now() where id = $1", "update sec.session set expires_at = now() + interval '1 hour' where id = $1", /session not valid/],
      ["update sec.session set level = 1 where id = $1", "update sec.session set level = 2 where id = $1", /session not valid/],
      ["insert into sec.account_state (user_id, blocks) select user_id, '{incident}' from sec.session where id = $1", "delete from sec.account_state where user_id = (select user_id from sec.session where id = $1)", /session not valid/],
    ];
    for (const [off, on, re] of cases) { await owner.query(off, [me.session]); await assert.rejects(go(), re, off); await owner.query(on, [me.session]); assert.equal((await go()).length, me.totals.length); }
    await owner.query("update sec.idp_sync set last_ok = now() - interval '2 days'"); await assert.rejects(go(), /not confirmed recently/); await owner.query("update sec.idp_sync set last_ok = now()");
  } finally { await db.destroy(); }
});

test("catalog: every table with business_id in the data schema is forced, has exactly the sanctioned policy, and the verifying functions are safe", async () => {
  const t = (await root.query(`select c.relname, c.relrowsecurity and c.relforcerowsecurity forced, (select array_agg(pg_get_expr(p.polqual, p.polrelid)) from pg_policy p where p.polrelid = c.oid) pol,
      has_table_privilege('idint_app', c.oid, 'TRUNCATE') or has_table_privilege('idint_app', c.oid, 'TRIGGER') or has_table_privilege('idint_app', c.oid, 'REFERENCES') risky
    from pg_class c join pg_attribute a on a.attrelid = c.oid and a.attname = 'business_id' where c.relnamespace = 'ledger'::regnamespace and c.relkind = 'r'`)).rows;
  assert.ok(t.length >= 2);
  for (const r of t) assert.deepEqual([r.forced, r.pol, r.risky], [true, ["(business_id = ( SELECT sec.current_business() AS current_business))"], false], r.relname);
  const fns = (await root.query(`select p.oid::regprocedure::text f, p.proconfig c, r.rolsuper or r.rolbypassrls strong, has_function_privilege('public', p.oid, 'execute') pub
    from pg_proc p join pg_roles r on r.oid = p.proowner where p.prosecdef and p.pronamespace in ('sec'::regnamespace, 'core'::regnamespace)`)).rows;
  assert.ok(fns.length >= 8);
  for (const r of fns) assert.deepEqual([r.c, r.strong, r.pub], [["search_path=pg_catalog, pg_temp"], false, false], r.f);
  assert.equal((await root.query("select count(*)::int n from pg_auth_members m join pg_roles r on r.oid = m.member where r.rolname in ('idint_app', 'idint_auth')")).rows[0].n, 0);
});

test("psycopg uses the same contract: own rows as Decimal, no scope → error, another business → error", () => {
  const me = people[3], other = people[4];
  const code = `
import json, os, psycopg
from decimal import Decimal
with psycopg.connect(os.environ["VS_URL"]) as c:
    with c.transaction():
        c.execute("select sec.enter_business(%s, %s)", (os.environ["VS_S"], os.environ["VS_B"]))
        rows = c.execute("select business_id::text, total from ledger.business_order").fetchall()
        assert all(isinstance(t, Decimal) for _, t in rows)
    def refused(*steps):
        try:
            with c.transaction():
                for q, v in steps: c.execute(q, v)
        except psycopg.Error as e: return str(e).splitlines()[0]
        return "accepted"
    print(json.dumps({"rows": sorted(str(t) for _, t in rows), "own": all(b == os.environ["VS_B"] for b, _ in rows),
      "none": refused(("select * from ledger.business_order", None)), "other": refused(("select sec.enter_business(%s, %s)", (os.environ["VS_S"], os.environ["VS_O"])))}))
`;
  const out = JSON.parse(execFileSync("uv", ["run", "--project", resolve(import.meta.dirname, "../py"), "python", "-c", code], { encoding: "utf8", env: { ...process.env, VS_URL: url("idint_app", pw), VS_S: me.session, VS_B: me.business, VS_O: other.business } }));
  assert.deepEqual([out.rows, out.own], [me.totals, true]);
  assert.match(out.none, /no verified business scope/); assert.match(out.other, /not a member/);
});
