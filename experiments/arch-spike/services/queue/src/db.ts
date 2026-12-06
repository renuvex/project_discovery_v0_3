// Connection and migration helpers for the job queue spike.
// The queue spike uses its own PostgreSQL container (docker-compose service queue-postgres, port 5433) with synthetic
// data only; it never connects to the database that holds real store data.
import { readFileSync } from "node:fs";
import pg from "pg";

const HERE = new URL("..", import.meta.url);

/** Server URL of the queue database: QUEUE_DATABASE_URL, or DATABASE_URL with the port switched to 5433. */
export function queueServerUrl(): string {
  if (process.env.QUEUE_DATABASE_URL) return process.env.QUEUE_DATABASE_URL;
  const base = process.env.DATABASE_URL;
  if (!base) throw new Error("Missing environment variable: QUEUE_DATABASE_URL or DATABASE_URL");
  const url = new URL(base);
  url.port = "5433";
  // The container publishes on 127.0.0.1 only. libpq (Python psycopg) on Windows tries ::1 first for "localhost" and
  // waits for the connect timeout before falling back, so the address is pinned to IPv4.
  if (url.hostname === "localhost") url.hostname = "127.0.0.1";
  return url.toString();
}

/** URL of a named database on the queue server. */
export function databaseUrl(name: string): string {
  const url = new URL(queueServerUrl());
  url.pathname = `/${name}`;
  return url.toString();
}

/** Drops and recreates a scratch database on the queue server. Refuses names that do not look like scratch databases. */
export async function recreateDatabase(name: string): Promise<string> {
  if (!/^queue_(test|measure)[a-z0-9_]*$/.test(name)) throw new Error(`Refusing to recreate database ${name}`);
  const admin = new pg.Client({ connectionString: queueServerUrl() });
  await admin.connect();
  try {
    await admin.query(`drop database if exists ${name} with (force)`);
    await admin.query(`create database ${name}`);
  } finally {
    await admin.end();
  }
  return databaseUrl(name);
}

export const sqlFile = (name: string): string => readFileSync(new URL(`sql/${name}`, HERE), "utf8");

export async function migrate(db: pg.ClientBase): Promise<void> {
  await db.query(readFileSync(new URL("migrations/001_job.up.sql", HERE), "utf8"));
}

/** Runs fn inside a transaction on a dedicated client; commits on success, rolls back on error. */
export async function inTx<T>(db: pg.ClientBase, fn: () => Promise<T>): Promise<T> {
  await db.query("begin");
  try {
    const out = await fn();
    await db.query("commit");
    return out;
  } catch (e) {
    await db.query("rollback").catch(() => {});
    throw e;
  }
}
