// Tahsilat kayıtlarını ikas'a hiç istek göndermeden, saklanmış HAM yanıtlardan yeniden kurar (tam tarihsel replay).
// Her ham yanıtın her GÖZLEMİ (raw_observation) zaman sırasıyla işlenir: A → B → A sırasında son durum A olur ve
// geçmişte üç gözlem de orijinal gözlem anlarıyla yer alır. Sürümlere reprocessed_at ve norm_version ayrıca yazılır.
// Tekrar çalıştırmak geçmişi çoğaltmaz (aynı gözlem + aynı içerik bir kez yazılır).
// Çalıştırma: node --env-file=../../.env src/reprocess-transactions.ts
import pg from "pg";
import { parse as losslessParse } from "lossless-json";
import { ensureRawSchema, inTx } from "./db.ts";
import { ensureTxSchema, writeOrderTransactions } from "./tx-store.ts";

const BATCH = Number(process.env.REPROCESS_BATCH) || 200;

async function main() {
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  await ensureRawSchema(db);
  await ensureTxSchema(db);
  // Gözlemler belleğe toplu alınmaz: (gözlem anı, ham kayıt) sırasıyla parça parça okunur (keyset sayfalama).
  // Kesinti olursa yeniden çalıştırmak güvenlidir: aynı gözlem + aynı içerik geçmişe ikinci kez yazılmaz.
  let observations = 0, versions = 0, late = 0, skippedNull = 0;
  let after: { t: string; id: string } = { t: "1970-01-01 00:00:00+00", id: "0" };
  const started = Date.now();
  for (;;) {
    const { rows } = await db.query(
      `select r.id, r.tenant_id, r.provider, r.store_id, r.variables->>'orderId' as order_id, r.body, r.query_sha256,
              o.observed_at::text as observed_at -- metin: mikrosaniye korunur
       from raw_observation o join raw_provider_response r on r.id = o.raw_response_id
       where r.query_name = 'listOrderTransactions' and (o.observed_at, r.id) > ($1::timestamptz, $2::bigint)
       order by o.observed_at, r.id limit $3`, [after.t, after.id, BATCH]);
    if (rows.length === 0) break;
    await inTx(db, async () => {
      for (const r of rows) {
        const parsed = losslessParse(r.body) as { data?: { listOrderTransactions?: any[] | null } };
        const list = parsed.data?.listOrderTransactions;
        if (!Array.isArray(list)) { skippedNull++; continue; } // liste yok: kaybolma sayılmaz
        const w = await writeOrderTransactions(db, [r.tenant_id, r.provider, r.store_id], r.order_id,
          { id: r.id, observedAt: r.observed_at }, list, { querySha: r.query_sha256, reprocessed: true, noRebuild: true }); // gözlemler zaten zaman sırasıyla işleniyor
        observations++; versions += w.newVersions; late += w.late;
      }
    });
    const last = rows[rows.length - 1];
    after = { t: last.observed_at, id: last.id };
  }
  console.log(`Gözlem: ${observations} | yeni sürüm: ${versions} | geç gelen (durumu değiştirmeyen): ${late} | liste yok, atlandı: ${skippedNull} | süre: ${((Date.now() - started) / 1000).toFixed(1)} sn | ikas'a istek: 0`);
  await db.end();
}
main().catch((e) => { console.error(`HATA: ${e instanceof Error ? (e.message || (e as any).code || e.name) : String(e)}`); process.exit(1); });
