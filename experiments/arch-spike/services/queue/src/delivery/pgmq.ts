// pgmq delivery layer (PostgreSQL extension, https://github.com/pgmq/pgmq). One message per job carrying only the job id;
// the visibility timeout equals the lease, so a crashed worker's message becomes readable again when its lease expires.
// pgmq reads in message order (FIFO); it has no per-tenant fairness of its own.
import pg from "pg";
import { enqueueRow, startJob } from "../job-store.ts";
import type { Claimed, Delivery } from "./types.ts";

const QUEUE = "jobs";

export function pgmqDelivery(): Delivery {
  return {
    name: "pgmq",
    async setup(db) {
      await db.query(`create extension if not exists pgmq`);
      await db.query(`select pgmq.create($1)`, [QUEUE]);
    },
    async enqueue(tx, spec) {
      const r = await enqueueRow(tx, spec);
      if (r.created) {
        await tx.query(`select pgmq.send($1, jsonb_build_object('job_id', $2::bigint), $3::integer)`,
          [QUEUE, r.id, Math.ceil((spec.delayMs ?? 0) / 1000)]);
      }
      return r;
    },
    async claim(db, leaseToken, leaseMs): Promise<Claimed | null> {
      // A message whose job cannot be started is skipped; bounded so a worker never spins on one read.
      for (let i = 0; i < 8; i++) {
        const m = (await db.query(`select msg_id, message from pgmq.read($1, $2::integer, 1)`,
          [QUEUE, Math.ceil(leaseMs / 1000)])).rows[0];
        if (!m) return null;
        const jobId = String(m.message.job_id);
        const job = await startJob(db, jobId, leaseToken, leaseMs);
        if (job) return { job: { ...job, id: String(job.id) }, token: String(m.msg_id) };
        // Finished jobs drop their message. A job running elsewhere or not yet due keeps it (it reappears later),
        // so a reaped job is never left without a message.
        const st = (await db.query(`select state from job where id = $1`, [jobId])).rows[0]?.state;
        if (st === undefined || st === "succeeded" || st === "failed" || st === "cancelled") {
          await db.query(`select pgmq.delete($1, $2::bigint)`, [QUEUE, m.msg_id]);
        }
      }
      return null;
    },
    async settle(tx, c, outcome) {
      await tx.query(`select pgmq.delete($1, $2::bigint)`, [QUEUE, c.token]);
      if (outcome.requeueDelayMs !== null) {
        await tx.query(`select pgmq.send($1, jsonb_build_object('job_id', $2::bigint), $3::integer)`,
          [QUEUE, c.job.id, Math.ceil(outcome.requeueDelayMs / 1000)]);
      }
    },
    async close() {},
  };
}
