// Envelope encryption spike (Faz 0). Standard primitives only: AES-256-GCM from Node's built-in crypto.
// Format v1 (shared with py/envelope.py, see ../README.md):
//   data AAD  = UTF-8 JSON ["env-v1", business, connection|null, record, purpose, dataType]
//   DEK AAD   = UTF-8 JSON ["dek-v1", dekId, dekVersion, business, kekId, kekVersion]
//   envelope  = {"v":1,"alg":"A256GCM","dek":dekId,"dv":dekVersion,"iv":b64,"ct":b64,"tag":b64}
// IV: 96 random bits per encryption (NIST SP 800-38D §5.2.1.1, §8.2.2). The per-key invocation limit (§8.3, 2^32 with
// random IVs) is enforced by the usage reservation in keystore.ts. Errors carry codes only, never key or plaintext bytes.
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

export class CryptoError extends Error {
  code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
    this.name = "CryptoError";
  }
}

const ID = /^[A-Za-z0-9._:-]{1,128}$/;

export type DataContext = {
  business: string;
  connection: string | null;
  record: string;
  purpose: string;
  dataType: string;
};

export type Envelope = { v: 1; alg: "A256GCM"; dek: string; dv: number; iv: string; ct: string; tag: string };

function checkId(value: string, field: string): void {
  if (!ID.test(value)) throw new CryptoError(`INVALID_${field.toUpperCase()}`);
}

export function dataAad(ctx: DataContext): Buffer {
  checkId(ctx.business, "business");
  if (ctx.connection !== null) checkId(ctx.connection, "connection");
  checkId(ctx.record, "record");
  checkId(ctx.purpose, "purpose");
  checkId(ctx.dataType, "data_type");
  return Buffer.from(JSON.stringify(["env-v1", ctx.business, ctx.connection, ctx.record, ctx.purpose, ctx.dataType]), "utf8");
}

export function dekAad(dekId: string, dekVersion: number, business: string, kekId: string, kekVersion: number): Buffer {
  for (const [v, f] of [[dekId, "dek"], [business, "business"], [kekId, "kek"]] as const) checkId(v, f);
  return Buffer.from(JSON.stringify(["dek-v1", dekId, dekVersion, business, kekId, kekVersion]), "utf8");
}

export function seal(key: Buffer, plaintext: Buffer, aad: Buffer): { iv: string; ct: string; tag: string } {
  if (key.length !== 32) throw new CryptoError("INVALID_KEY_LENGTH");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv, { authTagLength: 16 });
  cipher.setAAD(aad);
  const ct = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  return { iv: iv.toString("base64"), ct: ct.toString("base64"), tag: cipher.getAuthTag().toString("base64") };
}

export function open(key: Buffer, parts: { iv: string; ct: string; tag: string }, aad: Buffer): Buffer {
  if (key.length !== 32) throw new CryptoError("INVALID_KEY_LENGTH");
  const iv = Buffer.from(parts.iv, "base64");
  const tag = Buffer.from(parts.tag, "base64");
  if (iv.length !== 12 || tag.length !== 16) throw new CryptoError("DECRYPT_FAILED");
  try {
    const decipher = createDecipheriv("aes-256-gcm", key, iv, { authTagLength: 16 });
    decipher.setAAD(aad);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(Buffer.from(parts.ct, "base64")), decipher.final()]);
  } catch {
    throw new CryptoError("DECRYPT_FAILED"); // no detail: wrong key, AAD, IV, tag or ciphertext all look the same
  }
}
