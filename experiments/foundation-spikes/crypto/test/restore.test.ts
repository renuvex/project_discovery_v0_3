// Key usage counters across REAL PostgreSQL backups: pg_dump/pg_restore of the key database, and a pg_basebackup started as
// a separate temporary server inside the spike container. Also: crash after a reservation, interrupted re-encryption.
// Synthetic data; scratch databases crypto_test_bk*; the key directory is a temporary folder.
// Run: node --env-file=../.env --test --test-concurrency=1 test/restore.test.ts
import { test, before, after, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import pg from "pg";
import { recreateDatabase, serverUrl } from "../src/db.ts";
import { CryptoError, type DataContext } from "../src/envelope.ts";
import { DB_IDENTITY, Encryptor, KekProvider, SCHEMA_SQL, acceptRestoredDatabase, bindDatabase, createDek, databaseIdentity, decrypt, nextDekVersion, reencrypt, registerKek, reserve, revokeDekVersion, storeEncrypted } from "../src/keystore.ts";

const C = "foundation-spikes-spike-pg-1", LIVE = "crypto_test_bk";
const ctx = (record: string): DataContext => ({ business: "biz-A", connection: "c", record, purpose: "p", dataType: "credential" });
const codeOf = (p: Promise<unknown>) => p.then(() => "OK", (e) => (e instanceof CryptoError ? e.code : `OTHER:${e}`));
const inContainer = (script: string, user = "postgres") => execFileSync("docker", ["exec", "-u", user, "-e", "PGUSER=" + process.env.SPIKE_PG_USER, C, "sh", "-c", script], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const pools: pg.Pool[] = [], dirs: string[] = [];
const pool = (url: string) => { const p = new pg.Pool({ connectionString: url, max: 6 }); p.on("error", () => {}); pools.push(p); return p; };
const tempDir = () => { const d = mkdtempSync(join(tmpdir(), "spike-bk-")); dirs.push(d); return d; };
let db: pg.Pool, keks: KekProvider, dir = "";

beforeEach(async () => {
  dir = tempDir(); keks = new KekProvider(dir); keks.restrictAccess();
  db = pool(await recreateDatabase(LIVE));
  await db.query(SCHEMA_SQL); await bindDatabase(db, keks);
  keks.create("kek", 1); await registerKek(db, keks, "kek", 1, 100);
  await createDek(db, keks, "dek", 1, "biz-A", "kek", 1, 100_000);
});
afterEach(async () => { for (const p of pools.splice(0)) await p.end().catch(() => {}); });
after(async () => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
  const admin = new pg.Client({ connectionString: serverUrl() }); await admin.connect();
  for (const n of [LIVE, `${LIVE}_restored`]) await admin.query(`drop database if exists ${n} with (force)`);
  await admin.end();
  inContainer("rm -f /tmp/crypto-bk.dump");
});
before(() => { inContainer("rm -rf /tmp/crypto-bk.dump /tmp/crypto-base"); });

const write = async (d: pg.Pool, k: KekProvider, record: string, block = 8) => { const e = new Encryptor(d, k, "dek", block); await storeEncrypted(d, record, "biz-A", await e.encrypt(ctx(record), Buffer.from(`value of ${record}`))); };
const read = async (d: pg.Pool, k: KekProvider, record: string) => (await decrypt(d, k, ctx(record), (await d.query("select envelope from secret_store where record_id = $1", [record])).rows[0].envelope)).toString();
const python = (url: string, keyDir: string) => {
  const w = tempDir(), src = join(w, "i.json"), dst = join(w, "o.json"); writeFileSync(src, JSON.stringify({ dek: "dek", block: 4, count: 1 }));
  execFileSync("uv", ["run", "--quiet", "python", "cli.py", "reserve", src, dst], { cwd: resolve(import.meta.dirname, "../py"), env: { ...process.env, SPIKE_DB_URL: url, KEK_DIR: keyDir }, stdio: "ignore" });
  return JSON.parse(readFileSync(dst, "utf8")).results[0].code ?? "OK";
};
async function dumpAndRestore(between: () => Promise<void>): Promise<{ restored: pg.Pool; url: string }> {
  inContainer(`pg_dump -Fc -d ${LIVE} -f /tmp/crypto-bk.dump`);
  await between();
  const url = await recreateDatabase(`${LIVE}_restored`);
  inContainer(`pg_restore -d ${LIVE}_restored --exit-on-error /tmp/crypto-bk.dump`);
  return { restored: pool(url), url };
}

test("database restored from an older dump, key directory current: nothing is encrypted with the old keys in either language; old data stays readable; a confirmed restore continues with new keys", async () => {
  await write(db, keks, "before-backup");
  const { restored, url } = await dumpAndRestore(async () => { for (let i = 0; i < 5; i++) await write(db, keks, `after-${i}`, 16); });
  assert.notEqual(await databaseIdentity(restored), await databaseIdentity(db), "a restored copy is another instance");
  assert.equal(await codeOf(reserve(restored, keks, "dek", 1)), "DATABASE_NOT_CONFIRMED");
  assert.equal(python(url, dir), "DATABASE_NOT_CONFIRMED");
  assert.equal(await codeOf(createDek(restored, keks, "dek2", 1, "biz-A", "kek", 1, 10)), "DATABASE_NOT_CONFIRMED", "no wrapping with the old KEK either");
  assert.equal(await read(restored, keks, "before-backup"), "value of before-backup");
  assert.equal(await read(db, keks, "after-0"), "value of after-0", "the original instance is not disturbed");
  assert.deepEqual(await acceptRestoredDatabase(restored, keks), { deks: 1, keks: 1 });
  assert.equal(await codeOf(reserve(restored, keks, "dek", 1)), "DEK_EXHAUSTED", "no active version until a new one exists");
  assert.equal(await codeOf(createDek(restored, keks, "dek", 2, "biz-A", "kek", 1, 100)), "KEK_EXHAUSTED");
  keks.create("kek", 2); await registerKek(restored, keks, "kek", 2, 100);
  await createDek(restored, keks, "dek", await nextDekVersion(restored, keks, "dek"), "biz-A", "kek", 2, 100_000);
  await write(restored, keks, "after-restore");
  assert.deepEqual([await read(restored, keks, "after-restore"), await read(restored, keks, "before-backup")], ["value of after-restore", "value of before-backup"]);
  assert.equal(python(url, dir), "OK");
});

test("without the instance check the usage mark alone still detects the older dump", async () => {
  await write(db, keks, "a", 4);
  const { restored } = await dumpAndRestore(async () => { await write(db, keks, "b", 400); });
  keks.writeBinding(await databaseIdentity(restored), true); // an operator skipped acceptRestoredDatabase()
  assert.equal(await codeOf(reserve(restored, keks, "dek", 1)), "DEK_USAGE_UNTRUSTED");
});

test("database AND key directory restored from the same old backup: the marks agree and prove nothing, the instance check refuses", async () => {
  await write(db, keks, "a", 4);
  const oldDir = tempDir();
  const { restored } = await dumpAndRestore(async () => { cpSync(dir, oldDir, { recursive: true }); await write(db, keks, "b", 400); });
  const oldKeks = new KekProvider(oldDir);
  const counter = Number((await restored.query("select uses_reserved from dek")).rows[0].uses_reserved);
  assert.equal(counter, oldKeks.readHwm("dek", 1), "counter and mark agree although 400 later uses are unknown to both");
  assert.equal(await codeOf(reserve(restored, oldKeks, "dek", 1)), "DATABASE_NOT_CONFIRMED");
});

test("only the key directory restored from an older copy: the database counter is ahead, nothing is used twice, the mark catches up; a version unknown to the restored database is never reused", async () => {
  await write(db, keks, "a", 4);
  const oldDir = tempDir(); cpSync(dir, oldDir, { recursive: true });
  await write(db, keks, "b", 400);
  const oldKeks = new KekProvider(oldDir), used = Number((await db.query("select uses_reserved from dek")).rows[0].uses_reserved);
  const r = await reserve(db, oldKeks, "dek", 10);
  assert.deepEqual([r.start, oldKeks.readHwm("dek", 1)], [used, used + 10]);
  // A DEK version created after the dump: its mark survives in the key directory, so its number is not given out again.
  const { restored } = await dumpAndRestore(async () => { await db.query("update dek set state = 'read_only'"); await createDek(db, keks, "dek", 2, "biz-A", "kek", 1, 100); });
  assert.equal(Number((await restored.query("select max(version) v from dek")).rows[0].v), 1);
  assert.equal(await nextDekVersion(restored, keks, "dek"), 3);
});

test("physical backup (pg_basebackup): recovery that ends on a new timeline is recognised; a plain start of the copy on the old timeline is not (recorded limit)", { timeout: 180_000 }, async () => {
  await write(db, keks, "a", 4);
  const results: Record<string, string> = {};
  for (const mode of ["recovery", "plain-start"]) {
    try {
      inContainer("rm -rf /tmp/crypto-base && pg_basebackup -D /tmp/crypto-base -X stream -c fast && chmod 700 /tmp/crypto-base");
      inContainer(`${mode === "recovery" ? "touch /tmp/crypto-base/recovery.signal && printf \"restore_command = 'false'\\nrecovery_target_action = 'promote'\\n\" >> /tmp/crypto-base/postgresql.auto.conf && " : ""}pg_ctl -D /tmp/crypto-base -w -t 60 -o "-p 5499 -c listen_addresses='' -c unix_socket_directories=/tmp" -l /tmp/crypto-base.log start`);
      for (let i = 0; i < 50 && inContainer(`psql -h /tmp -p 5499 -d ${LIVE} -Atc "select pg_is_in_recovery()"`).trim() !== "f"; i++) await new Promise((r) => setTimeout(r, 200));
      results[mode] = inContainer(`psql -h /tmp -p 5499 -d ${LIVE} -Atc "select ${DB_IDENTITY.replace(/\s+/g, " ")}"`).trim();
      assert.equal(inContainer(`psql -h /tmp -p 5499 -d ${LIVE} -Atc "select count(*) from secret_store"`).trim(), "1", "the data is in the copy");
    } finally { inContainer("pg_ctl -D /tmp/crypto-base -m immediate stop >/dev/null 2>&1; rm -rf /tmp/crypto-base /tmp/crypto-base.log"); }
  }
  const live = await databaseIdentity(db), short = (i: string) => i.replace(/^\d+/, "S").replace(/:[0-9a-f]{32}$/, "");
  console.log(`identity (cluster:timeline:database) live ${short(live)}; after recovery ${short(results.recovery)}; plain start ${short(results["plain-start"])}`);
  assert.notEqual(results.recovery, live, "new timeline: every reservation would be refused until confirmed");
  assert.equal(results["plain-start"], live, "recorded limit: a copy started without recovery (or a disk snapshot) looks like the original");
});

test("a missing or damaged instance record fails closed; binding twice is refused", async () => {
  assert.equal(await codeOf(bindDatabase(db, keks)), "DATABASE_ALREADY_BOUND");
  for (const damage of [() => writeFileSync(join(dir, "database.txt"), ""), () => writeFileSync(join(dir, "database.txt"), "x:y:z"), () => rmSync(join(dir, "database.txt"))]) { damage(); assert.equal(await codeOf(reserve(db, keks, "dek", 1)), "DATABASE_NOT_CONFIRMED"); }
  assert.equal(python(serverUrl(LIVE), dir), "DATABASE_NOT_CONFIRMED");
});

/** Runs a snippet in a separate process that is killed when it prints `kill`. */
function killed(code: string): Promise<void> {
  const k = pathToFileURL(resolve(import.meta.dirname, "../src/keystore.ts")).href;
  return new Promise((done, fail) => {
    const p = spawn(process.execPath, ["--input-type=module-typescript", "-e", `import pg from "pg"; import * as k from "${k}"; const db = new pg.Pool({ connectionString: process.env.U }); const keks = new k.KekProvider(process.env.D);\nconst ctx = (record) => ({ business: "biz-A", connection: "c", record, purpose: "p", dataType: "credential" });\n${code}`],
      { env: { ...process.env, U: serverUrl(LIVE), D: dir }, stdio: ["ignore", "pipe", "pipe"], cwd: resolve(import.meta.dirname, "..") });
    let out = "", err = "";
    p.stderr.on("data", (d) => (err += d));
    p.stdout.on("data", (d) => { out += d; if (out.includes("kill")) p.kill("SIGKILL"); });
    p.on("exit", () => (out.includes("kill") ? done() : fail(new Error(`ended early: ${err.slice(0, 400)}`))));
  });
}

test("a process killed after a reservation: its unused remainder is never handed out again", async () => {
  await killed(`const e = new k.Encryptor(db, keks, "dek", 100); for (let i = 0; i < 3; i++) await e.encrypt(ctx("x" + i), Buffer.from("v")); console.log("kill"); await new Promise((r) => setTimeout(r, 60000));`);
  const r = await reserve(db, keks, "dek", 5);
  assert.equal(r.start, 100, "97 unused encryptions are spent");
  assert.equal(keks.readHwm("dek", 1), 105);
});

test("re-encryption never overwrites a newer value written by the application between its read and its write", async () => {
  await write(db, keks, "busy");
  await db.query("update dek set state = 'read_only' where version = 1");
  await createDek(db, keks, "dek", 2, "biz-A", "kek", 1, 1000);
  const e = new Encryptor(db, keks, "dek", 8);
  let once = true;
  await reencrypt(db, keks, "dek", ctx, { beforeWrite: async (id) => { if (once) { once = false; await storeEncrypted(db, id, "biz-A", await e.encrypt(ctx(id), Buffer.from("newer"))); } } });
  assert.equal(await read(db, keks, "busy"), "newer");
});

test("re-encryption killed in the middle continues where it stopped, with application writes in between; the old version cannot be revoked before the end", async () => {
  for (let i = 0; i < 40; i++) await write(db, keks, `r${String(i).padStart(2, "0")}`, 64);
  await db.query("update dek set state = 'read_only' where version = 1");
  await createDek(db, keks, "dek", 2, "biz-A", "kek", 1, 100_000);
  const old = async () => (await db.query("select count(*)::int n from secret_store where dek_version = 1")).rows[0].n as number;
  await killed(`void k.reencrypt(db, keks, "dek", ctx); for (;;) { const n = (await db.query("select count(*)::int n from secret_store where dek_version = 1")).rows[0].n; if (n < 30) { console.log("kill"); break; } } await new Promise((r) => setTimeout(r, 60000));`);
  const left = await old();
  assert.ok(left > 0 && left < 40, `interrupted in the middle (${left} left)`);
  assert.equal(await codeOf(revokeDekVersion(db, "dek", 1)), "DEK_IN_USE");
  for (let i = 0; i < 40; i++) assert.equal(await read(db, keks, `r${String(i).padStart(2, "0")}`), `value of r${String(i).padStart(2, "0")}`, "readable in between");
  const e = new Encryptor(db, keks, "dek", 8);
  const [n] = await Promise.all([reencrypt(db, keks, "dek", ctx), (async () => { for (const i of ["r05", "r20", "r39"]) await storeEncrypted(db, i, "biz-A", await e.encrypt(ctx(i), Buffer.from(`newer ${i}`))); })()]);
  assert.ok(n <= left);
  assert.equal(await old(), 0);
  for (let i = 0; i < 40; i++) { const id = `r${String(i).padStart(2, "0")}`; assert.equal(await read(db, keks, id), ["r05", "r20", "r39"].includes(id) ? `newer ${id}` : `value of ${id}`); }
  assert.equal(await codeOf(revokeDekVersion(db, "dek", 1)), "OK");

});

test("KEK wraps are counted outside the database too: a rolled back counter, a lost mark or a second registration never gives a fresh budget", async () => {
  await createDek(db, keks, "dek-k2", 1, "biz-A", "kek", 1, 10); // two wraps so far
  await db.query("update kek_usage set wraps_reserved = 0"); // only the table was put back
  assert.equal(await codeOf(createDek(db, keks, "dek-k3", 1, "biz-A", "kek", 1, 10)), "KEK_USAGE_UNTRUSTED");
  assert.equal(await codeOf(createDek(db, keks, "dek-k3", 1, "biz-A", "kek", 1, 10)), "KEK_EXHAUSTED", "this KEK version stays closed");
  await db.query("delete from kek_usage");
  assert.equal(await codeOf(registerKek(db, keks, "kek", 1, 100)), "KEK_ALREADY_REGISTERED");
  keks.create("kek", 2); await registerKek(db, keks, "kek", 2, 100); rmSync(join(dir, "kwm-kek-v2.txt"));
  assert.equal(await codeOf(createDek(db, keks, "dek-k3", 1, "biz-A", "kek", 2, 10)), "KEK_USAGE_UNTRUSTED");
  assert.equal(await codeOf(reserve(db, keks, "dek", 1)), "OK", "data keys are not affected");
});

test("only the key tables put back in place (same database): the marks detect it for data keys and master keys", async () => {
  await write(db, keks, "a", 4);
  inContainer(`pg_dump -Fc -t dek -t kek_usage -d ${LIVE} -f /tmp/crypto-bk.dump`);
  await write(db, keks, "b", 400); await createDek(db, keks, "dek-new", 1, "biz-A", "kek", 1, 10);
  inContainer(`pg_restore --clean -d ${LIVE} --exit-on-error /tmp/crypto-bk.dump`);
  assert.equal(await databaseIdentity(db), keks.readBinding(), "same instance: the identity cannot show it");
  assert.equal(await codeOf(reserve(db, keks, "dek", 1)), "DEK_USAGE_UNTRUSTED");
  assert.equal(await codeOf(createDek(db, keks, "dek-x", 1, "biz-A", "kek", 1, 10)), "KEK_USAGE_UNTRUSTED");
});

test("recorded limit: an old dump restored over the same database together with the old key directory looks unchanged; only the operating rule (accept after every restore) covers it", async () => {
  const old = tempDir(); await write(db, keks, "a", 4);
  inContainer(`pg_dump -Fc -d ${LIVE} -f /tmp/crypto-bk.dump`); cpSync(dir, old, { recursive: true });
  await reserve(db, keks, "dek", 90_000);
  inContainer(`pg_restore --clean -d ${LIVE} --exit-on-error /tmp/crypto-bk.dump`);
  const oldKeks = new KekProvider(old);
  assert.equal(await codeOf(reserve(db, keks, "dek", 1)), "DEK_USAGE_UNTRUSTED", "with the current key directory it is seen");
  inContainer(`pg_restore --clean -d ${LIVE} --exit-on-error /tmp/crypto-bk.dump`);
  assert.equal(await codeOf(reserve(db, oldKeks, "dek", 90_000)), "OK", "NOT detected: the same uses are given a second time");
  await acceptRestoredDatabase(db, oldKeks); // the operating rule
  assert.equal(await codeOf(reserve(db, oldKeks, "dek", 1)), "DEK_EXHAUSTED");
  assert.equal(await read(db, oldKeks, "a"), "value of a");
});

test("a database that already has keys is never bound as if it were new", async () => {
  rmSync(join(dir, "database.txt"));
  assert.equal(await codeOf(bindDatabase(db, keks)), "DATABASE_HAS_KEYS");
  assert.equal(await codeOf(reserve(db, keks, "dek", 1)), "DATABASE_NOT_CONFIRMED");
});

test("re-encryption: one damaged record does not hold up the others and is reported", async () => {
  for (const x of ["r1", "r2", "r3", "r4", "r5", "r6"]) await write(db, keks, x);
  await db.query(`update secret_store set envelope = jsonb_set(envelope, '{ct}', '"AAAA"') where record_id = 'r1'`);
  await db.query(`update secret_store set envelope = envelope - 'iv' where record_id = 'r4'`); await db.query(`update secret_store set envelope = jsonb_set(envelope, '{v}', '9') where record_id = 'r5'`); await db.query(`update secret_store set envelope = jsonb_set(envelope, '{dv}', '77') where record_id = 'r6'`);
  await db.query("update dek set state = 'read_only' where version = 1"); await createDek(db, keks, "dek", 2, "biz-A", "kek", 1, 1000);
  const e: any = await reencrypt(db, keks, "dek", ctx).then(() => null, (x) => x);
  assert.deepEqual([e?.code, e?.records, e?.written], ["RECORDS_NOT_READABLE", ["r1", "r4", "r5", "r6"], 2]);
  for (const x of ["r2", "r3"]) assert.equal(await read(db, keks, x), `value of ${x}`);
  assert.equal(await codeOf(revokeDekVersion(db, "dek", 1)), "DEK_IN_USE", "the damaged record still needs the old key");
});

test("a second recovery from the same base backup after an accepted one: same timeline number, but the token is old; refused", async () => {
  // The token that the second copy brings back is the one from before the first acceptance.
  const before = (await db.query("select token from key_instance")).rows[0].token;
  await acceptRestoredDatabase(db, keks); // stands for the first recovery that was accepted on this timeline
  keks.create("kek", 2); await registerKek(db, keks, "kek", 2, 100); await createDek(db, keks, "dek", 2, "biz-A", "kek", 2, 100);
  assert.equal(await codeOf(reserve(db, keks, "dek", 1)), "OK");
  await db.query("update key_instance set token = $1", [before]);
  assert.equal(await codeOf(reserve(db, keks, "dek", 1)), "DATABASE_NOT_CONFIRMED");
  assert.equal(python(serverUrl(LIVE), dir), "DATABASE_NOT_CONFIRMED");
});

test("blocks reserved before the key directory moved to another instance are worthless, in both languages", async () => {
  const e = new Encryptor(db, keks, "dek", 64);
  await e.encrypt(ctx("one"), Buffer.from("v")); // 63 left
  const w = tempDir(), go = join(w, "go"), ready = join(w, "ready");
  const p = spawn("uv", ["run", "--quiet", "python", "-c", `
import os, time, psycopg
from envelope import CryptoError, DataContext, Encryptor, KekProvider
with psycopg.connect(os.environ["U"], autocommit=True) as c:
    e = Encryptor(c, KekProvider(os.environ["D"]), "dek", 64); x = DataContext("biz-A", "c", "r", "p", "credential")
    e.encrypt(x, b"v"); open(os.environ["READY"], "w").close()
    while not os.path.exists(os.environ["GO"]): time.sleep(0.05)
    try: e.encrypt(x, b"v"); print("OK")
    except CryptoError as err: print(err.code)
`], { cwd: resolve(import.meta.dirname, "../py"), env: { ...process.env, U: serverUrl(LIVE), D: dir, READY: ready, GO: go }, stdio: ["ignore", "pipe", "inherit"] });
  let out = ""; p.stdout.on("data", (d) => (out += d)); const ended = new Promise((r) => p.on("close", r));
  for (let i = 0; i < 400 && !existsSync(ready); i++) await new Promise((r) => setTimeout(r, 50));
  keks.writeBinding((await databaseIdentity(db)).replace(/:\d+:(?=[0-9a-f]{32}$)/, ":999999:"), true); // the directory now counts for a restored copy
  writeFileSync(go, ""); await ended;
  assert.equal(out.trim(), "DATABASE_NOT_CONFIRMED");
  assert.equal(await codeOf(e.encrypt(ctx("two"), Buffer.from("v"))), "DATABASE_NOT_CONFIRMED");
});

test("re-encryption while the key is rotated again and the version in between is revoked: every record stays readable and the run ends", async () => {
  for (let i = 0; i < 6; i++) await write(db, keks, `m${i}`);
  const rotate = async (from: number) => { await db.query("update dek set state = 'read_only' where dek_id = 'dek' and version = $1", [from]); await createDek(db, keks, "dek", from + 1, "biz-A", "kek", 1, 1000); };
  await rotate(1);
  let n = 0, revoked = "";
  // Version 2 is replaced and revoked exactly between the encryption of the first record and its write.
  const done = await reencrypt(db, keks, "dek", ctx, { beforeWrite: async () => { if (n++ === 0) { await rotate(2); revoked = await codeOf(revokeDekVersion(db, "dek", 2)); } } });
  assert.equal(revoked, "OK", "nothing used version 2 yet");
  for (let i = 0; i < 6; i++) assert.equal(await read(db, keks, `m${i}`), `value of m${i}`);
  assert.deepEqual((await db.query("select distinct dek_version v from secret_store")).rows, [{ v: 3 }]);
  assert.equal(done, 6, "only written records are counted");
  // Rotation in the middle of a run without revocation: the next pass brings the first records to the newest version.
  n = 0; await rotate(3);
  await reencrypt(db, keks, "dek", ctx, { beforeWrite: async () => { if (n++ === 3) await rotate(4); } });
  assert.deepEqual((await db.query("select distinct dek_version v from secret_store")).rows, [{ v: 5 }]);
  assert.equal(await codeOf(revokeDekVersion(db, "dek", 1)), "OK");
});

test("key ids that are unsafe as file names are refused", async () => {
  for (const id of ["dek:stream", "Dek", "a/b", "..", "a b", "", "x".repeat(101)]) {
    assert.equal(await codeOf(createDek(db, keks, id, 1, "biz-A", "kek", 1, 10)), "INVALID_DEK", id);
    assert.throws(() => keks.create(id, 1), (e: any) => e.code === "INVALID_KEK", id);
  }
  for (const v of [0, -1, 1.5]) assert.equal(await codeOf(createDek(db, keks, "ok", v, "biz-A", "kek", 1, 10)), "INVALID_DEK");
});
