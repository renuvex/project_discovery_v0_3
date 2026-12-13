// Key store for the envelope spike: KEKs come from a directory outside the repository (local "master key provider";
// later a managed KMS behind the same functions). DEKs are stored wrapped in PostgreSQL with a usage counter.
// Usage limit: each process reserves blocks of encryptions atomically (UPDATE ... RETURNING); an unused remainder is never
// returned (restart or crash counts it as spent), so the global count can only be over-estimated, never under-estimated.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import type pg from "pg";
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
`;

export class KekProvider {
  dir: string;
  constructor(dir: string) { this.dir = dir; }
  path(id: string, version: number) {
    if (!/^[A-Za-z0-9._:-]{1,128}$/.test(id) || !Number.isInteger(version)) throw new CryptoError("INVALID_KEK");
    return join(this.dir, `kek-${id}-v${version}.key`);
  }
  create(id: string, version: number): void {
    const p = this.path(id, version);
    if (existsSync(p)) throw new CryptoError("KEK_EXISTS");
    writeFileSync(p, randomBytes(32).toString("base64"), { mode: 0o600 });
  }
  get(id: string, version: number): Buffer {
    const p = this.path(id, version);
    if (!existsSync(p)) throw new CryptoError("KEY_UNAVAILABLE");
    return Buffer.from(readFileSync(p, "utf8").trim(), "base64");
  }
}

type DekRow = { dek_id: string; version: number; business: string; kek_id: string; kek_version: number;
  wrapped: { iv: string; ct: string; tag: string }; state: string };

export async function createDek(db: pg.ClientBase, keks: KekProvider, dekId: string, version: number, business: string,
  kekId: string, kekVersion: number, maxUses: number): Promise<void> {
  const raw = randomBytes(32);
  const wrapped = seal(keks.get(kekId, kekVersion), raw, dekAad(dekId, version, business, kekId, kekVersion));
  raw.fill(0);
  await db.query(
    `insert into dek (dek_id, version, business, kek_id, kek_version, wrapped, state, max_uses)
     values ($1, $2, $3, $4, $5, $6, 'active', $7)`,
    [dekId, version, business, kekId, kekVersion, wrapped, maxUses]);
}

export async function loadDek(db: pg.ClientBase, keks: KekProvider, dekId: string, version: number): Promise<{ key: Buffer; row: DekRow }> {
  const r = await db.query(`select * from dek where dek_id = $1 and version = $2`, [dekId, version]);
  if (r.rowCount === 0) throw new CryptoError("DEK_NOT_FOUND");
  const row = r.rows[0] as DekRow;
  if (row.state === "revoked") throw new CryptoError("DEK_REVOKED");
  const key = open(keks.get(row.kek_id, row.kek_version), row.wrapped,
    dekAad(row.dek_id, row.version, row.business, row.kek_id, row.kek_version));
  return { key, row };
}

/** Rewraps one DEK under a new KEK version (planned KEK rotation; the data is not re-encrypted). */
export async function rewrapDek(db: pg.ClientBase, keks: KekProvider, dekId: string, version: number, kekId: string, kekVersion: number) {
  await db.query("begin");
  try {
    const r = await db.query(`select * from dek where dek_id = $1 and version = $2 for update`, [dekId, version]);
    const row = r.rows[0] as DekRow;
    const raw = open(keks.get(row.kek_id, row.kek_version), row.wrapped,
      dekAad(row.dek_id, row.version, row.business, row.kek_id, row.kek_version));
    const wrapped = seal(keks.get(kekId, kekVersion), raw, dekAad(dekId, version, row.business, kekId, kekVersion));
    raw.fill(0);
    await db.query(`update dek set kek_id = $3, kek_version = $4, wrapped = $5 where dek_id = $1 and version = $2`,
      [dekId, version, kekId, kekVersion, wrapped]);
    await db.query("commit");
  } catch (e) {
    await db.query("rollback");
    throw e;
  }
}

/** Reserves `block` encryptions for the active version of a DEK; returns [start, end) or throws DEK_EXHAUSTED. */
export async function reserve(db: pg.ClientBase, dekId: string, block: number): Promise<{ version: number; start: number; end: number }> {
  if (!Number.isSafeInteger(block) || block < 1) throw new CryptoError("INVALID_BLOCK");
  const r = await db.query(
    `update dek set uses_reserved = uses_reserved + $2
     where dek_id = $1 and state = 'active' and $2 > 0 and uses_reserved + $2 <= max_uses
     returning version, uses_reserved`, [dekId, block]);
  if (r.rowCount === 0) throw new CryptoError("DEK_EXHAUSTED");
  const end = Number(r.rows[0].uses_reserved);
  return { version: r.rows[0].version, start: end - block, end };
}

/** Encrypts with the active DEK version, consuming one reserved use per call.
 * A use is claimed synchronously before any await, and refills are serialised, so concurrent calls on one instance can
 * never encrypt more times than the database has reserved. */
export class Encryptor {
  db: pg.ClientBase; keks: KekProvider; dekId: string; block: number;
  private left = 0;
  private version = 0;
  private refill: Promise<void> | null = null;
  constructor(db: pg.ClientBase, keks: KekProvider, dekId: string, block = 64) {
    if (!Number.isSafeInteger(block) || block < 1) throw new CryptoError("INVALID_BLOCK");
    this.db = db; this.keks = keks; this.dekId = dekId; this.block = block;
  }
  private async claim(): Promise<number> {
    for (;;) {
      if (this.left > 0) { this.left -= 1; return this.version; } // synchronous claim
      if (!this.refill) {
        this.refill = reserve(this.db, this.dekId, this.block)
          .then((res) => { this.version = res.version; this.left = res.end - res.start; })
          .finally(() => { this.refill = null; });
      }
      await this.refill;
    }
  }
  async encrypt(ctx: DataContext, plaintext: Buffer): Promise<Envelope> {
    const version = await this.claim();
    const { key, row } = await loadDek(this.db, this.keks, this.dekId, version);
    if (row.state !== "active") { this.left = 0; key.fill(0); throw new CryptoError("DEK_NOT_ACTIVE"); }
    if (row.business !== ctx.business) { key.fill(0); throw new CryptoError("DEK_BUSINESS_MISMATCH"); }
    try {
      return { v: 1, alg: "A256GCM", dek: this.dekId, dv: version, ...seal(key, plaintext, dataAad(ctx)) };
    } finally {
      key.fill(0);
    }
  }
}

export async function decrypt(db: pg.ClientBase, keks: KekProvider, ctx: DataContext, env: Envelope): Promise<Buffer> {
  if (env.v !== 1 || env.alg !== "A256GCM") throw new CryptoError("UNSUPPORTED_FORMAT");
  const { key, row } = await loadDek(db, keks, env.dek, env.dv);
  if (row.business !== ctx.business) { key.fill(0); throw new CryptoError("DEK_BUSINESS_MISMATCH"); }
  try {
    return open(key, env, dataAad(ctx));
  } finally {
    key.fill(0);
  }
}
