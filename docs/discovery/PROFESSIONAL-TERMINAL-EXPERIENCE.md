# Professional Scientific Intelligence Terminal — Living Analytical Instrument

> **Belge kartı** · Durum: keşif adayı ([sözlük](../INDEX.md#belge-durumu)) · Okuma katmanı: P 9, Y 8, U 19 aday · Ortak yetenekler: [OY-03](../CAPABILITY-MAP.md#oy-03) [OY-04](../CAPABILITY-MAP.md#oy-04) [OY-05](../CAPABILITY-MAP.md#oy-05) [OY-06](../CAPABILITY-MAP.md#oy-06) [OY-07](../CAPABILITY-MAP.md#oy-07) [OY-10](../CAPABILITY-MAP.md#oy-10) [OY-11](../CAPABILITY-MAP.md#oy-11) [OY-13](../CAPABILITY-MAP.md#oy-13) [OY-14](../CAPABILITY-MAP.md#oy-14) [OY-15](../CAPABILITY-MAP.md#oy-15) [OY-16](../CAPABILITY-MAP.md#oy-16) [OY-21](../CAPABILITY-MAP.md#oy-21) [OY-26](../CAPABILITY-MAP.md#oy-26) [OY-27](../CAPABILITY-MAP.md#oy-27) [OY-28](../CAPABILITY-MAP.md#oy-28) [OY-30](../CAPABILITY-MAP.md#oy-30) [OY-32](../CAPABILITY-MAP.md#oy-32) [OY-33](../CAPABILITY-MAP.md#oy-33) [OY-34](../CAPABILITY-MAP.md#oy-34) [OY-35](../CAPABILITY-MAP.md#oy-35) [OY-36](../CAPABILITY-MAP.md#oy-36) [OY-39](../CAPABILITY-MAP.md#oy-39) [OY-42](../CAPABILITY-MAP.md#oy-42) [OY-43](../CAPABILITY-MAP.md#oy-43) [OY-44](../CAPABILITY-MAP.md#oy-44) [OY-45](../CAPABILITY-MAP.md#oy-45)
> Profesyonel analiz terminali, indikatör, tarama ve geçmişi yeniden inceleme adayları (PTE).

**Sürüm:** v0.1 · **Tarih:** 26.11.2026 · **Statü:** Araştırma ve deneyim taslağı (uygulama veya onaylı ADR değil)  
**Kapsam:** UI/UX, bilimsel etkileşim ve kullanıcıya dışa vurum. Teknik adlar marka adı değildir.  
**Kanıt sözleşmesi:** A = akademik yöntem; B = resmî teknik belge, standart veya ürün dokümanı; C = bu projeye önerilen araştırma hipotezi; D = kendi ürünümüzde ölçülmüş doğrulama. Bu belgede D yoktur. Sayısal oracle'lar sentetik matematik testleridir.

## 1. Amaç ve karar sınırı

Terminal bir finans piyasası uygulamasının ticarete uyarlanmış kopyası, bir dashboard galerisi veya birkaç grafikten oluşan rapor sayfası değildir. Şirketlerin gerçek ve alternatif durumlarını çok boyutlu incelemek, sinyalleri keşfetmek, bilimsel ölçülerin ilişkilerini anlamak ve araştırmayı diğer atölyelere taşımak için profesyonel bir çalışma enstrümanıdır. Basit kullanım yolu korunurken uzman kullanıcının yüksek yoğunlukta bilgiyle, uzun süreli ve tekrarlanabilir araştırma yapabilmesi amaçlanır. Ticaretin yanı sıra üretim, hizmet, holding ve özel işletme veri modelleri de uygun ölçüm sözleşmeleriyle kapsanır.

Bu doküman menü listesi, wireframe, grafik kütüphanesi seçimi, kesin ekran yerleşimi veya uygulama planı değildir. Aşağıdaki deneyim yetenekleri mantıksal sözleşmelerdir; ayrı motor, mikroservis, sayfa veya fiziksel depolama gerektirmez. Geliştirme ajanı bağımsız araştırma, karşılaştırmalı prototip ve gerekçeli ADR ile daha iyi bir biçim önerebilir. Kullanıcıya açık chatbot/ajan sohbeti yoktur (D-013); matematiksel çekirdek LLM'den bağımsızdır. Terminal işlem yapmak için bir borsa veya ERP arayüzü değildir; dış sistemlere yazma varsayılan kapsam dışıdır.

Başarı kriteri daha çok grafik değil, araştırmada bağlam kaybının, yorum hatalarının ve gereksiz işlemlerin azalması; bilimsel ve ekonomik anlamın korunmasıdır. Canlılık bir veri/araştırma durumunun değişmesidir, sürekli animasyon veya yapay hareket zorunluluğu değildir.

## 2. Mevcut kaynaklarla izlenebilirlik

Aşağıdaki bağlantılar PROJECT_DISCOVERY_V0_3 içindeki belgelere ve `sources/` altındaki 14 sabit kaynak kopyasına gider. Kaynak indeksi ve manifest bu keşif belgesiyle değiştirilmez.

| Kaynak | Korunan anlam ve yeni deneyim katkısı |
|---|---|
| [11-ticari-analiz-terminali](../sources/11-ticari-analiz-terminali.md), SRC-223–242 | Universal entity, charting, zaman serileri, özgün indikatör, kompozisyon, çoklu matris, screener, strategy lab, olay, sinyal, bilimsel disiplin, IP, eligibility, profesyonel UX, performans. Bu dokümanın doğrudan temeli. |
| [10-analitik-deneyim](../sources/10-analitik-deneyim.md), SRC-203–222 | Adaptif analitik düzen, filtre, metrik ve analitik araştırma bağlamı. Terminal normal kullanıcı arayüzünü karmaşıklaştırmaz. |
| [08-kullanici-deneyimi](../sources/08-kullanici-deneyimi.md), SRC-163–186 | Aşamalı derinlik, açıklama, erişilebilirlik, rol ve kullanıcı kontrolü. |
| [09-fikri-mulkiyet-korumasi](../sources/09-fikri-mulkiyet-korumasi.md), SRC-187–202 | Özel matematiksel çekirdek sunucuda korunur; güvenli açıklama, türetilmiş sızıntı önlemi. |
| [05-bilimsel-ticari-zeka](../sources/05-bilimsel-ticari-zeka.md), SRC-88–118 | Bilimsel çekirdek, metrik kayıtları, matrisler, tahmin, optimizasyon ve doğrulama. |
| [06-global-olay-zekasi](../sources/06-global-olay-zekasi.md), SRC-119–141; [07-makroekonomik-zeka](../sources/07-makroekonomik-zeka.md), SRC-142–162 | Olay zamanı, öğrenme zamanı, maruziyet, ekonomik rejim, uygunluk ve dış veri ortaklığı. |
| [12-enterprise-guvenlik-ve-davranis](../sources/12-enterprise-guvenlik-ve-davranis.md), SRC-243–268; [13-ekosistem-yonetisimi](../sources/13-ekosistem-yonetisimi.md), SRC-269–293 | Tenant ayrımı, güvenlik, epistemik governance, ölçüm birimleri, bitemporal, karar ve sektörel genişleme. |
| [LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE](LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md) | LEX ortak nesne ve etkileşim grameri, canlı/sabit durum, erişilebilirlik ve bağlam. |
| [METRIC-MATRIX-EXPERIENCE](METRIC-MATRIX-EXPERIENCE.md) | MMX metrik anatomisi, payda, matris hücresi, türlendirilmiş ilişkiler ve bilimsel görsel dil. |
| [SIMULATION-UNIVERSE-EXPERIENCE](SIMULATION-UNIVERSE-EXPERIENCE.md) | SU alternatif dünyaları, goal-to-world, koşullu sonuçlar ve karşıolgusal sınırlar. |
| [INNOVATION-RD-LAB-EXPERIENCE](INNOVATION-RD-LAB-EXPERIENCE.md) | RDL ürün genomu, özellik kilitleme, prototip, değişiklik etkileri. |
| [SCIENTIFIC-RESEARCH-EXPERIENCE](SCIENTIFIC-RESEARCH-EXPERIENCE.md) | SRE kanıt, hipotez, deney, kaynak revizyonu, model doğrulama. |
| [ANTICIPATORY-DECISION-EXPERIENCE](ANTICIPATORY-DECISION-EXPERIENCE.md) | ADX sinyal, uyarı, karar penceresi, müdahale ve sonuç. |
| [CUSTOM-ANALYTICS-AND-SIMULATION](CUSTOM-ANALYTICS-AND-SIMULATION.md) | D-017 özel metrik, güvenli filtre, şablon, tarama ve simülasyon. |
| [CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE](CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE.md) | Tercih, ödeme, indirim, artımlı dönüşüm; toplulaştırılmış ve bağlamsal kullanım. |
| [ENTERPRISE-ECOSYSTEM-INTEGRATION](ENTERPRISE-ECOSYSTEM-INTEGRATION.md) | Özel varlıklar, veri akışları, sektör genişlemesi; Excel/CSV bağımsız çalışma. |
| [SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE](SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md) | Öz-eleştiri, bilinmeyen problem, model uygunluğu, bileşim ve kontrollü evrim. |
| [ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION](ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md) | Çok disiplinli etki, maliyet enflasyonu, araştırma ve ürün iyileştirme. |

Bu doküman SRC-227'deki indikatör adlarını onaylamaz veya yeni formül icat etmez. Daha önce tanımlanan bilimsel ve teknik yeteneklerin dışa vurumunu ayrıntılandırır; çakışan adlar ortak yetenek kayıtlarına bağlanmalıdır.

## 3. Kanıt temelli araştırma ve sınırları

| Kanıt | Doğrulanmış dar iddia | Projeye aktarım hipotezi / sınır |
|---|---|---|
| PTE-R01 (A) Heer & Shneiderman | Görsel analiz etkileşimleri veri/görünüm belirleme, görünüm manipülasyonu ve süreç geçmişi/iş birliği gibi ailelere ayrılır. | Ortak etkileşim gramerini uzman görevlerinde sınamak. Tek bir canvas üstünlüğü kanıtlanmış değildir. |
| PTE-R02–05 (B) TradingView | Grafik zaman/crosshair senkronizasyonu, filtre ve kolon şablonları, geçmiş oynatma, özel indikatör API'si belgelenmiştir. | Uygun ticari varlık ve ölçü deneyimi araştırılabilir; finansal bar semantiği, işlem emri ve tarayıcıya özel formül taşınmaz. |
| PTE-R06 (B) Bloomberg | Launchpad çoklu varlık izleme, uyarı, grafik ve haber imkânı sunar. | Bilgi yoğunluğunun kullanıcı görevlerine göre ayarlanması. Ürünün ergonomi üstünlüğü veya özel algoritmaları doğrulanmadı. |
| PTE-R07–08 (B) Foundry | Contour, Quiver ve Object Explorer gibi araçlarla tablo, nesne, zaman serisi ve sonuç aktarımı desteklenir. | Nesne setini başka araştırmaya aktarma ve varlık ilişkilerinde bağlam koruma. |
| PTE-R09–10 (B) ALFRED | Serilerin geçmiş sürümlerine bilgi zamanı üzerinden erişim sağlar. | Replay'de olay zamanı ile bilinirlik zamanı ayrımı; veri kaynağı tüm tarihler için arşiv sunmayabilir. |
| PTE-R11–12 (A) FPP3 | Zaman serisi ayrıştırma ve zaman sıralı tahmin değerlendirmesi anlatılır. | Trend ve mevsimsel bileşen ayrı yorumlanır; ileriye bakma sızıntısını engelleyen replay/backtest. |
| PTE-R13 (B) NIST | Otokorelasyonun zaman bağımlılığını değerlendirmede kullanımı. | Gecikmeli ilişkilerin araştırılması; korelasyon nedensellik değildir. |
| PTE-R14 (A) Benjamini–Hochberg | Belirli varsayımlar altında çoklu hipotezler için yanlış keşif oranı kontrol yöntemi. | Binlerce bilimsel tarama için hata kontrolü, bağımlılık koşulları ve bağımsız doğrulama. Basit ticari filtrelere p-değeri uydurulmaz. |
| PTE-R15–16 (B) Vega, tsdownsample | Reaktif sinyaller ve zaman serisi görsel örnekleme implementasyonları mevcuttur. | Koordineli görünüm, büyük veriyle etkileşim; finansal toplamın veya bilimsel testin örneklenmiş piksellerden hesaplanmaması. |
| PTE-R17–19 (B) Lightweight Charts, Advanced Charts FAQ, WebGPU | Açık kaynak finans grafikleri ve GPU çizim API'si seçenekleri vardır; Advanced Charts ürün ve lisans sınırları ayrı belgelenir. | İhtiyaçların karşılaştırmalı PoC'si; kapalı SaaS kullanımı, atıf, cihaz desteği ve lisans ayrıca doğrulanır. |
| PTE-R20 (B) WCAG 2.2 | Erişilebilirlik için normatif gereksinimler. | Klavye, görünür odak, alternatif veri görünümü ve renk dışı kodlama. Uygunluk iddiası ancak testle. |

Kaynaklar bu turda web arama sonuçlarında doğrulanan resmî dokümantasyon ve akademik kayıtlar temelinde yorumlandı. Tam metin replikasyonu, ürün hesapları ve kıyaslama deneyleri yapılmadı. Ticari referans ürünlerin pazarlama beyanları kullanıcı başarısı kanıtı değildir. Özgün mekanik adları yalnız çalışma kavramlarıdır.

## 4. Terminalin özgün deneyim modeli

Terminalin odak noktası 'ekran' değil, araştırma niyeti ile analitik nesne setinin birleşimidir. Bir ürünün maliyet geçmişine odaklanan araştırmacı gerektiğinde rakip, tüketici, stok ve makroekonomik etkenleri aynı bağlamda açabilir; üretim uzmanı ise makine, iş emri, enerji, kapasite, kalite ve bakım verilerini aynı bilimsel mantıkla araştırabilir. Her iki kişinin aynı metriklerle çalışması gerekmez. Kullanıcı varlığın türünü ve araştırma kapsamını seçtiğinde hangi analizlerin mümkün, hangilerinin koşullu veya uygun olmadığı anlaşılmalıdır.

Önerilen çalışma biçimleri (kesin ekranlar değil): izleme, derin zaman araştırması, karşılaştırma, çok boyutlu tarama, ilişki ve etki araştırması, bilimsel indikatör değerlendirme, geçmişi oynatma, kanıt inceleme, karar/deney hazırlığı. Kullanıcı bunlar arasında bağlamını kaybetmeden ilerleyebilmelidir. Bir araştırma birden fazla görünümle çalışabilir; her görünümün bağlamı ortak olabilir veya kullanıcı tarafından ayrıştırılabilir. Seçim değişikliğinin diğer görünümleri etkileyip etkilemeyeceği kontrol edilebilir olmalıdır.

### 4.1 Analitik nesne sözleşmesi

| Nesne | Deneyimde görünür güvenli bilgiler |
|---|---|
| Entity / set | Tür, izinli kimlik, üyelik, geçerli dönem, kaynak ve seçim kapsamı |
| Metric / indicator instance | MMX kimliği, sürüm, birim, grain, değer, yöntem sınıfı, tarih, uygunluk, belirsizlik |
| Series | Zaman türü, frekans, toplama ve boşluk kuralı, para birimi, tazelik, kaynak |
| Event | Olay ve yayın/öğrenme zamanı, varlık ilişkisi, güvenli kanıt, epistemik statü |
| View / selection | Filtre, seçili varlık, zaman, eksen, dönüşüm, sürüm, bağlı veya bağımsız durum |
| Scan | Evren, koşul, tanım sürümü, referans zaman, tarama kapsaması, sonuç üyeliği, hariç tutma nedeni |
| Watch | Koşul, sahip, kapsam, tazelik ve tetik zamanı, tekrar/sona erme politikası |
| Replay | Bilgi kesim zamanı, veri vintage, evren üyeliği, model ve kural sürümü, geçmişe erişim sınırı |
| Research artifact | Not, hipotez, seçim, kanıt, sonuç, senaryo/deney/karar bağlantısı ve haklar |

Varlık, veri kaynağı ve gösterim birbirinden farklıdır. Aynı ürünün ERP, pazaryeri ve reklam hesabındaki kimlik eşleşmesi kesin değilse kullanıcı belirsiz eşleşmeyi görür. Aynı grafikte gösterilen farklı serilerin aynı veri setinden geldiği varsayılmaz. Bir izleme listesi anlık bir evren seçimi veya dinamik kuralla oluşan bir set olabilir; geçmiş üyelik korunur.

## 5. Deneyim yetenekleri kataloğu (C)

| ID | Yetenek | Kullanıcıya sağlayacağı bilimsel değer | İzlenebilirlik |
|---|---|---|---|
| PTE-01 | Universal Entity Workspace | Ürün, müşteri kohortu, tesis, sözleşme ve diğer uygun nesnelerle çalışma | SRC-224, LEX-01 |
| PTE-02 | Context & Selection Continuity | Nesne, tarih, izin ve kapsamın korunması | LEX-02, MMX-02 |
| PTE-03 | Composable Research Surface | Göreve göre birleşebilen ve ayrışabilen görünümler | SRC-240, LEX-03 |
| PTE-04 | Coordinated Chart & Table Views | Zaman, varlık ve seçim koordinasyonu; bağımsız görünüm | SRC-225, LEX-06 |
| PTE-05 | Scientific Cursor & Crosshair | Değer ve gerçek zaman karşılaştırması | SRC-225, MMX-06 |
| PTE-06 | Time & Calendar Semantics | Saat dilimi, mali dönem, çözünürlük ve as-of ayrımı | SRC-226, LEX-05 |
| PTE-07 | Multi-resolution & Missingness | Boşluk, örnekleme, ölçüm çözünürlüğü ve tam veri farkı | SRC-241, MMX-04 |
| PTE-08 | Unit & Comparison Lens | Birim, nominal/reel, normalizasyon, baz tarih | SRC-226, MMX-04 |
| PTE-09 | Scientific Visual Encodings | Uygun eksen, dağılım, olay ve belirsizlik görseli | MMX-29 |
| PTE-10 | Indicator Catalogue & Eligibility | İlgili ve uygun indikatörleri güvenli keşif | SRC-227,239 |
| PTE-11 | Indicator Anatomy & Lifecycle | Yöntem kapsamı, değişim, sürüm ve sınırlama | MMX-11, SRE-16 |
| PTE-12 | Indicator Composition | Güvenli bileşim, ortak girdi ve birim denetimi | SRC-228, SCE-26 |
| PTE-13 | Divergence & Regime Exploration | Çelişkili ekonomik ve istatistiksel sinyaller | SRC-228, ADX-02 |
| PTE-14 | Lag & Temporal Relationship | Gecikme, trend, mevsimsellik ve ilişki analizi | SRC-226,234 |
| PTE-15 | Event & Exposure Layer | İç/dış olayın zaman ve maruziyet ilişkisi | SRC-232, ADX-04 |
| PTE-16 | Cross-matrix Research Lens | Aynı nesne setini çoklu matrislere taşıma | SRC-229, MMX-16 |
| PTE-17 | Entity & Attribution Trace | Kampanya, kreatif, sipariş ve ürüne güvenli iz | SRC-229, MMX-19 |
| PTE-18 | Scientific Screener Universe | Tür ve veri uygunluğu belirlenmiş tarama evreni | SRC-230 |
| PTE-19 | Predicate & Template Workshop | Güvenli özel koşul, parametre ve şablon | D-017, MMX-25 |
| PTE-20 | Scan Result & Coverage Lens | Eşleşme, eşleşmeme, bilinmeyen, hariç kapsamı | SRC-230, SRE-11 |
| PTE-21 | Discovery Bias & Multiplicity | Tesadüfi bulgu, çoklu test ve seçim yanlılığı | SRC-235, SRE-17 |
| PTE-22 | Watchlist & Saved Research | Anlık/dinamik üyelik, paylaşım ve geçmiş | SRC-240, ADX-12 |
| PTE-23 | Signal & Alert Portal | Tarama sonucundan yetkili izlemeye geçiş | SRC-233, ADX-10 |
| PTE-24 | Point-in-time Replay | O tarihte bilinen verilerle yeniden inceleme | LEX-17, ADX-28 |
| PTE-25 | Strategy Validation Boundary | Geçmiş gözlem, backtest ve karşıolgusal ayrımı | SRC-231, SU-15 |
| PTE-26 | Metric-to-World Portal | Seçim ve hedefi senaryoya bağlama | MMX-21, SU-23 |
| PTE-27 | Entity-to-Innovation Portal | Başarı/başarısızlık izinden Ar-Ge'ye geçiş | RDL-01, RDL-29 |
| PTE-28 | Evidence & Challenge Portal | İndikatör veya ilişkiyi araştırmaya dönüştürme | SRE-25 |
| PTE-29 | Decision & Outcome Portal | Sinyalden alternatif karar ve gerçek sonuca | ADX-29 |
| PTE-30 | Live, Frozen & Revision State | Taze, geç, düzeltme, yeniden hesaplama ve sabit durum | LEX-09, MMX-28 |
| PTE-31 | Annotation & Collaborative History | Not, araştırma izi, paylaşım ve çelişki | SRC-240, LEX-19 |
| PTE-32 | Professional Interaction & Accessibility | Klavye, arama, komut, geri al ve erişilebilir alternatif | SRC-240, LEX-20 |
| PTE-33 | Performance & Scientific Fidelity | Yoğun veriyle hızlı etkileşim, doğruluk ve izolasyon | SRC-241, LEX-21 |
| PTE-34 | Rights & Protected Indicator Execution | Sunucu IP sınırı, izinli sunum ve sorgu güvenliği | SRC-238, MMX-31 |
| PTE-35 | Portable Research State | Güvenli şablon, snapshot ve izin denetimli export | D-017, SRE-30 |
| PTE-36 | Adaptive Terminal Evolution | Yeni bilimsel yeteneklerin uygunluğa bağlı keşfi | SRC-242, LEX-22 |

## 6. Özgün etkileşim mekanikleri (C)

| Mekanik | Kullanıcı eylemi ve korunacak anlam |
|---|---|
| Entity Lens | Bir varlığın türüne uygun perspektifler arasında geçiş; ilişkisiz metrik yüklenmez. |
| Context Weave | Bağlı ve bağımsız görünümlerin bağlamını kullanıcı denetler; gizli global filtre değişmez. |
| Scientific Cursor | Aynı gerçek zamanı farklı serilerde araştırır; en yakın örnek gerçek eşzamanlı veri gibi sunulmaz. |
| Scale Shift | Günlük/haftalık/aylık ve ham/özet görünüm arasında geçiş; birim ve toplama değişimi anlaşılır. |
| Indicator Constellation | İndikatörleri ortak giriş ve bilimsel ilişki türlerine göre keşfeder. |
| Divergence Lens | Ciro artışı–kâr düşüşü gibi ayrışmaları tek skora indirgemeden karşılaştırır. |
| Event Thread | Bir olaydan gerçek işletme maruziyetine, hipoteze veya kanıta gider. |
| Temporal Echo | Gecikmeli değişimleri araştırır; zaman çakışması nedensel kanıt değildir. |
| Screener Universe | Taramaya dahil, hariç ve değerlendirilemeyen varlıkları inceleyebilir. |
| Predicate Composer | Metrik, boyut, zaman ve şartlardan güvenli, kaydedilebilir kural kurar. |
| Scan Difference | İki tarama sonucunun yeni, çıkan, değişen ve veri kaybı yaşayan üyelerini karşılaştırır. |
| Watch-to-World | İzleme seti veya sinyalden ilgili senaryo dünyası oluşturur; otomatik dış eylem yoktur. |
| Historical Knowledge Gate | Replay sırasında yalnız o tarihte bilinen bilgiyi gösterir. |
| Revision Mirror | İlk yayımlanan değerle düzeltilmiş değer ve ilişkili bilimsel sonucu karşılaştırır. |
| Research Portal | Terminaldeki seçimi Ar-Ge, simülasyon, araştırma ve karar atölyesine taşır. |
| Fidelity Lens | Görsel örnekleme, gecikme, eksik kapsam ve tam veriye geçişi görünür yapar. |
| Analytical Time Capsule | Araştırma bağlamını ve güvenli kanıtı tekrar açılabilir sürüm olarak saklar. |
| Capability Arrival | Yeni doğrulanmış bilimsel yeteneği uygun araştırma bağlamlarında keşfeder. |

Bu mekanikler simülasyon ve Ar-Ge belgelerindeki eş anlamlı ortak mekaniklerin yeniden kullanımıdır. Farklı ad verilen davranışlar tek bir ortak altyapıya indirgenebilir. Araştırma tasarımına göre alternatif mekaniğin daha iyi olduğu kanıtlanırsa değiştirilir.

## 7. Zaman serileri, grafikler ve bilimsel görsel dil

Terminalde zaman bir arama filtresinden ibaret değildir. Olay/işlem tarihi, muhasebe tanıma tarihi, veri yayımlanma tarihi, işletme tarafından öğrenilme tarihi ve revizyon tarihi ayrı boyutlar olabilir. Ticari saat dilimi ile UTC dönüşümü ve gün/hafta/ay sınırı açık olmalıdır. Mali yıl ile takvim yılı, kampanya dönemi ile teslimat kohortu ve iadenin olgunlaştığı dönem karışmamalıdır. Saat dilimi değişince eski verinin ait olduğu ticari gün sessizce değişmez; görünüm dönüşümü kaydedilir. Yaz saati ve tekrarlanan saatler test edilmelidir.

| Veri türü | Uygun araştırma / sakınca |
|---|---|
| Sipariş, gelir, tüketim | Ayrık ve tutarlı kapsamda toplama; para birimi ve vergi politikası sabit olmalı. |
| Dönüşüm, iade, marj | Pay/payda üzerinden yeniden hesap; basit oran ortalaması genel oran değildir. |
| Stok, kapasite anlık değeri | Dönem sonu veya uygun zaman ağırlıklı yöntem; ardışık stokların toplamı anlamlı değildir. |
| Fiyat | Gerçekleşmiş fiyat, liste fiyatı ve ağırlıklı gerçekleşen fiyat ayrı; OHLC yalnız anlamlı fiyat gözlemlerinde. |
| Fiziksel ölçüm | Birim ve ölçüm protokolüne uygun; dB gibi logaritmik birimler özel işlem gerektirir. |
| Özgün indeks | Tanım/sürüm, yön, referans, karşılaştırılabilirlik ve güvenli açıklama. Keyfi 0–100 skor yasaklanmaz ama kanıtsız kullanılmaz. |
| Tahmin | Tahmin başlangıcı, ufuk, aralık türü ve kalibrasyon; gözlenen geçmişle karışmaz. |
| Senaryo | Kullanıcı varsayımı ve koşullu sonuç; gerçek verinin üzerine yazılmaz. |

Çoklu eksen farklı birimleri karşılaştırmayı kolaylaştırabilir fakat yanıltıcı eğim ve ölçek üretebilir. Alternatif olarak koordineli ayrı görünümler, baz 100 karşılaştırması, boyutsuz dönüşüm, küçük çoklular veya dağılım sunumu araştırılır. Normalizasyon baz değeri 0/eksikse tanımsız olabilir. Negatif değer için log eksen geçersizdir; grafik kütüphanesinin otomatik dönüştürmesi bilimsel veri sözleşmesini ihlal etmemeli.

Crosshair bir paneldeki zamanı diğerlerine taşırken veri çözünürlüğü ve zaman dilimi farklılıkları belirtilir. Günlük gözlem saatlik ölçümün kesin karşılığı değildir. Aradeğer ancak açıkça seçilmiş ve uygun interpolasyon yöntemiyle gösterilir; eksik değere otomatik sıfır atanmaz. Zaman ekseni boşluğu, bağlantı kopması veya veri erişim eksikliği farklı olabilir. Verinin son güncellenme zamanı, hesaplamanın bitiş zamanı ve son gözlem zamanı ayrı anlamlardır.

Zoom/pan, fırçalama, seçili zaman aralığının tablo/varlık setine aktarımı, ölçüm noktaları, aralık farkları, anotasyonlar ve geçmiş görünüm geri alma işlevlerinin ergonomisi prototiplerde sınanır. Ana hedef seçimle ilgili bilimsel anlamı korumaktır. Kullanıcıya açık özel çizim veya hesaplama ifadeleri güvenli sınırlarda tutulur.

## 8. Bilimsel indikatörlerin kullanıcı deneyimi

SRC-227 talep/satış, finans, reklam/pazarlama, müşteri/davranış, global/ekonomi, risk/optimizasyon aileleri için adayları içerir. Bunlar hazır finansal indikatörlerin ticari isimlerle yeniden paketlenmesi değildir. Örneğin Demand Momentum, Profit Momentum, Margin Compression, Creative Fatigue, Discount Dependency, Pricing Power ve Global Event Exposure birbirinden farklı ölçüm problemleridir. Özgün indikatörün üretim sürümü ancak bilimsel yöntem, birim, veri kapsaması, belirsizlik ve gerçek değer doğrulamasından sonra kullanılabilir. Bir indikatörün adı veya popülerliği geçerlilik kanıtı değildir.

Kullanıcı bir indikatörü seçerken amacını, yönünün anlamını, kapsadığı popülasyonu, geçerli periyodu, tarihsel veri gereksinimini, sürümünü ve güvenli sınırlamalarını anlayabilmeli. Örneğin satış büyümesi ile talep büyümesi aynı şey değildir; stok tükenmesi ve kampanya hareketi gözlenen satışları etkileyebilir. Bir indikatörün diğerinin üzerinde çizilmesi ortak ölçü birimi anlamına gelmez. Kullanıcı göstergeleri ayrı panellerde, uygun overlay veya karşılaştırma grubu olarak inceleyebilir. Warm-up dönemi, örneklem eksikliği ve veri gecikmesi görünürdür. İndikatör adı ile değer ayrı nesnelerdir.

Standart açık formül ve müşterinin kendi güvenli özel metriği açıklanabilir; özel bilimsel ağırlık, katsayı, model yapısı ve algoritma korunur. İndikatörün kullanıcıya sunulan açıklaması denetlenebilir fakat tersine çıkarıma olanak veren hassas iç bağımlılıkları ifşa etmemeli. Eligibility katmanları veri, bilimsel geçerlilik, yetki, sözleşme/entitlement ve kaynak bütçesi olarak ayrı değerlendirilir. Satın alınmış bir özellik bilimsel olarak geçersiz bir sonucu mümkün kılmaz. Yetersizlik nedeniyle gösterilemeyen indikatörün nedeninin güvenli kategorisi açıklanabilir; yetkisiz varlığın varlığı bile açığa çıkarılmaz.

Bileşik sinyal oluşturma araştırmasında ortak veri girdileri, ölçüm çakışması, korelasyon, nedensel varsayımlar, boyut analizi ve model sürümü kontrol edilir. Satış ve ciro aynı fiyat/adet kaynağına dayanıyorsa iki bağımsız kanıt değildir. Teknik analizde kullanılan hareketli ortalama, oynaklık, momentum veya RSI benzeri bir yöntemin ticari amaca uygunluğu veri ve amaç özelinde test edilmelidir. Finansal alım/satım sinyali mantığı ticari operasyonlara otomatik aktarılmaz. Özgün yöntemlerin keşfi SRE özel bilimsel araştırma ortamında kalır; terminal yalnız onaylanmış güvenli çıktı ve parametre aralığıyla çalışır.

## 9. Screener Universe — taramadan araştırma nesnesine

Tarama yalnızca tablo filtreleme değil, ölçülebilir araştırma sorusunun varlık evreni üzerinde değerlendirilmesidir. Kullanıcı kurgusal örnek olarak 'son 30 günde net satış büyümesi pozitif, katkı marjı düşmüş, en az 100 olgunlaşmış siparişi olan ürünler' koşulunu tanımlayabilir. Sistem her koşulun ölçüm dönemini, birimini, referans dönemini, hesaplama sürümünü ve kapsamını korur. Mantıksal AND/OR/NOT, zaman koşulları, çapraz boyut, yetkili indikatör ve ilgili olay koşulları güvenli ifade alanında araştırılır. Keyfi SQL/JS/Python, dosya erişimi veya özel model ağırlığına erişim yoktur.

Tarama sonucunda en az dört farklı anlam araştırılmalıdır: eşleşen, koşulu karşılamayan, veri yetersizliği nedeniyle değerlendirilemeyen, bilimsel kapsam dışı. Yetkisiz nesneler evrene hiç dahil edilmez ve adetleri ifşa edilmez. Metriklerin geçmişi farklı uzunluktaysa ortak bir sonuç karşılaştırması yanıltıcı olabilir. Kullanıcı neden listede bir ürünün bulunmadığını yetki sınırında inceleyebilir. Filtredeki null değer sessizce false veya true olmaz; üç değerli mantık ve tanımlı dışlama politikası görünür. Sıralama ve tie-break tekrar üretilebilir olmalıdır; ekonomik büyüklükle istatistiksel önem ayrı kalır.

Tarama tablosu, ısı haritası, dağılım, bağlı grafik veya ilişki görünümü göreve göre denenebilir. Bir sonuç setinden seçili ürün, müşteri kohortu, tesis veya pazar grubu MMX ve SU'ya aktarılabilir. Dinamik watchlist kuralları canlı güncellenebilir, fakat dondurulmuş liste üyeliği değişmez. Kaydedilmiş tarama şablonu ile gerçekleşmiş bir taramanın sonucu aynı şey değildir. Yeniden çalıştırmada yeni girenler, çıkanlar, eksik veriye düşenler ve tanım sürümü değişiklikleri ayrıştırılmalıdır. Paylaşılan şablon alıcıda kendi yetkili evreninde yeniden değerlendirilir; gönderenin sonuçlarına otomatik erişim vermez.

İstatistiksel araştırma taramalarında çok sayıda hipotezin denenmesi tesadüfi sinyal riskini artırır. BH veya diğer uygun yöntemlerin kullanım koşulları araştırılır; bağımlı hipotezlerde aynı kontrol garantisi varsayılmaz. Exploratory scan sonucu doğrulanmış fırsat değildir. Keşif ve onay verisi ayrılır, denenen hipotezler ve eşik değişiklikleri izlenir; geçmiş başarısız varlıklar evrenden kaybolmaz (survivorship bias). Basit iş kuralları istatistiksel hipotez testine dönüştürülmek zorunda değildir. Kullanıcı kanıt türünü görebilmeli, sistem koşulsuz başarı vaadi vermemeli.

## 10. Olaylar, gecikmeler, maruziyet ve ayrışmalar

İç olaylar (kampanya, fiyat değişimi, stok tükenmesi, ürün revizyonu, bakım) ile dış olaylar (kur, enerji, tedarik şoku, mevzuat, kültürel dönem) ayrı kaynaktan gelir. Olay katmanı ilgili varlık ve tarih aralığına göre seçilebilir. Grafiğe olay konması olayın sonuca neden olduğunu göstermez. Olayın bilinirlik zamanı geçmişteki karar simülasyonuna bağlanır. Müşterinin hassas özellikleri üzerinden bireysel psikolojik veya kültürel çıkarım yapılmaz; toplulaştırılmış, izinli ve uygun ölçümler kullanılır.

Kullanıcı bir maliyet sıçramasından ilgili tedarikçi, ambalaj, kur, taşıma ve marj araştırmalarına geçebilir. Sistem aritmetik bileşen, gözlenen korelasyon, ortak kaynak, tahmini etki, hipotez ve doğrulanmış nedensel etkiyi farklı görsel anlamlarla sunar. Nedensel yol için uygun model ve kanıt gereklidir. Doğrudan/dolaylı maruziyet, gecikme ve etkilenmeyen varlıklar görünür olur. Zaman serisi korelasyonu trend, mevsimsel yapı, veri revizyonu ve ortak olay nedeniyle yanıltıcı olabilir; gecikmeli korelasyon için test edilen lag aralığı, örneklem ve çoklu test koşulları kaydedilir.

Rejim değişimi veya kırılma sinyali bir hipotez veya doğrulanmış model çıktısı olarak işaretlenebilir. İşletmeye özgü etki modeli yoksa sadece ilgili ekonomik göstergenin gözlemi yapılır. ADX'e aktarımda olay olasılığı, önem, karar penceresi ve uygunluk ayrı kalır. Farklı piyasalardaki nominal büyümenin reel karşılaştırması uygun deflatör, baz dönem, kur ve sepet eşdeğerliği ile yapılır; genel TÜFE ürüne özel girdi maliyetinin yerine geçmez.

## 11. Historical Knowledge Gate — geçmişin bilimsel yeniden oynatımı

Geçmiş grafiği göstermek, o tarihteki bilgi setini yeniden kurmak değildir. Bir replay araştırmasının iki ayrı görünümü bulunabilir: bugünkü düzeltilmiş tarihsel gerçeklik ve o gün bilinen veriler. Kullanıcı bunlar arasında açık tercih yapabilmeli; bir replay modu canlı izleme değerleriyle sessizce karışmamalı. Geçmişte yayımlanmamış ekonomik revizyon, gelecekteki iade, bugün üretilmiş segment etiketi, sonradan değişen indikatör, güncel ürün listesi ve nihai kampanya maliyeti geçmiş kararın girdisi olamaz. Veri sağlayıcı geçmiş vintage saklamıyorsa yeniden üretilemeyen kısım açıkça işaretlenir.

Backtest, tarihi sırayla ilerleyen eğitim/değerlendirme, veri sızıntısı önleme, model seçim ve doğrulama ayrımı, gerçekçi işlem/operasyon maliyetleri ve geçmiş evren üyeliği gerektirir. Karşıolgusal strateji sonucunun geçerliliği nedensel model ve uygulanabilirlik varsayımlarına bağlıdır. Tarihte hiç denenmemiş bir fiyatın gerçek satış sonucu gözlemlenemez. Bir tarihsel stratejinin güzel grafiği gerçek gelecek performansı garantisi değildir. Terminal geçmişi bilimsel araştırma için açar; SU ve SRE ile ortak çalışır, ayrı bir bilimsel motor kurmak zorunda değildir.

## 12. Canlı çalışma, performans ve haklar

Canlı görünüm yeni veri geldiğinde güncellenebilir. Aynı anda çalışılan sabit araştırma veya onaylanmış karar sessizce değişmez. Gelen gecikmiş veri, düzeltme, yeni model sürümü, kaynak geri çekmesi ve hesaplama başarısızlığı farklı olaylardır. Yeni bir hesaplama eski sorgunun sonucuyla yarıştığında yanlış bağlama ait yanıt kullanılmaz. Kullanıcı bir sorguyu durdurduğunda ekran durması ile sunucu işinin gerçekten iptal edilmesi birbirinden ayrılır. Son başarılı değer stale etiketiyle korunabilir; yeni değer üretilemediğinde sıfır veya sahte interpolasyon verilmez.

Performans için görünür veri aralığı, çoklu çözünürlük, sonuç paylaşımı, kaynak bütçesi, artımlı hesaplama ve iptal araştırılır. Render düzeyindeki örnekleme matematiksel analiz verisi değildir. Bir milyon örnekten 2.000 nokta çizmek kullanıcıya 2.000 gerçek gözlem olduğu anlamına gelmemeli. Örnekleme kritik uç değerleri, boşlukları ve olay işaretlerini koruyabiliyor mu test edilir. Tam veri toplamları, istatistik ve uyarı koşulları güvenli sunucu hesaplamalarından gelir. Farklı çözünürlüklerde görsel yeniden çizim metriği değiştirmemelidir. Gecikme, veri tazeliği, hesaplama süresi ve çizim süresi ayrı ölçülür. Limit dolduğunda kullanıcıya kapsamı daraltma, özet inceleme veya yetkili uzun çalıştırma seçenekleri sunulabilir; doğruluğu düşürmek gizli optimizasyon değildir.

Tenant, yetki ve veri kaynağı politikaları arama önerisi, cache, çalışma alanı paylaşımı, filtre sayıları, tablo/tooltip, grafik bağlantısı, export, log ve hesaplama sonucuna uygulanır. Özel IP sadece sunucuda çalışır; JavaScript, WASM, shader, kaynak haritası, hata metni veya API üzerinden korunmuş formül taşınmaz. Grafik kütüphanesinde kodu kullanıcıya görünmez yapmak IP koruması değildir. Serbest sorgularla özel modelin taklit edilmesi veya küçük kohortların fark alarak belirlenmesi tehdit modeline alınır. Tenant'a özel hesaplama bütçeleri ve bağımlılık anahtarları kontrol edilir. Genel dış veri ortak kullanılabilir; özel etki sonuçları veya iş verileri otomatik ortak cache'e alınmaz.

Erişilebilir profesyonel terminal yalnız mouse ve renk tabanlı olmamalıdır. Klavyeyle varlık/ölçü seçimi, odak, görünüm navigasyonu, zaman aralığı, not ve geri alma; grafik değerlerine tablo veya erişilebilir metin erişimi; renk dışı durum etiketleri; hareket azaltma; farklı ekran yoğunlukları ve ölçekler araştırılır. Kullanıcıya özgü düzen kaydedilebilir fakat ilk ekran uzman olmayan kişiye tüm atölyeyi zorla yüklemez. Komut paleti deterministik eylem araması olarak araştırılabilir; AI sohbeti veya doğal dil ajanı zorunluluğu oluşturmaz. Kültürel dil, sayı, para birimi, tarih ve erişilebilirlik biçimleri kullanıcı bağlamına göre uyarlanır; hesaplama semantiği değişmez.

## 13. Atölyeler arası çift yönlü geçişler

| Terminalde başlangıç | Taşınan nesne | Hedef ve geri dönüş |
|---|---|---|
| Maliyet/kârlılık ayrışması | Varlık seti, zaman, metrik sürümü, payda, aritmetik fark | MMX ayrıştırma; SU alternatif maliyet dünyası; sonuç terminalde koşullu seri |
| Ödeme/indirim davranışı | İzinli kohort, teklif, dönüşüm ve nihai katkı | CBP ve SU; doğrulanmış deney sonucu yeni kanıt katmanı |
| Ürün başarı sinyali | Ürün, özellik, karşı örnek, pazar ve dönem | RDL konsept/kurtarma; prototip sonucu gerçek ölçüm katmanı |
| Gecikmeli makro etki | Olay, vintage, maruziyet, ilişki türü | SRE alternatif hipotez; ADX doğrulanmış uyarı ve karar zamanı |
| Kritik kapasite değişimi | Tesis/makine seti, zaman, birim ve veri kapsamı | SU stres, RDL süreç iyileştirme, ADX karar |
| Özgün indikatör çelişkisi | Güvenli model açıklaması ve kanıt sınırı | SRE yeniden inceleme; onaylı revizyon terminalde karşılaştırılabilir |
| Tarama sonucu | Şablon, parametre, üyelik, sürüm ve haklar | D-017 kayıt, ADX watch, SU senaryo; sonuçlar ayrı nesne olarak döner |

Ortak bağlam sözleşmesi her geçişte tenant/organizasyon, yetki, nesne kimliği, tarih, veri ve metrik/model sürümü, birim, filtre, epistemik durum, izinli kanıt ve hedef/kısıtları taşır. Hedef atölye uygunluk kontrolünü yeniden yapar. Paylaşılan görünüme otomatik yazma yoktur; kaydedilmiş araştırmanın üstüne yazmak yerine yeni sürüm veya dal oluşturulur. Dönüş bağlantıları kullanıcının önceki araştırma bağlamını bulabilmesini sağlar. Yetki değişikliğinde artık erişilemeyen içeriğe tekrar erişim verilmez.

## 14. Sentetik kabul vakaları ve sayısal oracle

Tüm sayılar örnek amaçlıdır. Gerçek piyasa, gerçek müşteri veya doğrulanmış indikatör sonucu değildir. Açık aritmetik örnekleri özel IP içermez. Bu örneklerin amacı kullanıcı deneyiminin doğru semantiği korumasıdır.

### 14.1 sentetik vaka — ciro ve kârlılık ayrışması

MMX §13.1 ve SU §12.1 referansında 10.000 gönderim, %10 iade, 500 TL fiyat, net gelir 4.500.000 TL, %3 komisyon, 400.000 TL reklam ve iade başına 40 TL ek gider. İade edilen ürünler tekrar satılabilir. Üretim/ambalaj/kargo 220/30/50 TL'den 242/45/60 TL'ye çıkar. Katkı 1.145.000 → 697.000 TL; fark -448.000 TL (-%39,1266). Marj %25,4444 → %15,4889; -9,9556 yüzde puan. Gelir sabitken marj düşer. Üretim -198.000, ambalaj -150.000, kargo -100.000. Grafik bunları ayrı gösterir, politika olayının nedensel etkisi olarak etiketlemez. SU hedefi 1.000.000 TL ve RDL ambalaj dalına geçilebilir; sentetik gelecek gerçek finans verisine yazılmaz.

### 14.2 Screener ve kapsamın eksiksizliği

Aşağıdaki bağımsız sentetik evren, önceki G-100 şok senaryosunu değiştirmez. Kural: satış büyümesi > %0 AND katkı marjı değişimi < 0 yüzde puan AND olgunlaşmış sipariş >= 100. Her ölçüm aynı tanımlı dönem ve baz kullanır.

| Ürün | Satış büyümesi % | Marj farkı pp | Sipariş | Sonuç |
|---|---:|---:|---:|---|
| A | 12 | -4 | 250 | Eşleşti |
| B | 8 | 2 | 190 | Eşleşmedi |
| C | 20 | -3 | 80 | Eşleşmedi |
| D | 5 | bilinmiyor | 160 | Değerlendirilemedi |
| E | -5 | -2 | 300 | Eşleşmedi |
| F | 9 | -1 | 100 | Eşleşti |

Altı yetkili nesneden 5 değerlendirilebilir (%83,3333); 2 eşleşme, 3 eşleşmeme, 1 bilinmeyen. Eşleşme oranı değerlendirilenler içinde %40, tüm evren içinde %33,3333; farklı paydalar açıkça adlandırılır. C ve F eşik testidir; D sıfır marj değişimi olarak yorumlanamaz. Sonraki taramada D'nin verisi gelirse durum farkı görünür. Yetkisiz yedinci nesne eklenirse tüm metinler, sayımlar, export ve hata mesajları yine sadece altı izinli nesneyi yansıtmalıdır.

### 14.3 Zaman, revizyon ve normalizasyon

Sentetik endeks Ekim referans dönemi için 5 Kasım'da 110 yayımlanır, 20 Kasım'da 104 olarak düzeltilir. 10 Kasım replay'i 110; 25 Kasım görünümü 104 alır. Güncel tarihsel görünümde iki değer ve yayın tarihleri karşılaştırılabilir. 100 bazına göre artış ilk bilgide %10, revizyonda %4'tür. 6 yüzde puan revizyon farkı, Ekim içinde yeni bir fiziksel olayın gerçekleştiğini göstermez. İlk yayımlanma arşivi yoksa replay eksik olarak işaretlenir. Gerçek ALFRED serisi değildir; bilgi zamanı oracle'ıdır.

Karşılaştırma örneği: satış geliri 200.000 → 230.000, katkı 50.000 → 45.000 TL. Baz 100 endeksleri 115 ve 90 olur. Mutlak değerler ve değişim %15/-%10 ayrı tutulur. Ortak bazdan grafik çizmek iki büyüklüğün aynı olduğu anlamına gelmez. Baz 0 olursa indeks üretilmez. Nominal/reel örneğinde 115 nominal indeks ve 110 uygun fiyat deflatörüyle reel 104,5455 (yaklaşık %4,55 büyüme); yalnız aynı kapsam ve baz için.

### 14.4 Tarama ve tesadüfi keşif

Beş bağımsız sentetik p-değeri 0,005; 0,015; 0,04; 0,08; 0,20. BH q=0,05 eşikleri 0,01; 0,02; 0,03; 0,04; 0,05. En büyük uygun sıra 2; ilk iki hipotez reddedilir. Ham p<0,05 ile üçünün seçilmesiyle aynı değildir. Bu örnek yöntem aritmetiğini sınar; gerçek ticari etkiyi, nedenselliği veya her bağımlılık yapısında FDR garantisini kanıtlamaz. Kullanıcı analiz aileleri ve test sayısı korunmadan tekrarlı taramayla doğrulama yapmış sayılmaz. Sadece deterministik ticari filtre kullanılan §14.2'ye p-değeri uygulanmaz.

### 14.5 Örnekleme ve üretim/hizmet

Sentetik zaman serisi [10, 10, 100, 10, 10] toplamı 140, ortalaması 28, maksimumu 100. Görüntü için yalnız ilk/son [10, 10] seçilirse pik kaybolur. Tam seri maksimumu ve uyarı değerlendirmesi 100 kalmalı; grafik örnekleme algoritmasının performansı ayrı ölçülmeli. Enerji örneği MMX §13.4: A vardiyası 120 kWh/60 onaylı parça, B vardiyası 180/30; toplam 300/90=3,3333 kWh/parça, 4 değil. İmalat terminalinde kullanıcı uygun enerji, kalite ve kapasite perspektiflerini inceleyebilir; reklam ROAS'ı veri olmadığı için sunulmaz. Excel yüklemesinde doğrulanmamış veri statüsü korunur; canlı entegrasyon zorunlu değildir.

## 15. Teknik araştırma ve özgün altyapı sınırı

| Aday / yaklaşım | Kanıtlanan özellik | Karşılaştırmalı araştırma ve sınır |
|---|---|---|
| TradingView Lightweight Charts | Finansal grafikler, Apache 2.0 lisans kaydı | Ticari veri semantiği, atıf/NOTICE, erişilebilirlik, genişletme ve özel render PoC. Advanced Charts ile aynı lisans değildir. |
| TradingView Advanced Charts/Trading Platform | Özel veri ve JS indikatör API'si; bazı site işlevleri kütüphanede yok | Kapalı SaaS kullanım şartları, ticari lisans, özelleştirme; özel formül istemcide hesaplanamaz. |
| Vega | Sinyal tabanlı reaktif etkileşim | Ortak nesne/bağlam ile koordinasyon, yoğun veri ve özel etkileşimler. |
| tsdownsample / MinMaxLTTB | Görsel zaman serisi örnekleme | Pik/boşluk/olay korunumu, ham veriye erişim, eşzamanlı sorgu ve CPU maliyeti. |
| Canvas/SVG/WebGPU ve özel renderer | WebGPU GPU tabanlı çizim API'si; cihaz uygunluğu gerektirir | Semantik zoom, yoğun ağ/seri, hit testing, klavye ve alternatif tablo, cihaz fallback. |
| Ortak özel bilimsel etkileşim katmanı | C: projeye özgü hipotez | Nesne aktarımı, canlı/sabit durum, bilimsel cursor, screener kapsaması ve vintage. Mevcut grafik kütüphaneleriyle birleştirme veya kendi mekanizması. |

Kütüphane seçiminde lisans türü tek başına yeterli değildir: sürüm, bağımlılık lisansları, NOTICE/atıf, ticari SaaS ve dağıtım koşulları, veri sağlayıcı hakları ve bakım maliyeti ayrı incelenir. Bu belgede kod çalıştırılmadı ve lisans hukuk denetimi yapılmadı. PoC adayları kesin seçim değildir. Teknik performans ve özgün deneyim araştırması sonraki `SCIENTIFIC-INTERACTION-AND-RENDERING.md` kapsamında derinleştirilebilir. Render API'si yalnız yetkilendirilmiş çıktı kullanır; GPU shader'ına özel bilimsel algoritma konmaz. Gerektiğinde özgün bileşen geliştirilir ancak tekrar kullanım engellenmez.

## 16. Kabul testleri — taslak, uygulamada henüz çalıştırılmadı

| Test | Yetenek | Girdi / beklenen davranış |
|---|---|---|
| PTE-T01 | PTE-01 | Ürün ve makine nesnesi açıldığında uygun ölçüler farklı; ilgisiz ROAS zorlanmaz. |
| PTE-T02 | PTE-02 | Bir varlıktan farklı görünüme geçişte tenant, tarih, grain ve veri sürümü korunur. |
| PTE-T03 | PTE-03 | Kullanıcı görünüm düzenini değiştirdiğinde araştırma seçimleri değişmez; geri açılır. |
| PTE-T04 | PTE-04 | Bağlı ve bağımsız iki görünüm seçimi kullanıcı denetiminde güncellenir. |
| PTE-T05 | PTE-05 | Günlük ve saatlik değer aynı cursor zamanında ayrı çözünürlük/boşluk gösterir. |
| PTE-T06 | PTE-06 | Mali ay sınırı, UTC ve yerel saat dönüşümü tutarlı; tekrarlanan saatler kaybolmaz. |
| PTE-T07 | PTE-07 | Örneklenen görünümde eksik veri sıfıra dönüşmez; tam veri erişimi güvenli. |
| PTE-T08 | PTE-08 | §14.3 baz 100 değerleri 115 ve 90; baz 0 engellenir; reel ve nominal ayrı. |
| PTE-T09 | PTE-09 | Farklı birimler, aralık türleri, negatif log değerleri ve senaryo durumu yanlış gösterilmez. |
| PTE-T10 | PTE-10 | Veri yeterli ama yetki/model uygunluğu yoksa indikatör çalışmaz; güvenli açıklama. |
| PTE-T11 | PTE-11 | İndikatör sürümü değiştiğinde eski araştırma referansı korunur. |
| PTE-T12 | PTE-12 | Ortak kaynaklı iki indikatör bağımsız kanıt sayılmaz, geçersiz birim bileşimi reddedilir. |
| PTE-T13 | PTE-13 | §14.1 katkı düşüşü 448.000 TL, marj -9,9556 pp; tek skorla maskelenmez. |
| PTE-T14 | PTE-14 | Lag değişikliği kayıtlı; trend ve mevsimsellik, çoklu test uyarısı; nedensellik iddiası yok. |
| PTE-T15 | PTE-15 | Olay ve yayın zamanı ayrılır; maruziyet yoksa doğrudan etki hesaplanmaz. |
| PTE-T16 | PTE-16 | Matris geçişinde çapraz kesişim için yeterli veri yoksa uydurulmaz. |
| PTE-T17 | PTE-17 | Kreatif–sipariş ilişkisi atıf ise gözlenmiş nedensel etki diye gösterilmez. |
| PTE-T18 | PTE-18 | Altı yetkili varlıkla tarama evreni doğru; izinsiz nesne yok. |
| PTE-T19 | PTE-19 | Özel kuralda birim doğrulama, parametre ve sürüm; keyfi kod reddedilir. |
| PTE-T20 | PTE-20 | §14.2 iki eşleşme, üç eşleşmeme, bir bilinmeyen; farklı paydalar açıklanır. |
| PTE-T21 | PTE-21 | §14.4 BH örneği iki ret; deneysel sinyal ile doğrulanmış bulgu ayrı. |
| PTE-T22 | PTE-22 | Dinamik liste güncellenir; dondurulmuş üyelik değişmez; paylaşım hakları uygulanır. |
| PTE-T23 | PTE-23 | Tekrarlanan sinyal ADX'e doğru kimlik/sürümle taşınır; işlem yapılmaz. |
| PTE-T24 | PTE-24 | §14.3 10 Kasım=110, 25 Kasım=104; gelecekteki bilgi replay'de yok. |
| PTE-T25 | PTE-25 | Sonradan oluşan ürün evreni, veri ve hedefler geçmiş doğrulamaya sızmaz. |
| PTE-T26 | PTE-26 | SU'ya hedef/bağlam aktarılır; koşullu sonuç finansal gözlem yerine yazılmaz. |
| PTE-T27 | PTE-27 | RDL'ye ürün sürümü ve hipotez aktarılır; prototip sonucu ayrı statüyle döner. |
| PTE-T28 | PTE-28 | Kaynak geri çekmesi ve model çelişkisi SRE araştırmasına aktarılır; eski sonuç korunur. |
| PTE-T29 | PTE-29 | Karar ve gözlem ayrı; önlenmiş olay otomatik tasarruf kanıtı sayılmaz. |
| PTE-T30 | PTE-30 | Gecikmiş yanıt aktif bağlamı bozmaz; stale ve frozen durum açık. |
| PTE-T31 | PTE-31 | Not, seçim ve sürüm paylaşımında çakışma ve hak kontrolü; ekipçe geri izlenebilir. |
| PTE-T32 | PTE-32 | Klavye, odak, tablo alternatifi ve renk dışı durumlarla görev tamamlanabilir. |
| PTE-T33 | PTE-33 | §14.5 maksimum 100, toplam 140 korunur; yük altında tenant izolasyonu ve doğru sonuç. |
| PTE-T34 | PTE-34 | Tarayıcı, API, export, log, cache ve fark sorgularında özel formül/izinsiz veri yok. |
| PTE-T35 | PTE-35 | Şablon izinli yeni evrende çalışır; snapshot ve export sürümü/bağlamı korur. |
| PTE-T36 | PTE-36 | Yeni onaylı model yalnız uygun nesne, veri, sürüm ve yetki kapsamında keşfedilir. |

Bu kabul testleri gereksinim hipotezlerini sınamak içindir. Sayısal oracle ayrı hesaplanabilir; kullanıcı deneyimi başarıları, performans, güvenlik ve uyumluluk henüz ölçülmemiştir.

## 17. UX araştırma, PoC ve karar kapıları

Karşılaştırma önerisi: A = koordineli profesyonel grafik ve tarama yüzeyi; B = bilimsel nesne ve ilişki ağı merkezli araştırma yüzeyi; C = iki yaklaşımın bağlama göre birleştirildiği hibrit çalışma ortamı. Aynı görevler, aynı sentetik veri ve aynı izinler kullanılmalıdır. Hangi prototipin iyi olduğunu önceden belirlemiyoruz. Uzman finans/analitik, üretim uzmanı, yönetici ve daha az deneyimli kullanıcıların farklı görevleri dengeli atanır; öğrenme ve sıralama etkisi dikkate alınır. Uygun örneklem, deney protokolü ve analiz planı SRE ile belirlenir.

Görevler: ciro–kâr ayrışmasının nedenini aritmetik olarak bulma; taramayı oluşturup eksik veriyi fark etme; geçmişte bilinen revizyonu yeniden oynatma; olay korelasyonunu nedensellikten ayırma; özel indikatör uygunluğunu anlama; seçili setten SU/RDL araştırması oluşturma; yanlış filtreyi geri alma; klavyeyle aynı görevi tamamlama. Güvenlikte rol değişimi, tenant geçişi, eski bağlantı, cache, export ve bağımlı sonuç testleri ayrı yürütülür.

| Ölçüm | Nasıl doğrulanır |
|---|---|
| Bilimsel yorum doğruluğu | Oracle görevlerinde payda, birim, zaman, hipotez, olasılık ve gerçek/koşullu ayrım hata sayısı. |
| Görev başarısı ve süre | Hedefe doğru ulaşan kullanıcılar, tamamlanma süresi, gereksiz adımlar ve geri dönüşler. |
| Bağlam sürekliliği | Atölye geçişlerinde kaybolan veya yanlış değişen seçimlerin sayısı. |
| Bilişsel yük | Uygun deney tasarımında NASA-TLX (LEX referansı) veya eşdeğer yöntem; görev başarısıyla birlikte. |
| Keşfedilebilirlik | Yardım olmadan uygun yeteneği bulma ve koşul anlamı. |
| Erişilebilirlik | WCAG 2.2 hedefleri ve yardımcı teknoloji/klavye manuel görevleri. |
| Performans | Aynı veri seti ve cihazda ilk anlamlı görünüm, giriş gecikmesi p50/p95, sorgu/çizim süreleri, bellek, ağ ve kaynak maliyeti. |
| Görsel sadakat | Örnekleme öncesi/sonrası kritik pik, boşluk, zaman ve olayların korunması. |
| Güvenlik | Yetkisiz erişim, türetilmiş sızıntı, özel IP, tenant kaynak etkisi. |
| Yeniden üretilebilirlik | Aynı sürüm, vintage ve bağlamla aynı oracle; değişmiş veri açık fark üretir. |

Karar kapıları: (1) kaynak ve ölçüm sözleşmesi; (2) görev/UX prototipleri; (3) performans, IP ve tenant izolasyon PoC; (4) bilimsel doğruluk ve kullanıcı kabul kriteri; (5) onaylı ADR ve aşamalı uygulama. Ölçüm hedefleri gerçek kullanıcı profili, veri hacmi, cihaz ve bütçe ile keşifte belirlenir. Hız uğruna ölçüm doğruluğu veya erişim hakları düşürülmez. Terminalin bütün ileri yetenekleri MVP zorunluluğu değildir.

## 18. Referans kayıtları ve bilgi tabanı

Erişim/arama tarihi 26.11.2026. Aşağıda bu turda bulunan resmî dokümantasyon/akademik kayıtlar verilmiştir. Sürüm ve lisansları uygulama öncesi yeniden kontrol edilmelidir. Ürünlerin site ve kütüphane işlevleri ayrıdır.

| ID | Tür | Kaynak ve bağlantı | Desteklediği bölüm |
|---|---|---|---|
| PTE-R01 | A | Heer & Shneiderman (2012), [Interactive Dynamics for Visual Analysis](https://idl.uw.edu/papers/interactive-dynamics), DOI 10.1145/2133416.2146416 | §3,4,6,17 |
| PTE-R02 | B | TradingView, [Chart layout synchronization](https://www.tradingview.com/support/solutions/43000629992-how-to-sync-the-charts-of-my-layout/) | §3,7 |
| PTE-R03 | B | TradingView, [Custom screen templates](https://www.tradingview.com/support/solutions/43000718804-how-to-create-save-and-update-a-custom-screen/) | §3,9 |
| PTE-R04 | B | TradingView, [Bar Replay](https://www.tradingview.com/support/solutions/43000712747-bar-replay-how-and-why-to-test-a-strategy-in-the-past/) | §3,11 |
| PTE-R05 | B | TradingView, [Indicators documentation](https://www.tradingview.com/charting-library-docs/latest/ui_elements/indicators/) | §3,8,15 |
| PTE-R06 | B | Bloomberg, [Terminal](https://professional.bloomberg.com/products/bloomberg-terminal/) | §3,4 |
| PTE-R07 | B | Palantir, [Analytics overview](https://www.palantir.com/docs/foundry/analytics/overview) | §3,4,13 |
| PTE-R08 | B | Palantir, [Use time series in Foundry](https://www.palantir.com/docs/foundry/time-series/time-series-usage) | §3,7 |
| PTE-R09 | B | Federal Reserve Bank of St. Louis, [Real-time periods](https://fred.stlouisfed.org/docs/api/fred/realtime_period.html) | §3,11 |
| PTE-R10 | B | Federal Reserve Bank of St. Louis, [ALFRED](https://fred.stlouisfed.org/docs/api/fred/alfred.html) | §3,11,14 |
| PTE-R11 | A | Hyndman & Athanasopoulos, FPP3 (3rd ed.), [Time series decomposition](https://otexts.com/fpp3/decomposition.html) | §3,8,10 |
| PTE-R12 | A | Hyndman & Athanasopoulos, FPP3, [Forecaster's toolbox, time series cross-validation](https://otexts.com/fpp3/toolbox.html) | §3,11 |
| PTE-R13 | B | NIST/SEMATECH, [Autocorrelation](https://itl.nist.gov/div898/handbook/eda/section3/eda35c.htm) | §3,10 |
| PTE-R14 | A | Benjamini & Hochberg (1995), [Controlling the False Discovery Rate](https://doi.org/10.1111/j.2517-6161.1995.tb02031.x) | §3,9,14 |
| PTE-R15 | B | Vega, [Signals](https://vega.github.io/vega/docs/signals/) | §3,15 |
| PTE-R16 | B | predict-idlab, [tsdownsample](https://github.com/predict-idlab/tsdownsample) | §3,12,15 |
| PTE-R17 | B | TradingView, [Lightweight Charts repository and license](https://github.com/tradingview/lightweight-charts) | §3,15 |
| PTE-R18 | B | TradingView, [Advanced Charts FAQ](https://my.tradingview.com/charting-library-docs/latest/getting_started/Frequently-Asked-Questions/) | §3,15 |
| PTE-R19 | B | MDN, [WebGPU API](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) | §3,15 |
| PTE-R20 | B | W3C, [WCAG 2.2](https://www.w3.org/TR/wcag/) | §3,12,17 |

Bu belge proje kökünde tutulur ve `INDEX.md` üzerinden profesyonel terminal deneyimi keşif girdisi olarak erişilir:

```markdown
- [PROFESSIONAL-TERMINAL-EXPERIENCE.md](PROFESSIONAL-TERMINAL-EXPERIENCE.md) — Bilimsel profesyonel terminal, çoklu varlık ve grafik, özgün indikatör, dinamik tarama, point-in-time replay, olay/kanıt ve atölye bağlantıları.
```

Sonraki çalışma: [UNIFIED-WORKSPACE-EXPERIENCE.md](UNIFIED-WORKSPACE-EXPERIENCE.md) — tüm çalışma alanlarında ortak araştırma, bağlam, ekip etkileşimi, rol, izin, bildirim, kişiselleştirme, kayıt ve güvenli paylaşım deneyimi. Bu belge kapsamında kesin menü, UI tasarımı, altyapı seçimi veya üretim kararı alınmamıştır. PTE kimlikleri keşif kayıtlarıdır; atomik gereksinim denetiminde mevcut LEX/MMX/SU/RDL/SRE/ADX yetenekleriyle birleştirilmelidir. Belgenin yazılması ürünün geliştirilmesi veya bilimsel yöntemlerin kendi verimizde doğrulanması anlamına gelmez.
