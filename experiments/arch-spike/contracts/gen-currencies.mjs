// Para birimi listesini ve küçük birim basamaklarını TEK KAYNAKTAN üretir (TS ve Python aynı dosyaları okur).
// Kaynak: Node'un ICU/CLDR verisi (Intl). DİKKAT: CLDR basamakları ISO 4217 "minor unit" değeriyle her zaman aynı değildir
// (ör. IQD: CLDR 0, ISO 4217 listesinde 3 olarak bilinir — resmî listeyle doğrulanmadı). Ürün kodundan önce resmî ISO 4217
// listesiyle karşılaştırılmalıdır (Open_Questions T15). Çalıştırma: node contracts/gen-currencies.mjs
import { writeFileSync } from "node:fs";
const codes = Intl.supportedValuesOf("currency").filter((c) => /^[A-Z]{3}$/.test(c)).sort();
const digits = Object.fromEntries(codes.map((c) => [c,
  new Intl.NumberFormat("en", { style: "currency", currency: c }).resolvedOptions().maximumFractionDigits]));
const source = `CLDR ${process.versions.cldr} (Node ICU ${process.versions.icu})`;
writeFileSync(new URL("./currency.schema.json", import.meta.url), JSON.stringify({
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "currency.schema.json",
  title: "CurrencyCode",
  description: `ISO 4217 alfabetik para birimi kodu (büyük harf). Liste kaynağı: ${source}. Üretildi: gen-currencies.mjs; elle düzenlenmez.`,
  type: "string",
  enum: codes,
}, null, 2) + "\n");
// Yuvarlamaya izin verilen para birimleri elle onaylanır (T15 kapanana kadar yalnız pilotta kullanılanlar).
const PILOT_ROUNDING = ["TRY", "USD", "EUR", "JPY", "KWD"];
writeFileSync(new URL("./currency-minor-units.json", import.meta.url), JSON.stringify({
  kaynak: source,
  not: "Küçük birim basamağı (yuvarlama ölçeği). CLDR değeridir; ISO 4217 ile farklılık T15'te doğrulanacak. Yuvarlama yalnız 'pilot_yuvarlama_izinli' listesindeki para birimlerinde yapılır; diğerleri T15 (resmî ISO 4217 listesiyle karşılaştırma) kapanana kadar reddedilir, çünkü CLDR basamağı ISO'dan farklıysa yuvarlama sessizce yanlış ölçeğe yapılır.",
  basamak: digits,
  pilot_yuvarlama_izinli: PILOT_ROUNDING,
}, null, 2) + "\n");
console.log(`${codes.length} para birimi yazıldı (${source}).`);
