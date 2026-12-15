// Scratch database and roles for the database tools experiment (isolated foundation-spikes PostgreSQL, synthetic data).
// Roles: dbt_owner (login, no superuser, no BYPASSRLS; owns the schema through dbmate) and dbt_app (runtime role).
// Passwords are random per run and kept in memory; nothing is printed.
import { randomBytes } from "node:crypto";
import { execFile } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import pg from "pg";

const ROOT = resolve(import.meta.dirname, "..");
export const DB = "dbtool_test";

export function url(user: string, password: string, database = DB): string {
  const { SPIKE_PG_HOST: h, SPIKE_PG_PORT: p } = process.env;
  return `postgres://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${h}:${p}/${database}?sslmode=disable`;
}

export function adminUrl(database = "spike_admin"): string {
  const { SPIKE_PG_USER: u, SPIKE_PG_PASSWORD: p } = process.env;
  if (!u || !p) throw new Error("Missing SPIKE_PG_* environment (run with --env-file=../.env)");
  return url(u, p, database).replace("?sslmode=disable", "");
}

export type Env = { owner: string; app: string; admin: string };

export async function recreate(): Promise<Env> {
  const admin = new pg.Client({ connectionString: adminUrl() });
  await admin.connect();
  const ownerPw = randomBytes(24).toString("base64url"), appPw = randomBytes(24).toString("base64url");
  try {
    await admin.query(`drop database if exists ${DB} with (force)`);
    for (const r of ["dbt_app", "dbt_owner"]) {
      const exists = await admin.query(`select 1 from pg_roles where rolname = $1`, [r]);
      if (exists.rowCount) await admin.query(`drop role ${r}`);
    }
    await admin.query("set log_statement = 'none'; set log_min_error_statement = panic"); // keep password literals out of the server log
    await admin.query(`create role dbt_owner login nosuperuser nobypassrls nocreaterole password '${ownerPw}'`);
    await admin.query(`create role dbt_app login nosuperuser nobypassrls nocreaterole password '${appPw}'`);
    await admin.query(`create database ${DB} owner dbt_owner`);
    await admin.query(`revoke connect on database ${DB} from public`);
    await admin.query(`grant connect on database ${DB} to dbt_app`);
  } finally {
    await admin.end();
  }
  return { owner: url("dbt_owner", ownerPw), app: url("dbt_app", appPw), admin: adminUrl(DB) };
}

export type DbmateResult = { code: number | null; stdout: string; stderr: string };

/** Runs dbmate as the migration owner. Returns a handle so a test can kill it mid-migration. */
export function dbmate(env: Env, args: string[], dirs: string[] = ["db/migrations"]) {
  const bin = resolve(ROOT, "node_modules/.bin", process.platform === "win32" ? "dbmate.CMD" : "dbmate");
  const dirArgs = dirs.flatMap((d) => ["--migrations-dir", resolve(ROOT, d)]);
  let child: ReturnType<typeof execFile>;
  const done = new Promise<DbmateResult>((res) => {
    child = execFile(bin, [...dirArgs, "--no-dump-schema", ...args], {
      cwd: ROOT, env: { ...process.env, DATABASE_URL: env.owner }, shell: process.platform === "win32",
    }, (err, stdout, stderr) => res({ code: err ? (err as any).code ?? 1 : 0, stdout, stderr }));
  });
  return { done, kill: () => child!.kill() , pid: () => child!.pid };
}

/** Runs the native dbmate binary directly (no shell, no npm wrapper), so kill() terminates dbmate itself. */
export function dbmateNative(env: Env, args: string[], dirs: string[] = ["db/migrations"]) {
  const pkg = process.platform === "win32" ? "@dbmate+win32-x64@2.39.0/node_modules/@dbmate/win32-x64/bin/dbmate.exe" : "";
  if (!pkg) throw new Error("native path only wired for win32 in this spike");
  const bin = resolve(ROOT, "../node_modules/.pnpm", pkg);
  const dirArgs = dirs.flatMap((d) => ["--migrations-dir", resolve(ROOT, d)]);
  let child: ReturnType<typeof execFile>;
  const done = new Promise<DbmateResult & { signal: string | null }>((res) => {
    // Nothing from the surroundings may change dbmate's behaviour: no .env file, no DBMATE_* and no PG* variables.
    const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(DBMATE|PG|DATABASE_URL)/i.test(k)));
    child = execFile(bin, ["--env-file", join(dirname(bin), "no-such-env-file"), ...dirArgs, "--no-dump-schema", ...args], { cwd: dirname(bin), env: { ...clean, DATABASE_URL: env.owner } },
      (err, stdout, stderr) => res({ code: err ? (err as any).code ?? 1 : 0, signal: (err as any)?.signal ?? null, stdout, stderr }));
  });
  return { done, kill: () => child!.kill("SIGKILL"), pid: () => child!.pid };
}

/** Catalog snapshot of the security-relevant objects, used to compare before and after down/up cycles. */
export async function securitySnapshot(db: pg.ClientBase): Promise<string> {
  const q = async (sql: string) => JSON.stringify((await db.query(sql)).rows);
  return [
    await q(`select n.nspname, c.relname, c.relkind, c.relrowsecurity, c.relforcerowsecurity, r.rolname as owner, c.relacl::text
             from pg_class c join pg_namespace n on n.oid = c.relnamespace join pg_roles r on r.oid = c.relowner
             where n.nspname in ('core','ledger','sec') and c.relkind in ('r','v','m','p') order by 1,2`),
    await q(`select polname, polcmd, polpermissive, pg_get_expr(polqual, polrelid) q, pg_get_expr(polwithcheck, polrelid) w
             from pg_policy order by 1`),
    await q(`select p.oid::regprocedure::text f, p.prosecdef, p.proconfig, r.rolname owner, p.proacl::text
             from pg_proc p join pg_namespace n on n.oid = p.pronamespace join pg_roles r on r.oid = p.proowner
             where n.nspname in ('core','ledger','sec') order by 1`),
    await q(`select nspname, nspacl::text from pg_namespace where nspname in ('core','ledger','sec') order by 1`),
  ].join("\n");
}
