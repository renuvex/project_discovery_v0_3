// Thin delivery layer: workers claim straight from the job table with FOR UPDATE SKIP LOCKED and tenant fairness
// (sql/claim-fair.sql). No extra tables, no messages: the job row is both state and delivery.
import pg from "pg";
import { enqueueRow, SQL } from "../job-store.ts";
import type { Delivery } from "./types.ts";

export function thinDelivery(): Delivery {
  return {
    name: "thin",
    async setup() {},
    enqueue: (tx, spec) => enqueueRow(tx, spec),
    async claim(db: pg.ClientBase, leaseToken: string, leaseMs: number) {
      const row = (await db.query(SQL.claimFair, [leaseToken, leaseMs])).rows[0];
      return row ? { job: { ...row, id: String(row.id) }, token: null } : null;
    },
    async settle() {},
    async close() {},
  };
}
