// Adım 2: siparişleri salt okunur çek, ham yanıtı sakla, sürümlü normalize kayıt yaz, kişisel veri içermeyen özet ver.
// Kişisel alanlar (müşteri, adresler, IP, tarayıcı, not) sorguya HİÇ eklenmez.
// Her sayfa tek işlemde yazılır (ham yanıt + siparişler + kalemler). Kaldığı yerden devam için sayfa numarası
// checkpoint olarak KULLANILMAZ (updatedAt sıralamasında sayfa sınırları kayar); yeniden çalıştırma idempotenttir.
import pg from "pg";
import { LosslessNumber, stringify as losslessStringify } from "lossless-json";
import { gql, sanitizeMessage } from "./ikas.ts";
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

const QUERY_SHA = sha256(ORDER_QUERY).slice(0, 16);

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
    -- İçerik özeti hangi sorgu metniyle (alan kümesiyle) üretildi: sorguya alan eklenince özetler değişir;
    -- bu bir içerik çakışması değildir, yeni projeksiyondur.
    alter table order_version add column if not exists query_sha256 text;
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
    if (r.errors) throw new Error(`listOrder hatası: ${sanitizeMessage(r.errors.map((e) => e.message).join("; "))}`);
    pages++;
    const res = r.data.listOrder;
    apiCount = dec(res.count);
    await inTx(db, async () => {
      const raw = await saveRaw(db, { tenantId: TENANT_ID, provider: PROVIDER, storeId, queryName: "listOrder",
        variables: { page, limit: PAGE_LIMIT }, apiVersion: API_VERSION, body: r.rawText, querySha: QUERY_SHA, observedAt: r.receivedAt });
      if (raw.reused) rawReused++;
      // Sayfanın bütün siparişleri ve kalemleri TEK deyimle yazılır (kayıt sayısıyla sorgu sayısı artmaz).
      const orders: Record<string, unknown>[] = [], lines: Record<string, unknown>[] = [];
      for (const o of res.data ?? []) {
        seen++;
        const updatedAt = (ts(o.updatedAt) ?? ts(o.createdAt))!.toISOString();
        orders.push({ source_order_id: o.id, source_updated_at: updatedAt, order_number: o.orderNumber, status: o.status,
          payment_status: o.orderPaymentStatus, currency_code: o.currencyCode, total_price: dec(o.totalPrice),
          total_final_price: dec(o.totalFinalPrice), net_total_final_price: dec(o.netTotalFinalPrice),
          ordered_at: ts(o.orderedAt)?.toISOString() ?? null, content_sha256: sha256(losslessStringify(o) ?? "") });
        for (const l of o.orderLineItems ?? []) {
          lines.push({ source_order_id: o.id, source_updated_at: updatedAt, source_line_id: l.id, status: l.status,
            quantity: dec(l.quantity), unit_price: dec(l.unitPrice), final_price: dec(l.finalPrice), discount_price: dec(l.discountPrice),
            tax_value: dec(l.taxValue), currency_code: l.currencyCode, variant_id: l.variant?.id ?? null,
            product_id: l.variant?.productId ?? null, sku: l.variant?.sku ?? null, product_name: l.variant?.name ?? null });
        }
      }
      const w = await db.query(
        `with incoming as (
           select * from jsonb_to_recordset($4::jsonb) as x(source_order_id text, source_updated_at timestamptz, order_number text,
             status text, payment_status text, currency_code text, total_price numeric, total_final_price numeric,
             net_total_final_price numeric, ordered_at timestamptz, content_sha256 text)),
         -- Deyimin başındaki anlık görüntü: bu sürüm daha önce var mıydı?
         existing as (
           select i.source_order_id, i.source_updated_at, i.content_sha256 as incoming_h, v.content_sha256 as old_h, v.query_sha256 as old_q
           from incoming i join order_version v on v.tenant_id = $1 and v.provider = $2 and v.store_id = $3
             and v.source_order_id = i.source_order_id and v.source_updated_at = i.source_updated_at),
         ins as (
           insert into order_version (tenant_id, provider, store_id, source_order_id, source_updated_at, order_number, status, payment_status,
             currency_code, total_price, total_final_price, net_total_final_price, ordered_at, raw_response_id, content_sha256, query_sha256,
             learned_at)
           select $1, $2, $3, source_order_id, source_updated_at, order_number, status, payment_status, currency_code, total_price,
                  total_final_price, net_total_final_price, ordered_at, $5, content_sha256, $6, $8 from incoming
           on conflict do nothing
           returning source_order_id, source_updated_at),
         -- Yalnız YENİ eklenen sürümün kalemleri yazılır (iki farklı içerik aynı sürümde karışmasın).
         lines as (
           insert into order_line_version (tenant_id, provider, store_id, source_order_id, source_updated_at, source_line_id, status, quantity,
             unit_price, final_price, discount_price, tax_value, currency_code, variant_id, product_id, sku, product_name)
           select $1, $2, $3, l.source_order_id, l.source_updated_at, l.source_line_id, l.status, l.quantity, l.unit_price, l.final_price,
                  l.discount_price, l.tax_value, l.currency_code, l.variant_id, l.product_id, l.sku, l.product_name
           from jsonb_to_recordset($7::jsonb) as l(source_order_id text, source_updated_at timestamptz, source_line_id text, status text,
             quantity numeric, unit_price numeric, final_price numeric, discount_price numeric, tax_value numeric, currency_code text,
             variant_id text, product_id text, sku text, product_name text)
           join ins on ins.source_order_id = l.source_order_id and ins.source_updated_at = l.source_updated_at
           on conflict do nothing
           returning 1),
         -- Özeti yok (eski kayıt) ya da başka bir sorgu metniyle üretilmiş: karşılaştırılamaz, çakışma sayılmaz; özet yeniden kurulur.
         rebased as (
           update order_version v set content_sha256 = e.incoming_h, query_sha256 = $6
           from existing e
           where v.tenant_id = $1 and v.provider = $2 and v.store_id = $3 and v.source_order_id = e.source_order_id
             and v.source_updated_at = e.source_updated_at and (e.old_h is null or e.old_q is distinct from $6)
           returning 1),
         -- Aynı sorgu, aynı updatedAt, farklı içerik: sessizce atılmaz, çakışma kaydına düşer.
         conflicts as (
           insert into order_version_conflict (tenant_id, provider, store_id, source_order_id, source_updated_at,
             existing_sha256, incoming_sha256, raw_response_id)
           select $1, $2, $3, source_order_id, source_updated_at, old_h, incoming_h, $5 from existing
           where old_h is not null and old_q = $6 and old_h <> incoming_h
           on conflict do nothing
           returning 1)
         select (select count(*) from ins)::int as ins, (select count(*) from lines)::int as lines,
                (select count(*) from rebased)::int as rebased, (select count(*) from conflicts)::int as conflicts`,
        [TENANT_ID, PROVIDER, storeId, JSON.stringify(orders), raw.id, QUERY_SHA, JSON.stringify(lines), raw.observedAt],
      );
      insertedOrders += w.rows[0].ins; insertedLines += w.rows[0].lines;
      hashBackfilled += w.rows[0].rebased; conflicts += w.rows[0].conflicts;
    });
    if (!res.hasNext || (res.data ?? []).length === 0) break;
    page++;
  }
  console.log(`Sayfa: ${pages} (ham yanıtı aynı olduğu için yeniden yazılmayan: ${rawReused}) | API'nin bildirdiği toplam: ${apiCount} | okunan sipariş: ${seen} | yeni sipariş sürümü: ${insertedOrders} | yeni kalem: ${insertedLines} | özeti yeniden kurulan (yeni kayıt veya sorgu değişikliği): ${hashBackfilled} | aynı updatedAt farklı içerik: ${conflicts} | süre: ${((Date.now() - started) / 1000).toFixed(1)} sn`);
  await db.end();
}

main().catch((e) => {
  console.error(`HATA: ${e instanceof Error ? (e.message || (e as any).code || e.name) : String(e)}`);
  process.exit(1);
});
