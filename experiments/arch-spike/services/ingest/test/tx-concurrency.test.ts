// IP-2 criterion (f) and T16 (2): observation ordering under real concurrency.
// Rule: observations of a record are ordered by (observation time, raw response id). Equal observation times are broken by
// the raw response id, in the live write path and in the rebuild from raw alike, so both always give the same answer.
// Uses its own scratch database (arch_spike_test_conc) on the local server; never the database with real store data.
// Run: node --env-file=../../.env --test test/tx-concurrency.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";
import { ensureRawSchema, inTx, saveRaw } from "../src/db.ts";
import { ensureTxSchema, rebuildOrderFromRaw, writeOrderTransactions } from "../src/tx-store.ts";

const TEST_DB = "arch_spike_test_conc";
let a: pg.Client, b: pg.Client;

before(async () => {
  const main = new URL(process.env.DATABASE_URL ?? "");
  if (!["localhost", "127.0.0.1"].includes(main.hostname)) throw new Error("scratch database only on a local server");
  const admin = new pg.Client({ connectionString: main.toString() });
  await admin.connect();
  await admin.query(`drop database if exists ${TEST_DB} with (force)`);
  await admin.query(`create database ${TEST_DB}`);
  await admin.end();
  main.pathname = `/${TEST_DB}`;
  a = new pg.Client({ connectionString: main.toString() });
  b = new pg.Client({ connectionString: main.toString() });
  await a.connect(); await b.connect();
  await ensureRawSchema(a);
  // reconciliation_asof needs order_version; the minimal table is enough for these tests.
  await a.query(`create table order_version (tenant_id text, provider text, store_id text, source_order_id text,
    source_updated_at timestamptz, learned_at timestamptz, currency_code text, total_final_price numeric, net_total_final_price numeric)`);
  await ensureTxSchema(a);
});
after(async () => { await a?.end(); await b?.end(); });

const tx = (id: string, order: string, amt: string) => ({ id, orderId: order, type: "SALE", status: "SUCCESS", amount: amt,
  currencyCode: "TRY", deleted: false, paymentGatewayCode: "g", paymentGatewayName: "G", paymentMethod: "CREDIT_CARD" });

async function observe(db: pg.Client, store: string, order: string, t: Date, list: unknown[]) {
  return inTx(db, async () => {
    const raw = await saveRaw(db, { tenantId: "pilot-1", provider: "ikas", storeId: store, queryName: "listOrderTransactions",
      variables: { orderId: order }, apiVersion: "v2", body: JSON.stringify({ data: { listOrderTransactions: list } }), observedAt: t });
    await writeOrderTransactions(db, ["pilot-1", "ikas", store], order, raw, list as any[], { querySha: null, reprocessed: false });
    return raw.id;
  });
}

/** Value of a transaction as known at time t under the ordering rule (null: not visible in the source). */
async function asOf(store: string, txId: string, t: Date): Promise<string | null> {
  const row = (await a.query(`select amount::text v, absent_from_source x from payment_transaction_version
    where store_id = $1 and source_transaction_id = $2 and learned_at <= $3
    order by learned_at desc, raw_response_id desc, id desc limit 1`, [store, txId, t])).rows[0];
  return !row || row.x ? null : row.v;
}
async function current(store: string, txId: string): Promise<string | null> {
  const row = (await a.query(`select amount::text v, absent_from_source x from payment_transaction_state
    where store_id = $1 and source_transaction_id = $2`, [store, txId])).rows[0];
  return !row || row.x ? null : row.v;
}

test("equal observation times: the higher raw response id wins, in live writes (either order) and in rebuild", async () => {
  const t = new Date("2037-01-01T00:00:00Z");
  for (const [store, writeOrder] of [["tie-1", ["first", "second"]], ["tie-2", ["second", "first"]]] as const) {
    // Raw rows are created in a fixed order (first gets the lower id), then the observations are written in writeOrder.
    const ids: Record<string, string> = {};
    for (const [name, amt] of [["first", "100"], ["second", "150"]] as const) {
      ids[name] = (await saveRaw(a, { tenantId: "pilot-1", provider: "ikas", storeId: store, queryName: "listOrderTransactions",
        variables: { orderId: "T" }, apiVersion: "v2", body: JSON.stringify({ data: { listOrderTransactions: [tx("tie", "T", amt)] } }),
        observedAt: t })).id;
    }
    for (const name of writeOrder) {
      const amt = name === "first" ? "100" : "150";
      await writeOrderTransactions(a, ["pilot-1", "ikas", store], "T", { id: ids[name], observedAt: t }, [tx("tie", "T", amt)],
        { querySha: null, reprocessed: false });
    }
    assert.equal(await current(store, "tie"), "150", `${store}: current`);
    assert.equal(await asOf(store, "tie", t), "150", `${store}: as of t`);
    await rebuildOrderFromRaw(a, ["pilot-1", "ikas", store], "T");
    assert.equal(await current(store, "tie"), "150", `${store}: current after rebuild`);
    assert.equal(await asOf(store, "tie", t), "150", `${store}: as of t after rebuild`);
  }
});

test("three observations at the same time (A, B, A) on a two-transaction order: history as of t equals the current state", async () => {
  const store = "tie-3", t = new Date("2037-02-01T00:00:00Z");
  // reconciliation_asof starts from the order (one TRY order of 13.00).
  await a.query(`insert into order_version values ('pilot-1', 'ikas', $1, 'M', $2, $2, 'TRY', 13, 13)`, [store, t]);
  // The second transaction differs in every observation, so no raw body is reused and raw ids are 3 distinct values.
  for (const [v1, v2] of [["10", "1"], ["20", "2"], ["10", "3"]] as const) {
    await observe(a, store, "M", t, [tx("m1", "M", v1), tx("m2", "M", v2)]);
  }
  assert.equal(await current(store, "m1"), "10");
  assert.equal(await asOf(store, "m1", t), "10");
  assert.equal(await current(store, "m2"), "3");
  assert.equal(await asOf(store, "m2", t), "3");
  const recon = (await a.query(`select brut::text b from reconciliation_asof('infinity') where store_id = $1`, [store])).rows[0];
  assert.equal(recon.b, "13");
  await rebuildOrderFromRaw(a, ["pilot-1", "ikas", store], "M");
  assert.equal(await asOf(store, "m1", t), "10");
  assert.equal((await a.query(`select brut::text b from reconciliation_asof('infinity') where store_id = $1`, [store])).rows[0].b, "13");
});

test("two connections write observations of the same orders concurrently: current state and history follow the ordering rule", async () => {
  let seed = 20261207;
  const r = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));
  let checks = 0;
  for (let trial = 0; trial < 25; trial++) {
    const order = `C${trial}`, txId = `c${trial}`, store = "conc-store";
    // 4–8 observations; about a third share a timestamp with another one (ties).
    const n = 4 + Math.floor(r() * 5);
    const obs = Array.from({ length: n }, (_, i) => ({
      t: new Date(Date.UTC(2038, 0, 1, 0, trial, Math.floor(i * 0.7) * 5)),
      v: (["10", "20", "30", null] as const)[Math.floor(r() * 4)], rawId: "" }));
    const shuffled = obs.slice();
    for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
    const forA = shuffled.filter((_, i) => i % 2 === 0), forB = shuffled.filter((_, i) => i % 2 === 1);
    const run = async (db: pg.Client, list: typeof obs) => {
      for (const o of list) {
        await sleep(Math.floor(r() * 5));
        o.rawId = await observe(db, store, order, o.t, o.v === null ? [] : [tx(txId, order, o.v)]);
      }
    };
    await Promise.all([run(a, forA), run(b, forB)]);
    const key = (o: (typeof obs)[number]) => [o.t.getTime(), BigInt(o.rawId)] as const;
    const later = (x: (typeof obs)[number], y: (typeof obs)[number]) => {
      const [tx1, id1] = key(x), [ty1, idy] = key(y);
      return tx1 !== ty1 ? tx1 > ty1 : id1 > idy;
    };
    const lastUpTo = (at: Date) => obs.filter((o) => o.t <= at).reduce((m, o) => (later(o, m) ? o : m));
    for (const o of obs) {
      assert.equal(await asOf(store, txId, o.t), lastUpTo(o.t).v,
        `trial ${trial}, at ${o.t.toISOString()}, values ${JSON.stringify(obs.map((x) => x.v))}`);
      checks++;
    }
    const last = obs.reduce((m, o) => (later(o, m) ? o : m));
    assert.equal(await current(store, txId), last.v, `trial ${trial}: current is not the last observation`);
  }
  assert.ok(checks >= 100, `too few checks (${checks})`);
});
