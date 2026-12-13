// Database tools experiment, migrations with dbmate 2.39.0 (V4–V9). Criteria: docs/research/database-access-and-migrations.md §5.
// Each test starts from a fresh scratch database; migrations run as the non-superuser owner role.
// Run: node --env-file=../.env --test --test-concurrency=1 test/migrations.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import pg from "pg";
import { dbmate, dbmateNative, recreate, securitySnapshot, type Env } from "../src/setup.ts";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function client(url: string) { const c = new pg.Client({ connectionString: url }); await c.connect(); return c; }

async function populate(ownerUrl: string, rows: number) {
  const c = await client(ownerUrl);
  const biz = randomUUID();
  await c.query("insert into core.business values ($1, 'P')", [biz]);
  // The owner is subject to FORCE RLS: set the scope for the bulk insert.
  await c.query("begin");
  await c.query("select set_config('app.business_id', $1, true)", [biz]);
  await c.query(`insert into ledger.business_order (business_id, id, order_number, total, currency)
                 select $1, gen_random_uuid(), 'o' || g, (g || '.' || lpad((g % 100)::text, 2, '0'))::numeric, 'TRY'
                 from generate_series(1, $2::int) g`, [biz, rows]);
  await c.query("commit");
  await c.end();
  return biz;
}

async function countAndSum(adminUrl: string) {
  const c = await client(adminUrl); // superuser bypasses RLS: used only to verify, never by the application
  const r = (await c.query("select count(*)::int n, sum(total)::text s from ledger.business_order")).rows[0];
  await c.end();
  return r;
}

test("V4/V5/V9: up, down, up on a populated database keeps data and security objects identical (PostgreSQL 18)", async () => {
  const env = await recreate();
  assert.equal((await dbmate(env, ["up"]).done).code, 0);
  await populate(env.owner, 10_000);
  const before = await countAndSum(env.admin);
  const admin = await client(env.admin);
  const snap1 = await securitySnapshot(admin);
  const version = (await admin.query("select version()")).rows[0].version;
  assert.match(version, /PostgreSQL 18/);
  // Roll back the last (additive) migration and re-apply it on the populated table.
  const down = await dbmate(env, ["rollback"]).done;
  assert.equal(down.code, 0, down.stderr);
  const cols = (await admin.query(`select count(*)::int n from information_schema.columns where table_schema='ledger' and table_name='business_order' and column_name='note'`)).rows[0].n;
  assert.equal(cols, 0);
  assert.equal((await dbmate(env, ["up"]).done).code, 0);
  assert.deepEqual(await countAndSum(env.admin), before);
  assert.equal(await securitySnapshot(admin), snap1);
  // dbmate records applied versions in its own table.
  const versions = (await admin.query("select version from public.schema_migrations order by 1")).rows.map((r) => r.version);
  assert.deepEqual(versions, ["20261214000001", "20261214000002", "20261214000003"]);
  await admin.end();
});

test("V4: full down to empty and up again restores every security object (owner, RLS, policies, definer functions, grants)", async () => {
  const env = await recreate();
  assert.equal((await dbmate(env, ["up"]).done).code, 0);
  const admin = await client(env.admin);
  const snap1 = await securitySnapshot(admin);
  for (let i = 0; i < 3; i++) assert.equal((await dbmate(env, ["rollback"]).done).code, 0);
  const left = (await admin.query("select count(*)::int n from pg_namespace where nspname in ('core','ledger','sec')")).rows[0].n;
  assert.equal(left, 0);
  assert.equal((await dbmate(env, ["up"]).done).code, 0);
  assert.equal(await securitySnapshot(admin), snap1);
  await admin.end();
});

test("V5: a destructive migration runs without any warning from the tool (data loss is not detected by dbmate)", async () => {
  const env = await recreate();
  assert.equal((await dbmate(env, ["up"]).done).code, 0);
  await populate(env.owner, 100);
  const owner = await client(env.owner);
  await owner.query("begin");
  const biz = (await owner.query("select id from core.business limit 1")).rows[0].id;
  await owner.query("select set_config('app.business_id', $1, true)", [biz]);
  await owner.query("update ledger.business_order set note = 'kept?'");
  await owner.query("commit");
  await owner.end();
  const r = await dbmate(env, ["up"], ["db/migrations", "db/scenario-dataloss"]).done;
  assert.equal(r.code, 0);
  assert.doesNotMatch(r.stdout + r.stderr, /warn|data loss|destructive/i); // the tool does not flag it
  const admin = await client(env.admin);
  const cols = (await admin.query(`select count(*)::int n from information_schema.columns where table_schema='ledger' and column_name='note'`)).rows[0].n;
  assert.equal(cols, 0); // the column and its data are gone; rollback re-adds an empty column only
  assert.equal((await dbmate(env, ["rollback"], ["db/migrations", "db/scenario-dataloss"]).done).code, 0);
  const notes = (await admin.query(`select count(*)::int n from ledger.business_order where note is not null`)).rows[0].n;
  assert.equal(notes, 0);
  await admin.end();
});

async function killDuringSleep(env: Env, dirs: string[], marker: string) {
  const run = dbmateNative(env, ["up"], dirs);
  const admin = await client(env.admin);
  let backend: number | null = null;
  for (let i = 0; i < 50 && backend === null; i++) {
    await sleep(100);
    const r = await admin.query(`select pid from pg_stat_activity where query like $1 and pid <> pg_backend_pid()`, [`%${marker}%pg_sleep(4)%`]);
    backend = r.rows[0]?.pid ?? null;
  }
  assert.ok(backend, "slow migration did not start");
  run.kill(); // terminate the dbmate process itself, as a crash or OOM kill would
  const res = await run.done;
  assert.notEqual(res.code, 0);
  // Wait until the server has noticed the lost client and finished with that backend.
  let gone = false;
  for (let i = 0; i < 100 && !gone; i++) {
    gone = !(await admin.query(`select 1 from pg_stat_activity where pid = $1`, [backend])).rowCount;
    if (!gone) await sleep(100);
  }
  assert.ok(gone, "the server did not end the killed client's backend within 10 s");
  return admin;
}

test("V6: killing the dbmate process mid-migration leaves no partial change and no version record; a rerun completes", async () => {
  const env = await recreate();
  assert.equal((await dbmate(env, ["up"]).done).code, 0);
  const admin = await killDuringSleep(env, ["db/migrations", "db/scenario-slow"], "slow_marker (id");
  assert.equal((await admin.query(`select to_regclass('ledger.slow_marker') t`)).rows[0].t, null, "the open transaction was rolled back");
  assert.equal((await admin.query(`select count(*)::int n from public.schema_migrations where version = '20261214000020'`)).rows[0].n, 0);
  assert.equal((await dbmate(env, ["up"], ["db/migrations", "db/scenario-slow"]).done).code, 0);
  assert.equal((await admin.query(`select count(*)::int n from ledger.slow_marker`)).rows[0].n, 1);
  await admin.end();
});

test("V6 control: with transaction:false the killed run's body still commits but no version is recorded (characterisation)", async () => {
  const env = await recreate();
  assert.equal((await dbmate(env, ["up"]).done).code, 0);
  const admin = await killDuringSleep(env, ["db/migrations", "db/scenario-slow-notx"], "slow_marker_notx");
  const table = (await admin.query(`select to_regclass('ledger.slow_marker_notx') t`)).rows[0].t;
  const version = (await admin.query(`select count(*)::int n from public.schema_migrations where version = '20261214000021'`)).rows[0].n;
  const rerun = await dbmate(env, ["up"], ["db/migrations", "db/scenario-slow-notx"]).done;
  console.log(`V6 control (transaction:false): table after kill=${table !== null}, version row=${version}, rerun exit=${rerun.code}`);
  assert.notEqual(table, null, "without a transaction the body committed");
  assert.equal(version, 0);
  assert.notEqual(rerun.code, 0, "the rerun fails on the half-applied change");
  await admin.end();
});

test("V7: two concurrent runs with --migration-lock apply the migration exactly once", async () => {
  const env = await recreate();
  assert.equal((await dbmate(env, ["up"]).done).code, 0);
  const a = dbmate(env, ["--migration-lock", "up"], ["db/migrations", "db/scenario-slow"]);
  await sleep(300);
  const b = dbmate(env, ["--migration-lock", "up"], ["db/migrations", "db/scenario-slow"]);
  const [ra, rb] = await Promise.all([a.done, b.done]);
  assert.equal(ra.code, 0, ra.stderr);
  assert.equal(rb.code, 0, rb.stderr);
  const admin = await client(env.admin);
  assert.equal((await admin.query(`select count(*)::int n from ledger.slow_marker`)).rows[0].n, 1);
  assert.equal((await admin.query(`select count(*)::int n from public.schema_migrations where version = '20261214000020'`)).rows[0].n, 1);
  await admin.end();
});

test("V7 (control): two concurrent runs without the lock — recorded as observed behaviour", async (t) => {
  const env = await recreate();
  assert.equal((await dbmate(env, ["up"]).done).code, 0);
  const a = dbmate(env, ["up"], ["db/migrations", "db/scenario-slow"]);
  await sleep(300);
  const b = dbmate(env, ["up"], ["db/migrations", "db/scenario-slow"]);
  const [ra, rb] = await Promise.all([a.done, b.done]);
  const admin = await client(env.admin);
  const n = (await admin.query(`select count(*)::int n from public.schema_migrations where version = '20261214000020'`)).rows[0].n;
  await admin.end();
  t.diagnostic(`without lock: exit codes ${ra.code}/${rb.code}, version rows ${n}`);
  assert.equal(n, 1); // the second run fails (duplicate table) inside its transaction rather than applying twice
  assert.ok(ra.code !== 0 || rb.code !== 0);
});

test("V8: a migration that needs a lock held by another session fails fast with lock_timeout", async () => {
  const env = await recreate();
  assert.equal((await dbmate(env, ["up"]).done).code, 0);
  const holder = await client(env.admin);
  await holder.query("begin");
  await holder.query("lock table ledger.business_order in access share mode");
  const t0 = Date.now();
  const r = await dbmate(env, ["up"], ["db/migrations", "db/scenario-lock"]).done;
  const ms = Date.now() - t0;
  await holder.query("rollback");
  await holder.end();
  assert.notEqual(r.code, 0);
  assert.match(r.stderr + r.stdout, /lock timeout/i);
  assert.ok(ms < 15_000, `took ${ms} ms`);
  assert.equal((await dbmate(env, ["up"], ["db/migrations", "db/scenario-lock"]).done).code, 0);
});
