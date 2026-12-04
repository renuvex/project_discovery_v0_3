# Adaptive Scientific Ecosystem, Dynamic Economics & Innovation Intelligence

> **Belge kartı** · Durum: keşif adayı ([sözlük](../INDEX.md#belge-durumu)) · Okuma katmanı: Y 1, U 19 aday · Ortak yetenekler: [OY-18](../CAPABILITY-MAP.md#oy-18) [OY-23](../CAPABILITY-MAP.md#oy-23) [OY-24](../CAPABILITY-MAP.md#oy-24) [OY-32](../CAPABILITY-MAP.md#oy-32) [OY-34](../CAPABILITY-MAP.md#oy-34) [OY-37](../CAPABILITY-MAP.md#oy-37) [OY-39](../CAPABILITY-MAP.md#oy-39) [OY-40](../CAPABILITY-MAP.md#oy-40) [OY-42](../CAPABILITY-MAP.md#oy-42) [OY-45](../CAPABILITY-MAP.md#oy-45)
> Açık bilimden metrik geliştirme, dinamik maliyet ve ekonomik etki, çok duyulu algı ve inovasyon yaşam döngüsü adayları (ASI).

**Sürüm:** v0.1 | **Tarih:** 26 Kasım 2026 | **Statü:** Kullanıcı yönlendirmesi ve bağımsız keşif adayları; teknik ADR veya üretime hazır bilimsel model değildir. | **Proje adı:** Belirlenmedi.

## 1. Amaç, kapsam ve belge ilişkileri

Platformun bütün ilgili zekâ alanları, canlı bir organizmanın koordineli alt sistemleri gibi ortak amaçlar etrafında çalışabilmelidir. Bu benzetme mimari bir prensiptir; biyolojik zekâ veya bilinç iddiası değildir. Hedef, bir ürünün, hizmetin, sürecin, yatırımın veya şirketin bağlamından koparılmadan araştırılması, ileri/tersine simüle edilmesi, iyileştirilmesi ve sonuçlardan kontrollü öğrenilmesidir. E-ticaret zorunlu değildir; şirketler ve holdingler kendi iç sistemlerini, Excel/CSV dosyalarını, özel veri sözleşmelerini ve varsayımlarını bağlayabilir.

Bu belge, son tartışmaların sentezidir. Önceki kaynakların yerine geçmez; bilimsel çekirdek, araştırma, ekonomi, algı ve inovasyon arasındaki çalışma sözleşmesini somutlaştırır. Yeni servis, yeni matris, bileşik skor veya algoritma ancak mevcut yeteneklerin yeniden kullanımı incelendikten sonra ve gerekçeli keşif kararıyla eklenir.

- [Merkez indeks](../INDEX.md), [ürün temeli](../PRODUCT-BASELINE.md), [karar kaydı](../DECISION-REGISTER.md), [mimari hipotezler](../ARCHITECTURE-HYPOTHESES.md), [kaynak indeksi](../SOURCE-INDEX.md).
- [AI ve ajan politikası](../AI-AGENT-POLICY.md): kullanıcıya açık AI sohbeti yok; bilimsel ve finansal çekirdek LLM olmadan çalışır.
- [Rakip araştırması](COMPETITIVE-INTELLIGENCE.md), [yetenek boşlukları](PRODUCT-CAPABILITY-GAP-ANALYSIS.md), [özel analitik ve simülasyon](CUSTOM-ANALYTICS-AND-SIMULATION.md), [kurumsal entegrasyon](ENTERPRISE-ECOSYSTEM-INTEGRATION.md), [bütünsel denetim](HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md).

### 1.1 Kaynak izlenebilirliği

| Mevcut kaynak | Mevcut temel | Buradaki somutlaştırma |
|---|---|---|
| SRC-005, 019–021, 176, 218, 231; D-017; HCA-01–04 | Veri edinme, özel analiz, sandbox, Strategy Lab | Bağımsız ve hibrit araştırma dataset'i, ileri/tersine simülasyon ve Ar-Ge dalları |
| SRC-088–118 | Bilimsel bilgi tabanı, formül registry, multi-matrix, nedensellik, model yaşam döngüsü | Açık bilimden doğrulanmış özgün metriklere geçiş; disiplinler arası model bağlama |
| SRC-119–141 | Global olay, etki yayılımı, kompleks sistem, ortak dış bilgi | Coğrafya/rota/tedarik maruziyeti, zamansal şoklar, olaydan yeniden araştırmaya |
| SRC-142–162 | Makroekonomi, nominal/reel ayrımı, dinamik uygunluk | Girdi sepeti, şirket/ürün maliyet enflasyonu, satış fiyatı ve marj ayrıştırması |
| SRC-068–087, 285; GAP-002/003/015; HCA-07/10/14 | Uluslararası ticaret, finansal bütünlük, işletme sermayesi | BOM, ambalaj, taşıma, kur, tarifeler, şirket/holding konsolidasyonu |
| SRC-256–266, 278, 287 | Nörobilim, davranış, nitel müşteri verisi | Renk, ses, frekans, dokunma, çok duyulu algı, ürün deneyimi ve fiziksel test |
| SRC-269–293; HCA-16/17/18/23/25/26 | Ölçüm, bilimsel yönetişim, karar ve genişletme | İnovasyon, seçici kurtarma, üretim kapısı, yeniden doğrulama, negatif bilgi |
| SRC-187–202, 243–252, 275–276 | IP ve enterprise güvenliği | Korumalı bilimsel artefaktlar, tenant özel sonuçlar, deney verisi, lisans sınırları |

## 2. Birleştirici yetenek sözleşmeleri

Aşağıdaki ASI kimlikleri bu belgeye özgü araştırma/ürün sözleşmesi adaylarıdır; SRC, GAP, CA ve HCA kimlikleriyle eşleştirilmeli, atomik gereksinim çalışmasında tekrarlanmamalıdır. P0 erken tasarım ilkesi, P1 ilgili domain teslimatı, P2 bilimsel ve ekonomik fizibilite sonrası ileri yetenek anlamındadır; tümü MVP kapsamı değildir.

| ID | Yetenek | Somut sonuç | Bağlantı | Öncelik |
|---|---|---|---|---|
| ASI-01 | Scientific Source Discovery | Üniversite, bağımsız araştırmacı, açık veri, kod, standart ve bilimsel yöntem keşfi | SRC-89–92/117, HCA-23/26 | P0 |
| ASI-02 | Research-to-Metric | Kaynak→hipotez→ölçüm→formül→doğrulama→registry | SRC-92/97/98/105–107 | P0 |
| ASI-03 | Multidisciplinary Model Coupling | Tipli model sözleşmeleri, etki grafiği, birim ve zaman uyumu | SRC-94–96/124/279, HCA-17 | P0 |
| ASI-04 | Adaptive Problem Orchestration | İlgili bilim, veri, model, maliyet ve yetki seçimi; eksik bilgi bildirimi | SRC-110/149–161 | P0 |
| ASI-05 | Dynamic Economic Exposure | Girdi, satış, kur, rota, dönem, olay ve risk maruziyeti | SRC-123/128/145–148 | P0 |
| ASI-06 | Cost & Price Inflation Intelligence | Sabit sepet, gerçek satın alma maliyeti, satış fiyat endeksi, reel büyüme | SRC-146, GAP-015, HCA-07/10 | P0 |
| ASI-07 | Multi-Sensory & Perception Research | Renk, ses, doku, koku, tat, psikoloji ve uygun ölçümler | SRC-256–266/278 | P1/P2 |
| ASI-08 | Product/Asset Attribute Intelligence | Varlık özellikleri, sürümler, ölçümler ve müşteri deneyimi | SRC-94/103/287, GAP-005/007/017 | P1 |
| ASI-09 | Success & Failure Decomposition | Başarı/başarısızlık etkeni, karşılaştırma, aktarılabilirlik | SRC-102/107/281, GAP-007 | P1 |
| ASI-10 | Inverse Intelligence | Hedeften geriye çözüm, kısıt, çoklu alternatif, çözümsüzlük | SRC-100/102/125/231, HCA-04 | P1/P2 |
| ASI-11 | Innovation & Concept Lab | Yeni ürün, hizmet, süreç veya iş modeli hipotezleri | GAP-007, HCA-25 | P1/P2 |
| ASI-12 | Targeted Recovery & Evolution | Kritik problemi değiştir, başarılı/bağlayıcı özellikleri koru | SRC-111/112/281, HCA-18 | P1 |
| ASI-13 | Physical, Packaging & Logistics Intelligence | Malzeme, geometri, kırılganlık, ambalaj, bölgesel dağıtım | SRC-74/81/286, HCA-09/10/12 | P1/P2 |
| ASI-14 | Virtual Market Laboratory | Kalibre edilmiş pazar, tüketici, rekabet, ürün ve ekonomik senaryolar | SRC-109/125, HCA-04 | P2 |
| ASI-15 | Concept & Scenario Lifecycle | Branch, version, baseline, attribute lock, diff, rebase | CA, HCA-03 | P0 sözleşme/P1 |
| ASI-16 | Research-to-Production Readiness | Prototip, test, güvenlik, uygunluk, ekonomik karar ve insan onayı | SRC-105/280/281/292 | P0 sözleşme/P1 |
| ASI-17 | Real-World Feedback & Negative Knowledge | Gerçek sonuçlar, başarısız deneyler, drift, kontrollü öğrenme | SRC-112/280–282, HCA-16/28 | P0 |
| ASI-18 | Global/Local Context Transfer | Ülke, dil, kültür, dönem, sektör ve segment genellenebilirliği | SRC-128/137/146/265 | P1 |
| ASI-19 | Safe Cross-Ecosystem Reuse | Yeni yeteneğin tüm uygun alanlarda erişimi, IP, izolasyon | SRC-187–202/245/275/291 | P0 |
| ASI-20 | Scientific Stability & Conflict Governance | Çelişki, yakınsama, uncertainty, kaynak bütçesi, abstention | SRC-108/115/158/273/274 | P0 |

## 3. Açık bilim, açık kaynak ve özgün bilimsel Ar-Ge

### 3.1 Araştırma kaynaklarının kapsamı

Sadece büyük firmalar veya Oxford gibi prestijli kurumlarla sınırlı kalma. Hakemli çalışmalar, meta-analizler, sistematik derlemeler, doktora tezleri, preprint'ler, bağımsız geliştiriciler, kamu laboratuvarları, standart kuruluşları, açık kaynak implementasyonlar, açık veri, replikasyon ve negatif sonuçlar araştırılabilir. Kurum prestiji, yıldız sayısı, citation sayısı veya bir makalenin açık erişimli olması tek başına bilimsel doğruluk değildir.

Araştırma iki farklı akışta yapılır: (a) platformun kendi özgün yöntemlerini geliştiren korumalı internal R&D; (b) yetkili müşteri projesine ilişkin izinli dış kanıt ve veri araması. İkinci akış kendi başına üretim formülü değiştiremez. Müşteri özel verisi ortak bilimsel arşive otomatik aktarılmaz.

### 3.2 Araştırmadan özgün metriğe geçiş

1. Ölçülmek istenen kavram, kullanım amacı, karar ve hata maliyeti tanımlanır.
2. Literatür sorguları, dahil/dışla ölçütleri ve araştırma tarihi kaydedilir. Çelişen bulgular ve başarısız replikasyonlar aranır.
3. Makale, veri, kod, algoritma, model ağırlığı ve standart lisansı ayrı ayrı incelenir; patent/telif/ticari kullanım ve redistribüsyon hakları değerlendirilir. Açık erişim açık kaynak lisansı değildir. Matematiksel fikir ile kod/metin/dataset'in kullanım hakkı farklıdır; gerektiğinde hukuk incelemesi yapılır.
4. Formülün tanımı, birimi, örneklem, koşul, istatistiksel varsayımlar, hata ve kaynak bağımlılığı çıkarılır. Sadece isim veya makale özetiyle uygulama yapılmaz.
5. Referans yöntem bağımsız olarak yeniden uygulanır veya uygun lisanslı kod sürümü sabitlenir. Test vektörleri, seed, dependency lock, SBOM, veri snapshot ve sonuçlar kaydedilir. Kaynak kod güvenliği ve supply-chain riski incelenir; bilinmeyen kod otomatik çalıştırılmaz.
6. Baseline yöntemle karşılaştırılır; veri sızıntısı, overfit, confounding, örneklem yanlılığı, ölçüm hatası, missingness ve dış geçerlilik test edilir. Zaman/ülke/segment bazında dış örneklem kullanılır.
7. Özgün kombinasyon veya yeni ölçüm önerisi varsa mevcut yöntemlerden farkı, matematiksel gerekçe, ilave tahmin/karar değeri, kalibrasyon, ablation ve belirsizlik ile belgelenir.
8. Bilimsel, güvenlik, lisans ve ürün kabul kapıları geçildikten sonra versiyonlanır. Model/formül registry üzerinden kontrollü yayımlanır. Geri alma, deprecation, retraksiyon ve drift takibi bulunur.

Bilimsel yenilik iddiası literatür/patent ve replikasyon incelemesi olmadan yapılmaz. LLM kaynak keşfi ve metin yapılandırmada yardımcı olabilir; kaynak uyduramaz, matematiksel doğruluğun hakemi olamaz, özel formül veya müşteri verisine kontrolsüz erişemez. Core sonuçları LLM kapalıyken de üretilebilmelidir.

### 3.3 Kaynak ve yöntem kayıt şeması (kavramsal)

```yaml
research_record:
  id: RESEARCH-CANDIDATE
  problem: null
  source_url: null
  doi_or_commit: null
  source_type: null
  publication_and_access_dates: null
  peer_review_and_retraction_status: unknown
  license_code_data_text_weights: separately_reviewed
  evidence_population_and_context: null
  method_and_assumptions: null
  units_and_measurement: null
  contradictions_and_negative_results: []
  reproduction_artifacts: []
  validation_results: []
  applicability_and_limits: null
  candidate_metric_ids: []
  reviewer_and_approval: null
  status: research_candidate
```

## 4. Bağlantılı bilimsel çekirdek ve kontrollü dinamikler

### 4.1 Mantıksal bileşenler

- **Sense:** İç kaynaklar, özel entegrasyon, dosya, deney, yetkili dış veriler ve ortak olay kayıtları.
- **Context & Evidence:** Ontoloji, kimlik eşleme, veri hakları, ölçüm güvenilirliği, point-in-time bağlam, kanıt ve çelişki.
- **Scientific Method Registry:** Bilimsel yöntem, girdi/çıktı, parametre, doğrulama, güvenlik ve hesaplama gereksinimi.
- **Adaptive Problem Solver:** Hedef, kısıt, gerekli alanlar, eksik veri, bilgi değeri, model uygunluğu ve maliyet bütçesi.
- **Cross-Matrix Impact:** Doğrudan/dolaylı etki, zaman gecikmesi, ortak neden, etkileşim, geri besleme, belirsizlik.
- **Simulation & Optimization:** İleri/tersine, karşıolgusal, parametrik, dinamik, stres ve çok amaçlı araştırma.
- **Innovation & Recovery:** Konsept, başarı ayrıştırması, kritik problem, sürüm, iyileştirme ve prototip.
- **Decision & Learning:** Yetkili karar, kontrollü deney, üretim geçişi, gerçekleşen etki ve öğrenme.

Bu bileşenler mevcut registry, orkestrasyon ve hesaplama modüllerinin genişletilmesi olabilir; fiziksel servis önerisi değildir.

### 4.2 Model bağlama sözleşmesi

Her modelin veri sınıfı, giriş/çıkış semantiği, birimleri, para birimi, grain, zaman adımı, coğrafya, geçerlilik alanı, belirsizlik ve hata durumu tanımlanmalı. Etki grafiğinde ilişki türleri `observed`, `hypothesized`, `causal_estimate`, `deterministic_dependency`, `constraint`, `scenario_assumption` gibi ayrı tutulur. Korelasyon otomatik olarak nedensel ok değildir. Yeni ilişki keşfi önce hipotez statüsünde; model grafiğine kabul doğrulamaya bağlı.

Finansal bağımlılıklar için deterministik, izlenebilir hesaplama grafiği; dinamik karşılıklı ilişkiler için uygun diferansiyel, ayrık zaman, state-space veya co-simulation çözümü araştırılabilir. Döngüler her zaman yasak değildir; kontrolsüz iş tetikleme döngüleri yasaktır. Çözümde zaman uyumu, başlangıç koşulu, tolerans, maksimum iterasyon, kaynak kotası, yakınsama ve kararlılık testi, fail-safe sonuç ve gerekirse abstention bulunur. Çelişen modeller zorla ortalanmaz; varsayımları, hata aralıkları ve model seçimi açıklanır. Ortak neden ve belirsizlik bağımlılığı korunur; aynı maliyet ve ekonomik etki birden fazla matriste tekrar toplanmaz.

### 4.3 Yöntem kataloğu (seçim adayları)

| Alan | Yöntem ailesi | Sınır |
|---|---|---|
| Temel matematik ve metrologi | Decimal finans, birim analizi, vektör, matris, tensör, ölçüm belirsizliği | Her yapı fiziksel matris olmak zorunda değil |
| Kompleks sistem | Graph/hypergraph, system dynamics, cybernetics, feedback, state-space, stok-akış | Emergent davranış iddiası simülasyon ve gerçek veriyle sınanır |
| Nedensel araştırma | SCM, deney, doğal deney, DID, karşıolgusal | Identifiability, ortak neden, spillover, positivity ve zaman sırası |
| İstatistik ve tahmin | Bayesian inference, time-series, regime detection, quantile, calibration | Zaman sıralı test, belirsizlik ve veri yetersizliği |
| Pazar ve insan | Conjoint, discrete choice, psychometrics, psychophysics, ABM, behavioral economics, game theory | Gerçek araştırma, örneklem ve kültürel bağlam |
| Mühendislik | MDO, DES, reliability, FMEA, QFD, TRIZ, Design for X, fiziksel model | Fiziksel test ve uzman onayı; ağır çözücüler entegrasyonla olabilir |
| Optimizasyon | LP/MIP, constraint programming, robust/stochastic, Bayesian, evolutionary, Pareto | Hard constraints ihlal edilemez; optimum garanti edilmez |
| Veri ve algı | Computer vision, NLP, multimodal, sinyal işleme, spektral analiz | Algılanan özellik ölçümle karıştırılmaz; görselden malzeme kesinliği yok |
| Karar bilimi | Value of Information, decision theory, sensitivity, reverse stress | Bilgi toplama maliyeti ve riskle orantılı hesaplama |

Basit kesin hesaplama → bağlamsal analiz → çapraz etki → tahmin → dinamik simülasyon → optimizasyon → tersine araştırma → inovasyon → deneysel doğrulama, ihtiyaca göre etkinleşebilen modlardır; sabit zorunlu sıra veya yeni standart değildir. Gerekli olmayan alan çalıştırılmaz. Bilimsel uygunluk, abonelik ve kaynak bütçesi ayrı kontrollerdir; ücretli paket bilimsel olarak uygunsuz modeli çalıştırmaz.

## 5. Dinamik maliyet, satış enflasyonu ve ekonomik etki ekosistemi

### 5.1 Girdi bazlı ekonomik gerçeklik

Tek bir TÜFE oranı bütün maliyetlere veya satış fiyatlarına otomatik uygulanmamalı. Gerçek alış faturası, sözleşme, BOM (malzeme listesi), hizmet girdileri, bordro/toplulaştırılmış işçilik, enerji tarifesi, ambalaj, depo, taşıma, finansman, gümrük, ödeme komisyonu, reklam ve diğer giderler ayrı zamansal seriler olmalıdır. Bir maliyetin hangi ürüne, hizmete, proje, rota, tedarikçi, şirket ve döneme ait olduğu izlenebilmelidir.

| Analitik kavram | Ayrım / ölçüm |
|---|---|
| Gerçek satın alma maliyeti | Fatura ve sözleşme koşulları; indirimi, iade, kur, teslim şekli, birim ve vergiyi koru |
| Girdi fiyat enflasyonu | Aynı nitelik ve birimdeki giriş fiyatlarının zaman içindeki değişimi; sabit sepet ile karışım etkisini ayır |
| Şirkete özgü maliyet endeksi | Tenant'ın ağırlıklandırılmış uygun girdi sepeti; kapsam ve baz dönem açıklanmalı |
| Ürün/hizmet maliyet endeksi | BOM, süreç veya cost-to-serve temelli; miktar, fire ve reçete değişimi fiyat etkisiyle karıştırılmaz |
| Gerçekleşen satış fiyatı endeksi | İskonto ve iadeler için uygun fiyat tanımı; eşleşen ürünler, sabit kalite, kanal ve para birimi |
| Ürün karması ve hacim | Ortalama satış fiyatındaki değişim gerçek fiyat artışı olmayabilir |
| Reel gelir/kâr | Uygun deflatör ile analitik karşılaştırma; resmî muhasebe enflasyon düzeltmesiyle aynı değildir |
| FX exposure | İşlem kuru, sözleşme kuru, çeviri kuru ve hedge ayrı; sabit kur görünümü ayrıca |
| Landed cost | Malzeme, tedarik, taşıma, sigorta, gümrük, geri alınamayan vergi ve uygun dağıtım kuralları |
| Pass-through | Girdi şokunun satış fiyatı ve talebe aktarımını tahmin; oran ve gecikme kanıt olmadan sabitlenmez |
| Margin compression | Fiyat, hacim, mix, kur, maliyet, iadeler, finansman, reklam ve ödeme etkilerinin ayrıştırılması |
| Working capital & liquidity | Nakit, stok, alacak, borç, vade ve finansman riskinin dinamik etkisi |

### 5.2 Referans hesaplama adayları — özgün IP iddiası değildir

- Sabit sepet (Laspeyres tipi) fiyat endeksi: `I(t)=100 × sum(q_i0 × p_it) / sum(q_i0 × p_i0)`. Eşleşmiş, aynı kalite/birim ve para birimindeki girdiler; eksik girişler için ayrı kapsama/yenileme politikası. Zincirleme, Paasche veya Fisher alternatifleri ayrı değerlendirilir; bu basit formül resmi istatistik yöntemi olarak otomatik kabul edilmez.
- Reel karşılaştırma: `real_value_t = nominal_value_t / (deflator_t / 100)`; deflatör bazının 100 olduğu ve ölçüm amacına uygun olduğu durumda. Reel kâr analitik gösterimi, mevzuata göre enflasyon muhasebesinin ikamesi değil.
- Sabit miktar/BOM doğrudan maliyet farkı: `delta_C = sum(q_i0 × (p_it - p_i0))`. Miktar, fire, değişen BOM, tedarikçi mix ve etkileşim terimleri ayrıca ayrıştırılır.
- Fiyat-hacim farkı için açık bir sıra: `delta_revenue = q0 × (p1-p0) + p1 × (q1-q0)`. Başka ayrıştırma sırası farklı bileşenler verir; yöntem sabitlenir, mix ve kur eklenince toplam fark tam mutabık olmalıdır. Nedensel açıklama değildir.
- Örnek portföy optimizasyonu: risk ve nakit sınırları altında beklenen ekonomik değer, hizmet seviyesi ve dayanıklılık hedefleri. Tek bileşik skor zorunlu değil; uygun Pareto seçenekleri gösterilir. Risk, korelasyon ve etki dağılımları doğrulanmadan tahmini parametreler kesin sonuç sayılmaz.

### 5.3 Kurgusal girdi sepeti örneği

Bir ürünün birim değişken maliyeti 250 TL olsun. Hammadde 120→144, ambalaj 30→45, işçilik 50→55, lojistik 40→52, diğer 10→10 TL. Aynı girdilerin miktarı, kalite ve döviz bazının sabit kaldığı varsayımıyla toplam maliyet 306 TL olur; girdi sepeti artışı %22,4. Ambalaj fiyatındaki %50 artışın toplam birim maliyete katkısı 15 TL'dir; tek başına %50 maliyet enflasyonu değildir. Satış fiyatı 400→460 TL (+%15) ise bu sade örnekte birim katkı 150→154 TL, katkı marjı %37,5→yaklaşık %33,48 olur. Satış hacmi, iade, ödeme, reklam ve diğer giderler değişebilir; bu nedenle toplam kârın arttığı söylenemez. Bu örneğin verileri tamamen kurgusal, fiyatların vergi hariç ve listelenen giderlerin bütün ilgili değişken maliyetler olduğu varsayılmıştır.

### 5.4 Zaman, coğrafya ve dış olaylar

Savaş/çatışma, siyasi karar, yaptırım, tarife, liman veya rota kesintisi, doğal afet, hava, enerji, kur/faiz, grev, sezon, tatil, yerel ücret, tüketici gelirleri, rakip promosyonu gibi olaylar araştırılabilir. Olayın haber tarihi, gerçekleşme tarihi, bilgiye erişim tarihi, revizyonu, coğrafyası, etkilenen sektör/ürün/rota ve kaynak güveni ayrı tutulur. Olayın varlığı şirket etkisinin kanıtı değildir. Olay verisini finansal etkiye çevirmek için gerçek maruziyet bağı gerekir: menşe, tedarikçi, BOM, alternatif rota, stok, sözleşme fiyat sabitlemesi, taşıyıcı, kur ve hedging, teslim şekli, bölgesel pazar ve tüketici segmenti.

Örnek zincir: bölgesel tedarik kesintisi → belirli ambalaj hammaddesinin temin süresi/fiyatı → tedarikçi alternatifi veya güvenlik stoku → paket geometrisi/hasar riski → hacimsel ağırlık ve rota tarifesi → landed cost → bölgesel fiyat/rekabet/ödeme tercihi → talep ve iade → nakit/katkı payı → Ar-Ge veya kaynak değişikliği. Alternatif yollar farklı gecikmeler ve belirsizlikler içerir. Girdi fiyatında zaten gerçekleşmiş şok, aynı olayın ayrıca ek maliyet olarak ikinci kez yazılmasıyla şişirilmemeli.

Her şirketin etkisi özel hesaplanır; izinli ortak dış veri bir kez toplanıp tekrar kullanılabilir. Lisans bölgesi, abonelik, amaç, tenant yetkisi, güncellik ve veri saklama kurallarına uyulur. Politik görüş veya hassas kişisel özelliklere göre bireysel profil çıkarılmaz.

### 5.5 Dinamik takip ve senaryo yenileme

Maliyet/BOM, kontrat, taşıma tarifesi, kaynak serisi, olay, ürün sürümü veya model değiştiğinde etkilenen bağımlılıklar tespit edilir. Önemlilik, güven, yaş ve hesaplama maliyetine göre yeniden değerlendirme tetiklenir. Güncel tahmin ayrı bir sürümdür; kilitli eski senaryo değişmez. Rebase kullanıcı/onay politikasıyla yapılır; kapanmış finansal dönem doğrudan yeniden yazılmaz. Veri gecikmesi veya iptali gösterilir; güncel olmayan sonuç yeni ölçüm gibi sunulmaz. Yalnızca kritik ve eyleme dönüştürülebilir sinyal üretilir.

## 6. İnsan psikolojisi, nöropazarlama ve çok duyulu algı

| Alan | Girdi ve ölçüm | Kullanım ve sınır |
|---|---|---|
| Psikoloji ve biliş | Deney, anket, görev testi, dikkat, bilişsel yük, güven, beklenti, hafıza | Bağlama özgü; satın alma verisi beyin ölçümü değildir |
| Renk ve ışık | Spektral yansıma, CIELAB, Delta E, aydınlatma, ekran/cihaz profili, kontrast | Görsel-gerçek ürün farkı, erişilebilirlik, renk tercihi; evrensel renk-satış yasası yok |
| Ses ve frekans | Hz, dB SPL referans/mesafe, dBA ve maruziyet süresi, phon/sone, LUFS, spektrum, roughness/ sharpness, tempo | Algısal konfor, ses kimliği, gürültü, reklam deneyimi; Hz ve dB farklıdır, LUFS SPL değildir |
| Dokunma ve ergonomi | Doku, sertlik, ağırlık, açılma kuvveti, antropometri, kullanım testi | Fiziksel test gerekir, görselden güvenilir dokunsal ölçüm yapılmaz |
| Koku ve tat | Kör duyusal panel, uygun laboratuvar ve koşul bilgisi | Kategori uygunsa; güvenlik ve hijyen şartları |
| Çapraz duyusal algı | Görsel/işitsel/dokunsal kombinasyon, deney tasarımı | Etkileşimler koşula, kültüre, ürüne ve bireye bağlı |
| Nörobilim | Onaylı protokol, göz takibi, EEG, GSR/EDA ve diğer uygun yöntemler | Her sinyal farklı şeyi ölçer; EDA uyarılma ile ilişkili olabilir ama duygu türünü kanıtlamaz; göz takibi dikkat/algı niyetiyle eşdeğer değildir |
| Davranışsal ekonomi | Tercih, fiyat, ödeme, zaman, alternatif, karar sürtünmesi | Gerçek tercih deneyleri ve temsili örneklem; kişisel zayıflık sömürüsü yok |
| Kültür ve çevre | Yerel pazar araştırması, dil, ortam, dönem, kullanım senaryosu | Stereotip veya kişiye hassas özellik ataması yapılmaz |

Akustik ve renk analizinde fiziksel ölçüm, algısal ölçüm ve ticari etki üç ayrı katmandır. Belirli Hz, renk, desibel veya ritmin insanı satın almaya zorladığına ilişkin iddialar kullanılmaz. Güvenli dinleme sınırları, erişilebilirlik, araştırma etik onayı gerektiğinde, bilgilendirilmiş izin, veri minimizasyonu ve amaca bağlı kullanım ön koşuldur. Ham biyometrik veri ortak model eğitimine varsayılan olarak alınmaz; kişisel psikolojik/neural profiling, gizli manipülasyon ve karanlık tasarım kalıpları kapsam dışıdır.

## 7. Universal Innovation & R&D Lab

### 7.1 Kullanım modları ve veri

Başarılı ürün/hizmet/süreçten yeni alternatif oluşturma, başarısız varlığı kurtarma, hedefe göre tersine çözüm, pazar boşluğu keşfi, farklı ürünlerden izinli özellik birleştirme, portföy genişletme, rakiplerden farklılaşma, yeni bölgesel varyant ve yeni iş modeli araştırması aynı çekirdeği kullanır. Kendi veri sistemleri, şablon, dosya, izinli rakip yorumları/görselleri/fiyatları, pazar ve dış veri kaynakları, gerçek kalite ve iade kayıtları, araştırma verisi bağlanabilir.

Ürün/varlık analitik profili fiziksel, görsel, işlevsel, ekonomik, operasyonel, duyusal, kalite, rekabet, yaşam döngüsü ve bölgesel özellikleri sürümleriyle taşır. Bu profil tek skor değildir. Rakip satışlarının bilinmediği durumlarda tahmin/proxy açıkça işaretlenir. Rakip yorumları örneklem yanlılığı, sahte yorum, dil, farklı platform ölçekleri ve haklar açısından incelenir. Başarılı olanlar kadar başarısız ve yakın başarısız ürünler değerlendirilir; survivorship bias ve reklam/dağıtım etkileri kontrol edilir.

### 7.2 Uçtan uca akış

1. Referans varlığı veya yeni hedefi seç; başarıyı satış tek başına değil katkı, nakit, kalite, müşteri, risk ve süreklilik açısından tanımla.
2. Başarı ve başarısızlık etkenlerini ayrıştır; gözlenen ilişki ile nedensel kanıtı ayır; ilgili matrislerde veri ve bilgi boşluğu bul.
3. İzinli dış araştırmayı başlat: rekabet, yorum, ürün özelliği, fiyat, trend, patent/tescil, tedarik, bilim, makroekonomi, lojistik, mevzuat.
4. Kritik müşteri ihtiyaçlarını QFD, uygun tercih araştırması ve uzman görüşüyle ölçülebilir gereksinimlere dönüştür. Hipotez ve güven düzeyi saklanır.
5. Yeni konsept veya seçici değişiklik alternatifleri oluştur. Tasarım, malzeme, ses, renk, ambalaj, fiyat, dağıtım ve hizmet alternatiflerini kısıtlı biçimde değerlendir; özgünlük ve haklara saygı.
6. Cross-ecosystem simulation: uygun iç/dış etkiler, özgün/standart metrikler, bilimsel yöntemler, coğrafya ve ekonomik senaryolar birlikte çalışır. Ürün portföyündeki kanibalizasyon ve tamamlayıcılık, finans, nakit, kalite, iade ve tedarik etkileri hesaplanır.
7. İleri/tersine çözüm: hedeflenen iade/kâr/maliyet/konfor veya pazar erişimi için uygulanabilir alternatifler; kesin çözüm yoksa nedenleri, veri açığını, alternatif hedefi ve deney önerisini bildir.
8. Teknik gereksinim, tahmini birim maliyet, hedef fiyat aralığı, prototip, üretilebilirlik, risk, test planı, beklenen artımlı değer ve karar belgesi üret. CAD/CAE/PLM/MES veya laboratuvarın yerine geçme; gerektiğinde bu araçlara güvenli çıktı aktar.
9. Prototip ve kontrollü doğrulama; uzman, kalite ve ekonomik onay; pilot üretim; gerçek pazarda ölçüm; sonuçları karar ve model registry'ye geri besle.

### 7.3 Targeted Recovery — başarısızlığı seçici geliştirme

Bütün konsepti elemek yerine korunan başarılı/bağlayıcı özellikler (`attribute locks`), kritik eksiklik, olası kök neden, değişim maliyeti, fizibilite ve etki grafiği tanımlanır. Değişiklikler yeni branch ve ürün/varlık sürümünde yapılır. Baseline korunur. Her değişiklik tüm ilgili sistemlerde yeniden simüle edilir; önceden başarılı özellikler için regression test yapılır. Yeni sürüm güvenlik veya kalite kriterini karşılamazsa piyasaya geçemez. Çözümsüz, ekonomik olmayan, hukuken veya teknik olarak uygunsuz ürünler için durdurma da meşru sonuçtur.

Örnek: popüler cam vazo yurt dışında hasar görüyor. Sadece iade oranı değil malzeme, paket boyutu, kırılganlık, taşıma rotası, paketleme girdisinin enflasyonu, taşıyıcı hacimsel ağırlık tarifesi, depo, ülke vergisi, müşteri renk/biçim tercihi, fiyat algısı, rekabet ve satın alma gücü birlikte incelenir. Daha kalın ambalaj hasarı azaltabilir ancak taşıma ve depolamayı pahalılaştırabilir. Alternatifler: daha kompakt varyant, farklı geometri/malzeme, bölgesel depo, rota veya taşıyıcı, koruyucu tasarım. Gerçek paketleme ve dayanıklılık testleri gerekir; fotoğraftan hasar olasılığı kesinleştirilmez. Örnek bir hipotezdir, gerçekleşmiş vaka değildir.

### 7.4 Virtual Market Laboratory

Henüz piyasada olmayan ürünleri veya hizmetleri gözlenen pazar bilgisi, geçerli tüketici modelleri, fiyat/rekabet, reklam, ödeme, tedarik, lojistik, makro ve global olay senaryoları ile test etmeye yönelik ileri araştırma modu. Sanal tüketici modelinin kalibrasyonu, gerçek dış örneklem testi, zaman ve coğrafya aktarımı, uncertainty, alternatif model karşılaştırması ve gerçek pilot zorunludur. Bir LLM'ye tüketici rolü verip oluşturulan cevaplar gerçek satın alma olasılığı değildir. Sentetik veriler, tahmin ve gözlenen gerçek ayrı sınıflarda kalır. Bu yetenek için HCA-04 ve ASI-14 kapsamında feasibility gate gerekir.

## 8. Ürün / hizmet / süreç / şirket yaşam döngüsü

`Sense → Understand → Discover → Create → Simulate → Diagnose → Repair → Optimize → Validate → Approve → Release → Measure → Evolve`

Döngü sabit sıra değildir; başarısız test tasarıma, eksik bilgi araştırmaya, ekonomik şok yeniden simülasyona dönebilir. Release, müşterinin yetkili üretim/operasyon sisteminde gerçekleştirdiği işlemdir. Platform kendi başına üretim makinesi, fiyat, reklam, yatırım veya ödeme kontrolü yapmaz. Üretim onayında teknik uzmanlık, güvenlik, kalite, mevzuat ve insan onayı zorunlu kapıdır; ekonomik skor bu kapıları geçersiz kılamaz. Deney sonuçları veya yeni bilimsel yayın doğrulanmadan model production'a otomatik terfi etmez.

Geliştirme nesnesi ürün olmak zorunda değildir: üretim süreci, bakım yatırımı, SaaS özelliği, hizmet paketi, B2B kontrat, tedarik planı, lojistik güzergâh, holding sermaye tahsisi veya yeni bir işletme konsepti aynı çerçeveden uygun modellerle yararlanır.

## 9. Özgün metrik adayları ve bilimsel sınırlar

Aşağıdaki adlar araştırma hipotezleridir, bilimsel geçerliliği kanıtlanmış metrik veya özel IP iddiası değildir. Önce mevcut standart ölçümün yeterli olup olmadığı araştırılır. Bir vektör veya ölçüm kümesi, yapay birleşik 0–100 skordan daha doğru olabilir.

| Aday aile | Ölçüm hedefi | Asgari veri / sınama |
|---|---|---|
| Input Cost Exposure / Inflation | Girdi ve maliyet sepeti maruziyeti | BOM, sabit birimler, fiyat serileri, dönem; gerçek maliyet mutabakatı |
| Price–Cost Transmission | Girdi artışından satış fiyatına gecikmeli aktarım | Tarihsel panel, fiyat ve maliyet, confounder, nedensel sınırlar |
| Margin Resilience / Demand Fragility | Şok altında ekonomik ve talep dayanıklılığı | Uygun kalibre senaryo, ortak faktör ve duyarlılık |
| Expectation–Reality Gap / Visual Fidelity | Beklenti ile gerçek deneyim/temsil farkı | Eşleşen ürün görseli, ölçüm, yorum, iade ve kontrol |
| Sensory Congruence / Acoustic Comfort | Çok duyulu uyum ve ses deneyimi | Kontrollü ses/renk/duyusal test, psikofizik ve ölçüm protokolü |
| Perceived Value / Attribute Sensitivity | Algılanan değer ve özelliğe duyarlı tercih | Conjoint veya gerçek tercih verisi, segment ve kalibrasyon |
| Return Propensity / Cost-to-Serve | İade olasılığı ve ekonomik etkisi | Olgunlaşmış kohort, sipariş/teslim/iade nedeni ve maliyet |
| Competitive Substitution / Unmet Demand | Rakip ikame ve karşılanmamış ihtiyaç | İzinli pazar/yorum, gerçek veya kalibre tercih, örneklem kontrolü |
| Success Transferability | Başarı etkeninin yeni kategori/ülkeye aktarımı | Başarılı ve başarısız kohort, dış validasyon, transportability |
| Innovation Value / Cannibalization | Yeni varlığın artımlı değeri ve mevcut portföye etkisi | Portföy, talep ve maliyet modelleri, kontrollü lansman |
| Recoverability / Innovation Retention | Kritik sorunun çözülebilirliği ve başarılı özelliklerin korunması | Sürüm, kısıt, test, değişim maliyeti ve gerçek prototip |
| Cross-Matrix Impact / Decision Sensitivity | Bağlı etki ve karar duyarlılığı | Tipli grafik, bağımsız şoklar, ortak neden, belirsizlik |
| Evidence Strength / Readiness | Kanıt ve hazır olma durumu | Kanıt türleri, validasyon, zorunlu kapılar; readiness tek skorla aşılmaz |

Her aday için registry kaydı: matematiksel tanım, semantik, birim, yön, veri ve bağlam, örneklem, zaman, kapsam, null, hata, normalization, aggregation, bağımlılık, geçerlilik, baseline, deney, bilimsel onay, sürüm, erişim sınıfı ve maliyet. Özellikle özgün formüller yalnızca korumalı sunucu/Ar-Ge ortamında bulunur; kullanıcı açıklamasında standart finansal hesap izlenebilirliği ve güvenilirlik korunurken gizli katsayı/formül/weights ifşa edilmez.

## 10. Matris ailesi çapraz etkileşim denetimi

| Alan | Örnek karşılıklı ilişkiler | Kontrol |
|---|---|---|
| Product/Quality/Return | Tasarım, üretim partisi, kusur, beklenen/gerçek deneyim | İade ve iptal ayrımı, neden güveni |
| Market/Competitive/Organic | Pazar, kategori, rakip, arama, fiyat ve görünürlük | Proxy gerçek satış sayılmaz |
| Consumer/Neuroscience/Behavioral | Tercih, algı, dikkat, seçim ve ödeme | Ölçüm türü ve etik izin |
| Creative/Advertising/Conversion | Mesaj, görsel, ses, trafik, dönüşüm ve beklenti | Attribution, gözlem, nedensellik ayrı |
| Pricing/Payment/Loyalty/Subscription | Fiyat, ödeme, taksit, ödül, yenileme ve bütçe | Tahsilat ve gelir ayrımı, mükerrer indirim yok |
| Supply/Inventory/Process/Capacity | Tedarik, makine, kaynak, kalite, stok, darboğaz | Kapasite gerçek satış sayılmaz |
| Logistics/Packaging/Materials | Geometri, ağırlık, kırılganlık, paket, rota, hasar | Fiziksel test, gerçek taşıyıcı tarifesi |
| Macro/Global Event/Geographic | Enflasyon, politika, kur, bölge ve olay | Maruziyet, gecikme, coğrafi geçerlilik |
| Financial/Working Capital/Risk | Gelir, gider, katkı, sermaye, likidite, risk | Tam mutabakat, belirsizlik ve double count |
| Scenario/Innovation/Decision | Hedef, varsayım, alternatif, test, sürüm ve değer | Actual ayrımı, onay ve feedback |

Bu tablo mevcut 64 matris adı denetiminin (HOLISTIC ek B) yerine geçmez. Her aday atomik requirement ve dependency mapping çalışmasında mevcut matrislere bağlanmalı. Malzeme, duyusal algı, inovasyon, maliyet enflasyonu, olay maruziyeti ve ürün kurtarma için ayrı matris ancak yeni grain, semantik veya bilimsel ihtiyaçla gerekçelendirilir. Yeni bir bilimsel model kaydolduğunda yetki ve model uygunluğu dahilinde mevcut simülasyon ve analiz modlarında yeniden kullanılabilmelidir.

## 11. UX ve veri/işletim sınırları

- Kullanıcı bir problem, ürün, proje, maliyet kalemi, hedef veya şablon seçerek araştırma/simülasyon başlatabilir. Chatbot değildir; yapılandırılmış çalışma alanı ve kontrol formu.
- Veri seçici: connected actual, onaylı manuel actual, Excel/CSV senaryo, plan, sentetik veya hibrit overlay. HCA-01–04 ve CA kuralları geçerlidir. Dosya formülü/macrosu çalıştırılmaz, gerçek kayıt üzerine yazılmaz.
- Model ve kaynak uygunluğu paneli: hangi alanlar çalıştı, hangileri neden çalışmadı; missing data, stale data, uncertainty, model sürümü, kanıt türü, kaynak kapsamı ve maliyet/bütçe.
- R&D workspace: sürümler, kilitli özellikler, kritik eksikler, alternatifler, trade-off, Pareto, test planı ve insan kararları. Gerekli durumda bilimsel araştırma rolü ve erişim sınırı.
- Actual/estimate/forecast/scenario/target ayrımı bütün grafik, tablo, export ve API'lerde korunur. Çoklu tenant, holding ve iş birimi izinleri her türetilmiş sonuçta kontrol edilir.
- Dış doküman, yorum, dosya, kod veya API çıktısı güvenilmeyen veri kabul edilir. Prompt injection, veri zehirleme, sahte yorum, lisans ihlali, SSRF, zararlı kod ve veri sızıntısı kontrolleri uygulanır. Fiziksel simülasyon paketleri sandbox ve supply-chain değerlendirmesi olmadan alınmaz.
- Paylaşılan dış kaynak kütüphanesi tenant özel etkileri veya özel AR-GE bilgilerini açığa çıkarmaz. Araştırma sorguları da müşteri sırrı taşıyabilir; dışarı gönderilecek içerik ve egress politikası incelenir.

## 12. Referans araştırma haritası

Aşağıdaki bağlantılar 26 Kasım 2026 tarihinde yapılan hedefli kamuya açık kaynak taramasında bulunan veya önceki tartışmalarda belirlenmiş araştırma başlangıçlarıdır. **V** bu turda arama sonucuyla desteklenen odak; **A** önceki tartışma/bağımsız araştırma adayı, bu turda ayrı doğrulanmamış. V etiketi de tam lisans, kaynak kod, bilimsel replikasyon, ücretli ürün testi veya API erişim doğrulaması anlamına gelmez. Hiçbir kaynak otomatik teknoloji seçimi değildir.

| ID | Kaynak / bağlantı | Araştırma amacı | Statü |
|---|---|---|---|
| R01 | [Oxford Crossmodal Research Laboratory](https://www.psy.ox.ac.uk/research/crossmodal-research-laboratory) | Duyuların etkileşimi ve algı araştırması | V |
| R02 | [Oxford Research Archive — Crossmodal correspondences and attention](https://ora.ox.ac.uk/objects/uuid%3Ab7e58b56-7f82-482d-92b4-269158242204) | Ambalaj ve çapraz duyusal dikkat araştırması | V |
| R03 | [Spence — Multisensory design](https://doi.org/10.1002/mar.20392) | Duyusal ürün tasarımı; yöntem ve sınırlar | V |
| R04 | [ISO 226:2023](https://www.iso.org/standard/83117.html) | Eşit gürlük eğrileri; standardın koşulları ve lisansı | V |
| R05 | [CIE](https://cie.co.at/) | Renk, ışık, metrologi ve renk farkı standartları | A |
| R06 | [NIST/SEMATECH Statistics Handbook](https://www.nist.gov/programs-projects/nistsematech-engineering-statistics-handbook) | Deney tasarımı, kalibrasyon, istatistik, süreç ve güvenilirlik | V |
| R07 | [NASA OpenMDAO](https://software.nasa.gov/software/LEW-18550-1), [OpenMDAO](https://openmdao.org/) | Açık kaynak çok disiplinli tasarım analizi ve optimizasyon; ticari uyarlama PoC | V |
| R08 | [OpenMDAO makalesi](https://doi.org/10.1007/s00158-019-02211-z) | MDO mimarisi, yöntem ve yeniden üretilebilirlik | V |
| R09 | [Functional Mock-up Interface](https://fmi-standard.org/docs/3.0.2/) | Model exchange ve co-simulation sözleşmesi; fiziksel solver entegrasyon adayı | V |
| R10 | [OpenAlex](https://openalex.org/transparency) | Akademik metadata keşfi; kendi veri lisansı CC0, her bağlı makalenin lisansı ayrı | V |
| R11 | [Crossref REST API](https://www.crossref.org/documentation/retrieve-metadata/rest-api/) | DOI, yayın metadata ve düzeltme/ilişki araştırması | V |
| R12 | [Zenodo](https://zenodo.org/), [arXiv](https://arxiv.org/), [Open Science Framework](https://osf.io/) | Açık bilim, bağımsız çalışma, kod/dataset versiyonu; lisans öğe bazlı | A |
| R13 | [OECD Input-Output Tables](https://www.oecd.org/en/data/datasets/input-output-tables.html) | Sektörler arası girdi/çıktı ve ekonomik maruziyet; firma BOM ikamesi değil | V |
| R14 | [World Bank Commodity Markets](https://www.worldbank.org/en/research/commodity-markets) | Pink Sheet emtia fiyat serileri; gerçek yerel tedarik fiyatı değil | V |
| R15 | [TÜİK Yİ-ÜFE metodoloji örneği](https://veriportali.tuik.gov.tr/tr/press/58034/metadata) | Üretici fiyatı endeksi ve kapsam; şirket maliyet sepeti ile ayrım | V |
| R16 | [Eurostat PPI metadata](https://ec.europa.eu/eurostat/cache/metadata/EN/sts_ind_pric_esms_it.htm) | Üretici fiyatı metodoloji örneği; ülke/seri kapsamı | V |
| R17 | [TCMB EVDS duyurusu](https://tcmb.gov.tr/wps/wcm/connect/TR/TCMB%2BTR/Main%2BMenu/Duyurular/Basin/2026/DUY2026-03) | Ekonomi ve finans serileri; erişim ve güncel API koşulları incelenmeli | V |
| R18 | [GDELT](https://gdeltproject.org/data.html) | Global olay ve haber sinyali; doğrulama, yanlılık, mükerrer olay | V |
| R19 | [UN Comtrade](https://comtradeplus.un.org/), [IMF Data](https://data.imf.org/) | Ticaret ve makro göstergeler; revizyon ve kullanım hakları | A |
| R20 | [SciPy](https://scipy.org/), [statsmodels](https://www.statsmodels.org/), [PyMC](https://www.pymc.io/) | Sayısal, ekonometrik ve Bayesian yöntem adayları | A |
| R21 | [DoWhy](https://www.pywhy.org/dowhy/), [EconML](https://www.pywhy.org/EconML/) | Nedensel çıkarım; identifiability ve gerçek veri validasyonu | A |
| R22 | [OR-Tools](https://developers.google.com/optimization), [Pyomo](https://www.pyomo.org/) | Kısıtlı optimizasyon; solver/lisans seçimi | A |
| R23 | [Mesa](https://mesa.readthedocs.io/), [SimPy](https://simpy.readthedocs.io/) | Agent-based ve discrete-event simülasyon araştırması | A |
| R24 | [ASQ](https://asq.org/quality-resources), [ISTA](https://ista.org/) | Kalite, FMEA/QFD ve taşıma ambalajı testleri; uygun test seçimi | A |
| R25 | [Buynomics](https://www.buynomics.com/), [NIQ BASES](https://nielseniq.com/) | Tüketici simülasyonu ve yeni ürün testi | A |
| R26 | [Centric Software](https://www.centricsoftware.com/), [Qualtrics](https://www.qualtrics.com/) | Ürün/pazar zekâsı, müşteri araştırmaları ve tercih testleri | A |
| R27 | [iMotions](https://imotions.com/), [Tobii](https://www.tobii.com/), [HEAD acoustics](https://www.head-acoustics.com/) | Biyometrik, göz takibi ve akustik araştırma araçları | A |
| R28 | [Ansys](https://www.ansys.com/), [COMSOL](https://www.comsol.com/), [Siemens Teamcenter](https://plm.sw.siemens.com/en-US/teamcenter/) | Fiziksel model, ürün yaşam döngüsü ve değişiklik yönetimi; entegrasyon adayı | A |
| R29 | [WIPO PATENTSCOPE](https://patentscope.wipo.int/) | İnovasyon literatürü, patent/tescil araştırması; hukuk görüşü yerine geçmez | A |
| R30 | [o9 Solutions](https://o9solutions.com/), [Palantir Foundry](https://www.palantir.com/platforms/foundry/) | Bağlantılı kurumsal model, ontoloji, planlama ve simülasyon | A |

Bu liste kapalı değildir. Bağımsız geliştiricilerin repo, commit, yayın, lisans, benchmark ve testleri aynı kanıt standartlarıyla araştırılır. Açık kaynak araçların tümü platforma dahil edilmez. Farklı uygulama, yöntem ve lisans alternatifleri araştırılır; standart dokümanların tamamı kopyalanmaz.

## 13. Asgari kabul ve bağımsız keşif kapıları

| Test | Başarı koşulu |
|---|---|
| A01 — Girdi enflasyonu | Ambalaj fiyat artışını gerçek maliyete doğru bağla; TÜFE'yi otomatik maliyet yapma; sabit sepet ve mix ayrımı |
| A02 — Zaman ve para | Baz dönem, birim, kur, yayın/revizyon tarihi değişiminde aynı as-of veriden tekrarlanabilir sonuç; actual korunur |
| A03 — Olay maruziyeti | Aynı bölgesel kesinti iki farklı tedarik yapısında farklı sonuç verir; maruziyet yoksa otomatik etki yok; double count testi |
| A04 — Model bağlama | Uyuşmayan birim/grain/zaman reddedilir; döngü toleransı ve hesaplama bütçesi kontrol edilir; non-convergence açık hata |
| A05 — Açık kaynak Ar-Ge | Kaynak, lisans, kod sürümü, baseline, veri, test ve reviewer yoksa production metriği oluşturulamaz |
| A06 — Bilimsel abstention | EEG olmayan dataset'ten neural ölçüm, satış kanıtı olmayan rakipten kesin satış veya test edilmemiş malzemeden dayanıklılık iddiası üretilmez |
| A07 — Bağımsız simülasyon | Excel/CSV ve kullanıcı şablonu ile entegrasyonsuz çalışma; geçersiz veri reddi; gerçek finansal veri değişmez |
| A08 — Tersine çözüm | Hedef ve sert kısıtlarla alternatifler; imkânsız hedef için infeasibility ve gerekli araştırma; uydurma optimum yok |
| A09 — Kurtarma | Kritik lojistik/akustik sorunu iyileştiren branch, kilitli özellikleri ve güvenlik şartlarını ihlal edemez; diğer matrislerde regression |
| A10 — Global uyarlama | Ülke/rota/dönem, tedarik, mevzuat, talep ve fiyat farklılığı ayrı; veri yetersizse genelleme yok |
| A11 — Üretime geçiş | Fiziksel güvenlik/kalite/uygunluk testleri, ekonomik değerlendirme ve insan onayı tamamlanmadan release yok |
| A12 — Gerçekleşen etki | Pilot ve gerçek satış/kalite/iade verisi baseline ile kıyaslanır; nedensel atıf ancak yöntem uygunsa; başarısızlık arşivlenir |
| A13 — İzolasyon ve IP | Tenant A araştırması tenant B'ye sızmaz; dış kaynak sorgusuna özel formül/PII gönderilmez; export/cache/log kontrolü |
| A14 — Yeni yetenek yeniden kullanımı | Yeni geçerli ölçüm/model uygun matrislerde yapılandırmayla erişilebilir; müşteriye özel kod dalı zorunlu değil |
| A15 — Sektör bağımsızlık | Commerce ve e-ticaret dışı (ör. üretim) iki küçük pilot aynı ortak hesaplama/senaryo sözleşmesini kullanır |
| A16 — Drift ve kaynak iptali | Model veya veri kaynağı iptalinde etkilenmiş sonuçlar işaretlenir; yeniden hesaplama kontrollü, rollback ve audit mümkün |

İlk uygulama dilimi önerisi: mevcut ilk ticari çekirdek pilotu + küçük bir üretim/kurumsal pilot; sabit veri kümesi, maliyet endeksi, kaynak/method registry, basit ileri/tersine what-if ve kritik ürün iyileştirmesi hipotezi. Fiziksel co-simulation, gerçek nörobilim, ABM, sanal pazar, yeni özgün indeksler ve ileri optimizasyon daha sonra kendi kanıt kapılarından geçer. İlk sürümün bütün disiplinleri çalıştırması veya tüm kaynaklara bağlanması şart değildir.

## 14. Bilgi tabanına ekleme ve karar politikası

Bu belge proje kökünde tutulur ve `INDEX.md` üzerinden keşif girdisi olarak erişilir:

```markdown
- [ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md](ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md) — Açık bilim, dinamik ekonomik etkiler, çok duyulu algı, bütünleşik simülasyon, tersine zekâ ve Ar-Ge yaşam döngüsü.
```

Mevcut D-017 özel analiz ve D-018 sektör bağımsız keşif kararları geçerlidir. ASI adayları için ayrıca onaylı kapsam kararı oluşturulmadı; gerektiğinde kullanıcı onayı ve doğrulama kanıtıyla karar kaydına ayrı kayıt eklenir. `PRODUCT-BASELINE.md` ve `ARCHITECTURE-HYPOTHESES.md` bu belgeye kısa referans verir. Orijinal 14 belge, kaynak indeksleri ve JSON manifestleri değiştirilmez. Yeni belge tek başına tüm önerileri onaylı zorunlu özellik yapmaz. Çelişki çıkarsa sessizce kaynak değişikliği yapılmaz; karar kaydı üzerinden çözülür. İsim henüz belirlenmedi; AI sohbet yasağı, finansal ve bilimsel bağımsızlık, read-only varsayılan entegrasyon ve IP sınırları korunur.

**Kapanış ilkesi:** Platform, her yeni bilimsel yeteneği yalnızca bir ekrana eklemek yerine uygun olduğu bütün ekosistemlere kazandırmayı hedefler. Bilimsel doğruluk, kanıt, erişim, insan güvenliği, ekonomik fayda ve hesaplama maliyeti birlikte yönetilir. Keşif açıktır fakat sonsuz değildir: doğrulama kapıları ve ölçülebilir iş değeri ile ilerlenir.

**Sınırlar:** Bu belge önceki konuşmalar ve erişilebilen mevcut kaynak bölümleri ile hedefli kamuya açık referans araştırmasına dayalı sentezdir. Yeni bir 293-bölümlük tam atomik audit, tüm linklerin canlı API/lisans doğrulaması, kod benchmark, özgün formül validasyonu veya bağımsız deney yapılmamıştır. Örnekler kurgusal; bütün adaylar keşif ve kabul koşullarına tabidir. Paket içindeki sabit kaynaklar değiştirilmemiştir.
