// IP-2 acceptance tests (a), (c) and the job contract, run unchanged against every delivery layer.
// Each test gets a fresh scratch database on the queue server (synthetic data only).
// Run (queue-postgres container up): node --env-file=../../.env --test test/job-contract.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";
import { inTx, migrate, recreateDatabase } from "../src/db.ts";
import { completeJob, failJob, heartbeat, newLeaseToken, reapExpired } from "../src/job-store.ts";
import { runOnce } from "../src/worker.ts";
import type { Delivery } from "../src/delivery/types.ts";
import { thinDelivery } from "../src/delivery/thin.ts";
import { pgmqDelivery } from "../src/delivery/pgmq.ts";
import { pgBossDelivery } from "../src/delivery/pgboss.ts";

const LEASE_MS = 1500;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const ADAPTERS: Array<{ name: string; make: (url: string) => Delivery }> = [
  { name: "thin", make: () => thinDelivery() },
  { name: "pgmq", make: () => pgmqDelivery() },
  { name: "pgboss", make: (url) => pgBossDelivery({ connectionString: url, leaseMs: LEASE_MS }) },
];

async function withQueue(adapter: string, make: (url: string) => Delivery,
  fn: (ctx: { a: pg.Client; b: pg.Client; d: Delivery }) => Promise<void>) {
  const url = await recreateDatabase(`queue_test_${adapter}`);
  const a = new pg.Client({ connectionString: url }), b = new pg.Client({ connectionString: url });
  await a.connect(); await b.connect();
  await migrate(a);
  const d = make(url);
  try {
    await d.setup(a);
    await fn({ a, b, d });
  } finally {
    await d.close();
    await a.end(); await b.end();
  }
}

/** Polls claim until a job arrives (redelivery may wait for the delivery layer's own timers). */
async function claimWithin(d: Delivery, db: pg.Client, worker: string, ms: number) {
  const until = Date.now() + ms;
  for (;;) {
    const c = await d.claim(db, worker, LEASE_MS);
    if (c || Date.now() > until) return c;
    await sleep(200);
  }
}

const count = async (db: pg.Client, where = "true") => Number((await db.query(`select count(*) n from job where ${where}`)).rows[0].n);

for (const { name, make } of ADAPTERS) {
  test(`${name}: (a) a job enqueued in a rolled-back transaction does not exist and is never delivered`, async () => {
    await withQueue(name, make, async ({ a, d }) => {
      await a.query("create table business_data (id int primary key)");
      await assert.rejects(inTx(a, async () => {
        await a.query("insert into business_data values (1)");
        await d.enqueue(a, { tenantId: "t1", kind: "compute", payload: { order: 1 } });
        throw new Error("business write failed");
      }));
      assert.equal(await count(a), 0);
      assert.equal(await d.claim(a, "w1", LEASE_MS), null);
      // Committed together: both the data and the job exist, and the job is delivered.
      await inTx(a, async () => {
        await a.query("insert into business_data values (2)");
        await d.enqueue(a, { tenantId: "t1", kind: "compute", payload: { order: 2 } });
      });
      const c = await claimWithin(d, a, "w1", 3000);
      assert.ok(c);
      assert.deepEqual(c.job.payload, { order: 2 });
    });
  });

  test(`${name}: dedupe key returns the active job instead of a second one; a finished job does not block a new one`, async () => {
    await withQueue(name, make, async ({ a, d }) => {
      const s = { tenantId: "t1", kind: "sync", dedupeKey: "store-1" };
      const first = await inTx(a, () => d.enqueue(a, s));
      const second = await inTx(a, () => d.enqueue(a, s));
      assert.equal(first.created, true);
      assert.equal(second.created, false);
      assert.equal(second.id, first.id);
      // Same key for another tenant is a different job.
      assert.equal((await inTx(a, () => d.enqueue(a, { ...s, tenantId: "t2" }))).created, true);
      const done = new Set<string>();
      for (let i = 0; i < 2; i++) {
        const r = await runOnce(a, d, "w1", async () => {}, { leaseMs: LEASE_MS, retryDelayMs: 0 });
        assert.equal(r.result, "succeeded");
        done.add(r.job!.tenant_id);
      }
      assert.deepEqual([...done].sort(), ["t1", "t2"]);
      assert.equal((await inTx(a, () => d.enqueue(a, s))).created, true);
    });
  });

  test(`${name}: (c) a crashed worker's job is redelivered after the lease expires; the old owner's late completion is rejected`, async () => {
    await withQueue(name, make, async ({ a, b, d }) => {
      await inTx(a, () => d.enqueue(a, { tenantId: "t1", kind: "compute" }));
      const crashed = await d.claim(a, "worker-A", LEASE_MS);
      assert.ok(crashed);
      // Worker A stops (no heartbeat, no completion). Before expiry nobody else gets the job.
      assert.equal(await d.claim(b, "worker-B", LEASE_MS), null);
      await sleep(LEASE_MS + 1000);
      const reaped = await reapExpired(b);
      assert.deepEqual(reaped.map((r) => r.state), ["queued"]);
      const r = await (async () => {
        const until = Date.now() + 10_000;
        for (;;) {
          const x = await runOnce(b, d, "worker-B", async () => {}, { leaseMs: LEASE_MS, retryDelayMs: 0 });
          if (x.result !== "idle" || Date.now() > until) return x;
          await sleep(200);
        }
      })();
      assert.equal(r.result, "succeeded");
      assert.equal(r.job!.attempts, 2);
      // Worker A wakes up and tries to heartbeat, complete or fail: all rejected, the job stays succeeded once.
      assert.equal(await heartbeat(a, crashed.job.id, "worker-A", LEASE_MS), false);
      assert.equal(await completeJob(a, crashed.job.id, "worker-A"), false);
      assert.equal(await failJob(a, crashed.job.id, "worker-A", "late", 0), null);
      assert.equal(await count(a, "state = 'succeeded'"), 1);
      assert.equal(await claimWithin(d, a, "worker-C", 2500), null);
    });
  });

  test(`${name}: the lease is fenced per claim — a stalled worker cannot act on a job re-claimed by a worker with the same name`, async () => {
    await withQueue(name, make, async ({ a, b, d }) => {
      await inTx(a, () => d.enqueue(a, { tenantId: "t1", kind: "compute" }));
      // Two processes with the same worker name (e.g. pid 1 in two containers) get different lease tokens.
      const tokenA = newLeaseToken("worker"), tokenB = newLeaseToken("worker");
      assert.notEqual(tokenA, tokenB);
      const stalled = await d.claim(a, tokenA, LEASE_MS);
      assert.ok(stalled);
      await sleep(LEASE_MS + 1000);
      await reapExpired(b);
      const again = await claimWithin(d, b, tokenB, 10_000);
      assert.equal(again?.job.id, stalled.job.id);
      // The stalled owner wakes up while the new owner is still running: every action is rejected.
      assert.equal(await heartbeat(a, stalled.job.id, tokenA, LEASE_MS), false);
      assert.equal(await completeJob(a, stalled.job.id, tokenA), false);
      assert.equal(await failJob(a, stalled.job.id, tokenA, "late", 0), null);
      assert.equal(await heartbeat(b, stalled.job.id, tokenB, LEASE_MS), true);
      assert.equal(await completeJob(b, stalled.job.id, tokenB), true);
    });
  });

  test(`${name}: reaping skips an expired job whose row is locked by a running transaction and still reaps the others`, async () => {
    await withQueue(name, make, async ({ a, b, d }) => {
      await inTx(a, async () => {
        await d.enqueue(a, { tenantId: "t1", kind: "compute" });
        await d.enqueue(a, { tenantId: "t2", kind: "compute" });
      });
      const held = await d.claim(a, "w-held", 300);
      const other = await d.claim(a, "w-other", 300);
      assert.ok(held && other);
      await sleep(600); // both leases expired
      // A long compute transaction keeps the first job's row locked (as an in-transaction heartbeat does).
      await a.query("begin");
      await a.query("select 1 from job where id = $1 for update", [held.job.id]);
      try {
        await b.query("set lock_timeout = '2s'");
        const reaped = await reapExpired(b); // must not wait for the locked row
        assert.deepEqual(reaped.map((r) => r.id), [other.job.id]);
      } finally {
        await a.query("rollback");
        await b.query("reset lock_timeout");
      }
      assert.deepEqual((await reapExpired(b)).map((r) => r.id), [held.job.id]); // reaped once the lock is gone
    });
  });

  test(`${name}: attempts are bounded by the job table; after the last failure the job is failed and not delivered again`, async () => {
    await withQueue(name, make, async ({ a, d }) => {
      await inTx(a, () => d.enqueue(a, { tenantId: "t1", kind: "compute", maxAttempts: 2 }));
      const boom = async () => { throw new Error("provider returned 500"); };
      const results: string[] = [];
      const until = Date.now() + 10_000;
      while (results.length < 2 && Date.now() < until) {
        const r = await runOnce(a, d, "w1", boom, { leaseMs: LEASE_MS, retryDelayMs: 0 });
        if (r.result !== "idle") results.push(r.result); else await sleep(200);
      }
      assert.deepEqual(results, ["retry", "failed"]);
      const row = (await a.query(`select state, attempts, last_error from job`)).rows[0];
      assert.deepEqual(row, { state: "failed", attempts: 2, last_error: "provider returned 500" });
      assert.equal(await claimWithin(d, a, "w1", 2500), null);
    });
  });

  test(`${name}: heartbeat extends the lease and stores the checkpoint; a lost lease cannot heartbeat`, async () => {
    await withQueue(name, make, async ({ a, b, d }) => {
      await inTx(a, () => d.enqueue(a, { tenantId: "t1", kind: "backfill" }));
      const r = await runOnce(a, d, "w1", async (_job, ctx) => {
        for (let i = 0; i < 3; i++) {
          await sleep(LEASE_MS / 2);
          assert.equal(await ctx.heartbeat({ lastOrderId: `o-${i}` }), true);
          assert.deepEqual(await reapExpired(b), []); // lease is alive, nothing to reap
        }
      }, { leaseMs: LEASE_MS, retryDelayMs: 0 });
      assert.equal(r.result, "succeeded");
      assert.deepEqual((await a.query(`select checkpoint from job`)).rows[0].checkpoint, { lastOrderId: "o-2" });
      // After completion the worker no longer owns a lease.
      assert.equal(await heartbeat(a, r.job!.id, "w1", LEASE_MS), false);
    });
  });

  test(`${name}: two connections enqueue the same dedupe key at the same time; exactly one job and one delivery`, async () => {
    await withQueue(name, make, async ({ a, b, d }) => {
      const s = { tenantId: "t1", kind: "sync", dedupeKey: "store-1" };
      // Both transactions insert before either commits; the second waits on the unique index, then sees the first.
      await a.query("begin"); await b.query("begin");
      const ra = await d.enqueue(a, s);
      const pb = d.enqueue(b, s);
      await sleep(200);
      await a.query("commit");
      const rb = await pb;
      await b.query("commit");
      assert.equal(ra.created, true);
      assert.equal(rb.created, false);
      assert.equal(rb.id, ra.id);
      assert.equal(await count(a), 1);
      const first = await runOnce(a, d, "w1", async () => {}, { leaseMs: LEASE_MS, retryDelayMs: 0 });
      assert.equal(first.result, "succeeded");
      assert.equal(await claimWithin(d, a, "w2", 2500), null);
    });
  });
}
