// Key store for the envelope spike: KEKs come from a directory outside the repository (local "master key provider";
// later a managed KMS behind the same functions). DEKs are stored wrapped in PostgreSQL with a usage counter.
//
// Usage limits (NIST SP 800-38D §8.3: at most 2^32 invocations per key with random 96-bit IVs):
// - DEK: each process reserves blocks of encryptions atomically (UPDATE ... RETURNING) on a pooled connection in
//   autocommit mode, so the reservation is committed before any encryption uses it and a caller's rollback cannot undo
//   it. An unused remainder is never returned (crash or restart counts it as spent): the count can only over-estimate.
// - KEK: every wrap (DEK creation, rewrap) reserves one use of the KEK the same way, with its own limit.
// - Counter rollback (e.g. database restored from an older backup): a high-water mark is kept next to the keys, outside
//   the database. A reservation whose starting point lies below the mark proves the counter went back; the DEK version
//   is then made read-only for new encryptions (DEK_USAGE_UNTRUSTED). Rotation creates a fresh version.
//   KEK wrap counters have their own marks with the same rule (KEK_USAGE_UNTRUSTED).
// - Database and key directory restored together from the same old backup: the marks agree with the old counters, so they
//   prove nothing. The key directory therefore also records which database instance it counts for: cluster id, WAL
//   timeline, database oid, and a random token that is stored in the database and replaced whenever a restore is accepted.
//   A restored copy has another oid (logical restore into a new database), another timeline (recovery, promotion) or an older token (a second
//   recovery that reaches the same timeline number again). Every reservation and every encryption is then refused
//   (DATABASE_NOT_CONFIRMED) until acceptRestoredDatabase() has closed all active keys.
//   Recorded limit: when BOTH are put back to the same old moment and the database keeps its identity, nothing differs. Two
//   ways: one old disk snapshot started without recovery, or an old dump restored over the same database (--clean) together
//   with the old key directory. Only a counter outside both (a managed KMS) or the operating rule can cover that: every
//   restore ends with acceptRestoredDatabase().
// Rotation: writes store the envelope in a transaction that holds a shared lock on the DEK row; revocation takes the
// row lock and refuses while any stored record still uses the version, so a late writer cannot leave unreadable data.
import { closeSync, existsSync, fsyncSync, openSync, readFileSync, readdirSync, renameSync, writeFileSync, writeSync } from "node:fs";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { userInfo } from "node:os";
import pg from "pg";
import { CryptoError, dataAad, dekAad, open, seal, type DataContext, type Envelope } from "./envelope.ts";

export const SCHEMA_SQL = `
create table if not exists dek (
  dek_id text not null,
  version int not null,
  business text not null,
  kek_id text not null,
  kek_version int not null,
  wrapped jsonb not null,
  state text not null check (state in ('active', 'read_only', 'revoked')),
  uses_reserved bigint not null default 0,
  max_uses bigint not null,
  primary key (dek_id, version)
);
create unique index if not exists dek_one_active on dek (dek_id) where state = 'active';
create table if not exists kek_usage (
  kek_id text not null,
  kek_version int not null,
  wraps_reserved bigint not null default 0,
  max_wraps bigint not null,
  primary key (kek_id, kek_version)
);
create table if not exists key_instance (
  singleton boolean primary key default true check (singleton),
  token text not null
);
create table if not exists secret_store (
  record_id text primary key,
  business text not null,
  dek_id text not null,
  dek_version int not null,
  envelope jsonb not null
);
`;

// Key ids become file names: lower case only (NTFS ignores case) and no ":" (an NTFS alternate data stream).
const ID_RE = /^[a-z0-9_-][a-z0-9._-]{0,99}$/;
const keyVersion = (v: number) => Number.isSafeInteger(v) && v >= 1;

/** Windows refuses to replace or open a file another process holds open (EPERM/EACCES/EBUSY): retry briefly, then fail
 * closed. Other platforms replace atomically and do not hit this. */
function withFileRetry<T>(fn: () => T): T {
  for (let i = 0; ; i++) {
    try {
      return fn();
    } catch (e: any) {
      if (!["EPERM", "EACCES", "EBUSY"].includes(e?.code) || i >= 100) throw new CryptoError("DEK_USAGE_UNTRUSTED");
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5 + Math.floor(Math.random() * 10));
    }
  }
}

/** Reservations must be committed on their own: only a pool (autocommit per query) is accepted, never a caller's client. */
function durable(db: pg.Pool): pg.Pool {
  if (!(db instanceof pg.Pool)) throw new CryptoError("RESERVATION_NOT_DURABLE");
  return db;
}

export class KekProvider {
  dir: string;
  constructor(dir: string) { this.dir = dir; }
  /** On Windows, file modes are ignored and new files inherit the folder's ACL (observed: a temp folder granted access to
   * other local groups). Removes inheritance and grants full control to the current user only. */
  restrictAccess(target: string = this.dir): void {
    if (process.platform !== "win32") return;
    execFileSync("icacls", [target, "/inheritance:r", "/grant:r", `${userInfo().username}:(OI)(CI)F`], { stdio: "ignore" });
  }
  path(id: string, version: number) {
    if (!ID_RE.test(id) || !keyVersion(version)) throw new CryptoError("INVALID_KEK");
    return join(this.dir, `kek-${id}-v${version}.key`);
  }
  /** Exclusive create: an existing key file is never overwritten, also when two processes create at the same time. */
  create(id: string, version: number): void {
    const p = this.path(id, version); // an invalid id is reported as such
    try {
      writeFileSync(p, randomBytes(32).toString("base64"), { mode: 0o600, flag: "wx" }); // inherits the folder ACL
    } catch (e: any) {
      if (e?.code === "EEXIST") throw new CryptoError("KEK_EXISTS");
      throw new CryptoError("KEK_WRITE_FAILED");
    }
  }
  get(id: string, version: number): Buffer {
    const p = this.path(id, version);
    if (!existsSync(p)) throw new CryptoError("KEY_UNAVAILABLE");
    return Buffer.from(readFileSync(p, "utf8").trim(), "base64");
  }
  // --- the database instance that these counters belong to ---
  private get bindingPath() { return join(this.dir, "database.txt"); }
  isBound(): boolean { return existsSync(this.bindingPath); }
  readBinding(): string {
    let text = "";
    try { text = withFileRetry(() => readFileSync(this.bindingPath, "utf8")).trim(); } catch { /* reported below */ }
    if (!/^\d+:[0-9A-F]{8}:\d+:[0-9a-f]{32}$/.test(text)) throw new CryptoError("DATABASE_NOT_CONFIRMED"); // missing or damaged: fail closed
    return text;
  }
  writeBinding(identity: string, replace: boolean): void {
    if (!replace) { try { writeFileSync(this.bindingPath, identity, { flag: "wx" }); return; } catch (e: any) { throw new CryptoError(e?.code === "EEXIST" ? "DATABASE_ALREADY_BOUND" : "BINDING_WRITE_FAILED"); } }
    const tmp = `${this.bindingPath}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`, fd = openSync(tmp, "wx");
    try { writeSync(fd, identity); fsyncSync(fd); } finally { closeSync(fd); }
    withFileRetry(() => renameSync(tmp, this.bindingPath));
  }
  /** Highest DEK version that ever had a usage mark here (also versions that a restored database no longer knows). */
  highestMarkedVersion(dekId: string): number {
    if (!ID_RE.test(dekId)) throw new CryptoError("INVALID_DEK");
    const prefix = `hwm-${dekId}-v`;
    return Math.max(0, ...readdirSync(this.dir).filter((f) => f.startsWith(prefix) && /^\d+\.txt$/.test(f.slice(prefix.length))).map((f) => parseInt(f.slice(prefix.length), 10)));
  }
  // --- usage high-water marks (outside the database, so a database restore cannot roll them back) ---
  private markPath(kind: Mark, id: string, version: number) {
    if (!ID_RE.test(id) || !keyVersion(version)) throw new CryptoError(kind === "hwm" ? "INVALID_DEK" : "INVALID_KEK");
    return join(this.dir, `${kind}-${id}-v${version}.txt`);
  }
  /** Written once, when the key is first used with a counter: a missing mark later means that it was lost (fail closed), not
   * "unused". Returns false if a mark already existed. */
  initMark(kind: Mark, id: string, version: number): boolean {
    const p = this.markPath(kind, id, version);
    try { writeFileSync(p, "0", { flag: "wx" }); return true; } catch (e: any) { if (e?.code !== "EEXIST") throw new CryptoError("MARK_WRITE_FAILED"); return false; }
  }
  readMark(kind: Mark, id: string, version: number): number {
    const p = this.markPath(kind, id, version), untrusted = () => new CryptoError(kind === "hwm" ? "DEK_USAGE_UNTRUSTED" : "KEK_USAGE_UNTRUSTED");
    let text = "";
    try { text = withFileRetry(() => readFileSync(p, "utf8")).trim(); } catch { throw untrusted(); }
    const n = Number(text);
    if (!/^\d+$/.test(text) || !Number.isSafeInteger(n)) throw untrusted(); // empty, truncated or malformed mark: fail closed
    return n;
  }
  readHwm(dekId: string, version: number): number { return this.readMark("hwm", dekId, version); }
  /** Raises the mark to `value` (never lowers it). Concurrent writers may leave it slightly behind the true maximum,
   * which weakens detection by at most the blocks in flight; it can never exceed the database counter. */
  raiseMark(kind: Mark, id: string, version: number, value: number): void {
    const p = this.markPath(kind, id, version);
    for (let i = 0; i < 5; i++) {
      if (this.readMark(kind, id, version) >= value) return;
      const tmp = `${p}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
      const fd = openSync(tmp, "wx");
      try { writeSync(fd, String(value)); fsyncSync(fd); } finally { closeSync(fd); } // durable before it replaces the mark
      withFileRetry(() => renameSync(tmp, p));
    }
  }
}
/** hwm: uses of a DEK version; kwm: wraps with a KEK version. */
type Mark = "hwm" | "kwm";

/** Identity of the running database; changes with a logical restore (oid), with recovery or promotion (timeline) and with every
 * accepted restore (token). */
export const DB_IDENTITY = `(select system_identifier::text from pg_control_system()) || ':' || substr(pg_walfile_name(pg_current_wal_insert_lsn()), 1, 8)
  || ':' || (select oid::text from pg_database where datname = current_database()) || ':' || coalesce((select token from key_instance), '-')`;

type DekRow = { dek_id: string; version: number; business: string; kek_id: string; kek_version: number;
  wrapped: { iv: string; ct: string; tag: string }; state: string };

/** Registers a KEK version for use, once. Its mark is created first and exclusively: after a restore that lost the row, the same
 * version cannot be registered again with a fresh budget (a new KEK version is needed). */
export async function registerKek(db: pg.Pool, keks: KekProvider, kekId: string, kekVersion: number, maxWraps: number): Promise<void> {
  durable(db);
  if (!keks.initMark("kwm", kekId, kekVersion)) throw new CryptoError("KEK_ALREADY_REGISTERED");
  await db.query(`insert into kek_usage (kek_id, kek_version, max_wraps) values ($1, $2, $3)`, [kekId, kekVersion, maxWraps]);
}

export const databaseIdentity = async (db: pg.Pool): Promise<string> => (await db.query(`select ${DB_IDENTITY} i`)).rows[0].i;
/** Once, for a new database. A database that already has keys was used with another key directory state: that is a restore. */
export async function bindDatabase(db: pg.Pool, keks: KekProvider): Promise<void> {
  if (!keks.isBound() && (await durable(db).query(`select 1 from dek union all select 1 from kek_usage limit 1`)).rowCount) throw new CryptoError("DATABASE_HAS_KEYS"); // use acceptRestoredDatabase()
  await durable(db).query(`insert into key_instance (token) values ($1) on conflict do nothing`, [randomBytes(16).toString("hex")]);
  keks.writeBinding(await databaseIdentity(db), false);
}
async function confirmInstance(db: pg.Pool, keks: KekProvider): Promise<void> {
  if (await databaseIdentity(db) !== keks.readBinding()) throw new CryptoError("DATABASE_NOT_CONFIRMED");
}

/** After a restore, recovery or promotion, decided by an operator: no counter of the restored database is trusted, so every
 * active DEK version becomes read-only and every KEK version stops wrapping; decryption continues. Then the new instance is
 * recorded. New KEK and DEK versions are needed before anything can be encrypted again. */
export async function acceptRestoredDatabase(db: pg.Pool, keks: KekProvider): Promise<{ deks: number; keks: number }> {
  const c = await durable(db).connect();
  try {
    await c.query("begin");
    await c.query(`insert into key_instance (token) values ($1) on conflict (singleton) do update set token = excluded.token`, [randomBytes(16).toString("hex")]);
    const d = await c.query(`update dek set state = 'read_only' where state = 'active'`);
    const k = await c.query(`update kek_usage set max_wraps = wraps_reserved`);
    const identity = (await c.query(`select ${DB_IDENTITY} i`)).rows[0].i as string;
    await c.query("commit");
    keks.writeBinding(identity, true); // last: a crash before this line leaves everything refused
    return { deks: d.rowCount ?? 0, keks: k.rowCount ?? 0 };
  } catch (e) { await c.query("rollback").catch(() => {}); throw e; } finally { c.release(); }
}
/** Version number for a new DEK version: above everything known to the database or to the key directory. */
export async function nextDekVersion(db: pg.Pool, keks: KekProvider, dekId: string): Promise<number> {
  const known = Number((await db.query(`select coalesce(max(version), 0) v from dek where dek_id = $1`, [dekId])).rows[0].v);
  return Math.max(known, keks.highestMarkedVersion(dekId)) + 1;
}

/** Reserves one wrap with a KEK (committed before the KEK is used). */
async function reserveKekUse(db: pg.Pool, keks: KekProvider, kekId: string, kekVersion: number): Promise<void> {
  const bound = keks.readBinding();
  const known = await durable(db).query(`select 1 from kek_usage where kek_id = $1 and kek_version = $2`, [kekId, kekVersion]);
  if (!known.rowCount) throw new CryptoError("KEK_NOT_REGISTERED");
  const markBefore = keks.readMark("kwm", kekId, kekVersion); // read before the update (see raiseMark)
  const r = await db.query(
    `update kek_usage set wraps_reserved = wraps_reserved + 1
     where kek_id = $1 and kek_version = $2 and wraps_reserved + 1 <= max_wraps returning wraps_reserved, ${DB_IDENTITY} db`, [kekId, kekVersion]);
  if (r.rowCount && r.rows[0].db !== bound) throw new CryptoError("DATABASE_NOT_CONFIRMED");
  if (r.rowCount === 0) throw new CryptoError("KEK_EXHAUSTED");
  const end = Number(r.rows[0].wraps_reserved);
  if (end - 1 < markBefore) { // the counter went back: this KEK version stops wrapping, unwrapping continues
    await db.query(`update kek_usage set max_wraps = wraps_reserved where kek_id = $1 and kek_version = $2`, [kekId, kekVersion]);
    throw new CryptoError("KEK_USAGE_UNTRUSTED");
  }
  keks.raiseMark("kwm", kekId, kekVersion, end);
}

export async function createDek(db: pg.Pool, keks: KekProvider, dekId: string, version: number, business: string,
  kekId: string, kekVersion: number, maxUses: number): Promise<void> {
  if (!ID_RE.test(dekId) || !keyVersion(version)) throw new CryptoError("INVALID_DEK");
  await reserveKekUse(db, keks, kekId, kekVersion);
  const raw = randomBytes(32);
  const wrapped = seal(keks.get(kekId, kekVersion), raw, dekAad(dekId, version, business, kekId, kekVersion));
  raw.fill(0);
  await db.query(
    `insert into dek (dek_id, version, business, kek_id, kek_version, wrapped, state, max_uses)
     values ($1, $2, $3, $4, $5, $6, 'active', $7)`,
    [dekId, version, business, kekId, kekVersion, wrapped, maxUses]);
  keks.initMark("hwm", dekId, version); // only after the insert: repeating createDek must not recreate a lost mark
}

export async function loadDek(db: pg.Pool | pg.ClientBase, keks: KekProvider, dekId: string, version: number): Promise<{ key: Buffer; row: DekRow }> {
  const r = await db.query(`select * from dek where dek_id = $1 and version = $2`, [dekId, version]);
  if (r.rowCount === 0) throw new CryptoError("DEK_NOT_FOUND");
  const row = r.rows[0] as DekRow;
  if (row.state === "revoked") throw new CryptoError("DEK_REVOKED");
  const key = open(keks.get(row.kek_id, row.kek_version), row.wrapped,
    dekAad(row.dek_id, row.version, row.business, row.kek_id, row.kek_version));
  return { key, row };
}

/** Rewraps one DEK under a new KEK version (planned KEK rotation; the data is not re-encrypted). */
export async function rewrapDek(db: pg.Pool, keks: KekProvider, dekId: string, version: number, kekId: string, kekVersion: number) {
  await reserveKekUse(db, keks, kekId, kekVersion); // counted even if the rewrap below rolls back
  const c = await db.connect();
  try {
    await c.query("begin");
    const r = await c.query(`select * from dek where dek_id = $1 and version = $2 for update`, [dekId, version]);
    const row = r.rows[0] as DekRow;
    const raw = open(keks.get(row.kek_id, row.kek_version), row.wrapped,
      dekAad(row.dek_id, row.version, row.business, row.kek_id, row.kek_version));
    const wrapped = seal(keks.get(kekId, kekVersion), raw, dekAad(dekId, version, row.business, kekId, kekVersion));
    raw.fill(0);
    await c.query(`update dek set kek_id = $3, kek_version = $4, wrapped = $5 where dek_id = $1 and version = $2`,
      [dekId, version, kekId, kekVersion, wrapped]);
    await c.query("commit");
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}

/** Reserves `block` encryptions for the active version of a DEK; returns [start, end) or throws. */
export async function reserve(db: pg.Pool, keks: KekProvider, dekId: string, block: number): Promise<{ version: number; start: number; end: number }> {
  if (!Number.isSafeInteger(block) || block < 1) throw new CryptoError("INVALID_BLOCK");
  const bound = keks.readBinding();
  let r: pg.QueryResult | null = null, markBefore = 0;
  for (let attempt = 0; attempt < 2 && !r?.rowCount; attempt++) { // a second try covers a rotation between the two queries
    const active = await durable(db).query(`select version from dek where dek_id = $1 and state = 'active'`, [dekId]);
    if (active.rowCount === 0) throw new CryptoError("DEK_EXHAUSTED");
    markBefore = keks.readHwm(dekId, active.rows[0].version); // read before the update (see raiseMark)
    r = await db.query(
      `update dek set uses_reserved = uses_reserved + $3
       where dek_id = $1 and version = $2 and state = 'active' and $3 > 0 and uses_reserved + $3 <= max_uses
       returning version, uses_reserved, ${DB_IDENTITY} db`, [dekId, active.rows[0].version, block]);
  }
  if (!r?.rowCount) throw new CryptoError("DEK_EXHAUSTED");
  if (r.rows[0].db !== bound) throw new CryptoError("DATABASE_NOT_CONFIRMED"); // the block is never used
  const end = Number(r.rows[0].uses_reserved), start = end - block, version = r.rows[0].version;
  if (start < markBefore) {
    await db.query(`update dek set state = 'read_only' where dek_id = $1 and version = $2 and state = 'active'`, [dekId, version]);
    throw new CryptoError("DEK_USAGE_UNTRUSTED");
  }
  keks.raiseMark("hwm", dekId, version, end); // if this throws, the reserved block is simply never used
  return { version, start, end };
}

/** Encrypts with the active DEK version, consuming one reserved use per call.
 * A use is claimed synchronously before any await, and refills are serialised, so concurrent calls on one instance can
 * never encrypt more times than the database has reserved. */
export class Encryptor {
  db: pg.Pool; keks: KekProvider; dekId: string; block: number;
  private left = 0;
  private version = 0;
  private refill: Promise<void> | null = null;
  constructor(db: pg.Pool, keks: KekProvider, dekId: string, block = 64) {
    if (!Number.isSafeInteger(block) || block < 1) throw new CryptoError("INVALID_BLOCK");
    this.db = durable(db); this.keks = keks; this.dekId = dekId; this.block = block;
  }
  private async claim(): Promise<number> {
    for (;;) {
      if (this.left > 0) { this.left -= 1; return this.version; } // synchronous claim
      if (!this.refill) {
        this.refill = reserve(this.db, this.keks, this.dekId, this.block)
          .then((res) => { this.version = res.version; this.left = res.end - res.start; })
          .finally(() => { this.refill = null; });
      }
      await this.refill;
    }
  }
  async encrypt(ctx: DataContext, plaintext: Buffer): Promise<Envelope> {
    const version = await this.claim();
    let loaded: Awaited<ReturnType<typeof loadDek>>;
    try { loaded = await loadDek(this.db, this.keks, this.dekId, version); } catch (e: any) { if (e?.code === "DEK_REVOKED") this.left = 0; throw e; } // the next call takes the active version
    const { key, row } = loaded;
    try {
      if (row.state !== "active") { this.left = 0; throw new CryptoError("DEK_NOT_ACTIVE"); }
      if (row.business !== ctx.business) throw new CryptoError("DEK_BUSINESS_MISMATCH");
      // A block reserved earlier is worth nothing once the key directory belongs to another database instance.
      try { await confirmInstance(this.db, this.keks); } catch (e) { this.left = 0; throw e; }
      return { v: 1, alg: "A256GCM", dek: this.dekId, dv: version, ...seal(key, plaintext, dataAad(ctx)) };
    } finally {
      key.fill(0);
    }
  }
}

export async function decrypt(db: pg.Pool | pg.ClientBase, keks: KekProvider, ctx: DataContext, env: Envelope): Promise<Buffer> {
  if (env.v !== 1 || env.alg !== "A256GCM") throw new CryptoError("UNSUPPORTED_FORMAT");
  const { key, row } = await loadDek(db, keks, env.dek, env.dv);
  try {
    if (row.business !== ctx.business) throw new CryptoError("DEK_BUSINESS_MISMATCH");
    return open(key, env, dataAad(ctx));
  } finally {
    key.fill(0);
  }
}

/** Re-encrypts the records of other versions of a DEK with the active version, one record per transaction. It can be
 * interrupted and started again at any point: finished records already name the new version, the rest still decrypt. The write
 * holds a shared lock on the DEK row (as in storeEncrypted), so a version that is being revoked is never written. A further
 * rotation in the meantime only means that the next pass uses the newer version. Returns the number of records written;
 * revocation stays impossible until nothing uses the old version. A record that cannot be decrypted does not hold up the
 * others: it is left as it is, and at the end the call fails with RECORDS_NOT_READABLE and the ids. */
export async function reencrypt(db: pg.Pool, keks: KekProvider, dekId: string, contextOf: (recordId: string) => DataContext,
  hooks: { beforeWrite?: (recordId: string, version: number) => Promise<void> } = {}): Promise<number> {
  const enc = new Encryptor(db, keks, dekId, 16);
  const unreadable: string[] = [];
  let done = 0, inPass = 0, idle = 0, after: string | null = null;
  for (;;) {
    const active = (await db.query(`select version from dek where dek_id = $1 and state = 'active'`, [dekId])).rows[0]?.version;
    if (active === undefined) throw new CryptoError("DEK_EXHAUSTED");
    const next = (await db.query(`select record_id, dek_version, envelope from secret_store where dek_id = $1 and dek_version <> $2 and ($3::text is null or record_id > $3) and record_id <> all($4::text[]) order by record_id limit 1`, [dekId, active, after, unreadable])).rows[0];
    if (!next) {
      if (after === null) { // a complete pass found nothing
        if (unreadable.length) throw Object.assign(new CryptoError("RECORDS_NOT_READABLE"), { records: unreadable, written: done });
        return done;
      }
      idle = inPass ? 0 : idle + 1;
      if (idle >= 5) throw new CryptoError("REENCRYPT_STALLED"); // whole passes without one write: report, do not spin
      after = null; inPass = 0; continue;
    }
    const ctx = contextOf(next.record_id);
    let plain: Buffer;
    try { plain = await decrypt(db, keks, ctx, next.envelope); } catch (e) {
      if (!(e instanceof CryptoError || e instanceof TypeError)) throw e;
      const { key } = await loadDek(db, keks, dekId, next.dek_version); key.fill(0); // the key itself is missing: that concerns all records, stop
      unreadable.push(next.record_id); continue;
    }
    let fresh: Envelope;
    try { fresh = await enc.encrypt(ctx, plain); } catch (e: any) { if (e?.code === "DEK_NOT_ACTIVE" || e?.code === "DEK_REVOKED") continue; throw e; } finally { plain.fill(0); } // rotated again: same record, newer version
    await hooks.beforeWrite?.(next.record_id, fresh.dv);
    after = next.record_id;
    const c = await db.connect();
    try {
      await c.query("begin");
      const state = (await c.query(`select state from dek where dek_id = $1 and version = $2 for share`, [dekId, fresh.dv])).rows[0]?.state;
      // Only if the record is still the one that was read: a newer write by the application is never overwritten.
      const w = state && state !== "revoked" ? await c.query(`update secret_store set dek_version = $3, envelope = $4 where record_id = $1 and envelope = $2::jsonb`, [next.record_id, JSON.stringify(next.envelope), fresh.dv, fresh]) : null;
      await c.query("commit");
      if (w?.rowCount) { done++; inPass++; }
    } catch (e) { await c.query("rollback").catch(() => {}); throw e; } finally { c.release(); }
  }
}

/** Stores an envelope. The DEK row is read with a shared lock in the same transaction, so a concurrent revocation
 * either happens before (the write is refused: DEK_REVOKED, re-encrypt with the active version) or waits and then sees
 * this record (the revocation is refused: DEK_IN_USE). */
export async function storeEncrypted(db: pg.Pool, recordId: string, business: string, env: Envelope,
  hooks: { beforeCommit?: () => Promise<void> } = {}): Promise<void> {
  const c = await db.connect();
  try {
    await c.query("begin");
    const r = await c.query(`select state, business from dek where dek_id = $1 and version = $2 for share`, [env.dek, env.dv]);
    if (r.rowCount === 0) throw new CryptoError("DEK_NOT_FOUND");
    if (r.rows[0].state === "revoked") throw new CryptoError("DEK_REVOKED");
    if (r.rows[0].business !== business) throw new CryptoError("DEK_BUSINESS_MISMATCH");
    await c.query(
      `insert into secret_store (record_id, business, dek_id, dek_version, envelope) values ($1, $2, $3, $4, $5)
       on conflict (record_id) do update set dek_id = excluded.dek_id, dek_version = excluded.dek_version, envelope = excluded.envelope`,
      [recordId, business, env.dek, env.dv, env]);
    await hooks.beforeCommit?.();
    await c.query("commit");
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}

/** Revokes a read-only DEK version and destroys its wrapped key, only when no stored record still uses it. */
export async function revokeDekVersion(db: pg.Pool, dekId: string, version: number): Promise<void> {
  const c = await db.connect();
  try {
    await c.query("begin");
    const r = await c.query(`select state from dek where dek_id = $1 and version = $2 for update`, [dekId, version]);
    if (r.rowCount === 0) throw new CryptoError("DEK_NOT_FOUND");
    if (r.rows[0].state !== "read_only") throw new CryptoError("DEK_NOT_READ_ONLY");
    const used = await c.query(`select count(*)::int n from secret_store where dek_id = $1 and dek_version = $2`, [dekId, version]);
    if (used.rows[0].n > 0) throw new CryptoError("DEK_IN_USE");
    await c.query(`update dek set state = 'revoked', wrapped = '{}'::jsonb where dek_id = $1 and version = $2`, [dekId, version]);
    await c.query("commit");
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}
