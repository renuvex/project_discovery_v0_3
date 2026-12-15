// Faz 0 secrets experiment: envelope encryption across TypeScript (Node crypto) and Python (cryptography).
// Acceptance criteria are in docs/research/secrets-and-key-management.md §7 (rows 4–14). Synthetic secrets only; keys
// live in a temporary directory outside the repository; the scratch database is crypto_test on 127.0.0.1:5434.
// Run: node --env-file=../.env --test test/envelope.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, rmSync, copyFileSync, readdirSync, statSync } from "node:fs";
import { tmpdir, userInfo } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { randomBytes } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import pg from "pg";
import { recreateDatabase } from "../src/db.ts";
import { CryptoError, dataAad, open, type DataContext, type Envelope } from "../src/envelope.ts";
import { Encryptor, KekProvider, SCHEMA_SQL, bindDatabase, createDek, decrypt, loadDek, registerKek, reserve, revokeDekVersion, rewrapDek, storeEncrypted } from "../src/keystore.ts";

const PY_DIR = resolve(import.meta.dirname, "../py");
const REPO_ROOT = resolve(import.meta.dirname, "../../../..");
let url = "", db: pg.Pool, keyDir = "", work = "", keks: KekProvider;
const secretsSeen: string[] = []; // every random plaintext and key generated at runtime; must never reach logs or the repository
// (fixed literals in this file are fixtures, not secrets, and are not listed)
const logged: string[] = [];
const restore: Array<() => void> = [];

const ctx = (record: string, over: Partial<DataContext> = {}): DataContext =>
  ({ business: "biz-A", connection: "conn-1", record, purpose: "ikas.client_secret", dataType: "credential", ...over });

function py(op: string, job: unknown): any {
  const src = join(work, `${op}-in.json`), dst = join(work, `${op}-out.json`);
  writeFileSync(src, JSON.stringify(job));
  const out = execFileSync("uv", ["run", "--quiet", "python", "cli.py", op, src, dst], {
    cwd: PY_DIR, env: { ...process.env, SPIKE_DB_URL: url, KEK_DIR: keyDir }, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
  });
  logged.push(out);
  return JSON.parse(readFileSync(dst, "utf8")).results;
}

const codeOf = async (p: Promise<unknown>) => p.then(() => "OK", (e) => (e instanceof CryptoError ? e.code : `OTHER:${e}`));

before(async () => {
  // Capture everything the process writes so the "no secrets in logs" test can inspect it.
  for (const m of ["log", "error", "warn", "info"] as const) {
    const orig = console[m];
    console[m] = (...a: unknown[]) => { logged.push(a.map(String).join(" ")); orig(...a); };
    restore.push(() => { console[m] = orig; });
  }
  const w = process.stderr.write.bind(process.stderr);
  process.stderr.write = ((chunk: any, ...rest: any[]) => { logged.push(String(chunk)); return w(chunk, ...rest); }) as any;
  restore.push(() => { process.stderr.write = w as any; });

  keyDir = mkdtempSync(join(tmpdir(), "spike-keks-"));
  work = mkdtempSync(join(tmpdir(), "spike-crypto-"));
  assert.ok(!resolve(keyDir).startsWith(REPO_ROOT), "key directory must be outside the repository");
  keks = new KekProvider(keyDir);
  keks.restrictAccess(); // before any key is written
  url = await recreateDatabase("crypto_test");
  db = new pg.Pool({ connectionString: url, max: 8 });
  await db.query(SCHEMA_SQL);
  await bindDatabase(db, keks);
  keks.create("kek-main", 1);
  await registerKek(db, keks, "kek-main", 1, 1000);
  for (const f of readdirSync(keyDir).filter((n) => n.endsWith(".key"))) secretsSeen.push(readFileSync(join(keyDir, f), "utf8").trim());
  await createDek(db, keks, "dek-a-cred", 1, "biz-A", "kek-main", 1, 1_000_000);
});

after(async () => {
  await db?.end();
  for (const r of restore) r();
  rmSync(keyDir, { recursive: true, force: true });
  rmSync(work, { recursive: true, force: true });
});

test("interop: TypeScript encrypts, Python decrypts; Python encrypts, TypeScript decrypts", async () => {
  const enc = new Encryptor(db, keks, "dek-a-cred");
  const items = [];
  for (let i = 0; i < 20; i++) {
    const pt = randomBytes(1 + i * 7);
    // Only values long enough not to occur by chance are scanned for (a 1-byte value's base64 matched a lockfile hash).
    if (pt.length >= 16) secretsSeen.push(pt.toString("base64"));
    items.push({ ctx: ctx(`rec-${i}`), env: await enc.encrypt(ctx(`rec-${i}`), pt), pt: pt.toString("base64") });
  }
  const res = py("decrypt", { items: items.map(({ ctx, env }) => ({ ctx, env })) });
  assert.deepEqual(res.map((r: any) => r.pt), items.map((i) => i.pt));

  const pyItems = Array.from({ length: 20 }, (_, i) => {
    const pt = randomBytes(3 + i).toString("base64");
    if (pt.length >= 20) secretsSeen.push(pt);
    return { ctx: ctx(`py-${i}`), pt };
  });
  const envs = py("encrypt", { dek: "dek-a-cred", items: pyItems });
  for (let i = 0; i < pyItems.length; i++) {
    const pt = await decrypt(db, keks, pyItems[i].ctx, envs[i].env);
    assert.equal(pt.toString("base64"), pyItems[i].pt);
  }
});

test("AAD binding: wrong business, connection, record, purpose or data type is rejected in both languages", async () => {
  const enc = new Encryptor(db, keks, "dek-a-cred");
  const env = await enc.encrypt(ctx("rec-aad"), Buffer.from("synthetic-aad-secret"));
  // Business: the DEK guard rejects it before decryption; the AAD itself must also reject it (checked with the raw key).
  assert.equal(await codeOf(decrypt(db, keks, ctx("rec-aad", { business: "biz-B" }), env)), "DEK_BUSINESS_MISMATCH");
  const { key } = await loadDek(db, keks, env.dek, env.dv);
  assert.throws(() => open(key, env, dataAad(ctx("rec-aad", { business: "biz-B" }))), (e: any) => e.code === "DECRYPT_FAILED");
  assert.equal(open(key, env, dataAad(ctx("rec-aad"))).toString(), "synthetic-aad-secret");
  key.fill(0);
  const wrong: Array<Partial<DataContext>> = [
    { connection: "conn-2" }, { connection: null }, { record: "rec-other" },
    { purpose: "ikas.access_token" }, { dataType: "totp_seed" },
  ];
  for (const w of wrong) assert.equal(await codeOf(decrypt(db, keks, ctx("rec-aad", w), env)), "DECRYPT_FAILED", JSON.stringify(w));
  const res = py("decrypt", { items: wrong.map((w) => ({ ctx: ctx("rec-aad", w), env })) });
  assert.deepEqual(res.map((r: any) => r.code), wrong.map(() => "DECRYPT_FAILED"));
  assert.equal((await decrypt(db, keks, ctx("rec-aad"), env)).toString(), "synthetic-aad-secret");
});

test("tampering: a changed IV, ciphertext or tag is rejected in both languages", async () => {
  const enc = new Encryptor(db, keks, "dek-a-cred");
  const env = await enc.encrypt(ctx("rec-t"), Buffer.from("synthetic-tamper-secret-0123456789"));
  const flip = (b64: string) => { const b = Buffer.from(b64, "base64"); b[0] ^= 1; return b.toString("base64"); };
  const bad: Envelope[] = [{ ...env, iv: flip(env.iv) }, { ...env, ct: flip(env.ct) }, { ...env, tag: flip(env.tag) },
    { ...env, iv: Buffer.alloc(8).toString("base64") }, { ...env, tag: Buffer.alloc(12).toString("base64") }];
  for (const b of bad) assert.equal(await codeOf(decrypt(db, keks, ctx("rec-t"), b)), "DECRYPT_FAILED");
  const res = py("decrypt", { items: bad.map((b) => ({ ctx: ctx("rec-t"), env: b })) });
  assert.deepEqual(res.map((r: any) => r.code), bad.map(() => "DECRYPT_FAILED"));
});

test("planned KEK rotation under concurrent reads and writes; old KEK can be retired afterwards", async () => {
  await createDek(db, keks, "dek-rot", 1, "biz-A", "kek-main", 1, 1_000_000);
  const encDb = new pg.Pool({ connectionString: url, max: 2 });
  const rotDb = new pg.Pool({ connectionString: url, max: 2 });
  try {
    const enc = new Encryptor(encDb, keks, "dek-rot", 8);
    const before = [];
    for (let i = 0; i < 30; i++) before.push({ c: ctx(`kr-${i}`), env: await enc.encrypt(ctx(`kr-${i}`), Buffer.from(`kr-secret-${i}`)) });
    keks.create("kek-main", 2);
    await registerKek(db, keks, "kek-main", 2, 1000);
    for (const f of readdirSync(keyDir).filter((n) => n.endsWith(".key"))) secretsSeen.push(readFileSync(join(keyDir, f), "utf8").trim());
    // Rewrap while another connection keeps encrypting and decrypting.
    const traffic = (async () => {
      for (let i = 0; i < 60; i++) {
        const c = ctx(`kr-live-${i}`);
        const e = await enc.encrypt(c, Buffer.from(`live-${i}`));
        assert.equal((await decrypt(encDb, keks, c, e)).toString(), `live-${i}`);
        const old = before[i % before.length];
        assert.equal((await decrypt(encDb, keks, old.c, old.env)).toString(), `kr-secret-${i % before.length}`);
      }
    })();
    await rewrapDek(rotDb, keks, "dek-rot", 1, "kek-main", 2);
    await traffic;
    const r = await db.query(`select kek_version from dek where dek_id = 'dek-rot'`);
    assert.deepEqual(r.rows.map((x) => x.kek_version), [2]);
    // Retire v1 only for the rotated DEK's view: decrypting through the rewrapped DEK no longer needs KEK v1.
    const v1 = keks.path("kek-main", 1);
    copyFileSync(v1, join(work, "kek-v1.bak"));
    rmSync(v1);
    try {
      for (const b of before) assert.ok((await decrypt(db, keks, b.c, b.env)).toString().startsWith("kr-secret-"));
      // A DEK that was not rewrapped still needs KEK v1: retiring v1 before every DEK is rewrapped fails closed.
      assert.equal(await codeOf(new Encryptor(db, keks, "dek-a-cred").encrypt(ctx("x"), Buffer.from("y"))), "KEY_UNAVAILABLE");
    } finally {
      copyFileSync(join(work, "kek-v1.bak"), v1);
    }
  } finally {
    await encDb.end(); await rotDb.end();
  }
});

test("planned DEK rotation: new version for writes, old version read-only, then re-encryption", async () => {
  await createDek(db, keks, "dek-drot", 1, "biz-A", "kek-main", 1, 1_000_000);
  const enc = new Encryptor(db, keks, "dek-drot", 4);
  const old = await enc.encrypt(ctx("dr-1"), Buffer.from("dr-secret"));
  await db.query(`update dek set state = 'read_only' where dek_id = 'dek-drot' and version = 1`);
  await createDek(db, keks, "dek-drot", 2, "biz-A", "kek-main", 1, 1_000_000);
  // The cached reservation for v1 is refused once v1 is read-only; a fresh encryptor uses v2.
  assert.equal(await codeOf(enc.encrypt(ctx("dr-2"), Buffer.from("x"))), "DEK_NOT_ACTIVE");
  const enc2 = new Encryptor(db, keks, "dek-drot", 4);
  const fresh = await enc2.encrypt(ctx("dr-2"), Buffer.from("dr-secret-2"));
  assert.equal(fresh.dv, 2);
  assert.equal((await decrypt(db, keks, ctx("dr-1"), old)).toString(), "dr-secret");
  const reenc = await enc2.encrypt(ctx("dr-1"), await decrypt(db, keks, ctx("dr-1"), old));
  assert.equal(reenc.dv, 2);
  await db.query(`update dek set state = 'revoked' where dek_id = 'dek-drot' and version = 1`);
  assert.equal(await codeOf(decrypt(db, keks, ctx("dr-1"), old)), "DEK_REVOKED");
  assert.equal((await decrypt(db, keks, ctx("dr-1"), reenc)).toString(), "dr-secret");
});

test("usage limit: concurrent TypeScript and Python processes each reserve their blocks; blocks are disjoint", async () => {
  const BLOCK = 64, PER_WORKER = 20, MAX = BLOCK * 1000; // large enough that no worker can exhaust it alone
  await createDek(db, keks, "dek-usage", 1, "biz-A", "kek-main", 1, MAX);
  const tsWorker = (n: number) => new Promise<any[]>((res, rej) => {
    const code = `import pg from "pg"; import { reserve } from ${JSON.stringify(pathToFileURL(resolve(import.meta.dirname, "../src/keystore.ts")).href)};
      import { KekProvider } from ${JSON.stringify(pathToFileURL(resolve(import.meta.dirname, "../src/keystore.ts")).href)};
      const c = new pg.Pool({ connectionString: process.env.U, max: 1 }); const k = new KekProvider(process.env.KEK_DIR); const out = [];
      for (let i = 0; i < ${n}; i++) { try { out.push(await reserve(c, k, "dek-usage", ${BLOCK})); } catch (e) { out.push({ code: e.code }); break; } }
      await c.end(); process.stdout.write(JSON.stringify(out));`;
    const p = spawn(process.execPath, ["--input-type=module", "-e", code], { cwd: resolve(import.meta.dirname, ".."), env: { ...process.env, U: url, KEK_DIR: keyDir } });
    let s = ""; p.stdout.on("data", (d) => (s += d)); p.on("close", (c) => (c === 0 ? res(JSON.parse(s)) : rej(new Error(`worker ${c}`))));
  });
  const pyWorker = (n: number) => new Promise<any[]>((res, rej) => {
    const src = join(work, `res-${n}-${Math.random()}.json`), dst = src + ".out";
    writeFileSync(src, JSON.stringify({ dek: "dek-usage", block: BLOCK, count: n }));
    const p = spawn("uv", ["run", "--quiet", "python", "cli.py", "reserve", src, dst], { cwd: PY_DIR, env: { ...process.env, SPIKE_DB_URL: url, KEK_DIR: keyDir } });
    p.on("close", (c) => (c === 0 ? res(JSON.parse(readFileSync(dst, "utf8")).results) : rej(new Error(`py ${c}`))));
  });
  const per = await Promise.all([tsWorker(PER_WORKER), tsWorker(PER_WORKER), tsWorker(PER_WORKER), pyWorker(PER_WORKER), pyWorker(PER_WORKER)]);
  for (const w of per) assert.equal(w.filter((r) => r.start !== undefined).length, PER_WORKER, "every worker, Python included, got its blocks");
  const ranges = per.flat().map((r) => [r.start, r.end]).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < ranges.length; i++) assert.ok(ranges[i][0] >= ranges[i - 1][1], "blocks overlap");
  const reserved = Number((await db.query(`select uses_reserved from dek where dek_id = 'dek-usage'`)).rows[0].uses_reserved);
  assert.equal(reserved, 5 * PER_WORKER * BLOCK);
});

test("usage limit: exhaustion stops encryption, and an unused remainder is never returned", async () => {
  await createDek(db, keks, "dek-exh", 1, "biz-A", "kek-main", 1, 256);
  for (let i = 0; i < 4; i++) await reserve(db, keks, "dek-exh", 64); // a "crashed" process took the last blocks and never used them
  assert.equal(await codeOf(reserve(db, keks, "dek-exh", 1)), "DEK_EXHAUSTED");
  assert.equal(await codeOf(new Encryptor(db, keks, "dek-exh").encrypt(ctx("u"), Buffer.from("u"))), "DEK_EXHAUSTED");
  const pyRes = py("encrypt", { dek: "dek-exh", block: 1, items: [{ ctx: ctx("u"), pt: Buffer.from("u").toString("base64") }] });
  assert.equal(pyRes[0].code, "DEK_EXHAUSTED", "Python encryptor stops too");
});

test("usage limit: concurrent encrypt() calls on one Encryptor never exceed the reserved count", async () => {
  await createDek(db, keks, "dek-conc", 1, "biz-A", "kek-main", 1, 10);
  const enc = new Encryptor(db, keks, "dek-conc", 4);
  const results = await Promise.all(Array.from({ length: 50 }, (_, i) => codeOf(enc.encrypt(ctx(`c-${i}`), Buffer.from(`v-${i}`)))));
  const ok = results.filter((r) => r === "OK").length;
  const reserved = Number((await db.query(`select uses_reserved from dek where dek_id = 'dek-conc'`)).rows[0].uses_reserved);
  assert.equal(reserved, 8, "two blocks of 4 fit under max 10"); // a third block would exceed the limit
  assert.equal(ok, reserved, `encryptions ${ok}, reserved ${reserved}`);
  assert.ok(results.filter((r) => r !== "OK").every((r) => r === "DEK_EXHAUSTED"));
});

test("usage limit: a block size below 1 is rejected (no zero or negative reservations)", async () => {
  for (const b of [0, -5, 1.5]) {
    assert.equal(await codeOf(reserve(db, keks, "dek-a-cred", b)), "INVALID_BLOCK");
    assert.throws(() => new Encryptor(db, keks, "dek-a-cred", b), (e: any) => e.code === "INVALID_BLOCK");
  }
});

test("tenant binding: a DEK of one business cannot encrypt or decrypt another business's data", async () => {
  const env = await new Encryptor(db, keks, "dek-a-cred").encrypt(ctx("tb-1"), Buffer.from("tb"));
  assert.equal(await codeOf(new Encryptor(db, keks, "dek-a-cred").encrypt(ctx("tb-2", { business: "biz-B" }), Buffer.from("x"))), "DEK_BUSINESS_MISMATCH");
  assert.equal(await codeOf(decrypt(db, keks, ctx("tb-1", { business: "biz-B" }), env)), "DEK_BUSINESS_MISMATCH");
  assert.equal(py("decrypt", { items: [{ ctx: ctx("tb-1", { business: "biz-B" }), env }] })[0].code, "DEK_BUSINESS_MISMATCH");
  const pyEnc = py("encrypt", { dek: "dek-a-cred", block: 1, items: [{ ctx: ctx("tb-3", { business: "biz-B" }), pt: Buffer.from("x").toString("base64") }] });
  assert.equal(pyEnc[0].code, "DEK_BUSINESS_MISMATCH", "Python encryptor checks the business too");
});

test("key loss: a missing KEK fails closed; restore from a backup copy works; without backup the data is unrecoverable", async () => {
  keks.create("kek-loss", 1);
  await registerKek(db, keks, "kek-loss", 1, 10);
  for (const f of readdirSync(keyDir).filter((n) => n.endsWith(".key"))) secretsSeen.push(readFileSync(join(keyDir, f), "utf8").trim());
  await createDek(db, keks, "dek-loss", 1, "biz-L", "kek-loss", 1, 1000);
  const env = await new Encryptor(db, keks, "dek-loss").encrypt(ctx("l-1", { business: "biz-L" }), Buffer.from("loss-secret"));
  const p = keks.path("kek-loss", 1), backup = join(work, "kek-loss.bak");
  copyFileSync(p, backup);
  rmSync(p);
  assert.equal(await codeOf(decrypt(db, keks, ctx("l-1", { business: "biz-L" }), env)), "KEY_UNAVAILABLE");
  assert.equal(py("decrypt", { items: [{ ctx: ctx("l-1", { business: "biz-L" }), env }] })[0].code, "KEY_UNAVAILABLE");
  copyFileSync(backup, p);
  assert.equal((await decrypt(db, keks, ctx("l-1", { business: "biz-L" }), env)).toString(), "loss-secret");
  rmSync(p); rmSync(backup); // both copies gone
  assert.equal(await codeOf(decrypt(db, keks, ctx("l-1", { business: "biz-L" }), env)), "KEY_UNAVAILABLE");
});

test("KEK compromise: new KEK and new DEKs, data re-encrypted, old DEKs and KEK revoked; no data still depends on them", async () => {
  keks.create("kek-c", 1);
  await registerKek(db, keks, "kek-c", 1, 10);
  await createDek(db, keks, "dek-c", 1, "biz-C", "kek-c", 1, 1000);
  const c = (r: string) => ctx(r, { business: "biz-C" });
  const envs = [];
  for (let i = 0; i < 5; i++) envs.push(await new Encryptor(db, keks, "dek-c").encrypt(c(`c-${i}`), Buffer.from(`c-secret-${i}`)));
  // Response: new KEK, new DEK (not just rewrap), re-encrypt, revoke old.
  keks.create("kek-c", 2);
  await registerKek(db, keks, "kek-c", 2, 10);
  for (const f of readdirSync(keyDir).filter((n) => n.endsWith(".key"))) secretsSeen.push(readFileSync(join(keyDir, f), "utf8").trim());
  await db.query(`update dek set state = 'read_only' where dek_id = 'dek-c' and version = 1`);
  await createDek(db, keks, "dek-c", 2, "biz-C", "kek-c", 2, 1000);
  const enc = new Encryptor(db, keks, "dek-c");
  const fresh = [];
  for (let i = 0; i < 5; i++) fresh.push(await enc.encrypt(c(`c-${i}`), await decrypt(db, keks, c(`c-${i}`), envs[i])));
  await db.query(`update dek set state = 'revoked', wrapped = '{}'::jsonb where dek_id = 'dek-c' and version = 1`); // destroy the wrapped key
  rmSync(keks.path("kek-c", 1));
  for (let i = 0; i < 5; i++) {
    assert.equal(await codeOf(decrypt(db, keks, c(`c-${i}`), envs[i])), "DEK_REVOKED");
    assert.equal((await decrypt(db, keks, c(`c-${i}`), fresh[i])).toString(), `c-secret-${i}`);
  }
  const deps = await db.query(`select count(*)::int n from dek where kek_id = 'kek-c' and kek_version = 1 and state <> 'revoked'`);
  assert.equal(deps.rows[0].n, 0);
});

test("KEK limit: every wrap reserves one KEK use; an exhausted or unregistered KEK cannot wrap", async () => {
  keks.create("kek-lim", 1);
  await registerKek(db, keks, "kek-lim", 1, 2);
  await createDek(db, keks, "dek-lim-1", 1, "biz-A", "kek-lim", 1, 100);
  await createDek(db, keks, "dek-lim-2", 1, "biz-A", "kek-lim", 1, 100);
  assert.equal(await codeOf(createDek(db, keks, "dek-lim-3", 1, "biz-A", "kek-lim", 1, 100)), "KEK_EXHAUSTED");
  assert.equal(await codeOf(rewrapDek(db, keks, "dek-a-cred", 1, "kek-lim", 1)), "KEK_EXHAUSTED");
  keks.create("kek-unreg", 1);
  assert.equal(await codeOf(createDek(db, keks, "dek-lim-4", 1, "biz-A", "kek-unreg", 1, 100)), "KEK_NOT_REGISTERED");
  const n = (await db.query(`select wraps_reserved::int n from kek_usage where kek_id = 'kek-lim'`)).rows[0].n;
  assert.equal(n, 2);
});

test("durable reservation: only a pool is accepted, and a caller's rollback does not undo a reservation", async () => {
  const client = new pg.Client({ connectionString: url }); await client.connect();
  try {
    assert.throws(() => new Encryptor(client as any, keks, "dek-a-cred"), (e: any) => e.code === "RESERVATION_NOT_DURABLE");
    assert.equal(await codeOf(reserve(client as any, keks, "dek-a-cred", 1)), "RESERVATION_NOT_DURABLE");
    await createDek(db, keks, "dek-dur", 1, "biz-A", "kek-main", 1, 1000);
    await client.query("begin");
    await client.query(`insert into secret_store (record_id, business, dek_id, dek_version, envelope) values ('dur-x', 'biz-A', 'dek-dur', 1, '{}')`); // the caller's open transaction (unrelated row)
    await new Encryptor(db, keks, "dek-dur", 16).encrypt(ctx("dur-1"), Buffer.from("dur"));
    await client.query("rollback");
    const r = await db.query(`select uses_reserved::int n from dek where dek_id = 'dek-dur'`);
    assert.equal(r.rows[0].n, 16, "the reservation survived the caller's rollback");
  } finally {
    await client.end();
  }
});

test("a lost usage mark fails closed in both languages", async () => {
  await createDek(db, keks, "dek-lost", 1, "biz-A", "kek-main", 1, 1000);
  await reserve(db, keks, "dek-lost", 8);
  rmSync(join(keyDir, "hwm-dek-lost-v1.txt"));
  assert.equal(await codeOf(reserve(db, keks, "dek-lost", 8)), "DEK_USAGE_UNTRUSTED");
  await assert.rejects(createDek(db, keks, "dek-lost", 1, "biz-A", "kek-main", 1, 1000)); // already exists
  assert.equal(await codeOf(reserve(db, keks, "dek-lost", 8)), "DEK_USAGE_UNTRUSTED", "repeating the creation does not hide the loss");
  assert.equal(py("reserve", { dek: "dek-lost", block: 8, count: 1 })[0].code, "DEK_USAGE_UNTRUSTED");
});

test("an empty or truncated usage mark fails closed in both languages", async () => {
  await createDek(db, keks, "dek-mark", 1, "biz-A", "kek-main", 1, 1000);
  await reserve(db, keks, "dek-mark", 8);
  writeFileSync(join(keyDir, "hwm-dek-mark-v1.txt"), ""); // e.g. a crash during a non-atomic write elsewhere
  assert.equal(await codeOf(reserve(db, keks, "dek-mark", 8)), "DEK_USAGE_UNTRUSTED");
  assert.equal(py("reserve", { dek: "dek-mark", block: 8, count: 1 })[0].code, "DEK_USAGE_UNTRUSTED");
});

test("counter rollback (restore from an older backup): detected in both languages; the DEK version stops encrypting", async () => {
  await createDek(db, keks, "dek-rb", 1, "biz-A", "kek-main", 1, 1_000_000);
  await new Encryptor(db, keks, "dek-rb", 64).encrypt(ctx("rb-1"), Buffer.from("rb"));
  await db.query(`update dek set uses_reserved = 0 where dek_id = 'dek-rb'`); // simulated restore of an older backup
  assert.equal(await codeOf(new Encryptor(db, keks, "dek-rb", 64).encrypt(ctx("rb-2"), Buffer.from("rb"))), "DEK_USAGE_UNTRUSTED");
  assert.equal((await db.query(`select state from dek where dek_id = 'dek-rb'`)).rows[0].state, "read_only");
  // Python reserves, the counter goes back, TypeScript detects it; and the other way round.
  await createDek(db, keks, "dek-rb-py", 1, "biz-A", "kek-main", 1, 1_000_000);
  assert.equal(py("reserve", { dek: "dek-rb-py", block: 32, count: 1 })[0].end, 32);
  await db.query(`update dek set uses_reserved = 0 where dek_id = 'dek-rb-py'`);
  assert.equal(await codeOf(reserve(db, keks, "dek-rb-py", 8)), "DEK_USAGE_UNTRUSTED");
  await createDek(db, keks, "dek-rb-ts", 1, "biz-A", "kek-main", 1, 1_000_000);
  await reserve(db, keks, "dek-rb-ts", 32);
  await db.query(`update dek set uses_reserved = 0 where dek_id = 'dek-rb-ts'`);
  assert.equal(py("reserve", { dek: "dek-rb-ts", block: 8, count: 1 })[0].code, "DEK_USAGE_UNTRUSTED");
  // Control: normal concurrent use by both languages never trips the check (covered by the usage test above, which
  // reserves 100 blocks from five processes against the same marks).
});

test("rotation with a write in flight: revocation waits for the writer and is refused; nothing becomes unreadable", async () => {
  await createDek(db, keks, "dek-fl", 1, "biz-A", "kek-main", 1, 1000);
  const env1 = await new Encryptor(db, keks, "dek-fl", 4).encrypt(ctx("fl-1"), Buffer.from("fl-secret"));
  await db.query(`update dek set state = 'read_only' where dek_id = 'dek-fl' and version = 1`);
  await createDek(db, keks, "dek-fl", 2, "biz-A", "kek-main", 1, 1000);
  // A writer that sealed with v1 just before the switch commits late; revocation starts while it holds its lock.
  let revoke: Promise<string> | null = null;
  let revokeWaitedOnLock = false;
  await storeEncrypted(db, "fl-1", "biz-A", env1, { beforeCommit: async () => {
    revoke = codeOf(revokeDekVersion(db, "dek-fl", 1));
    for (let i = 0; i < 20 && !revokeWaitedOnLock; i++) {
      await new Promise((r) => setTimeout(r, 50));
      revokeWaitedOnLock = (await db.query(`select count(*)::int n from pg_stat_activity where wait_event_type = 'Lock' and query like '%for update%' and datname = current_database()`)).rows[0].n > 0;
    }
  } });
  assert.ok(revokeWaitedOnLock, "the revocation really waited for the writer's lock");
  assert.equal(await revoke, "DEK_IN_USE");
  const stored = (await db.query(`select envelope from secret_store where record_id = 'fl-1'`)).rows[0].envelope;
  assert.equal((await decrypt(db, keks, ctx("fl-1"), stored)).toString(), "fl-secret");
  // Sweep: re-encrypt with the active version, then revocation succeeds; a writer arriving later is refused.
  const env2 = await new Encryptor(db, keks, "dek-fl", 4).encrypt(ctx("fl-1"), await decrypt(db, keks, ctx("fl-1"), stored));
  assert.equal(env2.dv, 2);
  await storeEncrypted(db, "fl-1", "biz-A", env2);
  await revokeDekVersion(db, "dek-fl", 1);
  assert.equal(await codeOf(storeEncrypted(db, "fl-late", "biz-A", env1)), "DEK_REVOKED");
  assert.equal((await db.query(`select count(*)::int n from secret_store where dek_id = 'dek-fl' and dek_version = 1`)).rows[0].n, 0);
  assert.equal((await decrypt(db, keks, ctx("fl-1"), env2)).toString(), "fl-secret");
});

test("key files: exclusive creation (no overwrite, concurrent creators get exactly one winner); Windows ACL recorded", async () => {
  keks.create("kek-x", 1);
  const before = readFileSync(keks.path("kek-x", 1), "utf8");
  assert.throws(() => keks.create("kek-x", 1), (e: any) => e.code === "KEK_EXISTS");
  assert.equal(readFileSync(keks.path("kek-x", 1), "utf8"), before, "an existing key is never overwritten");
  const code = `import { KekProvider } from ${JSON.stringify(pathToFileURL(resolve(import.meta.dirname, "../src/keystore.ts")).href)};
    try { new KekProvider(process.env.KEK_DIR).create("kek-race", 1); process.stdout.write("won"); } catch (e) { process.stdout.write(e.code); }`;
  const runs = await Promise.all(Array.from({ length: 6 }, () => new Promise<string>((res) => {
    const p = spawn(process.execPath, ["--input-type=module", "-e", code], { cwd: resolve(import.meta.dirname, ".."), env: { ...process.env, KEK_DIR: keyDir } });
    let o = ""; p.stdout.on("data", (d) => (o += d)); p.on("close", () => res(o));
  })));
  assert.equal(runs.filter((r) => r === "won").length, 1, runs.join(","));
  assert.ok(runs.filter((r) => r !== "won").every((r) => r === "KEK_EXISTS"), runs.join(","));
  for (const f of readdirSync(keyDir).filter((n) => n.endsWith(".key"))) secretsSeen.push(readFileSync(join(keyDir, f), "utf8").trim());
  if (process.platform === "win32") {
    const acl = execFileSync("icacls", [keks.path("kek-x", 1)], { encoding: "utf8" });
    const principals = acl.split(/\r?\n/).map((l) => l.replace(keks.path("kek-x", 1), "").trim()).filter((l) => l.includes(":(")).map((l) => l.split(":(")[0]);
    console.log(`key file ACL principals after restriction: ${principals.length}`);
    assert.deepEqual(principals.map((p) => p.split("\\").pop()!.toLowerCase()), [userInfo().username.toLowerCase()], "only the current user");
  }
});

test("no secrets in logs, error messages or the repository", async () => {
  // Errors expose codes only.
  const err = await decrypt(db, keks, ctx("nope"), { v: 1, alg: "A256GCM", dek: "dek-a-cred", dv: 1, iv: "AAAAAAAAAAAAAAAA", ct: "AA==", tag: "AAAAAAAAAAAAAAAAAAAAAA==" }).catch((e) => e);
  assert.equal(err.message, "DECRYPT_FAILED");
  const text = logged.join("\n");
  for (const s of secretsSeen) assert.ok(!text.includes(s), "a secret or key reached the captured output");
  // Repository: no file under the experiment folder contains any secret, plaintext or key used in this run.
  const spikeRoot = resolve(import.meta.dirname, "..", "..");
  const files: string[] = [];
  const walk = (d: string) => { for (const f of readdirSync(d)) { if (["node_modules", ".venv", "__pycache__", ".pytest_cache"].includes(f)) continue;
    const p = join(d, f); statSync(p).isDirectory() ? walk(p) : files.push(p); } };
  walk(spikeRoot);
  for (const f of files) {
    if (f.endsWith(".env")) continue; // local-only credentials file, ignored by git and checked separately
    const body = readFileSync(f, "latin1");
    for (const s of secretsSeen) assert.ok(!body.includes(s), `secret found in ${f}`);
  }
  const ignored = execFileSync("git", ["check-ignore", "foundation-spikes/.env"], { cwd: resolve(spikeRoot, ".."), encoding: "utf8" });
  assert.match(ignored, /foundation-spikes\/\.env/);
});
