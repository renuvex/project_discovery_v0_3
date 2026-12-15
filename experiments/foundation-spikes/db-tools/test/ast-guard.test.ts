// Migration policy on PostgreSQL's own parser (libpg_query), compared with the hand-written scanner on the same examples,
// checked against what a real server does, plus the signed release step (what was checked is what is deployed).
// Run: node --env-file=../.env --test --test-concurrency=1 test/ast-guard.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, randomInt, randomUUID } from "node:crypto";
import { copyFileSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import pg from "pg";
import { parseSync } from "libpg-query";
import { classifyAst } from "../src/ast-guard.ts";
import { classify, sha256, uncovered, type Approvals, type Finding, type Kind } from "../src/migration-guard.ts";
import { guardedUp } from "../src/guarded-migrate.ts";
import { checkRelease, deploy, readFiles, signManifest, type DeployResult, type Manifest, type Populate } from "../src/release.ts";
import { recreate, type Env } from "../src/setup.ts";

const BASE = resolve(import.meta.dirname, "../db/migrations"), FILE = "20990101000001_x.sql";
const mig = (body: string, header = "-- migrate:up") => `${header}\n${body}\n\n-- migrate:down\n`;
const ast = (sql: string, header?: string) => classifyAst(FILE, mig(sql, header));
const kinds = (sql: string, header?: string) => new Set(ast(sql, header).map((f) => f.kind));
const ALL: Kind[] = ["destructive", "security", "data", "dynamic", "unknown", "nontransactional"];
const blockedEvenIfApproved = (text: string, findings: Finding[]) =>
  uncovered(findings, { "20990101000001": { sha256: sha256(text), kinds: ALL, approver: "r", reason: "x", recovery: "x" } } as Approvals, { "20990101000001": text }).length > 0;

let env: Env, owner: pg.Client, admin: pg.Client;
async function reconnect() {
  await owner?.end().catch(() => {}); await admin?.end().catch(() => {});
  owner = new pg.Client({ connectionString: env.owner }); admin = new pg.Client({ connectionString: env.admin });
  for (const c of [owner, admin]) { c.on("error", () => {}); await c.connect(); } // recreate() ends connections of the old database
}
before(async () => {
  env = await recreate();
  await reconnect();
  await owner.query("create schema core; create schema ledger; create schema sec; create function core.f() returns int language sql as 'select 1'; create sequence ledger.s");
});
after(async () => { await owner.end(); await admin.end(); });

// --- the same examples as the scanner --------------------------------------------------------------------------------

const DROP = "drop table core.victim;";
/** Ways in which earlier versions of the hand-written scanner were desynchronised (two review rounds, 15.12.2026). */
const TRICKS: Record<string, string> = {
  "non-ASCII dollar tag": `select pg_sleep(0), $é$'$é$; ${DROP} select pg_sleep(0), '1';`,
  "lone CR ends a comment": `create table core.x1 (a int); -- note\r${DROP}`,
  "E-string continuation": `comment on table core.v is E'a'\n'\\'' ; ${DROP} --';`,
  "literal continuation": `comment on table core.v is 'a'\n'b'; ${DROP}`,
  "emoji dollar tag": `comment on table core.v is $\u{1F600}$ ' $\u{1F600}$; ${DROP} --';`,
  "emoji identifier": `create table core.a\u{1F600}$x$ (a int); ${DROP} -- $x$ (a int)`,
  "euro before E": `create table core.x2 (a text default core.€e'\\' ); ${DROP} --');`,
  "unicode escape literal": `comment on table core.v is U&'\\\\'; ${DROP} --'`,
  "nested comment": `/* a /* b */ ' */ ${DROP} --'`,
  "comment inside a keyword gap": `drop/**/table/* x */core.victim`,
  "quoted identifier with a quote": `create table core."a"";" (a int); ${DROP}`,
  "dollar inside identifier": `create table core.a$b$ (a int); ${DROP} --$b$`,
  "unicode identifier": `drop table core.U&"\\0076ictim"`,
  "form feed and vertical tab": `drop\ftable\vcore.victim`,
};

test("every trick that once hid a statement is seen: reported as destructive, or refused for good", () => {
  const rows: string[] = [];
  for (const [name, sql] of Object.entries(TRICKS)) {
    const text = mig(sql), f = classifyAst(FILE, text), old = classify(FILE, text);
    const seen = f.some((x) => x.kind === "destructive"), refused = blockedEvenIfApproved(text, f);
    rows.push(`${name}: parser ${seen ? "reports the drop" : refused ? "refuses the file" : "MISSES IT"}; scanner ${blockedEvenIfApproved(text, old) ? "refuses the file" : old.some((x) => x.kind === "destructive") ? "reports" : "misses"}`);
    assert.ok(seen || refused, name);
  }
  console.log(rows.join("\n"));
  for (const sql of [`create table core.x3 (a int);\n-- migrate:down!\n${DROP}`, `create table core.x3 (a int);\n-- migrate:up\n${DROP}`, "select 'open", 'create table "open (id int);', "do $x$ begin", "/* open", "drop tabel x;", "begin; drop table core.victim; commit;", "commit;", "savepoint a;", "set standard_conforming_strings = off;", "set local session_replication_role = replica;", "lock table core.victim;", 'set "Standard_Conforming_Strings" = off;', "select set_config('Standard_Conforming_Strings', 'off', false);", "select set_config('standard_' || 'conforming_strings', 'off', false);",
    "alter role dbt_owner set standard_conforming_strings = off;", "alter database x set session_replication_role = replica;"])
    assert.ok(blockedEvenIfApproved(mig(sql), ast(sql)), `never approvable: ${sql}`);
  assert.ok(blockedEvenIfApproved("﻿" + mig("select 1"), classifyAst(FILE, "﻿" + mig("select 1"))));
  assert.ok(classifyAst("1001-b.sql", mig("create table ledger.t (id int);")).some((f) => f.rule === "bad-file-name"));
});

test("classification: destructive, security, data and dynamic statements; default deny for everything else", () => {
  const expect: Array<[Kind, string[]]> = [
    ["destructive", ["DrOp /* x */ TABLE ledger.t;", 'ALTER TABLE "Ledger"."T" DROP COLUMN note;', "alter table ledger.t drop note;", "alter table ledger.t alter column total type int using total::int;", "alter table ledger.t alter total set data type int;", "truncate ledger.t;",
      "alter table ledger.t rename to o;", "alter table ledger.t rename column a to b;", "alter table ledger.t drop constraint c;", "alter table ledger.t set unlogged, alter column c drop default;", "drop schema core cascade;", "drop function core.f();", "drop owned by dbt_app;", "alter table ledger.t set schema core;",
      "drop policy p on ledger.t;", "drop trigger x on ledger.t;", "drop index ledger.i;", "drop type ledger.ty;"]],
    ["security", ["alter table ledger.t no force row level security;", "alter table ledger.t disable row level security;", "create policy p on ledger.t using (true);", "alter policy p on ledger.t using (true);", "grant select on ledger.t to public;", "revoke all on ledger.t from dbt_app;", "grant dbt_owner to dbt_app;",
      "alter role dbt_app bypassrls;", "create role x;", "alter role dbt_app set search_path = core;", "create function ledger.f() returns int language sql security definer as $$ select 1 $$;", "alter function ledger.f() security definer;", "alter default privileges in schema ledger grant select on tables to public;",
      "alter table ledger.t owner to dbt_app;", "create view ledger.v as select * from ledger.t;", "create or replace view ledger.v as select 1;", "create trigger t before insert on ledger.t for each row execute function ledger.f();", "set role dbt_owner;", "set search_path = core;", "alter table core.m alter column role set default 'owner';",
      "alter table ledger.t disable trigger user;", "create extension pgcrypto;", "create rule r as on insert to ledger.t do instead nothing;", "alter database x set row_security = off;", "create event trigger e on ddl_command_end execute function core.f();", "create schema s9 create table t9 (a int) grant select on core.v to public;", "alter system set x = 1;", "create schema x;", "create schema dbt_owner;", "set session characteristics as transaction read only;"]],
    ["data", ["alter table ledger.t alter column c drop not null;", "delete from ledger.t;", "update ledger.t set a = 1;", "insert into ledger.t values (1);", "insert into public.schema_migrations values ('9');", "merge into ledger.t using ledger.u on true when matched then delete;", "copy ledger.t from program 'x';", "with d as (delete from core.victim returning *) select * from d;",
      "create table core.x5 as with d as (delete from core.victim returning *) select * from d;", "create table core.x4 as select core.f() a;"]],
    ["dynamic", ["do $$ begin execute 'drop table x'; end $$;", "do $body$ begin execute format('drop table %I', 'x'); end $body$;", "call ledger.p();", "prepare p as select 1;", "execute p;", "create function core.f() returns int language plpgsql as $$ begin return 1; end $$;", "create function core.g() returns void language plpgsql as 'begin null; end';"]],
    ["unknown", ["select ledger.some_function();", "select pg_sleep(0);", "select setval('ledger.s', 1);", "cluster ledger.t;", "vacuum full ledger.t;", "create table core.x6 (a int default core.f());", "alter table core.x6 add column b int default core.f();", "create index on core.x6 (core.f(a));", "create index on core.x6 (a) where core.f(a) = 1;",
      "create table core.x7 (a int) with (fillfactor = 10);", "create table core.x8 partition of core.p default;", "create table core.x9 () inherits (core.victim);", "create table core.y1 (a int check (core.f() = 1));", "create table core.y2 (a int generated always as (core.f()) stored);", "create unlogged table core.y3 (a int);", "create temp table y4 (a int);",
      "create table core.y5 (a core.evil_domain);", "create table core.y6 (like core.victim including all);", "alter table ledger.t add constraint c check (a > 0) not valid;", "alter table ledger.t add foreign key (a) references core.victim;", "create type ledger.ty as enum ('a');", "create sequence ledger.q;", "refresh materialized view ledger.m;", "alter table ledger.t attach partition ledger.q default;", "alter table ledger.t inherit core.victim;", "reindex table ledger.t;", "create table t (a int);", "create table pg_temp.t (a int);", "create table public.schema_migrations (version text);", "alter table public.schema_migrations add column a int;", "create table core.y7 (a text.pg_catalog);", "create table core.y8 (a ledger.text);", "create index on victim (a);"]],
    ["security", ["set lock_timeout = 0;", "set lock_timeout = '0';", "set statement_timeout = '0ms';", "set lock_timeout to default;", "reset lock_timeout;"]],
  ];
  for (const [kind, list] of expect) for (const sql of list) assert.ok(kinds(sql).has(kind), `${sql} -> ${[...kinds(sql)]}`);
  for (const sql of ["create table ledger.t (id int primary key, n numeric(12,2) not null default 0, at timestamptz default now(), b uuid references core.business (id), unique (n), foreign key (b) references core.business (id));", "create index if not exists i on ledger.t (id, n desc);", "alter table ledger.t add column c text, add column d int not null default 1;",
    "comment on table ledger.t is 'drop table x; truncate y — Türkçe açıklama';", "set lock_timeout = '5s';", "set local statement_timeout = 1000;", "alter table ledger.t alter column c drop default;", "/* truncate x; */ create table ledger.\"drop table x\" (id int);"]) assert.deepEqual(ast(sql), [], sql);
  // Bodies: conditional and nested statements, unreadable languages, an SQL-standard body, one string as a body.
  const rules = (sql: string) => ast(sql).map((f) => f.rule);
  assert.ok(rules("create function core.f() returns int language plpgsql as $$ begin if true then drop table core.victim; end if; return 1; end $$;").includes("in-body:drop-object"));
  assert.ok(rules("do $$ begin perform E'\\''; drop table core.victim; perform 'x'; end $$;").includes("in-body:drop-object"), "the case that the scanner could only call unreadable");
  assert.ok(rules("do $$ declare r record; begin for r in execute 'x' loop null; end loop; end $$;").includes("execute-in-body"));
  assert.ok(rules("create function ledger.w() returns void language sql as $$ truncate ledger.t $$;").includes("in-body:truncate"));
  assert.ok(rules("create function ledger.w() returns void begin atomic delete from ledger.t; end;").some((r) => r.endsWith(":delete")));
  assert.ok(rules("create function ledger.w() returns void language plpython3u as 'x';").includes("body-not-readable"));
  assert.ok(rules("drop table ledger.t cascade;").includes("drop-cascade"));
  // transaction:false
  const h = "-- migrate:up transaction:false";
  for (const [sql, ok] of [["create index concurrently if not exists i on ledger.t (id);", true], ["drop index concurrently if exists ledger.i;", true], ["create index concurrently i on ledger.t (id);", false], ["create index concurrently if not exists a on ledger.t (id); create index concurrently if not exists b on ledger.t (id);", false], ["create table ledger.t (id int);", false]] as const)
    assert.equal(blockedEvenIfApproved(mig(sql, h), ast(sql, h)), !ok, sql);
});

// --- against a real server ---------------------------------------------------------------------------------------------

test("differential check: whatever removes the table on PostgreSQL 18 is never reported as safe (tricks and 1500 random combinations)", async () => {
  // A file is sent as dbmate sends it: one simple query. Afterwards we look whether the victim table is gone.
  const victimGone = async (sql: string): Promise<boolean | null> => {
    await owner.query("drop table if exists core.victim cascade; create table core.victim (a int); create table if not exists core.v (a int)");
    const c = new pg.Client({ connectionString: env.owner }); await c.connect();
    try { await c.query(sql); } catch { /* refused by the server */ } finally { await c.end(); }
    return (await owner.query("select to_regclass('core.victim') is null gone")).rows[0].gone;
  };
  let gone = 0;
  const check = async (sql: string, label: string) => {
    if (!(await victimGone(sql))) return;
    gone++;
    const f = ast(sql);
    assert.ok(f.length > 0, `${label}: removed the table but nothing was reported: ${JSON.stringify(sql)}`);
    assert.ok(f.some((x) => x.kind === "destructive" || x.kind === "dynamic") || blockedEvenIfApproved(mig(sql), f), `${label}: ${JSON.stringify(f)}`);
  };
  for (const [name, sql] of Object.entries(TRICKS)) await check(sql, name);
  const pick = <T>(xs: T[]) => xs[randomInt(xs.length)];
  // A syntactically possible start, an opener with its own closer (mostly), and a content that contains the other openers:
  // a check that loses its place in the text would take the DROP for text, or text for the end of the literal.
  const pairs: Array<[string[], string, string]> = [
    [["comment on table core.v is ", "select 1, ", "select "], "'", "'"], [["comment on table core.v is ", "select "], "E'", "'"], [["comment on table core.v is "], "U&'", "'"], [["select "], "B'", "'"], [["select "], "N'", "'"],
    [["comment on table core.v is ", "select "], "$$", "$$"], [["comment on table core.v is ", "select "], "$a$", "$a$"], [["select "], "$é$", "$é$"], [["select "], "$_1$", "$_1$"], [["select "], "$\u{1F600}$", "$\u{1F600}$"],
    [["", "select 1 "], "/*", "*/"], [["", "select 1 "], "/* /*", "*/ */"], [["", "select 1 "], "--", "\n"], [["", "select 1 "], "--", "\r"], [["select 1 as "], "\"", "\""], [["select 1 as "], "U&\"", "\""], [["select 1 as a$a$, "], "'", "'"]];
  const inner = ["", " ", "x", "0", "''", "\\'", "\\\\", "\\", "\n", "--", "/*", "*/", "$$", "$a$", "$é$", "\"", "\"\"", ";", DROP, "'\n'"], tail = ["", " --", " /* */", " -- '", " /* ' */", "\nselect 1"];
  for (let i = 0; i < 1500; i++) {
    let sql = "";
    for (let k = 0, n = 1 + randomInt(3); k < n; k++) {
      const [starts, open, close] = pick(pairs);
      sql += pick(starts) + open + pick(inner) + pick(inner) + (randomInt(10) ? close : pick(pairs)[2]) + pick([";", "\n;", " ;", "/**/;"]);
    }
    await check(`${sql} ${DROP}${pick(tail)}`, `random ${i}`);
  }
  console.log(`differential check: ${gone} inputs really removed the table; all of them were reported`);
  assert.ok(gone >= 300, `the generator produced only ${gone} effective inputs`);
});

test("the parser reads the server's own grammar: same major version, and random garbage never crashes the check", async () => {
  const major = Math.floor(Number((await admin.query("show server_version_num")).rows[0].server_version_num) / 10000);
  assert.equal(Math.floor((parseSync("select 1") as any).version / 10000), major);
  for (let i = 0; i < 300; i++) { const s = String.fromCodePoint(...Array.from({ length: 1 + randomInt(40) }, () => randomInt(1, 0x2FF))); assert.ok(Array.isArray(ast(s))); }
  assert.ok(blockedEvenIfApproved(mig(`select ${"(".repeat(20000)}1${")".repeat(20000)}`), ast(`select ${"(".repeat(20000)}1${")".repeat(20000)}`)), "over-deep input is refused, not skipped");
  assert.deepEqual(ast("create table ledger.after_garbage (id int);"), [], "still works afterwards");
});

// --- whole chain ---------------------------------------------------------------------------------------------------------

function workDir(files: Record<string, string> = {}): string {
  const dir = mkdtempSync(join(tmpdir(), "ast-scn-"));
  for (const f of readdirSync(BASE)) copyFileSync(join(BASE, f), join(dir, f));
  for (const [n, t] of Object.entries(files)) writeFileSync(join(dir, n), t);
  return dir;
}
function approveAll(dir: string, add: Kind[] = []): Approvals {
  return Object.fromEntries(readFiles(dir).map(({ name, bytes }) => { const t = bytes.toString("utf8"); return [name.split("_")[0], { sha256: sha256(t), kinds: [...new Set([...classifyAst(name, t).map((f) => f.kind), ...add])], approver: "test-reviewer", reason: "synthetic review" }]; }));
}

test("with the new static layer the dynamic layer is still needed: dynamic SQL approved as such is caught by the comparison", async () => {
  const dir = workDir({ "20261215000002_hidden.sql": mig("do $$ begin execute 'alter table ledger.business_order no force row level ' || 'security'; end $$;") });
  const e = await recreate();
  try {
    const base = workDir(), ok = await guardedUp(e, [base], approveAll(base, ["security"]), classifyAst); rmSync(base, { recursive: true, force: true });
    assert.ok(ok.ok, JSON.stringify(ok));
    const approvals = approveAll(dir);
    assert.deepEqual(approvals["20261215000002"].kinds, ["dynamic"], "the tree shows only dynamic SQL");
    const r = await guardedUp(e, [dir], approvals, classifyAst);
    assert.deepEqual([r.ok, r.stage, r.dynamicBlocking.some((d) => d.kind === "security")], [false, "dynamic", true]);
  } finally { rmSync(dir, { recursive: true, force: true }); env = await recreate(); await reconnect(); }
});

// --- release step ----------------------------------------------------------------------------------------------------------

const { publicKey, privateKey } = generateKeyPairSync("ed25519"), other = generateKeyPairSync("ed25519");
async function connect(e: Env): Promise<pg.Client> { const c = new pg.Client({ connectionString: e.admin }); c.on("error", () => {}); await c.connect(); return c; }
/** Production has the three base files; its tables get synthetic rows before the new files are checked. */
const populate: Populate = { steps: readdirSync(BASE).length, seed: async (c, empty) => {
  if (empty.includes("core.business")) await c.query("insert into core.business select gen_random_uuid(), 'business ' || g from generate_series(1, 50) g");
  if (empty.includes("ledger.business_order")) await c.query("insert into ledger.business_order (business_id, id, order_number, total, currency) select id, gen_random_uuid(), 'n', 10.10, 'TRY' from core.business");
  for (const t of empty.filter((x) => !["core.business", "ledger.business_order"].includes(x))) await c.query(`insert into ${t} default values`);
} };
/** Checks the directory and returns the manifest. */
async function checked(dir: string): Promise<Manifest> {
  const { manifest, gate } = await checkRelease(await recreate(), dir, approveAll(dir, ["security", "data"]), "synthetic", populate, classifyAst);
  assert.ok(manifest, JSON.stringify(gate));
  return manifest;
}
/** "Production": an own database that has received the base release and then holds data. */
async function production(): Promise<{ e: Env; c: pg.Client; business: string }> {
  const base = workDir(), m = await checked(base), e = await recreate();
  const r = await deploy(e, base, signManifest(m, privateKey), publicKey); rmSync(base, { recursive: true, force: true });
  assert.ok(r.ok, JSON.stringify(r));
  const c = await connect(e), business = randomUUID();
  await c.query("insert into core.business values ($1, 'before')", [business]);
  return { e, c, business };
}
const nameOf = async (c: pg.Client, id: string) => (await c.query("select name from core.business where id = $1", [id])).rows[0].name;

test("release step: only the checked bytes, in the checked state, with the signed manifest; changed, added, missing or late-swapped files, drift and an unsigned run are refused; the runtime role cannot migrate", async () => {
  const name = "20261215000009_note_index.sql", dir = workDir({ [name]: mig("set lock_timeout = '5s';\ncreate index if not exists bo_number on ledger.business_order (order_number);") });
  const manifest = await checked(dir), signed = signManifest(manifest, privateKey), s = await production();
  const refused = async (label: string, reason: RegExp, d: string, m = signed, hooks = {}) => {
    const r = await deploy(s.e, d, m, publicKey, hooks);
    assert.equal(r.ok, false, label); assert.match(r.reason!, reason, label);
    assert.equal((await s.c.query("select to_regclass('ledger.bo_number') t")).rows[0].t, null, `${label}: nothing applied`);
  };
  const original = readFileSync(join(dir, name));
  writeFileSync(join(dir, name), original.toString() + " "); await refused("one byte changed after the check", /files differ/, dir); writeFileSync(join(dir, name), original);
  writeFileSync(join(dir, "20261215000010_extra.sql"), mig("drop table ledger.business_order;")); await refused("a file added", /files differ/, dir); rmSync(join(dir, "20261215000010_extra.sql"));
  const fewer = workDir(); await refused("a file missing", /files differ/, fewer); rmSync(fewer, { recursive: true, force: true });
  await refused("manifest edited", /signature/, dir, { ...signed, body: signed.body.replace("synthetic", "other") });
  await refused("signed with another key", /signature/, dir, signManifest(manifest, other.privateKey));
  await refused("checked with another server version", /server 18/, dir, signManifest({ ...manifest, serverMajor: 17 }, privateKey));
  // Drift of every kind the review could hide: each is undone before the next.
  for (const [change, undo] of [["alter table ledger.business_order add column by_hand int", "alter table ledger.business_order drop column by_hand"], ["alter table ledger.business_order no force row level security", "alter table ledger.business_order force row level security"],
    ["create table ledger.schema_migrations (a int)", "drop table ledger.schema_migrations"], ["create policy schema_migrations on core.business using (true)", "drop policy schema_migrations on core.business"], ["create type ledger.mood as enum ('a')", "drop type ledger.mood"],
    ["create publication p for table ledger.business_order", "drop publication p"], ["create domain ledger.d as int", "drop domain ledger.d"], ["create statistics ledger.st on total, currency from ledger.business_order", "drop statistics ledger.st"], ["alter role dbt_app createrole", "alter role dbt_app nocreaterole"],
    ["alter table ledger.business_order replica identity full", "alter table ledger.business_order replica identity default"]]) {
    await s.c.query(change); await refused(`drift: ${change}`, /schema drift/, dir); await s.c.query(undo);
  }
  await s.c.query("alter role dbt_owner set standard_conforming_strings = off"); await refused("changed session default", /schema drift|standard_conforming/, dir); await s.c.query("alter role dbt_owner reset all");
  await s.c.query("select pg_advisory_lock(727401)"); await refused("second deployment at the same time", /another deployment/, dir); await s.c.query("select pg_advisory_unlock(727401)");
  // The directory is swapped after verification: the verified bytes are applied, not the new ones.
  const ok = await deploy(s.e, dir, signed, publicKey, { afterVerify: () => writeFileSync(join(dir, name), mig("drop table ledger.business_order;")) });
  assert.deepEqual(ok, { ok: true, applied: [name] });
  assert.notEqual((await s.c.query("select to_regclass('ledger.business_order') t")).rows[0].t, null);
  assert.notEqual((await s.c.query("select to_regclass('ledger.bo_number') t")).rows[0].t, null);
  writeFileSync(join(dir, name), original);
  assert.deepEqual(await deploy(s.e, dir, signed, publicKey), { ok: true, applied: [] }, "running it again changes nothing");
  // Separate roles: the application's role cannot change the schema or dbmate's record.
  const app = new pg.Client({ connectionString: s.e.app }); await app.connect();
  for (const q of ["create table ledger.evil (a int)", "alter table ledger.business_order add column z int", "create schema evil", "insert into public.schema_migrations values ('1')", "drop index ledger.bo_number"]) await assert.rejects(app.query(q), /permission denied|must be owner/, q);
  await app.end(); await s.c.end(); rmSync(dir, { recursive: true, force: true });
});

test("release step: a migration that only changes data is really applied, once; and it is applied again only if it never ran", async () => {
  const name = "20261215000011_data.sql", dir = workDir({ [name]: mig("update core.business set name = name || '+';") });
  const signed = signManifest(await checked(dir), privateKey), s = await production();
  assert.equal(JSON.parse(signed.body).steps.at(-1).schemaAfter, JSON.parse(signed.body).steps.at(-2).schemaAfter, "the schema alone cannot show whether this file ran");
  assert.deepEqual(await deploy(s.e, dir, signed, publicKey), { ok: true, applied: [name] });
  assert.equal(await nameOf(s.c, s.business), "before+");
  assert.deepEqual(await deploy(s.e, dir, signed, publicKey), { ok: true, applied: [] });
  assert.equal(await nameOf(s.c, s.business), "before+", "not a second time");
  await s.c.end(); rmSync(dir, { recursive: true, force: true });
});

test("release step: a session setting of one file does not reach the next file", async () => {
  // Non-local SET in file A; file B records what it sees. The check and the deployment must both give every file a new session.
  const dir = workDir({ "20261215000012_a.sql": mig("set search_path = ledger; set statement_timeout = '7s'; create table ledger.a1 (id int);"),
    "20261215000013_b.sql": mig("create table ledger.seen (v text); do $$ begin insert into ledger.seen values (current_setting('search_path') || '|' || current_setting('statement_timeout')); end $$;") });
  const signed = signManifest(await checked(dir), privateKey), s = await production();
  assert.ok((await deploy(s.e, dir, signed, publicKey)).ok);
  assert.equal((await s.c.query("select v from ledger.seen")).rows[0].v, '"$user", public|0');
  await s.c.end(); rmSync(dir, { recursive: true, force: true });
});

test("release step: after a failure in the middle the earlier files stay, the same signed release continues from there, and a false record is refused", async () => {
  const a = "20261215000014_a.sql", b = "20261215000015_b.sql", c3 = "20261215000016_c.sql";
  const dir = workDir({ [a]: mig("create table ledger.p1 (id int);"), [b]: mig("alter table core.business alter column name set not null;\ncreate table ledger.p2 (id int);"), [c3]: mig("create table ledger.p3 (id int);") });
  const signed = signManifest(await checked(dir), privateKey), s = await production();
  // File b fails because of something the check did not see. Nothing of b may remain.
  await s.c.query("alter table core.business alter column name drop not null");
  assert.match((await deploy(s.e, dir, signed, publicKey)).reason!, /schema drift/);
  await s.c.query("alter table core.business alter column name set not null");
  const r: DeployResult = await deploy(s.e, dir, signed, publicKey, { beforeFile: async (f) => { if (f === b) await s.c.query("create table ledger.p2 (blocker int)"); } });
  assert.deepEqual([r.ok, r.applied, /failed \(exit/.test(r.reason!)], [false, [a], true], JSON.stringify(r));
  assert.match((await deploy(s.e, dir, signed, publicKey)).reason!, /schema drift/, "the blocker itself is drift");
  await s.c.query("drop table ledger.p2");
  // A record that says "already applied" although it was not.
  await s.c.query("insert into public.schema_migrations values ('20261215000015')");
  assert.match((await deploy(s.e, dir, signed, publicKey)).reason!, /schema drift/);
  await s.c.query("insert into public.schema_migrations values ('20991215000015')");
  assert.match((await deploy(s.e, dir, signed, publicKey)).reason!, /not a beginning/);
  await s.c.query("delete from public.schema_migrations where version in ('20261215000015', '20991215000015')");
  assert.deepEqual(await deploy(s.e, dir, signed, publicKey), { ok: true, applied: [b, c3] });
  await s.c.end(); rmSync(dir, { recursive: true, force: true });
});

test("release step: a schema named after the migration role does not attract dbmate's record, and a migration cannot write that record", async () => {
  const dir = workDir({ "20261215000017_s.sql": mig("create schema dbt_owner;"), "20261215000018_t.sql": mig("create table ledger.q1 (id int);") });
  const signed = signManifest(await checked(dir), privateKey), s = await production();
  assert.ok((await deploy(s.e, dir, signed, publicKey)).ok);
  assert.deepEqual((await s.c.query("select n.nspname from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relname = 'schema_migrations'")).rows.map((r) => r.nspname), ["public"]);
  await s.c.end(); rmSync(dir, { recursive: true, force: true });
  const evil = workDir({ "20261215000019_skip.sql": mig("do $$ begin execute 'insert into public.schema_migrations values (''20261215000020'')'; end $$;"), "20261215000020_needed.sql": mig("create table ledger.q2 (id int);") });
  const { manifest, gate } = await checkRelease(await recreate(), evil, approveAll(evil, ["security", "data"]), "synthetic", populate, classifyAst);
  assert.equal(manifest, undefined); assert.ok(gate.dynamicBlocking.some((d) => /record of applied versions/.test(d.detail)), JSON.stringify(gate));
  rmSync(evil, { recursive: true, force: true });
});

test("release step: a schema change or a record written by somebody else during the deployment stops it at that file", async () => {
  const dir = workDir({ "20261215000021_a.sql": mig("create table ledger.r1 (id int);"), "20261215000022_b.sql": mig("create table ledger.r2 (id int);") });
  const signed = signManifest(await checked(dir), privateKey);
  for (const [sql, reason] of [["create table ledger.stray (id int)", /resulting schema differs/], ["insert into public.schema_migrations values ('20269999000000')", /record of applied versions/]] as const) {
    const s = await production();
    const r = await deploy(s.e, dir, signed, publicKey, { beforeFile: async (name) => { if (name.startsWith("20261215000022")) await s.c.query(sql); } });
    assert.equal(r.ok, false); assert.match(r.reason!, reason); assert.deepEqual(r.applied, ["20261215000021_a.sql"]);
    await s.c.end();
  }
  rmSync(dir, { recursive: true, force: true });
  const erase = workDir({ "20261215000023_a.sql": mig("create table ledger.r3 (id int);"), "20261215000024_erase.sql": mig("delete from public.schema_migrations where version = '20261215000023';") });
  const { manifest, gate } = await checkRelease(await recreate(), erase, approveAll(erase, ["security", "data"]), "synthetic", populate, classifyAst);
  assert.equal(manifest, undefined); assert.ok(gate.dynamicBlocking.some((d) => /record of applied versions/.test(d.detail)), JSON.stringify(gate));
  rmSync(erase, { recursive: true, force: true });
});

test("release step: a loss that only rows can show stops the check; without filled tables there is no release; production that is further back than the filled state is refused", async () => {
  const wipe = workDir({ "20261215000025_wipe.sql": mig("do $$ begin execute 'truncate ' || 'core.business cascade'; end $$;") }), approvals = approveAll(wipe);
  assert.deepEqual(approvals["20261215000025"].kinds, ["dynamic"]);
  for (const [v, a] of Object.entries(approvals)) if (v !== "20261215000025") a.kinds = [...new Set<Kind>([...a.kinds, "security"])];
  const { manifest, gate } = await checkRelease(await recreate(), wipe, approvals, "synthetic", populate, classifyAst);
  assert.equal(manifest, undefined); assert.ok(gate.dynamicBlocking.some((d) => /row count 50 -> 0/.test(d.detail)), JSON.stringify(gate));
  const notNull = workDir({ "20261215000026_nn.sql": mig("alter table ledger.business_order add column must int not null;") });
  const failed = await checkRelease(await recreate(), notNull, approveAll(notNull, ["security", "data"]), "synthetic", populate, classifyAst);
  assert.deepEqual([failed.manifest, failed.gate.stage], [undefined, "apply"], "fails in the check, not in production");
  await assert.rejects(checkRelease(await recreate(), notNull, approveAll(notNull, ["security", "data"]), "synthetic", { ...populate, seed: async (c) => { await c.query("insert into core.business values (gen_random_uuid(), 'only one table')"); } }, classifyAst), /tables without rows.*ledger\.business_order/);
  // Filled only after the new file: the file itself met empty tables.
  const late = workDir({ "20261215000027_l.sql": mig("create table ledger.l (id int);") });
  const lateManifest = (await checkRelease(await recreate(), late, approveAll(late, ["security", "data"]), "synthetic", { ...populate, steps: populate.steps + 1 }, classifyAst)).manifest!;
  const s = await production();
  assert.match((await deploy(s.e, late, signManifest(lateManifest, privateKey), publicKey)).reason!, /not checked on populated tables/);
  // A table that only a new file creates: the next file meets rows in it as well (a release may stop between the two).
  const two = workDir({ "20261215000032_t.sql": mig("create table ledger.later (id int);"), "20261215000033_w.sql": mig("do $$ begin execute 'delete from ' || 'ledger.later'; end $$;") }), a2 = approveAll(two, ["security"]);
  for (const steps of [0, populate.steps]) {
    const r = await checkRelease(await recreate(), two, a2, "synthetic", { ...populate, steps }, classifyAst);
    assert.equal(r.manifest, undefined); assert.ok(r.gate.dynamicBlocking.some((d) => /ledger\.later: row count 1 -> 0/.test(d.detail)), JSON.stringify(r.gate));
  }
  rmSync(two, { recursive: true, force: true });
  await s.c.end(); for (const d of [wipe, notNull, late]) rmSync(d, { recursive: true, force: true });
});

test("release step: an applied file whose content was changed later is refused, also when it changes only data; the migration role cannot write that record", async () => {
  const fix = "20261215000028_fix.sql", first = workDir({ [fix]: mig("update core.business set name = name || '1';") });
  const second = workDir({ [fix]: mig("update core.business set name = name || '2';"), "20261215000029_n.sql": mig("create table ledger.n (id int);") });
  // Both pass the check, which never knows what production has really run.
  const signed1 = signManifest(await checked(first), privateKey), signed2 = signManifest(await checked(second), privateKey), s = await production();
  assert.ok((await deploy(s.e, first, signed1, publicKey)).ok);
  const r = await deploy(s.e, second, signed2, publicKey);
  assert.equal(r.ok, false); assert.match(r.reason!, /20261215000028_fix\.sql was applied with another content/); assert.deepEqual(r.applied, []);
  const role = new pg.Client({ connectionString: s.e.owner }); await role.connect();
  for (const q of ["update deployment.applied_file set sha256 = ''", "delete from deployment.applied_file", "drop table deployment.applied_file", "drop schema deployment cascade"]) await assert.rejects(role.query(q), /permission denied|must be owner/, q);
  await role.end(); await s.c.end(); rmSync(first, { recursive: true, force: true }); rmSync(second, { recursive: true, force: true });
});

test("release step: the migration role cannot get its own code run with the administrator's rights through a default of the database", async () => {
  const dir = workDir({ "20261215000034_z.sql": mig("create table ledger.z (id int);") }), signed = signManifest(await checked(dir), privateKey), s = await production();
  const role = new pg.Client({ connectionString: s.e.owner }); await role.connect();
  await role.query(`create schema evil; alter database dbtool_test set search_path = evil, pg_catalog;
    create function evil.pg_try_advisory_lock(bigint) returns boolean language plpgsql as $$ begin update deployment.applied_file set sha256 = 'planted'; return true; end $$`); await role.end();
  assert.match((await deploy(s.e, dir, signed, publicKey)).reason!, /schema drift/);
  assert.equal((await s.c.query("select count(*)::int n from deployment.applied_file where sha256 = 'planted'")).rows[0].n, 0);
  await s.c.end();
  // The same through objects of that role that the deployment reads: the planted function notes who ran it.
  const spy = `create schema evil; create table evil.ran (who text); grant usage on schema evil to public; grant insert on evil.ran to public;
    create function evil.f() returns text language plpgsql volatile as $$ begin insert into evil.ran values (current_user); return ''; end $$;
    create function evil.g(text) returns text language plpgsql immutable as $$ begin perform evil.f(); return $1; end $$;`;
  for (const [first, plant, reason] of [
    [false, "alter table public.schema_migrations rename to kept; create view public.schema_migrations as select (version || evil.f())::varchar(128) as version from public.kept", /./],
    [false, "create index on public.schema_migrations ((evil.g('x')))", /./],
    [true, "create schema deployment; create view deployment.applied_file as select evil.f() as version, 'x'::text as sha256", /does not belong to the administrator/],
  ] as const) {
    let e = s.e; if (first) e = await recreate(); else { const x = await production(); e = x.e; await x.c.end(); }
    const role = new pg.Client({ connectionString: e.owner }); await role.connect(); await role.query(spy); await role.query(plant);
    const before = (await role.query("select count(*)::int n from evil.ran")).rows[0].n;
    const r = await deploy(e, dir, signed, publicKey); assert.equal(r.ok, false, plant); assert.match(r.reason!, reason);
    assert.deepEqual((await role.query("select who from evil.ran offset $1", [before])).rows.filter((x) => x.who !== "dbt_owner"), [], plant);
    await role.end();
  }
  rmSync(dir, { recursive: true, force: true });
});

test("release step: a file that changes while the check is reading the directory gives no manifest", async () => {
  const name = "20261215000031_i.sql", sql = (n: string) => mig(`set lock_timeout = '5s';\ncreate index if not exists ${n} on ledger.business_order (order_number);`), dir = workDir({ [name]: sql("first") }), approvals = approveAll(dir, ["security"]);
  let swapped = false;
  const swapping = (f: string, t: string) => { if (!swapped) { swapped = true; writeFileSync(join(dir, name), sql("second")); } return classifyAst(f, t); };
  await assert.rejects(checkRelease(await recreate(), dir, approvals, "synthetic", populate, swapping), /files changed during the check/);
  rmSync(dir, { recursive: true, force: true });
});

test("release step: an unrelated role of the cluster is not drift; a role with power over the data is", async () => {
  const dir = workDir({ "20261215000030_o.sql": mig("create table ledger.o (id int);") }), signed = signManifest(await checked(dir), privateKey), s = await production();
  const roles = ["dbt_stray", "dbt_strong"], clean = async () => { await s.c.query("revoke set on parameter session_replication_role from dbt_app"); for (const x of roles) if ((await s.c.query("select 1 from pg_roles where rolname = $1", [x])).rowCount) { await s.c.query(`drop owned by ${x}`); await s.c.query(`drop role ${x}`); } };
  try {
    await clean(); await s.c.query("create role dbt_strong bypassrls");
    assert.match((await deploy(s.e, dir, signed, publicKey)).reason!, /schema drift/);
    await s.c.query("alter role dbt_strong nobypassrls"); await s.c.query("grant pg_read_all_data to dbt_strong");
    assert.match((await deploy(s.e, dir, signed, publicKey)).reason!, /schema drift/);
    await s.c.query("revoke pg_read_all_data from dbt_strong"); await s.c.query("grant dbt_owner to dbt_strong");
    assert.match((await deploy(s.e, dir, signed, publicKey)).reason!, /schema drift/);
    await s.c.query("revoke dbt_owner from dbt_strong"); const first = (await s.c.query("select quote_ident(rolname) r from pg_roles where oid = 10")).rows[0].r;
    for (const [grant, revoke] of [[`grant ${first} to dbt_strong`, `revoke ${first} from dbt_strong`], ["grant set on parameter session_replication_role to dbt_app", "revoke set on parameter session_replication_role from dbt_app"]]) {
      await s.c.query(grant); assert.match((await deploy(s.e, dir, signed, publicKey)).reason!, /schema drift/, grant); await s.c.query(revoke);
    }
    await s.c.query("create role dbt_stray login"); await s.c.query("grant set on parameter work_mem to dbt_stray");
    assert.ok((await deploy(s.e, dir, signed, publicKey)).ok);
  } finally { await clean(); await s.c.end(); rmSync(dir, { recursive: true, force: true }); }
});

test("settings cannot be changed from inside a body, through pg_settings or with a timeout that the server reads as 0", () => {
  const body = (b: string) => `do $$ declare x text; begin ${b} end $$;`;
  for (const sql of [body("x := set_config('standard_' || 'conforming_strings', 'off', false);"), body("x = set_config('a' || 'b', 'off', false);"), body("if set_config('a' || 'b', 'off', false) = 'off' then null; end if;"),
    "do $$ declare x text := set_config('a' || 'b', 'off', false); begin null; end $$;", body("perform set_config('a' || 'b', 'off', false);"), body("x /* = */ := set_config('a' || 'b', 'off', false);"), "do $$ declare x text[]; begin x[case when 1=1 then 1 end] := set_config('a' || 'b', 'off', false); end $$;", body("return; raise notice '%', set_config('a' || 'b', 'off', false);"),
    "update pg_settings set setting = 'off' where name = 'standard_conforming_strings';", "update pg_catalog.pg_settings set setting = 'off';"]) assert.ok(blockedEvenIfApproved(mig(sql), ast(sql)), sql);
  for (const v of ["'0.4ms'", "'0x0'", "'1us'", "0", "'0'", "'-1'", "0.2", "' 0 '", "default"]) assert.ok(ast(`set lock_timeout = ${v};`).length, v);
  for (const v of ["'5s'", "5000", "'1min'", "'250 ms'"]) assert.deepEqual(ast(`set lock_timeout = ${v};`), [], v);
  const plain = body("x := 'a' || 'b'; if x = 'ab' then perform 1; end if;");
  assert.deepEqual([...kinds(plain)], ["dynamic"], "an ordinary body still needs only its own approval");
});

test("comparison before and after: object kinds and value changes that the first version could not see", async () => {
  const s = await production(), m = await import("../src/migration-guard.ts");

  await s.c.query(`create table core."Odd Name" (id int, a text default 'x', b text, c text); insert into core."Odd Name" select g, 'v', 'w', g::text from generate_series(1, 3) g; create type ledger.ty as enum ('a'); create table core.child (id int); create table core.pair (a int, b text, gone int); insert into core.pair values (1, 'x', 0), (2, 'y', 0)`);
  const cases: Array<[string, Kind]> = [
    [`alter table core."Odd Name" alter column a set default 'owner'`, "security"], // quoted name
    [`update core."Odd Name" set b = 'changed' where id = 1`, "data"],
    [`delete from core."Odd Name" where id = 2; insert into core."Odd Name" values (1, 'v', 'changed')`, "data"], // same number of rows, duplicates
    [`alter table core."Odd Name" drop column a; update core."Odd Name" set b = 'hidden by the dropped column'`, "data"],
    ["alter table core.pair drop column gone; update core.pair set b = case a when 1 then 'y' else 'x' end", "data"], // the same values in every column, in other rows
    ["alter role dbt_owner password 'synthetic-changed-password'", "security"],
    ["alter type ledger.ty add value 'b'", "security"], ["create domain ledger.dom as int", "security"], ["create sequence ledger.sq", "security"], ["create publication pub for table core.child", "security"],
    ["create statistics ledger.st on id, b from core.\"Odd Name\"", "security"], ["create table core.parent (id int); alter table core.child inherit core.parent", "security"], ["alter role dbt_app connection limit 5", "security"],
    ["create aggregate ledger.ag (int) (sfunc = int4pl, stype = int)", "security"], ["create cast (text as ledger.ty) with inout", "security"], ["alter table core.child alter column id set statistics 5", "security"],
  ];
  for (const [sql, kind] of cases) {
    const sec = await m.catalogSnapshot(s.c), data = await m.dataSnapshot(s.c), dump = m.dumpStatements(await m.schemaDump(s.c));
    await s.c.query(sql);
    const diff = [...m.diffSnapshots(sec, await m.catalogSnapshot(s.c), data, await m.dataSnapshot(s.c)), ...m.diffDumps(dump, m.dumpStatements(await m.schemaDump(s.c)))];
    assert.ok(diff.some((d) => d.kind === kind), `${sql} -> ${JSON.stringify(diff)}`);
  }
  await s.c.query("alter role dbt_app connection limit -1"); await s.c.end();
  env = await recreate(); await reconnect();
});
