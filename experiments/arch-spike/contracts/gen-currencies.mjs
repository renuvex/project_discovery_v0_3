// Para birimi sözleşmesini TEK KAYNAKTAN üretir: contracts/iso4217.json (resmî ISO 4217 anlık görüntüsü; kullanıcı kararı,
// 5 Aralık 2026, D-032). TS ve Python aynı üretilmiş dosyaları okur. CLDR (Intl) yalnız ekranda gösterim biçimi içindir;
// para birimi geçerliliği ve küçük birim basamağı için kullanılmaz (CLDR 15 para biriminde ISO'dan farklı çıktı).
// Kurallar:
//  - Geçerli para birimi kodu: ISO güncel listesinde basamağı olan kodlar + tarihsel kodlar (geçmiş kayıtlar için; ör. BGN, HRK).
//    Basamağı olmayan güncel kodlar (fon, metal, XTS test, XXX "para birimi yok") parasal tutar için geçerli DEĞİLDİR.
//  - Küçük birim basamağı (yuvarlama ölçeği) yalnız ISO güncel listesinden gelir; tarihsel kodların basamağı ISO'da yok,
//    bu yüzden onlarda yuvarlama "unverified_currency_scale" hatası verir.
// Çalıştırma: node contracts/gen-currencies.mjs
import { readFileSync, writeFileSync } from "node:fs";

const iso = JSON.parse(readFileSync(new URL("./iso4217.json", import.meta.url), "utf8"));
const current = Object.entries(iso.guncel).filter(([, d]) => Number.isInteger(d));
const historic = Object.keys(iso.tarihsel);
const codes = [...new Set([...current.map(([c]) => c), ...historic])].sort();
const source = `ISO 4217 (SIX) List One ${iso.liste_bir_yayin}, List Three ${iso.liste_uc_yayin}`;

writeFileSync(new URL("./currency.schema.json", import.meta.url), JSON.stringify({
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "currency.schema.json",
  title: "CurrencyCode",
  description: `ISO 4217 alfabetik para birimi kodu: güncel (basamağı olan) ve tarihsel kodlar. Kaynak: ${source}. Üretildi: gen-currencies.mjs; elle düzenlenmez.`,
  type: "string",
  enum: codes,
}, null, 2) + "\n");

writeFileSync(new URL("./currency-minor-units.json", import.meta.url), JSON.stringify({
  kaynak: source,
  not: "Küçük birim basamağı (yuvarlama ölçeği) yalnız ISO 4217 güncel listesinden. Tarihsel kodlar geçerli para birimidir ama basamakları ISO'da yoktur; onlarda yuvarlama reddedilir.",
  basamak: Object.fromEntries(current),
  tarihsel: Object.fromEntries(historic.map((c) => [c, iso.tarihsel[c]])),
}, null, 2) + "\n");

console.log(`${codes.length} geçerli kod (${current.length} güncel, ${historic.length} tarihsel) yazıldı — ${source}.`);
