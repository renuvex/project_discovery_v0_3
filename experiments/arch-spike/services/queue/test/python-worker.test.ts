// IP-2 criterion (b): a job enqueued by TypeScript (in the data transaction) is claimed and completed by the Python worker,
// which runs the same shared SQL. pg-boss is not covered: it has no official Python client (see README).
// Run: node --env-file=../../.env --test test/python-worker.test.ts   (needs `uv` and workers/compute dependencies)
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { inTx, migrate, recreateDatabase } from "../src/db.ts";
import type { Delivery } from "../src/delivery/types.ts";
import { thinDelivery } from "../src/delivery/thin.ts";
import { pgmqDelivery } from "../src/delivery/pgmq.ts";

const COMPUTE_DIR = fileURLToPath(new URL("../../../workers/compute/", import.meta.url));

function runPython(url: string, delivery: string): { result: string; job_id: string | null } {
  const p = spawnSync("uv", ["run", "python", "-m", "spike_compute.queue_worker", "--delivery", delivery, "--once"], {
    cwd: COMPUTE_DIR, env: { ...process.env, QUEUE_DATABASE_URL: url }, encoding: "utf8", timeout: 60_000,
  });
  // Only the exit status and the worker's own JSON line are reported; stderr may contain connection details.
  assert.equal(p.status, 0, `python worker exited with status ${p.status}`);
  const line = p.stdout.trim().split(/\r?\n/).filter((l) => l.startsWith("{")).pop();
  assert.ok(line, "python worker printed no result line");
  return JSON.parse(line);
}

const ADAPTERS: Array<{ name: string; make: () => Delivery }> = [
  { name: "thin", make: thinDelivery },
  { name: "pgmq", make: pgmqDelivery },
];

for (const { name, make } of ADAPTERS) {
  test(`${name}: (b) TypeScript enqueues in the data transaction, the Python worker claims and completes the job`, async () => {
    const url = await recreateDatabase(`queue_test_py_${name}`);
    const db = new pg.Client({ connectionString: url });
    await db.connect();
    const d = make();
    try {
      await migrate(db);
      await d.setup(db);
      await db.query("create table business_data (id int primary key)");
      const { id } = await inTx(db, async () => {
        await db.query("insert into business_data values (1)");
        return d.enqueue(db, { tenantId: "t1", kind: "compute", payload: { order: 1 } });
      });
      const out = runPython(url, name);
      assert.deepEqual(out, { result: "succeeded", job_id: id });
      const row = (await db.query(`select state, attempts, lease_owner, checkpoint from job where id = $1`, [id])).rows[0];
      assert.deepEqual(row, { state: "succeeded", attempts: 1, lease_owner: null,
        checkpoint: { processed_by: "python", kind: "compute" } });
      // Nothing is left to deliver (pgmq message deleted in the completing transaction).
      assert.deepEqual(runPython(url, name), { result: "idle", job_id: null });
    } finally {
      await d.close();
      await db.end();
    }
  });
}
