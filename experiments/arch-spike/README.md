# Mimari deneme (arch-spike)

**Bu klasör ürün kodu değildir.** Seçilen yığında (TypeScript/Node.js + Python, [D-008](../../docs/DECISION-REGISTER.md#onaylı-kararlar)) mimarinin zor kısımlarını sınamak için kısa ömürlü denemedir. Öğrenilenler [ADR'ye](../../docs/ARCHITECTURE-HYPOTHESES.md#adr-d008-taslak) yazılır; ürün kodu ayrı ve temiz yazılır.

Kapsam ve geçme koşulları: [Mimari deneme](../../docs/ARCHITECTURE-HYPOTHESES.md#poc-d008) · Gerçek veri kuralları: [PILOT-SLICE §3.8](../../docs/PILOT-SLICE.md#gercek-veri) · Para: [para tipi sözleşmesi](../../docs/platform/foundation/LOCALIZATION-AND-ACCESSIBILITY.md#para-sozlesmesi) · Ajan kuralları: [AGENTS.md](AGENTS.md)

## Durum

| Parça | Durum |
|---|---|
| Klasör iskeleti, ortam şablonu, ajan kuralları | Hazır (4 Aralık 2026) |
| Sahte ikas sunucusu | Başlamadı |
| Veri çekme işçisi — gerçek mağaza, siparişler | İlk sürüm çalıştı (4 Aralık 2026): 5.513 sipariş, ham + sürümlü kayıt, tekrar çalıştırmada kopya yok. Bulgular: [ikas canlı gözlem](../../docs/integrations/commerce-platforms/IKAS.md#canli-gozlem-2026-12-04). Ürün fiyatları (635 ürün, 1.960 varyant) ve bütün siparişlerin (5.516) tahsilat işlemleri de okundu; sipariş ile tahsilat farkı tamamen açıklandı ([tam tahsilat](../../docs/integrations/commerce-platforms/IKAS.md#tam-tahsilat-2026-12-04)). |
| Veri çekme işçisi — dayanıklılık (4 Aralık 2026, dış denetim sonrası) | Yapıldı ve testli: istek zaman aşımı; ağ hatası, 408/425/429/5xx için üstel bekleme + jitter (Retry-After önceliği); 401'de tek token yenileme; sayfa/sipariş başına tek işlem (atomik yazım); aynı ham yanıtın tekrar yazılmaması; aynı `updatedAt` ile farklı içeriğin çakışma kaydına düşmesi; tahsilat `--all` için checkpoint ile kaldığı yerden devam; güncel durum görünümleri (`order_current`, `order_line_current`). Testler aşağıda. |
| Veri çekme işçisi — sürümleme ve ölçeklenen yazım (5 Aralık 2026, ikinci dış denetim sonrası) | Yapıldı ve testli: fiyat ve tahsilat için "güncel durum + değişince geçmiş satırı" (Kimball SCD Type 2) yapısı; A → B → A fiyat değişimi ve aynı işlemin düzeltme/durum değişimi artık doğru; `VOID`, silinmiş ve kaynakta artık dönmeyen işlem toplamlardan çıkar; sorgu metnine bağlı içerik özeti (alan eklemek sahte çakışma üretmez); sipariş, kalem, fiyat ve tahsilat yazımı sayfa/sipariş başına **sabit sayıda toplu SQL deyimi** (kayıt sayısıyla artmaz); tam tahsilat çekiminde tek çalıştırma kilidi; tahsilatların ikas'a istek gönderilmeden ham yanıttan yeniden kurulması (`src/reprocess-transactions.ts`, 5.516 sipariş 34 sn, toplamlar aynı). |
| Veri çekme işçisi — kenar durumlar (5 Aralık 2026, üçüncü dış denetim sonrası) | Yapıldı ve testli: ham içerik tek kopya, her alım ayrı **gözlem** (`raw_observation`) — A → B → A sırasında son durum doğru; tam tarihsel yeniden kurulum orijinal gözlem anlarını korur, `reprocessed_at` ve `norm_version` ayrı yazılır, tekrar çalıştırmak geçmişi çoğaltmaz; **sıra koruması** (eski gözlem güncel durumu geriye döndürmez); işlem listesi `null` gelirse hiçbir işlem kaynakta yok sayılmaz; kaynakta görünmeyen işlem toplamda kalır ve işaretlenir (D-029); mutabakat para birimi bazında (`order_payment_reconciliation`), farklı para birimi ayrıca işaretlenir; kanonik özet v2 (saat dilimi, ayırıcı ve boş değerden bağımsız); ham kayıt anahtarına API sürümü ve sorgu özeti, yazıma işlem kilidi; gövde bayt bayt okunur ve sınırda kesilir; sağlayıcı hata mesajında e-posta/uzun numara maskelenir; fiyat anahtarı para birimini içerir, SKU/ad değişimi güncellenir, eksiksiz taramada görülmeyen fiyat işaretlenir (API sayısı tutmazsa işaretlenmez); bütün okumalar tenant + sağlayıcı + mağaza kapsamında. Gerçek veride tahsilatlar 6.037 gözlemden yeniden kuruldu; toplamlar değişmedi. |
| Veri çekme işçisi — sahte sunucuyla sırasız olay, çok mağaza ve yük senaryoları | Başlamadı |
| Finans hesabı ve referans örnekler | Başlamadı |
| API ve izolasyon testleri | Başlamadı |
| Python işçisi | Başlamadı |
| Yük testi (yalnız sahte sunucuyla) | Başlamadı |

## İki veri kaynağı

| Kaynak | Ne için | Not |
|---|---|---|
| **Gerçek ikas mağazası** (kullanıcının kendi mağazası, 4 Aralık 2026 onayı) | Gerçek alan biçimleri, tutar doğruluğu, sayfalama ve sürüm davranışı | Bu ürün için ayrı, **salt okunur** özel uygulama. Gerçek ikas API'sine **yük testi yapılmaz**; mağazanın istek sınırı tüketilmez. |
| **Sahte ikas sunucusu** | 429, tekrar ve sırasız olay, kesinti, çok sayıda mağaza ve yük senaryoları | Resmî v2 şemasına göre sentetik veri; gerçek veri içermez. |

## Klasörler

| Klasör | İçerik |
|---|---|
| `contracts/` | Ortak tipler (para, kimlik, işletme bağlamı, hata kodu) ve API/iş sözleşmeleri; TypeScript ve Python tipleri buradan üretilir |
| `services/mock-ikas/` | Sahte ikas GraphQL sunucusu (TypeScript) |
| `services/ingest/` | Veri çekme işçisi (TypeScript) |
| `services/api/` | Ürün API'si ve finans hesabı (TypeScript) |
| `workers/compute/` | Python hesaplama işçisi |
| `load/` | Yük senaryoları ve ölçüm çıktıları |

## Çalıştırma ön koşulları

- Node.js (kurulu: 24), pnpm (kurulu), Python ve uv (kurulu), Docker (kurulu).
- **Docker Desktop açık olmalı** — 4 Aralık 2026 kontrolünde Docker motoru çalışmıyordu.
- `.env.example` dosyasını `.env` adıyla kopyalayıp **kendiniz** doldurun. `.env` git'e girmez; içeriği sohbete, belgeye veya loga yazılmaz.

```
cp .env.example .env
docker compose up -d
```

## Testler

Gerçek ikas'a istek göndermez; yerel sahte HTTP sunucusu kullanır. Veritabanı testi gerçek verinin olduğu veritabanına değil, her çalıştırmada baştan kurulan `arch_spike_test` veritabanına yazar; bu veritabanı yalnız yerel sunucuda (localhost) kurulabilir.

```
cd services/ingest
node --test test/ikas-client.test.ts                          # 16 test — istemci: zaman aşımı, tekrar, 401, kalıcı hata, 400 mesajı, uzun Retry-After, yanıt boyutu (Content-Length'siz ve çok baytlı), mesaj maskeleme, kayıpsız sayı
node --env-file=../../.env --test test/ingest-db.test.ts      # 17 test — veritabanı: tekrar aktarım, çakışma, sürüm, atomiklik, checkpoint, fiyat A→B→A, tahsilat sürümleri, kilit, sorgu değişikliği, ham veriden A→B→A yeniden kurulum, null liste, çoklu para birimi, saat dilimi/ayırıcı, sırasız gözlem, fiyat para birimi/ad/kaybolma, eksik sayfada işaretlememe
```

**Sorgu kuralı:** Sipariş sayısı ve durumu `order_current` / `order_line_current` görünümünden; net tahsilat, geri ödeme ve iptal `payment_transaction_current` görünümünden (silinmiş ve kaynakta olmayan hariç) okunur ([D-029](../../docs/DECISION-REGISTER.md#onaylı-kararlar), [finansal sözlük](../../docs/discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#finansal-terimler)). Güncel fiyat `variant_price_current` görünümündedir. `*_version` ve `*_observation` tabloları tarihçedir; doğrudan toplanırsa aynı kayıt birden çok kez sayılır.

**Bilinen sınırlar (bilinçli, deneme kapsamı):**
- Kiracı kimliği sabittir (`pilot-1`); ürün kodunda güvenilir sunucu bağlamından gelir.
- Hız sınırı süreç içidir; aynı mağazaya iki farklı betik aynı anda çalışırsa sınır birlikte aşılabilir (tam tahsilat çekiminin kendi kopyası kilitle engellenir).
- `--all` bir ilk tam aktarım (backfill) aracıdır: başladığı andaki sipariş kümesini işler. Kesinti sırasında gelen sipariş veya işlenmiş siparişe sonradan eklenen iade bu çalıştırmada alınmaz; bunları artımlı eşitleme yakalar (henüz yok, T2).
- Ölçekte darboğaz veritabanı değil ikas'tır: tahsilat sipariş başına ayrı istek ister (5.516 sipariş ≈ 26 dk). Veritabanı yazımı sayfa/sipariş başına sabit sayıda deyimdir.
- `Retry-After` 60 saniyeyi aşarsa iş beklemeden durur; ertelenerek yeniden çalıştırılması iş kuyruğu işidir (D-028, T1).
- Sipariş aktarımı sayfa numarası + `updatedAt` sıralamasıyla yapılır. Aktarım sırasında güncellenen bir sipariş sayfa sınırını kaydırıp başka bir siparişin atlanmasına yol açabilir; bu yüzden sayfa numarası checkpoint olarak kullanılmaz ve her çalıştırma sonunda API sayısı karşılaştırılır. Artımlı aktarım (örtüşen zaman penceresi + mutabakat) ürün öncesi işidir.
- Hash sütunundan önce yazılmış sipariş sürümlerinin hash'i sonraki ilk gözlemden doldurulur; o kayıtlar için önceki içeriğin hash'i bilinmez.
- 4 Aralık 2026'dan önceki çalıştırmalarda aynı sayfanın ham yanıtı birden çok kez yazıldı (yaklaşık 4 kopya); silinmedi, normalize kayıtlar bunlara bağlıdır.
- Ham yanıt tekrarını önleme **sayfa düzeyinde kısmen etkili**: gerçek mağazada 2 yeni sipariş gelince 111 sayfanın hiçbiri yeniden kullanılmadı, çünkü her sayfa toplam sipariş sayısını (`count`) da taşıyor. Aynı yanıtın tekrarında (ör. tahsilat sorgusu) çalışır. Kalıcı çözüm ham kaydı sipariş başına (içerik hash'iyle) tutmak ve sayfa zarfını ayrı saklamaktır; artımlı aktarımla birlikte yapılır ([T2](../../docs/wiki/01_Project/Open_Questions.md#teknik-belirsizlikler)).

## Kaynak adresler (sır değildir)

- Token: `https://api.myikas.com/api/admin/oauth/token` (`client_credentials`)
- GraphQL v2: `https://api.myikas.com/api/v2/admin/graphql`
- Ayrıntı: [ikas entegrasyon sözleşmesi](../../docs/integrations/commerce-platforms/IKAS.md#2-resmî-kaynak-ve-sürüm-kaydı)
