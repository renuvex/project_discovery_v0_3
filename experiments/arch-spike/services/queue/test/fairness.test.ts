// Tenant fairness of the thin delivery layer (sql/claim-fair.sql). pgmq and pg-boss deliver in queue order (FIFO); their
// behaviour is measured in src/measure.ts, not asserted here.
import { test } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";
import { inTx, migrate, recreateDatabase } from "../src/db.ts";
import { runOnce } from "../src/worker.ts";
import { thinDelivery } from "../src/delivery/thin.ts";

async function freshThin() {
  const url = await recreateDatabase("queue_test_fair");
  const db = new pg.Client({ connectionString: url });
  await db.connect();
  await migrate(db);
  return { db, d: thinDelivery(), url };
}

test("thin: round robin across tenants — a tenant that enqueued first does not get served again before every other tenant", async () => {
  const { db, d } = await freshThin();
  try {
    await inTx(db, async () => {
      for (let i = 0; i < 30; i++) await d.enqueue(db, { tenantId: "a-big", kind: "sync" });
      for (const t of ["b", "c", "d", "e", "f"]) for (let i = 0; i < 3; i++) await d.enqueue(db, { tenantId: t, kind: "sync" });
    });
    const order: string[] = [];
    for (let i = 0; i < 18; i++) {
      const r = await runOnce(db, d, "w1", async () => {}, { leaseMs: 30_000, retryDelayMs: 0 });
      order.push(r.job!.tenant_id);
    }
    // Three full rounds: each round serves all six tenants once.
    for (let round = 0; round < 3; round++) {
      assert.deepEqual([...order.slice(round * 6, round * 6 + 6)].sort(), ["a-big", "b", "c", "d", "e", "f"], `round ${round}: ${order}`);
    }
    // After the small tenants are empty, the large tenant gets every slot (work conserving).
    const r = await runOnce(db, d, "w1", async () => {}, { leaseMs: 30_000, retryDelayMs: 0 });
    assert.equal(r.job!.tenant_id, "a-big");
  } finally {
    await db.end();
  }
});

test("thin: concurrent claimers are not left idle — 8 workers claiming at once all get a job, spread across tenants", async () => {
  const { db, d, url } = await freshThin();
  const workers = await Promise.all(Array.from({ length: 8 }, async () => {
    const c = new pg.Client({ connectionString: url }); await c.connect(); return c;
  }));
  try {
    // One tenant alone with work: all 8 claimers start a job (work conserving).
    await inTx(db, async () => { for (let i = 0; i < 20; i++) await d.enqueue(db, { tenantId: "solo", kind: "sync" }); });
    const solo = await Promise.all(workers.map((c, i) => d.claim(c, `w${i}`, 30_000)));
    assert.equal(solo.filter(Boolean).length, 8);
    await db.query(`delete from job`);
    // Four tenants with work: all 8 claimers start a job, two per tenant.
    await inTx(db, async () => {
      for (const t of ["p", "q", "r", "s"]) for (let i = 0; i < 10; i++) await d.enqueue(db, { tenantId: t, kind: "sync" });
    });
    const spread = await Promise.all(workers.map((c, i) => d.claim(c, `w${i}`, 30_000)));
    assert.equal(spread.filter(Boolean).length, 8);
    const perTenant = spread.reduce((m: Record<string, number>, c) => ({ ...m, [c!.job.tenant_id]: (m[c!.job.tenant_id] ?? 0) + 1 }), {});
    assert.deepEqual(perTenant, { p: 2, q: 2, r: 2, s: 2 });
  } finally {
    await Promise.all(workers.map((c) => c.end()));
    await db.end();
  }
});

test("thin: retried jobs count as service — a tenant with retries does not starve a tenant served recently", async () => {
  const { db, d } = await freshThin();
  try {
    await inTx(db, async () => {
      for (let i = 0; i < 5; i++) await d.enqueue(db, { tenantId: "a", kind: "sync" });
      for (let i = 0; i < 5; i++) await d.enqueue(db, { tenantId: "b", kind: "sync" });
    });
    // a: all five jobs ran an hour ago and were requeued for retry; b: served a minute ago by another job.
    await db.query(`update job set attempts = 1, started_at = now() - interval '1 hour', claimed_at = now() - interval '1 hour'
                    where tenant_id = 'a'`);
    await db.query(`insert into job (tenant_id, kind, state, attempts, started_at, claimed_at, finished_at)
                    values ('b', 'sync', 'succeeded', 1, now() - interval '1 minute', now() - interval '1 minute', now())`);
    const order: string[] = [];
    for (let i = 0; i < 6; i++) {
      const r = await runOnce(db, d, "w1", async () => {}, { leaseMs: 30_000, retryDelayMs: 0 });
      order.push(r.job!.tenant_id);
    }
    assert.deepEqual(order, ["a", "b", "a", "b", "a", "b"]);
  } finally {
    await db.end();
  }
});

test("thin: a tenant with a running job yields to tenants with none, but still runs when it is the only one with work", async () => {
  const { db, d } = await freshThin();
  try {
    await inTx(db, async () => {
      for (let i = 0; i < 3; i++) await d.enqueue(db, { tenantId: "a", kind: "sync" });
      await d.enqueue(db, { tenantId: "b", kind: "sync" });
    });
    const first = await d.claim(db, "w1", 30_000);   // a's first job (oldest), now running
    assert.equal(first!.job.tenant_id, "a");
    const second = await d.claim(db, "w2", 30_000);  // b has nothing running: b goes before a's second job
    assert.equal(second!.job.tenant_id, "b");
    const third = await d.claim(db, "w3", 30_000);   // only a has queued work left: a runs in parallel
    assert.equal(third!.job.tenant_id, "a");
  } finally {
    await db.end();
  }
});
