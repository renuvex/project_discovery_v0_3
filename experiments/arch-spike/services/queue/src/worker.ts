// Generic worker step, identical for every delivery layer: claim, run, then record the outcome in the job row and settle
// the delivery message in ONE transaction. The message is settled only if the worker still owned the lease.
import pg from "pg";
import { inTx } from "./db.ts";
import { completeJob, failJob, heartbeat, newLeaseToken, type JobRow } from "./job-store.ts";
import type { Delivery } from "./delivery/types.ts";

export type Handler = (job: JobRow, ctx: { heartbeat(checkpoint?: unknown): Promise<boolean> }) => Promise<void>;
export type StepResult = "idle" | "succeeded" | "retry" | "failed" | "lease_lost";

export async function runOnce(
  db: pg.ClientBase, delivery: Delivery, worker: string, handler: Handler,
  opts: { leaseMs: number; retryDelayMs: number },
): Promise<{ result: StepResult; job?: JobRow }> {
  const token = newLeaseToken(worker);
  const claimed = await delivery.claim(db, token, opts.leaseMs);
  if (!claimed) return { result: "idle" };
  const { job } = claimed;
  let error: unknown = null;
  try {
    await handler(job, { heartbeat: (cp) => heartbeat(db, job.id, token, opts.leaseMs, cp) });
  } catch (e) {
    error = e;
  }
  if (error === null) {
    const ok = await inTx(db, async () => {
      const done = await completeJob(db, job.id, token);
      if (done) await delivery.settle(db, claimed, { requeueDelayMs: null });
      return done;
    });
    return { result: ok ? "succeeded" : "lease_lost", job };
  }
  // Same rule as the Python worker: an empty message is replaced by the error type name.
  const message = (error instanceof Error ? error.message || error.name : String(error)) || "Error";
  const r = await inTx(db, async () => {
    const f = await failJob(db, job.id, token, message, opts.retryDelayMs);
    if (f) await delivery.settle(db, claimed, { requeueDelayMs: f.state === "queued" ? opts.retryDelayMs : null });
    return f;
  });
  if (!r) return { result: "lease_lost", job };
  return { result: r.state === "queued" ? "retry" : "failed", job };
}
