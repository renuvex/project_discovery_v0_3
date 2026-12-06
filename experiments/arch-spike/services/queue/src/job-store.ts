// Job contract operations (D-028). Delivery-independent: every adapter uses these for state changes, so moving to
// another delivery layer does not change job state, dedupe, leases, attempts or checkpoints.
import { randomUUID } from "node:crypto";
import pg from "pg";
import { sqlFile } from "./db.ts";
import type { StartedJob } from "./generated/job.ts";

/** A started job; the type is generated from contracts/job.schema.json (shared with the Python worker). */
export type JobRow = StartedJob;

export type EnqueueSpec = {
  tenantId: string; storeId?: string | null; kind: string; dedupeKey?: string | null;
  payload?: unknown; maxAttempts?: number; delayMs?: number;
};

const SQL = {
  enqueue: sqlFile("enqueue.sql"), start: sqlFile("start.sql"), heartbeat: sqlFile("heartbeat.sql"),
  complete: sqlFile("complete.sql"), fail: sqlFile("fail.sql"), reap: sqlFile("reap.sql"), claimFair: sqlFile("claim-fair.sql"),
};
export { SQL };

/**
 * Lease token for one claim: the worker id plus a random part. Leases are fenced on this token, not on the worker id,
 * so two processes with the same id (e.g. pid 1 in two containers) can never act on each other's claim.
 */
export function newLeaseToken(worker: string): string {
  return `${worker}:${randomUUID()}`;
}

/** Inserts a job in the caller's transaction (tenantId comes from trusted server context, never from a client value). */
export async function enqueueRow(tx: pg.ClientBase, s: EnqueueSpec): Promise<{ id: string; created: boolean }> {
  const payload = s.payload ?? {};
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    throw new Error("enqueue: payload must be a JSON object (contracts/job.schema.json)");
  }
  const params = [s.tenantId, s.storeId ?? null, s.kind, s.dedupeKey ?? null, JSON.stringify(payload),
    s.maxAttempts ?? null, s.delayMs ?? null];
  // A concurrent insert of the same dedupe key can make the statement see neither its own insert nor the other row.
  // The retry relies on READ COMMITTED (each statement takes a new snapshot); under REPEATABLE READ or SERIALIZABLE the
  // conflicting insert raises a serialization error instead, which the caller must retry as a whole transaction.
  for (let i = 0; i < 3; i++) {
    const r = await tx.query(SQL.enqueue, params);
    if (r.rows[0]) return { id: String(r.rows[0].id), created: r.rows[0].created };
  }
  throw new Error("enqueue: no row after retries (concurrent dedupe conflict)");
}

export async function startJob(db: pg.ClientBase, jobId: string, leaseToken: string, leaseMs: number): Promise<JobRow | null> {
  return (await db.query(SQL.start, [jobId, leaseToken, leaseMs])).rows[0] ?? null;
}

export async function heartbeat(db: pg.ClientBase, jobId: string, leaseToken: string, leaseMs: number, checkpoint?: unknown): Promise<boolean> {
  const cp = checkpoint === undefined ? null : JSON.stringify(checkpoint);
  return ((await db.query(SQL.heartbeat, [jobId, leaseToken, leaseMs, cp])).rowCount ?? 0) > 0;
}

export async function completeJob(db: pg.ClientBase, jobId: string, leaseToken: string): Promise<boolean> {
  return ((await db.query(SQL.complete, [jobId, leaseToken])).rowCount ?? 0) > 0;
}

export async function failJob(db: pg.ClientBase, jobId: string, leaseToken: string, error: string, retryDelayMs: number):
  Promise<{ state: string } | null> {
  return (await db.query(SQL.fail, [jobId, leaseToken, error, retryDelayMs])).rows[0] ?? null;
}

/** Returns expired leases to the queue (or fails them when attempts are used up). Safe to run from any worker. */
export async function reapExpired(db: pg.ClientBase): Promise<Array<{ id: string; state: string }>> {
  return (await db.query(SQL.reap)).rows.map((r) => ({ id: String(r.id), state: r.state }));
}
