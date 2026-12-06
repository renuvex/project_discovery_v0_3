// IP-2 measurements (synthetic data, queue database only). Prints one JSON result per run.
//   fairness (criterion d): 1 large tenant (10,000 jobs, enqueued first) + 50 small tenants (20 jobs each), 8 workers.
//   bloat (criterion e): 100,000 jobs over 1,000 tenants processed by 8 workers; table sizes and dead rows before and
//   after VACUUM and after deleting finished jobs.
//   thin-fifo is a measurement baseline only: the same job table claimed in plain id order (no tenant fairness), to
//   separate the cost of the fairness query from the cost of the queue mechanism itself.
// Usage: node --env-file=../../.env src/measure.ts <fairness|bloat> <thin|thin-fifo|pgmq|pgboss|pgboss-cap2> [workMs]
import os from "node:os";
import pg from "pg";
import { inTx, migrate, recreateDatabase } from "./db.ts";
import { reapExpired, type EnqueueSpec } from "./job-store.ts";
import { runOnce } from "./worker.ts";
import type { Delivery } from "./delivery/types.ts";
import { thinDelivery } from "./delivery/thin.ts";
import { pgmqDelivery } from "./delivery/pgmq.ts";
import { pgBossDelivery } from "./delivery/pgboss.ts";

const WORKERS = 8, LEASE_MS = 30_000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const [scenario, adapter, workArg] = process.argv.slice(2);
const workMs = Number(workArg ?? (scenario === "fairness" ? 10 : 0));

// Same start as claim-fair.sql, but the next job is simply the oldest due one (FIFO, no fairness).
const FIFO_CLAIM = `with picked as (
  select id from job where state = 'queued' and run_after <= clock_timestamp() order by id limit 1 for update skip locked)
update job set state = 'running', lease_owner = $1,
  lease_until = clock_timestamp() + make_interval(secs => $2::double precision / 1000), heartbeat_at = clock_timestamp(),
  attempts = attempts + 1, started_at = coalesce(started_at, clock_timestamp()), claimed_at = clock_timestamp()
from picked where job.id = picked.id
returning job.id, job.tenant_id, job.store_id, job.kind, job.payload, job.attempts, job.max_attempts, job.checkpoint`;
async function fifoClaim(db: pg.ClientBase, leaseToken: string, leaseMs: number) {
  const row = (await db.query(FIFO_CLAIM, [leaseToken, leaseMs])).rows[0];
  return row ? { job: { ...row, id: String(row.id) }, token: null } : null;
}

function makeDelivery(name: string, url: string): Delivery {
  if (name === "thin") return thinDelivery();
  if (name === "thin-fifo") return { ...thinDelivery(), name: "thin-fifo", claim: fifoClaim };
  if (name === "pgmq") return pgmqDelivery();
  if (name === "pgboss") return pgBossDelivery({ connectionString: url, leaseMs: LEASE_MS });
  if (name === "pgboss-cap2") return pgBossDelivery({ connectionString: url, leaseMs: LEASE_MS, groupConcurrency: 2 });
  throw new Error(`unknown adapter ${name}`);
}

async function enqueueAll(db: pg.Client, d: Delivery, specs: EnqueueSpec[]): Promise<number> {
  const t = Date.now();
  for (let i = 0; i < specs.length; i += 1000) {
    await inTx(db, async () => { for (const s of specs.slice(i, i + 1000)) await d.enqueue(db, s); });
  }
  return Date.now() - t;
}

async function drain(url: string, d: Delivery): Promise<number> {
  const clients = await Promise.all(Array.from({ length: WORKERS }, async () => {
    const c = new pg.Client({ connectionString: url }); await c.connect(); return c;
  }));
  const monitor = new pg.Client({ connectionString: url }); await monitor.connect();
  let done = false;
  const t = Date.now();
  const loops = clients.map(async (c, i) => {
    while (!done) {
      const r = await runOnce(c, d, `w${i}`, async () => { if (workMs) await sleep(workMs); }, { leaseMs: LEASE_MS, retryDelayMs: 0 });
      if (r.result === "idle") await sleep(20);
    }
  });
  while (!done) {
    await sleep(250);
    await reapExpired(monitor);
    const left = Number((await monitor.query(`select count(*) n from job where state in ('queued','running')`)).rows[0].n);
    if (left === 0) done = true;
  }
  await Promise.all(loops);
  const ms = Date.now() - t;
  await Promise.all([...clients, monitor].map((c) => c.end()));
  return ms;
}

const pct = (xs: number[], p: number) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)]; };

async function tableStats(db: pg.Client) {
  const r = await db.query(`select schemaname || '.' || relname as t, n_live_tup::int live, n_dead_tup::int dead,
      pg_total_relation_size(relid) bytes from pg_stat_user_tables
    where relname = 'job' or schemaname in ('pgmq', 'pgboss') order by bytes desc limit 6`);
  return r.rows.map((x) => ({ table: x.t, live: x.live, dead: x.dead, mb: +(Number(x.bytes) / 1048576).toFixed(2) }));
}

async function main() {
  const url = await recreateDatabase(`queue_measure_${adapter.replace("-", "_")}`);
  const db = new pg.Client({ connectionString: url }); await db.connect();
  await migrate(db);
  const d = makeDelivery(adapter, url);
  await d.setup(db);
  // The FIFO baseline gets the index a FIFO claim needs (queued jobs in id order), so it measures the mechanism, not a
  // missing index.
  if (adapter === "thin-fifo") await db.query(`create index job_fifo on job (id) where state = 'queued'`);
  const env = { cpu: os.cpus()[0]?.model, cores: os.cpus().length, ramGb: Math.round(os.totalmem() / 2 ** 30), node: process.version,
    pg: (await db.query(`show server_version`)).rows[0].server_version, workers: WORKERS, workMs };
  try {
    if (scenario === "fairness") {
      const specs: EnqueueSpec[] = Array.from({ length: 10_000 }, () => ({ tenantId: "big", kind: "sync" }));
      for (let t = 0; t < 50; t++) for (let j = 0; j < 20; j++) specs.push({ tenantId: `small-${t}`, kind: "sync" });
      const enqueueMs = await enqueueAll(db, d, specs);
      // MEASURE_ANALYZE=1 refreshes planner statistics after the bulk load (an established table has them; a freshly
      // loaded one may not until autovacuum's analyze runs).
      if (process.env.MEASURE_ANALYZE === "1") await db.query(`analyze`);
      const t0 = (await db.query(`select clock_timestamp() t`)).rows[0].t;
      const makespanMs = await drain(url, d);
      const rows = (await db.query(`select tenant_id, extract(epoch from started_at - $1) * 1000 as s,
          extract(epoch from finished_at - $1) * 1000 as f from job`, [t0])).rows;
      const small = rows.filter((r) => r.tenant_id !== "big");
      const bigDrainMs = Math.max(...rows.filter((r) => r.tenant_id === "big").map((r) => Number(r.f)));
      const smallWait = small.map((r) => Number(r.s));
      const firstStartPerSmall = Object.values(small.reduce((m: Record<string, number>, r) =>
        ({ ...m, [r.tenant_id]: Math.min(m[r.tenant_id] ?? Infinity, Number(r.s)) }), {}));
      const p95 = pct(smallWait, 0.95);
      console.log(JSON.stringify({ scenario, adapter, env, enqueueMs, makespanMs, bigDrainMs: Math.round(bigDrainMs),
        smallWaitP50Ms: Math.round(pct(smallWait, 0.5)), smallWaitP95Ms: Math.round(p95), smallWaitMaxMs: Math.round(Math.max(...smallWait)),
        lastSmallTenantFirstStartMs: Math.round(Math.max(...firstStartPerSmall)),
        p95OverBigDrainPct: +(100 * p95 / bigDrainMs).toFixed(1), passesD: p95 < 0.1 * bigDrainMs }));
    } else if (scenario === "bloat") {
      const specs: EnqueueSpec[] = Array.from({ length: 100_000 }, (_, i) => ({ tenantId: `t-${i % 1000}`, kind: "sync" }));
      const enqueueMs = await enqueueAll(db, d, specs);
      const afterEnqueue = await tableStats(db);
      const drainMs = await drain(url, d);
      const afterDrain = await tableStats(db);
      let t = Date.now(); await db.query(`vacuum (analyze) job`); const vacuumMs = Date.now() - t;
      const afterVacuum = await tableStats(db);
      t = Date.now(); await db.query(`delete from job where state in ('succeeded','failed','cancelled')`);
      await db.query(`vacuum (analyze) job`); const cleanupMs = Date.now() - t;
      const afterCleanup = await tableStats(db);
      console.log(JSON.stringify({ scenario, adapter, env, enqueueMs, drainMs, jobsPerSec: Math.round(100_000 / (drainMs / 1000)),
        vacuumMs, cleanupMs, afterEnqueue, afterDrain, afterVacuum, afterCleanup }));
    } else throw new Error(`unknown scenario ${scenario}`);
  } finally {
    await d.close();
    await db.end();
  }
}

main().catch((e) => { console.error(`ERROR: ${e instanceof Error ? e.message : String(e)}`); process.exit(1); });
