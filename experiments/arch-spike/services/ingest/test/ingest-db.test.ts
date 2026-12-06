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
// Ürün sayfası: [varyant, satış fiyatı, aktif, silinmiş, para birimi?]
let productRows: Array<[string, string, boolean, boolean, string?]> = [];
let productName = "Ürün";
let productCount: number | null = null;
let productDup = false; // aynı ürün sayfada iki kez gelir (sayfa kayması benzetimi)
let txNull = new Set<string>();
const txJson = (id: string, order: string, type: string, status: string, amount: string, deleted = false, cur = "TRY") =>
  `{"id":"${id}","orderId":"${order}","type":"${type}","status":"${status}","amount":${amount},"currencyCode":"${cur}","createdAt":1,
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
    if (txNull.has(vars.id)) return { status: 200, body: `{"data":{"listOrderTransactions":null}}` };
    if (txOverride[vars.id] !== undefined) return { status: 200, body: `{"data":{"listOrderTransactions":[${txOverride[vars.id]}]}}` };
    return { status: 200, body: `{"data":{"listOrderTransactions":[{"id":"tx-${vars.id}","orderId":"${vars.id}","type":"SALE","status":"SUCCESS",
      "amount":100.10,"currencyCode":"TRY","createdAt":1,"processedAt":1,"deleted":false,"paymentGatewayCode":"g","paymentGatewayName":"G",
      "paymentMethod":"CREDIT_CARD","paymentMethodDetail":null,"lineItems":[]}]}}` };
  }
  if (query.includes("listProduct")) {
    const byVariant = new Map<string, string[]>();
    for (const [v, price, active, del, cur] of productRows) {
      const list = byVariant.get(v) ?? [];
      list.push(JSON.stringify({ active, del }) + "§" + `{"priceListId":null,"currencyCode":"${cur ?? "TRY"}","buyPrice":null,"sellPrice":${price},"discountPrice":null}`);
      byVariant.set(v, list);
    }
    const variants = [...byVariant.entries()].map(([v, ps]) => {
      const { active, del } = JSON.parse(ps[0].split("§")[0]);
      return `{"id":"${v}","sku":"S-${v}-${productName}","isActive":${active},"deleted":${del},"updatedAt":1,
        "prices":[${ps.map((x) => x.split("§")[1]).join(",")}]}`;
    }).join(",");
    return { status: 200, body: `{"data":{"listProduct":{"count":${productCount ?? 1},"hasNext":false,"data":[{"id":"P1","name":"${productName}","type":"PHYSICAL",
      "deleted":false,"createdAt":1,"updatedAt":1,"variants":[${variants}]}${productDup ? `,{"id":"P1","name":"${productName}","type":"PHYSICAL","deleted":false,"createdAt":1,"updatedAt":1,"variants":[${variants}]}` : ""}]}}}` };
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
    from payment_transaction_current where source_order_id='C' and not coalesce(deleted,false)`);
  const runC = async () => { const r = await runAsync("src/live-transactions.ts", "1003"); assert.equal(r.code, 0, r.out); };

  txOverride = { C: [txJson("c1", "C", "SALE", "SUCCESS", "100"), txJson("c2", "C", "REFUND", "PENDING", "40")].join(",") };
  await runC();
  txOverride = { C: [txJson("c1", "C", "SALE", "SUCCESS", "90"), txJson("c2", "C", "REFUND", "SUCCESS", "40"),
                     txJson("c3", "C", "REFUND", "SUCCESS", "10")].join(",") };
  await runC();
  // tx-C (100.10) önceki testten gelir ve bu listelerde artık dönmez: işaretlenir ama toplamda KALIR (D-029).
  assert.deepEqual(await sum(), { satis: "190.10", iade: "50", iptal: "0" });
  await runC(); // aynı veri: yeni sürüm yok
  txOverride = { C: [txJson("c1", "C", "SALE", "SUCCESS", "90"), txJson("c2", "C", "REFUND", "SUCCESS", "40"),
                     txJson("c3", "C", "REFUND", "SUCCESS", "10", true), txJson("c4", "C", "VOID", "SUCCESS", "5")].join(",") };
  await runC();
  assert.deepEqual(await sum(), { satis: "190.10", iade: "40", iptal: "5" });
  txOverride = { C: [txJson("c1", "C", "SALE", "SUCCESS", "90"), txJson("c2", "C", "REFUND", "SUCCESS", "40")].join(",") };
  await runC(); // c3 ve c4 kaynakta artık yok: işaretlenir ama toplamdan DÜŞÜLMEZ (görünmez olmak iade/iptal değildir)
  assert.deepEqual(await sum(), { satis: "190.10", iade: "40", iptal: "5" });
  assert.equal((await one(`select count(*)::int n from payment_transaction_current where source_order_id='C' and absent_from_source`)).n, 3);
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

import { writeOrderTransactions } from "../src/tx-store.ts";
import { saveRaw } from "../src/db.ts";

test("ham veriden yeniden kurulum A → B → A sırasında son durumu A seçer ve gözlem zamanlarını korur", async () => {
  const run = async () => { const r = await runAsync("src/live-transactions.ts", "1002"); assert.equal(r.code, 0, r.out); };
  const A = txJson("b1", "B", "SALE", "SUCCESS", "70"), Bx = txJson("b1", "B", "SALE", "SUCCESS", "75");
  txOverride = { B: A }; await run();
  txOverride = { B: Bx }; await run();
  txOverride = { B: A }; await run(); // A içeriği tekrar geldi: ham kayıt yeniden kullanılır, yeni gözlem eklenir
  txOverride = {};
  assert.equal((await one(`select amount::text v from payment_transaction_current where source_transaction_id='b1'`)).v, "70");
  // Türetilmiş veriyi sil ve yalnız ham yanıtlardan yeniden kur.
  const live = (await db.query(`select learned_at, amount::text a from payment_transaction_version where source_transaction_id='b1' order by learned_at`)).rows;
  await db.query(`delete from payment_transaction_version; delete from payment_transaction_state;`);
  const r = await runAsync("src/reprocess-transactions.ts");
  assert.equal(r.code, 0, r.out);
  assert.equal((await one(`select amount::text v from payment_transaction_current where source_transaction_id='b1'`)).v, "70");
  const re = (await db.query(`select learned_at, amount::text a, reprocessed_at is not null as rp from payment_transaction_version
                              where source_transaction_id='b1' order by learned_at`)).rows;
  assert.deepEqual(re.map((x) => x.a), ["70", "75", "70"]);
  assert.deepEqual(re.map((x) => x.learned_at.toISOString()), live.map((x) => x.learned_at.toISOString())); // orijinal gözlem anları
  assert.ok(re.every((x) => x.rp));
  const again = await runAsync("src/reprocess-transactions.ts"); // tekrar çalıştırmak geçmişi çoğaltmaz
  assert.equal(again.code, 0, again.out);
  assert.equal((await one(`select count(*)::int n from payment_transaction_version where source_transaction_id='b1'`)).n, 3);
});

test("işlem listesi null gelirse çalıştırma durur ve hiçbir işlem kaynakta yok sayılmaz", async () => {
  const before = (await one(`select count(*)::int n from payment_transaction_current where absent_from_source`)).n;
  txNull = new Set(["C"]);
  const r = await runAsync("src/live-transactions.ts", "1003");
  txNull = new Set();
  assert.notEqual(r.code, 0);
  assert.match(r.out, /işlem listesi gelmedi/);
  assert.equal((await one(`select count(*)::int n from payment_transaction_current where absent_from_source`)).n, before);
});

test("farklı para birimindeki tahsilat siparişin toplamına karışmaz, ayrıca işaretlenir", async () => {
  txOverride = { A: [txJson("a1", "A", "SALE", "SUCCESS", "80"), txJson("a2", "A", "SALE", "SUCCESS", "1500", false, "JPY")].join(",") };
  const r = await runAsync("src/live-transactions.ts", "1001");
  txOverride = {};
  assert.equal(r.code, 0, r.out);
  const rows = (await db.query(`select tahsilat_para_birimi c, para_birimi_farkli f, brut::text b, gorunmeyen_islem::int g
                                from order_payment_reconciliation where source_order_id='A' order by 1`)).rows;
  // TRY: a1 (80) + önceki testten kalan ve artık dönmeyen tx-A (100.10; toplamda kalır, ayrıca sayılır).
  assert.deepEqual(rows.map((x) => `${x.c}:${x.f}:${x.b}:${x.g}`), ["JPY:true:1500:0", "TRY:false:180.10:1"]);
});

test("içerik özeti saat diliminden, ayırıcıdan ve boş değer yazımından etkilenmez", async () => {
  const h = async (tz: string, gc: string | null, gn: string | null) => {
    await db.query(`set timezone = '${tz}'`);
    return (await one(`select tx_state_hash('SALE','SUCCESS',100.0,'TRY','2026-01-01 10:00+00',null,false,false,$1,$2,
      null,null,null,null,null,null,null,null,null,null) as h`, [gc, gn])).h;
  };
  assert.equal(await h("UTC", "g", null), await h("Europe/Istanbul", "g", null));
  assert.notEqual(await h("UTC", "a|b", "c"), await h("UTC", "a", "b|c"));
  assert.notEqual(await h("UTC", null, null), await h("UTC", "~", null));
  assert.equal((await one(`select tx_state_hash('SALE','SUCCESS',100,'TRY',null,null,false,false,null,null,null,null,null,null,null,null,null,null,null,null)
      = tx_state_hash('SALE','SUCCESS',100.00,'TRY',null,null,false,false,null,null,null,null,null,null,null,null,null,null,null,null) as e`)).e, true);
  await db.query(`set timezone = 'UTC'`);
});

test("eski gözlem geç işlenirse güncel durum geriye dönmez, geçmişe yazılır", async () => {
  const sc = ["pilot-1", "ikas", "test-store"];
  const newer = new Date("2030-01-02T00:00:00Z"), older = new Date("2030-01-01T00:00:00Z");
  const Z = (amt: string) => JSON.parse(txJson("z1", "Z", "SALE", "SUCCESS", amt).replace(/:(\d+(\.\d+)?),/g, ':"$1",'));
  await writeOrderTransactions(db, sc, "Z", { id: "0", observedAt: newer }, [Z("200")], { querySha: null, reprocessed: false });
  const w = await writeOrderTransactions(db, sc, "Z", { id: "0", observedAt: older }, [Z("150")], { querySha: null, reprocessed: false });
  assert.equal(w.late, 1);
  assert.equal((await one(`select amount::text v from payment_transaction_current where source_transaction_id='z1'`)).v, "200");
  assert.equal((await one(`select count(*)::int n from payment_transaction_version where source_transaction_id='z1'`)).n, 2);
});

test("fiyat: aynı listede iki para birimi ayrı kalır, ad değişimi güncellenir, taramada görülmeyen işaretlenir", async () => {
  const run = async () => { const r = await runAsync("src/live-products.ts"); assert.equal(r.code, 0, r.out); };
  productRows = [["W1", "100", true, false, "TRY"], ["W1", "5", true, false, "USD"], ["W2", "30", true, false]];
  productName = "Eski ad"; await run();
  assert.equal((await one(`select count(*)::int n from variant_price_current where variant_id='W1'`)).n, 2);
  productName = "Yeni ad"; await run();
  assert.equal((await one(`select product_name from variant_price_current where variant_id='W1' and price_currency='USD'`)).product_name, "Yeni ad");
  assert.equal((await one(`select count(*)::int n from variant_price_observation where variant_id='W1'`)).n, 2); // ad değişimi fiyat geçmişi üretmez
  productRows = [["W1", "100", true, false, "TRY"], ["W1", "5", true, false, "USD"]]; // W2 kaynaktan kayboldu
  await run();
  assert.ok((await one(`select absent_since from variant_price_current where variant_id='W2'`)).absent_since);
  productRows = [["W1", "100", true, false, "TRY"], ["W1", "5", true, false, "USD"], ["W2", "30", true, false]]; // geri geldi
  await run();
  assert.equal((await one(`select absent_since from variant_price_current where variant_id='W2'`)).absent_since, null);
});

test("API sayısı okunanla tutmazsa (eksik sayfa) ürünler toplu olarak kaynakta görünmüyor işaretlenmez", async () => {
  productRows = [["W1", "100", true, false, "TRY"], ["W1", "5", true, false, "USD"]]; // W2 yok ama API 2 ürün diyor
  productCount = 2;
  const r = await runAsync("src/live-products.ts");
  productCount = null;
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /işaretleme yapılmadı/);
  assert.equal((await one(`select absent_since from variant_price_current where variant_id='W2'`)).absent_since, null);
});

test("paralel işçi: önce alınıp geç yazılan eski yanıt, sonra alınmış yeni yanıtı ezmez", async () => {
  const sc = ["pilot-1", "ikas", "test-store"];
  const body = (amt: string) => `{"data":{"listOrderTransactions":[${txJson("p1", "P", "SALE", "SUCCESS", amt)}]}}`;
  const list = (amt: string) => JSON.parse(txJson("p1", "P", "SALE", "SUCCESS", amt).replace(/:(\d+(\.\d+)?),/g, ':"$1",'));
  const tA = new Date("2031-01-01T10:00:01Z"), tB = new Date("2031-01-01T10:00:03Z");
  // İşçi B: 10:00:03'te aldı, önce yazdı.
  const rawB = await saveRaw(db, { tenantId: "pilot-1", provider: "ikas", storeId: "test-store", queryName: "listOrderTransactions",
    variables: { orderId: "P" }, apiVersion: "v2", body: body("150"), observedAt: tB });
  await writeOrderTransactions(db, sc, "P", rawB, [list("150")], { querySha: null, reprocessed: false });
  // İşçi A: 10:00:01'de aldı, sonra yazdı.
  const rawA = await saveRaw(db, { tenantId: "pilot-1", provider: "ikas", storeId: "test-store", queryName: "listOrderTransactions",
    variables: { orderId: "P" }, apiVersion: "v2", body: body("100"), observedAt: tA });
  const w = await writeOrderTransactions(db, sc, "P", rawA, [list("100")], { querySha: null, reprocessed: false });
  assert.equal(w.late, 1);
  assert.equal((await one(`select amount::text v from payment_transaction_current where source_transaction_id='p1'`)).v, "150");
  assert.equal((await one(`select count(*)::int n from raw_observation o join raw_provider_response r on r.id=o.raw_response_id
                            where r.variables->>'orderId'='P'`)).n, 2);
});

test("dolu tablolar üzerinde yeniden kurulum (küçük parçalarla) geçmişi çoğaltmaz, güncel durumu değiştirmez", async () => {
  const before = await one(`select count(*)::int n, (select string_agg(source_transaction_id||':'||amount::text, ',' order by source_transaction_id)
                            from payment_transaction_current) s from payment_transaction_version`);
  process.env.REPROCESS_BATCH = "2"; // parça sınırlarını sınamak için
  const r = await runAsync("src/reprocess-transactions.ts");
  delete process.env.REPROCESS_BATCH;
  assert.equal(r.code, 0, r.out);
  const after = await one(`select count(*)::int n, (select string_agg(source_transaction_id||':'||amount::text, ',' order by source_transaction_id)
                           from payment_transaction_current) s from payment_transaction_version`);
  assert.equal(after.n, before.n, r.out);
  assert.equal(after.s, before.s);
});

test("başarılı ama tutarı bilinmeyen işlem sıfır sayılmaz: net tahsilat bilinmiyor olur", async () => {
  txOverride = { B: [txJson("b9", "B", "SALE", "SUCCESS", "null")].join(",") };
  const r = await runAsync("src/live-transactions.ts", "1002");
  txOverride = {};
  assert.equal(r.code, 0, r.out);
  const row = await one(`select net_tahsilat, brut, tutari_bilinmeyen::int u from order_payment_reconciliation
                         where source_order_id='B' and tahsilat_para_birimi='TRY'`);
  assert.equal(row.net_tahsilat, null);
  assert.equal(row.brut, null);
  assert.equal(row.u, 1);
});

test("tekrarlı sayfa (A,B,B,D gibi) satır sayısını tutturduğunda bile toplu işaretleme yapılmaz", async () => {
  productRows = [["W1", "100", true, false, "TRY"], ["W1", "5", true, false, "USD"]]; // W2 yok
  productCount = 2; productDup = true; // API 2 ürün diyor; aynı ürün iki kez geliyor: satır sayısı 2 tutar, farklı ürün 1
  const r = await runAsync("src/live-products.ts");
  productCount = null; productDup = false;
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /işaretleme yapılmadı/);
  assert.equal((await one(`select absent_since from variant_price_current where variant_id='W2'`)).absent_since, null);
});

test("yeniden kurulum iki kez çalışınca o an değişmemiş değerler için geçmişe yeni satır eklemez", async () => {
  const sc = ["pilot-1", "ikas", "test-store"];
  const L = (amt: string) => [JSON.parse(txJson("q1", "Q", "SALE", "SUCCESS", amt).replace(/:(\d+(\.\d+)?),/g, ':"$1",'))];
  const t = (s: string) => new Date(`2032-01-01T10:00:0${s}Z`);
  const seq: Array<[string, string]> = [["1", "10"], ["2", "10"], ["3", "20"]]; // A, A (değişmedi), B
  for (const [s, a] of seq) await writeOrderTransactions(db, sc, "Q", { id: "0", observedAt: t(s) }, L(a), { querySha: null, reprocessed: false });
  const n1 = (await one(`select count(*)::int n from payment_transaction_version where source_transaction_id='q1'`)).n;
  for (const [s, a] of seq) await writeOrderTransactions(db, sc, "Q", { id: "0", observedAt: t(s) }, L(a), { querySha: null, reprocessed: true });
  const n2 = (await one(`select count(*)::int n from payment_transaction_version where source_transaction_id='q1'`)).n;
  assert.equal(n1, 2);
  assert.equal(n2, 2);
  assert.equal((await one(`select amount::text v from payment_transaction_current where source_transaction_id='q1'`)).v, "20");
});

import { writePricePage } from "../src/live-products.ts";

// Tahsilat geçmişinde "t anında değer neydi?" sorusu: t'den önceki veya t'deki en son geçmiş satırı (kaynakta yoksa null).
async function txAsOf(store: string, txId: string, t: Date): Promise<string | null> {
  const row = (await db.query(`select amount::text a, absent_from_source x from payment_transaction_version
    where store_id = $1 and source_transaction_id = $2 and learned_at <= $3 order by learned_at desc, raw_response_id desc, id desc limit 1`, [store, txId, t])).rows[0];
  return !row || row.x ? null : row.a;
}
const txObj = (id: string, order: string, amt: string) => ({ id, orderId: order, type: "SALE", status: "SUCCESS", amount: amt,
  currencyCode: "TRY", deleted: false, paymentGatewayCode: "g", paymentGatewayName: "G", paymentMethod: "CREDIT_CARD" });

test("sırasız A→B→A: t1 A, t3 A (değişmedi), t2 B geç gelir → t3 için geçmiş sorgusu A verir (tahsilat ve fiyat)", async () => {
  const sc = ["pilot-1", "ikas", "aba-store"];
  const t = (h: number) => new Date(Date.UTC(2035, 0, 1, h));
  for (const [h, amt] of [[1, "100"], [3, "100"], [2, "150"]] as const) {
    const list = [txObj("aba1", "ABA", amt)];
    const raw = await saveRaw(db, { tenantId: "pilot-1", provider: "ikas", storeId: "aba-store", queryName: "listOrderTransactions",
      variables: { orderId: "ABA" }, apiVersion: "v2", body: JSON.stringify({ data: { listOrderTransactions: list } }), observedAt: t(h) });
    await writeOrderTransactions(db, sc, "ABA", raw, list, { querySha: null, reprocessed: false });
  }
  assert.equal((await one(`select amount::text a from payment_transaction_current where store_id='aba-store'`)).a, "100");
  assert.deepEqual([await txAsOf("aba-store", "aba1", t(1)), await txAsOf("aba-store", "aba1", t(2)), await txAsOf("aba-store", "aba1", t(3))],
    ["100", "150", "100"]);

  const row = (p: string) => [{ variant_id: "PV", product_id: "P", sku: "S", product_name: "Ü", price_list_id: "", currency_code: "TRY",
    buy_price: null, sell_price: p, discount_price: null, variant_active: true, variant_deleted: false, product_deleted: false }];
  for (const [h, p] of [[1, "10"], [3, "10"], [2, "15"]] as const) await writePricePage(db, sc, { id: "0", observedAt: t(h) }, row(p));
  const priceAt = async (h: number) => (await db.query(`select sell_price::text v from variant_price_observation
    where store_id='aba-store' and variant_id='PV' and first_observed_at <= $1 order by first_observed_at desc, id desc limit 1`, [t(h)])).rows[0]?.v;
  assert.deepEqual([await priceAt(1), await priceAt(2), await priceAt(3)], ["10", "15", "10"]);
  assert.equal((await one(`select sell_price::text v from variant_price_current where store_id='aba-store'`)).v, "10");
});

test("özellik testi: rastgele sırayla gelen gözlemlerde (kaybolma dahil) her an için geçmiş sorgusu o ana kadarki son gözlemi verir", async () => {
  let seed = 20261206;
  const r = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const sc = ["pilot-1", "ikas", "prop-store"];
  let checks = 0, lateSeen = 0;
  for (let trial = 0; trial < 60; trial++) {
    const order = `PO${trial}`, txId = `px${trial}`;
    const n = 3 + Math.floor(r() * 7);
    const obs = Array.from({ length: n }, (_, i) => ({
      t: new Date(Date.UTC(2036, 0, 1, 0, trial, i * 5)), v: (["10", "20", "30", null] as const)[Math.floor(r() * 4)] }));
    const order2 = obs.slice();
    for (let i = order2.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order2[i], order2[j]] = [order2[j], order2[i]]; }
    for (const o of order2) {
      const list = o.v === null ? [] : [txObj(txId, order, o.v)];
      const raw = await saveRaw(db, { tenantId: "pilot-1", provider: "ikas", storeId: "prop-store", queryName: "listOrderTransactions",
        variables: { orderId: order }, apiVersion: "v2", body: JSON.stringify({ data: { listOrderTransactions: list } }), observedAt: o.t });
      lateSeen += (await writeOrderTransactions(db, sc, order, raw, list, { querySha: null, reprocessed: false })).late;
    }
    // Doğrusu: her gözlem anında, o ana kadarki (zamana göre) son gözlemin değeri. Arada bir an da sınanır.
    for (const o of obs) {
      for (const at of [o.t, new Date(o.t.getTime() + 2000)]) {
        const expected = [...obs].filter((x) => x.t <= at).sort((a, b) => +b.t - +a.t)[0].v;
        assert.equal(await txAsOf("prop-store", txId, at), expected,
          `deneme ${trial}, an ${at.toISOString()}, gözlemler ${JSON.stringify(obs.map((x) => x.v))}, işlem sırası ${JSON.stringify(order2.map((x) => obs.indexOf(x)))}`);
        checks++;
      }
    }
    const last = [...obs].sort((a, b) => +b.t - +a.t)[0].v;
    const st = (await db.query(`select amount::text a, absent_from_source x from payment_transaction_state where store_id='prop-store' and source_transaction_id=$1`, [txId])).rows[0];
    assert.equal(!st || st.x ? null : st.a, last, `deneme ${trial}: güncel durum son gözlem değil`);
  }
  assert.ok(checks > 500 && lateSeen > 50, `yeterli durum sınanmadı (kontrol ${checks}, geç gözlem ${lateSeen})`);
});

import { compute as goldenCompute } from "../src/golden-check.ts";

test("mutabakat: yalnız başka para biriminde tahsilatı olan sipariş 'işlem yok' sayılmaz; görünüm ve altın referans aynı kuralı kullanır", async () => {
  txOverride = { C: txJson("c-usd", "C", "SALE", "SUCCESS", "12.5", false, "USD") };
  const r = await runAsync("src/live-transactions.ts", "1003");
  txOverride = {};
  assert.equal(r.code, 0, r.out);
  const rows = (await db.query(`select durum, tahsilat_para_birimi c from order_payment_reconciliation where source_order_id='C' order by 2`)).rows;
  assert.ok(rows.every((x) => x.durum !== "islem_yok"), JSON.stringify(rows));
  assert.ok(rows.some((x) => x.durum === "farkli_para_birimi" && x.c === "USD"), JSON.stringify(rows));
  // Görünüm = fonksiyonun 'infinity' kesiti (tek kural kaynağı).
  const diff = await one(`select count(*)::int n from (
      (select tenant_id, provider, store_id, source_order_id, durum, coalesce(tahsilat_para_birimi,''), coalesce(net_tahsilat::text,'null') from order_payment_reconciliation
       except select tenant_id, provider, store_id, source_order_id, durum, coalesce(tahsilat_para_birimi,''), coalesce(net_tahsilat::text,'null') from reconciliation_asof('infinity'))
      union all
      (select tenant_id, provider, store_id, source_order_id, durum, coalesce(tahsilat_para_birimi,''), coalesce(net_tahsilat::text,'null') from reconciliation_asof('infinity')
       except select tenant_id, provider, store_id, source_order_id, durum, coalesce(tahsilat_para_birimi,''), coalesce(net_tahsilat::text,'null') from order_payment_reconciliation)) d`);
  assert.equal(diff.n, 0);
  // Görünüm artık geçmiş tablosundan okunduğu için ayrıca: her işlemin güncel durumu en son geçmiş satırıyla aynı olmalı.
  const drift = await one(`select count(*)::int n from payment_transaction_state s join lateral (
      select v.content_sha256 from payment_transaction_version v
      where v.tenant_id = s.tenant_id and v.provider = s.provider and v.store_id = s.store_id and v.source_transaction_id = s.source_transaction_id
      order by v.learned_at desc, v.raw_response_id desc, v.id desc limit 1) l on true where l.content_sha256 is distinct from s.content_sha256`);
  assert.equal(drift.n, 0, "güncel durum ile en son geçmiş satırı ayrışmış");
  // Altın referans toplamları para birimine göre ayrıdır; USD tahsilatı TRY toplamına karışmaz, tutarı bilinmeyen sıfır sayılmaz.
  const g = await goldenCompute(db, "infinity");
  const orders = (await one(`select count(*)::int n from order_current`)).n;
  assert.equal(g["tahsilat.USD.brut_tahsilat"], "12.5");               // USD tahsilatı yalnız USD kırılımında
  assert.equal(g["tahsilat.USD.siparisten_farkli"], "1");
  assert.equal(Number(g["siparis.TRY.siparis"]), orders);              // her sipariş siparişin para biriminde TAM bir kez
  assert.equal(g["siparis.TRY.islem_yok"], "0");                       // C "işlem yok" sayılmadı
  assert.equal(g["tahsilat.TRY.tutari_bilinmeyen_siparis"], "1");      // önceki testteki tutarı boş işlem (sipariş B)
  assert.ok(!("siparis.USD.siparis" in g));

  // Tahsilatının TAMAMI başka para biriminde olan sipariş ve para birimi BOŞ tahsilat (bağımsız incelemenin bulguları).
  // Yeni sipariş F: tek tahsilatı USD (siparişin para birimi TRY).
  const F: Order = { id: "F", no: "1006", upd: 4000, total: "50", lines: 1 };
  pages = [[{ ...A, upd: 2000, total: "80.00" }, B], [C, F]];
  const ro = await runAsync("src/live-orders.ts"); assert.equal(ro.code, 0, ro.out);
  txOverride = { F: txJson("f-usd", "F", "SALE", "SUCCESS", "5", false, "USD"),
                 A: [txJson("a1", "A", "SALE", "SUCCESS", "80"), txJson("a-null", "A", "SALE", "SUCCESS", "999").replace('"currencyCode":"TRY"', '"currencyCode":null')].join(",") };
  for (const no of ["1006", "1001"]) { const rr = await runAsync("src/live-transactions.ts", no); assert.equal(rr.code, 0, rr.out); }
  txOverride = {};
  const g2 = await goldenCompute(db, "infinity");
  assert.equal(Number(g2["siparis.TRY.siparis"]), orders + 1, "yalnız farklı para birimli sipariş sipariş sayısından düşmemeli");
  assert.equal(g2["siparis.TRY.yalniz_farkli_para_birimli"], "1");
  assert.equal(g2["tahsilat.(yok).brut_tahsilat"], "999");             // para birimi boş tahsilat ayrı grupta
  assert.ok(!String(g2["tahsilat.TRY.brut_tahsilat"]).includes("999") && Number(g2["tahsilat.TRY.brut_tahsilat"]) < 999,
    `para birimi boş tahsilat TRY toplamına karışmamalı: ${g2["tahsilat.TRY.brut_tahsilat"]}`);
});

test("yeniden kurulum ham kaydı olmayan geçmişi silmez (güvenli değilse yamalı yol kullanılır)", async () => {
  const sc = ["pilot-1", "ikas", "safe-store"];
  const t = (h: number) => new Date(Date.UTC(2037, 0, 1, h));
  const L = (a: string) => [txObj("s1", "SAFE", a)];
  await writeOrderTransactions(db, sc, "SAFE", { id: "0", observedAt: t(1) }, L("100"), { querySha: null, reprocessed: false }); // ham kaydı yok
  for (const [h, a] of [[3, "300"], [2, "200"]] as const) {
    const raw = await saveRaw(db, { tenantId: "pilot-1", provider: "ikas", storeId: "safe-store", queryName: "listOrderTransactions",
      variables: { orderId: "SAFE" }, apiVersion: "v2", body: JSON.stringify({ data: { listOrderTransactions: L(a) } }), observedAt: t(h) });
    await writeOrderTransactions(db, sc, "SAFE", raw, L(a), { querySha: null, reprocessed: false });
  }
  assert.equal(await txAsOf("safe-store", "s1", t(1)), "100", "ham kaydı olmayan t1 satırı silinmemeli");
  assert.equal(await txAsOf("safe-store", "s1", t(2)), "200");
  assert.equal(await txAsOf("safe-store", "s1", t(3)), "300");
});
