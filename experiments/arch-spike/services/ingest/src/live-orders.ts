// Adım 2: siparişleri salt okunur çek, ham yanıtı sakla, sürümlü normalize kayıt yaz, kişisel veri içermeyen özet ver.
// Kişisel alanlar (müşteri, adresler, IP, tarayıcı, not) sorguya HİÇ eklenmez.
// Her sayfa tek işlemde yazılır (ham yanıt + siparişler + kalemler). Kaldığı yerden devam için sayfa numarası
// checkpoint olarak KULLANILMAZ (updatedAt sıralamasında sayfa sınırları kayar); yeniden çalıştırma idempotenttir.
import pg from "pg";
import { LosslessNumber, stringify as losslessStringify } from "lossless-json";
import { gql } from "./ikas.ts";
import { ensureRawSchema, inTx, saveRaw, sha256 } from "./db.ts";

const TENANT_ID = "pilot-1";
const PROVIDER = "ikas";
const API_VERSION = "v2";
const PAGE_LIMIT = 50;

const ORDER_QUERY = `query($page:Int!, $limit:Int!) {
  listOrder(pagination:{page:$page, limit:$limit}, sort:"updatedAt") {
    count hasNext page limit
    data {
      id orderNumber status orderPaymentStatus orderPackageStatus createdBy sourceId
      orderedAt updatedAt createdAt cancelledAt deleted archived timezone
      currencyCode currencySymbol totalPrice totalFinalPrice netTotalFinalPrice itemCount couponCode
      salesChannelId salesChannel { id name type }
      currencyRates { code originalRate rate }
      paymentMethods { type paymentGatewayName paymentGatewayCode price isAlternativeGateway }
      orderLineItems { id status quantity price unitPrice finalPrice finalUnitPrice discountPrice taxValue currencyCode deleted originalOrderLineItemId variant { id productId sku name } }
      orderAdjustments { name type amount amountType campaignId campaignType couponId order }
      shippingLines { title price finalPrice taxValue isRefunded paymentMethod cargoCompanyId }
      taxLines { price rate }
    }
  }
}`;

const dec = (v: unknown): string | null => (v instanceof LosslessNumber ? v.value : v == null ? null : String(v));
const ts = (v: unknown): Date | null => {
  if (v == null) return null;
  const s = v instanceof LosslessNumber ? v.value : String(v);
  return /^\d+$/.test(s) ? new Date(Number(BigInt(s))) : new Date(s);
};

async function ensureSchema(db: pg.Client) {
  await ensureRawSchema(db);
  await db.query(`
    create table if not exists order_version (
      tenant_id text not null, provider text not null, store_id text not null,
      source_order_id text not null, source_updated_at timestamptz not null,
      learned_at timestamptz not null default now(),
      order_number text, status text, payment_status text, currency_code text not null,
      total_price numeric not null, total_final_price numeric not null, net_total_final_price numeric,
      ordered_at timestamptz, raw_response_id bigint not null references raw_provider_response(id),
      primary key (tenant_id, provider, store_id, source_order_id, source_updated_at)
    );
    create table if not exists order_line_version (
      tenant_id text not null, provider text not null, store_id text not null,
      source_order_id text not null, source_updated_at timestamptz not null, source_line_id text not null,
      status text, quantity numeric not null, unit_price numeric, final_price numeric, discount_price numeric,
      tax_value numeric, currency_code text, variant_id text, product_id text, sku text, product_name text,
      primary key (tenant_id, provider, store_id, source_order_id, source_updated_at, source_line_id)
    );
    -- Aynı siparişin aynı updatedAt ile farklı içerikte gelmesini görebilmek için içerik hash'i.
    alter table order_version add column if not exists content_sha256 text;
    create table if not exists order_version_conflict (
      tenant_id text not null, provider text not null, store_id text not null,
      source_order_id text not null, source_updated_at timestamptz not null,
      existing_sha256 text not null, incoming_sha256 text not null,
      raw_response_id bigint not null references raw_provider_response(id),
      seen_at timestamptz not null default now(),
      unique (tenant_id, provider, store_id, source_order_id, source_updated_at, incoming_sha256)
    );
    -- Güncel durum: her siparişin en son kaynak sürümü. Ciro, durum ve sayım sorguları buradan okur;
    -- order_version tarihçedir, doğrudan toplanmaz (aynı sipariş birden çok sürümle çift sayılır).
    create or replace view order_current as
      select distinct on (tenant_id, provider, store_id, source_order_id) *
      from order_version
      order by tenant_id, provider, store_id, source_order_id, source_updated_at desc;
    create or replace view order_line_current as
      select l.* from order_line_version l
      join order_current o using (tenant_id, provider, store_id, source_order_id, source_updated_at);`);
}

async function main() {
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  await ensureSchema(db);

  const merchant = await gql(`{ getMerchant { id } }`);
  const storeId: string = merchant.data?.getMerchant?.id;
  if (!storeId) throw new Error("Mağaza kimliği okunamadı");

  let page = 1, apiCount: string | null = null, seen = 0, insertedOrders = 0, insertedLines = 0, pages = 0;
  let rawReused = 0, hashBackfilled = 0, conflicts = 0;
  const started = Date.now();
  for (;;) {
    const r = await gql(ORDER_QUERY, { page, limit: PAGE_LIMIT });
    if (r.errors) throw new Error(`listOrder hatası: ${r.errors.map((e) => e.message).join("; ")}`);
    pages++;
    const res = r.data.listOrder;
    apiCount = dec(res.count);
    await inTx(db, async () => {
      const raw = await saveRaw(db, { tenantId: TENANT_ID, provider: PROVIDER, storeId, queryName: "listOrder",
        variables: { page, limit: PAGE_LIMIT }, apiVersion: API_VERSION, body: r.rawText });
      if (raw.reused) rawReused++;
      for (const o of res.data ?? []) {
        seen++;
        const updatedAt = ts(o.updatedAt) ?? ts(o.createdAt);
        const hash = sha256(losslessStringify(o) ?? "");
        const key = [TENANT_ID, PROVIDER, storeId, o.id, updatedAt];
        const ins = await db.query(
          `insert into order_version (tenant_id, provider, store_id, source_order_id, source_updated_at, order_number, status, payment_status,
             currency_code, total_price, total_final_price, net_total_final_price, ordered_at, raw_response_id, content_sha256)
           values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) on conflict do nothing`,
          [...key, o.orderNumber, o.status, o.orderPaymentStatus, o.currencyCode,
           dec(o.totalPrice), dec(o.totalFinalPrice), dec(o.netTotalFinalPrice), ts(o.orderedAt), raw.id, hash],
        );
        if (!ins.rowCount) {
          // Bu sürüm zaten var. Kalemler yeniden yazılmaz (iki farklı içerik aynı sürümde karışmasın).
          // Aynı updatedAt ile farklı içerik gelirse sessizce atılmaz: çakışma kaydına yazılır.
          const ex = await db.query(
            `select content_sha256 from order_version
             where tenant_id=$1 and provider=$2 and store_id=$3 and source_order_id=$4 and source_updated_at=$5`, key);
          const existing: string | null = ex.rows[0]?.content_sha256 ?? null;
          if (existing === null) {
            // Hash sütunundan önce yazılmış kayıt: hash ilk kez bu gözlemden doldurulur (önceki içeriğin hash'i bilinmez).
            await db.query(
              `update order_version set content_sha256=$6
               where tenant_id=$1 and provider=$2 and store_id=$3 and source_order_id=$4 and source_updated_at=$5`, [...key, hash]);
            hashBackfilled++;
          } else if (existing !== hash) {
            const c = await db.query(
              `insert into order_version_conflict (tenant_id, provider, store_id, source_order_id, source_updated_at,
                 existing_sha256, incoming_sha256, raw_response_id) values ($1,$2,$3,$4,$5,$6,$7,$8) on conflict do nothing`,
              [...key, existing, hash, raw.id]);
            conflicts += c.rowCount ?? 0;
          }
          continue;
        }
        insertedOrders++;
        for (const l of o.orderLineItems ?? []) {
          const li = await db.query(
            `insert into order_line_version values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) on conflict do nothing`,
            [...key, l.id, l.status, dec(l.quantity), dec(l.unitPrice), dec(l.finalPrice),
             dec(l.discountPrice), dec(l.taxValue), l.currencyCode, l.variant?.id, l.variant?.productId, l.variant?.sku, l.variant?.name],
          );
          insertedLines += li.rowCount ?? 0;
        }
      }
    });
    if (!res.hasNext || (res.data ?? []).length === 0) break;
    page++;
  }
  console.log(`Sayfa: ${pages} (ham yanıtı aynı olduğu için yeniden yazılmayan: ${rawReused}) | API'nin bildirdiği toplam: ${apiCount} | okunan sipariş: ${seen} | yeni sipariş sürümü: ${insertedOrders} | yeni kalem: ${insertedLines} | hash'i ilk kez dolan: ${hashBackfilled} | aynı updatedAt farklı içerik: ${conflicts} | süre: ${((Date.now() - started) / 1000).toFixed(1)} sn`);
  await db.end();
}

main().catch((e) => {
  console.error(`HATA: ${e instanceof Error ? (e.message || (e as any).code || e.name) : String(e)}`);
  process.exit(1);
});
