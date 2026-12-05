// Seçili siparişlerin tahsilat işlemlerini salt okunur çeker.
// Kart numarasına ait veri (BIN, son dört hane) ve iade gerekçesi metni sorguya HİÇ eklenmez.
// Kart markası, kart tipi, kart ailesi ve banka adı analiz için alınır.
// Kapsam: net tutarı farklı/iadeli/ödeme durumu olağan dışı siparişlerin hepsi + rastgele 300 olağan sipariş.
// Her sipariş tek işlemde yazılır (ham yanıt + tahsilatlar + checkpoint). --all kesilirse yeniden çalıştırınca
// checkpoint'ten devam eder; checkpoint yalnız verinin yazıldığı işlemle birlikte ilerler. --restart baştan başlatır.
// Sınır: --all bir İLK TAM AKTARIM (backfill) aracıdır; başladığı andaki sipariş kümesini kimlik sırasıyla işler.
// Kesinti sırasında gelen yeni sipariş veya işlenmiş siparişe sonradan eklenen iade bu çalıştırmada alınmaz;
// bunları sürekli artımlı eşitleme yakalar (henüz yok: Open_Questions T2). Aynı akışta iki çalıştırma kilitle engellenir.
// Sürümleme ve tekrar sayım kuralı: tx-store.ts.
import pg from "pg";
import { gql, sanitizeMessage } from "./ikas.ts";
import { ensureRawSchema, inTx, saveRaw, sha256 } from "./db.ts";
import { ensureTxSchema, writeOrderTransactions } from "./tx-store.ts";

const TENANT_ID = "pilot-1", PROVIDER = "ikas", SAMPLE = 300;
const QUERY = `query($id:String!) { listOrderTransactions(orderId:$id) {
  id orderId type status amount currencyCode createdAt processedAt deleted
  paymentGatewayCode paymentGatewayName paymentMethod
  paymentMethodDetail { paymentMethodName cardAssociation cardType cardFamily bankName installment { installmentCount installmentPrice originalRate rate totalPrice } }
  lineItems { id quantity price finalPrice }
} }`;
// Sorgu metninin özeti: sorguya alan eklenince içerik özetleri farklı "projeksiyon"dan geldiği bilinir.
const QUERY_SHA = sha256(QUERY).slice(0, 16);

async function main() {
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  await ensureRawSchema(db);
  await db.query(`
    create table if not exists ingest_checkpoint (
      tenant_id text not null, provider text not null, store_id text not null, stream text not null,
      status text not null, last_key text, started_at timestamptz not null, updated_at timestamptz not null,
      primary key (tenant_id, provider, store_id, stream)
    );`);
  await ensureTxSchema(db);
  const storeId: string = (await gql(`{ getMerchant { id } }`)).data?.getMerchant?.id;
  // Komut satırında sipariş numarası verilirse yalnız o siparişler işlenir (ör. 5640 6483).
  // --all: bütün siparişler (en güncel sürüm). İstek aralığı nedeniyle 5.500 siparişte ~25 dakika sürer.
  const all = process.argv.includes("--all");
  const restart = process.argv.includes("--restart");
  const wanted = process.argv.slice(2).filter((s) => !s.startsWith("--")).map((s) => s.replace(/^#/, ""));
  const STREAM = "order_transactions_all";
  const cpKey = [TENANT_ID, PROVIDER, storeId, STREAM];
  let resumeAfter = "";
  if (all) {
    // Aynı mağaza + akış için tek çalıştırma: oturum kilidi (bağlantı kapanınca bırakılır).
    const lock = await db.query(`select pg_try_advisory_lock(hashtextextended($1, 0)) as ok`, [cpKey.join("|")]);
    if (!lock.rows[0].ok) throw new Error("Bu mağaza ve akış için başka bir çalıştırma sürüyor; ikinci çalıştırma başlatılmadı.");
    const cp = await db.query(
      `select status, last_key from ingest_checkpoint where tenant_id=$1 and provider=$2 and store_id=$3 and stream=$4`, cpKey);
    if (!restart && cp.rows[0]?.status === "running" && cp.rows[0].last_key) {
      resumeAfter = cp.rows[0].last_key;
      console.log("Yarım kalan çalıştırma bulundu; checkpoint'ten devam ediliyor.");
    } else {
      await db.query(
        `insert into ingest_checkpoint values ($1,$2,$3,$4,'running',null,now(),now())
         on conflict (tenant_id, provider, store_id, stream)
         do update set status='running', last_key=null, started_at=now(), updated_at=now()`, cpKey);
    }
  }
  const { rows } = all
    ? await db.query(`select source_order_id from order_current where tenant_id=$2 and provider=$3 and store_id=$4
                      and source_order_id > $1 order by source_order_id`, [resumeAfter, TENANT_ID, PROVIDER, storeId])
    : wanted.length
    ? await db.query(`select source_order_id from order_current where tenant_id=$2 and provider=$3 and store_id=$4
                      and order_number = any($1)`, [wanted, TENANT_ID, PROVIDER, storeId])
    : await db.query(`
    with latest as (select * from order_current where tenant_id=$2 and provider=$3 and store_id=$4),
    special as (select source_order_id from latest
                where net_total_final_price <> total_final_price or status <> 'CREATED' or payment_status <> 'PAID'),
    normal as (select source_order_id from latest where source_order_id not in (select source_order_id from special)
               order by md5(source_order_id) limit $1)
    select source_order_id, 'ozel' as grup from special union all select source_order_id, 'ornek' from normal`,
      [SAMPLE, TENANT_ID, PROVIDER, storeId]);
  let orders = 0, txs = 0, inserted = 0, rawReused = 0, absent = 0;
  const started = Date.now();
  for (const { source_order_id: orderId } of rows) {
    const r = await gql(QUERY, { id: orderId });
    if (r.errors) throw new Error(`listOrderTransactions hatası: ${sanitizeMessage(r.errors.map((e) => e.message).join("; "))}`);
    await inTx(db, async () => {
      const raw = await saveRaw(db, { tenantId: TENANT_ID, provider: PROVIDER, storeId, queryName: "listOrderTransactions",
        variables: { orderId }, apiVersion: "v2", body: r.rawText, querySha: QUERY_SHA, observedAt: r.receivedAt });
      if (raw.reused) rawReused++;
      const list = r.data?.listOrderTransactions;
      // Liste yok (null/eksik) ile geçerli boş liste farklıdır: liste yoksa hiçbir işlem "kaynakta yok" sayılmaz, çalıştırma durur.
      if (!Array.isArray(list)) throw new Error(`Sipariş ${orderId} için işlem listesi gelmedi (null); kaynakta yok işaretlemesi yapılmadı`);
      const w = await writeOrderTransactions(db, [TENANT_ID, PROVIDER, storeId], orderId, raw, list,
        { querySha: QUERY_SHA, reprocessed: false });
      txs += w.seen; inserted += w.newVersions; absent += w.absent;
      if (all) {
        await db.query(`update ingest_checkpoint set last_key=$5, updated_at=now()
                        where tenant_id=$1 and provider=$2 and store_id=$3 and stream=$4`, [...cpKey, orderId]);
      }
    });
    orders++;
  }
  if (all) {
    await db.query(`update ingest_checkpoint set status='done', updated_at=now()
                    where tenant_id=$1 and provider=$2 and store_id=$3 and stream=$4`, cpKey);
  }
  console.log(`Sipariş: ${orders} | işlem: ${txs} | yeni işlem sürümü: ${inserted} | kaynakta artık olmayan: ${absent} | aynı olduğu için yeniden yazılmayan ham yanıt: ${rawReused} | süre: ${((Date.now() - started) / 1000).toFixed(1)} sn`);
  await db.end();
}
if (import.meta.main) main().catch((e) => { console.error(`HATA: ${e instanceof Error ? (e.message || (e as any).code || e.name) : String(e)}`); process.exit(1); });
