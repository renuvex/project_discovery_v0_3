# SCIENTIFIC INTERACTION & RENDERING

> **Belge kartı** · Durum: keşif adayı ([sözlük](../INDEX.md#belge-durumu)) · Okuma katmanı: P 9, U 31 aday · Ortak yetenekler: [OY-05](../CAPABILITY-MAP.md#oy-05) [OY-06](../CAPABILITY-MAP.md#oy-06) [OY-07](../CAPABILITY-MAP.md#oy-07) [OY-09](../CAPABILITY-MAP.md#oy-09) [OY-10](../CAPABILITY-MAP.md#oy-10) [OY-11](../CAPABILITY-MAP.md#oy-11) [OY-12](../CAPABILITY-MAP.md#oy-12) [OY-23](../CAPABILITY-MAP.md#oy-23) [OY-24](../CAPABILITY-MAP.md#oy-24) [OY-25](../CAPABILITY-MAP.md#oy-25) [OY-26](../CAPABILITY-MAP.md#oy-26) [OY-27](../CAPABILITY-MAP.md#oy-27) [OY-28](../CAPABILITY-MAP.md#oy-28) [OY-29](../CAPABILITY-MAP.md#oy-29) [OY-32](../CAPABILITY-MAP.md#oy-32) [OY-36](../CAPABILITY-MAP.md#oy-36) [OY-44](../CAPABILITY-MAP.md#oy-44)
> Bilimsel görsel semantik, büyük veri etkileşimi ve render seçenekleri adayları (SIR).

> Sürüm v0.1 • 26 Kasım 2026 • Türkçe / UTF-8 • Keşif ve araştırma belgesi. Ürün ismi belirlenmemiştir.

**Ek planlama:** 3 Aralık 2026 — §8.1 coğrafi veri, harita/tablo ve eksik veri davranışları; §8.2 ortak tema, durum anlamı ve görsel katman kuralları eklendi. §8.3 Buynomics senaryo tasarım referansı eklendi. SIR-16/20, TVM-20/21 ve mevcut test kimlikleri korundu. Tema mekanizması kullanıcı kararıdır; kesin paletler ve uygulama kabulü açıktır.

## 1. Amaç ve karar sınırı

Platformun bilimsel zekâsını kullanıcıya aktarabilmek için ortak, genişletilebilir ve bilimsel anlamı koruyan etkileşim altyapısı araştırılır. Hedef grafik koleksiyonu veya sabit dashboard değildir. Simülasyon, Ar-Ge, metrik, matris, araştırma, öngörü, terminal, zamansal doğrulama ve kurumsal iş birliği aynı nesne ve bağlam semantiği ile kullanılabilmelidir. Canlı görünüm bilimsel durum değişikliklerini anlamlı şekilde sunar; sırf hareket veya efekt üretmez. Kullanıcı kontrolü, erişilebilirlik, matematiksel bütünlük ve veri hakları görsel hızdan önce gelir.

Bu belge tasarım veya üretim ADR'si değildir. Renderer, scene graph, tiles, GPU, worker, event stream gibi terimler mantıksal yetenek veya araştırma adayıdır; ayrı servis, framework, protokol veya zorunlu yerleşim değildir. Önceki 298 deneyim kaydı korunur; yeni SIR kayıtları ortak teknik deneyim katmanıdır, birçoğu önceki yeteneklerin gerçekleştirme sözleşmesidir. Sayılar bağımsız üretim özelliklerinin toplamı değildir. Platformda müşteriye açık AI sohbet asistanı veya ajan sohbeti öngörülmez. Özgün matematik LLM'den bağımsız ve sunucu tarafında korunur. Kullanıcının yetkili ve güvenli açık ifadeleri özel çekirdeğin açılması anlamına gelmez.

## 2. Mevcut kaynaklarla izlenebilirlik

| Yerel kaynak | İlgili kapsam |
|---|---|
| [08-kullanici-deneyimi.md](../sources/08-kullanici-deneyimi.md) | SRC-163–186: ilerleyen derinlik, bilgi açıklaması, erişilebilirlik ve bağlam |
| [09-fikri-mulkiyet-korumasi.md](../sources/09-fikri-mulkiyet-korumasi.md) | SRC-187–202: server-only özel matematik ve açıklama sınırı |
| [10-analitik-deneyim.md](../sources/10-analitik-deneyim.md) | SRC-203–222: bilimsel görsel dil, matris, performans |
| [11-ticari-analiz-terminali.md](../sources/11-ticari-analiz-terminali.md) | SRC-223–242: çoklu grafik, indikatör, zaman ve performans |
| [12-enterprise-guvenlik-ve-davranis.md](../sources/12-enterprise-guvenlik-ve-davranis.md) | SRC-243–268: izolasyon, roller ve iş birliği |
| [13-ekosistem-yonetisimi.md](../sources/13-ekosistem-yonetisimi.md) | SRC-269–293: ölçüm, zaman, epistemik ve model yönetişimi |
| [05-bilimsel-ticari-zeka.md](../sources/05-bilimsel-ticari-zeka.md) | SRC-094–095: matris envanteri ve ilişkileri |
| [HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md](HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md) | Kurumsal matris adayları ve kontrol döngüleri |
| [LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md](LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md) | LEX: nesne, bağlam, semantik etkileşim, görsel temsil |
| [SIMULATION-UNIVERSE-EXPERIENCE.md](SIMULATION-UNIVERSE-EXPERIENCE.md) | SU: dünya, steering, run ve çözüm uzayı |
| [INNOVATION-RD-LAB-EXPERIENCE.md](INNOVATION-RD-LAB-EXPERIENCE.md) | RDL: genom, duyusal/fiziksel araştırma ve konsept |
| [METRIC-MATRIX-EXPERIENCE.md](METRIC-MATRIX-EXPERIENCE.md) | MMX: hücre, boyut, ilişki ve metrik semantiği |
| [SCIENTIFIC-RESEARCH-EXPERIENCE.md](SCIENTIFIC-RESEARCH-EXPERIENCE.md) | SRE: kanıt, hipotez, araştırma ve model sınırı |
| [ANTICIPATORY-DECISION-EXPERIENCE.md](ANTICIPATORY-DECISION-EXPERIENCE.md) | ADX: olasılık, strateji ve karar penceresi |
| [PROFESSIONAL-TERMINAL-EXPERIENCE.md](PROFESSIONAL-TERMINAL-EXPERIENCE.md) | PTE: zaman serisi, screener, replay ve indikatör |
| [TEMPORAL-INTELLIGENCE-AND-PROSPECTIVE-VALIDATION.md](TEMPORAL-INTELLIGENCE-AND-PROSPECTIVE-VALIDATION.md) | TVX, TVM, TVG: kapsül, gerçeklik karşılaştırması ve matris envanteri |
| [UNIFIED-WORKSPACE-EXPERIENCE.md](UNIFIED-WORKSPACE-EXPERIENCE.md) | UWE v0.2: 52 yetenek, UWE-37–52 canlı oturum ve kontrol |
| [CUSTOM-ANALYTICS-AND-SIMULATION.md](CUSTOM-ANALYTICS-AND-SIMULATION.md) | Güvenli özel metrik ve şablonlar |
| [ENTERPRISE-ECOSYSTEM-INTEGRATION.md](ENTERPRISE-ECOSYSTEM-INTEGRATION.md) | Özel veri, sektör genişlemesi ve veri eşleme |

## 3. Bilimsel ve teknik kanıtların değerlendirilmesi

A: yayımlanmış araştırma (bu çalışma kapsamında erişilen yayın sayfası/özet ve dokümantasyon); B: standart, taslak standart veya resmî teknik dokümantasyon; C: projemize özgü hipotez, sözleşme veya test hedefi; D: bağımsız olarak doğrulanmış kendi üretim sistemi sonucu — henüz yok. Kaynaklar §19'da URL ve kapsamlarıyla verilir. Üretici performans iddiası, cihaz desteği ve kendi sistemimizin sonucu birbirine eşit değildir.

Munzner'ın katmanlı doğrulama yaklaşımı (R01) gereği iş problemi yanlışsa hızlı renderer başarılı sayılmaz. Heer ve Shneiderman'ın etkileşim taksonomisi (R02) veri ve görünüm üzerinde araştırma ile analiz geçmişine temel sağlar. Reactive Vega ve Vega-Lite (R03–04), veri akışı ve seçimin deklaratif temsilini araştırmak için örnektir; güvenli bilimsel durum sözleşmesini hazır sağlamaz. Ghoniem vd. (R05) matris ve ağların göreve göre değerlendirilmesine dayanak sağlar; her yoğun ağın bir tek doğru temsili olduğu sonucu çıkarılmaz.

W3C WebGPU (R06) bu tarih itibarıyla 16 Kasım 2026 Candidate Recommendation Draft'tır; donanım limitleri ve cihaz kaybı vardır. SVG 2 de referans alınan tarihte CR'dir (R07). Bunlar tarayıcı desteği veya bütün cihazlarda performans garantisi değildir. OffscreenCanvas ve transferable kaynaklar (R08–09) iş parçacığı ayrımı adaylarıdır; transferin kaynak sahipliğini değiştirmesi özellikle dikkate alınır. Arrow IPC (R10) taşıma/temsil standardıdır; erişim kontrolü veya otomatik bilimsel doğruluk sağlamaz. Deck.gl, Sigma.js, Cytoscape.js (R11–13) görsel katman ve graph deneyimi sunar; büyük ağların her görevde okunabilir olduğunu kanıtlamaz. Catalyst (R14) gerçek simülasyon içinde analiz yapılmasına örnektir; her ticari solver'ın canlı steering desteklediğini göstermez. MinMaxLTTB ve tsdownsample (R15–16) görsel temsil ölçeklenebilirliğine araştırma sağlar; finansal hesapların kaynağı örneklenmiş çizgi olamaz.

## 4. Ortak mantıksal mimari (C)

Bilimsel çekirdek → yetkili sonuç/provenance projeksiyonu → bağlam ve temsil çözümleme → görsel veri akışı → görev odaklı renderer → semantik kullanıcı etkileşimi → yetki ve bilimsel komut denetimi → yeni bilimsel durum. Bu döngü iki farklı yönü ayırır: kullanıcıya gelen veriler ile kullanıcıdan çıkan komutlar. UI bir komutun başarılı olacağını tahmin ederek geçici önizleme sunabilir; ancak bilimsel commit sunucu onayından önce gerçekleşmiş görünmez.

| Mantıksal katman | Sorumluluk | Sınır |
|---|---|---|
| Scientific result projection | Haklara göre veri, durum, metrik anlamı | Özel matematik ve gizli parametreler istemciye geçmez |
| Scientific context | Tenant, nesne, tane, zaman, versiyon, birim, kapsam | Filtreyi yanlış boyuta kopyalama yok |
| View specification | Görsel kodlama, seçim, filtre, düzen ve erişilebilir temsil | Bilimsel model tanımı değildir |
| Render data plane | Yetkili tile, örnek, özet, delta, geometri | Örnekleme yeni bilimsel sonuç üretmez |
| Interaction plane | Explore, compare, trace, branch, challenge, replay | Piksel hareketi gerçek dünya müdahalesi değildir |
| Command gateway | Nesne/alan/işlem yetkisi, sürüm, epoch, idempotency | İstemciye güvenilmez |
| Temporal/collab plane | Snapshot, olay, kayıt, kontrol kapsamı, recovery | Replay komut çalıştırmaz |
| Observability | Latency, frame time, iş durumu, veri doğruluğu, kaynak tüketimi | Telemetriye özel formül, ham kişisel veri taşınmaz |

Bilimsel hesaplama GPU'su ile görsel GPU aynı şey değildir. İstemcide pan/zoom, hit-test, çizim ve izinli görsel dönüşümler yapılabilir. Özgün model, özel formül, katsayı, model ağırlığı, hassas bağımlılık ve ticari sır sunucuda kalır; shader/WASM veya minification bunları gizlemez. Bilimsel solver gerçek iş durumunu yayınlar, renderer sonuçları temsil eder. Yalnız izinli basit kullanıcı tanımlı görsel hesaplar ayrıca sınıflandırılır; varsayılan otorite sunucudur.

## 5. Bilimsel nesne ve görsel sözleşme

Her görünüm en az nesne ID, tanım ve veri/snapshot sürümü, yetki kapsamı, tane ve boyut anahtarları, zaman semantiği, birim, para birimi/kur yöntemi, hesaplama/validasyon/epistemik durum, izinli kaynak referansı, kesinlik ve normalizasyon bilgisini bağlama göre taşımalıdır. Bu liste mantıksal sözleşmedir; fiziksel JSON şeması henüz seçilmez. Render payload gerekli en az bilgiyi alır. Görsel element ID ile gerçek nesne ID arasında güvenli eşleme bulunur. Küme, aggregate veya downsample seçimi tek bir ham kayıt gibi yorumlanmaz. Erişim yok, bilinmiyor, hesaplanmadı, henüz olgunlaşmadı, gerçek sıfır, filtre dışında ve veri yok durumları ayrı anlam taşır. Renk tek taşıyıcı değildir; tablo/metin/işaret ve klavye karşılığı bulunur.

## 6. Ortak deneyim yetenekleri (C)

P0: sözleşme düzeyinde zorunlu değerlendirme, MVP'de tüm yeteneğin üretime alınması demek değildir. Yeteneğin adı fiziksel modül değildir.

| ID | Yetenek | Sözleşme |
|---|---|---|
| SIR-01 | Scientific Render Contract | Kimlik, birim, tane, zaman, kaynak, hak, epistemik durum ve sürüm her görsel primitive için çözümlenir; temsil bilimsel değeri değiştirmez. |
| SIR-02 | Semantic Scene Composition | Bağımsız ve bağlı görünümler aynı nesne sözleşmesiyle oluşturulur; sahne grafiği bilimsel ilişki grafiğiyle karıştırılmaz. |
| SIR-03 | Scientific Object Picking | Piksel/koordinat seçimi yetkili nesne, hücre ve sürüm kimliğine çözülür; aggregate seçim alt nesne değildir. |
| SIR-04 | Semantic Zoom & Projection | Yakınlaşma bilgi düzeyini değiştirir; kapsam/örnekleme/filtre belirgin; yetkisiz ayrıntı gelmez. |
| SIR-05 | Multi-view Context Weave | Seçim, zaman, filtre, birim ve perspektif senkronizasyonu açık bağlantı kapsamına bağlıdır. |
| SIR-06 | Visual Encoding & Units | Ölçek, baz, payda, işaret ve birim anlamı korunur; log eksen uygunsuz değerleri gizlemez. |
| SIR-07 | Epistemic Visual Language | Observed, inferred, forecast, scenario, unknown, withheld ve stale renk dışında da ayrılır. |
| SIR-08 | Uncertainty & Ensemble Rendering | Aralık türü, kapsama, bağımlılık, ensemble kapsamı ve koşullu senaryo ayrımı taşınır. |
| SIR-09 | Dynamic Matrix Surface | Seyrek, büyük, değişken boyutlu matrisler tile/pivot/slice ile araştırılır; eksik, sıfır, bastırılmış ayrı. |
| SIR-10 | Matrix Fold & Aggregation | Birleştirme ölçüm türüne göre sunucu semantiğiyle yapılır; oranlar pay/payda üzerinden. |
| SIR-11 | Relationship Graph Surface | Yön, tür, ağırlık anlamı, kanıt, gecikme ve güven farklı görsel kanallarla taşınır. |
| SIR-12 | Graph Abstraction & Stable Layout | Kümeler/LOD ve seçili yollar görünür; yerleşim değişimi veri değişimi gibi gösterilmez. |
| SIR-13 | Scientific Time & Cursor | Event, knowledge, publication, valid, run, target ve evaluation zamanları ayrı; kesin eşleşme politikası. |
| SIR-14 | Time-series Fidelity | Downsampling temsil içindir; min/max, boşluklar, seçilen olay ve hesaplama kaynağı korunur. |
| SIR-15 | Scenario Constellation | Baseline, branch, rebase, merge ve koşullu gerçeklik türleri farklı; karşılaştırma aynı kapsamda. |
| SIR-16 | Parameter & Feasible Space | Kısıt, hedef yönü, uygulanamaz ve henüz hesaplanmamış bölge ayrı; Pareto yalnız uygun kümeden. |
| SIR-17 | Impact Propagation View | Bilimsel hesaplama sonucunun bağımlılık ve güncelleme yayılımı; görsel hareket nedensel kanıt değil. |
| SIR-18 | Product & Physical Surface | 2B/3B ve duyusal ölçümler kaynak, birim, kalibrasyon ve sürümle gösterilir; konsept simülasyon değildir. |
| SIR-19 | Evidence & Disagreement Surface | Kanıt ve karşı kanıt, bağımlılık ve geri çekme durumu haklara göre keşfedilir. |
| SIR-20 | Geospatial & External Event Surface | Coğrafi tane, kaynak, dönem, alan ve olay maruziyeti; harita kesin olmayan konumları kesinleştirmez. |
| SIR-21 | Scientific Preview & Commit | Görsel hareket, taslak değişikliği ve gerçek hesaplama komutu ayrılır. |
| SIR-22 | Run State & Steering | Durum, ilerleme, checkpoint ve geçerli kontrol ayrı; bilinmeyen ilerleme için uydurma yüzde yok. |
| SIR-23 | Incremental Render & Invalidation | Yalnız etkilenen görünümler yeniden çizilir; bağımlılık eksikse güvenli geniş invalidation. |
| SIR-24 | Progressive Scientific Fidelity | İlk anlamlı özet ile kesin veri ayrı; görsel kalite düşebilir, bilimsel anlam düşemez. |
| SIR-25 | Viewport & Tile Coordination | Sayfalama, görünür alan, tile ve cache sürüme/izin kapsamına bağlı; boş tile sıfır değildir. |
| SIR-26 | Bounded Streaming & Backpressure | Görsel telemetri birleştirilebilir; bilimsel commit, iptal, yetki ve onay olayları kaybedilemez. |
| SIR-27 | Ordered State & Reconnect | Snapshot + sıralı delta, boşluk tespiti, idempotent retry; eski durum yeniden bağlanınca yetki vermez. |
| SIR-28 | GPU Capability & Fallback | Cihaz sınırına göre render yolu seçimi; kayıp cihazda temiz recovery; veri ve kimlik korunur. |
| SIR-29 | Memory & Resource Governance | CPU/GPU, worker, ağ ve tile bütçeleri; sahne kapanınca kaynak temizleme; tenant kota ayrı. |
| SIR-30 | Scientific Playback & Seek | Kayıtlı semantik olay ve checkpoint ile ileri/geri arama; gerçek operasyon tetiklemez. |
| SIR-31 | Reality Mirror Rendering | Dondurulmuş tahmin, revizyon ve olgunlaşmış actual aynı ufukta; eksik sonuç boş. |
| SIR-32 | Session Awareness | Presence, follow, moderator ve kontrol kapsamı görünür; geçici imleç veri hakkı vermez. |
| SIR-33 | Shared Control Arbitration | Ayrık alanlar paralel, çakışan bilimsel değer ayrı branch/explicit conflict; sunucu doğrulaması. |
| SIR-34 | Scoped Control & Command Integrity | Yetki epoch, nesne/alan, sürüm, süre, command ID ve işlem türü kontrol edilir. |
| SIR-35 | Recording & Safe Replay | Semantik olay geçmişi medya kaydından ayrı; replay güncel yetkilerle filtrelenir. |
| SIR-36 | Accessible Scientific Equivalent | Klavye, dokunmatik, ekran okuyucu ve tablo/özet alternatifleri aynı bilimsel anlamı sağlar. |
| SIR-37 | Adaptive Device Experience | Düşük cihazda daha sade temsil, açık yetenek sınırı; kullanıcı düzeni korunur. |
| SIR-38 | Protected Render Payload | İstemciye yalnız yetkili sonuç, izinli geometriler ve görsel metadata; özel formül/weights yok. |
| SIR-39 | Portable & Auditable View | İzinli görünüm tarifi, veri/model/sürüm referansı, grafik ayarları ve kaynak; hassas veri ayıklama. |
| SIR-40 | Renderer Extensibility & Benchmark | Renderer adaptörü semantik sözleşmeye tabi; açık kaynak/özel uygulama aynı fixture ile karşılaştırılır. |

## 7. Özgün bilimsel etkileşim araştırmaları (C)

| Mekanik | Araştırma hedefi ve sınır |
|---|---|
| Scientific Object Surface | Farklı görseller aynı nesneye açılır; kullanıcı grafikten hücreye, hücreden kanıta geçer. |
| Context Weave | Bağlı ve bağımsız görünümler; her bağlantı kapsamını kullanıcı anlayabilir. |
| Matrix Fold | Boyutları katla/aç, payda ve tane semantiğini koru; tüm kombinasyonlar geçerli değildir. |
| Semantic Depth | Yakınlaştıkça ayrıntı değil anlam değişir; liste/arama eşdeğeri olabilir. |
| Impact Pulse | Yalnız gerçek hesaplama veya araştırma olaylarını görünür yap; sahte nedensellik yok. |
| Scientific Focus | Yüksek yoğunlukta seçili ilişki ve kanıt yolunu vurgula; diğerlerini filtrelediğini açıkla. |
| World Morph | İki senaryoyu görsel karşılaştır; interpolasyon hesaplanmış yeni dünya değildir. |
| Fidelity Lens | Özet, örnek, kesin değer, çözünürlük ve filtre ayrımını keşfet. |
| Scientific Cursor | Zaman ve veri kesitleri arasında bilimsel eşleme. |
| Evidence Thread | Bir işaretten güvenli kaynak/iddia/deney geçmişine git. |
| Constraint Frontier | Uygun, uygunsuz ve hesaplanmamış çözüm alanlarını ayır. |
| Reality Overlay | Orijinal, gerçekleşen, revize edilmiş ve koşullu senaryoyu karşılaştır. |
| Session Control Lens | Kim hangi nesneyi/işlemi kontrol ediyor, süre ve yetki sınırı nedir? |
| Branch Overlay | Çakışan uzman varsayımlarını paralel tut, seçili farkları araştır. |
| Temporal Scrub | Geçmiş bilimsel durumları olay/checkpoint ile incele; işlem yürütme yok. |
| Knowledge Arrival | Yeni kanıtın ilgili araştırma ve görünümleri nasıl etkilediğini göster. |

Bu mekanikler hazır akademik standart veya doğrulanmış ürün üstünlüğü değildir. Animasyon, 3B, canvas ve renk seçimi zorunlu değil; hareket sadece veri, zaman, seçim veya durum anlamını taşıdığı ölçüde yararlı. Düğüm yoğunluğu ve fiziksel ürün görünümü bilimsel ilişki veya mühendislik validasyonu olarak yorumlanmamalıdır.

## 8. Temsil ailesi ve bilimsel görsel doğruluk

| Araştırma görevi | Temsil adayları | Kritik doğruluk koşulu |
|---|---|---|
| Kesin maliyet, mutabakat, oran | Tablo, waterfall, sayı, fark | Decimal kaynak; toplam, payda ve kur sürümü |
| Zaman, momentum, revizyon | Seri, küçük çoklu, event overlay | Boşluk, birim, baz, vintage ve pencere sınırı |
| Yüksek boyutlu matris | Pivot, heatmap, slice, paralel koordinatlar | Tane, ölçüm türü, eksik değer, filtre, projeksiyon |
| Bağımlılık ve ilişki | Graph, adjacency matrix, yol listesi | Yön, ilişki tipi, gecikme, kanıt, erişim |
| Olasılık ve risk | Histogram, quantile, fan, dotplot, senaryo tablosu | Aralık türü, örnek, kalibrasyon, bağımlılık |
| Optimizasyon | Parametre uzayı, Pareto, sınır ve trade-off | Uygun küme, hedef yönleri, kısıt ve sonuç sürümü |
| Ar-Ge ve duyusal araştırma | Geometri, görüntü, spektrum, ölçüm tablosu | Ölçüm koşulu, renk profili, birim, model/konsept ayrımı |
| Coğrafi/global | Harita, choropleth, bölgesel küçük çoklu | Coğrafi tane, nüfus/payda, sınır ve tarih |
| Kanıt ve deney | İddia ağı, forest plot, protokol, sonuç tablosu | Bağımsızlık, yöntem, kapsam, kaynak hakkı |
| Karar ve strateji | Alternatif yol, zaman penceresi, kayıp matrisi | Olasılık yoksa beklenen değer uydurma; karar ayrı |

Ölçekler lineer/log/symlog veya normalizasyon olarak açıkça belirtilir. Sıfır veya negatif log girdisi görünmeden çıkarılmaz. Görsel ekranda kısaltılmış tutar kesin değer değildir; tooltip, tablo ve dışa aktarım aynı yetkili kaynak ve birimden gelir. Çifte y ekseni ve farklı bazlar yanıltıcı karşılaştırma oluşturabilir, göreve göre tek ölçek veya ayrı küçük çoklu araştırılır. Renk ölçeği yönlü/sıralı/kategorik ve merkezi referansa göre seçilir; farklı matrislerde aynı renk aynı birimi ima etmez. İlişki ağı kenar kalınlığı yalnız tanımlı ölçümü kodlar. Bir görsel kümenin alanı veya uzaklığı, model bu anlamı taşımıyorsa ekonomik etki büyüklüğü değildir. Hareketin hızı güven veya nedensel etkinin ölçüsü olarak kullanılmaz.

### 8.1. Coğrafi veri, harita ve tablo ilişkisi

3 Aralık 2026 ek planlaması. SIR-20 ve TVM-25 kapsamındaki harita/bölge karşılaştırması, [sağlayıcıdan bağımsız coğrafi eşleme sözleşmesini](../INTEGRATION-STANDARD.md#coğrafi-alan-eşleme-sözleşmesi) kullanır. Sayfa, tasarım, harita sınır veri seti ve kütüphane seçimi açıktır.

- **Dinamik coğrafi kapsam.** Ülke ve şehirler yetkili kaynak kayıtlarının doğrulanmış alanlarından eşlenir. Raporun coğrafi boyutu teslimat, fatura veya ayrıca tanımlanan müşteri adresi anlamını taşır ve görünür olur. Desteklenen ülke/bölge seçenekleri kaynak kapsamına göre genişleyebilir. Kullanıcının dili, cihaz konumu veya uygulamanın bulunduğu ülke siparişin coğrafyası olarak kullanılmaz.
- **Ortak sorgu.** Harita, tablo ve ilgili toplamlar aynı işletme, kanal, dönem, adres türü, metrik ve veri sürümünü kullanır. Şehir seçiminin filtreleme, vurgulama veya detaya geçiş etkisi ilgili ekran sözleşmesinde belirlenir. Etkin seçim ve temizleme yolu gösterilir. Filtreye dönüşen seçim [ortak sayfalama davranışına](../platform/foundation/LISTS-AND-FILE-WORKFLOWS.md#87-ürünler-ve-siparişlerde-sayfalama) uyar. [Bağlı seçim ve metrik bağlamı](METRIC-MATRIX-EXPERIENCE.md#91-analitik-etkileşim-ve-sonuç-inceleme-yaklaşımları)
- **Sınır ve eşleme.** API'nin ülke/şehir alanları, çizilecek coğrafi sınırlarla doğrulanmış kimlikler üzerinden eşleştirilir. Harita geometrisi ayrı, sürümü ve kullanım hakkı doğrulanacak bir veri kaynağıdır. Geometriyle eşleşmeyen geçerli bir şehir tabloda gösterilebilir, haritada gösterilememe nedeni belirtilir. Aynı adlı şehirler ülke ve gerekiyorsa idari bölgeyle ayrılır. İl, şehir, eyalet ve ilçe düzeyleri sağlayıcı anlamına göre eşlenir.
- **Eksik veri.** Ülke biliniyor ve şehir eksikse kayıt ülke düzeyinde değerlendirilebilir. Şehir çözümlenemeyen, adresi bulunmayan, izin nedeniyle okunamayan veya adresin uygulanamadığı kayıtlar uygun durumla ayrı gösterilir. Bunlar sıfır sipariş olarak renklendirilmez. Doğrulanmış sıfır ile veri yokluğu ayrılır. Kapsam içindeki eşlenmiş ve eşlenmemiş sipariş sayıları toplamla karşılaştırılabilir olmalıdır. Yalnız sipariş konumunun bilinmesi, eksik maliyetli şehir kârını hesaplanabilir yapmaz.
- **Ölçü ve ölçek.** Haritanın sipariş sayısı, ciro, katkı veya oranlardan hangisini gösterdiği ve renk aralıkları açıklanır. Oranlar kendi pay/payda kuralıyla hesaplanır. Dönem karşılaştırmasında değişen renk ölçeği belirtilir. Erişilebilir tablo, metinsel durum ve tema uyumu aynı veri anlamını korur.
- **Veri minimizasyonu.** Toplulaştırılmış harita görünümü ülke/bölge kimliği ve gerekli ölçüleri kullanır. Tam müşteri adresi veya kesin bireysel konum, harita çiziminin varsayılan girdisi yapılmaz. Kaynak, eksik veri açıklaması ve kapsam bilgisi etkin bağlantıya göre oluşturulur.

**Gelecekteki kabul örneği.** Aynı adlı iki şehir farklı ülkelerde ayrıştırılır. Ülkesi bilinen fakat şehri boş sipariş, adresi olmayan dijital sipariş ve geçerli şehrin geometriyle eşleşmediği kayıt ayrı denenir. Teslimat/fatura şehirleri farklı siparişte seçili adres türü korunur. Müşteri profil adresi değişince geçmiş sipariş coğrafyası kendiliğinden değişmez. Aynı filtreli veri kesitinde tablo, harita ve eşlenmemiş kayıt sayıları karşılaştırılır. Yalnız bir kanala yetkili kullanıcı başka kanalın konum ve sayımlarını göremez.

**İnceleme dayanağı.** Cironet demo şehir görünümünde harita, şehir tablosu, dönem seçimi ve şehir bilgisi eksik kayıt uyarısı 3 Aralık 2026'da gözlendi. Bu bir arayüz referansıdır. Kaynak API kapsamı ve sağlayıcı doğruluğu ayrıca kanıtlanmalıdır. [Cironet paneli](https://cironet.com.tr/dashboard) · [İkas adres alanları ve açık doğrulama](../integrations/commerce-platforms/IKAS.md#71-açık-doğrulamalar-ve-istenecek-kayıtlar)

Bu ekin ilişkileri ve beklenen kanıtı [UX-009 etki kaydında](../platform/foundation/FEATURE-IMPACT-RECORDS.md#137-uiux-mekanizmalarının-etki-kayıtları) izlenir. Kabul örnekleri henüz çalıştırılmamıştır.

### 8.2. Grafik ve haritalarda tema sözleşmesi

**Kullanıcı kararı — 3 Aralık 2026.** [Foundation §8.4.1](../platform/foundation/APPLICATION-SHELL-AND-DESIGN.md#841-çoklu-tema-ve-renk-paleti-mekanizması) ortak tema kaynağıdır. Her sunulan palet ailesinin açık/koyu karşılığı bulunur; mod değişiminde aile korunur. Palet sayısı, kesin renk kodları, tasarım ve kütüphane seçimi açıktır. Aşağıdaki katman kuralları grafik, matris, ilişki ağı, dünya/küre, ülke/şehir haritası ve sonradan eklenecek görselleştirmeler için değerlendirilir.

- **Tema bağlantısı.** Zemin, eksen, ızgara, sınır, etiket, açıklama, tooltip, odak ve seçim rolleri ortak tema tanımından beslenir. DOM/SVG/Canvas/GPU veya üçüncü taraf renderer bu rolleri kendi desteklediği ayarlara eşler; yalnız sayfa zemininin değişmesi yeterli değildir. Yeni renderer/modülün hangi katmanları uyarladığı ve hangi katmanları koruduğu bileşen sözleşmesine yazılır. Seçilen sağlayıcının tema yeteneği uygulamada doğrulanır; desteklenmeyen katman için okunabilir alternatif veya görünür kapsam sınırı gerekir.
- **Veri renkleri.** Kategorik seri kimliği görünüm ve tema değişiminde korunur; tonlar ayarlanabilse de farklı seriler ayırt edilebilir kalır. Sıralı ölçek büyüklüğü, ayrışan ölçek tanımlı merkezi referansın iki yönünü kodlar. Buton vurgu rengi bütün serilere veya harita bölgelerine otomatik uygulanmaz. Bir ölçeğin iki modda aynı renklerle çalışması da mümkündür; her rengin değişmesi zorunlu değildir. Okunabilirlik ve açıklama ölçeğinin doğruluğu her modda sınanır.
- **Anlam ve hesap ayrımı.** Tema geçişi veriyi, birimi, metriği, eşikleri, sayısal ölçek alanını, filtreyi veya veri sürümünü değiştirmez. Sıralı paletin açıklık yönü moda göre uyarlanırsa büyük/küçük değer anlamı ve görünür açıklama ölçeği tutarlı kalır. Dönem karşılaştırmasında ortak ölçek kuralı korunur. Eksik, eşlenmemiş veya yetkisiz coğrafya doğrulanmış sıfıra dönüştürülmez; gerçek/tahmin ayrımı sürer. Seçim ve açık inceleme bağlamı tema geçişinde kaybolmaz.
- **Durum ile ölçüm ayrımı.** Hata, uyarı, başarı ve bilgi rolleri Foundation’daki anlamını korur; arka plan, ton, metin, ikon ve kenarlık uyarlanabilir. Finansal pozitif/negatif değer veya artış/azalış kendiliğinden başarı/hata sayılmaz: gider artışı ile gelir artışının yönü aynı olsa da iş anlamı farklı olabilir. Metrik ve eşik sözleşmesi hangi durumun kodlandığını belirler. Renk tek başına anlam taşımaz; etiket, ikon, desen/çizgi türü veya erişilebilir tablo gibi göreve uygun karşılık sağlanır.
- **Coğrafi ve özgün görsel katmanlar.** Harita zemini, ülke/şehir sınırları, yer adları ve seçim katmanları desteklendiği ölçüde uyarlanır. Veri katmanı kendi metrik ölçeğini kullanır. Ürün fotoğrafı, marka logosu, bayrak, gerçek uydu görüntüsü ve bilimsel ölçümde anlam taşıyan özgün renkler tema amacıyla yeniden renklendirilmez. Üzerlerine gelen metin/işaretler okunabilir bir yüzey veya kontrast çözümü kullanır; kaynak görselin renk anlamı korunur.

**Geliştirmede kabul örnekleri — henüz çalıştırılmadı.** Her sunulan ailede açık/koyu ve sistemi izleyen geçiş; temsilî kategorik grafik, sıralı harita/ısı haritası, ayrışan ölçek ve hata/uyarı/başarı/bilgi mesajıyla sınanır. Aynı veri kesitinde değerler, seri kimlikleri, eşikler, ölçek alanı, filtre ve seçim değişmemelidir. Açıklama ölçeği her temada veriye karşılık gelmeli; ülke bilinen/şehir eksik, sıfır ve eşlenmemiş konum ayrılmalıdır. Korunan görsellerin renkleri değişmemeli; etiket/tooltip/odak ve portal katmanları okunabilir kalmalıdır. Renk dışı anlam, metin ve grafik kontrastı, kişisel yazı boyutu ve klavye kullanımı birlikte kontrol edilir. Bu örnekler SIR-T01/06/07/20/36’yı tamamlar; yeni bağımsız SIR yetenek sayısı oluşturmaz. İzlenebilirlik: [UX-011; UX-006/009/010 ilişkileri](../platform/foundation/FEATURE-IMPACT-RECORDS.md#137-uiux-mekanizmalarının-etki-kayıtları).

**Resmî dayanaklar — 3 Aralık 2026’da kontrol edildi.** [Radix renk sistemi](https://www.radix-ui.com/themes/docs/theme/color) açık/koyu ölçekler ve ayrı vurgu/gri rollerini; [Carbon görselleştirme paletleri](https://www.carbondesignsystem.com/building-blocks/data-visualization/color-palettes) kategorik, sıralı, ayrışan ve durum paletlerini örnekler. Carbon’daki ayrışan paletler açık/koyu için ayrılmamıştır; bundan bütün grafik renklerinin mutlaka değişmesi gerektiği sonucu çıkarılmaz. [W3C renk dışı anlam](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) renk bilgisinin ek göstergelerle anlaşılmasını açıklar. Bunlar proje uygulamasının test kanıtı veya bir kütüphane seçimi değildir.

### 8.3. Buynomics senaryo etkileşimleri — tasarım referansı

**3 Aralık 2026 — kullanıcı tarafından beğenilen araştırma referansı.** Paylaşılan beş görsel ve [Buynomics sitesi](https://www.buynomics.com/), ileri kampanya/portföy/senaryo çalışmalarının tasarım araştırmasında tutulur. Bunlar pazarlama gösterimleridir; gerçek panelin etkileşimi, animasyon süresi, erişilebilirliği, responsive davranışı veya kullandığı bileşen kütüphanesi doğrulanmadı. Palet, ölçüler, yerleşim, grafik ve model için kesin seçim değildir.

- **Karşılaştırılabilir düzenler:** Ortak kapsam seçicileri ve aynı alan sırasındaki ürün kartları, değişkenleri yan yana okumaya örnektir. Değiştirilen senaryo girdileri gerçek kaynak alanlarından ayrılmalıdır; yalnız izinli/değiştirilebilir alanlar düzenlenir.
- **Bağlı temsiller:** Metrik sekmesi, kampanya çubukları, zaman çizelgesi, ürün kartı ve aday dağılımı farklı görevleri temsil eder. Bir göreve ait kapsam ve sonuç sürümü grafik/tablo/detayda korunur; tek grafik bütün çalışma modlarına zorlanmaz. Görseldeki yığılmış çubuk örneği oranların veya örtüşen etkilerin toplanabileceği anlamına gelmez.
- **İstenince ayrıntı:** Hover kartı, açılır satır ve hafif hiyerarşi başlangıçta gösterilen bilgi miktarını azaltan referanslardır. Kritik değer ve açıklamalar yalnız hover’da kalmaz; klavye, dokunma ve erişilebilir tablo/detay karşılığı tasarlanır. Animasyon hesaplamanın doğruluğu veya tamamlandığı izlenimini üretmez; azaltılmış hareket tercihi korunur.
- **İki hedefli senaryo alanı:** Son iki görselde noktalar referansa göre ciro ve kâr değişimidir; birleştirilen noktalar zaman içindeki yol sayılmaz. Sınıflar renk yanında etiket/işaret ile anlaşılır. Referans, birim, hedef yönü ve seçilen aday açık olur; sistem bildirim durumu ile ekonomik aday sınıfı aynı anlamda kullanılmaz. Pareto ancak hesaplanmış uygulanabilir adaylarla gösterilir; Buynomics’in sınıf eşikleri/algoritması görselden türetilmez.

Mekanizma ve resmî dayanaklar [CA §6.2’de](CUSTOM-ANALYTICS-AND-SIMULATION.md#62-buynomics-referansı-kampanya-ürün-portföyü-ve-çok-hedefli-senaryolar), ilişkiler [Foundation etki eşlemesinde](../platform/foundation/FEATURE-IMPACT-RECORDS.md#138-kampanya-portföy-ve-senaryo-araştırmasının-etki-eşlemesi) tutulur. SIR-16 ve TVM-20/21 ile mevcut tema/erişilebilirlik sözleşmelerini tamamlar; yeni bağımsız SIR yeteneği değildir. Geliştirmede aynı adayın grafik/tablo/detay/çıktıda eşitliği, kısmi iş, sıfır referans, klavye/dokunma ve tema geçişi sınanacaktır; bu testler henüz yapılmadı.

<a id="o9-planlama-gorsel-referanslari"></a>
### 8.4. o9 planlama ekranları — tasarım referansı

**3 Aralık 2026 — kullanıcı tarafından beğenilen görsel araştırma.** [o9 çözüm vitrinindeki](https://o9solutions.com/#:~:text=End-to-End%20Planning%20Solutions) sol menü tanıtım içeriğini, sağ panel ise ilgili ürün ekranı örneğini gösterir. Aşağıdaki gözlemler kullanıcının paylaştığı yedi ekran görüntüsüne dayanır. Etkileşim, animasyon ve cihaz davranışı prototipte değerlendirilir.

| Ekran | Görseldeki düzen | Projedeki araştırma karşılığı |
|---|---|---|
| [Entegre iş planlama](https://o9solutions.com/solutions/integrated-business-planning) | Önceki dönem, hedef ve güncel görünüm için metrik kartları ve şelale grafiği. | Plan sapmasını ve bileşenlerini aynı dönem ve metrik bağlamında okumak. [Plan ve senaryo karşılaştırması](CUSTOM-ANALYTICS-AND-SIMULATION.md#66-o9-referansı-etki-ağı-plan-sapması-ve-senaryo-karşılaştırması) |
| [Talep planlama](https://o9solutions.com/solutions/demand-forecasting-docs) | Aynı tahmin akışının doğruluk, yanlılık ve adım katkısı sekmeleri. | Basit referans, model ve ekip düzeltmesinin etkisini aynı değerlendirme kesitinde okumak. [FVA ölçümü](TEMPORAL-INTELLIGENCE-AND-PROSPECTIVE-VALIDATION.md#fva-tahmin-adimlarinin-katkisi) |
| [Tedarik zinciri planlama](https://o9solutions.com/solutions/supply-chain-planning) | Talebi karşılama ve görev özetleri, ürün ve konum kırılımında stok istisnaları. | Özetten ilgili stok kaydına, oradan sorumluya ve inceleme durumuna ulaşmak. [İstisna akışı](ANTICIPATORY-DECISION-EXPERIENCE.md#o9-istisna-inceleme-ve-aksiyon) |
| [Gelir büyüme yönetimi](https://o9solutions.com/solutions/revenue-growth-management) | Adet, satış ve kâr hedeflerine kalan fark ile seçilebilir girişim satırları. | Seçilen aksiyonları senaryoda birleştirip hedefe kalan farkı ve ciro ile kâr etkisini görmek. [Hedef açığı](CUSTOM-ANALYTICS-AND-SIMULATION.md#o9-hedef-acigina-gore-aksiyon-secimi) |
| [Ürün ve stok planlama](https://o9solutions.com/solutions/merchandise-planning/merchandise-financial-planning) | Marj, stok ve satılma oranıyla haftalık plan ve gerçekleşen çizgileri. | Kanal, kategori ve dönem kapsamında stok yatırımı ile satış performansı ilişkisini incelemek. [Stok ve işletme sermayesi](PRODUCT-CAPABILITY-GAP-ANALYSIS.md#gap-002--inventory--working-capital-intelligence) |
| [Tedarikçi ilişkileri](https://o9solutions.com/solutions/supplier-and-risk-management/supplier-collaboration) | Satın alma siparişi durumları ve ilgili kayda bağlanan öncelikli uyarılar. | Satın alma kaydı, sevk ve teslimat gözlemleri için kurumsal keşif. [Kurumsal veri bağlamı](ENTERPRISE-ECOSYSTEM-INTEGRATION.md) |
| [Sürdürülebilirlik](https://o9solutions.com/solutions/supplier-esg-and-sustainability) | Harcama ve toplam emisyon eksenleri, ürün adedini gösteren balon büyüklüğü. | Tedarikçi verisi, emisyon kapsamı ve ölçüm kaynağı için kurumsal keşif. [Sektörel aday HCA-12](HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md) |

Tasarım denemesinde özet gösterge, farkı açıklayan grafik ve izinli ayrıntı kaydı arasında aynı kapsam ve veri sürümü korunur. Örneğin stok uyarısını açınca ürün ve konum bağlamı taşınır. Kritik durum ve metrik anlamı, renk ve hover dışında metin veya erişilebilir tabloyla da okunabilir. Gösterge biçimi, yerleşim, palet, kütüphane ve model seçimi açık. [o9 rakip kaydı](COMPETITIVE-INTELLIGENCE.md#ref-002)

## 9. Bütün mevcut matris envanterinin render kapsamı

TVX §10–13'teki TVM-01–68 adları doğrudan kullanılır. Her satır için aşağıdaki temsil ve risk önerisi C'dir; bütün matrislerin formülleri, ilişkileri veya örnek verisi mevcut değildir. Görsel seçim kullanıcının görevine göre değişebilir. Envanter 64 ana + 4 ek matristir, fiziksel depolama tablosu veya renderer sayısı değildir. Creative Intelligence tekrarlı kaynak kaydı tek kimlikte kalır.

| Matris / TVM | Temsil adayı | Korunacak bilimsel anlam |
|---|---|---|
| TVM-01 — Product Intelligence Matrix | ürün/sürüm profili, katkı ve seri | SKU, bundle, stok yokluğu |
| TVM-02 — Product Variant Matrix | varyant karşılaştırması, özellik matrisi | varyant–ana ürün toplamı ve ikame |
| TVM-03 — Sales Intelligence Matrix | satış serisi, waterfall | sipariş ile nihai net satış |
| TVM-04 — Profitability Matrix | katkı waterfall, duyarlılık | maliyet kapsamı, marj paydası |
| TVM-05 — Cost Intelligence Matrix | maliyet ağacı, zaman | birim, gerçek/tahmini maliyet, vintage |
| TVM-06 — Financial Intelligence Matrix | mutabakat tablosu, cash bridge | nakit/tahakkuk ve kur |
| TVM-07 — Tax Intelligence Matrix | vergi kalemleri tablosu | yetki alanı, tarih, oran |
| TVM-08 — Payment Intelligence Matrix | tahsilat akışı, durum matrisi | authorization/capture/settlement |
| TVM-09 — Marketing Intelligence Matrix | kanal/cohort matrisi | atfedilen ve artımlı sonuç |
| TVM-10 — Advertising Intelligence Matrix | harcama ve sonuç serisi | attribution/causal, para birimi |
| TVM-11 — Creative Intelligence Matrix | kreatif karşılaştırması, görsel profil | sürüm, gösterim ve hak |
| TVM-12 — Traffic Intelligence Matrix | trafik zaman serisi | oturum tanımı, bot, kaynak |
| TVM-13 — Attribution Matrix | attribution ağacı, model karşılaştırma | dedup ve attribution ≠ causal |
| TVM-14 — Conversion Intelligence Matrix | funnel, cohort | payda ve olgunlaşma |
| TVM-15 — Website Experience Matrix | friction ve adım matrisi | izinli olay, kişisel kayıt sızıntısı yok |
| TVM-16 — Customer Intelligence Matrix | cohort ve yaşam döngüsü | anonimlik, hak ve müşteri kimliği |
| TVM-17 — Behavioral Intelligence Matrix | tercih dağılımı, davranış matrisi | gözlem ve nedensellik ayrı |
| TVM-18 — Customer Lifetime Value Matrix | CLV kohort, survival | ufuk, sansür, iskonto |
| TVM-19 — Pricing Intelligence Matrix | fiyat-talep uzayı | elastikiyet ve koşullu varsayım |
| TVM-20 — Discount Intelligence Matrix | indirim ve katkı uzayı | promosyon fonlama, uplift |
| TVM-21 — Campaign Intelligence Matrix | kampanya zaman çizgisi | çakışma, kontrol grubu |
| TVM-22 — Brand Intelligence Matrix | marka profili, benchmark | ölçüm kapsamı, hak |
| TVM-23 — Marketplace Intelligence Matrix | pazaryeri karşılaştırma | platform ücret ve veri kapsama |
| TVM-24 — Channel Intelligence Matrix | kanal pivot | kanal tanımı ve çifte sayım |
| TVM-25 — Geographic Intelligence Matrix | harita ve bölge karşılaştırma | coğrafi tane, payda |
| TVM-26 — Global Market Intelligence Matrix | pazar haritası ve karşılaştırma | yerel para, ürün–pazar uygunluğu |
| TVM-27 — Competitive Intelligence Matrix | rakip ürün/teklif karşılaştırma | hak ve eşdeğerlik |
| TVM-28 — External Factor Matrix | dış olay ağı | olay ve bilgi zamanı |
| TVM-29 — Internal Factor Matrix | iç süreç ilişki ağı | kaynak ve müdahale ayrımı |
| TVM-30 — Inventory Intelligence Matrix | stok serisi, yaşlandırma | snapshot ve stok akışı |
| TVM-31 — Supply Chain Intelligence Matrix | tedarikçi ağı ve maruziyet | çoktan çoğa, teslim ufku |
| TVM-32 — Logistics Intelligence Matrix | rota ve lojistik maliyet | rota kaynağı, hacim ve hasar |
| TVM-33 — Seasonality Matrix | mevsimsel küçük çoklu | takvim, dönem, stok yokluğu |
| TVM-34 — Economic Intelligence Matrix | ekonomik seriler | nominal/reel ve vintage |
| TVM-35 — Risk Intelligence Matrix | kayıp dağılımı, stress matrisi | olasılık ve şiddet ayrı |
| TVM-36 — Experimentation Matrix | deney, etki aralığı | randomizasyon, MDE, olgunluk |
| TVM-37 — Forecasting Matrix | forecast ensemble ve actual | ufuk ve kalibrasyon |
| TVM-38 — Opportunity Matrix | fırsat çözüm uzayı | uygulanabilirlik ve kanıt |
| TVM-39 — Decision Intelligence Matrix | karar yolları, trade-off | onay ve gerçekleşen etki |
| TVM-40 — Macroeconomic Intelligence Matrix | makro seriler, rejim | vintage, reel/nominal |
| TVM-41 — Political Economy Matrix | olay ve ekonomik maruziyet | siyasi kişisel profil yok |
| TVM-42 — Geopolitical Risk Matrix | bölgesel risk haritası | kanıt ve konum belirsizliği |
| TVM-43 — Monetary Policy Matrix | faiz/vade serisi | yayın tarihi ve aktarım gecikmesi |
| TVM-44 — Consumer Spending Matrix | tüketim bileşimi | fiyat/miktar ve örnek kapsamı |
| TVM-45 — Capital Flow Matrix | sermaye akış matrisi | stok/akış ve net/brüt |
| TVM-46 — Investment Allocation Matrix | portföy dağılımı | payda, yatırım sınıfı |
| TVM-47 — Purchasing Power Matrix | reel satın alma gücü serisi | deflatör ve baz |
| TVM-48 — Household Budget Matrix | hane bütçe bileşimi | toplulaştırma ve temsil |
| TVM-49 — Economic Sentiment Matrix | duygu serisi, dağılım | anket örneklem ve yöntem |
| TVM-50 — Credit Conditions Matrix | kredi koşulları matrisi | vade, faiz, erişilebilirlik |
| TVM-51 — Wealth Effect Matrix | servet ve tüketim ilişkisi | nedensellik sınırlaması |
| TVM-52 — Economic Regime Matrix | rejim zaman katmanı | sınıflama belirsizliği |
| TVM-53 — Economic Exposure Matrix | exposure graph ve matris | ortak dış olay, özel etki |
| TVM-54 — Consumer Neuroscience Matrix | izinli deney ölçümü, dağılım | biyolojik sinyal gerçek ölçüm, etik |
| TVM-55 — Cognitive Intelligence Matrix | bilişsel görev profili | ölçüm aracı ve örnek |
| TVM-56 — Attention Matrix | dikkat haritası, süre | göz izleme ile tıklama ayrı |
| TVM-57 — Perception Matrix | algı karşılaştırması | uyaran ve deney koşulu |
| TVM-58 — Decision Behavior Matrix | karar davranışı cohort | gözlem/tercih/causal ayrımı |
| TVM-59 — Sensory Intelligence Matrix | duyusal spektrum ve profil | ölçüm birimi, cihaz, koşul |
| TVM-60 — Brand Memory Matrix | marka hafıza deney grafiği | test protokolü ve örnek |
| TVM-61 — Cognitive Friction Matrix | friction adımları | davranış proxy ≠ biliş ölçümü |
| TVM-62 — Behavioral Economics Matrix | tercih/elastikiyet yüzeyi | model kapsamı, belirsizlik |
| TVM-63 — Consumer Preference Matrix | tercih dağılımı | kültür ve segment ölçüm eşdeğerliği |
| TVM-64 — Cultural Behavior Matrix | bölgesel toplu tercih matrisi | stereotip ve hassas çıkarım yok |
| TVM-65 — Payment Behavior Matrix | checkout ödeme akışı | sunulan/seçilen/başarılı yöntem |
| TVM-66 — Loyalty Intelligence Matrix | puan ve ödül yaşam döngüsü | çifte sayım, yükümlülük |
| TVM-67 — Subscription Behavior Matrix | abonelik cohort ve survival | churn, renewal, tahsilat |
| TVM-68 — Global Event Intelligence Matrix | global olay ve impact graph | olay tekil, özel etki, gecikme |


Kurumsal genişletmeler: process/event log → süreç yolu ve bekleme; asset reliability → arıza/sağkalım zaman çizgisi; capacity/resource → yük ve takvim; quality/yield → kontrol grafiği ve parti dağılımı; procurement/supplier → risk/maliyet ağı; project/contract → milestone ve yükümlülük; energy/material → miktar/birim ve akış; working capital → nakit döngüsü; plan variance → waterfall; scenario exposure → stres uzayı; decision outcome → reality mirror; data quality/evidence → kapsam ve kaynak kökeni. HCA/TVX'teki 12 adayın her biri aynı sözleşmeye tabidir; sektörel model uygunluğu ve ölçüm türü ayrı kalır. SRC-072 ürün–pazar ilişkisi, TVX §12'deki 15 global olay ve 16 çapraz ilişki, graph edge veya join'in matematiksel geçerliliği ayrı test edilerek gösterilebilir. Bütün ilişkiler aynı anda render edilmez; seçili problem ve kullanıcı hakkı bağlamında alt ağ üretilir. TVX §13'teki 8 yönetişim matrisi ve 12 geri besleme döngüsü kullanıcıya kendi yetki/kapsamı içinde açıklanabilir; güvenlik ayrıntısı veya başka tenant varlığı görünür olmaz. Yeni matrisler şema, birim, tane, ilişki tipi, güvenli açıklama ve test fixture olmadan görsel kataloğa otomatik eklenmez.

## 10. Büyük veri, canlılık ve bilimsel doğruluk

Büyük veri için viewport, sparse tile, server aggregation, paginated detail, multi-resolution, sampling, columnar transport ve worker adayları karşılaştırılır. Matematiksel değer sunucuda tam hassasiyet ile hesaplanır. Görsel örnekleme noktaları gerçek satır toplamı gibi kullanılamaz. Özet aynı snapshot ve aynı filtre kapsamına ait olmalıdır. Her tile için veri/model/metric definition sürümü, zaman, izin kapsamı, tane ve çözünürlük ilişkilendirilmeli; cache anahtarlarında ayrım sağlanmalıdır. Yetki geri alındığında görüntü, memory, disk cache, export, önizleme ve stream abonelikleri geçerli politikaya göre temizlenir. Yetkili kullanıcı tarafından daha önce görülmüş veri geri alınamaz; bunu vaat etmek yerine erişimi ve sonraki yayılımı sınırlandır.

Graph araştırmasında bütün kenarları göstermek yerine görev-temelli alt ağ, adjacency matrix ve yol listesi karşılaştırılır. Kümeleme ve edge bundling toplulaştırmanın doğasını etiketlemeli; nedensellik, yön ve ağırlık kaybolmamalı. Layout sabitleme ve mental map continuity araştırılır, kullanıcı koordinatlarının bilimsel ölçüm olmadığı belirtilir. Matrix tile'da boş, yükleniyor, izin dışı ve gerçek sıfır ayrıdır. Sanallaştırma ekran okuyucu için ayrı navigasyon, sayfalama ve anlamlı özetle test edilir; AG Grid dokümanı bu ödünleşmeyi doğrudan belirtir (R17–18).

Akışlar sınıflandırılır: geçici presence/cursor/görsel progress kayıplı coalescing için adaydır; bilimsel sonuç, komut, revocation, karar ve provenance olayları kalıcı güvenli akışa tabidir. Sıralı sequence, checkpoint, snapshot+delta ve gap resync adayları gerçek testlerle değerlendirilir. Stream protokolü tek başına idempotency veya yetki sağlamaz. WebTransport (R25), WebSocket veya SSE/HTTP karşılaştırması daha sonra seçilir. Bilimsel işin ilerleme oranı bilinmiyorsa sahte oran yoktur. Ekran hızı, sorgu gecikmesi, solver süresi ve ağ gecikmesi ayrı ölçülür.

## 11. Zamansal ve canlı simülasyon deneyimi

Timeline nesnesi olay zamanı, veri edinim/yayın, geçerlilik, tahmin üretim, hedef, yürütüm, karar ve sonuç olgunlaşma zamanını birbirinden ayırır. Live ile freeze/replay/fork ayrı durumdur. Seek işlemi izinli checkpoint + olay üzerinden yeniden oluşturulabilir. Video kaydı semantik araştırma kaydına veya bilimsel replikasyona eşdeğer değildir. Tarihsel replay'de gelecekteki veri ve model revizyonu sızmaz. Görsel oynatma interpolasyonu sadece geçiş; ara bilimsel değer yoksa çizgi kesin sonuç gibi sunulmaz. Oynatma geçmiş komutları yeniden yürütmez; yeni araştırma ancak açık fork ve yetki ile başlar. Reality Mirror orijinal tahmin, gerçekleşen olgun veri, yeni revizyon ve koşullu simülasyonu ayrı tutar. Planlı değerlendirme, geçmiş oturumu oynatma veya gelecekte run başlatma farklı işlemlerdir.

Canlı hesaplamada hızlı önizleme, kesin commit, solver run, ara sonuç, onaylı sonuç ve invalidation ayrı sürüm ve durumlardır. Slider sürükleme görsel önizleme olabilir; pahalı hesaplamalar debounce/explicit commit gibi yöntemlerle denetlenir. Ara sonuçlar eski final ile birleştirilmez. Steering sadece bilimsel modelin desteklediği parametre, güvenli checkpoint ve Run Operator yetkisi ile mümkündür. Başarıyla çizilen bir frame bilimsel işin tamamlandığı anlamına gelmez. İptal komutu ve gerçekten iptal edilen iş ayrılır; yeniden bağlantıda tekrar run başlatılmaz. TVX ile kayıtlı değerlendirme sözleşmesi ve güvenli öğrenme korunur; renderer tek başına model güncellemez.

## 12. Ortak kontrol ve güvenli etkileşim

UWE v0.2'deki 14 oturum profili ve 9 çalışma modu korunur. Viewer, presenter, controller, co-controller, run operator, reviewer ve approver farklı yetkilerdir. Presence görüntüsü, kontrol grant'i değildir; takipçi bağımsız görünüme çıkabilir. Ortak kontrol bağlamı açıkça nesne, alan/parametre, eylem, süre, oturum, tenant, yetki epoch ve beklenen sürüm ile sınırlandırılır. Aynı bilimsel parametrede çakışan düzenlemeler otomatik ortalamaya veya last-write-wins'e bırakılmaz; ayrı branch veya yetkili inceleme gerekir. Ayrık alanlarda dahi model kısıtları kesişebilir; commit bütün kısıtları yeniden değerlendirir. Yalnız kişisel pan/zoom gibi bilimsel durumu değiştirmeyen görünüm tercihleri daha gevşek senkronizasyon adayı olabilir.

| Olay | Görünür deneyim | Sunucu sınırı |
|---|---|---|
| Kontrol talebi | Talep, kapsam, süre, kabul/ret | Grant olmadan işlem yok |
| Ortak kontrol | Kim hangi nesne/parametreyi kontrol ediyor | Yetki, epoch, sürüm ve bilimsel kısıt |
| Yetki iptali | Kontrol kapanır, yerel taslak ayrılır | Geç gelen eski epoch komutu reddedilir |
| Bağlantı kopması | Stale/pending, yeniden bağlanma | Yeniden kimlik/izin, idempotency |
| Oturum devri | Yetkili yeni host görünür | Host rolü veri/karar yetkisini yükseltmez |
| Oynatma | Zaman çizgisi, izinli kayıtlar | Eylemler yan etkisiz, güncel haklar |
| Atölye geçişi | Bağlam ve izinli nesne aktarımı | Yetki yeniden çözülür |

İstemci piksel koordinatını paylaşmak yerine gerektiğinde semantik nesne ve görünüm konumu iletmek bir araştırma adayıdır; farklı ekran boyutları ve erişilebilirlik için daha tutarlı olabilir. Gizli nesnenin ID, label, bounding box, tooltip veya imleç konumu dahi sızmamalı. Yetkisiz istemci değiştirilmiş komut gönderdiğinde backend reddeder. Erişim denetimi R23–24 ile uyumluluk araştırmasına tabi; hiçbir uyumluluk iddiası yok. Kayıt için semantik olay ve isteğe bağlı medya ayrı, retention ve katılımcı bilgilendirmesi gerekir. Dış uzman ve çapraz şirket paylaşımı için aynı haklar korunur.

## 13. Render teknolojisi araştırması ve build/adopt sınırı

| Aday | Belgelenmiş olan | Karşılaştırmalı PoC sorusu |
|---|---|---|
| HTML/DOM, SVG (R07) | Vektör/semantik işaretleme ve metin | Orta ölçekli görünüm, erişilebilirlik ve export yeterli mi? |
| Canvas 2D / OffscreenCanvas (R08–09) | Bitmap çizim, worker transfer | Büyük grafik ve etkileşimde ana thread yükü, metin/hit test? |
| WebGPU (R06,R26) | GPU aygıt, limit, render/compute | Gerçek cihaz matrisi, device loss ve fallback maliyeti? |
| WebGL / Sigma (R12) | Ağ grafik render | Etiket, edge, picking, layout ve erişilebilirlik ihtiyaçları? |
| Cytoscape.js (R13) | Graph data ve layout/interaction | Orta/büyük ağda semantic selection ve graph abstraction? |
| deck.gl (R11) | Katmanlı çizim, binary attributes, picking | Coğrafi ve çok boyutlu primitive'ler, bellek ve update maliyeti? |
| Vega / Vega-Lite (R03–04) | Reaktif ve deklaratif grafik etkileşimi | Özgün nesne, görünüm bağlantısı, safe expression ve provenance? |
| Lightweight Charts (R19–20) | Finans grafiği, açık kaynak Apache 2.0 beyanı | Bizim zaman/vintage/olay/indikatör semantiği; atıf şartları? |
| AG Grid (R17–18) | Sanallaştırılmış grid ve erişilebilirlik belgeleri | Açık/ücretli özellik ayrımı, null ve güvenli tile, a11y? |
| Arrow IPC (R10) | Kolon temsili ve taşıma | JSON ile boyut, parse, kopya, Decimal/null semantiği? |
| MinMaxLTTB/tsdownsample (R15–16) | Görsel nokta seçimi | Uç değer, boşluk, olay ve seçim sadakati? |
| Catalyst (R14) | In situ analiz | Gerçek solver bağlamında checkpoint/partial sonuç deneyimi? |

Karar: önce semantik sözleşme ve oracle, sonra teknolojiyi test et. Mevcut renderer primitive'leri yeterli ise adaptörle kullan; değilse özgün çizim katmanı, render graph veya GPU shader yalnız kanıtlanan boşluk için geliştirilir. Özgün alan mantığı (context, relationship type, epistemic states, replay, scientific commands, safe projection) bize özeldir. Genel font shaping, erişilebilir grid, geometri, GPU buffer yönetimi gibi alanlarda sıfırdan geliştirme maliyet ve riskinin gerekçesi olmalıdır. Ticari ürünün tüm uygulama özellikleri açık kaynak kütüphanesine mal edilmez; lisans, attribution, NOTICE, bağımlılık ve export hakları sürüm bazında hukuk/güvenlik kapısından geçmelidir. GitHub deposu varlığı bakım ve güvenlik garantisi değildir. Hiçbir aday kurulum veya entegrasyon olarak denenmedi.

## 14. Performans, cihaz ve görsel kalite araştırması

Üç karşılaştırma varyantı: A) geleneksel DOM/SVG/Canvas ve mevcut kütüphaneler, B) hazır GPU tabanlı katmanlar + özgün semantik adaptör, C) hedeflenmiş özel renderer + aynı semantik servis. Bu varyantlar zorunlu son mimari değildir. Aynı yetkili veri, görev, cihaz, pixel ratio, ağ ve sürümle ölçülür. Veri ölçekleri aday stres fixture'larıdır, gerçek müşteri kapasitesi iddiası değildir: 10k/100k/1M zaman noktası; 1k/10k/100k graph node ve farklı yoğunluk; 100x100, 1k x 1k seyrek matris; 10/100/1000 scenario; 1/5/20 ortak kullanıcı; 1/4/12 görünüm. Gerçek kullanım dağılımı edinilince test aralığı ayarlanır. Cihazlar düşük/orta/yüksek bellek ve GPU, masaüstü/mobil/dokunmatik, farklı tarayıcı ve erişilebilirlik profilleri; özel donanım adı veya sürüm dayatılmaz.

| Ölçüm | Yöntem ve değerlendirme |
|---|---|
| Interaction latency | Girişten anlamlı görsel tepkiye p50/p95/p99; gerçek hesap süresi ayrı |
| Frame time / jank | Dağılım ve dropped frames; 60 Hz için 16,67 ms teorik kare bütçesi, SLA değil |
| Time to useful view | İlk anlamlı izinli özet, tam çözünürlük zamanı ayrı |
| State convergence | Bilimsel komut sonrası tüm bağlı görünümler aynı yetkili sürüm |
| Network | Aktarılan byte, tekrar ve resync; cold/warm cache ayrı |
| CPU/GPU/Memory | Heap, buffer, worker, peak, teardown ve cihaz kaybı |
| Correctness | Oracle karşılaştırması, null, birim, ID, zaman ve ilişki yönü |
| Visual fidelity | Uç değer, boşluk, kanıt, eksen ve görünür hata oranı |
| Accessibility | Klavye, screen reader, reduced motion, renk dışı anlam, zoom |
| Human performance | Görev doğruluğu, hata, süre, bağlam devamlılığı ve bilişsel yük |
| Safety | Yetkisiz payload, yanlış komut, replay yan etkisi ve izolasyon ihlali |

Aday bütçeler gerçek cihaz ve kullanıcı araştırmasıyla belirlenir; doğruluk/güvenlik kritik testlerinde sıfır bilinen ihlal kabul kapısıdır. GPU fallback görünüm yoğunluğunu azaltabilir fakat finansal değer, bilimsel ilişki, temel durum ve eylem sınırlarını değiştirmez. Raster veya vektör export'ta hak, ölçek, tarih, sürüm ve erişilebilir tablo ayrı sağlanabilir. Görsel animasyon azaltılmış hareket ayarında devre dışı kalabilir. Battery/termal yük ve arka planda görünmeyen sahnelerin çizimi ölçülür; tab kapandığında worker, stream ve buffer temizlenir.

## 15. Sentetik doğruluk oracle'ları

1. Matris oranı: 100/1000 ve 180/9000 toplamı 280/10000 = %2,8. Düz ortalama %6 yanlıştır. Toplam ciro/kar oranı için de benzer payda semantiği gerekir. Bu örnek önceki MMX'teki kabul vakasını tekrar kullanır.
2. Zaman serisi: [2,2,50,2,0,-40,2] toplamı 18, min -40, max 50. Sadece ilk/son noktayı gösteren çizim uçları kaçırır. Downsample edilen [2,50,-40,2] toplamı 14 ve asıl seri yerine hesaplanamaz. Uçları korumak tüm bilimsel özellikleri korumak değildir; exact sorgu ve görünür örnekleme notu gerekir.
3. Sentetik ticari hibrit senaryo: 9600 gönderim, 520 TL fiyat, %3 komisyon, 248 TL üretim maliyeti, %6 iade, 34+48 TL gönderim maliyeti, 40 TL iade işleme, 400000 TL reklam. Varsayımsal katkı payı 1.103.513,60 TL. Maliyet 252 ve iade %7,2 olursa 1.033.733,12 TL; sapma -69.780,48 TL. Görsel yuvarlama ve GPU precision bu değerleri değiştiremez; grafik seçiminde exact sonuç kaynakta alınır. İade ve diğer gerçekleşmeler sentetiktir, fiziksel veya nedensel doğrulama yok.
4. Ortak kontrol: base revision 8, epoch 7. A maliyeti 252 ve B maliyeti 245 olarak önerir. B, A ile aynı parametrede beklenen revision 8 taşıyorsa ayrı conflict/fork; kendiliğinden ortalama 248,5 yok. Yetki iptal edilip epoch 8 olursa eski epoch 7 komutları reddedilir. İptalden önce kesinleşmiş commit silinmez; gerekirse yeni yetkili telafi işlemi. Aynı command ID yeniden iletilirse yeni sonuç üretilmez.
5. Zaman: yayın 5 Kasım değer 110, revizyon 20 Kasım değer 104. 10 Kasım replay 110, 21 Kasım 104; orijinal tahmin ayrı. Geçmiş kararın yeniden oynatılması gerçek iş tetiklemez.
6. Hedef ve eksik veri: 6 fiziksel/ekonomik kriterin 3'ü karşılanmış, 2'si başarısız, 1'i henüz olgun değilse 3/5 değerlendirilen; 3/6 toplam hedef kapsamı ve 5/6 olgunluk açıkça ayrı. Zorunlu güvenlik testi bilinmiyorsa release onayı yok. Bu sayılar örnek, gerçek ürün değildir.

## 16. Kabul testleri (taslak; uygulama üzerinde henüz yürütülmedi)

| Test | Bağlı yetenek ve gözlenebilir koşul |
|---|---|
| SIR-T01 | SIR-01: Aynı metrik tablo ve grafikte aynı snapshot/birim/değer; yuvarlama yalnız sunumda. |
| SIR-T02 | SIR-02: Panel kopyala ve farklı dönem seç; bağlı olmayan görünüm değişmez. |
| SIR-T03 | SIR-03: Aynı ekranda üst üste iki nesne; seçilen nesne doğru kimlik ve granülerliği taşır. |
| SIR-T04 | SIR-04: Toplamdan kohorta, sonra kayda geç; izinli toplam ve görünür detay ayrımı korunur. |
| SIR-T05 | SIR-05: Ürün seçimini farklı tane içeren matrise aktar; belirsiz eşleşmede dur ve açıkla. |
| SIR-T06 | SIR-06: Negatif katkı ve sıfır log ölçeğinde uyarı; lineer alternatif sağlanır. |
| SIR-T07 | SIR-07: Renk kapalıyken gerçek ve tahmin ayrımını metin/desen ile kullanıcı anlayabilir. |
| SIR-T08 | SIR-08: Güven aralığı ile tahmin aralığı ayrı etiket; eksik kalibrasyonda sahte olasılık yok. |
| SIR-T09 | SIR-09: Bir milyon hücreli sentetik matris; görünür alan değişirken toplam ve hücre kimliği değişmez. |
| SIR-T10 | SIR-10: 100/1000 ve 180/9000 -> 280/10000=%2,8; %6 ortalama reddedilir. |
| SIR-T11 | SIR-11: Korelasyon ve nedensel etki iki ayrı ilişki olarak okunur; kenar yönü korunur. |
| SIR-T12 | SIR-12: Küme aç/kapat sonrası seçili nesne, sabitlenen konum ve izinli komşular korunur. |
| SIR-T13 | SIR-13: Farklı zaman dilimi ve çözünürlükte cursor; gelecekteki revizyon seçilemez. |
| SIR-T14 | SIR-14: [2,2,50,2,0,-40,2] serisinde iki uç görünür, gerçek toplam 18 korunur. |
| SIR-T15 | SIR-15: B dalına veri revizyonu gelince A dondurulmuş kalır; fark görünür. |
| SIR-T16 | SIR-16: Hedefleri karşılayan ama güvenlik sınırını aşan alternatif Pareto adayından çıkar. |
| SIR-T17 | SIR-17: Aynı olay iki yol üzerinden gelirse grafik çift sayım yapmaz; gerçek hesap sunucuda. |
| SIR-T18 | SIR-18: Prototip V2 modelini V1 fotoğrafından ayır; ölçülmemiş dB ve dayanım sonucu yok. |
| SIR-T19 | SIR-19: Geri çekilen kaynak ilgili iddiayı incelemeye alır; eski onaylı snapshot sessiz değişmez. |
| SIR-T20 | SIR-20: Ülke düzeyi veri noktasal birey konumuna dönüşmez; kişi bilgisi gizli. |
| SIR-T21 | SIR-21: 100 slider hareketi bilimsel iş başlatmaz; onaylı commit tek run kimliği oluşturur. |
| SIR-T22 | SIR-22: Steering desteklemeyen run değişiklik isteğini reddeder, eski sonuç korunur. |
| SIR-T23 | SIR-23: Sürüm 7 yanıtı sürüm 8 seçimi üzerine yazılmaz. |
| SIR-T24 | SIR-24: Özet ve tam çözünürlük aynı aralık, birim ve snapshot; detay kaybı görünür. |
| SIR-T25 | SIR-25: Aynı koordinat başka tenant veya sürümde cache hit vermez. |
| SIR-T26 | SIR-26: 10k geçici cursor olayı ve bir revoke; revoke kaybolmaz, son görünüm doğru. |
| SIR-T27 | SIR-27: seq 101,103,102 sırasız iletim; 103 geçici tutulur/yeniden snapshot, final eşit. |
| SIR-T28 | SIR-28: GPU kaybı sırasında aynı seçili hücre erişilebilir tabloda açılır; run tekrar başlamaz. |
| SIR-T29 | SIR-29: Tekrarlı 50 aç/kapat sonrası canlı buffer sayısı baseline toleransına döner. |
| SIR-T30 | SIR-30: Geçmiş kontrol komutunu oynat; yeni run veya dış işlem oluşmaz. |
| SIR-T31 | SIR-31: Tahmin 110, actual yok: hata hesaplanmaz; 104 revizyonu orijinali değiştirmez. |
| SIR-T32 | SIR-32: İzleyici ayrılır, kendi zoomuna döner; gizli varlık adı yayılmaz. |
| SIR-T33 | SIR-33: 248 TL bazına 252 ve 245 önerisi; otomatik 248,5 birleştirme yok. |
| SIR-T34 | SIR-34: Epoch 7 iptalinden sonra gecikmiş epoch 7 komutu reddedilir; aynı ID iki defa çalışmaz. |
| SIR-T35 | SIR-35: Erişim kaldırılan ayrıntı replay, thumbnail, export ve altyazıda yok. |
| SIR-T36 | SIR-36: Fare kullanmadan hücre seç, kanıt aç, takipten çık; renk ve hover zorunlu değil. |
| SIR-T37 | SIR-37: Düşük GPU ve dar ekran koşulunda bilimsel uyarılar kaybolmaz. |
| SIR-T38 | SIR-38: Network, cache, source map, GPU buffer ve export incelemesinde özel formül bulunmaz. |
| SIR-T39 | SIR-39: Dondurulmuş görünümü geri aç; hak yoksa neden göster, aynı sahte veri üretilmez. |
| SIR-T40 | SIR-40: İki render yolunda aynı seçim, birim, null ve provenance oracle; biri başarısızsa seçilmez. |


## 17. UX/teknik doğrulama planı

Önce görevleri ve veri sözleşmesini tanımla: finansal farkı araştır, matriste eksik hücreyi bul, global olaydan ürüne geç, koşullu simülasyonu dallandır, Ar-Ge konseptinin karşı kanıtını aç, geçmiş tahmini oynat, paylaşılan oturumda izleyici/kontrolcü rolünü değiştir. Kullanıcı grupları (finans, yönetim, Ar-Ge, operasyon, araştırmacı, erişilebilirlik ihtiyacı olan kullanıcılar) farklı görev ve uzmanlıkla test edilir; katılımcı sayısı güç analizi ve nitel araştırma hedefi ile belirlenir. Kontrollü A/B/C varyantları sıra etkisi dengelenerek, aynı oracle üzerinden değerlendirilir. Bilişsel yük ve görev doğruluğu grafik FPS'den bağımsızdır. Şirket ve kullanıcı verileri deneyde izinli veya sentetik olmalıdır. Örneklem ve değerlendirme ölçütleri önceden kaydedilir. Negatif sonuçlar ve cihaz/versiyon matrisi saklanır.

Kapılar: G0 semantik ve güvenlik sözleşmesi; G1 oracle ve fixture; G2 karşılaştırmalı prototip ve benchmark; G3 kullanıcı görevi ve WCAG denetimi; G4 güvenlik ve lisans/tedarik zinciri incelemesi; G5 maliyet/bakım/izleme ve rollback; G6 sınırlı üretim doğrulaması. Herhangi bir kapı başarısızsa alternatif render veya kapsam azaltımı araştırılır, matematiksel doğruluk düşürülmez. Son kullanıcıya açık araştırma ve korumalı bilimsel geliştirme ortamları ayrı; özel model formülleri görsel debug araçlarına girmez. Bilimsel kontrol ve simülasyon replay dahil yan etkili eylem testleri bağımsız güvenlik ekibi tarafından yapılmalıdır.

## 18. Açık kararlar ve sonraki adım

Henüz framework, WebGPU zorunluluğu, renderer sayısı, scene graph şeması, cache teknolojisi, taşıma protokolü, render sunucusu, mobil kapsam, performans SLA veya tema seçilmedi. İlk prototip için iki farklı araştırma (ticari finans/ödeme ve fiziksel ürün/kurumsal operasyon) üzerinden aynı etkileşim sözleşmesi önerilir. İlk üretim hedefi bütün 68 matrisin eksiksiz render edilmesi değil, ortak bilimsel anlamın uçtan uca doğru taşındığının kanıtlanmasıdır. [Holistic Experience Audit](HOLISTIC-EXPERIENCE-AUDIT.md) aşamasında 10 belgenin ortak yetenekleri, kavram tekrarları, güvenlik çelişkileri, eksik deneyim, kullanıcı giriş ve çıkış yolları, matris coverage ve PoC bağımlılıkları birlikte denetlenmelidir. Bu doküman orijinal kaynakları değiştirmez. Merkez INDEX kaydı:

`- [SCIENTIFIC-INTERACTION-AND-RENDERING.md](SCIENTIFIC-INTERACTION-AND-RENDERING.md) — Bilimsel nesne ve görsel semantik, matris/ağ/zaman rendering, canlı hesaplama, replay ve ortak kontrol, GPU/CPU araştırması ve karşılaştırmalı doğrulama.`

## 19. Kaynak kayıtları ve araştırma sınırı

Erişim tarihi 26 Kasım 2026. A/B sınıflandırması kendi sistemimizin doğrulaması değildir. Yayınların tamamı tam metin olarak incelenmemiştir; açık kaynak kodu veya ücretli ürün kurulup benchmark yapılmamıştır. Web kaynaklarının erişilen sayfa/özetindeki yetenekler ile kendi C önerileri ayrılmıştır. Lisans iddiası yalnız belirtilen kaynağın beyanı; transitif lisans ve kullanım koşulları henüz denetlenmedi.

| ID | Kaynak | Tür | Belgelenmiş kapsam |
|---|---|---|---|
| SIR-R01 | [Munzner (2009), A Nested Model for Visualization Design and Validation](https://www.cs.ubc.ca/labs/imager/tr/2009/NestedModel/) | A | Alan problemi, veri/görev soyutlaması, görsel kodlama ve algoritma ayrı doğrulama düzeyleri. |
| SIR-R02 | [Heer & Shneiderman (2012), Interactive Dynamics for Visual Analysis](https://idl.uw.edu/papers/interactive-dynamics) | A | Etkileşimli analiz taksonomisi; görev ve analiz geçmişi. |
| SIR-R03 | [Satyanarayan vd., Reactive Vega](https://vis.csail.mit.edu/pubs/reactive-vega/) | A | Reaktif veri akışı; veri, sahne nesnesi ve etkileşim olayları. |
| SIR-R04 | [Satyanarayan vd., Vega-Lite: A Grammar of Interactive Graphics](https://pubmed.ncbi.nlm.nih.gov/27875150/) | A | Deklaratif seçim semantiği. |
| SIR-R05 | [Ghoniem, Fekete, Castagliola (2005), On the Readability of Graphs](https://journals.sagepub.com/doi/10.1057/palgrave.ivs.9500092) | A | Düğüm-bağlantı ve matris temsillerini kontrollü deneyle karşılaştırır. |
| SIR-R06 | [W3C WebGPU, 16 Kasım 2026 CR Draft](https://www.w3.org/TR/2026/CRD-webgpu-20261116/) | B | Cihaz özellikleri, limitler ve cihaz kaybı; nihai Recommendation iddiası yok. |
| SIR-R07 | [W3C SVG 2, 6 Ekim 2026 CR](https://www.w3.org/TR/2026/CR-SVG2-20261006/) | B | Vektör grafik standardı adayı; uygulama desteği ayrı ölçülür. |
| SIR-R08 | [MDN OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas) | B | Worker üzerinde çizim ve context loss. |
| SIR-R09 | [MDN Transferable objects](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects) | B | Transfer edilebilir kaynaklarda sahiplik ve kopya maliyeti. |
| SIR-R10 | [Apache Arrow Columnar Format](https://arrow.apache.org/docs/format/Columnar.html) | B | Kolon temsili, null bitmap ve IPC. |
| SIR-R11 | [deck.gl Performance Optimization](https://deck.gl/docs/developer-guide/performance) | B | Binary attributes, worker, picking maliyeti. |
| SIR-R12 | [Sigma.js Rendering](https://www.sigmajs.org/concepts/rendering/) | B | WebGL ağ render yaklaşımı; üretici performans beyanı bağımsız ölçüm değildir. |
| SIR-R13 | [Cytoscape.js documentation](https://js.cytoscape.org/) | B | Graph model, etkileşim, layout ve performans seçenekleri. |
| SIR-R14 | [ParaView Catalyst](https://docs.paraview.org/en/latest/Catalyst/index.html) | B | In situ analiz API; ticari model kontrol protokolü değildir. |
| SIR-R15 | [Van Der Donckt vd., MinMaxLTTB](https://arxiv.org/abs/2305.00332) | A | Zaman serisi nokta seçimi; istatistiksel toplama yerine geçmez. |
| SIR-R16 | [tsdownsample, SoftwareX](https://www.sciencedirect.com/science/article/pii/S2352711025000123) | A | CPU tabanlı zaman serisi downsampling yöntemleri. |
| SIR-R17 | [AG Grid DOM Virtualisation](https://www.ag-grid.com/javascript-data-grid/dom-virtualisation/) | B | Görünür satır/sütun render yaklaşımı. |
| SIR-R18 | [AG Grid Accessibility](https://www.ag-grid.com/javascript-data-grid/accessibility/) | B | Sanallaştırma ve erişilebilirlik arasındaki somut ödünleşme. |
| SIR-R19 | [TradingView Lightweight Charts](https://www.tradingview.com/lightweight-charts/) | B | Canvas finans grafikleri; Apache 2.0 beyanı. |
| SIR-R20 | [TradingView Lightweight Charts intro / attribution](https://github.com/tradingview/lightweight-charts/blob/master/website/docs/intro.mdx) | B | Atıf ve bağlantı koşulları; sürüm sabitleme ve hukuk denetimi gerekli. |
| SIR-R21 | [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) | B | Klavye, renk dışı anlam, kontrast, hareket, sürükleme alternatifi ve hedef boyutu. |
| SIR-R22 | [W3C PROV Overview](https://www.w3.org/TR/prov-overview/) | B | Kaynak, etkinlik ve türetme izlenebilirliği. |
| SIR-R23 | [OWASP API1:2023 BOLA](https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/) | B | Nesne düzeyinde API erişim kontrolü. |
| SIR-R24 | [OWASP API3:2023 BOPLA](https://api-security.owasp.org/editions/2023/en/0xa3-broken-object-property-level-authorization/) | B | Nesne alanı düzeyinde veri ve işlem yetkisi. |
| SIR-R25 | [W3C WebTransport](https://www.w3.org/TR/webtransport/) | B | Oturum ve stream modeli; taşıma protokolü seçilmiş değil. |
| SIR-R26 | [MDN GPUDevice.lost](https://developer.mozilla.org/en-US/docs/Web/API/GPUDevice/lost) | B | GPU kaybı bildirimi; yeniden oluşturma ve fallback testinin temeli. |
