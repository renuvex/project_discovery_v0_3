---
id: EXP-TEMPORAL-001
version: 0.1.0
status: discovery-proposal
language: tr-TR
date: 2026-11-26
---
# Temporal Intelligence & Prospective Validation — Yaşayan bilimsel zaman, kayıt ve gerçeklik doğrulaması

> **Belge kartı** · Durum: keşif adayı ([sözlük](../INDEX.md#belge-durumu)) · Okuma katmanı: P 4, Y 3, U 25 aday · Ortak yetenekler: [OY-01](../CAPABILITY-MAP.md#oy-01) [OY-10](../CAPABILITY-MAP.md#oy-10) [OY-11](../CAPABILITY-MAP.md#oy-11) [OY-12](../CAPABILITY-MAP.md#oy-12) [OY-17](../CAPABILITY-MAP.md#oy-17) [OY-20](../CAPABILITY-MAP.md#oy-20) [OY-23](../CAPABILITY-MAP.md#oy-23) [OY-24](../CAPABILITY-MAP.md#oy-24) [OY-26](../CAPABILITY-MAP.md#oy-26) [OY-27](../CAPABILITY-MAP.md#oy-27) [OY-28](../CAPABILITY-MAP.md#oy-28) [OY-30](../CAPABILITY-MAP.md#oy-30) [OY-31](../CAPABILITY-MAP.md#oy-31) [OY-33](../CAPABILITY-MAP.md#oy-33) [OY-34](../CAPABILITY-MAP.md#oy-34) [OY-36](../CAPABILITY-MAP.md#oy-36) [OY-39](../CAPABILITY-MAP.md#oy-39) [OY-42](../CAPABILITY-MAP.md#oy-42)
> Araştırma kaydı, geçmişi yeniden oynatma ve ileriye dönük doğrulama adayları (TVX).

## 1. Amaç ve karar sınırı

Kullanıcı isteği: simülasyon, Ar-Ge ve diğer araştırmaları kaydedebilmek; geçmişteki çalışmaları oynatabilmek; belirli tarihte bir senaryoyu çalıştırabilmek veya önceden kaydedilmiş araştırmayı gerçekleşen durumla karşılaştırabilmek; aksiyonların işe yarayıp yaramadığını ve tahminlerin ne ölçüde tuttuğunu anlayabilmek; sistemin bu kanıtlardan kontrollü biçimde gelişmesini sağlamak. Bu, mevcut atölyelerin üzerinde ortak bir deneyim ve bilimsel yönetişim sözleşmesidir; yeni zorunlu servis, ekran, menü, iş akışı veya ürün adı değildir. Kütüphane ve mimari seçimi bağımsız araştırmaya bırakılır.

**Canlılık ve hafıza aynı anda korunur.** Yeni bilgi eski tahmini değiştiremez. Yeni simülasyon, eski tahminin başarısı gibi değerlendirilemez. Geçmişte alınan karar ile fiilen uygulanan karar ayrıdır. Tahmin, hedef, deterministik hesap, koşullu alternatif dünya, gerçek gözlem, nedensel etki tahmini ve bilimsel hipotez ayrı nesnelerdir. Bir atölyenin çıktısı başka bir atölyede tekrar kullanılabilir; orijinal bağlam, zaman, haklar, belirsizlik ve sürüm taşınır.

A = akademik araştırma; B = resmi standart/teknik doküman; C = proje araştırma hipotezi/öneri; D = kendi sistemimizde doğrulanmış deneysel sonuç. Bu belge A/B/C içerir. D yoktur. Sayısal testler sentetik oracle, gerçek işletme performansı değildir. Kullanıcıya açık AI/ajan sohbeti yoktur; özel bilimsel IP istemciye gönderilmez. Varsayılan entegrasyon salt okunur, harici ticari aksiyon insan onayı ve ayrı kapsam kararı gerektirir. Zamanlama araştırma/hesaplama/karşılaştırma içindir, otomatik ticari uygulama değildir.

## 2. Mevcut ekosistem ve kapsam izlenebilirliği

14 numaralı özgün kaynak dosyası doğrudan tarandı; SRC-094, 147, 262 listelerindeki 39 + 14 + 12 kayıttan tekrarlanan Creative Intelligence Matrix çıkarılınca 64 benzersiz ana matris elde edilir. SRC-036/052/057/127 dört ek açık adlandırılmış aile; SRC-072 ürün–pazar etkileşimi ayrı ilişki; HOLISTIC §5 12 kurumsal matris adayı (son ikisi kontrol/yönetişim semantiği taşıyabilir); SRC-129 15 global olay bağlantısı; SRC-095 16 örnek çapraz kombinasyon. Bunlar toplam üretim matris sayısı, her tenant için aktif model sayısı veya tüm mümkün kombinasyonların sayısı değildir. Özel müşteri matrisleri ve ilerideki bilimsel keşifler için açık sözleşme tanımlanır. Aşağıdaki eşleştirme isim bazlı kapsam denetimidir, tüm atomik formüller incelenmiş/uygulanmış demek değildir.

| Kaynak | Korunan temel ve yeni kapsam |
|---|---|
| SRC-036–38, 52, 57, 72, 77–78 | Ödeme, sadakat, abonelik, pazar ve kültür; yaşam döngüsü ve sonuç olgunluğu |
| SRC-089–108, 127–129, 138, 147 | Bilimsel registry, matris ilişkileri, birleşik ticari durum, global olay ve makro vintage |
| SRC-163–186, 203–242 | Bağlamsal UX, metrik/terminal ve strateji laboratuvarı; zaman ve replay |
| SRC-187–202, 243–268 | Özel IP, tenant sınırları, izinli araştırma, sinirbilim ölçüm koşulları |
| SRC-269–293 | Metrologi, point-in-time, uncertainty, deney, bilimsel yönetişim, sektörel paketler |

| Ek belge | Bağlantı |
|---|---|
| [LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md](LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md) | Ortak nesne, araştırma durumları, context ve replay |
| [SIMULATION-UNIVERSE-EXPERIENCE.md](SIMULATION-UNIVERSE-EXPERIENCE.md) | SU-09/24/25/28; senaryo dalları, snapshot ve şablon |
| [INNOVATION-RD-LAB-EXPERIENCE.md](INNOVATION-RD-LAB-EXPERIENCE.md) | RDL-22/26/27; prototip sürümü, negatif bilgi ve gerçek sonuç |
| [METRIC-MATRIX-EXPERIENCE.md](METRIC-MATRIX-EXPERIENCE.md) | MMX-06/07/21/28/32; vintage, ilişki, metrik sürümü |
| [SCIENTIFIC-RESEARCH-EXPERIENCE.md](SCIENTIFIC-RESEARCH-EXPERIENCE.md) | SRE-12/22/23/24/27; ön kayıt, replikasyon, geri çekme |
| [ANTICIPATORY-DECISION-EXPERIENCE.md](ANTICIPATORY-DECISION-EXPERIENCE.md) | ADX-23/25/26/27/28; karar, uygulama ve karşıolgusal ayrım |
| [PROFESSIONAL-TERMINAL-EXPERIENCE.md](PROFESSIONAL-TERMINAL-EXPERIENCE.md) | PTE-24/25/30; geçmişte bilinen bilgi ve replay |
| [HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md](HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md) | Ek B ve §4–5; 12 geri besleme döngüsü, matris envanteri |
| [ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md](ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md) | ASI-05/06/12/17; ekonomik sapma, recovery, yeni ölçüm |
| [ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION.md](ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION.md) | Erken uyarı lead time, skill ve karar etkisi |
| [SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md](SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md) | SCE-08/10/11/12/20/26; performatif tahmin, deney ve kontrollü gelişim |
| [CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE.md](CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE.md) | CBP; seçim seti, propensity/uplift, yerel kalibrasyon |
| [CUSTOM-ANALYTICS-AND-SIMULATION.md](CUSTOM-ANALYTICS-AND-SIMULATION.md) | Özel metrik, filtre, şablon ve planlı çalışma |
| [ENTERPRISE-ECOSYSTEM-INTEGRATION.md](ENTERPRISE-ECOSYSTEM-INTEGRATION.md) | Bağlantılı ve bağımsız veri, özel kurumsal nesne |
| [COMPETITIVE-INTELLIGENCE.md](COMPETITIVE-INTELLIGENCE.md) | Rakip gözlemi, kaynak hakkı, pazar senaryosu |
| [PRODUCT-CAPABILITY-GAP-ANALYSIS.md](PRODUCT-CAPABILITY-GAP-ANALYSIS.md) | Finansal istisnalar, deney sağlığı, karar etkisi ve izleme |

## 3. Bilimsel araştırma dayanakları

| Kaynak | Gerçekte desteklediği yöntem | Projemize özgü yorum ve sınır |
|---|---|---|
| TV-R01 Dawid | Sıralı öngörü ve gözlemle değerlendirme | Her tahmin bir yayın anı taşır; sonradan yeniden üretim ilk tahmin değildir |
| TV-R02 Hewamalage vd. | Tahmin ölçüleri, benchmark, rolling origin, sızıntı ve görsel yorum hataları | Aynı ufuk ve kapsam; geçmişte bilinmeyen veriyi dışla |
| TV-R03 Gneiting–Raftery | Uygun olasılıksal puanlama | Brier, log score ve dağılımsal skor, yalnız uygun çıktı türüne |
| TV-R04 OSF | Zaman damgalı araştırma planı/ön kayıt | Özel tenant içinde kilit; kamuya yayın zorunlu değil |
| TV-R05 ALFRED | Geçmiş bilgi vintage'ları | Makro veri örneği; her sağlayıcı aynı geçmişi sunmaz |
| TV-R06 NASA-STD-7009B | Model/simülasyon yaşam döngüsü güvenilirliği | Amaç ve kabul kriteri bazında doğrulama; NASA uyumu iddiası değil |
| TV-R07 W3C PROV | Varlık, etkinlik ve sorumluluk kökeni | Kayıt, hesap, veri, karar ve onay ilişkileri |
| TV-R08 Hernán–Robins | Gözlemsel veriyle hedef deney çerçevesi | Karar faydası için uygun tanımlanabilirlik; fark tek başına nedensel etki değil |
| TV-R09 Perdomo vd. | Tahminlere göre alınan kararlar veri dağılımını değiştirebilir | Uyarı ve müdahaleyi beraber kaydet; yanlış alarmı otomatik atama |
| TV-R10 NIST ölçüm kontrolü | Ölçüm yanlılığı, değişkenlik ve süreç kontrolü | Fiziksel Ar-Ge doğrulaması için kalibrasyon ve protokol |
| TV-R11 MLflow | Parametre, metrik, sürüm ve çıktı takibi | Hesaplama kayıtları için aday, tüm ticari doğrulama sistemi değil |
| TV-R12 AWS shadow testing | Üretim isteklerinin kopyasıyla model karşılaştırma | Shadow World için sınırlı analoji; alternatif gerçek dünya kanıtı değil |
| TV-R13 NIST AI RMF | AI risklerinin ölçümü ve yönetimi | Uygun model izleme ve yeniden doğrulama; deterministik finansın yerine geçmez |
| TV-R14 Temporal SchedulePolicy | Çakışan işler ve kaçırılmış çalıştırma penceresi | Zamanlama hata senaryoları için aday; teknoloji seçimi değil |
| TV-R15 WCAG 2.2 | Erişilebilir etkileşim kriterleri | Replay, zaman seçimi, durumlar ve animasyon kontrolü |
| TV-R16 Hyndman–Athanasopoulos | Rolling-origin zaman serisi değerlendirmesi | Ufka göre geçmiş test, gerçek ileriye dönük testten ayrı |
| TV-R17 ECMWF | Olasılıksal ve deterministik tahmin performansı, kalibrasyon | Referans beceri ve tahmin belirsizliğini ayırma |

Kaynakların ulaşılabilir resmi sayfaları, makale özeti ve yayımlanmış metin bölümleri incelendi; tüm tam metinlerin replikasyonu veya yöntem benchmark'ı yapılmadı. Bu kaynaklar birleşik ürün deneyimini doğrulamıyor; C kategorisi tasarım hipotezlerinin hangi bilimsel prensiplere dayandığını gösteriyor.

## 4. Zaman ontolojisi ve gerçeklik sınıfları

Tek bir `date` yeterli değildir: event/valid time (olayın gerçek zamanı), source publication time (kaynağın yayını), first available/knowledge time (o araştırmada erişilebilir ilk an), ingestion/transaction time (sisteme kayıt), issue time (tahminin yayımlandığı an), sealed time (ön kayıt kilidi), planned run time, actual run start/end, simulation clock, target interval ve horizon, planned action time, actual action time, outcome observed time, label maturity time, evaluation due time, actual evaluation time, revision time. UTC saklama ve yerel takvim/iş günü, mali takvim, timezone/DST politikası ayrı; saat belirsizliği varsa uydurma saat yok. Kaynağın yayın zamanı tenant tarafından gerçekten bilindiği zaman olmayabilir.

| Nesne | Anlam ve doğru değerlendirme |
|---|---|
| Frozen forecast | Bilinen girdilerle önceden kilitlenen öngörü; aynı hedefe ait olgun gerçek sonuçla skor |
| Conditional scenario | X koşulları altında model sonucu; koşullar gerçekleşmediyse senaryo sapması, otomatik forecast error değil |
| Scheduled research template | Gelecekte yeni bilgiyle çalıştırılacak plan; çıktı oluşana dek tahmin yok |
| Historical as-known replay | O gün bilinen vintage ile araştırma; geçmiş test, prospektif başarı değil |
| Revised-history replay | Bugün bilinen düzeltmelerle geçmişi analiz; ayrı bilgi modu |
| Recorded research playback | Kaydedilen etkileşim/durum/checkpoint'lerin oynatılması; tekrar hesaplama değil |
| Re-execution | Aynı girdilerle yeniden hesaplama; bitwise veya toleranslı eşdeğerlik koşulu |
| Live shadow run | Aynı güncel girdilerle alternatif model/strateji; gerçek müdahale yok |
| Goal/plan | İstenilen durum; plan–gerçek farkı, tahmin doğruluğu değil |
| Actual/observed | Yetkili kaynakta ölçülmüş gerçek; uploaded-unverified, reconciled, provisional ve corrected ayrılır |
| Causal estimate | Tanımlı karşıolgusal kontrast; varsayım ve belirsizlikle, gözlenmiş gerçek değil |

Sonuçlar yalnızca kullanıcı tarafından belirlenen kabul ve kapsam tanımına göre eşleşebilir. Ay sonunda 30 günlük tahminin bir haftalık kısmi veriyle başarı yüzdesi verilmez. Veri hiç gelmezse bekliyor, erişim yok, silindi, olgunlaşmadı, ölçülemez veya kapsam değişti statüsü kullanılır.

## 5. Kayıt, oynatma ve ileriye dönük doğrulama nesneleri

Kavramsal nesneler: ResearchRecording, TimeCapsule, ScheduleSpec, RunRecord, PredictionRecord, TargetSpec, OutcomeContract, DecisionRecord, InterventionRecord, ObservationVintage, EvaluationRecord, DeviationInvestigation, LearningCandidate. Bunlar fiziksel tablo önerisi değildir. Bir kayıt bilimsel nesne kimliğini, sahibi/tenant'ı, veri ve izin kapsamını, issue/as-of, kaynak ve metrik/model/ürün/şema sürümünü, filtre ve grain'i, para/birim/takvim, seed ve RNG gerekiyorsa solver ortamı, girdi hash'i veya yetkili snapshot ref'i, hedef, varsayım ve kısıt, çıktı, belirsizlik, değerlendirme protokolü ve maliyetini taşır. Eylem bağlamı (planlanan/uygulanan/iptal, kanıt) ayrı kayıttır. Korunan formül ve ham özel veri istemci kaydında bulunmaz; sunucu erişimli referans kullanılır.

Kilit bir değişmez referans ve denetlenebilir revizyon zinciridir. Kişisel veri silme/retention yükümlülüğü önceliklidir; içerik yetkili olarak silindiğinde tekrar üretilemezlik işaretlenir, mümkün ve hukuken uygun en az metadata kalır. Hash tek başına doğruluk kanıtı veya anonimleştirme değildir. Kullanıcı kendi kayıtlarını düzenleyebilmeli fakat tahmin/ölçüm geçmişini geriye dönük üzerine yazamamalı. Taslak, kilitli, süresi geldi, çalışıyor, kısmi, olgunlaşma bekliyor, değerlendirildi, geçersiz, iptal, süresi doldu, düzeltilmiş gibi durumlar ayrı semantik eksenlerdir. Run başarısı ≠ bilimsel başarı ≠ karar başarısı.

Oynatıcı, metrik/kanıt/varlık değişimlerini ve kullanıcının izinli araştırma adımlarını zaman üzerinden inceleyebilir. Manuel adım, durdurma, hız seçimi, belirli checkpoint, aynı anda iki dünya, olay katmanı, değişim listesi, grafik/tablo/ağ senkronizasyonu araştırılır. Replay dış sistemde tekrar işlem yapmaz; e-posta, sipariş, fiyat, cihaz, kampanya veya üretim aksiyonu tetiklemez. Tüm ekranın videosunu veya kullanıcı tuş kayıtlarını saklamak zorunlu değil; semantik araştırma kayıtları tercih adayıdır. Kaydedilmemiş adım uydurulmaz; interpolasyon veya downsampling etiketlenir. Erişimden düşen veriler replay'de de gizlenir.

## 6. Zamanlama ve değerlendirme akışı

- Bugün kilitle, gelecekte karşılaştır: başlangıçta hedef, tahmin, kabul aralığı, veri kaynağı, olgunlaşma koşulu, kıyas modeli ve inceleme tarihi sabitlenir.
- Gelecekte çalıştır: şablon ve hangi veri kesitinin kullanılacağı (orijinal/yeni) açıkça seçilir; işin gerçek tamamlanma zamanı issue time olur. Gecikmiş çalıştırma asla geçmişe tarihlenmiş tahmin değildir.
- Periyodik, olay tetiklemeli veya eşik tetiklemeli araştırma: izinli koşul, tekrar aralığı, cooldown, durdurma, son tarih, maliyet ve veri tazeliği. Eşik değişirse yeni sürüm. Yalnız veri geçerli ve uygun olduğunda değerlendirme.
- Shadow model/dünya: değişiklik gerçek işletmeye uygulanmadan paralel sonuç üretir. Üretim modeline karşı ortak girdi ve ufukla eşleşebilir; alternatif müdahalenin gözlenmeyen sonucu bağımsız nedensel kanıt gerektirir.
- Ar-Ge kilometre taşı: prototip sürümü, tolerans, test koşulları, örneklem, sorumlu ve üretime geçiş sınırı önceden tanımlanır; gerçek üretilen varlık eşlenir.

Takvim zamanı ile veri hazır oluşu bağımsızdır. Veri gelince yeniden değerlendirme, olgunlaşma gecikmesi, cutoff, tatil, zaman dilimi, kesinti, retry, iptal ve missed-run politikası görünür. Idempotency anahtarı tenant + schedule version + occurrence + operation; yeniden deneme aynı işi ikinci bilimsel sonuç diye saymaz. Çakışan işlerin atlama/bekletme/izin verme politikası kullanıcı bağlamına uygun araştırılır. Olay düzeltmesi yeni değerlendirme sürümü üretir, eski sonucu saklar. Önceden tanımlı kaynak bütçesi, kota, durdurma ve bildirim tercihi vardır. Zamanlayıcı açılırken ve yürütülürken haklar kontrol edilir; yetki kaybında askıya alma, veri iptali ve gizli sonuç sızıntısı önleme. Tekrarlanan değerlendirmeler aynı olayı birden çok bağımsız örnek saymaz. Uygun çalışma daha sonra bekliyor olarak gösterilir; gerçek süreç bitmedikçe çalıştı/başarılı denmez.

## 7. Ortak deneyim yetenekleri (C)

P0 tasarım sözleşmesi, P1 ilk prototip adayı, P2 ileri araştırma; MVP taahhüdü değil.

| ID | Yetenek | Kullanıcı deneyimi |
|---|---|---|
| TVX-01 | Universal Research Recording | Her atölyede ortak araştırma kimliği ve sürüm |
| TVX-02 | Time Capsule & Seal | Tahmin, plan ve protokolün önceden kilitlenmesi |
| TVX-03 | Scientific Playback | Kayıtlı durumlar ve checkpoint arasında oynatma |
| TVX-04 | As-known / Revised Replay | Geçmiş bilgi ve düzeltilmiş tarih ayrımı |
| TVX-05 | Scheduled Research | Gelecekteki çalışma ve veri kesiti seçimi |
| TVX-06 | Prospective Evaluation | Önceden yayımlanmış tahmini olgun sonuçla eşleştirme |
| TVX-07 | Recurring & Event Validation | Tekrar veya olay koşulunda yeniden değerlendirme |
| TVX-08 | Shadow World | Müdahalesiz paralel çalışma |
| TVX-09 | Multi-world Alignment | Aynı kapsam/ufuk ve farklı gerçekliklerin karşılaştırılması |
| TVX-10 | Outcome Contract | Ölçüm hedefi, kaynak, olgunlaşma, tolerans ve kapsam |
| TVX-11 | Data Maturity Lens | Kısmi, geç, eksik, sansürlü ve düzeltilmiş sonuçlar |
| TVX-12 | Forecast Accuracy Observatory | Hata ve benchmark karşılaştırması |
| TVX-13 | Probabilistic Skill & Calibration | Uygun olasılık/dağılım skoru ve kalibrasyon |
| TVX-14 | Goal Attainment & Constraint | Hedef ve kritik sınırların ayrı değerlendirilmesi |
| TVX-15 | Decision Value Observatory | Karar, gerçekleşen değer ve nedensel fayda ayrımı |
| TVX-16 | Intervention Fidelity | Uygulama zamanı, kapsam ve uyum kanıtı |
| TVX-17 | R&D Milestone Mirror | Özellik, prototip ve fiziksel test eşleştirme |
| TVX-18 | Matrix Temporal Contract | Her matrise grain/ölçüm/ufuk/olgunlaşma sözleşmesi |
| TVX-19 | Cross-Matrix Deviation Trace | Tipli ilişki yollarıyla sapma ve ortak nedenler |
| TVX-20 | Scenario Assumption Audit | Senaryo koşullarının gerçekleşme durumunu inceleme |
| TVX-21 | Evidence Revision & Retraction | Yeni kanıt ve kaynak düzeltmesiyle etki inceleme |
| TVX-22 | Scientific Error Investigation | Model, veri, varsayım ve uygulama farkını araştırma |
| TVX-23 | Coverage & Selection Bias | Eksik veya seçilerek raporlanan çalışmaların görünürlüğü |
| TVX-24 | Model Drift & Regime Research | Zaman/cohort değişimi ve geçerlilik sınırları |
| TVX-25 | Controlled Learning Candidate | Gözlemden test edilebilir yeni model/hipotez |
| TVX-26 | Champion–Challenger Validation | Bağımsız holdout ve canlı shadow karşılaştırması |
| TVX-27 | Review, Promotion & Rollback | Yetkili bilimsel sürüm geçişi ve geri alma |
| TVX-28 | Cross-workspace Transfer | Metrik, senaryo, Ar-Ge, karar ve kanıt bağlam aktarımı |
| TVX-29 | Collaborative Validation | Sorumlu, bağımsız inceleme ve itiraz |
| TVX-30 | Safe Scheduling & Recovery | Retry, idempotency, çakışma, bütçe, missed-run |
| TVX-31 | Tenant, IP & Retention | Sınırlandırılmış kayıt, replay ve silme hakları |
| TVX-32 | Accessible Temporal Experience | Anlaşılır zaman, kontrol, karşılaştırma ve alternatif temsiller |

## 8. Özgün deneyim mekanikleri ve çalışma alanları

| Mekanik (C) | Araştırma deneyimi |
|---|---|
| Temporal Capsule | Her nesnenin bilimsel zaman kapsülüne dönüşmesi; kilit öncesi uygunluk kontrolü |
| Research Replay | Zaman çizgisinde karar, veri ve model olaylarını gezme, kanıt açma |
| Temporal Lens | O gün bilinen, bugün düzeltilen, gelecek koşullu ve gerçek dünya görünümleri |
| Reality Mirror | Aynı ölçümün tahmin/hedef/gerçek değerini yan yana ve fark köprüsünde inceleme |
| Shadow World | Bir veya çok paralel dünya, müdahalesiz karşılaştırma, karşıolgusal etiket |
| Milestone Constellation | Ar-Ge ve kurumsal projelerde bağımlı kilometre taşı, tolerans ve kanıt |
| Evaluation Calendar | Planlanan, vadesi gelen, olgunlaşma bekleyen, geciken ve tamamlanan doğrulama |
| Assumption Diff | Orijinal varsayım ve gerçekte oluşan koşul farkı; yeniden modelleme ayrı |
| Error Anatomy | Model/ölçüm/uygulama/çevre kaynaklı açıklama adayları ve kalan açıklanamayan fark |
| Matrix Resonance Replay | Çapraz matris etki yolunun zamansal değişimini, kanıt türü ve gecikmeyle inceleme |
| Skill Observatory | Model ve ufuk bazında kıyas, dağılım, coverage ve güven aralığı |
| Learning Portal | Sapmadan araştırma, deney, aday denklem, Ar-Ge veya karar incelemesine geçiş |
| Evidence Revision Mirror | İlk değerlendirme ile düzeltilmiş sonucun farkı |
| Negative Knowledge Trace | Başarısız/iptal/geri çekilmiş çalışmayı saklama ve tekrar hatayı önleme |

Bir kullanıcının tek bir metrikte kalması, bir araştırma takvimi oluşturması veya büyük bağlı bir atölye kurması aynı ortak nesne sözleşmesi üzerinden araştırılır. Çoklu görünüm, semantic zoom, filtre, timeline, seçim ve notlar bağımsız veya bağlı olabilir. Hiçbir ekran yerleşimi zorunlu değil. Kalan süre sadece güvenilir tarih için gösterilir; tahmini etki zamanı belirsizse aralık gösterilir. Kırmızı/yeşil tek başına anlam taşımaz; metin, simge, erişilebilir tablo, hareket azaltma, klavye kontrolü ve zaman bağlamı gerekir. Bilimsel belirsizliğe animasyonla kesinlik izlenimi verilmez. Kullanıcıya model seçeneğinin niçin uygun olmadığı açıklanır; özel formül ifşa edilmez.

## 9. Bilimsel performans ve doğru ölçüm

Metrik ailesi, hesaplama sınıfı ve hedef türü seçimi sonuçtan önce kaydedilir. Aynı ufuk, kapsam, sürüm, popülasyon, birim, zaman, kaynak ve olgunlaşma koşulları yoksa skor geçersiz/karşılaştırılamaz. Tahmin hata ölçülerinde `e = actual − forecast` işaret sözleşmesi sabittir; `MAE=mean(|e|)`, `RMSE=sqrt(mean(e²))`, `bias=mean(e)`; ölçeğe bağlı hata farklı para/birimlerde doğrudan karşılaştırılmaz. Yüzde sapma `|actual−forecast|/|forecast|` ile hesaplanıyorsa bunun MAPE olmadığını açıkla; MAPE actual paydayla tanımlanır, sıfır/çok küçük değerlerde uygun değildir. MASE için yalnız geçmiş eğitim serisinden uygun naif hata ölçeği, sıfır ölçek durumunda undefined. Skill için aynı test seti ve ufukta `1 − loss_model/loss_reference`, pozitif referans kaybı; negatif değer referanstan kötü. Benchmark sezonsal naif, önceki model veya tanımlı iş kuralı olabilir. Referans da ileri bilgiden arındırılır.

İkili olay için `Brier=mean((p−y)²)`, düşük daha iyi; log loss uygun 0/1 sınır politikasıyla; kalibrasyon örneklem ve zaman/cohort düzeyinde güvenilirlik diyagramıyla, ayrıştırma yeteneği ayrı. Sürekli dağılım için CRPS, kuantil için pinball loss aday; tahmin aralığı için coverage ve genişlik birlikte; interval yalnızca kapsama oranıyla iyi sayılmaz. Bir tek olaya %80 verilmesi olasılığın doğru kalibre olduğunu kanıtlamaz. Uyarı değerlendirmesinde olay tanımı, gerçek pozitif/negatif, kaçırılan olay, lead time, pencere ve alarm yükü; uygun negatif örnekler ve müdahale ayrımı. Tahmin yok/abstain ayrı tutulur; coverage `eligible scored / eligible matured`, ayrıca tüm kayıtlar, bekleyen, geçersiz, abstained ve eksik sonuçlar açık. Metrik başına örneklem, dağılım değişimi, belirsizlik ve zaman bağımlılığı değerlendirilir. Çoklu hipotez ve sürekli izleme için ön kayıt, doğrulama seti ve uygun çoklu test/sequential yöntem araştırılır.

Hedef karşılama oranı `karşılanan / değerlendirilebilir` ile birlikte tüm zorunlu hedefler, bekleyenler ve kritik kapılar gösterilir. Fiziksel güvenlik veya hukuki kısıt diğer başarılarla telafi edilemez. Deterministik finans için tahmin puanı değil, mutabakat, birim, kapsam ve aritmetik invariant; varsayım farkı için plan/actual köprüsü. Ölçüm bilimi için aynı protokol, kalibrasyon, belirsizlik, örnekleme, tolerans ve tekrarlanabilirlik; sinirbilim ve algıda ölçüm aracı, etik izin, örneklem ve ölçüm değişmezliği. Doğrulanabilir gerçekleşen etki yoksa bilimsel sonuç 'bilinmiyor'.

Karar değeri = gözlenen ekonomik sonuç ve önceden tanımlanan referans arasındaki fark, fakat nedensel etki değildir. Nedensel estimand `E[Y(a)−Y(a0)]` uygun rastgele deney veya gerekçelendirilmiş hedef deney/emülasyon/karşıolgusal yöntem, tanımlanabilirlik, ortak destek, müdahale uyumu, interference ve belirsizlik gerektirir. Uygulanmayan alternatifin gerçekleşen değeri yoktur. Müdahale gerçekleşen dağılımı değiştirirse tahmin politikası kaydedilir; önleyici karar nedeniyle olayın görülmemesi otomatik yanlış alarm/başarı değildir. Karar maliyeti, uygulama maliyeti ve artımlı faydanın çift sayılması önlenir. Bileşik tek 'sistem doğruluk yüzdesi' önerilmez.

<a id="fva-tahmin-adimlarinin-katkisi"></a>
### 9.1. FVA — tahmin adımlarının katkısı

**3 Aralık 2026 — ölçüm adayı.** o9, Forecast Value Add (FVA) ile basit referansa göre tahmin adımlarının kaliteye katkısını değerlendiriyor. Projede basit referans → model tahmini → varsa ekip düzeltmesi zinciri, §9'daki zamansal ölçüm koşullarıyla araştırılır. [o9 FVA açıklaması](https://o9solutions.com/solutions/demand-forecasting-docs) · [Görsel örnek](SCIENTIFIC-INTERACTION-AND-RENDERING.md#o9-planlama-gorsel-referanslari)

- Aynı tahmin hedefi, ufuk, ürün ve kanal kırılımı, birim, bilgi kesiti ve olgunlaşmış gerçekleşen kayıt grubu kullanılır. Her adımın tahmin sürümü, üretildiği an ve değerlendirme kapsamı izlenir. Eşlenemeyen veya henüz olgunlaşmamış kayıtların sayısı gösterilir. Ölçüm, ortak değerlendirilebilir kayıtlarla sınırlıdır.
- Daha düşük değerin daha iyi olduğu MAE örneğinde adım katkısı `önceki adımın MAE değeri − yeni adımın MAE değeri` olarak hesaplanır. Pozitif sonuç hata azalmasını, negatif sonuç hata artışını gösterir. Basit referansa göre toplam katkı ayrı gösterilir. Yanlılık ve kapsam kendi ölçüleriyle raporlanır.
- **Temsili kabul örneği.** Aynı kayıt grubunda MAE sırasıyla 18, 12 ve 14 adetse modelin katkısı +6, ekip düzeltmesinin katkısı −2, son tahminin referansa göre toplam katkısı +4 adettir. Bir adımda gerçekleşen veriye sonradan erişilmişse o karşılaştırma geçersiz işaretlenir. Metrik, kırılım, referans yöntemi ve tahmin modeli veriyle doğrulanacak seçimlerdir.

## 10. Matris envanteri — 64 ana matrisin tamamı

Aşağıdaki her satır kaynakta var olan adın zaman ve doğrulama açısından önerilen uzantısıdır (C). Her satırın koşulları §4–9 ortak sözleşmesine tabidir. `Demand`, `CLV`, `CBP` vb. ilişki etiketleri ilgili kavramlara işaret eder, yeni onaylı fiziksel matris adı değildir.

| ID / kaynak | Matris | Önceden kaydedilebilen nesne | Gerçekleşenle doğrulama | Bağlantı ve kritik sınır |
|---|---|---|---|---|
| TVM-01 / SRC-094 | Product Intelligence Matrix | Ürün/SKU+sürüm, talep ve katkı|Olgunlaşmış satış, iade ve stok kayıtları; ürün sürümü aynı|Sales, Inventory, Profitability, Ar-Ge; ikame ve stok yokluğu ayrımı |
| TVM-02 / SRC-094 | Product Variant Matrix | Varyant, özellik ve teklif bazlı beklenti|Varyant satış/kalite ve maliyet; bundle ayrıştırma|Product, Pricing, Preference; ana ürün toplamını çoğaltma |
| TVM-03 / SRC-094 | Sales Intelligence Matrix | Sipariş/satır bazlı satış planı veya tahmini|İptal/iade sonrası net satış, dönem kapanışı|Payment, Finance, Conversion; sipariş ve tahsilat ayrı |
| TVM-04 / SRC-094 | Profitability Matrix | Katkı payı aşamaları, hedef ve senaryo|Mutabakatlı gelir/gider, tahsis sürümü, kapanış|Cost, Sales, Advertising; fark köprüsü ve çift sayım önleme |
| TVM-05 / SRC-094 | Cost Intelligence Matrix | Birim, faaliyet ve girdi maliyeti hedefi|Fatura, sarf, işçilik, dağıtım anahtarları|Finance, Supply, Macro; sabit/değişken ve hacim etkisi |
| TVM-06 / SRC-094 | Financial Intelligence Matrix | Nakit, tahakkuk, bilanço veya yönetim planı|Mutabakatlı defter/ödeme ve dönem kapanış sürümü|Payment, Tax, Working Capital; nakit ≠ tahakkuk |
| TVM-07 / SRC-094 | Tax Intelligence Matrix | Vergi yükü ve tahsilat senaryosu, kural sürümü|Yetkili resmi kayıt ve yürürlük tarihi; uzman incelemesi|Finance, Pricing, Geography; hukuki değişim ayrı |
| TVM-08 / SRC-094 | Payment Intelligence Matrix | Komisyon, yetkilendirme, tahsilat ve vade beklentisi|İşlem sağlayıcısı ve banka mutabakatı, split payment|Payment Behavior, Finance, Logistics; iade/chargeback penceresi |
| TVM-09 / SRC-094 | Marketing Intelligence Matrix | Kanal/segment artımlı katkı ve CAC beklentisi|Olgun cohort, maliyet ve kontrollü deney|Advertising, Attribution, CLV; tahsis nedensellik değil |
| TVM-10 / SRC-094 | Advertising Intelligence Matrix | Kampanya bütçesi, ROAS ve dönüşüm senaryosu|Platform maliyeti ve mutabakatlı satış, holdout varsa lift|Creative, Sales, Profitability; atribüsyon penceresi sürümü |
| TVM-11 / SRC-094 | Creative Intelligence Matrix | Kreatif sürüm/format, yorgunluk ve test hipotezi|Gösterim, gerçek tıklama, deney ve katkı|Attention, Conversion, Brand; gözlem ≠ zihinsel ölçüm |
| TVM-12 / SRC-094 | Traffic Intelligence Matrix | Kaynak/cihaz bazlı trafik beklentisi|Bot/consent kapsamı sabit gerçek oturumlar|Marketing, Conversion, Global Event; trafik ≠ talep |
| TVM-13 / SRC-094 | Attribution Matrix | Atıf modeli ve temas/kalem eşleme sürümü|Kredi toplamı ve kaynak eşleşmesi; bağımsız lift varsa ayrı|Advertising, Sales, Marketing; nedensel etkiyi atıfla ölçme |
| TVM-14 / SRC-094 | Conversion Intelligence Matrix | Funnel geçişi ve belirli başarı olayına dönüşüm|Aynı uygun cohort, pencere ve payda; tamamlanan süreç|Website, Payment Behavior, Logistics; aşamalar ayrı |
| TVM-15 / SRC-094 | Website Experience Matrix | Sayfa/cihaz sürümü, performans ve sürtünme hedefi|RUM/izinli deney ve görev ölçümü|Conversion, Cognitive Friction; proxy ≠ nörofizyoloji |
| TVM-16 / SRC-094 | Customer Intelligence Matrix | Cohort, tekrar satın alma ve tutma beklentisi|Olgun cohort, kimlik kalitesi ve ayrılma zamanı|CLV, Loyalty, Subscription; sağ sansür |
| TVM-17 / SRC-094 | Behavioral Intelligence Matrix | Davranış hipotezi ve bağlamsal eğilim|Tanımlı gözlem/ölçüm, deney veya tercih verisi|Customer, CBP, Decision Behavior; bireysel hassas profil yok |
| TVM-18 / SRC-094 | Customer Lifetime Value Matrix | Cohort katkı LTV, iskonto ve ufuk|Gerçekleşen katkı ve henüz olgunlaşmayan cohort ayrımı|Customer, Marketing, Subscription; ileriye kalan değer gözlem değil |
| TVM-19 / SRC-094 | Pricing Intelligence Matrix | Teklif/fiyat esnekliği ve hedef|Gerçek fiyat, erişilebilir stok, talep ve deney|Product, Discount, Competitor; eşzamanlı fiyat etkenleri |
| TVM-20 / SRC-094 | Discount Intelligence Matrix | İndirim basamağı/kupon, fonlayıcı ve tepki|Gerçek net fiyat, kullanım, iade, artımlı katkı|Loyalty, Pricing, Finance; kuponu ikinci kez düşme |
| TVM-21 / SRC-094 | Campaign Intelligence Matrix | Kampanya planı, pacing ve lift hipotezi|Harcama, sonuç penceresi, kontrol grubu|Advertising, Seasonality, Discount; kampanya çakışması |
| TVM-22 / SRC-094 | Brand Intelligence Matrix | Marka algısı, farkındalık ve hatırlama hipotezi|Aynı ölçüm protokolü ve örneklem|Brand Memory, Perception, Creative; satışla özdeş değil |
| TVM-23 / SRC-094 | Marketplace Intelligence Matrix | Listeleme/Buy Box/komisyon beklentisi|Yetkili platform verisi, görünürlük ve gerçekleşen ücret|Channel, Pricing, Inventory; örnekleme ve kaynak hakkı |
| TVM-24 / SRC-094 | Channel Intelligence Matrix | Kanal bazlı katkı ve hizmet maliyeti|Aynı kapsamlı satış, maliyet ve kanal tahsisi|Sales, Logistics, Marketplace; kanal karması etkisi |
| TVM-25 / SRC-094 | Geographic Intelligence Matrix | Bölge ve ülke maruziyeti/performansı|Olay, teslimat, fatura ve reklam coğrafyası ayrı|Global Market, Tax, Cultural Behavior; bölge stereotipi yok |
| TVM-26 / SRC-094 | Global Market Intelligence Matrix | Pazar/kategori talebi ve giriş senaryosu|Karşılaştırılabilir pazar verisi, gerçekleşen yerel sonuç|Macro, Competition, Product; kapsam ve FX farkı |
| TVM-27 / SRC-094 | Competitive Intelligence Matrix | Rakip fiyat/ürün/teklif değişimi hipotezi|Zaman damgalı izinli rakip gözlemi; kaynak kapsaması|Pricing, Marketplace, Opportunity; bilinmeyen satış tahmini değil |
| TVM-28 / SRC-094 | External Factor Matrix | Dış olay, hava, politika ve şok koşulları|Kaynak revizyonu, olay gerçekleşmesi ve işletme maruziyeti|Global Event, Risk, Macro; olay etkisi ayrı |
| TVM-29 / SRC-094 | Internal Factor Matrix | Kapasite, operasyon ve iç değişken planı|Yetkili süreç kayıtları ve gerçek uygulama|Cost, Inventory, Process; eksik telemetri sıfır değil |
| TVM-30 / SRC-094 | Inventory Intelligence Matrix | SKU/lokasyon stok ve yaşlanma hedefi|Stok sayımı, hareket, değerleme ve dönem sonu|Sales, Supply, Finance; stok-akış ayrımı |
| TVM-31 / SRC-094 | Supply Chain Intelligence Matrix | Tedarikçi, sözleşme, lead time ve dayanıklılık|Sipariş teslimatı, fiyat, kalite ve gecikme|Inventory, Risk, Logistics; ortak tedarikçi şoku |
| TVM-32 / SRC-094 | Logistics Intelligence Matrix | Rota/ambalaj/SLA ve taşıma maliyeti|Gerçek taşıyıcı faturası, teslimat, hasar ve olgun iade|Payment Behavior, Product, Cost; kısmi teslimat |
| TVM-33 / SRC-094 | Seasonality Matrix | Sezon, takvim ve baz talep modeli|Aynı takvim rejimi, geçmiş vintage ve yeni satış|Campaign, Forecasting, Cultural Behavior; trend ve bayram ayrımı |
| TVM-34 / SRC-094 | Economic Intelligence Matrix | Fiyat endeksi/kur ve reel-nominal senaryo|Yayımlanmış seri vintage ve girdi faturası|Macro, Cost, Profitability; deflatör baz dönemi |
| TVM-35 / SRC-094 | Risk Intelligence Matrix | Olay olasılığı, şiddet ve önlenebilir kayıp|Olay etiketi, maruziyet, müdahale ve olgun kayıp|Forecasting, Decision, Scenario; olasılık ve zarar ayrı |
| TVM-36 / SRC-094 | Experimentation Matrix | Hipotez, atama, birincil sonuç ve analiz protokolü|Gerçek atama, SRM, uyum, ITT ve olgun sonuç|Decision, R&D, Marketing; çoklu test ve müdahale çakışması |
| TVM-37 / SRC-094 | Forecasting Matrix | Tahmin hedefi, ufuk, model ve benchmark|Kilitli tahmine ait aynı kapsamlı gerçekleşen etiket|Tüm uygun matrisler; hata, kalibrasyon ve kapsam ayrı |
| TVM-38 / SRC-094 | Opportunity Matrix | Fırsat hipotezi, değer ve uygulanabilirlik|Gerçek fırsat, alınan/kaçırılan karar, sonuç|Risk, R&D, Decision; gözlenmeyen fırsatlar bilinmiyor |
| TVM-39 / SRC-094 | Decision Intelligence Matrix | Alternatif karar, eylem, maliyet ve beklenen fayda|Uygulama kanıtı ve gerçek sonuç; nedensel kontrast ayrı|Experimentation, Finance, Forecasting; seçilmeyen dünya gözlem değil |
| TVM-40 / SRC-147 | Macroeconomic Intelligence Matrix | Enflasyon/faiz/GSYİH vintage ve ufuk|İlk yayın ve son revizyon ayrı|Economic, Cost, Risk; geçmiş bilgiye ileri revizyon sızmaz |
| TVM-41 / SRC-147 | Political Economy Matrix | Politika olayı ve işletme etkisi hipotezi|Resmi yürürlük, fiili uygulama ve maruziyet|Global Event, Tax, Cost; kişisel siyasi profil yok |
| TVM-42 / SRC-147 | Geopolitical Risk Matrix | Bölge/rota/tedarikçi şok senaryosu|Olay doğrulaması, rota ve tedarik sonuçları|Supply, Logistics, Risk; ortak şok kovaryansı |
| TVM-43 / SRC-147 | Monetary Policy Matrix | Politika faizi ve iletim gecikmesi hipotezi|Resmi faiz ve işletmeye fiili kredi koşulu|Credit Conditions, Payment, Macro; politika faizi ≠ borçlanma faizi |
| TVM-44 / SRC-147 | Consumer Spending Matrix | Kategori tüketim ve bütçe kayması|Yetkili toplulaştırılmış harcama ve şirket satışları ayrı|Purchasing Power, Pricing, Demand; ikame ve örneklem |
| TVM-45 / SRC-147 | Capital Flow Matrix | Sektör/bölge sermaye hareketi hipotezi|Yayımlanmış akım/stok vintage ve kapsam|Investment Allocation, Macro, FX; akım stok değil |
| TVM-46 / SRC-147 | Investment Allocation Matrix | Proje/sermaye planı ve getiri koşulları|Gerçek nakit akımları, harcama ve olgun fayda|Finance, Risk, Decision; nominal/reel iskonto |
| TVM-47 / SRC-147 | Purchasing Power Matrix | Reel satın alma gücü beklentisi|Gelir ve uygun fiyat endeksi vintage|Consumer Spending, Pricing, Household Budget; baz dönem |
| TVM-48 / SRC-147 | Household Budget Matrix | Toplulaştırılmış bütçe payları ve değişim|İzinli anket/istatistik ve örneklem tanımı|Spending, Credit, Cultural Behavior; kişisel bütçe çıkarımı yok |
| TVM-49 / SRC-147 | Economic Sentiment Matrix | Güven/duyarlılık göstergesi ve talep hipotezi|Aynı anket yöntemi, dönem, kapsama|Demand, Attention, Macro; duygu endeksi ≠ satış |
| TVM-50 / SRC-147 | Credit Conditions Matrix | Kredi erişimi ve maliyet beklentisi|Toplu kredi koşulları ve işletme anlaşmaları|Payment, Purchasing Power, Finance; hassas kredi profili yok |
| TVM-51 / SRC-147 | Wealth Effect Matrix | Varlık fiyatı ve tüketim etkisi hipotezi|Toplu varlık ve tüketim verisi; uygun nedensel tasarım|Consumer Spending, Risk; korelasyondan zenginlik etkisi yok |
| TVM-52 / SRC-147 | Economic Regime Matrix | Rejim olasılığı, geçiş ve model sürümü|Tanımlı olay etiketi veya sonradan model temelli sınıflama|Forecasting, Macro, Risk; latent rejim gerçek etiket değil |
| TVM-53 / SRC-147 | Economic Exposure Matrix | Kur/enerji/faiz maruziyeti ve gecikme|Gerçek sözleşme, maliyet ve satış duyarlılığı testi|Cost, Risk, Profitability; kalibrasyon ve ortak neden |
| TVM-54 / SRC-262 | Consumer Neuroscience Matrix | İzinli grup/uyaran ve cihaz ölçümü hipotezi|Aynı protokol, kalibrasyon ve etik izinli ölçüm|Attention, Creative, Behavior; tıklama EEG değildir |
| TVM-55 / SRC-262 | Cognitive Intelligence Matrix | Bilişsel görev ve geçerli yapı ölçümü|Tekrar görev, geçerli ölçek ve hata ölçümü|Cognitive Friction, Conversion; vekil ölçü etiketi |
| TVM-56 / SRC-262 | Attention Matrix | Dikkat/uyaran ve gözlem hipotezi|İzinli eye-tracking veya açıkça etiketli proxy|Creative, Traffic, Perception; gaze ≠ scroll |
| TVM-57 / SRC-262 | Perception Matrix | Algılanan değer/kalite hipotezi|Aynı geçerli ölçek ve örneklem, ölçüm değişmezliği|Brand, Pricing, Consumer Preference; öznel/fiziksel ayrı |
| TVM-58 / SRC-262 | Decision Behavior Matrix | Seçim seti, karar gecikmesi ve alternatif|Gözlenen seçim, erişilebilirlik ve terk davranışı|Payment Behavior, Pricing, CBP; seçim yokluğu tercih reddi değil |
| TVM-59 / SRC-262 | Sensory Intelligence Matrix | Ses/renk/doku uyaranı ve duyusal hedef|Kalibre fiziksel ölçüm ve izinli algı testi ayrı|Product, Ar-Ge, Perception; dB koşulu ve renk standardı |
| TVM-60 / SRC-262 | Brand Memory Matrix | Marka hatırlama/recognition hedefi ve süre|Aynı test, örneklem, hatırlama zamanı|Brand, Creative, Attention; recall ≠ marka tercihi |
| TVM-61 / SRC-262 | Cognitive Friction Matrix | Görev sürtünmesi ve hata hipotezi|Görev zamanı/hata/terk, geçerli anket|Website, Cognitive Intelligence, Conversion; bilişsel yorum sınırı |
| TVM-62 / SRC-262 | Behavioral Economics Matrix | WTP, ödeme ve fiyat/indirim davranış hipotezi|Erişilebilir teklif, deney/tercih seçimi ve sonuç|Pricing, Payment, Loyalty; propensity ≠ uplift |
| TVM-63 / SRC-262 | Consumer Preference Matrix | Ürün/teklif tercih dağılımı ve dış seçenek|Gerçek seçim seti ve kontrollü tercih ölçümü|Product, Cultural Behavior, Pricing; kalibrasyon ve transfer |
| TVM-64 / SRC-262 | Cultural Behavior Matrix | Yerel kültürel bağlam ve tercih hipotezi|Toplulaştırılmış yerel veri ve ölçüm değişmezliği|Geography, CBP, Market; hassas kişisel çıkarım ve stereotip yok |

## 11. Özel matrisler, kurumsal genişletme ve açık kapsam

| ID / kaynak | Matris | Kayıt | Doğrulama | İlişki ve sınır |
|---|---|---|---|---|
| TVM-65 / SRC-036 | Payment Behavior Matrix | Ödeme sunumu/seçim/deneme/başarı ve COD/havale senaryosu | Aynı checkout cohort, nihai tahsilat/teslimat ve iade olgunluğu | Conversion, Payment, Logistics, Finance; yöntem erişimi ve başarı ayrı |
| TVM-66 / SRC-052 | Loyalty Intelligence Matrix | Puan, ödül, kullanım, vade ve artımlı katkı | Earn/redeem/expiry, yükümlülük ve kontrollü sonuç | Discount, Customer, CLV, Finance; fonlama ve çift sayım |
| TVM-67 / SRC-057 | Subscription Behavior Matrix | Yenileme, churn, yükseltme, MRR ve tahsilat | Olgun yenileme cohort ve ödeme/gelir kayıtları | CLV, Payment, Finance; churn tanımı ve sağ sansür |
| TVM-68 / SRC-127 | Global Event Intelligence Matrix | Olay kimliği, yayın/öğrenme zamanı, etki hipotezi | Olay teyidi/revizyonu, tenant maruziyeti ve ekonomik sonuç | External Factor, Risk, Macro; ortak olay tekil, özel etki ayrı |

SRC-072 Global product–market interaction: ürün/sürüm × ülke × kanal × dönem × para birimi, planlanan yerel talep/kârlılık ve fiyat hipotezi; gerçekleşen satış, iade, maliyet ve yerel tercih aynı kapsama göre karşılaştırılır. Bir ülkenin satış başarısı başka ülkenin tahmin doğruluğu değildir. Cross-market cannibalization ve holding şirket içi transferleri elimine edilir. Bu bir ilişki kaydıdır, 68 isimli ana+özel matris sayısına katılmadı.

HOLISTIC §5 kurumsal adayları (12):

| ID | Aday | Kayıt | Doğrulama | Bağlantı ve sınır |
|---|---|---|---|---|
| TVE-01 | Enterprise Process|Süreç/nesne olay sırası, darboğaz hedefi|Gerçek case ve işlem zamanları|Capacity, Cost, Quality; paralel işlem ve eksik olay |
| TVE-02 | Asset & Reliability|Makine/saat/arıza ve bakım tahmini|Çalışma saati, arıza ve onarım kanıtı|Capacity, Risk, Cost; maruziyet ve sansür |
| TVE-03 | Capacity & Resource|Vardiya, kaynak ve kapasite senaryosu|Gerçek kullanım, darboğaz ve üretim|Demand, Process, Cost; kapasite satış değildir |
| TVE-04 | Quality & Yield|Parti/operasyon FPY, hurda ve kalite hedefi|İzlenebilir numune, kalite ve rework|Product, Cost, Customer; tekrar işleme çift sayılmaz |
| TVE-05 | Procurement & Supplier|Tedarik fiyat/lead time ve alternatif plan|Gerçek sözleşme/teslimat/kalite|Supply, Cash, Inventory; incoterm ve birim |
| TVE-06 | Project & Contract|Milestone, bütçe ve kârlılık planı|Onaylı iş ilerlemesi, kabul, tahakkuk|Finance, Capacity, Payment; gelir tanıma koşulu |
| TVE-07 | Energy & Material|İyi ürün başına enerji/malzeme hedefi|Kalibre sayaç, iyi ürün, sarf|Cost, Macro, Quality; ölçüm sınırı ve eksik kapsam |
| TVE-08 | Working Capital|AR/AP yaşlandırma, CCC ve likidite senaryosu|Mutabakatlı nakit, stok ve alacak/borç|Payment, Inventory, Finance; stok-akış |
| TVE-09 | Plan & Variance|Plan sürümü, hedef ve fark köprüsü|Aynı dönem ve kapsamdaki actual|Decision, Cost, Finance; residual saklanır |
| TVE-10 | Scenario & Exposure|Dünya varsayımı, şok, etki yolu|Gerçekleşen koşul; sadece uygulanmış yol gözlem|Risk, Forecasting, Decision; counterfactual ayrı |
| TVE-11 | Decision Outcome|Karar, müdahale, beklenen ve gerçekleşen sonuç|Uygulama kanıtı, olgun ölçüm, varsa kontrol|Decision, Experimentation, Finance; nedensellik ayrı |
| TVE-12 | Data Quality & Evidence|Kapsam, freshness, kanıt ve revizyon durumu|Gerçek veri erişimi, hata kayıtları ve inceleme|Tüm matrislerin eligibility; ticari başarı puanı değil |

### 11.1. Ek belgelerden genişletilmiş ilişkiler (matris sayısını şişirmez)

- CBP: kültür × yerel bağlam × tercih × ödeme erişimi × indirim × dönüşüm × sonuç. Checkout gösterimi ve seçim/deneme/tahsilat ayrı; indirim katmanları, sadakat fonlayıcısı, abonelik ve iade dahil. Propensity'nin Brier/log loss değerlendirmesi, uplift için uygun deney, tercih ölçümünde popülasyon ve erişilebilir seçenekler. Yerel transfer ayrı doğrulanır.
- ASI: ürün özelliği/konsept/sürüm × malzeme × fiziksel performans × ambalaj/lojistik × algı × maliyet enflasyonu × talep × katkı. Prototip ve gerçek üretim partisi eşleştirmesi, korunan özellikler/toleranslar, ürün kurtarma ve negatif bilgi. Sanal pazar sonuçları tahmin/koşullu olarak saklanır; güvenlik testinin yerine geçmez.
- GAP/COMPETITIVE: dijital raf, rakip ürün/teklif/görünürlük, kreatif yorgunluğu, reklam, working capital, bütçe pacing, iade/kalite ve benchmark. Her gözlem kaynağı/sürümü ve örnekleme kapsamıyla kayıt edilir; görünürlük tahmini gerçek rakip cirosu değildir.
- HCA/Enterprise: B2B teklif, servis SLA, proje, üretim, bakım, sözleşme, kapasite, enerji ve holding konsolidasyonu. Custom entity/dimension/metric/matrix için OutcomeContract tanımlanmadan otomatik başarı skoru oluşturulmaz; hak sahibi kaynak ve ölçüm tanımıyla uygun olduğunda aynı mekanikler uygulanır. Bağımsız CSV/Excel veya manuel veri de kullanılabilir; doğrulanmamış kaynak etiketi korunur.
- SCE/Anticipatory: fırsatın keşfi, karar penceresi, seçenekler, fiili eylem ve gözlenen sonuç zinciri. Karar gecikmesi, yeni bilgi, strateji geçişi ve fırsat maliyeti araştırılır; tahmin doğruluğu ile başarı karıştırılmaz. Geçmiş başarısız çalışmalar da evaluation cohort'a dahil edilir.

Yeni matris/model/metric registry girişleri, bu ortak sözleşmenin uygunluk kontrolleriyle genişler. Bütün matrislerin her simülasyonda çalıştırılması gerekmez. Kullanıcının seçtiği problem, grain, yetki, model geçerliliği, kaynak ve bütçe hangi bağların aktif olabileceğini belirler. Bilinmeyen veya ölçülemez matrisler için sahte veri/tahmin yoktur.

## 12. Çapraz matris ilişkilerinin zamansal doğrulaması

SRC-129 listesi (15/15) doğrudan kaynak adlarıyla:

| ID | İlişki | Kayıt ve sonuç karşılaştırması |
|---|---|---|
| TVG-01 | Global Event × Product Matrix | Ürün/sürüm etkisi; gerçekleşen SKU sonucu ve portföy çakışması |
| TVG-02 | Global Event × Demand Matrix | Talep ve stok yokluğu ayrımı; olayın gerçekleşme/etki zamanı |
| TVG-03 | Global Event × Advertising Matrix | Harcama/CPM/CAC; kontrollü artımlılık ve atıf farkı |
| TVG-04 | Global Event × Organic Traffic Matrix | Organik arama/referral; bot/consent ve gecikme |
| TVG-05 | Global Event × Customer Matrix | Olgun müşteri cohort ve tutma; kimlik ve izin |
| TVG-06 | Global Event × Conversion Matrix | Aşama ve payda; teslimat/ödeme ayrı |
| TVG-07 | Global Event × Profitability Matrix | Mutabakatlı katkı köprüsü; aynı maliyet iki kez eklenmez |
| TVG-08 | Global Event × Geographic Matrix | Olay coğrafyası ile işletme etki coğrafyası ayrı |
| TVG-09 | Global Event × Economic Matrix | Kur/enflasyon/faiz vintage; gerçek girdi maruziyeti |
| TVG-10 | Global Event × Competitor Matrix | Rakip gözlemi ve erişim kapsamı; rakip gelir tahmini değil |
| TVG-11 | Global Event × Pricing Matrix | Gerçek fiyat ve teklif; nedensel esneklik için deney |
| TVG-12 | Global Event × Inventory Matrix | Stok akışı/lead time; ortak şok |
| TVG-13 | Global Event × Marketplace Matrix | Platform kuralı/ücret ve gerçek etkisi; kural yürürlük zamanı |
| TVG-14 | Global Event × Risk Matrix | Olasılık, şiddet, müdahale ve olgun kayıp |
| TVG-15 | Global Event × Opportunity Matrix | Fırsat penceresi, uygulanabilirlik ve sonuç; gerçekleşmeyen alternatif gözlem değil |

SRC-095 örnekleri (16/16) doğrudan kaynak adlarıyla:

| ID | İlişki | Zamansal ve bilimsel kontrol |
|---|---|---|
| TVC-01 | Ürün × Reklam × Bölge | Kampanya ve ürün/bölge sürümü; gerçek harcama ve olgun katkı |
| TVC-02 | Ürün × Trafik × Dönüşüm | Aynı trafik ve checkout cohort; olgun satış ve dönüşüm paydası |
| TVC-03 | Ürün × Fiyat × Talep | Gerçek fiyat, stok ve erişilebilir alternatif; nedensel talep ayrı |
| TVC-04 | Ürün × Müşteri segmenti × İndirim | İndirim uygunluk, fonlayıcı, cohort, net katkı; deney |
| TVC-05 | Ürün × Hava durumu × Bölge | Hava olayı yayın/gerçekleşme, bölge ve talep gecikmesi |
| TVC-06 | Ürün × Rakip fiyatı × Satış kanalı | Zaman damgalı rakip teklifi, kendi kanal fiyatı ve satış |
| TVC-07 | Ürün × Stok × Reklam bütçesi | Stok yokluğu, bütçe ve talep; müdahale ve kapasite ayrımı |
| TVC-08 | Ürün × Kargo süresi × Satın alma davranışı | Gerçek teslimat/kargo SLA, seçim seti, iade ve COD |
| TVC-09 | Ürün × Site performansı × Cihaz | Sayfa/cihaz sürümü, RUM/deney ve dönüşüm |
| TVC-10 | Ürün × Pazaryeri politikası × Komisyon | Yürürlükteki politika, gerçek ücret, mutabakat |
| TVC-11 | Ürün × Enflasyon × Satın alma gücü | Enflasyon vintage, reel bütçe, girdi maliyeti ve katkı |
| TVC-12 | Ürün × Sezon × Kampanya | Mali/yerel takvim, sezon baz çizgisi, kampanya çakışması |
| TVC-13 | Ürün × Reklam kreatifi × Landing page | Kreatif ve landing sürümü, kontrollü sonuç, attribution ayrı |
| TVC-14 | Sipariş kalemi × Ürün/varyant × Tekil reklam/kreatif × Trafik teması | Tekil sipariş satırı ve temas eşleşmesi, kredi korunum kontrolü |
| TVC-15 | Ürün × E-posta/SMS × Affiliate/referral × Sadakat/kampanya × Katkı payı | Ödül/fonlayıcı ve atıf, net indirim/katkı; mükerrer maliyet yok |
| TVC-16 | Ürün × Müşteri yaşam boyu değeri × Kârlılık | Cohort LTV ufku, gerçekleşen katkı ve olgunlaşma |

### 12.1. İlişki sözleşmesi ve bilimsel yayılım

Her ilişki `from/to`, relation_type (identity, arithmetic, provenance, observed association, hypothesis, validated causal estimate, scenario dependency), grain, time/vintage, model/metric version, validity interval, lag, direction, unit transform, uncertainty/covariance, evidence, data rights, dedup key, propagation policy taşır. Bir bağın varlığı nedensel etki değildir. Aynı olay hem lojistik hem maliyet hem kâr matrisinde yer alsa da tek finansal etki bir defa kaydedilir. Ortak kaynaklar bağımsız kanıt sayılmaz. Gecikmeli etkiler ve ortak nedenler korunur; tek bir matrisin doğruluğu bütün ağın doğruluğu değildir. Uygun istatistiksel modellerde `Var(X+Y)=Var(X)+Var(Y)+2Cov(X,Y)`; kovaryans bilinmiyorsa bağımsızlık iddia edilmez. Döngüler açık zaman gecikmesi, state transition ve kararlılık koşuluyla modellenir; kontrolsüz yeniden öğrenme yok. Eksik bilgi yayılır, sıfıra çevrilmez. Sonuç farklılaşınca eski ilişki ve yeni ilişki sürümleri ayrı.

Örnek ilişki yolu: global olay → tedarikçi sözleşmesi/kur → ambalaj maliyeti → ürün katkı payı → alternatif Ar-Ge → gerçek fiziksel test → teslimat/iade → karar değeri. Her adımda kayıtlı tahmin, koşullu senaryo veya gerçek ölçüm türü açık. Kullanıcı farkı etki ağı üzerinde izleyebilir, ancak aritmetik fark köprüsü nedensel açıklama değildir. Özellikle hem dış şok hem iç aksiyon varsa etki ayrıştırması ancak veri ve model uygunluğuyla mümkündür; açıklanamayan bakiye gösterilir.

## 13. Yönetişim matrisleri ve 12 mevcut geri besleme döngüsü

| HOLISTIC ek B yönetişim matrisi | Zaman/validation kontrolü |
|---|---|
| Data Ownership | Kayıt sahibi, steward, retention ve silme; geçmiş erişim hakkı yeniden kontrol |
| Resource Sharing | Ortak dış kaynak vintage'ı ve tenant'a özel maruziyet ayrımı |
| Tenant Isolation | Snapshot, iş kuyruğu, cache, replay, export, sonuç, test verisi için tenant sınırı |
| Role & Permission | Kayıt, zamanlama, görme, paylaşma, değerlendirme, release ayrı yetki |
| Service Communication | Zamanlanmış çağrıda kimlik, retry, timeout ve egress; read-only sınırı |
| Service Responsibility | Çalıştırma ve değerlendirme sahibi, hata ve geç veri sorumluluğu |
| Requirements Traceability | SRC→TVX/TVM→test→kanıt→sürüm; bilimsel iddia doğrulaması |
| Matrix Interaction Specifications | Bağ tipi, lag, kapsam, covariance ve tek olay dedup; eski sürüm korunur |

| Mevcut döngü | Bu katmanın katkısı |
|---|---|
| L-01 Data Truth | İlk veri ve düzeltme vintage, kapanış ve olgunlaşma |
| L-02 Metric Integrity | Ölçüm tanımı/sürümü, aynı kapsam, karşılaştırma uygunluğu |
| L-03 Scientific Learning | Ön kayıt, out-of-time test, controlled release |
| L-04 Scenario | Kilit, replay, koşul sapması, shadow |
| L-05 Decision Value | Fiili uygulama, sonuç, karşıolgusal ayrım |
| L-06 External Impact | Olay, yayın, öğrenme zamanı, maruziyet ve etkiler |
| L-07 Enterprise Process | Gerçek işlem ve milestone/varlık ölçümü |
| L-08 Product Quality | Prototip ve üretim sürümü, güvenlik kapısı |
| L-09 Security & Privacy | Her okuma ve çalışma anında hak kontrolü, silme |
| L-10 Compute Economics | Run ve değerlendirme kotası, maliyet ve retry |
| L-11 Extension Lifecycle | Yeni sektör/matris/metrik için validation contract |
| L-12 Organizational Learning | Dissent, kayıt, inceleme, negatif bilgi ve öğrenme |

## 14. Kontrollü bilimsel gelişim ve gerçeklikten öğrenme

1. Plan/tahmin/protokol önceden kilitlenir; tüm uygun kayıtlar ve sonuçsuz çalışmalar görünür.
2. Fiili karar ve uygulama kanıtı ayrı izlenir. Gerçekleşen veri olgunlaştığında eşleştirme yapılır; etiket veya kapsam hatalıysa önce veri mutabakatı.
3. Önceden belirlenen ölçümle hata, bias, skill, calibration, coverage, hedef ve uygulama farkı hesaplanır. Segment/horizon/regime ve veri kalite durumu ayrı. Drift, dağılım değişimi veya ölçüm değişimi araştırma sinyali, tek başına başarısızlık kanıtı değil.
4. Sapma nedenleri hipotez olarak kaydedilir: veri, model, eksik değişken, koşul farkı, zaman/maliyet, uygulama uyumu, rakip tepkisi, dış şok, ürün sürümü, ölçüm protokolü, rastlantı. Bir neden otomatik seçilmez. Karşı kanıt, deney ve gerekirse abstention.
5. Yeni özellik/denklem/parametre/model adayı korumalı araştırma alanında değerlendirilir. Eğitim, model seçimi, nihai bağımsız test ve gelecekteki doğrulama bölümleri ayrıdır. Aynı veriyle geliştirip aynı veriyle başarı iddiası yok. Zaman sıralı test, cohort ve etki türüne göre kontrol, basit referans, champion/challenger, olasılık kalibrasyonu ve hak/compute kontrolü. Yeni aday shadow çalışabilir; tüm kiracı verileri ortak eğitime izinsiz aktarılmaz.
6. Yetkili bilimsel inceleme, uygunluk ve regression testleri, risk/ekonomi değerlendirmesi ve gerekli onay sonrası kontrollü sürüm. Geri alma, geçerlilik kapsamı ve eski sürüm doğrulama kayıtları korunur. Kötü sonuçlar saklanır. Kullanıcının kendi araştırma kaydı platformun özel formüllerini değiştirmenize yetki vermez. Bir sonuçtan otomatik production öğrenmesi yok; güvenli yeniden kalibrasyon politikası ancak ayrı doğrulanmış karar ile mümkündür.

Bu döngü doğrudan kod veya algoritma seçimi değildir. Amaç sistemin kendi hatalarına ilişkin kanıt üretebilmesi ve bu kanıtların ilgili matrislerle paylaşılabilmesidir. Öğrenme potansiyeli başarısı ölçülmeden iddia edilmez. Model drift tespitinde dağılım kayması, model hata kayması, etiket gecikmesi, policy change ve concept drift ayrılır. İlgili matrisler için yeni bilimsel sürümün geçerlilik sınırı güncellenir; diğer tüm matrisler otomatik yeniden eğitilmez.

## 15. Sayısal kabul vakaları (sentetik test verisi; gerçek tahmin/işletme değildir)

### 15.1. İleriye dönük tahmin ve replay

Ön kayıtlı dört farklı ufuk yerine, bu fixture dört ayrı eş ufuklu (15 gün) tahmin origin'i kabul eder; her tahmin ilgili gözlemden önce yayımlanmıştır. Naif referans önceki 15 günlük gerçekleşen ölçüm. Tutarlar bin TL. Bu test yalnızca aritmetik; dört örnek istatistiksel üstünlük iddiası için yeterli değil. İlk başlangıç 700, bir sonraki forecast 760; gerçek 740. Sonraki forecast'ler o origin'de kilitlenir, her yeni çalıştırma ayrı kayıttır. Tek 90 günlük sabit eğri aynı origin'deki farklı horizon'lar olarak ayrıca değerlendirilmelidir.

| Vaka | Kilitli tahmin | Gerçek | Naif | Hata (actual−forecast) |
|---|---:|---:|---:|---:|
| 1 | 760 | 740 | 700 | -20 |
| 2 | 820 | 780 | 740 | -40 |
| 3 | 890 | 850 | 780 | -40 |
| 4 | 940 | 900 | 850 | -40 |

MAE = 35 bin TL, RMSE = 36.0555 bin TL, bias = -35 bin TL, referans MAE = 50 bin TL, MAE skill = %30.0. Ek iki vadesi gelmemiş kayıt varsa 4/4 olgun değerlendirme ve 4/6 toplam kayıt kapsamı ayrı. Sonradan gelen gerçek değer 900→910 düzeltmesi önceki skoru üzerine yazmaz; yeni değerlendirme sürümü. Gerçekleşen değer yoksa sıfır değil. Replay kaydı gelecekteki değeri as-known moduna sızdırmaz.

### 15.2. Olasılıksal erken uyarı

Dört bağımsız olarak tanımlanan ikili etiket: p=(0,8; 0,6; 0,3; 0,1), y=(1;0;1;0). Brier = 0.225; sabit 0,5 referans Brier = 0,25, Brier skill = 0.10. Dört gözlem kalibrasyonu ispatlamaz. Eğer ikinci vakada önleyici müdahale varsa orijinal hedef politikasına uygunluğu ayrı incele; aynı skorun koşulsuz geçerli olduğunu iddia etme.

### 15.3. Sentetik G-100: Ar-Ge ve finansal sapma köprüsü

SU/RDL belgelerindeki hibrit senaryo (koşullu aylık katkı): 9.600 gönderim, 520 TL net fiyat (KDV hariç), %3 komisyon elde tutulan satıştan, %6 iade, 248 TL üretim, 34 TL ambalaj, 48 TL gidiş kargo, 40 TL iade işlemi, 400.000 TL reklam. İadelerin tümü yeniden satılabilir; diğer giderler ve tek seferlik Ar-Ge yatırımı dışarıda. Bu, koşullu örnek; gerçek talep tahmini değil. Yeni sentetik gerçekleşme fixture'ı: diğer girdiler aynı, üretim 252 TL, iade %7,2 (691,2 adet beklenen/değer oranı olduğundan tam adetli gerçek sipariş kaydı değildir; bu örnek sürekli oranlı aritmetik testidir). Gerçek işletme kaydında tam adet ve doğrulanmış denominator gerekir. Aritmetik formül `n*(1-r)*(0.97*p-c) - n*(pack+ship) - n*r*40 - ads`.

| Aşama | Katkı (TL) | Fark (TL) |
|---|---:|---:|
| Kilitli koşullu senaryo | 1103513.60 | — |
| Birim maliyet 248→252 | 1067417.60 | -36096.00 |
| İade %6→%7,2 | 1033733.12 | -33684.48 |
| Toplam | 1033733.12 | -69780.48 |

Oransal sapma = %6.323. Bu farkın bileşenleri seçilmiş sıradaki aritmetik köprüdür; sıra değişirse etkileşim farkı farklı paylaşılabilir. Nedensel etki değildir. Hedef 1.000.000 TL ise karşılanır; %6 iade hedefi karşılanmaz. Bir hedefin gerçekleşmesi diğer kritik kalite/güvenlik hedeflerini geçersiz kılmaz. Girdi maliyeti, iade ve prototip performansı için ayrı kaynak/kanıt araştırması gerekir.

### 15.4. Ödeme/indirim ve kültür

CBP kaynak örneğinin kontrolü: sadece kart: 1.900 başarılı ×150 −100 başarısız ×30 = 282.000 TL. Kart + COD: 1.710 başarılı kart ×150 +390 başarılı COD ×70 −300 başarısız ×30 = 274.800 TL. Sipariş dönüşümü %20→%24, nihai başarı %19→%21, katkı −7.200 TL. Gerçek karşılaştırma için checkout kohortu, ödeme yöntemi erişimi, tahsilat, teslimat, iade olgunluğu ve maliyet tanımı eşit olmalı. Bunlar alternatif sentetik dünyalar; gerçek etki veya bölgesel tercih çıkarımı değil. İndirim örneğinde 10.000 gösterim, 500 TL fiyat, 300 TL maliyet; %0/10/20 indirim ve %3/4/5,5 dönüşümde katkı 60.000/60.000/55.000 TL. Daha fazla dönüşüm daha iyi karar anlamına gelmez. Kültürel model ayrı yerel tercih ve deney kanıtı ister.

### 15.5. Finans dışı doğrulama ve karşıolgusal sınır

Bir CNC bakım araştırmasında hedef 8 saat planlı müdahale ve takip eden 100 çalışma saati arızasız çalışma olsun (sentetik kabul koşulu). 70 çalışma saati sonunda arıza yoksa ikinci hedef henüz olgun değildir; 100 saati doldurmadan başarı kaydedilmez. Fiili bakım süresi 10 saat ise ilk hedef tutmaz; MTBF tek bir arızasız takip penceresinden hesaplanmaz. Bakım yapılmamış olsaydı arıza olur muydu gözlenemez. Asset & Reliability → Capacity → Quality → Cost → Decision Outcome ilişkisinde gerçek makine çalışma saatleri, ürün kalitesi ve maliyet mutabakatı ile uygun karşılaştırma gerekir. Makineye komut gönderilmez.

Holding örneği: iki şirket aynı tedarik şokuna maruzsa iki ayrı maruziyet nesnesi ile tek ortak dış olay korunur; konsolide net ekonomik etki şirket içi transferler elimine edilerek hesaplanır. Aynı dış olay iki bağımsız olasılık gibi birleştirilmez. Bağımsız CSV araştırmasında gerçek sonuç verisi yüklenmemişse zamanlanmış değerlendirme bekler; başarı puanı üretilmez.

## 16. Kabul testi taslakları (uygulamada çalıştırılmadı)

| Test | Bağlı yetenek | Beklenen doğrulama |
|---|---|---|
| TVT-01 | TVX-01 | Bir terminal araştırması kaydet ve Ar-Ge'den aç; kimlik ve izinler değişmemeli. |
| TVT-02 | TVX-02 | Bugün kilitli tahmine sonuçtan sonra yeni değer yazmayı dene; yeni sürüm gerekir. |
| TVT-03 | TVX-03 | Replay ara checkpoint'ten başlasın; gerçek aksiyon veya tekrar hesaplama tetiklenmesin. |
| TVT-04 | TVX-04 | İlk yayın 110, sonra 104; erken tarihte yalnız 110 görünsün, revised mode 104. |
| TVT-05 | TVX-05 | Planlanan tarih geçti, iş geç çalıştı; gerçek issue time kullanılmalı. |
| TVT-06 | TVX-06 | Dört olgun tahmin için §15.1 hesaplarını doğrula; yeni gelecek bilgi yok. |
| TVT-07 | TVX-07 | Aynı olay iki kez teslim edilirse bir occurrence; düzeltme yeni sürüm. |
| TVT-08 | TVX-08 | Shadow çalışma gerçek sipariş/fiyat/makine değişikliğine neden olmamalı. |
| TVT-09 | TVX-09 | Farklı para, ufuk, grain veya ürün sürümü eşleşmesi engellensin ya da açık dönüştürülsün. |
| TVT-10 | TVX-10 | Hedef tanımı, tolerans ve kaynak olmadan değerlendirme yapılmasın. |
| TVT-11 | TVX-11 | 30 günlük iade penceresi dolmadığında başarı bekliyor; sıfır iade değil. |
| TVT-12 | TVX-12 | MAE, RMSE, bias ve skill §15.1 oracle ile aynı; sıfır referans undefined. |
| TVT-13 | TVX-13 | Brier §15.2 ile aynı; tek olayı kalibrasyon kanıtı sayma. |
| TVT-14 | TVX-14 | Kritik güvenlik testi başarısızken ekonomik hedef başarıya rağmen release yok. |
| TVT-15 | TVX-15 | Gerçekleşen değer ile karşıolgusal fayda ayrı; gözlenmeyen alternatif skoru yok. |
| TVT-16 | TVX-16 | Onaylanmış ama uygulanmamış karar uygulama başarısı sayılmasın. |
| TVT-17 | TVX-17 | Yanlış prototip/parti veya kalibrasyonla yapılan test kabul edilmesin. |
| TVT-18 | TVX-18 | 68 adlandırılmış kayıt ve 12 aday için doğrulama sözleşmesi, custom unknown durumunu test et. |
| TVT-19 | TVX-19 | 15 global ve 16 çapraz ilişkide ortak şok/maliyet bir kez; belirsizlik ve lag korunsun. |
| TVT-20 | TVX-20 | Şok oluşmazsa koşullu senaryo hatası tahmin hatasına otomatik dönüştürülmesin. |
| TVT-21 | TVX-21 | Geri çekilen kanıta bağlı sonuçlar incelemeye alınsın; eski snapshot korunmalı. |
| TVT-22 | TVX-22 | Veri/model/uygulama nedenleri alternatif hipotez, kanıtsız root cause yok. |
| TVT-23 | TVX-23 | Dört olgun, iki bekleyen kayıt için coverage ayrı; başarısız kayıt gizlenmesin. |
| TVT-24 | TVX-24 | Rejim değişiminde yeni ölçüm uygunluğu; drift otomatik model hatası değil. |
| TVT-25 | TVX-25 | Tek sapmadan üretim formülü değişmesin; araştırma adayı ayrı. |
| TVT-26 | TVX-26 | Challenger aynı ufuk ve holdout/shadow ile karşılaştırılsın; leakage testleri. |
| TVT-27 | TVX-27 | Onaysız yeni model yayına çıkmasın; geri alma eski kayıtları değiştirmesin. |
| TVT-28 | TVX-28 | Matris hücresinden simülasyon ve karar/Ar-Ge transferinde provenance ve hak korunsun. |
| TVT-29 | TVX-29 | İki ekip farklı yorum ekleyebilsin; kilitli sonuç değişmesin, onay ayrı. |
| TVT-30 | TVX-30 | Kesinti, retry, çakışma, DST, kota, iptal ve missed-run testleri; çift sonuç yok. |
| TVT-31 | TVX-31 | Tenant A'nın kaydı B'den okunamasın; revocation ve silme replay/export'ta geçerli. |
| TVT-32 | TVX-32 | Klavye ile zaman seçme, durdurma, metinsel karşılık ve motion-reduction; renk tek başına değil. |

## 17. Teknik araştırma ve UX doğrulama kapıları

MLflow run tracking, W3C PROV, ALFRED vintage, AWS shadow tests, Temporal SchedulePolicy, mevcut simülasyon ve görselleştirme adayları araştırma referanslarıdır; aynı stack zorunlu değildir. Özgün Scientific Replay, Temporal Matrix Renderer, Reality Alignment, Validation Registry, Scientific Calendar ve Error Anatomy mekanikleri mevcut araçların yeterliliği ölçülerek geliştirilebilir. Depolama, snapshot/semantik olay kaydı, deterministik replay, idempotent evaluation, retention ve gerçek zaman performansı için karşılaştırmalı PoC; görsel animasyon hiçbir zaman doğrulama motorunun yerine geçmez. Kayıt sıkılığı ve çözünürlük bilimsel amaç/ekonomik maliyet dengesine göre, kayıplar açıkça gösterilerek seçilir. Ölçüm ve sunucu hesabı görsel örneklemden bağımsızdır. Kaynak/çıktı hakkı, lisans, bağımlılık, bakım, güvenlik ve compute testleri yapılmadan teknoloji seçilmez.

Kullanıcı araştırması: A geleneksel kaydet/rapor/takvim; B zaman kapsülü + replay + gerçeklik aynası; C ortak atölye ve çoklu matris etki ağı. Aynı kontrollü veri seti ve görevler, sırası dengelenmiş karşılaştırmalı prototipler. Görevler: eski tahmini bul, farklı vintage farkını açıkla, geleceğe yeni araştırma planla, eksik sonucu doğru değerlendir, gerçek etki ile senaryoyu ayır, güvenlik kapısına rağmen ekonomik sonucu yorumla, sapmayı Ar-Ge'ye aktar. Ölçüm: görev başarısı, yanlış nedensel yorum, bilgi sızıntısı, zaman/kapsam hatası, kullanıcı bilişsel yükü, erişilebilirlik, replay fidelity, iş gecikmesi, missed-run/dedup, olgun sonuç kapsamı, yanlış başarı bildirimi, iptal ve veri silme. Kullanıcı deneyimi hedef eşikleri pilot sonrası ön kayıt; bugün uydurma yüzde/latency SLA yok.

P0 tasarım kapısı: zaman ontolojisi, seal, OutcomeContract, farklı gerçeklik türleri, haklar, idempotency ve epistemik durum. P1 ilk uçtan uca kanıt: tek olgun ticari finans tahmini veya koşullu senaryo + ödeme/iade + Ar-Ge/operasyon milestone + replay, ileriye dönük gerçek sonuç ve basit benchmark; entegrasyonsuz ve bağlantılı iki veri modu. P2 uygun matris ailelerinde probabilistic scoring, çoklu dünya, gecikmeli etki ve controlled learning; model ve kaynak uygunluğuna göre. Bu tasarım önceliği, hepsinin MVP'de uygulanacağı anlamına gelmez. Bağımsız ajan, karşı örnekler ve eksik ilişkilerle belgeyi genişletebilir; ürün stratejisi veya bilimsel yöntem değişikliği karar kaydına alınır.

## 18. Kaynaklar ve bilgi tabanı

Aşağıdaki kaynaklar 26 Kasım 2026 araştırmasında kamuya açık web sayfaları üzerinden kontrol edildi. Tarihler yayın/standart yılıdır; erişim günü sürüm doğrulaması yerine geçmez.

- TV-R01 [A] [Dawid (1984), The Prequential Approach](https://academic.oup.com/jrsssa/article/147/2/278/7106293)
- TV-R02 [A] [Hewamalage, Ackermann & Bergmeir (2023), Forecast evaluation for data scientists](https://link.springer.com/article/10.1007/s10618-022-00894-5)
- TV-R03 [A] [Gneiting & Raftery (2007), Strictly Proper Scoring Rules, Prediction, and Estimation](https://stat.uw.edu/research/tech-reports/strictly-proper-scoring-rules-prediction-and-estimation)
- TV-R04 [B] [OSF, Registrations & Preregistrations](https://help.osf.io/article/330-registrations)
- TV-R05 [B] [Federal Reserve Bank of St. Louis, FRED/ALFRED Real-Time Periods](https://fred.stlouisfed.org/docs/api/fred/realtime_period.html)
- TV-R06 [B] [NASA-STD-7009B (2024), Standard for Models and Simulations](https://standards.nasa.gov/standard/NASA/NASA-STD-7009)
- TV-R07 [B] [W3C PROV Overview (2013)](https://www.w3.org/TR/prov-overview/)
- TV-R08 [A] [Hernán & Robins (2016), Using Big Data to Emulate a Target Trial](https://pubmed.ncbi.nlm.nih.gov/26994063/)
- TV-R09 [A] [Perdomo et al. (2020), Performative Prediction](https://proceedings.mlr.press/v119/perdomo20a.html)
- TV-R10 [B] [NIST/SEMATECH, Statistical control of a measurement process](https://itl.nist.gov/div898/handbook/mpc/section2/mpc2.htm)
- TV-R11 [B] [MLflow Tracking](https://mlflow.org/docs/latest/tracking/)
- TV-R12 [B] [AWS SageMaker AI, Shadow tests](https://docs.aws.amazon.com/sagemaker/latest/dg/shadow-tests.html)
- TV-R13 [B] [NIST AI RMF Playbook, Measure](https://airc.nist.gov/airmf-resources/playbook/measure/)
- TV-R14 [B] [Temporal Python SDK, SchedulePolicy](https://python.temporal.io/temporalio.client.SchedulePolicy.html)
- TV-R15 [B] [W3C WCAG 2.2](https://www.w3.org/TR/wcag/)
- TV-R16 [A] [Hyndman & Athanasopoulos, Forecasting: Principles and Practice, Time series cross-validation](https://otexts.com/fpptr/tscv.html)
- TV-R17 [A] [ECMWF, Forecast verification using Information and Noise](https://www.ecmwf.int/en/elibrary/81662-forecast-verification-using-information-and-noise)

Bu belge proje kökünde tutulur ve `INDEX.md` üzerinden zamansal doğrulama keşif girdisi olarak erişilir:

```markdown
- [TEMPORAL-INTELLIGENCE-AND-PROSPECTIVE-VALIDATION.md](TEMPORAL-INTELLIGENCE-AND-PROSPECTIVE-VALIDATION.md) — Ortak zaman kapsülü, oynatılabilir araştırma, zamanlanmış ileriye dönük doğrulama, gerçeklik karşılaştırması, tüm mevcut matris aileleri ve kontrollü bilimsel öğrenme.
```

[UNIFIED-WORKSPACE-EXPERIENCE.md](UNIFIED-WORKSPACE-EXPERIENCE.md) araştırması, bu katmandaki kişisel/ekip kayıtları, takvim, sahiplik, yetki ve sorumluluklarla bağlantılı olmalıdır. Sabit kaynaklar, kaynak indeksi ve manifest değiştirilmez; merkez INDEX bu belgeye bağlantı için güncellenir. Bu belge kapsam araştırmasıdır; model performansı, gerçek kullanıcı testi, üretim sistemi, lisans veya regülasyon uyumu doğrulanmış değildir. Tüm matematiksel modellerin ve matris çiftlerinin uygulama düzeyinde denetlendiği iddia edilmez. Matris kayıtları ve sayısal örnekler doküman seviyesinde kontrol edilir; bağımsız bilimsel araştırma ve uygulama doğrulaması ayrı kapıdır.

