// Tahsilat kayıtlarını ikas'a hiç istek göndermeden, saklanmış HAM yanıtlardan yeniden kurar.
// Amaç: normalizasyon kuralı değişince (ör. sürümleme yapısı) gerçek kaynağa geri dönmeden düzeltebilmek.
// Her sipariş için en son alınmış ham yanıt işlenir; sonuç tek sürüm olarak yazılır (sorgu özeti bilinmediği için null).
// Çalıştırma: node --env-file=../../.env src/reprocess-transactions.ts
import pg from "pg";
import { parse as losslessParse } from "lossless-json";
import { inTx } from "./db.ts";
import { ensureTxSchema, writeOrderTransactions } from "./tx-store.ts";

const BATCH = 200;

async function main() {
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  await ensureTxSchema(db);
  const { rows } = await db.query(
    `select distinct on (tenant_id, provider, store_id, variables->>'orderId')
       id, tenant_id, provider, store_id, variables->>'orderId' as order_id, body
     from raw_provider_response where query_name = 'listOrderTransactions'
     order by tenant_id, provider, store_id, variables->>'orderId', fetched_at desc, id desc`);
  let orders = 0, txs = 0, versions = 0;
  const started = Date.now();
  for (let i = 0; i < rows.length; i += BATCH) {
    await inTx(db, async () => {
      for (const r of rows.slice(i, i + BATCH)) {
        const parsed = losslessParse(r.body) as { data?: { listOrderTransactions?: any[] } };
        const w = await writeOrderTransactions(db, [r.tenant_id, r.provider, r.store_id], r.order_id, r.id,
          parsed.data?.listOrderTransactions ?? [], null);
        orders++; txs += w.seen; versions += w.newVersions;
      }
    });
  }
  console.log(`Ham yanıttan yeniden kurulan sipariş: ${orders} | işlem: ${txs} | yeni sürüm: ${versions} | süre: ${((Date.now() - started) / 1000).toFixed(1)} sn | ikas'a istek: 0`);
  await db.end();
}
main().catch((e) => { console.error(`HATA: ${e instanceof Error ? (e.message || (e as any).code || e.name) : String(e)}`); process.exit(1); });
