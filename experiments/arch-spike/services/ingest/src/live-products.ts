// Ürün ve varyant fiyatlarını salt okunur çeker; alış fiyatı (buyPrice) gözlemini zaman damgasıyla saklar.
// Aynı değer tekrar gözlenirse yeni satır oluşmaz; değişirse yeni gözlem eklenir (maliyet tarihçesi).
import { createHash } from "node:crypto";
import pg from "pg";
import { LosslessNumber } from "lossless-json";
import { gql } from "./ikas.ts";

const TENANT_ID = "pilot-1", PROVIDER = "ikas", PAGE_LIMIT = 50;
const QUERY = `query($page:Int!, $limit:Int!) {
  listProduct(pagination:{page:$page, limit:$limit}) {
    count hasNext
    data { id name type deleted createdAt updatedAt
      variants { id sku isActive deleted updatedAt prices { priceListId currencyCode buyPrice sellPrice discountPrice } } }
  }
}`;
const dec = (v: unknown): string | null => (v instanceof LosslessNumber ? v.value : v == null ? null : String(v));

async function main() {
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  await db.query(`
    create table if not exists variant_price_observation (
      tenant_id text not null, provider text not null, store_id text not null,
      variant_id text not null, product_id text not null, sku text, product_name text,
      price_list_id text not null default '', currency_code text,
      buy_price numeric, sell_price numeric, discount_price numeric,
      variant_active boolean, variant_deleted boolean, product_deleted boolean,
      first_observed_at timestamptz not null default now(), raw_response_id bigint not null,
      unique nulls not distinct (tenant_id, provider, store_id, variant_id, price_list_id, buy_price, sell_price, discount_price)
    );`);
  const storeId: string = (await gql(`{ getMerchant { id } }`)).data?.getMerchant?.id;
  let page = 1, products = 0, variants = 0, inserted = 0;
  for (;;) {
    const r = await gql(QUERY, { page, limit: PAGE_LIMIT });
    if (r.errors) throw new Error(`listProduct hatası: ${r.errors.map((e) => e.message).join("; ")}`);
    const raw = await db.query(
      `insert into raw_provider_response (tenant_id, provider, store_id, query_name, variables, api_version, body_sha256, body)
       values ($1,$2,$3,'listProduct',$4,'v2',$5,$6) returning id`,
      [TENANT_ID, PROVIDER, storeId, JSON.stringify({ page, limit: PAGE_LIMIT }), createHash("sha256").update(r.rawText).digest("hex"), r.rawText],
    );
    const res = r.data.listProduct;
    for (const p of res.data ?? []) {
      products++;
      for (const v of p.variants ?? []) {
        variants++;
        for (const pr of v.prices ?? []) {
          const ins = await db.query(
            `insert into variant_price_observation (tenant_id, provider, store_id, variant_id, product_id, sku, product_name, price_list_id,
               currency_code, buy_price, sell_price, discount_price, variant_active, variant_deleted, product_deleted, raw_response_id)
             values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) on conflict do nothing`,
            [TENANT_ID, PROVIDER, storeId, v.id, p.id, v.sku, p.name, pr.priceListId ?? "", pr.currencyCode,
             dec(pr.buyPrice), dec(pr.sellPrice), dec(pr.discountPrice), v.isActive, v.deleted, p.deleted, raw.rows[0].id],
          );
          inserted += ins.rowCount ?? 0;
        }
      }
    }
    if (!res.hasNext || (res.data ?? []).length === 0) break;
    page++;
  }
  console.log(`Ürün: ${products} | varyant: ${variants} | yeni fiyat gözlemi: ${inserted}`);
  await db.end();
}
main().catch((e) => { console.error(`HATA: ${e instanceof Error ? (e.message || (e as any).code || e.name) : String(e)}`); process.exit(1); });
