// Seçili siparişlerin tahsilat işlemlerini salt okunur çeker.
// Kart numarasına ait veri (BIN, son dört hane) ve iade gerekçesi metni sorguya HİÇ eklenmez.
// Kart markası, kart tipi, kart ailesi ve banka adı analiz için alınır.
// Kapsam: net tutarı farklı/iadeli/ödeme durumu olağan dışı siparişlerin hepsi + rastgele 300 olağan sipariş.
import { createHash } from "node:crypto";
import pg from "pg";
import { LosslessNumber } from "lossless-json";
import { gql } from "./ikas.ts";

const TENANT_ID = "pilot-1", PROVIDER = "ikas", SAMPLE = 300;
const QUERY = `query($id:String!) { listOrderTransactions(orderId:$id) {
  id orderId type status amount currencyCode createdAt processedAt deleted
  paymentGatewayCode paymentGatewayName paymentMethod
  paymentMethodDetail { paymentMethodName cardAssociation cardType cardFamily bankName installment { installmentCount installmentPrice originalRate rate totalPrice } }
  lineItems { id quantity price finalPrice }
} }`;
const dec = (v: unknown): string | null => (v instanceof LosslessNumber ? v.value : v == null ? null : String(v));
const ts = (v: unknown): Date | null => {
  if (v == null) return null;
  const s = v instanceof LosslessNumber ? v.value : String(v);
  return /^\d+$/.test(s) ? new Date(Number(BigInt(s))) : new Date(s);
};

async function main() {
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  await db.query(`
    create table if not exists payment_transaction_version (
      tenant_id text not null, provider text not null, store_id text not null,
      source_transaction_id text not null, source_order_id text not null,
      type text not null, status text not null, amount numeric not null, currency_code text not null,
      created_at timestamptz, processed_at timestamptz, deleted boolean,
      gateway_code text, gateway_name text, payment_method text, method_name text, card_association text, card_type text,
      installment_count numeric, installment_rate numeric, installment_original_rate numeric, installment_total numeric,
      learned_at timestamptz not null default now(), raw_response_id bigint not null,
      unique (tenant_id, provider, store_id, source_transaction_id, status, amount)
    );
    alter table payment_transaction_version add column if not exists card_family text;
    alter table payment_transaction_version add column if not exists bank_name text;`);
  const storeId: string = (await gql(`{ getMerchant { id } }`)).data?.getMerchant?.id;
  // Komut satırında sipariş numarası verilirse yalnız o siparişler işlenir (ör. 5640 6483).
  const wanted = process.argv.slice(2).map((s) => s.replace(/^#/, ""));
  const { rows } = wanted.length
    ? await db.query(`select distinct source_order_id from order_version where order_number = any($1)`, [wanted])
    : await db.query(`
    with latest as (select distinct on (source_order_id) * from order_version order by source_order_id, source_updated_at desc),
    special as (select source_order_id from latest
                where net_total_final_price <> total_final_price or status <> 'CREATED' or payment_status <> 'PAID'),
    normal as (select source_order_id from latest where source_order_id not in (select source_order_id from special)
               order by md5(source_order_id) limit $1)
    select source_order_id, 'ozel' as grup from special union all select source_order_id, 'ornek' from normal`, [SAMPLE]);
  let orders = 0, txs = 0, inserted = 0;
  const started = Date.now();
  for (const { source_order_id: orderId } of rows) {
    const r = await gql(QUERY, { id: orderId });
    if (r.errors) throw new Error(`listOrderTransactions hatası: ${r.errors.map((e) => e.message).join("; ")}`);
    const raw = await db.query(
      `insert into raw_provider_response (tenant_id, provider, store_id, query_name, variables, api_version, body_sha256, body)
       values ($1,$2,$3,'listOrderTransactions',$4,'v2',$5,$6) returning id`,
      [TENANT_ID, PROVIDER, storeId, JSON.stringify({ orderId }), createHash("sha256").update(r.rawText).digest("hex"), r.rawText],
    );
    orders++;
    for (const t of r.data.listOrderTransactions ?? []) {
      txs++;
      const inst = t.paymentMethodDetail?.installment;
      const ins = await db.query(
        `insert into payment_transaction_version (tenant_id, provider, store_id, source_transaction_id, source_order_id, type, status, amount,
           currency_code, created_at, processed_at, deleted, gateway_code, gateway_name, payment_method, method_name, card_association, card_type,
           installment_count, installment_rate, installment_original_rate, installment_total, raw_response_id, card_family, bank_name)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25)
         on conflict (tenant_id, provider, store_id, source_transaction_id, status, amount)
         do update set card_family = excluded.card_family, bank_name = excluded.bank_name`,
        [TENANT_ID, PROVIDER, storeId, t.id, orderId, t.type, t.status, dec(t.amount), t.currencyCode, ts(t.createdAt), ts(t.processedAt),
         t.deleted, t.paymentGatewayCode, t.paymentGatewayName, t.paymentMethod, t.paymentMethodDetail?.paymentMethodName,
         t.paymentMethodDetail?.cardAssociation, t.paymentMethodDetail?.cardType,
         dec(inst?.installmentCount), dec(inst?.rate), dec(inst?.originalRate), dec(inst?.totalPrice), raw.rows[0].id,
         t.paymentMethodDetail?.cardFamily, t.paymentMethodDetail?.bankName],
      );
      inserted += ins.rowCount ?? 0;
    }
  }
  console.log(`Sipariş: ${orders} | işlem: ${txs} | yeni işlem kaydı: ${inserted} | süre: ${((Date.now() - started) / 1000).toFixed(1)} sn`);
  await db.end();
}
main().catch((e) => { console.error(`HATA: ${e instanceof Error ? (e.message || (e as any).code || e.name) : String(e)}`); process.exit(1); });
