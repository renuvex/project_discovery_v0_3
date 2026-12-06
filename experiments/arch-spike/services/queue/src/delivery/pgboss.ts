// pg-boss delivery layer (https://github.com/timgit/pg-boss, MIT). One pg-boss job per job row, carrying only the job id
// and the tenant as its group. pg-boss's own retry and expiry only redeliver; attempts and final failure are decided by
// the job table. Job creation and completion join the caller's transaction through pg-boss's `db` option.
// Fairness: pg-boss offers a per-group concurrency cap (groupConcurrency), not round robin; see README results.
import pg from "pg";
import { PgBoss } from "pg-boss";
import { enqueueRow, startJob } from "../job-store.ts";
import type { Claimed, Delivery } from "./types.ts";

const QUEUE = "jobs";
const asDb = (c: pg.ClientBase) => ({ executeSql: (text: string, values?: unknown[]) => c.query(text, values as any[]) });

export function pgBossDelivery(opts: {
  connectionString: string; leaseMs: number; groupConcurrency?: number; superviseIntervalSeconds?: number;
}): Delivery {
  // Expired active jobs are only noticed by pg-boss's supervise pass (default every 60 s, minimum 1 s): crash recovery
  // latency is lease + up to one supervise interval. The spike uses 1 s so tests stay short.
  const boss = new PgBoss({
    connectionString: opts.connectionString, schema: "pgboss", max: 4,
    superviseIntervalSeconds: opts.superviseIntervalSeconds ?? 1, monitorIntervalSeconds: 1,
  });
  // pg-boss reports background errors (supervise, maintenance) as events; they are logged without connection details.
  boss.on("error", (e: unknown) => console.error(`pg-boss error: ${e instanceof Error ? e.message : String(e)}`));
  let started = false;

  async function send(tx: pg.ClientBase, jobId: string, tenantId: string, delayMs: number) {
    await boss.send(QUEUE, { job_id: jobId }, {
      db: asDb(tx), group: { id: tenantId },
      ...(delayMs > 0 ? { startAfter: new Date(Date.now() + delayMs) } : {}),
    });
  }

  return {
    name: opts.groupConcurrency ? `pg-boss (group cap ${opts.groupConcurrency})` : "pg-boss",
    async setup() {
      await boss.start();
      started = true;
      await boss.createQueue(QUEUE, {
        policy: "standard",
        // Redelivery after a crash comes from expiry + retry; the job table decides the real attempt limit.
        expireInSeconds: Math.max(1, Math.ceil(opts.leaseMs / 1000)), retryLimit: 1000, retryDelay: 0,
      });
    },
    async enqueue(tx, spec) {
      const r = await enqueueRow(tx, spec);
      if (r.created) await send(tx, r.id, spec.tenantId, spec.delayMs ?? 0);
      return r;
    },
    async claim(db, leaseToken, leaseMs): Promise<Claimed | null> {
      for (let i = 0; i < 8; i++) {
        const [j] = await boss.fetch<{ job_id: string }>(QUEUE, {
          batchSize: 1, ...(opts.groupConcurrency ? { groupConcurrency: opts.groupConcurrency } : {}),
        });
        if (!j) return null;
        const job = await startJob(db, String(j.data.job_id), leaseToken, leaseMs);
        if (job) return { job: { ...job, id: String(job.id) }, token: j.id };
        const st = (await db.query(`select state from job where id = $1`, [j.data.job_id])).rows[0]?.state;
        if (st === undefined || st === "succeeded" || st === "failed" || st === "cancelled") {
          await boss.complete(QUEUE, j.id);
        }
        // Otherwise the pg-boss job stays active and is redelivered after expiry.
      }
      return null;
    },
    async settle(tx, c, outcome) {
      await boss.complete(QUEUE, c.token as string, null, { db: asDb(tx) });
      if (outcome.requeueDelayMs !== null) await send(tx, c.job.id, c.job.tenant_id, outcome.requeueDelayMs);
    },
    async close() {
      if (started) await boss.stop({ graceful: false, wait: true });
    },
  };
}
