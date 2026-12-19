# Greenfield Discovery Knowledge Base v0.3

Durum: keşif taslağı; üretim kodu, onaylı teknoloji seçimi veya tamamlanmış bilimsel araştırma değildir. Kaynak: kullanıcının 14 parçaya ayrılmış raporu. Önceki ajan çalışmaları kapsam dışıdır.

Proje adı: belirlenmedi. Adlandırma politikası için [D-014 ve D-015](DECISION-REGISTER.md).

## Dizinlerin görevi

- `platform/` ortak çalışma kurallarını, araç kataloğunu ve performans ölçüm taslağını içerir.
- `discovery/`: araştırma, deneyim ve çapraz denetim belgeleri. Kapsam/uygulama kararı bu klasördeki bir öneriden otomatik çıkmaz.
- Keşif dosyalarının adları numaralandırılmaz; konu ve faz sırası [AGENTS.md](../AGENTS.md) ile bu indekste belirlenir. Böylece dosya adı değişmeden yeni alan eklenebilir.
- `wiki/`: geliştirme boyunca kısa güncel durum ve çalışma hafızası; keşif belgelerinin kopyası değildir.
- `sources/`: 14 sabit özgün kaynak kopyası; kaynak manifesti ve bölüm indeksi bunlara bağlıdır.
- `research/`: mühendislik bilgi kütüphanesi; problem alanı başına bir not (teori, endüstri deneyimi, başarısız yöntemler, kendi deneylerimiz, kaynak kaydı). Not karar değildir; kararlar karar kaydındadır ([standart](RESEARCH-AND-DECISION-STANDARD.md)).
- `integrations/`: seçilen ve aday sağlayıcılar için sürümlü API belgeleri; ilk satış altyapısı ikas için belge açılmıştır. Aşama kaydı aşağıdadır.
- Proje kökündeki `scripts/`: belge ve wiki yapısı için yerel, salt okunur denetim; yeni uygulama scriptleri de burada tutulur.
- Proje kökü: [AGENTS.md](../AGENTS.md), `docs/` ve yerel belge denetimini içeren `scripts/`. Ürün özeti, karar kaydı, entegrasyon standardı, kaynak indeksi ve bu giriş haritası `docs/` kökündedir.

<a id="belge-durumu"></a>
## Belge durumu sözlüğü

Belgelerdeki uyarıların ortak anlamı burada tek yerde tanımlanır. Aksi açıkça yazılmadıkça `discovery/` ve `platform/` altındaki her içerik **keşif adayı veya inceleme taslağıdır**; onay yalnız [karar kaydındaki onaylı kararlardan](DECISION-REGISTER.md#onaylı-kararlar) gelir.

| Durum | Anlamı | Nerede |
|---|---|---|
| Sabit kaynak | Kullanıcının özgün raporu; değiştirilmez, hash ile korunur | `sources/` |
| Onaylı karar | Kullanıcının verdiği, gerekçesi kayıtlı karar | [DECISION-REGISTER.md](DECISION-REGISTER.md#onaylı-kararlar), [AI-AGENT-POLICY.md](AI-AGENT-POLICY.md) |
| Açık karar | Kanıt bekleyen karar (D-001–012, D-015) | [DECISION-REGISTER.md](DECISION-REGISTER.md) |
| Keşif adayı / taslak | Araştırma önerisi; kapsam, ekran, servis veya teslim taahhüdü değildir | `discovery/`, `platform/`, [ARCHITECTURE-HYPOTHESES.md](ARCHITECTURE-HYPOTHESES.md) |
| Sağlayıcı sözleşmesi | Resmî belge ve gözlemle tutulan entegrasyon kaydı; aşaması kendi tablosunda | `integrations/` |
| Araştırma notu | Bir problem alanının teorisi, endüstri deneyimi, kendi deneylerimiz ve kaynak kaydı; karar değildir | `research/` |
| Navigasyon | Yönlendirme ve gruplama; yeni gereksinim içermez | Bu indeks, [CAPABILITY-MAP.md](CAPABILITY-MAP.md), `wiki/` |
| Uygulama / test kanıtı | Henüz yok; oluşunca kod ve test kaydına bağlanır | [Current_Status.md](wiki/01_Project/Current_Status.md) |

Belge içindeki "onaylı değildir" türü uyarılar bu sözlüğün tekrarıdır; yeni belgelerde her paragrafta tekrarlanmaz, başlık bloğundaki `status` alanı yeterlidir.

<a id="kimlik-sozlugu"></a>
## Kimlik sözlüğü

Projede birden çok kimlik sistemi bilinçli olarak bulunur; her biri farklı bir şeyi izler. Bir kimliğin anlamı burada bulunmazsa belgesinde tanımlıdır. Yeni bir önek sistemi açmadan önce mevcut sistemlerden biri kullanılır.

| Kimlik | Neyi tanımlar | Nerede | Durum |
|---|---|---|---|
| `SRC-001`–`SRC-293` | Sabit özgün kaynağın numaralı bölümü; atomik gereksinim değildir | [SOURCE-INDEX.md](SOURCE-INDEX.md) | Sabit |
| `D-001`–`D-046` | Ürün/proje kararı | [DECISION-REGISTER.md](DECISION-REGISTER.md) | Açık veya onaylı |
| `G0`–`G5` | Proje çapında keşif → üretim kapıları | [DECISION-REGISTER.md](DECISION-REGISTER.md#kesif-kapilari) | Mevcut kapı [Current_Status](wiki/01_Project/Current_Status.md#mevcut-faz) |
| `A0`–`A4` | Tek bir sağlayıcı entegrasyonunun aşaması; G kapılarından ayrıdır | [INTEGRATION-STANDARD.md](INTEGRATION-STANDARD.md) ve sağlayıcı belgesi | Sağlayıcı başına |
| Faz 0–4 | Uygulama fazları (hazırlık → veri → finans → panel → canlı UI/UX ayarı); hepsi pilot iç test ortamında (D-021) | [Current_Status](wiki/01_Project/Current_Status.md#mevcut-faz) | Öneri |
| İz A / B / C | Paralel iş izleri: veri ve finans / uygulama kabuğu ve panel / açılış hazırlığı | [PILOT-SLICE §2.1](PILOT-SLICE.md#paralel-izler) | Öneri |
| `P` / `Y` / `U` | Okuma katmanı: pilot / yakın genişleme / uzun vadeli araştırma | [CAPABILITY-MAP.md](CAPABILITY-MAP.md) | Okuma önceliği; onaylı kapsam değildir |
| `OY-01`–`OY-45` | Aynı ihtiyacı tanımlayan adayları toplayan ortak yetenek grubu | [CAPABILITY-MAP.md](CAPABILITY-MAP.md) | Navigasyon |
| `ASI` `AIE` `ADX` `CA` `CBP` `GAP` `HCA` `LEX` `MMX` `PTE` `RDL` `SCE` `SIR` `SRE` `SU` `TVX` `UWE` + `-NN` | Keşif belgelerindeki aday yetenek | Öneke göre belge: [CAPABILITY-MAP.md](CAPABILITY-MAP.md) | Keşif adayı |
| Önek + `-TNN` (ör. `LEX-T01`, `NAV-T01`), `HXT-NN`, `TVT-NN` | Kabul/test taslağı; çalıştırılmış test değildir | İlgili keşif veya Foundation belgesi | Taslak |
| `UW-RNN`, `TV-RNN` gibi `-RNN` | Araştırma referansı ve kanıt sınıfı | İlgili keşif belgesi | Başvuru |
| `HX-NN` | Çözülmemiş gerilim/çelişki | [HOLISTIC-EXPERIENCE-AUDIT.md](discovery/HOLISTIC-EXPERIENCE-AUDIT.md), [CAPABILITY-MAP.md](CAPABILITY-MAP.md#bilinen-gerilimler-hx) | Açık |
| `HEA-NN` | Bütünleşik deneyim denetiminin açık/boşluk kaydı | [HOLISTIC-EXPERIENCE-AUDIT.md](discovery/HOLISTIC-EXPERIENCE-AUDIT.md) | Keşif önerisi |
| `TVM` `TVC` `TVE` `TVG` + `-NN` | Analitik matris kaydı (ürün, çapraz, kurumsal, global) | [HOLISTIC-EXPERIENCE-AUDIT.md](discovery/HOLISTIC-EXPERIENCE-AUDIT.md), [TVX belgesi](discovery/TEMPORAL-INTELLIGENCE-AND-PROSPECTIVE-VALIDATION.md) | Keşif adayı |
| `UX-NNN` | Foundation özellik etki kaydı | [FEATURE-IMPACT-RECORDS.md](platform/foundation/FEATURE-IMPACT-RECORDS.md) | İnceleme taslağı |
| `EXP-*`, `DISC-*`, `CAP-*`, `POL-*` | Belgenin kendi kimliği | Belgenin başlığı | — |

<a id="goreve-gore-okuma"></a>
## Göreve göre okuma

Görevine karşılık gelen bölümden başla. Bir satır birden fazla konuya bağlanıyorsa gereken bağlantıları aç. Belge haritası aşağıda konuya göre daha geniş tarama için bulunur.

| Görev | İlgili bölümler |
|---|---|
| Yetenek kapsamı, tekrar eden adaylar ve okuma önceliği | [Ortak yetenek haritası](CAPABILITY-MAP.md) · [Pilot katmanı](CAPABILITY-MAP.md#pilot-p) |
| Tanıtım sitesi: SEO, yapay zekâ görünürlüğü, reklam ölçümü, çerez onayı, backlink | [Tanıtım sitesi hazırlığı](platform/PUBLIC-SITE-READINESS.md) · [Olay sözlüğü](platform/PUBLIC-SITE-READINESS.md#olay-sozlugu) · [URL ve tarama](ARCHITECTURE-HYPOTHESES.md#alan-adi-ve-url) |
| Pilot fazları, kapsam ve kabul kriterleri | [Pilot dilimi](PILOT-SLICE.md) · [Faz 1 kabul kriterleri](PILOT-SLICE.md#faz-1-kabul) |
| Pilot kapsamı ve ürün kararları | [İlk ürün dilimi](PRODUCT-BASELINE.md#önerilen-ilk-uçtan-uca-ürün-dilimi-onay-bekliyor) · [Onaylı kararlar](DECISION-REGISTER.md#onaylı-kararlar) |
| Onboarding, işletme ve yetki | [İlk kurulum](platform/foundation/WORKSPACE-AND-ACCESS.md#24-onboarding-ve-ilk-kurulum) · [Çalışma alanı ve izolasyon](platform/foundation/WORKSPACE-AND-ACCESS.md#21-çalışma-alanı-sahipliği-ve-izolasyonu) |
| Dil, tarih, saat dilimi ve para birimi | [Yerelleştirme kuralları](platform/foundation/LOCALIZATION-AND-ACCESSIBILITY.md#43-locale-saat-dilimi-tarih-sayı-ve-para-birimi-birbirinden-ayrılmalı) · [Rapor kuru](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#41-rapor-para-birimi-ve-kur-verisi) |
| Erişilebilirlik, kısayollar ve sürükleme | [Klavye ve doğrulama](platform/foundation/LOCALIZATION-AND-ACCESSIBILITY.md#5-erişilebilirlik-ve-klavye-odaklı-kullanım) · [Sürükleme alternatifleri](platform/foundation/LOCALIZATION-AND-ACCESSIBILITY.md#55-sürükle-bırak-ve-alternatif-denetimler) |
| Tasarım sistemi, tema ve tipografi | [Tasarım sistemi](platform/foundation/APPLICATION-SHELL-AND-DESIGN.md#84-tasarım-sistemi) · [Tema araçları](platform/tooling/UI-AND-INTERACTION.md#22-tasarım-tokenları-ve-tema-yönetimi) |
| Arama, filtre, sıralama ve sayfalama | [Arama ve filtre](platform/foundation/LISTS-AND-FILE-WORKFLOWS.md#85-liste-araması-filtre-ve-sonuç-durumları) · [Sıralama](platform/foundation/LISTS-AND-FILE-WORKFLOWS.md#86-sütun-görünürlüğü-ve-kayıt-sıralaması) · [Sayfalama](platform/foundation/LISTS-AND-FILE-WORKFLOWS.md#87-ürünler-ve-siparişlerde-sayfalama) · [Yük ölçümü](platform/PERFORMANCE_ENGINEERING_STANDARD.md#42-sayfalama-ve-ölçek-doğrulaması) |
| Kaydedilmiş görünüm ve sütun düzeni | [Görünüm kaydı](platform/foundation/LISTS-AND-FILE-WORKFLOWS.md#65-kaydedilmiş-filtre-sütun-düzeni-ve-görünüm) · [Görünüm seçenekleri](platform/foundation/LISTS-AND-FILE-WORKFLOWS.md#88-görünüm-seçenekleri) |
| İçe/dışa aktarma ve şablonlar | [Dosya sözleşmeleri](platform/foundation/LISTS-AND-FILE-WORKFLOWS.md#7-veri-içe-aktarma-dışa-aktarma-ve-şablon-sözleşmeleri) · [Filtre ve aktarım ölçümü](platform/PERFORMANCE_ENGINEERING_STANDARD.md#41-filtre-ve-dosya-aktarma-ölçümleri) |
| Taslak kurtarma, uzun işlemler ve bildirimler | [Oturum kurtarma](platform/foundation/PREFERENCES-AND-RECOVERY.md#64-oturum-devamı-ve-kurtarma) · [Uzun işlem takibi](platform/foundation/BACKEND-AND-OPERATIONS.md#111-bildirim-ve-uzun-işlem-takibi-yaklaşımı) · [Bildirim katmanları](platform/foundation/BACKEND-AND-OPERATIONS.md#112-bildirim-türleri-ve-ortak-katman-yönetimi) |
| API entegrasyonu ve sağlayıcı doğrulaması | [Entegrasyon belgesi](INTEGRATION-STANDARD.md#her-entegrasyonun-belgesi) · [Doğrulama kapıları](INTEGRATION-STANDARD.md#aşamalı-açılış-ve-doğrulama-kapıları) · [Sağlayıcı kaydı](#api-entegrasyon-kaydi) |
| Finansal veri, mutabakat ve kârlılık | [Veri yeterliliği](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#3-kurulumdan-sonraki-tarih-ve-veri-yeterliliği) · [Kanal kârlılığı](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#11-satış-kanalları-arasında-kârlılık-karşılaştırması-ve-fırsat-araştırması--inceleme-taslağı) · [Sipariş, fatura ve gider](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#13-kaynaklar-arası-sipariş-fatura-ve-gider-yaşam-döngüsü--inceleme-taslağı) |
| Metrik tanımı, kırılımlar ve özel formüller | [Metrik anatomisi](discovery/METRIC-MATRIX-EXPERIENCE.md#7-metrik-anatomisi-ve-bilimsel-bütünlük) · [Güvenli hesaplama](discovery/CUSTOM-ANALYTICS-AND-SIMULATION.md#4-semantik-ve-güvenli-hesaplama) |
| Simülasyon ve senaryo karşılaştırması | [Simülasyon yaşam döngüsü](discovery/CUSTOM-ANALYTICS-AND-SIMULATION.md#5-simülasyon-yaşam-döngüsü) · [Kabul ve örnek senaryolar](discovery/CUSTOM-ANALYTICS-AND-SIMULATION.md#6-uçtan-uca-kabul-senaryosu-temsili) · [CA-10 kampanya etkileşimi ve kuantum araştırma adayı](discovery/CUSTOM-ANALYTICS-AND-SIMULATION.md#ca-10-kampanya-etkilesimi) |
| Ar-Ge, ürün özellikleri ve araştırma | [Ürün özelliklerini tamamlama](discovery/INNOVATION-RD-LAB-EXPERIENCE.md#71-ürün-özelliklerini-ihtiyaca-göre-tamamlama) · [Bilimsel deney](discovery/SCIENTIFIC-RESEARCH-EXPERIENCE.md#9-deney-ve-aktif-araştırma-deneyimi) |
| Mimari, teknoloji, bilimsel yöntem veya altyapı kararı (araştırma derinliği, süreç, kanıt sınıfları) | [Araştırma ve karar standardı](RESEARCH-AND-DECISION-STANDARD.md) · [Bilgi kütüphanesi](#bilgi-kutuphanesi) · [ADR şablonu](RESEARCH-AND-DECISION-STANDARD.md#adr-sablonu) |
| Teknoloji, kütüphane ve araç seçimi | [Teknoloji adayları](ARCHITECTURE-HYPOTHESES.md#teknoloji-adaylari) · [Karşılaştırma ölçütleri](platform/tooling/TOOL-SELECTION-AND-PROTOTYPES.md#26-teknoloji-seçerken-özellikle-karşılaştırılacak-konular) · [Araç değerlendirme kartı](platform/tooling/TOOL-SELECTION-AND-PROTOTYPES.md#42-araç-değerlendirmesi-için-örnek-karar-kartı) |
| API, hesaplama ve yeni istemci yüzeyleri | [API ve hesaplama sınırları](ARCHITECTURE-HYPOTHESES.md#api-ve-hesaplama-sinirlari) · [Mobil ve Chrome hazırlığı](ARCHITECTURE-HYPOTHESES.md#mobil-ve-chrome-hazirligi) · [Etki eşlemesi](platform/foundation/FEATURE-IMPACT-RECORDS.md#139-api-hesaplama-ve-istemci-hazırlığı) |
| Performans ve yayın incelemesi | [Veri ve yük profilleri](platform/PERFORMANCE_ENGINEERING_STANDARD.md#4-benchmark-veri-ve-yük-profilleri) · [Teknoloji PoC ölçüm planı](platform/PERFORMANCE_ENGINEERING_STANDARD.md#teknoloji-poc-olcum-plani) · [İstemci performansı](platform/PERFORMANCE_ENGINEERING_STANDARD.md#istemci-performans-profilleri) · [Yayın kontrolleri](platform/PERFORMANCE_ENGINEERING_STANDARD.md#7-cicd-ve-yayın-kontrolü-adayları) |
| Özellik değişikliği ve kabul kanıtı | [Özellik etki kaydı](platform/foundation/CHANGE-CONTROL.md#135-özellik-etki-kaydı) · [Birleştirme öncesi kontrol](platform/foundation/CHANGE-CONTROL.md#133-geliştirme-bitişi--merge-öncesi-kontrol) |

## Giriş ve belge haritası

Yeni bir ajan önce [AGENTS.md](../AGENTS.md) içindeki kısa yön bulma adımlarını izler. Aşağıdaki liste bütün paketin haritasıdır; her görevde bütün belgeleri baştan sona okuma zorunluluğu değildir. İlgili bölüme [görev tablosundan](#goreve-gore-okuma) ulaşabilirsin. AGENTS.md göreve ve faza göre ek başvuru belgelerini gösterir.

- [AGENTS.md](../AGENTS.md) — kalıcı ajan çalışma rehberi ve göreve göre okuma yolları
- [PLATFORM_FOUNDATION.md](platform/PLATFORM_FOUNDATION.md) — v0.2 inceleme taslağının konu haritası. İşletme ve çalışma alanı, kaydetme, erişilebilirlik ve ortak frontend/backend kuralları. [Özellik etki kaydı ve değişiklik kontrolü](platform/foundation/CHANGE-CONTROL.md#135-özellik-etki-kaydı) geliştirmede kapsamı, bağlantıları ve test kanıtını izler. Tek işletme pilot kararı D-020'de, pilot yetkileri D-006 kapsamında açık.
- [PLATFORM_TOOLING_CATALOG.md](platform/PLATFORM_TOOLING_CATALOG.md) — v0.2 araştırma ve seçenek taslağının konu haritası. Araç, sağlayıcı ve mimari alternatifler için bağlayıcı olmayan başvuru. Katalog dışından seçenek önerilebilir, teknoloji seçimi D-008 kapsamında açık.
- [PERFORMANCE_ENGINEERING_STANDARD.md](platform/PERFORMANCE_ENGINEERING_STANDARD.md) — v0.2 ölçüm ve doğrulama taslağı. Pilot ölçüm senaryoları, teknoloji PoC'si, istemci profilleri ve başlangıç hedefi önerileri. Sayısal hedefler ve kapasite kararı D-005 kapsamında açık.
- [AI-AGENT-POLICY.md](AI-AGENT-POLICY.md) — onaylı ürün sınırı: kullanıcıya açık AI sohbeti yok; kaynak SRC-198 içindeki adayın üzerinde önceliklidir.
- [PRODUCT-BASELINE.md](PRODUCT-BASELINE.md) — konsolide ürün sınırları ve öncelikler
- [PUBLIC-SITE-READINESS.md](platform/PUBLIC-SITE-READINESS.md) — tanıtım sitesi için içerik güveni, yapılandırılmış veri, onay yönetimi, reklam olay sözlüğü, sunucu tarafı ölçüm ve backlink kuralları; İz C'de uygulanır
- [RESEARCH-AND-DECISION-STANDARD.md](RESEARCH-AND-DECISION-STANDARD.md) — önemli kararlarda araştırma derinliği, 12 adımlı süreç, kanıt sınıfları, kayıt yerleri ve ADR şablonu
- [PILOT-SLICE.md](PILOT-SLICE.md) — pilotun faz haritası, kapsamı ve ölçülebilir kabul kriterleri; uygulamada "faz bitti mi?" sorusunun tek cevap yeri
- [CAPABILITY-MAP.md](CAPABILITY-MAP.md) — keşif adaylarını ortak yeteneklere (OY) ve pilot / yakın / uzun vadeli okuma katmanlarına yerleştiren harita
- [ARCHITECTURE-HYPOTHESES.md](ARCHITECTURE-HYPOTHESES.md) — mantıksal katmanlar ve adaylar
- [COMPETITIVE-INTELLIGENCE.md](discovery/COMPETITIVE-INTELLIGENCE.md) — 54 rakip ve araştırma referansı; pilot/uzun vadeli kapsam eşleştirmesi ve tarihli müşteri kanıtları; ürün kararı değildir
- [PRODUCT-CAPABILITY-GAP-ANALYSIS.md](discovery/PRODUCT-CAPABILITY-GAP-ANALYSIS.md) — 22 ürün yeteneği boşluğu ve genişletme adayı; onaylı kapsam değildir

- [HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md](discovery/HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md) — 293 kaynak bölümünün ve matris ilişkilerinin kapsam denetimi; HCA-01–30 araştırma adayları, onaylı gereksinim değildir

- [ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md](discovery/ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md) — bilimsel Ar-Ge, dinamik maliyet, çok duyulu algı ve inovasyon yaşam döngüsü için ASI-01–20 keşif adayları

- [ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION.md](discovery/ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION.md) — erken sinyal, öngörü, etki, karar penceresi ve yetkili uyarılar için AIE-01–16 keşif adayları

- [SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md](discovery/SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md) — bilimsel geçerlilik, karar dayanıklılığı ve kontrollü yetenek evrimi için SCE-01–26 araştırma ve PoC adayları

- [CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE.md](discovery/CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE.md) — kültürel bağlam, davranış ve ödeme tercihi için CBP-01–14 keşif adayları

- [LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md](discovery/LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md) — bilimsel nesne, bağlam, görünüm ve atölye deneyimi için LEX-01–24 keşif adayları

- [SIMULATION-UNIVERSE-EXPERIENCE.md](discovery/SIMULATION-UNIVERSE-EXPERIENCE.md) — simülasyon atölyesi, alternatif dünyalar ve bilimsel etkileşim için SU-01–28 keşif adayları

- [INNOVATION-RD-LAB-EXPERIENCE.md](discovery/INNOVATION-RD-LAB-EXPERIENCE.md) — inovasyon ve Ar-Ge atölyesi için RDL-01–30 deneyim keşfi adayları

- [METRIC-MATRIX-EXPERIENCE.md](discovery/METRIC-MATRIX-EXPERIENCE.md) — metrik ve matris araştırma deneyimi için MMX-01–32 keşif adayları

- [SCIENTIFIC-RESEARCH-EXPERIENCE.md](discovery/SCIENTIFIC-RESEARCH-EXPERIENCE.md) — hipotez, kanıt, deney ve araştırma geçmişi için SRE-01–32 deneyim keşfi adayları

- [ANTICIPATORY-DECISION-EXPERIENCE.md](discovery/ANTICIPATORY-DECISION-EXPERIENCE.md) — erken sinyal, karar penceresi, alternatif strateji ve sonuç takibi için ADX-01–32 deneyim keşfi adayları

- [PROFESSIONAL-TERMINAL-EXPERIENCE.md](discovery/PROFESSIONAL-TERMINAL-EXPERIENCE.md) — profesyonel terminal, özel grafik ve indikatör, tarama ve geçmiş inceleme için PTE-01–36 deneyim keşfi adayları

- [TEMPORAL-INTELLIGENCE-AND-PROSPECTIVE-VALIDATION.md](discovery/TEMPORAL-INTELLIGENCE-AND-PROSPECTIVE-VALIDATION.md) — araştırma geçmişi, ileriye dönük doğrulama ve matrislerin zamansal değerlendirmesi için TVX-01–32 keşif adayları
- [UNIFIED-WORKSPACE-EXPERIENCE.md](discovery/UNIFIED-WORKSPACE-EXPERIENCE.md) — ortak bilimsel çalışma, rol/yetki, canlı oturum ve güvenli paylaşım için UWE-01–52 deneyim keşfi adayları
- [SCIENTIFIC-INTERACTION-AND-RENDERING.md](discovery/SCIENTIFIC-INTERACTION-AND-RENDERING.md) — bilimsel görsel semantik, büyük veri etkileşimi ve render seçenekleri için SIR-01–40 araştırma adayları
- [HOLISTIC-EXPERIENCE-AUDIT.md](discovery/HOLISTIC-EXPERIENCE-AUDIT.md) — 293 kaynak bölümünü, 338 deneyim yeteneği ve test taslağını, 68 matrisi ve deneyim boşluklarını eşleyen belge denetimi
- [ENTERPRISE-ECOSYSTEM-INTEGRATION.md](discovery/ENTERPRISE-ECOSYSTEM-INTEGRATION.md) — e-ticaret dışı kurumsal veri ve sektörler arası zekâ için keşif yönü
- [CUSTOM-ANALYTICS-AND-SIMULATION.md](discovery/CUSTOM-ANALYTICS-AND-SIMULATION.md) — özel analiz, şablon ve simülasyon için keşif taslağı; CA-01–CA-15 adayları
- [MULTI-SOURCE-FINANCIAL-READINESS.md](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md) — çoklu kaynak, tarihsel veri yeterliliği, gider eşlemesi, ürün maliyeti, kanal kârlılığı, isteğe bağlı hedef, sipariş–fatura–gider yaşam döngüsü ve rapor deneyimi için inceleme taslağı
- [INTEGRATION-STANDARD.md](INTEGRATION-STANDARD.md) — her API entegrasyonunun belgesi, alan/olay haritası, kaynaklar arası istisna kontrolü ve aşamalı açılış kapıları
- [E-ticaret / satış altyapıları](integrations/commerce-platforms/INDEX.md) — seçilen satış altyapıları ve [ikas entegrasyon sözleşmesi](integrations/commerce-platforms/IKAS.md)
- [DECISION-REGISTER.md](DECISION-REGISTER.md) — açık kararlar ve doğrulama kapıları
- [SOURCE-INDEX.md](SOURCE-INDEX.md) — 293 numaralı kaynak bölümüne erişim
- [source-manifest.json](source-manifest.json) — kaynak dosyalarının SHA-256 özeti
- [source-sections.json](source-sections.json) — makine tarafından okunabilir bölüm indeksi

<a id="bilgi-kutuphanesi"></a>
## Bilgi kütüphanesi

Problem alanı başına bir not; yeni bilgi geldiğinde not güncellenir, aynı alan için ikinci not açılmaz. Not açma ve doldurma kuralı: [standart](RESEARCH-AND-DECISION-STANDARD.md#uygulama); şablon: [research/TEMPLATE.md](research/TEMPLATE.md).

| Not | Problem alanı | Bağlı kararlar | Son güncelleme |
|---|---|---|---|
| [İş zamanlama ve kuyruklar](research/job-scheduling-and-queues.md) | Arka plan işlerinin güvenilir ve işletmeler arası adil dağıtımı | D-028, D-033 | 6 Aralık 2026 |
| [Kimlik, oturum ve erişim yaşam döngüsü](research/identity-session-and-access.md) | Kimlik doğrulama, oturum, hassas işlem güvenliği, davet, kurtarma, rol ve yetki devri | D-006, D-022, D-034, D-037, D-041–D-045, T21, T23 | 18 Aralık 2026 |
| [Sır ve anahtar yönetimi](research/secrets-and-key-management.md) | Sırların ve işletme kimlik bilgilerinin saklanması, döndürülmesi, iptali | D-007, D-023, D-039, D-040 | 18 Aralık 2026 |
| [Veritabanı erişimi ve şema değişiklikleri](research/database-access-and-migrations.md) | Güvenlik kurallarını ve kesin ondalığı koruyan erişim ve migration aracı | D-008, D-034, D-038, D-046 | 18 Aralık 2026 |
| [İletişim ve e-posta gönderimi](research/communication-and-email-delivery.md) | Bütün iletilerin doğru izinle, bir kez ve güvenilir gönderimi; güvenlik iletilerinin pazarlamadan ayrılması; sağlayıcı bağımsızlığı | D-035, D-023, D-024, T20 | 15 Aralık 2026 |
| [İşletme izolasyonu ve yetkilendirme](research/tenant-isolation-and-authorization.md) | Bir işletmenin verisinin hiçbir yoldan başka işletmeye görünmemesi; her yolda aynı yetki kararı | T4, D-006, D-034, D-031 | 7 Aralık 2026 |
| [Mağaza sitesi davranış ölçümü](research/site-behavior-measurement.md) | Müşteri sitesindeki ziyaretçi davranışının ölçülmesi: Google Analytics ve Clarity sınırları, kendi izleme kodumuz (ön değerlendirme) | D-016, D-017, T22 | 18 Aralık 2026 |

<a id="gelistirme-hafizasi"></a>
## Geliştirme hafızası

[Hot_Context.md](wiki/Hot_Context.md) kısa aktif bağlamı, [Current_Status.md](wiki/01_Project/Current_Status.md) doğrulanmış mevcut aşamayı, [Open_Questions.md](wiki/01_Project/Open_Questions.md) henüz karara dönüşmeyen soruları yönlendirir. Bu wiki ürün/kaynak belgelerini kopyalamaz; kod ve test kanıtları oluştuğunda gerektiği kadar büyür. Yerel yapı kontrolü proje kökünden `python scripts/wiki-audit.py` ile yapılır.

<a id="api-entegrasyon-kaydi"></a>
## API entegrasyon kaydı

İlk satış altyapısı ikas olarak seçildi; ilk yol mağazaya özel uygulamadır ([D-002 ve D-019](DECISION-REGISTER.md)). Reklam, ödeme, lojistik ve muhasebe sağlayıcılarının sırası açıktır. Bu projede bir API bağlantısının geliştirilmiş veya genel kullanıma açılmış olduğu iddia edilmez. Sağlayıcı belgeleri [entegrasyon standardına](INTEGRATION-STANDARD.md) ve [şablona](integrations/TEMPLATE.md) göre tutulur; kaynaklar arası finansal yorum ve kullanıcı uyarıları için [inceleme taslağı](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md) ayrı tutulur. Aşağıdaki tablo kanıtla güncellenir.

| Sağlayıcı / API | Belge | Aşama | Doğrulanmış veri ve işlem kapsamı | Son doğrulama |
|---|---|---|---|---|
| ikas Admin GraphQL API | [E-ticaret / satış altyapıları → ikas](integrations/commerce-platforms/IKAS.md) | A0 / A1 kısmi keşif; uygulama yok | Resmî v2 şema ve kapsam; başka bir özel uygulamada sınırlı salt okunur gözlem. Bu ürünün izinli veri/finans kabulü yok. | 27.11.2026 |
| Paraşüt REST API | [Muhasebe → Paraşüt aday araştırması](integrations/accounting/PARASUT.md) | A0 — isteğe bağlı aday | Resmî v4/OpenAPI 4.1.0, OAuth ve okuma matrisi. İkas ile canlı eşleşme ve bu projeye ait veri erişimi doğrulanmadı. | 28.11.2026 (belge) |

[Ülke bazında sağlayıcı adayları ve araştırma sırası](INTEGRATION-STANDARD.md#ülke-bazında-sağlayıcı-adayları-ve-araştırma-sırası) isteğe bağlı ödeme kaynaklarını ve yeni pazarlardaki e-ticaret altyapısı araştırmasını izler. Seçilen sağlayıcıların kapsamı yukarıdaki kayıtta güncellenir.

## Kaynakların konumu

Bu paketteki `sources/` dosyaları sabit kaynak kopyalarıdır. Bölüm indeksi ve SHA-256 özeti yalnızca bu paket içindeki kopyalara bağlıdır. Yeni bir kaynak sürümü alınacaksa kopyalar, bölüm indeksi ve manifest birlikte yeniden doğrulanmalıdır.

## Paket içi kaynak kopyaları
- [01-proje-vizyonu.md](sources/01-proje-vizyonu.md)
- [02-odeme-zekasi.md](sources/02-odeme-zekasi.md)
- [03-sadakat-ve-abonelik.md](sources/03-sadakat-ve-abonelik.md)
- [04-uluslararasi-ticaret.md](sources/04-uluslararasi-ticaret.md)
- [05-bilimsel-ticari-zeka.md](sources/05-bilimsel-ticari-zeka.md)
- [06-global-olay-zekasi.md](sources/06-global-olay-zekasi.md)
- [07-makroekonomik-zeka.md](sources/07-makroekonomik-zeka.md)
- [08-kullanici-deneyimi.md](sources/08-kullanici-deneyimi.md)
- [09-fikri-mulkiyet-korumasi.md](sources/09-fikri-mulkiyet-korumasi.md)
- [10-analitik-deneyim.md](sources/10-analitik-deneyim.md)
- [11-ticari-analiz-terminali.md](sources/11-ticari-analiz-terminali.md)
- [12-enterprise-guvenlik-ve-davranis.md](sources/12-enterprise-guvenlik-ve-davranis.md)
- [13-ekosistem-yonetisimi.md](sources/13-ekosistem-yonetisimi.md)
- [14-nihai-kesif-talimati.md](sources/14-nihai-kesif-talimati.md)

Kaynak kimlikleri SRC-001–SRC-293 belge bölümlerini ifade eder; atomik gereksinim kimlikleri değildir. Nihai keşif direktifi ayrıca indekslenmiştir. Yeni kararlar kullanıcı onayı ve uygun doğrulamayla ayrı kayıtlara dönüştürülmelidir.
