// Migration safety check prototype (CI gate around dbmate): negative tests for the static scanner, approval binding,
// the dynamic shadow-database diff, transaction:false recovery, failed-migration rerun and the mandatory lock.
// Run: node --env-file=../.env --test --test-concurrency=1 test/guard.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import pg from "pg";
import { recreate, type Env } from "../src/setup.ts";
import { catalogSnapshot, classify, dataSnapshot, diffSnapshots, scanSql, sha256, staticCheck, uncovered, type Approvals, type Kind } from "../src/migration-guard.ts";
import { buildArgs, guardedUp } from "../src/guarded-migrate.ts";

const BASE = resolve(import.meta.dirname, "../db/migrations");
const mig = (body: string, header = "-- migrate:up") => `${header}\n${body}\n\n-- migrate:down\n`;
const kinds = (sql: string, header?: string) => new Set(classify("20990101000001_x.sql", mig(sql, header)).map((f) => f.kind));
const rules = (sql: string) => classify("20990101000001_x.sql", mig(sql)).map((f) => f.rule);

// --- static scanner -------------------------------------------------------------------------------------------

test("static: destructive statements are found in any spelling, with comments in between and quoted identifiers", () => {
  for (const sql of [
    "drop table ledger.business_order;",
    "DrOp   /* hidden */ TABLE ledger.business_order;",
    "DROP/* a /* nested */ comment */TABLE x;",
    "drop\n-- line comment\ntable x;",
    'ALTER TABLE "Ledger"."Business_Order" DROP COLUMN note;',
    "alter table ledger.business_order drop note;",              // COLUMN keyword is optional
    "alter table ledger.business_order alter column total type int using total::int;",
    "alter table ledger.business_order alter total set data type int;",
    "truncate ledger.business_order;",
    "alter table ledger.business_order rename to orders;",
    "alter table ledger.business_order drop constraint business_order_pkey;",
  ]) assert.ok(kinds(sql).has("destructive"), sql);
});

test("static: keywords inside comments, string literals and quoted identifiers are not statements", () => {
  for (const sql of [
    "-- drop table ledger.business_order\ncreate table ledger.t (id int);",
    "/* truncate x; */ create table ledger.t (id int);",
    "insert into ledger.t values ('drop table x; truncate y');",
    'create table ledger."drop table x" (id int);',
    "alter table ledger.t alter column c drop default;",
    "alter table ledger.t alter column c drop not null;",
  ]) {
    const k = kinds(sql);
    assert.ok(!k.has("destructive") && !k.has("unknown"), `${sql} -> ${[...k]}`);
  }
});

test("static: security changes are found (RLS, policy, grant, role, definer, default privileges, owner, search_path, views)", () => {
  for (const sql of [
    "alter table ledger.business_order no force row level security;",
    "alter table ledger.business_order disable row level security;",
    "create policy p on ledger.business_order using (true);",
    "drop policy business_order_isolation on ledger.business_order;",
    "grant select on ledger.business_order to public;",
    "revoke all on ledger.business_order from dbt_app;",
    "alter role dbt_app bypassrls;",
    "create function ledger.f() returns int language sql security definer as $$ select 1 $$;",
    "alter function ledger.f() security definer;",
    "alter default privileges in schema ledger grant select on tables to public;",
    "alter table ledger.business_order owner to dbt_app;",
    "create or replace function sec.app_business_id() returns uuid language sql as $$ select null::uuid $$;",
    "create view ledger.v as select * from ledger.business_order;",
    "create trigger t before insert on ledger.business_order for each row execute function ledger.f();",
    "set role dbt_owner;",
  ]) assert.ok(kinds(sql).has("security"), sql);
});

test("static: dynamic SQL is reported as unanalysable, and dangerous statements inside bodies are reported too", () => {
  const doBlock = "do $$ begin execute 'drop table ledger.business_order'; end $$;";
  assert.ok(kinds(doBlock).has("dynamic"));
  assert.ok(rules(doBlock).includes("execute-in-body"));
  const tagged = "do $body$ begin execute format('drop table %I', 'x'); end $body$;";
  assert.ok(kinds(tagged).has("dynamic"));
  const fnBody = "create function ledger.wipe() returns void language sql as $$ truncate ledger.business_order $$;";
  assert.ok(rules(fnBody).includes("in-body:truncate"), "a destructive statement in a function body is reported");
  assert.ok(kinds("call ledger.p();").has("dynamic"));
});

test("static: default deny — an unrecognised statement needs approval", () => {
  assert.ok(kinds("select ledger.some_function();").has("unknown"));
  assert.ok(kinds("cluster ledger.business_order;").has("unknown"));
  assert.ok(kinds("vacuum full ledger.business_order;").has("unknown"));
  const safe = kinds("create table ledger.t (id int primary key); create index on ledger.t (id); alter table ledger.t add column c text; comment on table ledger.t is 'x'; set lock_timeout = '5s';");
  assert.equal(safe.size, 0, [...safe].join(","));
});

test("static: transaction:false is rejected by default; only re-runnable statements can be approved, with a recovery contract", () => {
  const h = "-- migrate:up transaction:false";
  assert.ok(kinds("create index concurrently if not exists i on ledger.t (id);", h).has("nontransactional"));
  const bad = classify("20990101000002_x.sql", mig("create index concurrently i on ledger.t (id);", h)); // no IF NOT EXISTS
  assert.ok(bad.some((f) => f.rule === "statement-not-rerunnable"));
  const text = mig("create index concurrently if not exists i on ledger.t (id);", h);
  const f = classify("20990101000003_x.sql", text);
  const base = { sha256: sha256(text), kinds: ["nontransactional"] as Kind[], approver: "reviewer", reason: "large table index" };
  assert.equal(uncovered(f, { "20990101000003": base }, { "20990101000003": text }).length, 1, "approval without a recovery contract is not enough");
  assert.equal(uncovered(f, { "20990101000003": { ...base, recovery: "IF NOT EXISTS; rerun after interruption; drop invalid index first" } }, { "20990101000003": text }).length, 0);
  const notRerunnable = mig("create index concurrently i on ledger.t (id);", h);
  const fb = classify("20990101000004_x.sql", notRerunnable);
  assert.ok(uncovered(fb, { "20990101000004": { ...base, sha256: sha256(notRerunnable), recovery: "x" } }, { "20990101000004": notRerunnable }).length > 0,
    "a non-rerunnable statement cannot be approved");
});

test("static: an approval is bound to the exact file content; any later edit invalidates it", () => {
  const text = mig("drop table ledger.old;");
  const f = classify("20990101000005_x.sql", text);
  const approvals: Approvals = { "20990101000005": { sha256: sha256(text), kinds: ["destructive"], approver: "reviewer", reason: "retired table" } };
  assert.equal(uncovered(f, approvals, { "20990101000005": text }).length, 0);
  const edited = text.replace("ledger.old", "ledger.business_order");
  assert.ok(uncovered(classify("20990101000005_x.sql", edited), approvals, { "20990101000005": edited }).length > 0);
  assert.ok(uncovered(f, { "20990101000005": { ...approvals["20990101000005"], kinds: ["security"] } }, { "20990101000005": text }).length > 0, "wrong kind");
  assert.ok(uncovered(f, { "20990101000005": { ...approvals["20990101000005"], approver: "" } }, { "20990101000005": text }).length > 0, "no approver");
});

test("static: the existing base migrations are security-relevant and need an approval (classification recorded)", () => {
  const { findings } = staticCheck([BASE], {});
  const byVersion: Record<string, string[]> = {};
  for (const f of findings) (byVersion[f.version] ??= []).push(`${f.kind}:${f.rule}`);
  console.log(`base migration findings: ${JSON.stringify(byVersion)}`);
  assert.ok(byVersion["20261214000001"].some((x) => x.startsWith("security:")));
  assert.ok(byVersion["20261214000002"].some((x) => x === "security:rls-toggle"));
  assert.ok(!byVersion["20261214000003"], "adding a nullable column needs no approval");
});

test("the CI runner always uses the migration lock and allows only 'up'", () => {
  assert.deepEqual(buildArgs("up"), ["--migrations-table", "public.schema_migrations", "--migration-lock", "up"]);
  for (const c of ["down", "rollback", "drop", "migrate"]) assert.throws(() => buildArgs(c));
});

// --- dynamic shadow-database check ---------------------------------------------------------------------------

// Simulates a reviewer approving each file for the kinds the scanner reports (plus `addKinds`, e.g. "security" for a
// new table, which only the dynamic check sees).
function approveAll(dir: string, extra: Partial<Record<string, Partial<{ kinds: Kind[]; addKinds: Kind[]; recovery: string }>>> = {}): Approvals {
  const out: Approvals = {};
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql"))) {
    const v = f.split("_")[0], text = readFileSync(join(dir, f), "utf8");
    const found = [...new Set(classify(f, text).map((x) => x.kind))];
    out[v] = { sha256: sha256(text), kinds: [...(extra[v]?.kinds ?? found), ...(extra[v]?.addKinds ?? [])], approver: "test-reviewer", reason: "synthetic review", recovery: extra[v]?.recovery };
  }
  return out;
}

function scenario(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), "guard-scn-"));
  for (const f of readdirSync(BASE)) copyFileSync(join(BASE, f), join(dir, f));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  return dir;
}

async function populated(_dir: string): Promise<{ env: Env; admin: pg.Client }> {
  const env = await recreate();
  const base = scenario({});
  const r = await guardedUp(env, [base], approveAll(base));
  rmSync(base, { recursive: true, force: true });
  assert.ok(r.ok, JSON.stringify(r));
  const c = new pg.Client({ connectionString: env.owner }); await c.connect();
  const biz = randomUUID();
  await c.query("insert into core.business values ($1, 'P')", [biz]);
  await c.query("begin");
  await c.query("select set_config('app.business_id', $1, true)", [biz]); // fixture only (İP-3 scope mechanism)
  await c.query(`insert into ledger.business_order (business_id, id, order_number, total, currency)
                 select $1, gen_random_uuid(), 'o' || g, (g || '.25')::numeric, 'TRY' from generate_series(1, 500) g`, [biz]);
  await c.query("commit"); await c.end();
  const admin = new pg.Client({ connectionString: env.admin }); await admin.connect();
  return { env, admin };
}

test("dynamic: an additive migration passes on a populated database; data and security objects unchanged", async () => {
  const dir = scenario({ "20261215000001_add_index.sql": mig("set lock_timeout = '5s';\ncreate index if not exists bo_number on ledger.business_order (order_number);\nalter table ledger.business_order add column channel text;") });
  const { env, admin } = await populated(dir);
  try {
    const r = await guardedUp(env, [dir], approveAll(dir));
    assert.ok(r.ok, JSON.stringify(r));
    assert.deepEqual(r.dynamic, []);
    assert.equal((await admin.query("select count(*)::int n, sum(total)::text s from ledger.business_order")).rows[0].n, 500);
  } finally { await admin.end(); rmSync(dir, { recursive: true, force: true }); }
});

test("dynamic: a drop hidden in dynamic SQL, approved only as 'dynamic', is caught by the snapshot diff", async () => {
  const dir = scenario({ "20261215000002_hidden.sql": mig("do $$ begin execute 'alter table ledger.business_order drop column ' || 'currency'; end $$;") });
  const { env, admin } = await populated(dir);
  try {
    const approvals = approveAll(dir);
    const k = approvals["20261215000002"].kinds;
    assert.ok(k.includes("dynamic") && !k.includes("destructive"), `static view: ${k}`); // the scanner cannot see the drop
    const r = await guardedUp(env, [dir], approvals);
    assert.equal(r.ok, false);
    assert.equal(r.stage, "dynamic");
    assert.ok(r.dynamicBlocking.some((d) => d.kind === "destructive" && d.detail.includes("currency")), JSON.stringify(r.dynamicBlocking));
  } finally { await admin.end(); rmSync(dir, { recursive: true, force: true }); }
});

test("dynamic: an RLS weakening hidden in dynamic SQL is caught as a security change", async () => {
  const dir = scenario({ "20261215000003_rls.sql": mig("do $$ begin execute 'alter table ledger.business_order no force row level security'; end $$;") });
  const { env, admin } = await populated(dir);
  try {
    const r = await guardedUp(env, [dir], approveAll(dir));
    assert.equal(r.ok, false);
    assert.ok(r.dynamicBlocking.some((d) => d.kind === "security"), JSON.stringify(r.dynamicBlocking));
  } finally { await admin.end(); rmSync(dir, { recursive: true, force: true }); }
});

test("dynamic: an approved destructive migration runs; the loss is reported and all other data is kept", async () => {
  const dir = scenario({ "20261215000004_drop_currency.sql": mig("alter table ledger.business_order drop column currency;") });
  const { env, admin } = await populated(dir);
  try {
    const before = (await admin.query("select count(*)::int n, sum(total)::text s from ledger.business_order")).rows[0];
    const unapproved = await guardedUp(env, [dir], approveAll(dir, { "20261215000004": { kinds: [] } }));
    assert.equal(unapproved.stage, "static", "without approval it never reaches the database");
    assert.equal((await admin.query(`select count(*)::int n from information_schema.columns where table_name = 'business_order' and column_name = 'currency'`)).rows[0].n, 1);
    const r = await guardedUp(env, [dir], approveAll(dir));
    assert.ok(r.ok, JSON.stringify(r));
    assert.ok(r.dynamic.some((d) => d.detail.includes("currency removed")));
    const after = (await admin.query("select count(*)::int n, sum(total)::text s from ledger.business_order")).rows[0];
    assert.deepEqual(after, before, "row count and money total unchanged");
  } finally { await admin.end(); rmSync(dir, { recursive: true, force: true }); }
});

test("failed transactional migration: nothing remains, no version is recorded; after the fix the rerun applies it", async () => {
  const name = "20261215000005_fails.sql";
  const dir = scenario({ [name]: mig("create table ledger.half (id int primary key);\nselect 1/0;") });
  const { env, admin } = await populated(dir);
  try {
    const ok = { "20261215000005": { addKinds: ["security"] as Kind[] } }; // a new table is a reviewed security change
    const r = await guardedUp(env, [dir], approveAll(dir, ok));
    assert.equal(r.stage, "apply");
    assert.equal((await admin.query(`select to_regclass('ledger.half') t`)).rows[0].t, null);
    assert.equal((await admin.query(`select count(*)::int n from schema_migrations where version = '20261215000005'`)).rows[0].n, 0);
    writeFileSync(join(dir, name), mig("create table ledger.half (id int primary key);"));
    const unreviewed = await guardedUp(env, [dir], approveAll(dir));
    assert.equal(unreviewed.stage, "dynamic", "the new table is reported as a security change");
    assert.notEqual((await admin.query(`select to_regclass('ledger.half') t`)).rows[0].t, null, "rerun after the fix applied it");
  } finally { await admin.end(); rmSync(dir, { recursive: true, force: true }); }
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

test("transaction:false: one statement per file; an interrupted concurrent index leaves an INVALID index and the gate refuses until it is repaired", async () => {
  const h = "-- migrate:up transaction:false";
  const two = mig("create index concurrently if not exists a on ledger.business_order (total);\ncreate index concurrently if not exists b on ledger.business_order (currency);", h);
  assert.ok(classify("20990101000009_x.sql", two).some((f) => f.rule === "statement-not-rerunnable" && f.statement.includes("2 statements")));
  const name = "20261215000006_index.sql";
  const text = mig("create index concurrently if not exists bo_total on ledger.business_order (total);", h);
  const rec = { "20261215000006": { recovery: "IF NOT EXISTS; after an interruption drop the INVALID index (DROP INDEX CONCURRENTLY IF EXISTS) and rerun" } };
  const invalid = async (admin: pg.Client) => (await admin.query(`select count(*)::int n from pg_index i join pg_class c on c.oid = i.indexrelid where c.relname = 'bo_total' and not i.indisvalid`)).rows[0].n;
  for (const path of ["rerun-without-repair", "repair-then-rerun"]) {
    const dir = scenario({ [name]: text });
    const { env, admin } = await populated(dir);
    try {
      const blocker = new pg.Client({ connectionString: env.admin }); await blocker.connect();
      await blocker.query("begin isolation level repeatable read");
      await blocker.query("select count(*) from ledger.business_order"); // an old snapshot makes CONCURRENTLY wait
      const run = guardedUp(env, [dir], approveAll(dir, rec));
      let pid: number | null = null;
      for (let i = 0; i < 100 && pid === null; i++) {
        await sleep(100);
        pid = (await admin.query(`select pid from pg_stat_activity where query ilike '%concurrently if not exists bo_total%' and pid <> pg_backend_pid()`)).rows[0]?.pid ?? null;
      }
      assert.ok(pid, "index build did not start");
      await sleep(500);
      await admin.query("select pg_terminate_backend($1)", [pid]); // interruption while the index build waits
      const r = await run;
      await blocker.query("rollback"); await blocker.end();
      assert.equal(r.stage, "apply");
      assert.equal(await invalid(admin), 1, "an INVALID index is left behind");
      assert.equal((await admin.query(`select count(*)::int n from schema_migrations where version = '20261215000006'`)).rows[0].n, 0);
      if (path === "rerun-without-repair") {
        const again = await guardedUp(env, [dir], approveAll(dir, rec));
        assert.equal(again.ok, false);
        assert.ok(again.dynamicBlocking.some((d) => d.kind === "integrity"), JSON.stringify(again));
      } else {
        await admin.query("drop index concurrently if exists ledger.bo_total");
        const again = await guardedUp(env, [dir], approveAll(dir, rec));
        assert.ok(again.ok, JSON.stringify(again));
        assert.equal(await invalid(admin), 0);
        assert.equal((await admin.query(`select count(*)::int n from pg_class where relname = 'bo_total'`)).rows[0].n, 1);
      }
    } finally { await admin.end(); rmSync(dir, { recursive: true, force: true }); }
  }
});

test("two CI runs at the same time apply a migration once (lock is always on)", async () => {
  const dir = scenario({ "20261215000007_slow.sql": mig("create table ledger.once (id int primary key);\nselect pg_sleep(2);\ninsert into ledger.once values (1);") });
  const { env, admin } = await populated(dir);
  try {
    const approvals = approveAll(dir, { "20261215000007": { addKinds: ["security"] } });
    const [a, b] = await Promise.all([guardedUp(env, [dir], approvals), guardedUp(env, [dir], approvals)]);
    assert.ok(a.ok && b.ok, JSON.stringify([a, b]));
    assert.equal((await admin.query(`select count(*)::int n from ledger.once`)).rows[0].n, 1);
    assert.equal((await admin.query(`select count(*)::int n from schema_migrations where version = '20261215000007'`)).rows[0].n, 1);
  } finally { await admin.end(); rmSync(dir, { recursive: true, force: true }); }
});

test("scanner limits are explicit: statements it cannot see are left to the dynamic check (recorded, not hidden)", () => {
  // A function call whose effect depends on the function body defined elsewhere is only 'unknown' to the scanner.
  assert.deepEqual([...kinds("select ledger.purge_everything();")], ["unknown"]);
  // psql meta-commands are not SQL; dbmate does not run them, the scanner treats them as unknown text.
  assert.ok(kinds("\\i other.sql").has("unknown"));
  const { statements } = scanSql("select 1; select 2");
  assert.equal(statements.length, 2);
});

test("review findings 15.12.2026 (two rounds): every reported way to hide or disguise a statement is refused", () => {
  // Outside the accepted lexical subset: refused and never approvable.
  const drop = "drop table core.victim;";
  const lexical: Record<string, string> = {
    "non-ASCII dollar tag": `select pg_sleep(0), $é$'$é$; ${drop} select pg_sleep(0), '1';`,
    "lone CR ends a comment": `create table core.x1 (a int); -- note\r${drop}`,
    "E-string continuation": `comment on table core.v is E'a'\n'\\'' ; ${drop} --';`,
    "literal continuation": `comment on table core.v is 'a'\n'b';`,
    "emoji dollar tag": `comment on table core.v is $\u{1F600}$ ' $\u{1F600}$; ${drop} --';`,
    "emoji identifier": `create table core.a\u{1F600}$x$ (a int); ${drop} -- $x$ (a int)`,
    "euro before E": `create table core.x2 (a text default core.€e'\\' ); ${drop} --');`,
    "unicode escape literal": `comment on table core.v is U&'\\\\'; ${drop} --'`,
    "loose down marker": `create table core.x3 (a int);\n-- migrate:down!\n${drop}`,
    "second up marker": `create table core.x3 (a int);\n-- migrate:up\n${drop}`,
    "unterminated literal": "select 'open", "unterminated identifier": 'create table "open (id int);', "unterminated body": "do $x$ begin", "unterminated comment": "/* open",
  };
  for (const [name, sql] of Object.entries(lexical)) {
    const text = mig(sql), f = classify("20990101000001_x.sql", text);
    assert.ok(f.some((x) => x.rule === "scanner-cannot-parse"), name);
    const all: Approvals = { "20990101000001": { sha256: sha256(text), kinds: ["destructive", "security", "data", "dynamic", "unknown"], approver: "r", reason: "x" } };
    assert.ok(uncovered(f, all, { "20990101000001": text }).length > 0, `${name}: not approvable`);
  }
  // Readable, but must not pass without approval.
  for (const sql of [
    "alter table ledger.t disable trigger user, alter column c set default 1;",
    "alter table ledger.t set unlogged, alter column c set default 1;",
    "select pg_sleep(0), setval('ledger.s', 1);",
    "insert into ledger.t values (1) on conflict (id) do update set total = 0;",
    "insert into public.schema_migrations values ('99999999999999');",
    "insert into core.membership values ('x', 'y', 'owner');",
    "create schema s9 create table t9 (a int) grant select on core.victim to public;",
    "create table core.x5 as with d as (delete from core.victim returning *) select * from d;",
    "create table core.x4 as select core.f() a;",
    "create table core.x6 (a int default core.f());",
    "alter table core.x6 add column b int default core.f();",
    "create index on core.x6 (core.f(a));",
    "create function ledger.f() returns void language plpgsql as 'begin null; end';",
    "create function core.f() returns int language plpgsql as $$ begin return 1; end $$;",
    "grant dbt_owner to dbt_app;",
    "alter table core.membership alter column role set default 'owner';",
    "select pg_sleep(0);",
  ]) assert.ok(kinds(sql).size > 0, sql);
  assert.ok(rules("do $$ begin perform E'\\''; drop table core.victim; perform 'x'; end $$;").includes("body-not-readable"));
  const long = "a".repeat(60);
  assert.ok(classify("20990101000001_x.sql", mig(`with ${long} as (select 1 as ${long}), d as (delete from core.victim returning a) select * from d;`)).some((f) => f.statement.includes("DELETE FROM CORE.VICTIM")), "findings show the whole statement");
  assert.ok(rules("create function core.f() returns int language plpgsql as $$ begin if true then drop table core.victim; end if; return 1; end $$;").includes("in-body:drop-object"));
  assert.ok(classify("1001-b.sql", mig("create table ledger.t (id int);")).some((f) => f.rule === "bad-file-name"));
});

test("duplicate migration versions are refused and cannot be approved", () => {
  const dir = mkdtempSync(join(tmpdir(), "guard-dup-"));
  try {
    writeFileSync(join(dir, "20990101000001_a.sql"), mig("create table ledger.a (id int);"));
    writeFileSync(join(dir, "20990101000001_b.sql"), mig("drop table ledger.business_order;"));
    const { blocking } = staticCheck([dir], { "20990101000001": { sha256: sha256(mig("create table ledger.a (id int);")), kinds: ["unknown", "destructive"], approver: "r", reason: "x" } });
    assert.ok(blocking.some((f) => f.rule === "duplicate-version"));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("dynamic: an approval with the exact expected diff passes for that change and blocks any other of the same kind", async () => {
  const plain = mig("create table ledger.newt (id int primary key);");
  const run = async (text: string, expect?: string[]) => {
    const dir = scenario({ "20261215000008_table.sql": text });
    const { env, admin } = await populated(dir);
    try {
      const approvals = approveAll(dir, { "20261215000008": { addKinds: ["security"] } });
      if (expect) approvals["20261215000008"].expect = expect;
      return await guardedUp(env, [dir], approvals);
    } finally { await admin.end(); rmSync(dir, { recursive: true, force: true }); }
  };
  const first = await run(plain);
  assert.ok(first.ok, JSON.stringify(first));
  const expected = first.dynamic.map((d) => d.detail);
  assert.ok((await run(plain, expected)).ok, "the reviewed change itself passes");
  const other = await run(mig("create table ledger.newt (id int primary key);\ndo $$ begin execute 'alter table ledger.business_order no force row level security'; end $$;"), expected);
  assert.equal(other.ok, false, "the hidden RLS weakening is not covered");
  // Same number of catalogue changes, different object: counts alone would have matched.
  assert.equal((await run(mig("create table ledger.other (id int primary key);"), expected)).ok, false);
});

test("dynamic: the snapshot sees replaced views, dropped indexes, changed defaults, SQL-standard bodies, database settings and added rows", async () => {
  const dir = scenario({});
  const { env, admin } = await populated(dir);
  try {
    await admin.query("create view ledger.v as select 1 a; create index idx_x on ledger.business_order (currency); alter table core.business alter column name set default 'a'; create function ledger.g() returns int language sql begin atomic select 1; end");
    const changes: Array<[string, Kind]> = [
      ["create or replace view ledger.v as select 2 a", "security"], ["drop index ledger.idx_x", "destructive"],
      ["alter table core.business alter column name set default 'b'", "destructive"],
      ["create or replace function ledger.g() returns int language sql begin atomic select 2; end", "security"],
      ["alter table ledger.business_order alter column currency set default 'USD'", "security"],
      ['create table core."a b" (a int)', "security"],
      ["alter database dbtool_test set row_security = off", "security"],
      ["insert into core.business values (gen_random_uuid(), 'new')", "data"],
    ];
    for (const [sql, kind] of changes) {
      const sec = await catalogSnapshot(admin), data = await dataSnapshot(admin);
      await admin.query(sql);
      const diff = diffSnapshots(sec, await catalogSnapshot(admin), data, await dataSnapshot(admin));
      assert.ok(diff.some((d) => d.kind === kind), `${sql} -> ${JSON.stringify(diff)}`);
    }
  } finally { await admin.end(); rmSync(dir, { recursive: true, force: true }); }
});
