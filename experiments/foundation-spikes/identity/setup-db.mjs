// Creates the candidates' own databases and login roles on the isolated spike PostgreSQL (PostgreSQL 18).
// Keycloak and Logto each get a dedicated database and a non-superuser owner; Better Auth uses ba_test (schemas per realm).
// Passwords come from ../.env; nothing is printed. Statement logging is switched off for this session so a failing
// CREATE ROLE cannot write its password literal to the server log.
// Logto's seed creates its own tenant roles and therefore needs CREATEROLE (observed 14.12.2026; without it the seed fails).
import pg from "pg";

const { SPIKE_PG_USER: u, SPIKE_PG_PASSWORD: p, SPIKE_PG_HOST: h, SPIKE_PG_PORT: port,
  KEYCLOAK_DB_PASSWORD: kc, LOGTO_DB_PASSWORD: lg } = process.env;
for (const [k, v] of Object.entries({ SPIKE_PG_PASSWORD: p, KEYCLOAK_DB_PASSWORD: kc, LOGTO_DB_PASSWORD: lg })) {
  if (!v) throw new Error(`${k} missing: run node init-env.mjs`);
}
const admin = new pg.Client({ connectionString: `postgres://${u}:${encodeURIComponent(p)}@${h}:${port}/spike_admin` });
await admin.connect();
await admin.query("set log_statement = 'none'; set log_min_error_statement = panic");
for (const [role, pw, db, extra] of [["keycloak", kc, "keycloak", ""], ["logto", lg, "logto", "createrole"]]) {
  const exists = (await admin.query("select 1 from pg_roles where rolname = $1", [role])).rowCount;
  if (!exists) await admin.query(`create role ${role} login nosuperuser nobypassrls ${extra} password '${pw.replaceAll("'", "''")}'`);
  else if (extra) await admin.query(`alter role ${role} ${extra}`);
  const dbExists = (await admin.query("select 1 from pg_database where datname = $1", [db])).rowCount;
  if (!dbExists) await admin.query(`create database ${db} owner ${role}`);
}
await admin.end();
console.log("identity databases ready");
