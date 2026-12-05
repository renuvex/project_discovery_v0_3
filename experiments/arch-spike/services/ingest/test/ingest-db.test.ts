// Veri çekme betiklerinin veritabanı davranışı: sahte ikas sunucusu + AYRI test veritabanı (arch_spike_test).
// Gerçek ikas'a ve gerçek mağaza verisinin bulunduğu veritabanına dokunmaz.
// Çalıştırma (Docker'daki PostgreSQL açıkken): node --env-file=../../.env --test test/ingest-db.test.ts
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { spawn } from "node:child_process";
import pg from "pg";

const TEST_DB = "arch_spike_test";
let server: Server, port = 0;
let db: pg.Client, testUrl = "";

// --- Sahte ikas: yanıtlar testten değiştirilebilir ---
type Order = { id: string; no: string; upd: number; total: string; currency?: string | null; lines: number };
let pages: Order[][] = [];
let txFailFor = new Set<string>();
let txCalls = 0;
// Sipariş başına özel tahsilat listesi (yoksa varsayılan tek satış işlemi döner).
let txOverride: Record<string, string> = {};
// Ürün sayfası: [varyant, satış fiyatı, aktif, silinmiş]
let productRows: Array<[string, string, boolean, boolean]> = [];
const txJson = (id: string, order: string, type: string, status: string, amount: string, deleted = false) =>
  `{"id":"${id}","orderId":"${order}","type":"${type}","status":"${status}","amount":${amount},"currencyCode":"TRY","createdAt":1,
   "processedAt":1,"deleted":${deleted},"paymentGatewayCode":"g","paymentGatewayName":"G","paymentMethod":"CREDIT_CARD",
   "paymentMethodDetail":null,"lineItems":[]}`;

const orderJson = (o: Order) => `{"id":"${o.id}","orderNumber":"${o.no}","status":"CREATED","orderPaymentStatus":"PAID",
  "updatedAt":${o.upd},"createdAt":${o.upd},"orderedAt":${o.upd},
  "currencyCode":${o.currency === null ? "null" : `"${o.currency ?? "TRY"}"`},
  "totalPrice":${o.total},"totalFinalPrice":${o.total},"netTotalFinalPrice":${o.total},
  "orderLineItems":[${Array.from({ length: o.lines }, (_, i) => `{"id":"${o.id}-l${i}","status":"CREATED","quantity":1,"unitPrice":${o.total},
    "finalPrice":${o.total},"discountPrice":null,"taxValue":0,"currencyCode":"TRY","variant":{"id":"v${i}","productId":"p${i}","sku":"S${i}","name":"Ürün ${i}"}}`).join(",")}]}`;

function respond(query: string, vars: any): { status: number; body: string } {
  if (query.includes("getMerchant")) return { status: 200, body: `{"data":{"getMerchant":{"id":"test-store"}}}` };
  if (query.includes("listOrderTransactions")) {
    txCalls++;
    if (txFailFor.has(vars.id)) return { status: 403, body: "" };
    if (txOverride[vars.id] !== undefined) return { status: 200, body: `{"data":{"listOrderTransactions":[${txOverride[vars.id]}]}}` };
    return { status: 200, body: `{"data":{"listOrderTransactions":[{"id":"tx-${vars.id}","orderId":"${vars.id}","type":"SALE","status":"SUCCESS",
      "amount":100.10,"currencyCode":"TRY","createdAt":1,"processedAt":1,"deleted":false,"paymentGatewayCode":"g","paymentGatewayName":"G",
      "paymentMethod":"CREDIT_CARD","paymentMethodDetail":null,"lineItems":[]}]}}` };
  }
  if (query.includes("listProduct")) {
    const variants = productRows.map(([v, price, active, del]) =>
      `{"id":"${v}","sku":"S-${v}","isActive":${active},"deleted":${del},"updatedAt":1,
        "prices":[{"priceListId":null,"currencyCode":"TRY","buyPrice":null,"sellPrice":${price},"discountPrice":null}]}`).join(",");
    return { status: 200, body: `{"data":{"listProduct":{"count":1,"hasNext":false,"data":[{"id":"P1","name":"Ürün","type":"PHYSICAL",
      "deleted":false,"createdAt":1,"updatedAt":1,"variants":[${variants}]}]}}}` };
  }
  if (query.includes("listOrder")) {
    const i = vars.page - 1;
    const data = (pages[i] ?? []).map(orderJson).join(",");
    const count = pages.flat().length;
    return { status: 200, body: `{"data":{"listOrder":{"count":${count},"hasNext":${i + 1 < pages.length},"page":${vars.page},"limit":50,"data":[${data}]}}}` };
  }
  return { status: 400, body: "" };
}

const one = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows[0];

before(async () => {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL yok: --env-file=../../.env ile çalıştırın");
  const main = new URL(process.env.DATABASE_URL);
  if (main.pathname.slice(1) === TEST_DB) throw new Error("Ana veritabanı test veritabanıyla aynı adda olamaz");
  // Test veritabanı her çalıştırmada silinip kurulur: yalnız bu makinedeki sunucuda izin verilir.
  if (!["localhost", "127.0.0.1", "[::1]", "::1"].includes(main.hostname)) {
    throw new Error(`Test veritabanı yalnız yerel sunucuda kurulabilir (bulunan: ${main.hostname})`);
  }
  const admin = new pg.Client({ connectionString: main.toString() });
  await admin.connect();
  await admin.query(`drop database if exists ${TEST_DB}`);
  await admin.query(`create database ${TEST_DB}`);
  await admin.end();
  main.pathname = `/${TEST_DB}`;
  testUrl = main.toString();
  db = new pg.Client({ connectionString: testUrl });
  await db.connect();

  server = createServer((req, res) => {
    let b = "";
    req.on("data", (c) => (b += c));
    req.on("end", () => {
      if (req.url === "/token") { res.writeHead(200); res.end(`{"access_token":"t","expires_in":3600}`); return; }
      const { query, variables } = JSON.parse(b);
      const r = respond(query, variables);
      res.writeHead(r.status, { "content-type": "application/json" });
      res.end(r.body);
    });
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
  port = (server.address() as { port: number }).port;
});
after(async () => { await db?.end(); server?.close(); });

// Betik ayrı süreçte çalışır; sahte sunucu bu süreçte kaldığı için çocuk asenkron beklenir.
function runAsync(script: string, ...args: string[]): Promise<{ code: number | null; out: string }> {
  return new Promise((resolve) => {
    const c = spawn(process.execPath, [script, ...args], {
      cwd: new URL("..", import.meta.url),
      env: {
        ...process.env,
        DATABASE_URL: testUrl,
        IKAS_TOKEN_URL: `http://127.0.0.1:${port}/token`, IKAS_GRAPHQL_URL: `http://127.0.0.1:${port}/graphql`,
        IKAS_CLIENT_ID: "fake", IKAS_CLIENT_SECRET: "fake", IKAS_MIN_INTERVAL_MS: "1", IKAS_BACKOFF_BASE_MS: "5",
      },
    });
    let out = "";
    c.stdout.on("data", (d) => (out += d));
    c.stderr.on("data", (d) => (out += d));
    c.on("close", (code) => resolve({ code, out }));
  });
}

const A: Order = { id: "A", no: "1001", upd: 1000, total: "100.10", lines: 2 };
const B: Order = { id: "B", no: "1002", upd: 1000, total: "1495.1999999999998", lines: 1 };
const C: Order = { id: "C", no: "1003", upd: 1000, total: "0.30", lines: 1 };

test("ilk aktarım: sipariş, kalem ve ham yanıt yazılır; tutar kayıpsız", async () => {
  pages = [[A, B], [C]];
  const r = await runAsync("src/live-orders.ts");
  assert.equal(r.code, 0, r.out);
  assert.equal((await one(`select count(*)::int n from order_current`)).n, 3);
  assert.equal((await one(`select count(*)::int n from order_line_current`)).n, 4);
  assert.equal((await one(`select count(*)::int n from raw_provider_response where query_name='listOrder'`)).n, 2);
  assert.equal((await one(`select total_final_price::text v from order_current where source_order_id='B'`)).v, "1495.1999999999998");
});

test("aynı veri tekrar aktarılınca: yeni sürüm, kalem veya ham kopya oluşmaz", async () => {
  const r = await runAsync("src/live-orders.ts");
  assert.equal(r.code, 0, r.out);
  assert.equal((await one(`select count(*)::int n from order_version`)).n, 3);
  assert.equal((await one(`select count(*)::int n from order_line_version`)).n, 4);
  assert.equal((await one(`select count(*)::int n from raw_provider_response where query_name='listOrder'`)).n, 2);
  assert.equal((await one(`select count(*)::int n from raw_provider_response where last_seen_at is not null`)).n, 2);
});

test("aynı updatedAt ile farklı içerik sessizce kaybolmaz: çakışma kaydına düşer, mevcut sürüm değişmez", async () => {
  pages = [[{ ...A, total: "999.99" }, B], [C]];
  const r = await runAsync("src/live-orders.ts");
  assert.equal(r.code, 0, r.out);
  assert.equal((await one(`select count(*)::int n from order_version_conflict where source_order_id='A'`)).n, 1);
  assert.equal((await one(`select total_final_price::text v from order_current where source_order_id='A'`)).v, "100.10");
  assert.equal((await one(`select count(*)::int n from order_line_version where source_order_id='A'`)).n, 2);
});

test("yeni sürüm gelince güncel görünüm yeni tutarı verir; tarihçe toplamı çift sayar", async () => {
  pages = [[{ ...A, upd: 2000, total: "80.00" }, B], [C]];
  const r = await runAsync("src/live-orders.ts");
  assert.equal(r.code, 0, r.out);
  assert.equal((await one(`select count(*)::int n from order_version where source_order_id='A'`)).n, 2);
  assert.equal((await one(`select sum(net_total_final_price)::text v from order_current`)).v, "1575.4999999999998");
  assert.equal((await one(`select sum(net_total_final_price)::text v from order_version`)).v, "1675.5999999999998");
  assert.equal((await one(`select count(*)::int n from order_line_current where source_order_id='A'`)).n, 2);
});

test("sayfa yazımı yarıda hata verirse o sayfadan hiçbir şey kalmaz (atomik)", async () => {
  const D: Order = { id: "D", no: "1004", upd: 3000, total: "5.00", lines: 1 };
  const E: Order = { id: "E", no: "1005", upd: 3000, total: "6.00", lines: 1, currency: null }; // not null ihlali
  pages = [[{ ...A, upd: 2000, total: "80.00" }, B], [D, E]];
  const rawBefore = (await one(`select count(*)::int n from raw_provider_response`)).n;
  const r = await runAsync("src/live-orders.ts");
  assert.notEqual(r.code, 0, "hata beklenirdi");
  assert.equal((await one(`select count(*)::int n from order_version where source_order_id in ('D','E')`)).n, 0);
  assert.equal((await one(`select count(*)::int n from order_line_version where source_order_id in ('D','E')`)).n, 0);
  // 2. sayfanın ham yanıtı da geri alındı (1. sayfa toplam sayı alanı değiştiği için gerçekten yeni bir yanıttır ve kalır).
  assert.equal((await one(`select count(*)::int n from raw_provider_response where body like '%"id":"D"%'`)).n, 0);
  assert.equal((await one(`select count(*)::int n from raw_provider_response`)).n, rawBefore + 1);
});

test("tahsilat --all kesilirse checkpoint'ten devam eder; tamamlananlar tekrar istenmez", async () => {
  pages = [[{ ...A, upd: 2000, total: "80.00" }, B], [C]];
  txFailFor = new Set(["B"]); // A geçer, B kalıcı hata (403) → betik durur
  txCalls = 0;
  let r = await runAsync("src/live-transactions.ts", "--all");
  assert.notEqual(r.code, 0);
  assert.equal((await one(`select status, last_key from ingest_checkpoint`)).last_key, "A");
  assert.equal((await one(`select count(*)::int n from payment_transaction_version`)).n, 1);

  txFailFor = new Set();
  txCalls = 0;
  r = await runAsync("src/live-transactions.ts", "--all");
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /checkpoint'ten devam/);
  assert.equal(txCalls, 2, "yalnız B ve C istenmeliydi");
  assert.equal((await one(`select status from ingest_checkpoint`)).status, "done");
  assert.equal((await one(`select count(*)::int n from payment_transaction_version`)).n, 3);
  assert.equal((await one(`select sum(amount)::text v from payment_transaction_version`)).v, "300.30");
});

test("fiyat A → B → A ve aktiflik değişimi: her değişim geçmişte kalır, güncel durum doğru", async () => {
  const steps: Array<Array<[string, string, boolean, boolean]>> = [
    [["V1", "100", true, false], ["V2", "50", true, false]],
    [["V1", "120", true, false], ["V2", "50.0", true, false]], // V2 aynı değer, farklı yazım: değişim sayılmaz
    [["V1", "100", true, false], ["V2", "50", true, false]],
    [["V1", "100", false, true], ["V2", "50", true, false]],
    [["V1", "100", false, true], ["V2", "50", true, false]], // hiç değişim yok
  ];
  for (const st of steps) {
    productRows = st;
    const r = await runAsync("src/live-products.ts");
    assert.equal(r.code, 0, r.out);
  }
  const hist = (await db.query(`select sell_price::text p, variant_active a, variant_deleted d from variant_price_observation
                                where variant_id='V1' order by first_observed_at, id`)).rows;
  assert.deepEqual(hist.map((h) => `${h.p}/${h.a}/${h.d}`), ["100/true/false", "120/true/false", "100/true/false", "100/false/true"]);
  assert.equal((await one(`select count(*)::int n from variant_price_observation where variant_id='V2'`)).n, 1);
  const cur = await one(`select sell_price::text p, variant_active a from variant_price_current where variant_id='V1'`);
  assert.deepEqual([cur.p, cur.a], ["100", false]);
});

test("tahsilat sürümleri: düzeltme, bekleyen→başarılı iade, iptal ve kaynaktan kaybolma çift sayılmaz", async () => {
  const sum = async () => one(`select
      coalesce(sum(amount) filter (where type='SALE' and status='SUCCESS'),0)::text as satis,
      coalesce(sum(amount) filter (where type='REFUND' and status='SUCCESS'),0)::text as iade,
      coalesce(sum(amount) filter (where type='VOID' and status='SUCCESS'),0)::text as iptal
    from payment_transaction_current where source_order_id='C' and not coalesce(deleted,false) and not absent_from_source`);
  const runC = async () => { const r = await runAsync("src/live-transactions.ts", "1003"); assert.equal(r.code, 0, r.out); };

  txOverride = { C: [txJson("c1", "C", "SALE", "SUCCESS", "100"), txJson("c2", "C", "REFUND", "PENDING", "40")].join(",") };
  await runC();
  txOverride = { C: [txJson("c1", "C", "SALE", "SUCCESS", "90"), txJson("c2", "C", "REFUND", "SUCCESS", "40"),
                     txJson("c3", "C", "REFUND", "SUCCESS", "10")].join(",") };
  await runC();
  assert.deepEqual(await sum(), { satis: "90", iade: "50", iptal: "0" });
  await runC(); // aynı veri: yeni sürüm yok
  txOverride = { C: [txJson("c1", "C", "SALE", "SUCCESS", "90"), txJson("c2", "C", "REFUND", "SUCCESS", "40"),
                     txJson("c3", "C", "REFUND", "SUCCESS", "10", true), txJson("c4", "C", "VOID", "SUCCESS", "5")].join(",") };
  await runC();
  assert.deepEqual(await sum(), { satis: "90", iade: "40", iptal: "5" });
  txOverride = { C: [txJson("c1", "C", "SALE", "SUCCESS", "90"), txJson("c2", "C", "REFUND", "SUCCESS", "40")].join(",") };
  await runC(); // c3 ve c4 kaynakta artık yok
  assert.deepEqual(await sum(), { satis: "90", iade: "40", iptal: "0" });
  const versions = (await db.query(`select source_transaction_id t, count(*)::int n from payment_transaction_version
                                    where source_order_id='C' group by 1 order by 1`)).rows;
  // tx-C önceki testten gelir; bu listede artık dönmediği için "kaynakta yok" sürümü almıştır (2 sürüm).
  assert.deepEqual(versions.map((v) => `${v.t}:${v.n}`), ["c1:2", "c2:2", "c3:3", "c4:2", "tx-C:2"]);
  assert.equal((await one(`select absent_from_source a from payment_transaction_current where source_transaction_id='tx-C'`)).a, true);
  txOverride = {};
});

test("aynı mağaza ve akışta ikinci tam tahsilat çalıştırması kilitle engellenir", async () => {
  const lockDb = new pg.Client({ connectionString: testUrl });
  await lockDb.connect();
  await lockDb.query(`select pg_advisory_lock(hashtextextended('pilot-1|ikas|test-store|order_transactions_all', 0))`);
  const r = await runAsync("src/live-transactions.ts", "--all", "--restart");
  await lockDb.end();
  assert.notEqual(r.code, 0);
  assert.match(r.out, /başka bir çalıştırma sürüyor/);
});

test("sorguya alan eklenince (sorgu özeti değişince) sahte çakışma oluşmaz", async () => {
  await db.query(`update order_version set query_sha256 = 'eski-sorgu', content_sha256 = 'eski-icerik'`);
  pages = [[{ ...A, upd: 2000, total: "80.00" }, B], [C]];
  const before = (await one(`select count(*)::int n from order_version_conflict`)).n;
  const r = await runAsync("src/live-orders.ts");
  assert.equal(r.code, 0, r.out);
  assert.equal((await one(`select count(*)::int n from order_version_conflict`)).n, before);
  assert.equal((await one(`select count(*)::int n from order_version where query_sha256 = 'eski-sorgu'`)).n, 1); // A'nın eski sürümü bu sayfada yok
});
