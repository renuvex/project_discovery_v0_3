// Delivery layer contract. A delivery layer only decides WHICH job a worker gets next; job state lives in the job table
// (job-store.ts). Swapping the delivery layer must not change the job contract (D-028; the ADR states that only the delivery layer moves).
import pg from "pg";
import type { EnqueueSpec, JobRow } from "../job-store.ts";

export type Claimed = { job: JobRow; token: unknown };

export interface Delivery {
  readonly name: string;
  /** Creates delivery objects (queues) after the job table migration. */
  setup(db: pg.ClientBase): Promise<void>;
  /** Writes the job row and any delivery message in the caller's transaction. */
  enqueue(tx: pg.ClientBase, spec: EnqueueSpec): Promise<{ id: string; created: boolean }>;
  /** Hands one due job to the worker and starts it (state running, lease set), or returns null. */
  claim(db: pg.ClientBase, leaseToken: string, leaseMs: number): Promise<Claimed | null>;
  /**
   * Called inside the transaction that recorded the outcome in the job row, and only if that row update succeeded
   * (the worker still owned the lease). requeueDelayMs is set when the job was requeued for a retry.
   */
  settle(tx: pg.ClientBase, c: Claimed, outcome: { requeueDelayMs: number | null }): Promise<void>;
  close(): Promise<void>;
}
