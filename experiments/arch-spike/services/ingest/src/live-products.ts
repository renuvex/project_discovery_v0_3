// Ürün ve varyant fiyatlarını salt okunur çeker; fiyat durumunu değişim geçmişi olarak saklar.
//
// Ölçeklenen yazım kalıbı (tek mağazada da, yüz binlerce mağazada da aynı):
// - variant_price_state: her varyant + fiyat listesi için TEK satır (güncel durum) ve durumun içerik özeti.
// - variant_price_observation: yalnız durum DEĞİŞTİĞİNDE eklenen geçmiş satırları (Kimball SCD Type 2: değişince yeni satır).
// - Bir sayfanın bütün fiyatları TEK SQL deyimiyle karşılaştırılır ve yazılır; sorgu sayısı kayıt sayısıyla artmaz.
// - İçerik özeti SQL içinde kanonik fonksiyonla hesaplanır (price_state_hash → canon_hash_v2); 100 = 100.0.
//   Fiyatlar, para birimi, aktiflik ve silinme durumu dahildir; A → B → A değişiminde son A da kaydedilir.
// - Anahtar: varyant + fiyat listesi + para birimi. SKU/ad değişimi güncel durumu günceller, fiyat geçmişi üretmez.
// - Sıra koruması ve kaynakta görünmeyen kayıt: aşağıdaki writePricePage ve main notları.
// - Gözlenen fiyat (ör. buyPrice) geçmiş maliyetin kanıtı DEĞİLDİR (çoklu kaynak §10.2).
import pg from "pg";
import { LosslessNumber } from "lossless-json";
import { gql, sanitizeMessage } from "./ikas.ts";
import { ensureRawSchema, inTx, saveRaw, sha256, NORM_VERSION } from "./db.ts";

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
    alter table variant_price_observation add column if not exists content_sha256 text;
    alter table variant_price_observation add column if not exists norm_version text;
    -- Eski sürümdeki değer benzersizliği A → B → A değişimini kaybettiriyordu; kaldırılır.
    do $$ declare c text; begin
      for c in select conname from pg_constraint where conrelid = 'variant_price_observation'::regclass and contype = 'u' loop
        execute format('alter table variant_price_observation drop constraint %I', c);
      end loop; end $$;
    -- Aynı gözlemin aynı içeriği bir kez yazılır (tekrar işleme geçmişi çoğaltmaz).
    create unique index if not exists variant_price_observation_obs
      on variant_price_observation (tenant_id, provider, store_id, variant_id, price_list_id, coalesce(currency_code, ''),
                                    first_observed_at, content_sha256) where content_sha256 is not null;

    -- Kanonik özet sürüm 2 (db.ts: canon_hash_v2): ayırıcı, boş değer ve sayı yazımı farkından etkilenmez.
    create or replace function price_state_hash(cur text, buy numeric, sell numeric, disc numeric, va boolean, vd boolean, pd boolean)
    returns text language sql immutable as $f$
      select canon_hash_v2(jsonb_build_array('price', canon_txt(cur), canon_num(buy), canon_num(sell), canon_num(disc), va, vd, pd))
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
    -- Aynı fiyat listesinde farklı para birimleri ayrı fiyattır: anahtara para birimi eklenir.
    alter table variant_price_state add column if not exists price_currency text not null default '';
    alter table variant_price_state add column if not exists observed_at timestamptz;
    alter table variant_price_state add column if not exists absent_since timestamptz;
    update variant_price_state set price_currency = coalesce(currency_code, '') where price_currency <> coalesce(currency_code, '');
    update variant_price_state set observed_at = last_seen_at where observed_at is null;
    do $$ begin
      if not exists (select 1 from information_schema.key_column_usage
                     where table_name = 'variant_price_state' and column_name = 'price_currency') then
        alter table variant_price_state drop constraint variant_price_state_pkey;
        alter table variant_price_state add primary key (tenant_id, provider, store_id, variant_id, price_list_id, price_currency);
      end if;
    end $$;
    -- Eski (v1) özetler yeni kanonik biçimle yeniden hesaplanır; geçmiş satırı üretilmez.
    update variant_price_state set content_sha256 =
      price_state_hash(currency_code, buy_price, sell_price, discount_price, variant_active, variant_deleted, product_deleted)
    where content_sha256 not like 'v2:%';
    create or replace view variant_price_current as select * from variant_price_state;`);
}

// Bir sayfanın fiyat satırlarını tek deyimle yazar. Sıra koruması: güncel durum yalnız aynı veya daha yeni gözlemle değişir.
export async function writePricePage(db: pg.Client, scope: string[], raw: { id: string; observedAt: Date | string }, rows: Record<string, unknown>[]) {
  // Aynı sayfada aynı anahtar iki kez gelirse sonuncusu geçerlidir (tek deyimde aynı satıra iki kez yazılamaz).
  const uniq = new Map(rows.map((r) => [`${r.variant_id}|${r.price_list_id}|${r.currency_code ?? ""}`, r]));
  const r = await db.query(
    `with incoming as (
       select x.*, coalesce(x.currency_code, '') as price_currency,
              price_state_hash(x.currency_code, x.buy_price, x.sell_price, x.discount_price,
                               x.variant_active, x.variant_deleted, x.product_deleted) as h
       from jsonb_to_recordset($4::jsonb) as x(variant_id text, product_id text, sku text, product_name text, price_list_id text,
            currency_code text, buy_price numeric, sell_price numeric, discount_price numeric,
            variant_active boolean, variant_deleted boolean, product_deleted boolean)),
     cmp as (
       select i.*, s.content_sha256 as cur_h, s.observed_at as cur_obs, s.last_raw_response_id as cur_raw from incoming i
       left join variant_price_state s on s.tenant_id = $1 and s.provider = $2 and s.store_id = $3
         and s.variant_id = i.variant_id and s.price_list_id = i.price_list_id and s.price_currency = i.price_currency),
     changed as (select * from cmp where cur_h is distinct from h and (cur_obs is null or cur_obs <= $6)),
     -- Geç gelen gözlem yalnız kendi zamanındaki fiyat durumuna göre bir değişiklikse geçmişe yazılır.
     -- Gözlem anında GEÇERLİ olan fiyat satırı (güncel durum değil): geç gelen gözlem buna göre karşılaştırılır.
     pre as (
       select distinct on (c.variant_id, c.price_list_id, c.price_currency) c.variant_id as k_v, c.price_list_id as k_l,
              c.price_currency as k_c, o.*,
              price_state_hash(o.currency_code, o.buy_price, o.sell_price, o.discount_price,
                               o.variant_active, o.variant_deleted, o.product_deleted) as ph
       from cmp c join variant_price_observation o
         on o.tenant_id = $1 and o.provider = $2 and o.store_id = $3 and o.variant_id = c.variant_id
        and o.price_list_id = c.price_list_id and coalesce(o.currency_code, '') = c.price_currency and o.first_observed_at <= $6
       where c.cur_obs > $6
       order by c.variant_id, c.price_list_id, c.price_currency, o.first_observed_at desc, o.id desc),
     late as (
       select c.* from cmp c
       left join pre p on p.k_v = c.variant_id and p.k_l = c.price_list_id and p.k_c = c.price_currency
       where c.cur_obs > $6 and p.ph is distinct from c.h),
     -- Geç satırın geçerliliği güncel durumun gözlem anına kadar: arada geçmiş satırı yoksa önceki değer o anda yeniden yazılır.
     -- Sınır: fiyat gözlemleri sayfa düzeyinde olduğundan ara (değişmemiş) gözlemler ayrı izlenmez; bkz. Open_Questions T16.
     reassert as (
       select p.*, c.cur_obs as at, c.cur_raw as at_raw from pre p
       join late c on p.k_v = c.variant_id and p.k_l = c.price_list_id and p.k_c = c.price_currency
       where not exists (
         select 1 from variant_price_observation o2
         where o2.tenant_id = $1 and o2.provider = $2 and o2.store_id = $3 and o2.variant_id = p.k_v and o2.price_list_id = p.k_l
           and coalesce(o2.currency_code, '') = p.k_c and o2.first_observed_at > $6 and o2.first_observed_at <= c.cur_obs)),
     hist as (
       insert into variant_price_observation (tenant_id, provider, store_id, variant_id, product_id, sku, product_name, price_list_id,
         currency_code, buy_price, sell_price, discount_price, variant_active, variant_deleted, product_deleted, raw_response_id,
         first_observed_at, content_sha256, norm_version)
       select $1, $2, $3, variant_id, product_id, sku, product_name, price_list_id, currency_code, buy_price, sell_price, discount_price,
              variant_active, variant_deleted, product_deleted, $5::bigint, $6::timestamptz, h, $7::text from (select * from changed union all select * from late) c
       union all
       select $1, $2, $3, variant_id, product_id, sku, product_name, price_list_id, currency_code, buy_price, sell_price, discount_price,
              variant_active, variant_deleted, product_deleted, at_raw, at, ph, $7::text from reassert
       on conflict do nothing
       returning 1),
     upsert as (
       insert into variant_price_state (tenant_id, provider, store_id, variant_id, price_list_id, product_id, sku, product_name,
         currency_code, buy_price, sell_price, discount_price, variant_active, variant_deleted, product_deleted, content_sha256,
         valid_from, last_seen_at, last_raw_response_id, price_currency, observed_at, absent_since)
       select $1, $2, $3, variant_id, price_list_id, product_id, sku, product_name, currency_code, buy_price, sell_price, discount_price,
              variant_active, variant_deleted, product_deleted, h, $6, $6, $5, price_currency, $6, null from changed
       on conflict (tenant_id, provider, store_id, variant_id, price_list_id, price_currency) do update set
         product_id = excluded.product_id, sku = excluded.sku, product_name = excluded.product_name, currency_code = excluded.currency_code,
         buy_price = excluded.buy_price, sell_price = excluded.sell_price, discount_price = excluded.discount_price,
         variant_active = excluded.variant_active, variant_deleted = excluded.variant_deleted, product_deleted = excluded.product_deleted,
         content_sha256 = excluded.content_sha256, valid_from = excluded.valid_from, last_seen_at = excluded.last_seen_at,
         last_raw_response_id = excluded.last_raw_response_id, observed_at = excluded.observed_at, absent_since = null
       where variant_price_state.observed_at is null or variant_price_state.observed_at <= excluded.observed_at
       returning 1),
     -- Fiyat aynı: yalnız görülme zamanı ve açıklayıcı alanlar (SKU, ürün adı) güncellenir; fiyat geçmişine satır eklenmez.
     seen as (
       update variant_price_state s set last_seen_at = $6, observed_at = $6, last_raw_response_id = $5, absent_since = null,
         sku = i.sku, product_name = i.product_name, product_id = i.product_id
       from incoming i
       where s.tenant_id = $1 and s.provider = $2 and s.store_id = $3 and s.variant_id = i.variant_id
         and s.price_list_id = i.price_list_id and s.price_currency = i.price_currency and s.content_sha256 = i.h
         and (s.observed_at is null or s.observed_at <= $6)
       returning 1)
     select (select count(*) from changed)::int as changed, (select count(*) from seen)::int as unchanged,
            (select count(*) from late)::int as late`,
    [...scope, JSON.stringify([...uniq.values()]), raw.id, raw.observedAt, NORM_VERSION],
  );
  return r.rows[0] as { changed: number; unchanged: number; late: number };
}

async function main() {
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  await ensureRawSchema(db);
  await ensurePriceSchema(db);
  const storeId: string = (await gql(`{ getMerchant { id } }`)).data?.getMerchant?.id;
  if (!storeId) throw new Error("Mağaza kimliği okunamadı");
  let page = 1, products = 0, variants = 0, changed = 0, unchanged = 0, statements = 0;
  let runStart: Date | string | undefined;
  let apiCount: string | null = null;
  const productIds = new Set<string>();
  for (;;) {
    const r = await gql(QUERY, { page, limit: PAGE_LIMIT });
    if (r.errors) throw new Error(`listProduct hatası: ${sanitizeMessage(r.errors.map((e) => e.message).join("; "))}`);
    const res = r.data.listProduct;
    apiCount = dec(res.count);
    const rows: Record<string, unknown>[] = [];
    for (const p of res.data ?? []) {
      products++;
      productIds.add(p.id);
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
        variables: { page, limit: PAGE_LIMIT }, apiVersion: "v2", body: r.rawText, querySha: QUERY_SHA, observedAt: r.receivedAt });
      runStart ??= raw.observedAt;
      const w = await writePricePage(db, [TENANT_ID, PROVIDER, storeId], raw, rows);
      changed += w.changed; unchanged += w.unchanged; statements++;
    });
    if (!res.hasNext || (res.data ?? []).length === 0) break;
    page++;
  }
  // Tarama EKSİKSİZ bittiyse (son sayfaya hata olmadan ulaşıldı) bu çalıştırmada görülmeyen fiyat kayıtları
  // "kaynakta görünmüyor" diye işaretlenir; silinmez. Yarıda kalan taramada (hata fırlar, buraya gelinmez) işaretleme yapılmaz.
  // Ek güvence: okunan FARKLI ürün kimliği sayısı API'nin bildirdiği toplamla aynı değilse (eksik/kaymış/tekrarlı sayfa)
  // işaretleme yapılmaz. Yalnız toplam satır sayısına bakmak yetmez: A,B,B,D okununca sayı 4 tutar ama C kaybolmuştur.
  let absent = 0;
  const complete = apiCount !== null && productIds.size === Number(apiCount) && products === productIds.size;
  if (runStart && complete) {
    const a = await db.query(
      `update variant_price_state set absent_since = $4
       where tenant_id = $1 and provider = $2 and store_id = $3 and last_seen_at < $4 and absent_since is null`,
      [TENANT_ID, PROVIDER, storeId, runStart]);
    absent = a.rowCount ?? 0;
  }
  console.log(`Ürün: ${products} | varyant: ${variants} | fiyat durumu değişen: ${changed} | değişmeyen: ${unchanged} | kaynakta görünmeyen: ${absent}${!complete ? ` (işaretleme yapılmadı: okunan satır ${products}, farklı ürün ${productIds.size}, API ${apiCount})` : ""} | sayfa başına fiyat yazım deyimi: 1 (${statements} sayfa)`);
  await db.end();
}
if (import.meta.main) main().catch((e) => { console.error(`HATA: ${e instanceof Error ? (e.message || (e as any).code || e.name) : String(e)}`); process.exit(1); });
