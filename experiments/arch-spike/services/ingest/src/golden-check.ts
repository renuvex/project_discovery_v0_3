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

// Toplamlar mutabakat görünümüyle AYNI fonksiyondan (reconciliation_asof) alınır. İki ayrı kırılım vardır:
// - "siparis.<para>.<ölçü>": SİPARİŞİN para birimine göre; her sipariş tam bir kez sayılır (tahsilatı nerede olursa olsun).
// - "tahsilat.<para>.<ölçü>": TAHSİLATIN para birimine göre; para birimi boş tahsilat "(yok)" grubunda kalır, hiçbir para
//   biriminin toplamına karışmaz. Para biriminden bağımsız sayımlar "genel.<ölçü>".
export async function compute(db: pg.Client, cutoff: string): Promise<Record<string, string>> {
  const perOrder = await db.query(
    `with r as (select * from reconciliation_asof($1::timestamptz)),
     o as (
       select tenant_id, provider, store_id, source_order_id, siparis_para_birimi as para,
         max(total_final_price) as total, max(net_total_final_price) as net,
         bool_or(durum = 'islem_yok') as yok, bool_or(durum = 'ayni_para_birimi') as ayni, bool_or(durum = 'farkli_para_birimi') as farkli,
         bool_or(durum = 'ayni_para_birimi' and round(brut, 2) = round(total_final_price, 2)) as brut_eq,
         bool_or(durum = 'ayni_para_birimi' and (net_tahsilat is null or net_total_final_price is null
                 or round(net_tahsilat, 2) <> round(net_total_final_price, 2))) as uyusmaz
       from r group by 1, 2, 3, 4, 5)
     select coalesce(para, '(yok)') as para, count(*) as siparis, sum(total) as siparis_toplam, sum(net) as ikas_net_toplam,
       count(*) filter (where yok) as islem_yok,
       count(*) filter (where farkli and not ayni) as yalniz_farkli_para_birimli,
       count(*) filter (where brut_eq) as brut_eq_siparis_toplam,
       count(*) filter (where uyusmaz or farkli) as uyusmayan -- başka para birimli tahsilatı olan sipariş sipariş para biriminde mutabık sayılamaz
     from o group by 1 order by 1`, [cutoff]);
  const perPayment = await db.query(
    `select coalesce(tahsilat_para_birimi, '(yok)') as para,
       count(*) filter (where durum = 'farkli_para_birimi') as siparisten_farkli,
       count(*) filter (where tutari_bilinmeyen > 0) as tutari_bilinmeyen_siparis,
       sum(brut) as brut_tahsilat, sum(iade) as geri_odeme, sum(iptal) as iptal, sum(net_tahsilat) as net_tahsilat,
       sum(gorunmeyen_islem) as kaynakta_gorunmeyen
     from reconciliation_asof($1::timestamptz) where durum <> 'islem_yok' group by 1 order by 1`, [cutoff]);
  const general = await db.query(
    `select (select count(*) from (select distinct on (tenant_id, provider, store_id, source_transaction_id) 1
              from payment_transaction_version where learned_at <= $1::timestamptz
              order by tenant_id, provider, store_id, source_transaction_id) x) as islem,
            (select count(*) from payment_transaction_version where learned_at <= $1::timestamptz) as islem_surum,
            (select count(*) from variant_price_observation where first_observed_at <= $1::timestamptz) as fiyat_gozlem`, [cutoff]);
  // Sayılar ölçeği kırpılmış metin olarak karşılaştırılır (100 = 100.00); para hiçbir zaman float'a çevrilmez.
  const norm = (v: unknown) => v == null ? "null" : String(v).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
  const out: Record<string, string> = {};
  for (const row of perOrder.rows) for (const [k, v] of Object.entries(row)) if (k !== "para") out[`siparis.${row.para}.${k}`] = norm(v);
  for (const row of perPayment.rows) for (const [k, v] of Object.entries(row)) if (k !== "para") out[`tahsilat.${row.para}.${k}`] = norm(v);
  for (const [k, v] of Object.entries(general.rows[0])) out[`genel.${k}`] = norm(v);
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
if (import.meta.main) main().catch((e) => { console.error(`HATA: ${e instanceof Error ? e.message : String(e)}`); process.exit(1); });
