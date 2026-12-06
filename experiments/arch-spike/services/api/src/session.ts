// Server-side sessions (spike stand-in for the identity layer, which is out of scope). The token is random and returned to
// the caller once; only its SHA-256 is stored.
import { createHash, randomBytes } from "node:crypto";
import pg from "pg";

export async function createSession(owner: pg.ClientBase, userId: string, ttlMs: number): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  const hash = hashToken(token);
  await owner.query(`insert into session (token_sha256, user_id, expires_at) values ($1, $2, now() + make_interval(secs => $3::double precision / 1000))`,
    [hash, userId, ttlMs]);
  return token;
}

export const hashToken = (token: string): string => createHash("sha256").update(token, "utf8").digest("hex");

/** The user of a live session, or null. Runs as the API role through resolve_session(); only the hash leaves the process. */
export async function resolveUser(db: pg.ClientBase, token: string): Promise<string | null> {
  return (await db.query(`select resolve_session($1) as user_id`, [hashToken(token)])).rows[0]?.user_id ?? null;
}
