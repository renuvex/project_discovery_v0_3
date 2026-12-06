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
| Veri çekme işçisi — sürümleme ve ölçeklenen yazım (5 Aralık 2026, ikinci dış denetim sonrası) | Yapıldı ve testli: fiyat ve tahsilat için "güncel durum + değişince geçmiş satırı" (Kimball SCD Type 2) yapısı; A → B → A fiyat değişimi ve aynı işlemin düzeltme/durum değişimi artık doğru; `VOID` net tahsilattan düşülür, kaynağın silindi dediği işlem toplamdan çıkar (5 Aralık'ta netleşen D-029'a göre kaynakta artık dönmeyen işlem ise toplamda kalır ve işaretlenir); sorgu metnine bağlı içerik özeti (alan eklemek sahte çakışma üretmez); sipariş, kalem, fiyat ve tahsilat yazımı sayfa/sipariş başına **sabit sayıda toplu SQL deyimi** (kayıt sayısıyla artmaz); tam tahsilat çekiminde tek çalıştırma kilidi; tahsilatların ikas'a istek gönderilmeden ham yanıttan yeniden kurulması (`src/reprocess-transactions.ts`, 5.516 sipariş 34 sn, toplamlar aynı). |
| Veri çekme işçisi — kenar durumlar (5 Aralık 2026, üçüncü dış denetim sonrası) | Yapıldı ve testli: ham içerik tek kopya, her alım ayrı **gözlem** (`raw_observation`) — A → B → A sırasında son durum doğru; tam tarihsel yeniden kurulum orijinal gözlem anlarını korur, `reprocessed_at` ve `norm_version` ayrı yazılır, tekrar çalıştırmak geçmişi çoğaltmaz; **sıra koruması** (eski gözlem güncel durumu geriye döndürmez); işlem listesi `null` gelirse hiçbir işlem kaynakta yok sayılmaz; kaynakta görünmeyen işlem toplamda kalır ve işaretlenir (D-029); mutabakat para birimi bazında (`order_payment_reconciliation`), farklı para birimi ayrıca işaretlenir; kanonik özet v2 (saat dilimi, ayırıcı ve boş değerden bağımsız); ham kayıt anahtarına API sürümü ve sorgu özeti, yazıma işlem kilidi; gövde bayt bayt okunur ve sınırda kesilir; sağlayıcı hata mesajında e-posta/uzun numara maskelenir; fiyat anahtarı para birimini içerir, SKU/ad değişimi güncellenir, eksiksiz taramada görülmeyen fiyat işaretlenir (API sayısı tutmazsa işaretlenmez); bütün okumalar tenant + sağlayıcı + mağaza kapsamında. Gerçek veride tahsilatlar 6.037 gözlemden yeniden kuruldu; toplamlar değişmedi. |
| Veri çekme işçisi — dördüncü denetim düzeltmeleri (5 Aralık 2026) | Yapıldı ve testli: gözlem anı = yanıtın **alındığı** an (veritabanına yazıldığı an değil; paralel işçide geç yazılan eski yanıt yeniyi ezmez); zaman damgaları mikrosaniye hassasiyetle taşınır; yeniden kurulum parça parça okur (bellek sınırlı) ve iki kez çalıştırıldığında geçmişe satır eklemez (geç gözlem kendi zamanındaki durumla karşılaştırılır); kaynakta görünmüyor işaretlemesi yalnız **farklı ürün kimliği** sayısı API toplamıyla tutarsa yapılır (A,B,B,D tuzağı); tutarı bilinmeyen başarılı işlem sıfır sayılmaz. Öz denetimde bulunan iki yerleşik hata da düzeltildi: milisaniye kırpması ve var olan görünüme sütun eklenememesi. Gerçek veride tahsilatlar iki kez yeniden kuruldu: 6.169 sürüm sabit, toplamlar aynı. |
| İP-1 para sözleşmesi ve yuvarlama (5 Aralık 2026) | **Geçti** (sentetik testler). Sözleşme v1 (`contracts/money.schema.json`, kanonik tutar, 28+18 basamak), para birimi listesi tek kaynaktan (`gen-currencies.mjs`; D-032 ile resmî ISO 4217 anlık görüntüsü `iso4217.json`), ortak referans örnekleri (`money-reference-cases.json`, koddan önce yazıldı). TS (`src/money.ts`, decimal.js 64 basamak, ajv) ve Python (`workers/compute`, Decimal 64 basamak, jsonschema) aynı sonucu ve aynı hata kodunu veriyor; PostgreSQL CHECK ile NaN/Infinity/sınır dışı değeri reddediyor. Bağımsız inceleme 7 sorun buldu (ör. `0x10`/`1_0` işlemeye girmesi, `1e99999999` girdisinin 25 sn kilitlemesi, iki dilin `0e…` girdisinde ayrışması); hepsi düzeltildi ve teste eklendi. |
| D-032 para kuralları (5 Aralık 2026) | Yapıldı ve testli (sentetik): para birimi ve küçük birim yalnız ISO 4217 anlık görüntüsünden (165 güncel + 129 tarihsel kod; tarihsel kodda ve fon/metal/test kodunda yuvarlama yok); sağlayıcının belgelediği küçük birim (`provider-minor-units.json`, Adyen CLP/CVE/IDR/ISK) ile `fromMinorUnits`/`toMinorUnits` — sığmayan tutar sessizce yuvarlanmaz, `scale_exceeded`; dış sistem sınırı için `roundToScale`; bağlam politikası `roundByPolicy` (`rounding-policies.json`; yalnız AB 1103/97 avro dönüşümü doğrulanmış, diğerleri D-004'e kadar `undecided_rounding_policy`). TS ve Python aynı referans örnekleri ve 3.000 rastgele gidiş-dönüşte aynı sonuç ve hata kodu. Bağımsız inceleme yanlış tutar veya sessiz yuvarlama bulmadı; iki dilin ayrıştığı 4 durum buldu (sağlayıcı `null`, metin olmayan sağlayıcı, ölçek `2.0`, kendi `toString` anahtarı olan nesnede ham `TypeError`) ve politikanın para birimine bağlı olmadığını gösterdi (`eur_ulusal_donusum` artık yalnız EUR; başka para biriminde `policy_currency_mismatch`). Hepsi düzeltildi ve teste eklendi; düzeltmeden sonra 40.231 çekişmeli ve rastgele durumda iki dil birebir aynı. |
| Geçmiş doğruluğu ve altın referans kapsamı (5 Aralık 2026, beşinci dış denetim sonrası) | Yapıldı ve testli (sentetik): geç gelen tahsilat gözlemi, siparişin ham gözlemlerinden zaman sırasıyla yeniden kurulumla işleniyor — dış denetimin t1 A / t3 A / t2 B senaryosu ve 60 rastgele senaryoluk özellik testi (kaybolma dahil, 500+ kontrol) "t anında değer" sorusunu doğru cevaplıyor; özellik testi, elle yazılan senaryoların yakalamadığı bir hatayı (işlem bilinmeden gelen kaybolma gözlemi) buldu. Mutabakat görünümü ve altın referans tek `reconciliation_asof` fonksiyonundan besleniyor; toplamlar para birimine göre ayrı, "işlem yok" ile "yalnız farklı para birimi" ayrı, tutarı bilinmeyen ayrıca sayılıyor. Altın referans yeni biçime gerekçesiyle geçirildi; eski 15 değerin TRY karşılıkları programla karşılaştırıldı, aynı. Fiyatta geç gözlem yaklaşık (T16). Bağımsız inceleme bu turun kendi değişikliğinde 2 orta önemli hata buldu (tamamı başka para biriminde tahsil edilen siparişin altın referanstan düşmesi; para birimi boş tahsilatın sipariş para birimine karışması) ve 5 düşük önemli madde; hepsi düzeltildi veya T16'ya yazıldı: sipariş ölçüleri siparişin, tahsilat ölçüleri tahsilatın para birimine göre sayılıyor; yeniden kurulum ham kaydı olmayan geçmişi silmiyor; sipariş başına kilit ve dizin eklendi. |
| İP-2 iş kuyruğu adayları (6 Aralık 2026) | Yapıldı ve testli (sentetik + yerel ölçüm): bizim iş tablomuz ve TS/Python'un aynen kullandığı SQL deyimleri; üç teslim katmanı — ince katman (`SKIP LOCKED` + iş koruyan kiracı adaleti), pgmq 1.13.2 (PostgreSQL lisansı), pg-boss 12.41.0 (MIT). (a), tekrar önleme, (c) ve deneme sınırı üç adayda geçti; (b) Python ince katman ve pgmq'da geçti, pg-boss'ta sınanmadı (resmî istemci yok; SQL veya HTTP proxy ile bağlanabilir); (d) sınananlar içinde yalnız ince katman karşıladı, 13 koşunun 12'sinde (pgmq/pg-boss FIFO; başarısız koşunun nedeni kanıtlanmadı); (e) ölçüldü; (f) eşit zaman damgası kuralı tahsilat yazımında tek ve belirlenimli hale getirildi. Üç bağımsız inceleme 4 önemli sorun buldu (sahipliğin yalnız işçi adıyla korunması, eşzamanlı alımda boşta kalan işçiler, üçlü eşitlikte geçmişin güncel durumla çelişmesi, yeniden denemelerin adaleti bozması); hepsi önce testle gösterildi, sonra düzeltildi. Sonuçlar ve sınırlar: [services/queue/README.md](services/queue/README.md). Teslim katmanı 6 Aralık 2026'da [D-033](../../docs/DECISION-REGISTER.md#onaylı-kararlar) ile onaylandı (ince katman, Faz 1). |
| Veri çekme işçisi — sahte sunucuyla sırasız olay, çok mağaza ve yük senaryoları | Başlamadı |
| Finans hesabı ve referans örnekler | Başlamadı |
| İP-3 işletme izolasyonu (6 Aralık 2026) | Yapıldı ve testli (sentetik, 19 test): `GET /o/{işletme}/orders`; işletme oturum ve üyelikten; başka işletme ve kayıtları olmayanla aynı 404; ikinci hat olarak satır güvenliği (RLS) kısıtlı giriş rolüyle, işletmesiz okuma hata verir. Bağımsız inceleme önemli bulgu bulmadı; küçük bulgular testle gösterilip düzeltildi. Sonuçlar ve sınırlar: [services/api/README.md](services/api/README.md). 7 Aralık 2026: T4 araştırması için İP-3'ün sınamadığı veritabanı yolları ayrı 11 testle sınandı (İP-3 değişmedi). |
| İP-4 Python hesaplama işçisi (6 Aralık 2026) | Yapıldı ve testli (sentetik, 8 test): Python işçisi ince katmandan iş alır, sözleşmeden üretilen tiplerle `Decimal` hesabı yapar (işletme × yerel gün × para birimi net tahsilat), yalnız kendi tablosuna yazar; SQL referansıyla birebir aynı (25 rastgele veri kümesi dahil); para birimleri ayrı; tutarı bilinmeyen sıfır sayılmaz; işçi rolü finansal tablolara ve iş tanımına yazamaz. İnceleme 2 önemli bulgu buldu (eski veriyi okumuş hesabın yeni sonucu ezmesi, işçi rolünün iş tablosunun her sütununu değiştirebilmesi); önce testle gösterilip düzeltildi; ikinci incelemenin bulduğu temizlik bekletmesi de düzeltildi. Sonuçlar ve sınırlar: [workers/compute/README.md](workers/compute/README.md). |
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
| `services/queue/` | İş kuyruğu karşılaştırması (İP-2): iş tablosu, ortak SQL deyimleri, üç teslim katmanı, ölçümler; ayrı `queue-postgres` kapsayıcısında (5433) yalnız sentetik veri |
| `services/api/` | İP-3 işletme izolasyonu: küçük okuma API'si, oturum, satır güvenliği; ayrı `queue-postgres` kapsayıcısında (5433) yalnız sentetik veri |
| `workers/compute/` | Python hesaplama işçisi: para sözleşmesi (İP-1), kuyruk işçisi (İP-2 (b)), İP-4 net tahsilat hesabı |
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
node --env-file=../../.env --test test/money.test.ts         # 11 test — para: kanonik tutar, hata kodları, TS→PostgreSQL→Python→TS zinciri, 10.000 yuvarlama, D-032 küçük birim/ölçek/politika, tip güncelliği
(cd ../../workers/compute && uv run pytest -q tests_money.py)  # 138 test — Python tarafı, aynı referans örnekleri
node --env-file=../../.env --test test/tx-concurrency.test.ts # 3 test — İP-2 (f): eşit gözlem anında ham kayıt kimliği kuralı (canlı yazım, yeniden kurulum, mutabakat), üçlü eşitlik, iki bağlantıyla eşzamanlı yazma
node --env-file=../../.env --test test/ingest-db.test.ts      # 26 test — veritabanı: yalnız farklı para birimli sipariş ve para birimi boş tahsilat, güvenli yeniden kurulum;  sırasız A→B→A geçmişi, geçmiş doğruluğu özellik testi, para birimi ayrımlı mutabakat;  paralel işçi gecikmesi, dolu tabloda ve iki kez yeniden kurulum, tutarı bilinmeyen işlem, tekrarlı sayfa; tekrar aktarım, çakışma, sürüm, atomiklik, checkpoint, fiyat A→B→A, tahsilat sürümleri, kilit, sorgu değişikliği, ham veriden A→B→A yeniden kurulum, null liste, çoklu para birimi, saat dilimi/ayırıcı, sırasız gözlem, fiyat para birimi/ad/kaybolma, eksik sayfada işaretlememe
cd ../queue                                                   # İP-2, ayrı queue-postgres kapsayıcısı (5433), yalnız sentetik veri
node --env-file=../../.env --test test/job-contract.test.ts test/fairness.test.ts test/python-worker.test.ts   # 30 test — iş sözleşmesi × 3 aday, ince katman adaleti, Python işçisi
(cd ../../workers/compute && uv run --env-file ../../.env pytest -q tests_net_collection.py)   # 8 test — İP-4 Python hesaplama işçisi
cd ../api                                                     # İP-3, aynı ayrı kapsayıcı, yalnız sentetik veri
node --env-file=../../.env --test test/isolation.test.ts      # 19 test — işletme izolasyonu: HTTP katmanı ve satır güvenliği
node --env-file=../../.env --test test/isolation-paths.test.ts # 11 test — T4 araştırması: yazma, yabancı anahtar, görünüm, istatistik, katalog denetimi
```

**Altın referans (gerçek veri, toplam düzeyinde):** `node --env-file=../../.env src/golden-check.ts`. Sabit bir bilgi kesitinde (4 Aralık 2026 21:00 UTC: "o an sistem ne biliyordu?") mutabakat görünümüyle aynı fonksiyondan (`reconciliation_asof`), 17 toplamı (14'ü para birimine göre ayrı, 3'ü genel sayım) [golden/totals.json](services/ingest/golden/totals.json) ile karşılaştırır; tek kuruş fark varsa çıkış kodu 1 verir. Kesit sabit olduğu için mağazaya sonradan gelen veri sonucu değiştirmez, yalnız kod değişikliği değiştirir. Her kod değişikliğinden sonra çalıştırılır. Referans yalnız bilinçli kural değişikliğinde `--update --reason "…"` ile ve kullanıcı onayıyla güncellenir. **Altın referans tutarlılık kanıtıdır, tek başına doğruluk kanıtı değildir:** mutabakat görünümüyle aynı fonksiyonu kullandığı için "kod değişince rakam değişti mi" sorusunu yakalar, rakamın doğru olduğunu kanıtlamaz. Bağımsız kanıtlar ayrıca sürdürülür: `ingest-db.test.ts` içindeki elle yazılmış beklenen sonuçlu sentetik testler (dosyadaki bazı mutabakat testleri ise iki yolun birbirini tutup tutmadığını sınar, bağımsız değildir), kullanıcının 10 siparişi panelle karşılaştırması ve ikas net toplamıyla farkın tamamen açıklanması ([ikas](../../docs/integrations/commerce-platforms/IKAS.md#tam-tahsilat-2026-12-04)). Tutarlar kayıpsız saklanan kaynak toplamlarıdır (ör. ikas ondalık kusuru nedeniyle `244386.3999999999998`); kontrol yuvarlama veya hassasiyet kaybını da yakalar. 5 Aralık 2026'da bozulmuş bir kopyayla sınandı: bir kuruşluk fark yakalandı.

**Sorgu kuralı:** Sipariş sayısı ve durumu `order_current` / `order_line_current` görünümünden; net tahsilat, geri ödeme ve iptal `payment_transaction_current` görünümünden (kaynağın silindi dediği hariç; kaynakta görünmeyen işlem toplamda kalır ve ayrıca sayılır; tutarı bilinmeyen başarılı işlem varsa o siparişin tutarı "bilinmiyor" olur) okunur ([D-029](../../docs/DECISION-REGISTER.md#onaylı-kararlar), [finansal sözlük](../../docs/discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#finansal-terimler)). Güncel fiyat `variant_price_current` görünümündedir. `*_version` ve `*_observation` tabloları tarihçedir; doğrudan toplanırsa aynı kayıt birden çok kez sayılır.

**Bilinen sınırlar (bilinçli, deneme kapsamı):**
- Kiracı kimliği sabittir (`pilot-1`); ürün kodunda güvenilir sunucu bağlamından gelir.
- Geçmiş kesiti gözlem anına (`learned_at`) göredir; sürüm tablolarında ayrı kayıt anı yoktur ve altın referans kiracı/mağaza/veri sürümüyle sabitlenmemiştir (tek kiracı, tek mağaza). Ürün kodundaki şart: [T16 (4)](../../docs/wiki/01_Project/Open_Questions.md#teknik-belirsizlikler).
- Hız sınırı süreç içidir; aynı mağazaya iki farklı betik aynı anda çalışırsa sınır birlikte aşılabilir (tam tahsilat çekiminin kendi kopyası kilitle engellenir).
- `--all` bir ilk tam aktarım (backfill) aracıdır: başladığı andaki sipariş kümesini işler. Kesinti sırasında gelen sipariş veya işlenmiş siparişe sonradan eklenen iade bu çalıştırmada alınmaz; bunları artımlı eşitleme yakalar (henüz yok, T2).
- Ölçekte darboğaz veritabanı değil ikas'tır: tahsilat sipariş başına ayrı istek ister (5.516 sipariş ≈ 26 dk). Veritabanı yazımı sayfa/sipariş başına sabit sayıda deyimdir.
- `Retry-After` 60 saniyeyi aşarsa iş beklemeden durur; ertelenerek yeniden çalıştırılması iş kuyruğu işidir (D-028, T1).
- Sipariş aktarımı sayfa numarası + `updatedAt` sıralamasıyla yapılır. Aktarım sırasında güncellenen bir sipariş sayfa sınırını kaydırıp başka bir siparişin atlanmasına yol açabilir; bu yüzden sayfa numarası checkpoint olarak kullanılmaz ve her çalıştırma sonunda API sayısı karşılaştırılır. Artımlı aktarım (örtüşen zaman penceresi + mutabakat) ürün öncesi işidir.
- Hash sütunundan önce yazılmış sipariş sürümlerinin hash'i sonraki ilk gözlemden doldurulur; o kayıtlar için önceki içeriğin hash'i bilinmez.
- 4 Aralık 2026'dan önceki çalıştırmalarda aynı sayfanın ham yanıtı birden çok kez yazıldı (yaklaşık 4 kopya); silinmedi, normalize kayıtlar bunlara bağlıdır.
- Ham yanıt tekrarını önleme **sayfa düzeyinde kısmen etkili**: gerçek mağazada 2 yeni sipariş gelince 111 sayfanın hiçbiri yeniden kullanılmadı, çünkü her sayfa toplam sipariş sayısını (`count`) da taşıyor. Aynı yanıtın tekrarında (ör. tahsilat sorgusu) çalışır. Kalıcı çözüm ham kaydı sipariş başına (içerik hash'iyle) tutmak ve sayfa zarfını ayrı saklamaktır; artımlı aktarımla birlikte yapılır ([T2](../../docs/wiki/01_Project/Open_Questions.md#teknik-belirsizlikler)).

<a id="urun-koduna-gecis"></a>
## Ürün koduna geçiş: neyi taşıyacağız

Deneme kodu ürün koduna kopyalanmaz; öğrenilenlerle temiz yazılır ([ADR](../../docs/ARCHITECTURE-HYPOTHESES.md#poc-d008)). Ayrım:

| Sağlayıcıya özel kalır (ikas bağlayıcısı) | Ortak altyapı olur (her sağlayıcı kullanır; politika sağlayıcıya göre ayarlanır) |
|---|---|
| Token alma (`client_credentials`), sorgu metinleri, alan seçimi (A1 alan haritası) | HTTP istemcisi: zaman aşımı, tekrar + jitter, `Retry-After`, bayt sınırı, hata maskeleme (`ikas.ts`'in sağlayıcıdan bağımsız kısmı) |
| Sayfalama biçimi (sayfa numarası + `updatedAt` filtresi, imleç yok) ve artımlı pencere ayarı | İstek hızı sınırlayıcı (motor ortak; ikas için 10 sn'de 50 istek değeri bağlayıcıda) |
| Durum anlamları (`orderPackageStatus` panel metni, `INCREMENT` = vade farkı, `REFUND`/`VOID`), `null` liste davranışı | Ham içerik + gözlem kaydı, kanonik özet, sürüm/güncel durum yazımı, sıra koruması, yeniden kurulum (`db.ts`, `tx-store.ts` kalıbı) |
| Tahsilatın sipariş başına istek gerektirmesi | İş sözleşmesi, checkpoint, kilit, kuyruk (D-028) |
| Sağlayıcıya özgü finansal kurallar (ör. ücretsiz kargo indiriminin hesabı) | Mutabakat görünümü kalıbı, para birimi ayrımı, veri sağlığı raporu, işletme/bağlantı/mağaza kapsamı |

İkinci gerçek sağlayıcı geliştirilmeden ortak modelin sağlayıcıdan bağımsız olduğu kanıtlanmış sayılmaz; gerekirse farklı davranan sentetik bir sağlayıcıyla sınanır.

**Test sınıflarının fazlara bağlanması** (dış denetimdeki 25 sınıf; "deneme" = bu klasördeki testler):

| Ne zaman | Test sınıfları |
|---|---|
| Denemede var (güncel sayılar yukarıdaki komutlarda) | Atomiklik, tekrar işleme (idempotent replay), checkpoint ile devam, hız sınırı/zaman aşımı/401, sırasız gözlem, para birimi ayrımı, ham veriden yeniden kurulum, yanıt boyutu, hata maskeleme |
| Faz 0 kapanmadan (T8 kapsamında karar) | Money Round-Trip, Cross-Language Decimal ve yuvarlama (T3, T5), iş kuyruğu adayları ve eşzamanlı işçi (T1), temsilî çok mağazalı yük ve adil kaynak (T1), sözleşme doğrulaması (T5) |
| Faz 1 ürün kodu | Tenant/mağaza/bağlantı izolasyonu (kriter 15, T14), artımlı eşitleme ve sayfa bütünlüğü (T2), kaynak mutabakatı ve veri sağlığı (kriter 16), sağlayıcı izolasyonu |
| Faz 2–3 | Finansal referans hesapları, çok kanallı toplama, metrik bağlam izolasyonu, kullanılabilirlik (D-031) sunucu denetimi, önbellek izolasyonu |
| İlgili özellik gelince | Senaryo izolasyonu, gerçek/simülasyon ayrımı, bilimsel veri sızıntısı, bağlam taşıma, yeniden üretilebilirlik, analitik motor eşdeğerliği |

## Kaynak adresler (sır değildir)

- Token: `https://api.myikas.com/api/admin/oauth/token` (`client_credentials`)
- GraphQL v2: `https://api.myikas.com/api/v2/admin/graphql`
- Ayrıntı: [ikas entegrasyon sözleşmesi](../../docs/integrations/commerce-platforms/IKAS.md#2-resmî-kaynak-ve-sürüm-kaydı)
