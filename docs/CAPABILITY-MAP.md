---
id: CAPABILITY-MAP
status: navigation
date: 2026-12-03
---
# Ortak yetenek haritası

[Merkez indeks](INDEX.md) · [Ürün başlangıcı](PRODUCT-BASELINE.md) · [Karar kaydı](DECISION-REGISTER.md)

**Ne işe yarar:** Keşif belgelerindeki aday yetenekler (ASI, AIE, CBP, CA, GAP, HCA, LEX, MMX, PTE, RDL, SCE, SIR, SRE, SU, TVX, UWE, ADX) farklı belgelerde farklı adlarla aynı ihtiyacı tanımlayabilir. Bu harita her adayı tek bir **ortak yetenek (OY)** altına yerleştirir. Böylece bir konuda çalışan ajan ilgili bütün belgeleri tek tek açmadan hangi adayların birlikte değerlendirileceğini görür.

**Ne değildir:** Onaylı kapsam, teslim sırası veya yeni gereksinim değildir. Asıl metinler kendi belgelerinde değişmeden kalır; her aday yalnız bir gruba yerleştirilmiştir ve gruplama ilişkiyi gösterir, adayları birleştirmez. Katmanlar onaylı karar değil, **ikas tek işletme pilotuna göre okuma önceliğidir** ([D-019](DECISION-REGISTER.md), [D-020](DECISION-REGISTER.md)); müşteri segmenti (D-001) belirlenince yeniden değerlendirilir. Katmanlar **özellik ve okuma sırası** içindir; dil, servis sınırı, veri modeli ve tenant/bölge modeli gibi mimari kararlar [D-021](DECISION-REGISTER.md#onaylı-kararlar) uyarınca P katmanına göre değil, hedef duruma göre verilir.

| Katman | Anlamı | Ajan için okuma kuralı |
|---|---|---|
| **P** — Pilot | ikas → kanonik kayıt → maliyet/iade/kargo → mutabakat → kârlılık panelinin doğrudan ihtiyacı | Pilot görevlerinde ilgili adayın belgesindeki bölümü oku. |
| **Y** — Yakın genişleme | Pilot çalıştıktan sonra aynı veri modeliyle açılabilecek yetenekler | Pilot görevinde açma; yalnız veri modelini kısıtlıyorsa göz at. |
| **U** — Uzun vadeli araştırma | Bilimsel atölyeler, öngörü, Ar-Ge, canlı oturum, kurumsal genişleme | Görev doğrudan bu alanı istemedikçe açma. |

**Pilotun asıl belgeleri aday kataloğu değildir:** [pilot dilimi ve kabul kriterleri](PILOT-SLICE.md), [ikas sözleşmesi](integrations/commerce-platforms/IKAS.md), [çoklu kaynak ve finansal veri yeterliliği](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md), [entegrasyon standardı](INTEGRATION-STANDARD.md) ve [Foundation](platform/PLATFORM_FOUNDATION.md). P katmanındaki adaylar bu belgelerin yanında okunur.

Yeni aday eklendiğinde buraya da yerleştirilir; `python scripts/wiki-audit.py` yerleştirilmemiş veya bilinmeyen aday kimliğini hata olarak bildirir.

## Özet tablo

| OY | Ortak yetenek | Katman | Aday | Kısa açıklama |
|---|---|---|---|---|
| [OY-01](#oy-01) | Veri bağlantısı, kapsam ve veri sözleşmesi sağlığı | P | 3 | Bağlı kaynakların kapsamı, tarih derinliği, eksik/bozuk senkron ve veri sözleşmesi kaydı. |
| [OY-02](#oy-02) | Finansal doğruluk, mutabakat ve istisna akışı | P | 4 | Kâr köprüsü, iade/lojistik kaçakları, mutabakat kutusu ve kanıtlı düzeltme. |
| [OY-03](#oy-03) | Metrik kimliği, paydası ve toplama bütünlüğü | P | 8 | Her metriğin tanımı, kapsamı, payda/popülasyon, toplama kuralı ve eksik/tahmini/mutabık durumu. |
| [OY-04](#oy-04) | Sayının izini sürme: kanıt ve kaynak kayıt gezgini | P | 2 | Paneldeki bir tutardan kaynak sipariş/işlem kaydına ve eşleştirme kararına inebilme. |
| [OY-05](#oy-05) | Panel, bağlı görünümler ve bağlam sürekliliği | P | 5 | Tablo-grafik eşgüdümü, seçimin görünümler arasında korunması. Pilotta yalnız temel panel biçimi. |
| [OY-06](#oy-06) | Görsel dil, birim ve veri durumunun gösterimi | P | 5 | Birim, karşılaştırma ve eksik/tahmini/mutabık durumunun görsel olarak ayrılması. |
| [OY-07](#oy-07) | Zaman, takvim ve zaman serisi doğruluğu | P | 3 | Saat dilimi, mali/ticari takvim ve zaman serisinin örneklemede bozulmaması. |
| [OY-08](#oy-08) | Organizasyon, rol ve erişim | P | 5 | İşletme bağlamı, rol/kaynak görünümü. Ajans, çok şirket ve yetki devri pilot sonrası (D-006, D-020). |
| [OY-09](#oy-09) | Güvenli dışa aktarma ve denetim izi | P | 3 | İzinli filtrelenmiş çıktı, dışa aktarma kaydı ve denetlenebilir görünüm. |
| [OY-10](#oy-10) | Veri hakları, gizlilik ve özel bilgi koruması | P | 10 | Kaynak lisansı, türetilmiş veri açığa çıkması, tenant/IP saklama ve korunan açıklama. Pilotta ilke olarak geçerli. |
| [OY-11](#oy-11) | Erişilebilirlik ve ölçeklenebilir etkileşim | P | 12 | Klavye, ekran okuyucu, alternatif görünüm ve büyük veri altında kullanılabilirlik. Pilotta Foundation kuralları kadar. |
| [OY-12](#oy-12) | Operasyon, kurtarma ve tenant maliyeti | P | 6 | İşletim hazırlığı, kesinti sonrası kurtarma, iş yükü ve kaynak sınırları. |
| [OY-13](#oy-13) | Özel metrik, filtre ve analiz oluşturucu | Y | 7 | Kullanıcının izinli ifadelerle kendi metriğini, koşulunu ve analizini kurması. |
| [OY-14](#oy-14) | Şablon, kayıtlı görünüm ve taşınabilirlik | Y | 9 | Parametreli şablonlar, kayıtlı metrik/matris, şablon paylaşımı ve sürüm uyumluluğu. |
| [OY-15](#oy-15) | İzleme listesi ve tarama (screener) | Y | 7 | Takip listeleri, koşula göre tarama, sonuç kapsamı ve çoklu test yanlılığı. |
| [OY-16](#oy-16) | Uyarı, bildirim ve dikkat yönetimi | Y | 6 | Uyarı yaşam döngüsü, eşik/cooldown, tekilleştirme ve bildirim yükü. |
| [OY-17](#oy-17) | Zamanlanmış rapor ve tekrarlayan değerlendirme | Y | 5 | Rapor dağıtımı, zamanlanmış çalıştırma, değerlendirme takvimi ve sahipliği. |
| [OY-18](#oy-18) | Finansal genişleme: nakit, stok, hedef ve sapma | Y | 9 | Stok sermayesi, nakit akışı, hedef/bütçe takibi, sapma ve katkı ayrıştırması, edinme geri dönüşü. |
| [OY-19](#oy-19) | Pazarlama, ürün portföyü ve kıyas | Y | 7 | Dijital raf, kreatif kütüphane, lansman/portföy, dönüşüm sürtünmesi, ticari bilgi zaman çizelgesi ve gizliliği koruyan kıyas. |
| [OY-20](#oy-20) | Temel senaryo karşılaştırma ve what-if | Y | 7 | Varsayım kaydı, deterministik what-if, senaryo dalı ve farkı. |
| [OY-21](#oy-21) | İşbirliği: yorum, paylaşılan nesne ve devir | Y | 12 | Bağlamsal tartışma, eşzamansız çalışma, taslak, sürüm farkı, sahiplik ve devir. |
| [OY-22](#oy-22) | Kayıtlı çalıştırma, tekrarlanabilirlik ve araştırma hafızası | Y | 5 | Çalıştırmanın veri sürümü, parametre ve çıktısıyla saklanması ve yeniden üretilmesi. |
| [OY-23](#oy-23) | Simülasyon dünyaları ve gelişmiş senaryo yönetimi | U | 13 | Bağımsız veri stüdyosu, dünya bileşimi, birleştirme, gölge dünya ve dinamik eş-simülasyon. |
| [OY-24](#oy-24) | Optimizasyon, kısıt, hedef ve ters problem | U | 12 | Kısıtlı seçim, ödünleşme, hedefe göre ters tasarım ve uygun parametre alanı. |
| [OY-25](#oy-25) | Belirsizlik, olasılık ve duyarlılık | U | 7 | Dağılım, topluluk (ensemble), duyarlılık ve çürütme testleri. |
| [OY-26](#oy-26) | Geçmişi yeniden oynatma ve zamansal gezinme | U | 14 | Kayıt, zaman kapsülü, “o tarihte bilinen” ile düzeltilmiş görünüm, oynatma ve geri sarma. |
| [OY-27](#oy-27) | Canlı/dondurulmuş durum ve kanıt eskimesi | U | 9 | Canlı ve sabitlenmiş durum, geçersizleşme, kanıtın eskimesi ve geri çekilmesi. |
| [OY-28](#oy-28) | İnceleme, itiraz ve karar yetkisi | U | 18 | Bilimsel itiraz, karşı kanıt, ortak doğrulama, inceleme ve karar sahibinin yetkisi. |
| [OY-29](#oy-29) | Canlı ortak oturum ve kontrol devri | U | 20 | Sunucu/izleyici, kontrol isteme, devretme, komut bütünlüğü, kayıt ve oturum kurtarma. |
| [OY-30](#oy-30) | Karar kaydı, seçenekler ve sonuç takibi | U | 24 | Karar gerekçesi, eylemsizlik seçeneği, eşik, geri alınabilirlik, reel opsiyon ve gerçekleşen sonuç. |
| [OY-31](#oy-31) | Tahmin ve tahmin doğrulama | U | 9 | Olasılıklı tahmin, anlık tahmin, öncü gösterge, kalibrasyon ve ileriye dönük değerlendirme. |
| [OY-32](#oy-32) | Erken sinyal, dış olay ve maruziyet | U | 20 | Zayıf sinyal, sinyal kalitesi, işletmeye özgü maruziyet, karar penceresi ve fırsat/risk radarı. |
| [OY-33](#oy-33) | Dayanıklılık, stres ve rejim değişimi | U | 13 | Stres testi, kademeli arıza, eşik/kırılma noktası, rejim ve performatif etki. |
| [OY-34](#oy-34) | Model geçerliliği, uygunluk ve üretime alma | U | 17 | Model uygunluğu, doğrulama/izleme, şampiyon-rakip, hata incelemesi ve araştırmadan üretime kapı. |
| [OY-35](#oy-35) | İndikatör ve bileşik endeks | U | 5 | İndikatör anatomisi, yaşam döngüsü, bileşimi ve gecikme ilişkileri. |
| [OY-36](#oy-36) | Matris, ilişki ve etki yolu keşfi | U | 20 | Matris aileleri, boyut/eksen, çapraz matris, küme kesişimi, ilişki grafiği ve etki yayılımı. |
| [OY-37](#oy-37) | Bilimsel araştırma: soru, kaynak, iddia ve kanıt | U | 20 | Araştırma kimliği, kaynak keşfi/hakları, iddia, kanıt ilişkisi, hipotez dalı, protokol ve negatif bilgi. |
| [OY-38](#oy-38) | Deney, nedensellik ve bilgi değeri | U | 9 | Deney sağlığı, artımlı etki (uplift), nedensel kanıt, karşı-olgusal geçmiş ve bilginin değeri. |
| [OY-39](#oy-39) | Ar-Ge ve inovasyon atölyesi | U | 28 | Ürün/varlık genomu, başarı-başarısızlık anatomisi, konsept, prototip, fiziksel/ambalaj/duyusal araştırma ve hazırlık. |
| [OY-40](#oy-40) | Tüketici davranışı ve kültürel bağlam | U | 17 | Yatkınlık, tercih durumu, ödeme tercihi, indirim duyarlılığı, sanal pazar ve yerel bağlam aktarımı. |
| [OY-41](#oy-41) | E-ticaret dışı kurumsal ve sektörel genişleme | U | 12 | Süreç zekâsı, hizmet maliyeti, kapasite, tedarik, proje, enerji, B2B, sektör paketleri ve gömülü analitik (D-018). |
| [OY-42](#oy-42) | Çalışma alanları arası aktarım ve portallar | U | 13 | Bir atölyedeki nesnenin başka atölyeye güvenli ve bağlamı korunarak aktarımı. |
| [OY-43](#oy-43) | Araştırma yüzeyi bileşimi ve uyarlanabilir deneyim | U | 11 | Bilimsel nesne deneyimi, yüzey bileşimi, etkileşim grameri, kademeli derinlik ve bağlamsal arama. |
| [OY-44](#oy-44) | Bilimsel render ve büyük veri görselleştirme altyapısı | U | 21 | Render sözleşmesi, sahne, anlamsal yakınlaştırma, akış/geri basınç, GPU yedeği ve performans. |
| [OY-45](#oy-45) | Yetenek evrimi ve kurumsal öğrenme | U | 9 | Kontrollü yetenek bileşimi, stratejik hafıza, olaylardan öğrenme ve deneyimin evrimi. |

Aday önekleri ve belgeleri: [ASI](discovery/ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md) · [AIE](discovery/ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION.md) · [CBP](discovery/CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE.md) · [CA](discovery/CUSTOM-ANALYTICS-AND-SIMULATION.md) · [GAP](discovery/PRODUCT-CAPABILITY-GAP-ANALYSIS.md) · [HCA](discovery/HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md) · [LEX](discovery/LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md) · [MMX](discovery/METRIC-MATRIX-EXPERIENCE.md) · [PTE](discovery/PROFESSIONAL-TERMINAL-EXPERIENCE.md) · [RDL](discovery/INNOVATION-RD-LAB-EXPERIENCE.md) · [SCE](discovery/SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md) · [SIR](discovery/SCIENTIFIC-INTERACTION-AND-RENDERING.md) · [SRE](discovery/SCIENTIFIC-RESEARCH-EXPERIENCE.md) · [SU](discovery/SIMULATION-UNIVERSE-EXPERIENCE.md) · [TVX](discovery/TEMPORAL-INTELLIGENCE-AND-PROSPECTIVE-VALIDATION.md) · [UWE](discovery/UNIFIED-WORKSPACE-EXPERIENCE.md) · [ADX](discovery/ANTICIPATORY-DECISION-EXPERIENCE.md).

## Pilot (P)

<a id="oy-01"></a>
### OY-01 — Veri bağlantısı, kapsam ve veri sözleşmesi sağlığı

`GAP-011` Integration Health & Data Coverage · `HCA-02` Dataset & Data Contract Registry — genişletme · `TVX-11` Data Maturity Lens

<a id="oy-02"></a>
### OY-02 — Finansal doğruluk, mutabakat ve istisna akışı

`GAP-013` Financial Exception & Correction Workflow · `HCA-15` Data Quality & Reconciliation Inbox — zaten GAP · `HCA-07` Financial Control & Profit Bridge — genişletme · `GAP-017` Profit Leakage, Returns & Logistics Economics

<a id="oy-03"></a>
### OY-03 — Metrik kimliği, paydası ve toplama bütünlüğü

`MMX-01` Metric Identity & Anatomy · `MMX-02` Metric Instance & Context · `MMX-03` Population & Denominator Lens · `MMX-04` Aggregation Integrity · `MMX-05` Epistemic Metric State · `MMX-07` Metric Provenance · `PTE-07` Multi-resolution & Missingness · `PTE-08` Unit & Comparison Lens

<a id="oy-04"></a>
### OY-04 — Sayının izini sürme: kanıt ve kaynak kayıt gezgini

`GAP-012` Evidence Explorer · `PTE-17` Entity & Attribution Trace

<a id="oy-05"></a>
### OY-05 — Panel, bağlı görünümler ve bağlam sürekliliği

`LEX-02` Context Continuity · `LEX-06` Linked Analytical Views · `PTE-02` Context & Selection Continuity · `PTE-04` Coordinated Chart & Table Views · `SIR-05` Multi-view Context Weave

<a id="oy-06"></a>
### OY-06 — Görsel dil, birim ve veri durumunun gösterimi

`SIR-06` Visual Encoding & Units · `SIR-07` Epistemic Visual Language · `PTE-09` Scientific Visual Encodings · `MMX-29` Scientific Visual Grammar · `LEX-13` Epistemic Visual Language

<a id="oy-07"></a>
### OY-07 — Zaman, takvim ve zaman serisi doğruluğu

`PTE-06` Time & Calendar Semantics · `GAP-016` Commercial & Fiscal Calendar · `SIR-14` Time-series Fidelity

<a id="oy-08"></a>
### OY-08 — Organizasyon, rol ve erişim

`UWE-01` Organization Context · `UWE-15` Role & Resource Lens · `UWE-16` Access Request & Delegation · `UWE-05` Scoped Consolidation Experience · `GAP-022` Agency & Client Workspace

<a id="oy-09"></a>
### OY-09 — Güvenli dışa aktarma ve denetim izi

`CA-14` Safe Export · `UWE-31` Secure Export & Audit · `SIR-39` Portable & Auditable View

<a id="oy-10"></a>
### OY-10 — Veri hakları, gizlilik ve özel bilgi koruması

`HCA-21` Data Governance & Stewardship — genişletme · `HCA-26` Commercial Data Rights & License Registry — genişletme · `MMX-31` Rights, Disclosure & Query Safety · `TVX-31` Tenant, IP & Retention · `UWE-18` Derived Disclosure Governance · `LEX-24` Safe Explanation & Disclosure · `PTE-34` Rights & Protected Indicator Execution · `SIR-38` Protected Render Payload · `ADX-30` Role, Rights & Protected Explanation · `SRE-29` Private Scientific Research

<a id="oy-11"></a>
### OY-11 — Erişilebilirlik ve ölçeklenebilir etkileşim

`HCA-24` Analytics UX & Accessibility — genişletme · `LEX-20` Accessible Multimodal Views · `MMX-30` Accessible & Scalable Exploration · `PTE-32` Professional Interaction & Accessibility · `SIR-36` Accessible Scientific Equivalent · `SIR-37` Adaptive Device Experience · `SRE-31` Accessible & Scalable Inquiry · `SU-26` Accessible & Scalable World Exploration · `TVX-32` Accessible Temporal Experience · `UWE-34` Accessible Collaboration · `ADX-31` Accessible & Scalable Foresight · `RDL-30` Adaptive & Accessible Studio

<a id="oy-12"></a>
### OY-12 — Operasyon, kurtarma ve tenant maliyeti

`HCA-22` Operational Readiness & Tenant Cost — genişletme · `UWE-32` Recovery & Offline Boundary · `UWE-33` Resource & Workload Experience · `LEX-23` Research Recovery & Reversibility · `TVX-30` Safe Scheduling & Recovery · `SIR-29` Memory & Resource Governance

## Yakın genişleme (Y)

<a id="oy-13"></a>
### OY-13 — Özel metrik, filtre ve analiz oluşturucu

`CA-01` Metric Explorer · `CA-02` Filter & Condition Builder · `CA-03` Custom Metric Builder · `CA-04` Analysis Builder · `MMX-25` Custom Metric & Expression Workshop · `PTE-19` Predicate & Template Workshop · `HCA-20` Custom Analytical Semantic API — genişletme

<a id="oy-14"></a>
### OY-14 — Şablon, kayıtlı görünüm ve taşınabilirlik

`CA-05` Template Library · `CA-06` Parameterized Templates · `CA-15` Lifecycle & Portability · `MMX-26` Saved Metric, Matrix & Template · `HCA-19` Template Exchange & Workspace Portability — genişletme · `UWE-28` Safe Template & Research Exchange · `SU-28` Template, Watch & Lifecycle Transfer · `PTE-35` Portable Research State · `SRE-30` Safe Research Package & Portability

<a id="oy-15"></a>
### OY-15 — İzleme listesi ve tarama (screener)

`GAP-009` Commercial Watchlists · `PTE-18` Scientific Screener Universe · `PTE-20` Scan Result & Coverage Lens · `PTE-21` Discovery Bias & Multiplicity · `PTE-22` Watchlist & Saved Research · `CA-07` Template-to-Screener · `ADX-12` Custom Watch & Signal Composition

<a id="oy-16"></a>
### OY-16 — Uyarı, bildirim ve dikkat yönetimi

`CA-12` Alert & Recurring Evaluation · `AIE-12` Event & Alert Lifecycle · `ADX-10` Alert Lifecycle & Revision Diff · `ADX-11` Attention & Alert Load Governance · `PTE-23` Signal & Alert Portal · `UWE-25` Attention & Notification Governance

<a id="oy-17"></a>
### OY-17 — Zamanlanmış rapor ve tekrarlayan değerlendirme

`GAP-010` Scheduled Report & Insight Distribution · `TVX-05` Scheduled Research · `TVX-07` Recurring & Event Validation · `UWE-22` Evaluation Calendar · `UWE-23` Schedule Ownership

<a id="oy-18"></a>
### OY-18 — Finansal genişleme: nakit, stok, hedef ve sapma

`GAP-002` Inventory & Capital Intelligence · `GAP-003` Cash Flow & Working Capital · `GAP-004` Commercial Target & Budget Pacing · `GAP-015` Commercial Variance Analysis · `GAP-018` Customer Acquisition Payback · `HCA-06` Enterprise Planning & Performance — genişletme · `HCA-13` Customer & Account Economics — genişletme · `MMX-08` Contribution & Driver Exploration · `ASI-06` Cost & Price Inflation Intelligence

<a id="oy-19"></a>
### OY-19 — Pazarlama, ürün portföyü ve kıyas

`GAP-001` Digital Shelf & Product Visibility · `GAP-005` Creative Intelligence Library · `GAP-007` Product Launch & Portfolio Intelligence · `GAP-008` Conversion Friction & Session Analysis · `GAP-019` Corporate Benchmarking · `GAP-020` Commercial Knowledge Timeline · `HCA-30` Privacy-Safe Benchmark & Peer Cohort — zaten GAP

<a id="oy-20"></a>
### OY-20 — Temel senaryo karşılaştırma ve what-if

`CA-09` Scenario Comparison · `SU-04` Variable & Intervention Exploration · `SU-07` Scenario Branching & Diff · `SU-12` Deterministic What-if · `LEX-10` Branching & Comparison · `HCA-03` Scenario Branch & Assumption Registry — genişletme · `TVX-20` Scenario Assumption Audit

<a id="oy-21"></a>
### OY-21 — İşbirliği: yorum, paylaşılan nesne ve devir

`CA-13` Collaboration & Decision · `UWE-03` Team Research Surface · `UWE-06` Shared Research Object · `UWE-07` Contextual Discussion · `UWE-08` Scientific Handoff · `UWE-09` Workspace Awareness · `UWE-11` Asynchronous Collaboration · `UWE-12` Collaborative Draft · `UWE-14` Research Version & Diff · `UWE-30` Ownership & Lifecycle · `PTE-31` Annotation & Collaborative History · `LEX-19` Collaborative Research State

<a id="oy-22"></a>
### OY-22 — Kayıtlı çalıştırma, tekrarlanabilirlik ve araştırma hafızası

`CA-11` Saved Runs & Reproducibility · `SRE-22` Reproducibility & Replication · `SU-25` Reproducibility & Research Memory · `MMX-32` Analytical Evolution & Research Memory · `SRE-32` Living Research Memory

## Uzun vadeli araştırma (U)

<a id="oy-23"></a>
### OY-23 — Simülasyon dünyaları ve gelişmiş senaryo yönetimi

`HCA-01` Standalone Data & Scenario Studio — açıklaştırma · `HCA-04` Simulation & Solver Workbench — genişletme · `SU-01` World & Baseline Identity · `SU-02` Independent Data Workshop · `SU-03` World Composition · `SU-08` World Rebase & Merge · `SU-20` Dynamic System & Co-simulation Experience · `ASI-15` Concept & Scenario Lifecycle · `ADX-13` Future Constellation & Scenario Transfer · `AIE-14` Forward/Inverse Scenario Link · `SIR-15` Scenario Constellation · `TVX-08` Shadow World · `TVX-09` Multi-world Alignment

<a id="oy-24"></a>
### OY-24 — Optimizasyon, kısıt, hedef ve ters problem

`CA-10` Optimization · `SU-16` Inverse Problem Workshop · `SU-17` Constraint & Trade-off Space · `MMX-22` Goal & Constraint Binding · `LEX-11` Constraint & Goal Interaction · `ADX-14` Objective & Constraint Experience · `ADX-17` Trade-off & Preference Exploration · `TVX-14` Goal Attainment & Constraint · `ASI-10` Inverse Intelligence · `RDL-18` Goal & Inverse Design Link · `RDL-19` Cross-Disciplinary Trade-off · `SIR-16` Parameter & Feasible Space

<a id="oy-25"></a>
### OY-25 — Belirsizlik, olasılık ve duyarlılık

`SU-13` Parameter Space & Sensitivity · `SU-14` Probability & Ensemble Space · `MMX-10` Uncertainty & Distribution Lens · `ADX-06` Probability & Uncertainty Experience · `SRE-17` Refutation & Sensitivity · `SRE-20` Result & Uncertainty · `SIR-08` Uncertainty & Ensemble Rendering

<a id="oy-26"></a>
### OY-26 — Geçmişi yeniden oynatma ve zamansal gezinme

`TVX-01` Universal Research Recording · `TVX-02` Time Capsule & Seal · `TVX-03` Scientific Playback · `TVX-04` As-known / Revised Replay · `ADX-28` Research Replay & As-of Time · `LEX-05` Scientific Temporal Navigation · `LEX-17` Research Memory & Replay · `SRE-23` Research Time & Replay · `PTE-24` Point-in-time Replay · `MMX-06` Temporal & Revision Navigation · `SU-09` Temporal Research Navigation · `SIR-30` Scientific Playback & Seek · `SIR-35` Recording & Safe Replay · `UWE-21` Shared Temporal Memory

<a id="oy-27"></a>
### OY-27 — Canlı/dondurulmuş durum ve kanıt eskimesi

`LEX-09` Live / Frozen Research State · `PTE-30` Live, Frozen & Revision State · `MMX-28` Live State & Invalidation · `SIR-23` Incremental Render & Invalidation · `SU-10` Live Research & Steering · `RDL-27` Live Research & Evidence Aging · `SRE-24` Evidence Aging & Retraction · `TVX-21` Evidence Revision & Retraction · `UWE-29` Evidence & Capability Arrival

<a id="oy-28"></a>
### OY-28 — İnceleme, itiraz ve karar yetkisi

`UWE-13` Scientific Conflict Resolution · `UWE-17` External Collaboration Boundary · `UWE-19` Review & Dissent · `UWE-20` Decision Authority · `ADX-22` Scientific Challenge & Disagreement · `ADX-24` Collaborative Review & Authority · `SRE-10` Conflict & Disagreement · `SRE-28` Research Collaboration & Dissent · `SU-22` Scientific Challenge & Disagreement · `SU-27` Collaborative Scenario Governance · `RDL-20` Evidence & Scientific Challenge · `RDL-28` Research Collaboration & Rights · `PTE-28` Evidence & Challenge Portal · `MMX-27` Metric Challenge & Model Eligibility · `LEX-08` Evidence & Counter-Evidence Experience · `LEX-18` Human Decision & Review · `SIR-19` Evidence & Disagreement Surface · `TVX-29` Collaborative Validation

<a id="oy-29"></a>
### OY-29 — Canlı ortak oturum ve kontrol devri

`UWE-10` Guided Co-exploration · `UWE-37` Live Scientific Session · `UWE-38` Observer & Follow Mode · `UWE-39` Presenter & Moderator Scope · `UWE-40` Suggestion & Annotation Mode · `UWE-41` Control Request & Consent · `UWE-42` Scoped Control Grant · `UWE-43` Control Transfer & Revocation · `UWE-44` Shared Control Arbitration · `UWE-45` Run Control & Steering Boundary · `UWE-46` Control Command Integrity · `UWE-47` Session Recovery & Host Succession · `UWE-48` Session Recording & Consent · `UWE-49` Permission-aware Session Playback · `UWE-50` Cross-workspace Control Boundary · `UWE-51` Session Attention & Accessibility · `UWE-52` Session-to-Temporal Validation · `SIR-32` Session Awareness · `SIR-33` Shared Control Arbitration · `SIR-34` Scoped Control & Command Integrity

<a id="oy-30"></a>
### OY-30 — Karar kaydı, seçenekler ve sonuç takibi

`ADX-15` Option Composition & No-action · `ADX-16` Economic Decision Threshold · `ADX-20` Real Options & Reversibility · `ADX-21` Information Value & Decision Delay · `ADX-23` Decision Record & Rationale · `ADX-25` Intervention & Execution Boundary · `ADX-26` Outcome & Counterfactual Mirror · `AIE-10` Decision under Uncertainty · `AIE-15` Decision Outcome & Policy Learning · `GAP-014` Model Performance & Decision Impact Tracking · `HCA-18` Decision Portfolio & Benefit Realization — genişletme · `TVX-10` Outcome Contract · `TVX-15` Decision Value Observatory · `TVX-16` Intervention Fidelity · `SU-24` Decision & Outcome Comparison · `UWE-24` Outcome & Learning Collaboration · `PTE-29` Decision & Outcome Portal · `RDL-25` Decision & Staged Investment · `SCE-07` Real Options Intelligence · `SCE-13` Decision Dependency Intelligence · `SCE-15` Minimum Intervention Intelligence · `SCE-21` Decision Reversibility · `SCE-22` Strategic Conflict Resolution · `SCE-23` Resource Opportunity Cost

<a id="oy-31"></a>
### OY-31 — Tahmin ve tahmin doğrulama

`AIE-03` Leading Indicator Discovery · `AIE-04` Nowcasting & Regime Detection · `AIE-05` Probabilistic Forecasting · `AIE-07` Forecast Verification & Calibration · `ADX-05` Forecast Identity & Eligibility · `ADX-07` Forecast Skill & Calibration Lens · `TVX-06` Prospective Evaluation · `TVX-12` Forecast Accuracy Observatory · `TVX-13` Probabilistic Skill & Calibration

<a id="oy-32"></a>
### OY-32 — Erken sinyal, dış olay ve maruziyet

`AIE-01` Horizon Scanning & Weak Signals · `AIE-02` Signal Quality & Corroboration · `AIE-06` Exposure & Impact Propagation · `AIE-08` Action Window Intelligence · `AIE-09` Opportunity & Risk Radar · `AIE-11` Early Action Policy · `AIE-13` Dynamic Research & Value of Information · `AIE-16` Novel Pattern & Tail Risk Research · `ADX-01` Foresight Research Identity · `ADX-02` Horizon & Weak Signal Exploration · `ADX-03` Signal Anatomy & Provenance · `ADX-04` Exposure & Impact Atlas · `ADX-08` Decision Window & Temporal Feasibility · `ADX-09` Risk & Opportunity Co-exploration · `PTE-15` Event & Exposure Layer · `SIR-20` Geospatial & External Event Surface · `ASI-05` Dynamic Economic Exposure · `HCA-14` Risk Exposure & Resilience Workbench — genişletme · `SCE-09` Competitive Reaction Intelligence · `SCE-25` Emerging Technology Intelligence

<a id="oy-33"></a>
### OY-33 — Dayanıklılık, stres ve rejim değişimi

`SU-18` Stress & Resilience Workshop · `ADX-18` Resilience & Vulnerability Space · `ADX-19` Adaptive Strategy Pathways · `ADX-27` Feedback, Regime & Performative Shift · `SCE-05` Strategic Resilience · `SCE-06` Dynamic Strategy / Adaptive Pathways · `SCE-08` Performative Intelligence · `SCE-16` Cascade Failure Intelligence · `SCE-17` Redundancy Intelligence · `SCE-19` Nonlinear Tipping Point Detection · `SCE-24` Long-Term Consequence Intelligence · `TVX-24` Model Drift & Regime Research · `PTE-13` Divergence & Regime Exploration

<a id="oy-34"></a>
### OY-34 — Model geçerliliği, uygunluk ve üretime alma

`SCE-01` Scientific Self-Criticism · `SCE-20` Model Applicability Intelligence · `SU-06` Model Eligibility Experience · `SRE-16` Model Comparison & Applicability · `SRE-27` Review & Promotion Boundary · `PTE-10` Indicator Catalogue & Eligibility · `PTE-25` Strategy Validation Boundary · `HCA-16` Model Validation & Monitoring — zaten GAP · `HCA-23` Scientific Evidence & Research Integrity — zaten temel · `TVX-22` Scientific Error Investigation · `TVX-23` Coverage & Selection Bias · `TVX-25` Controlled Learning Candidate · `TVX-26` Champion–Challenger Validation · `TVX-27` Review, Promotion & Rollback · `ASI-16` Research-to-Production Readiness · `ASI-20` Scientific Stability & Conflict Governance · `CBP-14` Behavioral Scientific Governance

<a id="oy-35"></a>
### OY-35 — İndikatör ve bileşik endeks

`MMX-11` Indicator Lifecycle · `MMX-12` Composite Index Experience · `PTE-11` Indicator Anatomy & Lifecycle · `PTE-12` Indicator Composition · `PTE-14` Lag & Temporal Relationship

<a id="oy-36"></a>
### OY-36 — Matris, ilişki ve etki yolu keşfi

`MMX-09` Metric Relationship Atlas · `MMX-13` Matrix Family Discovery · `MMX-14` Dynamic Dimension & Axis · `MMX-15` Matrix Cell as Research Object · `MMX-16` Cross-Matrix Lens · `MMX-17` Multidimensional Projection · `MMX-18` Set Intersection & Overlap · `MMX-19` Relation Path & Impact Trace · `MMX-20` Cohort & Linked Selection · `PTE-16` Cross-matrix Research Lens · `SIR-09` Dynamic Matrix Surface · `SIR-10` Matrix Fold & Aggregation · `SIR-11` Relationship Graph Surface · `SIR-12` Graph Abstraction & Stable Layout · `SIR-17` Impact Propagation View · `TVX-18` Matrix Temporal Contract · `TVX-19` Cross-Matrix Deviation Trace · `HCA-17` Metric & Matrix Graph Governance — genişletme · `LEX-07` Impact Path Exploration · `SU-05` Impact Path Interaction

<a id="oy-37"></a>
### OY-37 — Bilimsel araştırma: soru, kaynak, iddia ve kanıt

`SRE-01` Inquiry Identity & Context · `SRE-03` Source Discovery & Search History · `SRE-04` Source Identity & Rights · `SRE-05` Claim Anatomy · `SRE-06` Evidence Relationship Space · `SRE-07` Hypothesis Branching · `SRE-08` Context & Transfer Boundary · `SRE-09` Evidence Appraisal · `SRE-11` Missing Knowledge & Abstention · `SRE-12` Protocol & Preregistration · `SRE-13` Dataset & Measurement Lens · `SRE-21` Negative Knowledge Experience · `SRE-26` Capability Composition Preview · `ASI-01` Scientific Source Discovery · `ASI-03` Multidisciplinary Model Coupling · `ASI-17` Real-World Feedback & Negative Knowledge · `RDL-26` Real Outcome & Negative Knowledge · `SCE-02` Unknown Unknowns / Novelty Discovery · `SCE-03` Scientific Discovery / Equation Discovery · `SRE-15` Formula Discovery Experience

<a id="oy-38"></a>
### OY-38 — Deney, nedensellik ve bilgi değeri

`GAP-006` Experiment Health & Validation · `CBP-06` Incremental Conversion & Uplift · `SRE-18` Experiment & Information Value · `SRE-19` Causal Evidence & Intervention · `RDL-21` Experiment & Information Value · `SU-15` Causal & Counterfactual Experience · `SU-21` Experiment & Information Gap · `SCE-10` Active Experiment Intelligence · `SCE-11` Counterfactual Business History

<a id="oy-39"></a>
### OY-39 — Ar-Ge ve inovasyon atölyesi

`RDL-01` Research Identity & Entry · `RDL-02` Product / Asset Genome · `RDL-03` Success & Failure Anatomy · `RDL-04` Opportunity Landscape · `RDL-05` Need-to-Requirement Trace · `RDL-06` Attribute Lock & Tolerance · `RDL-07` Targeted Recovery · `RDL-08` Concept Composition · `RDL-09` Evolution & Branch Graph · `RDL-10` Change Impact & Regression · `RDL-11` Visual & Color Research · `RDL-12` Acoustic & Sensory Research · `RDL-14` Material & Physical Feasibility · `RDL-15` Packaging & Logistics Research · `RDL-16` Dynamic Economics & Portfolio · `RDL-22` Prototype & Test Trace · `RDL-23` Risk & Failure Mode Research · `RDL-24` Readiness & Release Boundary · `ASI-02` Research-to-Metric · `ASI-07` Multi-Sensory & Perception Research · `ASI-08` Product/Asset Attribute Intelligence · `ASI-09` Success & Failure Decomposition · `ASI-11` Innovation & Concept Lab · `ASI-12` Targeted Recovery & Evolution · `ASI-13` Physical, Packaging & Logistics Intelligence · `MMX-23` Metric-to-R&D Transfer · `PTE-27` Entity-to-Innovation Portal · `TVX-17` R&D Milestone Mirror

<a id="oy-40"></a>
### OY-40 — Tüketici davranışı ve kültürel bağlam

`CBP-01` Cultural & Local Context Intelligence · `CBP-02` Consumer Propensity · `CBP-03` Dynamic Preference State · `CBP-04` Payment Choice & Accessibility · `CBP-05` Discount Response & Promotion Elasticity · `CBP-07` Multi-Offer & Basket Preference · `CBP-08` Cross-Cultural Measurement & Transfer · `CBP-09` Virtual Consumer & Choice Simulation · `CBP-10` Behavioral Early Warning · `CBP-11` Sensory & Psychological Evidence Coupling · `CBP-12` Adaptive Market Localization · `CBP-13` Behavioral Economics & Lifecycle Value · `ASI-14` Virtual Market Laboratory · `ASI-18` Global/Local Context Transfer · `SU-19` Virtual Market & Context Transfer · `RDL-13` Human Preference & Culture · `RDL-17` Virtual Market Link

<a id="oy-41"></a>
### OY-41 — E-ticaret dışı kurumsal ve sektörel genişleme

`HCA-05` Process Intelligence — araştırma · `HCA-08` Enterprise Cost-to-Serve & Contract Economics — araştırma · `HCA-09` Capacity, Asset & Reliability Intelligence — sektörel aday · `HCA-10` Procurement & Supplier Intelligence — genişletme · `HCA-11` Project & Service Economics — sektörel aday · `HCA-12` Resource & Energy Economics — sektörel aday · `HCA-25` Sector Pack Lifecycle — açıklaştırma · `HCA-27` B2B Pipeline & Revenue Intelligence — sektörel aday · `HCA-29` Organization Strategy Map — araştırma · `GAP-021` Embedded Analytics & Enterprise Data Exchange · `UWE-04` Enterprise Relationship Lens · `SCE-18` Commercial Ecosystem Mapping

<a id="oy-42"></a>
### OY-42 — Çalışma alanları arası aktarım ve portallar

`LEX-16` Cross-Workspace Transfer · `RDL-29` Cross-Workspace Transfer · `SRE-25` Cross-Workspace Research Portal · `SU-23` Cross-Workspace Transmutation · `TVX-28` Cross-workspace Transfer · `UWE-35` Cross-workspace Portal · `ADX-29` Cross-workspace Decision Portal · `PTE-26` Metric-to-World Portal · `MMX-21` Metric-to-World Transfer · `MMX-24` Signal & Decision Transfer · `CA-08` Template-to-Strategy Lab · `ASI-19` Safe Cross-Ecosystem Reuse · `SCE-14` Knowledge Transfer Intelligence

<a id="oy-43"></a>
### OY-43 — Araştırma yüzeyi bileşimi ve uyarlanabilir deneyim

`LEX-01` Scientific Object Experience · `LEX-03` Research Surface Composition · `LEX-04` Semantic Interaction Grammar · `LEX-14` Contextual Capability Discovery · `LEX-15` Progressive Scientific Depth · `PTE-01` Universal Entity Workspace · `PTE-03` Composable Research Surface · `SRE-02` Research Surface Composition · `UWE-02` Personal Research Surface · `UWE-26` Search & Contextual Discovery · `UWE-27` Workspace Composition

<a id="oy-44"></a>
### OY-44 — Bilimsel render ve büyük veri görselleştirme altyapısı

`SIR-01` Scientific Render Contract · `SIR-02` Semantic Scene Composition · `SIR-03` Scientific Object Picking · `SIR-04` Semantic Zoom & Projection · `SIR-13` Scientific Time & Cursor · `SIR-18` Product & Physical Surface · `SIR-21` Scientific Preview & Commit · `SIR-22` Run State & Steering · `SIR-24` Progressive Scientific Fidelity · `SIR-25` Viewport & Tile Coordination · `SIR-26` Bounded Streaming & Backpressure · `SIR-27` Ordered State & Reconnect · `SIR-28` GPU Capability & Fallback · `SIR-31` Reality Mirror Rendering · `SIR-40` Renderer Extensibility & Benchmark · `LEX-12` Scientific Run Interaction · `LEX-21` Adaptive Visual Fidelity · `PTE-05` Scientific Cursor & Crosshair · `PTE-33` Performance & Scientific Fidelity · `SRE-14` Scientific Run Interaction · `SU-11` Scientific Run & Resource Experience

<a id="oy-45"></a>
### OY-45 — Yetenek evrimi ve kurumsal öğrenme

`SCE-04` Opportunity–Capability Matching · `SCE-12` Strategic Memory · `SCE-26` Compositional Scientific Intelligence & Capability Evolution · `LEX-22` Experience Capability Evolution · `PTE-36` Adaptive Terminal Evolution · `UWE-36` Organizational Learning & Evolution · `HCA-28` Knowledge & Incident Learning — genişletme · `ASI-04` Adaptive Problem Orchestration · `ADX-32` Decision Memory & Capability Evolution

## Bilinen gerilimler (HX)

[Holistic Experience Audit](discovery/HOLISTIC-EXPERIENCE-AUDIT.md) içindeki gerilimler yetenek değil, çözülmesi gereken çatışmalardır. İlgili OY üzerinde çalışırken kontrol edilir.

| Gerilim | İlgili yer |
|---|---|
| `HX-01` SRC-169 formül ayrıntıları ile SRC-187–202 özel IP sınırı | [OY-10](#oy-10) |
| `HX-02` SRC-198 olası chatbot ile D-013 | [D-013](AI-AGENT-POLICY.md) |
| `HX-03` Canlı güncelleme ile sabit snapshot | [OY-27](#oy-27) |
| `HX-04` Çoklu kullanıcı merge ile bilimsel güvenilirlik | [OY-28](#oy-28) |
| `HX-05` Hesaplamayı yönlendirme ile dış dünyaya yazma | [OY-29](#oy-29) |
| `HX-06` Adaptif deneyim ile sabit çalışma düzeni | [OY-43](#oy-43) |
| `HX-07` Ödeme/abonelik hakkı ile bilimsel uygunluk | [OY-34](#oy-34) |
| `HX-08` Paylaşılan dış olay ile tenant maruziyeti | [OY-32](#oy-32) |
| `HX-09` Ürün başarı oranı ile fiziksel güvenlik | [OY-39](#oy-39) |
| `HX-10` Büyük veri görsel örnekleme ile gerçek toplama | [OY-44](#oy-44) |
| `HX-11` Geçmiş replay ile güncel bilgi | [OY-26](#oy-26) |
| `HX-12` İzleyici/controller ile yazma, onay ve paylaşım | [OY-29](#oy-29) |
| `HX-13` Bilimsel self-improvement ile kontrolsüz öğrenme | [OY-45](#oy-45) |
| `HX-14` Tarihsel marka adının yeni araştırmaya taşınması | [D-014](DECISION-REGISTER.md) |
| `HX-15` Deneyim yetenek sayısı ile kabul kapsamı | Genel — bu haritanın katman kuralı |
