// Ürün ve varyant fiyatlarını salt okunur çeker; fiyat durumunu değişim geçmişi olarak saklar.
//
// Ölçeklenen yazım kalıbı (tek mağazada da, yüz binlerce mağazada da aynı):
// - variant_price_state: her varyant + fiyat listesi için TEK satır (güncel durum) ve durumun içerik özeti.
// - variant_price_observation: yalnız durum DEĞİŞTİĞİNDE eklenen geçmiş satırları (Kimball SCD Type 2: değişince yeni satır).
// - Bir sayfanın bütün fiyatları TEK SQL deyimiyle karşılaştırılır ve yazılır; sorgu sayısı kayıt sayısıyla artmaz.
// - İçerik özeti SQL içinde tek fonksiyonla hesaplanır (price_state_hash); sayısal değerler ölçeği kırpılarak (100 = 100.0)
//   karşılaştırılır. Fiyatlar, para birimi, aktiflik ve silinme durumu dahildir; A → B → A değişiminde son A da kaydedilir.
import pg from "pg";
import { LosslessNumber } from "lossless-json";
import { gql } from "./ikas.ts";
import { ensureRawSchema, inTx, saveRaw, sha256 } from "./db.ts";

const TENANT_ID = "pilot-1", PROVIDER = "ikas", PAGE_LIMIT = 50;
const QUERY = `query($page:Int!, $limit:Int!) {
  listProduct(pagination:{page:$page, limit:$limit}) {
    count hasNext
    data { id name type deleted createdAt updatedAt
      variants { id sku isActive deleted updatedAt prices { priceListId currencyCode buyPrice sellPrice discountPrice } } }
  }
}`;
const QUERY_SHA = sha256(QUERY).slice(0, 16);
const dec = (v: unknown): string | null => (v instanceof LosslessNumber ? v.value : v == null ? null : String(v));

export async function ensurePriceSchema(db: pg.Client) {
  await db.query(`
    create table if not exists variant_price_observation (
      tenant_id text not null, provider text not null, store_id text not null,
      variant_id text not null, product_id text not null, sku text, product_name text,
      price_list_id text not null default '', currency_code text,
      buy_price numeric, sell_price numeric, discount_price numeric,
      variant_active boolean, variant_deleted boolean, product_deleted boolean,
      first_observed_at timestamptz not null default now(), raw_response_id bigint not null
    );
    alter table variant_price_observation add column if not exists id bigserial;
    alter table variant_price_observation add column if not exists last_seen_at timestamptz;
    -- Eski sürümdeki değer benzersizliği A → B → A değişimini kaybettiriyordu; kaldırılır.
    do $$ declare c text; begin
      for c in select conname from pg_constraint where conrelid = 'variant_price_observation'::regclass and contype = 'u' loop
        execute format('alter table variant_price_observation drop constraint %I', c);
      end loop; end $$;

    create or replace function price_state_hash(cur text, buy numeric, sell numeric, disc numeric, va boolean, vd boolean, pd boolean)
    returns text language sql immutable as $f$
      select encode(sha256(convert_to(concat_ws('|', coalesce(cur, '~'), coalesce(trim_scale(buy)::text, '~'),
        coalesce(trim_scale(sell)::text, '~'), coalesce(trim_scale(disc)::text, '~'),
        coalesce(va::text, '~'), coalesce(vd::text, '~'), coalesce(pd::text, '~')), 'UTF8')), 'hex')
    $f$;

    create table if not exists variant_price_state (
      tenant_id text not null, provider text not null, store_id text not null,
      variant_id text not null, price_list_id text not null,
      product_id text not null, sku text, product_name text, currency_code text,
      buy_price numeric, sell_price numeric, discount_price numeric,
      variant_active boolean, variant_deleted boolean, product_deleted boolean,
      content_sha256 text not null, valid_from timestamptz not null, last_seen_at timestamptz not null,
      last_raw_response_id bigint not null,
      primary key (tenant_id, provider, store_id, variant_id, price_list_id)
    );
    -- Durum tablosu boşsa mevcut geçmişin son satırlarından kurulur (eski çalıştırmalardan geçiş).
    insert into variant_price_state
    select distinct on (tenant_id, provider, store_id, variant_id, price_list_id)
      tenant_id, provider, store_id, variant_id, price_list_id, product_id, sku, product_name, currency_code,
      buy_price, sell_price, discount_price, variant_active, variant_deleted, product_deleted,
      price_state_hash(currency_code, buy_price, sell_price, discount_price, variant_active, variant_deleted, product_deleted),
      first_observed_at, coalesce(last_seen_at, first_observed_at), raw_response_id
    from variant_price_observation
    order by tenant_id, provider, store_id, variant_id, price_list_id, first_observed_at desc, id desc
    on conflict do nothing;
    create or replace view variant_price_current as select * from variant_price_state;`);
}

// Bir sayfanın fiyat satırlarını tek deyimle yazar. Döner: değişen (yeni geçmiş satırı) ve değişmeyen sayısı.
export async function writePricePage(db: pg.Client, scope: string[], rawId: string, rows: Record<string, unknown>[]) {
  // Aynı sayfada aynı anahtar iki kez gelirse sonuncusu geçerlidir (tek deyimde aynı satıra iki kez yazılamaz).
  const uniq = new Map(rows.map((r) => [`${r.variant_id}|${r.price_list_id}`, r]));
  const r = await db.query(
    `with incoming as (
       select x.*, price_state_hash(x.currency_code, x.buy_price, x.sell_price, x.discount_price,
                                    x.variant_active, x.variant_deleted, x.product_deleted) as h
       from jsonb_to_recordset($4::jsonb) as x(variant_id text, product_id text, sku text, product_name text, price_list_id text,
            currency_code text, buy_price numeric, sell_price numeric, discount_price numeric,
            variant_active boolean, variant_deleted boolean, product_deleted boolean)),
     changed as (
       select i.* from incoming i
       left join variant_price_state s on s.tenant_id = $1 and s.provider = $2 and s.store_id = $3
                                       and s.variant_id = i.variant_id and s.price_list_id = i.price_list_id
       where s.content_sha256 is distinct from i.h),
     hist as (
       insert into variant_price_observation (tenant_id, provider, store_id, variant_id, product_id, sku, product_name, price_list_id,
         currency_code, buy_price, sell_price, discount_price, variant_active, variant_deleted, product_deleted, raw_response_id)
       select $1, $2, $3, variant_id, product_id, sku, product_name, price_list_id, currency_code, buy_price, sell_price, discount_price,
              variant_active, variant_deleted, product_deleted, $5 from changed
       returning 1),
     upsert as (
       insert into variant_price_state
       select $1, $2, $3, variant_id, price_list_id, product_id, sku, product_name, currency_code, buy_price, sell_price, discount_price,
              variant_active, variant_deleted, product_deleted, h, now(), now(), $5 from changed
       on conflict (tenant_id, provider, store_id, variant_id, price_list_id) do update set
         product_id = excluded.product_id, sku = excluded.sku, product_name = excluded.product_name, currency_code = excluded.currency_code,
         buy_price = excluded.buy_price, sell_price = excluded.sell_price, discount_price = excluded.discount_price,
         variant_active = excluded.variant_active, variant_deleted = excluded.variant_deleted, product_deleted = excluded.product_deleted,
         content_sha256 = excluded.content_sha256, valid_from = excluded.valid_from, last_seen_at = excluded.last_seen_at,
         last_raw_response_id = excluded.last_raw_response_id
       returning 1),
     seen as (
       update variant_price_state s set last_seen_at = now(), last_raw_response_id = $5
       from incoming i
       where s.tenant_id = $1 and s.provider = $2 and s.store_id = $3 and s.variant_id = i.variant_id
         and s.price_list_id = i.price_list_id and s.content_sha256 = i.h
       returning 1)
     select (select count(*) from hist)::int as changed, (select count(*) from seen)::int as unchanged`,
    [...scope, JSON.stringify([...uniq.values()]), rawId],
  );
  return r.rows[0] as { changed: number; unchanged: number };
}

async function main() {
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  await ensureRawSchema(db);
  await ensurePriceSchema(db);
  const storeId: string = (await gql(`{ getMerchant { id } }`)).data?.getMerchant?.id;
  if (!storeId) throw new Error("Mağaza kimliği okunamadı");
  let page = 1, products = 0, variants = 0, changed = 0, unchanged = 0, statements = 0;
  for (;;) {
    const r = await gql(QUERY, { page, limit: PAGE_LIMIT });
    if (r.errors) throw new Error(`listProduct hatası: ${r.errors.map((e) => e.message).join("; ")}`);
    const res = r.data.listProduct;
    const rows: Record<string, unknown>[] = [];
    for (const p of res.data ?? []) {
      products++;
      for (const v of p.variants ?? []) {
        variants++;
        for (const pr of v.prices ?? []) {
          rows.push({ variant_id: v.id, product_id: p.id, sku: v.sku, product_name: p.name, price_list_id: pr.priceListId ?? "",
            currency_code: pr.currencyCode, buy_price: dec(pr.buyPrice), sell_price: dec(pr.sellPrice), discount_price: dec(pr.discountPrice),
            variant_active: v.isActive, variant_deleted: v.deleted, product_deleted: p.deleted });
        }
      }
    }
    await inTx(db, async () => {
      const raw = await saveRaw(db, { tenantId: TENANT_ID, provider: PROVIDER, storeId, queryName: "listProduct",
        variables: { page, limit: PAGE_LIMIT }, apiVersion: "v2", body: r.rawText, querySha: QUERY_SHA });
      const w = await writePricePage(db, [TENANT_ID, PROVIDER, storeId], raw.id, rows);
      changed += w.changed; unchanged += w.unchanged; statements++;
    });
    if (!res.hasNext || (res.data ?? []).length === 0) break;
    page++;
  }
  console.log(`Ürün: ${products} | varyant: ${variants} | fiyat durumu değişen: ${changed} | değişmeyen: ${unchanged} | sayfa başına fiyat yazım deyimi: 1 (${statements} sayfa)`);
  await db.end();
}
if (import.meta.main) main().catch((e) => { console.error(`HATA: ${e instanceof Error ? (e.message || (e as any).code || e.name) : String(e)}`); process.exit(1); });
