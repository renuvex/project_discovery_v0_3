// Database helpers for the tenant isolation spike. Scratch databases live on the queue server (docker-compose service
// queue-postgres, 127.0.0.1:5433): synthetic data only, never the server that holds real store data.
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import pg from "pg";

const HERE = new URL("..", import.meta.url);

function serverUrl(): string {
  if (process.env.QUEUE_DATABASE_URL) return process.env.QUEUE_DATABASE_URL;
  const base = process.env.DATABASE_URL;
  if (!base) throw new Error("Missing environment variable: QUEUE_DATABASE_URL or DATABASE_URL");
  const url = new URL(base);
  url.port = "5433";
  if (url.hostname === "localhost") url.hostname = "127.0.0.1";
  return url.toString();
}

/** Drops and recreates a scratch database for the isolation spike; refuses any other name. */
export async function recreateIsolationDatabase(name: string): Promise<string> {
  if (!/^iso_test[a-z0-9_]*$/.test(name)) throw new Error(`Refusing to recreate database ${name}`);
  const admin = new pg.Client({ connectionString: serverUrl() });
  await admin.connect();
  try {
    await admin.query(`drop database if exists ${name} with (force)`);
    await admin.query(`create database ${name}`);
    // CONNECT is granted to PUBLIC by default; only roles granted explicitly may connect to this database.
    await admin.query(`revoke connect on database ${name} from public`);
  } finally {
    await admin.end();
  }
  const url = new URL(serverUrl());
  url.pathname = `/${name}`;
  return url.toString();
}

export async function migrate(owner: pg.ClientBase): Promise<void> {
  await owner.query(readFileSync(new URL("migrations/001_isolation.up.sql", HERE), "utf8"));
}

const created: string[] = [];

/**
 * Creates the API login role for one scratch database: a fresh name and random password kept only in memory, no
 * superuser, no BYPASSRLS, no table ownership. It may read orders (row-level security applies), read memberships and
 * resolve sessions through the function; it cannot write tenant data or read session token hashes.
 */
export async function createApiRole(owner: pg.ClientBase, database: string): Promise<{ user: string; password: string }> {
  if (!/^iso_test[a-z0-9_]*$/.test(database)) throw new Error(`Refusing database name ${database}`);
  const suffix = randomBytes(6).toString("hex");
  const user = `spike_api_${suffix}`, definer = `spike_api_def_${suffix}`;
  // Hex name and base64url password: neither can contain a quote. The DDL statement still carries the password, so
  // statement logging must stay off for it (spike only; product roles come from the secret store).
  const password = randomBytes(24).toString("base64url");
  // Owner of the session lookup: no login, no superuser, may only read sessions.
  await owner.query(`create role ${definer} nologin nosuperuser nobypassrls`);
  created.push(definer); // recorded only after it exists, so teardown never targets a missing role
  await owner.query(`grant usage on schema public to ${definer}`);
  await owner.query(`grant select on session to ${definer}`);
  await owner.query(`alter function resolve_session(text) owner to ${definer}`);
  await owner.query(`create role ${user} login nosuperuser nobypassrls nocreatedb nocreaterole password '${password}'`);
  created.push(user);
  await owner.query(`grant connect on database ${database} to ${user}`);
  await owner.query(`grant usage on schema public to ${user}`);
  await owner.query(`grant select on business_order, membership to ${user}`);
  await owner.query(`grant execute on function resolve_session(text) to ${user}`);
  await owner.query(`grant execute on function app_business_id() to ${user}`);
  return { user, password };
}

/** Drops the roles created by createApiRole (their privileges in this database and on the database itself first). */
export async function dropApiRoles(owner: pg.ClientBase): Promise<void> {
  while (created.length) {
    const role = created.pop()!;
    await owner.query(`drop owned by ${role}`);
    await owner.query(`drop role ${role}`);
  }
}
