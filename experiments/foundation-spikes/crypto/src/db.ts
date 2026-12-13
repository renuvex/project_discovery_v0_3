// Scratch database helpers on the isolated foundation-spikes PostgreSQL (127.0.0.1:5434, synthetic data only).
import pg from "pg";

export function serverUrl(database = "spike_admin"): string {
  const { SPIKE_PG_USER: u, SPIKE_PG_PASSWORD: p, SPIKE_PG_HOST: h, SPIKE_PG_PORT: port } = process.env;
  if (!u || !p || !h || !port) throw new Error("Missing SPIKE_PG_* environment (run with --env-file=../.env)");
  return `postgres://${encodeURIComponent(u)}:${encodeURIComponent(p)}@${h}:${port}/${database}`;
}

/** Drops and recreates a scratch database; refuses any name outside the crypto_test* namespace. */
export async function recreateDatabase(name: string): Promise<string> {
  if (!/^crypto_test[a-z0-9_]*$/.test(name)) throw new Error(`Refusing to recreate database ${name}`);
  const admin = new pg.Client({ connectionString: serverUrl() });
  await admin.connect();
  try {
    await admin.query(`drop database if exists ${name} with (force)`);
    await admin.query(`create database ${name}`);
  } finally {
    await admin.end();
  }
  return serverUrl(name);
}
