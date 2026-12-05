// Altın referans kontrolü (AGENTS.md "Kod doğrulama güvenceleri", madde 2).
//
// Gerçek veriyle doğrulanmış toplamlar, sabit bir BİLGİ KESİTİ anına göre ("o an sistem ne biliyordu?") hesaplanır ve
// golden/totals.json ile karşılaştırılır. Kesit sabit olduğu için mağazaya sonradan gelen siparişler sonucu değiştirmez;
// sonucu yalnız KOD değişikliği (normalizasyon, sürümleme, yeniden kurulum, toplama kuralı) değiştirebilir.
// Dosyada yalnız toplam sayılar vardır; kişisel veri, kimlik veya ham yanıt yoktur.
//
// Kullanım:  node --env-file=../../.env src/golden-check.ts              → karşılaştır; fark varsa çıkış kodu 1
//            node --env-file=../../.env src/golden-check.ts --update --reason "gerekçe"
//            (yalnız bilinçli kural değişikliğinde; gerekçe ve kullanıcı onayı commit mesajına da yazılır)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import pg from "pg";

// GOLDEN_FILE yalnız kontrolün kendisini sınamak için (ör. bilerek bozulmuş bir kopya); normalde verilmez.
const FILE = process.env.GOLDEN_FILE ? pathToFileURL(process.env.GOLDEN_FILE) : new URL("../golden/totals.json", import.meta.url);
const DEFAULT_CUTOFF = "2026-12-04 21:00:00+00"; // tam tahsilat çekimi (20:45 UTC) tamamlandıktan sonra

async function compute(db: pg.Client, cutoff: string): Promise<Record<string, string>> {
  const r = await db.query(
    `with o as (
       select distinct on (tenant_id, provider, store_id, source_order_id) *
       from order_version where learned_at <= $1::timestamptz
       -- order_current ile aynı kural (kaynağın son sürümü); (sipariş, updatedAt) birincil anahtar olduğundan eşitlik olmaz,
       -- yine de sıra açık ve kesin tutulur.
       order by tenant_id, provider, store_id, source_order_id, source_updated_at desc nulls last, learned_at desc),
     v as (
       select distinct on (tenant_id, provider, store_id, source_transaction_id) *
       from payment_transaction_version where learned_at <= $1::timestamptz
       order by tenant_id, provider, store_id, source_transaction_id, learned_at desc, id desc),
     t as (
       select tenant_id, provider, store_id, source_order_id, currency_code,
         sum(amount) filter (where type = 'SALE'   and status = 'SUCCESS' and not coalesce(deleted, false)) as brut,
         sum(amount) filter (where type = 'REFUND' and status = 'SUCCESS' and not coalesce(deleted, false)) as iade,
         sum(amount) filter (where type = 'VOID'   and status = 'SUCCESS' and not coalesce(deleted, false)) as iptal
       from v group by 1, 2, 3, 4, 5),
     -- Karşılaştırma yalnız AYNI para biriminde yapılır (mutabakat görünümüyle aynı kural); siparişin para biriminden farklı
     -- tahsilat ayrıca sayılır. Böylece çok para birimli siparişte sayımlar çift olmaz.
     m as (
       select o.*, coalesce(t.brut, 0) as brut, coalesce(t.iade, 0) as iade, coalesce(t.iptal, 0) as iptal,
              t.source_order_id is not null as has_tx
       from o left join t on t.tenant_id = o.tenant_id and t.provider = o.provider and t.store_id = o.store_id
                          and t.source_order_id = o.source_order_id and t.currency_code = o.currency_code),
     x as (
       select count(*) as n from t join o on t.tenant_id = o.tenant_id and t.provider = o.provider and t.store_id = o.store_id
                                       and t.source_order_id = o.source_order_id and t.currency_code is distinct from o.currency_code)
     select
       (select count(*) from o)::text as siparis,
       (select sum(total_final_price) from o)::text as siparis_toplam,
       (select sum(net_total_final_price) from o)::text as ikas_net_toplam,
       (select count(*) from v)::text as islem,
       (select count(*) from payment_transaction_version where learned_at <= $1::timestamptz)::text as islem_surum,
       (select count(*) from v where absent_from_source)::text as kaynakta_gorunmeyen,
       (select string_agg(distinct currency_code, ',') from v)::text as para_birimleri,
       (select sum(brut) from m where has_tx)::text as brut_tahsilat,
       (select sum(iade) from m where has_tx)::text as geri_odeme,
       (select sum(iptal) from m where has_tx)::text as iptal,
       (select sum(brut - iade - iptal) from m where has_tx)::text as net_tahsilat,
       (select count(*) from m where not has_tx)::text as islemsiz_siparis,
       (select n from x)::text as farkli_para_birimli_tahsilat,
       (select count(*) from m where has_tx and round(brut, 2) = round(total_final_price, 2))::text as brut_eq_siparis_toplam,
       (select count(*) from m where has_tx and round(brut - iade - iptal, 2) <> round(net_total_final_price, 2))::text as uyusmayan,
       (select count(*) from variant_price_observation where first_observed_at <= $1::timestamptz)::text as fiyat_gozlem`,
    [cutoff],
  );
  // Sayılar ölçeği kırpılmış metin olarak karşılaştırılır (100 = 100.00); para hiçbir zaman float'a çevrilmez.
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(r.rows[0])) out[k] = v == null ? "null" : String(v).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
  return out;
}

async function main() {
  const update = process.argv.includes("--update");
  const reasonIdx = process.argv.indexOf("--reason");
  const reason = reasonIdx > 0 ? process.argv[reasonIdx + 1] : undefined;
  const golden = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : null;
  const cutoff: string = golden?.kesit ?? DEFAULT_CUTOFF;
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL yok: --env-file=../../.env ile çalıştırın (yanlış veritabanına bağlanmamak için)");
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  const now = await compute(db, cutoff);
  await db.end();

  if (update) {
    if (!reason) throw new Error("--update için --reason \"gerekçe\" zorunlu");
    writeFileSync(FILE, JSON.stringify({ kesit: cutoff, guncellendi: new Date().toISOString(), gerekce: reason, toplamlar: now }, null, 2) + "\n");
    console.log(`Altın referans yazıldı (kesit ${cutoff}). Gerekçe: ${reason}`);
    return;
  }
  if (!golden) throw new Error("golden/totals.json yok; ilk kez --update --reason ile oluşturun");
  const diffs = Object.keys({ ...golden.toplamlar, ...now })
    .filter((k) => golden.toplamlar[k] !== now[k])
    .map((k) => `  ${k}: referans ${golden.toplamlar[k] ?? "(yok)"} → şimdi ${now[k] ?? "(yok)"}`);
  if (diffs.length) {
    console.error(`ALTIN REFERANS FARKI (kesit ${cutoff}):\n${diffs.join("\n")}`);
    process.exit(1);
  }
  console.log(`Altın referans tuttu: ${Object.keys(now).length} toplam, kesit ${cutoff}.`);
}
main().catch((e) => { console.error(`HATA: ${e instanceof Error ? e.message : String(e)}`); process.exit(1); });
