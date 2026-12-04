---
id: EXP-LIVING-001
version: 0.1.0
status: discovery-proposal
language: tr-TR
date: 2026-11-26
---
# Living Scientific Experience Architecture

> **Belge kartı** · Durum: keşif adayı ([sözlük](../INDEX.md#belge-durumu)) · Okuma katmanı: P 6, Y 2, U 16 aday · Ortak yetenekler: [OY-05](../CAPABILITY-MAP.md#oy-05) [OY-06](../CAPABILITY-MAP.md#oy-06) [OY-10](../CAPABILITY-MAP.md#oy-10) [OY-11](../CAPABILITY-MAP.md#oy-11) [OY-12](../CAPABILITY-MAP.md#oy-12) [OY-20](../CAPABILITY-MAP.md#oy-20) [OY-21](../CAPABILITY-MAP.md#oy-21) [OY-24](../CAPABILITY-MAP.md#oy-24) [OY-26](../CAPABILITY-MAP.md#oy-26) [OY-27](../CAPABILITY-MAP.md#oy-27) [OY-28](../CAPABILITY-MAP.md#oy-28) [OY-36](../CAPABILITY-MAP.md#oy-36) [OY-42](../CAPABILITY-MAP.md#oy-42) [OY-43](../CAPABILITY-MAP.md#oy-43) [OY-44](../CAPABILITY-MAP.md#oy-44) [OY-45](../CAPABILITY-MAP.md#oy-45)
> Bilimsel nesne, bağlam sürekliliği, bağlı görünüm ve atölye deneyimi adayları (LEX).

## 1. Amaç, kapsam ve karar sınırı

Bu belge, sektörden bağımsız bilimsel zekâ ekosisteminin kullanıcıya nasıl dışa vurulması gerektiğini araştırır. İlk öncelik Simulation Universe ve Innovation & R&D Laboratory deneyimleridir; metrik, matris, araştırma, erken uyarı, karar, terminal, ekip ve özel çalışma alanları aynı prensiplerden faydalanabilir. Bu bir ekran spesifikasyonu, frontend mimarisi ADR'si, tasarım sistemi, kesin menü ağacı, kütüphane seçimi veya geliştirme emri değildir. Çalışma adları ürün/marka adı değildir. Kullanıcı tarafından istenen büyük bilimsel atölye deneyimi hedefi korunur; önerilen etkileşim mekanikleri ve teknik adaylar bağımsız keşif ve deneylerle sınanır.

**Temel hipotez:** kullanıcı arka plandaki bilimsel sistemlerin çıktılarının pasif tüketicisi değil, yetkili bilimsel nesnelerle doğrudan çalışabilen araştırmacı olmalıdır. Bir analiz, simülasyon, Ar-Ge ve karar çalışmasına dönüşebilmeli; veri, bağlam, kanıt, sürüm ve belirsizlik zinciri korunmalıdır. Yaşayan sistem metaforu biyolojik beyin modeli iddiası değildir. Canlılık rastgele hareket, yoğun animasyon, her an değişen yerleşim, sınırsız otomasyon veya sürekli hesaplama anlamına gelmez. Anlamlı durum değişimleri görünür olmalı, kullanıcı kontrolü ve bilimsel tekrarlanabilirlik korunmalıdır.

Kullanıcıya AI sohbeti/ajan sohbeti sunulmaz (D-013); arka plan orkestrasyonu ve deterministik hesaplamalar ayrıdır. Kullanıcı özel bilimsel formüllere, katsayı ve algoritmalara erişim kazanmaz; standart metrikler ve yetkili kendi finansal kayıtları denetlenebilir kalır (SRC-187–202, D-010). Bağlantı yokken dosya ve manuel veri ile araştırma mümkündür; sentetik, tahmini ve gerçek veriler ayrı tutulur. Varsayılan entegrasyon read-only sınırı korunur. Ürün production geçişi işletmenin uzman onayı ve harici sistemleri üzerinden yürür.

## 2. Mevcut bilgi tabanı ile izlenebilirlik

Aşağıdaki eşleştirme, PROJECT_DISCOVERY_V0_3 içindeki 14 sabit kaynak kopyası, politika belgeleri ve yeni araştırma belgelerinin ilgili bölümlerine dayanır. 64 özgün UX bölümünün tüm atomik gereksinimlerine yeni bir kabul testi atandığı iddia edilmez; bu üst seviye kapsam eşlemesidir.

| Mevcut kaynak | Korunan ilke | Bu belgenin genişletme alanı |
|---|---|---|
| [SRC-163–186](../sources/08-kullanici-deneyimi.md) | Progressive disclosure, bağlamsal açıklama, güven durumu, erişilebilirlik, bağımsız UX keşfi | Nesne merkezli araştırma, bağlam geçişleri ve semantik yakınlaşma |
| [SRC-203–222](../sources/10-analitik-deneyim.md) | Metrik hiyerarşisi, ortak analitik etkileşim, zaman, veri yoğunluğu, performans | Bağlı görünümler, bilimsel durum senkronizasyonu, araştırma geçmişi |
| [SRC-223–242](../sources/11-ticari-analiz-terminali.md) | Varlık analizi, grafikler, indikatör, screener, strateji lab, olay ve sinyal | Atölye ve terminal arasındaki ortak nesne sözleşmesi |
| [SRC-187–202](../sources/09-fikri-mulkiyet-korumasi.md) | Korunan bilimsel IP | Kullanıcıya güvenli açıklama izdüşümü; client'ta özel model yok |
| [SRC-243–268](../sources/12-enterprise-guvenlik-ve-davranis.md) | Tenant izolasyonu, roller, iletişim, iş birliği | Paylaşılan araştırma, seçim ve kanıtların yetki sınırları |
| [SRC-269–293](../sources/13-ekosistem-yonetisimi.md) | Epistemik statü, veri sürümü, araştırma yönetişimi | Görünen statülerin güvenilirliği ve geçmişin yeniden üretimi |
| [CUSTOM-ANALYTICS-AND-SIMULATION](CUSTOM-ANALYTICS-AND-SIMULATION.md) | Özel metrik, filtre, şablon ve senaryo | Aynı nesnenin atölyeler arasında güvenli kullanımı |
| [ENTERPRISE-ECOSYSTEM-INTEGRATION](ENTERPRISE-ECOSYSTEM-INTEGRATION.md) | Özel varlıklar, veri akışları, sektörel kapsam | E-ticaret dışı atölye ve özel nesne deneyimi |
| [HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT](HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md) | Dataset, senaryo, registry, yaşam döngüleri | Atölyede veri, deney ve sonuç geçişleri |
| [ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION](ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md) | Çok disiplinli Ar-Ge, ürün kurtarma, etki yayılımı | Değişiklik ve yan etki keşfi, konsept soy ağacı |
| [ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION](ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION.md) | Erken uyarı, karar zamanı, olasılık | Uyarıdan araştırmaya geçiş ve karar penceresi |
| [SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE](SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md) | Öz-eleştiri, deney, strateji, kontrollü yetenek evrimi | Karşı kanıt, model ayrılığı, karar değişikliği deneyimi |
| [CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE](CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE.md) | Dinamik kültür, tercih ve artımlı etki | Yerel bağlam değiştirildiğinde anlamlı model ve veri değişimi |
| [AI-AGENT-POLICY](../AI-AGENT-POLICY.md) | Chatbot ve ajan sohbeti kapsam dışı | Nesne tabanlı, konuşma dışı araştırma araçları |

## 3. Bilimsel araştırma temeli

Kanıt türü A: akademik araştırma, B: resmî standart/teknik dokümantasyon, C: projemize özgü henüz doğrulanmamış deneyim hipotezi, D: kendi kullanıcı deneyimizde ölçülmüş sonuç. Bu belge A/B/C içerir, D içermez. Kaynakların başlık, özet ve erişilebilir web dokümantasyonu incelendi; tüm yayınlar tam metin olarak yeniden değerlendirilmedi. Aşağıdaki uygulama fikirleri kaynakların doğrudan önerdiği ürün özellikleri değil, C kategorisi sentezleridir.

| Bilimsel temel | Kaynağın desteklediği yaklaşım | Uygulama araştırması | Sınır |
|---|---|---|---|
| Direct manipulation [LEX-R01] | Nesnelerin sürekli görünürlüğü ve geri alınabilir etkileşim | Senaryo değişkeni, metrik ve kısıt üzerinde doğrudan işlem | Üretim verisine doğrudan yazma anlamına gelmez |
| Information seeking [LEX-R02] | Genel görünüm, filtreleme, ayrıntı, ilişki ve geçmiş | Analizden kanıta, gerektiğinde kanıttan genel görünüme geçiş | Her görev için overview-first zorunlu değil |
| Semantic zoom [LEX-R03] | Ölçek değişince temsilin değişebilmesi | Şirket → problem → metrik → etken → kanıt | Salt büyütme, görünmez yetki yükseltme veya zorunlu canvas değil |
| Interactive visual analysis [LEX-R04] | Veri/görünüm tanımı, manipülasyon, süreç ve provenance | Seçimlerin bağlı görünümde anlamlı etkisi, araştırma geçmişi | Etkileşimler nedensel sonuç üretmez |
| Information foraging [LEX-R05] | Bilgiye erişim davranışının maliyet ve faydayla incelenmesi | İlişkili kanıt, bilgi açığı ve daha değerli araştırma yolu | Tıklama sayısının tek başına başarı sayılması değil |
| Distributed cognition [LEX-R06] | Bilişin insan, araç ve çevreye dağılımının incelenmesi | Ortak araştırma defteri, ekip rolleri, kalıcı nesneler | Uygulamanın insan beynini modellediği iddiası değil |
| Mixed initiative [LEX-R07] | Otomasyon ile doğrudan kullanıcı kontrolünün birleştirilmesi | Sistem ilişkili araştırma adaylarını sunar, kullanıcı kapsamı seçer | Chatbot, gizli eylem veya kontrolsüz ajan yetkisi değil |
| Computational steering [LEX-R08] | Çalışan bilimsel hesaplamaya etkileşimli müdahale | Uygun modelde ara sonuç, durdurma, parametre değişikliği, checkpoint | Her solver canlı değişiklik desteklemez; gerektiğinde yeni çalışma |
| Nested visualization model [LEX-R09] | Domain, veri/görev soyutlaması, görsel kodlama, algoritma ayrı doğrulanır | Önce araştırma problemi, sonra temsil ve renderer | Görsel kalitenin bilimsel doğruluk yerine geçmemesi |
| Uncertainty visualization [LEX-R10] | Belirsizliği göstermeme nedenlerinin araştırılması | Tahmin aralığı, veri açığı, alternatif açıklama, model ayrılığı | Rastgele skor ve yanlış kesinlik yok |
| WCAG 2.2 [LEX-R11] | Erişilebilir web içeriği ve etkileşim kriterleri | Klavye, odak, sürüklemeye alternatif, hareket kontrolü, metin karşılığı | Otomatik tarama tek başına uyum kanıtı değil |
| NASA TLX [LEX-R12] | Öznel görev yükü değerlendirmesi | Atölye ile referans arayüz karşılaştırması | Tek başına doğru karar ölçüsü değil |
| W3C PROV [LEX-R13] | Kaynak geçmişinin farklı sistemler arasında temsil edilmesi | Girdi, hesaplama, çıktı ve onay kökeninin izlenebilirliği | PROV uygulaması tek zorunlu teknik seçim değil |

## 4. Özgün ortak deneyim yetenekleri (C kategorisi)

P0 = erken ortak tasarım araştırmasında çözülmesi gereken sözleşme; P1 = ilk atölye prototipi ile doğrulanacak; P2 = ihtiyaç ve bilimsel uygunlukla ileri araştırma. Bunlar fiziksel servis veya menü sayısı değildir. Her kayıt, gelecekte bağımsız prototip ve alternatif yaklaşımlarla elenebilir, birleştirilebilir veya yeniden düzenlenebilir.

| ID | Yetenek | Kullanıcının deneyimleyebileceği anlam | Öncelik |
|---|---|---|---|
| LEX-01 | Scientific Object Experience | Metrik, varlık, senaryo, model, deney ve karar tekil kimliğiyle yeniden kullanılabilir | P0 |
| LEX-02 | Context Continuity | Şirket, ürün, pazar, zaman, veri kesiti, sürüm ve filtre kaybolmaz | P0 |
| LEX-03 | Research Surface Composition | Araştırmaya uygun görünüm ve araçlar bir araya gelebilir | P1 |
| LEX-04 | Semantic Interaction Grammar | Nesne türüne ve yetkiye göre ortak anlamlı eylemler | P0 |
| LEX-05 | Scientific Temporal Navigation | Tarihsel bilinen durum, gözlem, tahmin ve alternatif gelecek ayrımı | P0 |
| LEX-06 | Linked Analytical Views | Tablo, ağ, grafik ve zaman çizgisi ortak seçimi doğru yorumlar | P1 |
| LEX-07 | Impact Path Exploration | Olası etki yolları, gecikmeler, kanıt ve işaretler | P1 |
| LEX-08 | Evidence & Counter-Evidence Experience | Sonucu destekleyen ve çürüten bilgiler birlikte incelenir | P0 |
| LEX-09 | Live / Frozen Research State | Canlı araştırma ile yeniden üretilebilir kayıt ayrılır | P0 |
| LEX-10 | Branching & Comparison | Alternatif senaryo ve konsept sürümleri bağımsız karşılaştırılır | P0 |
| LEX-11 | Constraint & Goal Interaction | Hedef, sert kısıt, tercih ve değişken farkı anlaşılır | P1 |
| LEX-12 | Scientific Run Interaction | İşlem durumu, iptal, hata, ara sonuç, tekrar çalıştırma | P0 |
| LEX-13 | Epistemic Visual Language | Ölçüm, varsayım, tahmin, hipotez ve bilinmeyen ayrımı | P0 |
| LEX-14 | Contextual Capability Discovery | Uygun bilimsel yeteneğin neden var/yok olduğu anlaşılır | P0 |
| LEX-15 | Progressive Scientific Depth | Basit görevden uzman araştırmasına kontrollü derinleşme | P1 |
| LEX-16 | Cross-Workspace Transfer | Metrik → simülasyon → Ar-Ge → deney → karar arasında güvenli aktarım | P0 |
| LEX-17 | Research Memory & Replay | Kullanıcı çalışma geçmişini yeniden açabilir ve sürümleri ayırır | P1 |
| LEX-18 | Human Decision & Review | Onay, gerekçe, anlaşmazlık ve rol sınırları | P0 |
| LEX-19 | Collaborative Research State | İnsanlar arası çalışma; eşzamanlı değişiklik, yorum ve sahiplik | P1 |
| LEX-20 | Accessible Multimodal Views | Grafik yerine eşdeğer tablo/metin; klavye ve dokunma ile kontrol | P0 |
| LEX-21 | Adaptive Visual Fidelity | Büyük veri/cihaz koşullarına göre temsilin güvenli sadeleşmesi | P1 |
| LEX-22 | Experience Capability Evolution | Yeni onaylı bilimsel yetenek mevcut nesne/işlem sözleşmelerine bağlanabilir | P1 |
| LEX-23 | Research Recovery & Reversibility | Yanlış seçimden geri dönüş, oturum/bağlantı kaybında taslak koruma | P0 |
| LEX-24 | Safe Explanation & Disclosure | IP, lisans, tenant ve rol sınırları içinde açıklama | P0 |

## 5. Bilimsel nesne ve bağlam sözleşmesi

Her görünümün ayrı gerçeklik üretmemesi esastır. Aynı bilimsel nesne, farklı temsillerde aynı kimlik/sürüm anlamına gelir. Ürün genomu veya matris görseli gerçek biyolojik genom ya da fiziksel iki boyutlu matris olmak zorunda değildir. Bilimsel nesneler için aday alanlar: kimlik ve tür, sahiplik/tenant, versiyon, kaynak/veri kesiti, zaman ve coğrafi kapsam, birim/para birimi, granülerlik, geçerlilik, epistemik durum, izinli eylem, ilişki türleri, güvenli provenance, referans durum ve yetki. Nesnelerin gerçek şema ve API tasarımı sonraki mimari keşfe aittir.

Bağlam taşımak, filtreleri körlemesine kopyalamak değildir. Ürün analizi aylık ve TL, ödeme analizi checkout kohortu, fiziksel laboratuvar ise prototip ölçüm sürümü kullanabilir. Aktarım sırasında eşleşmeyen kapsam, birim veya zaman açıkça belirtilir; uygun eşleştirme yoksa aktarım durur. Bir şirketten diğerine geçişte eski yetkinin taşınması yasaktır. Zaman ve para birimi seçimi görünüm tercihi olarak kaydedilebilir, fakat hesaplama varsayımına dönüşüyorsa ayrı versiyon gerektirir.

| Nesne | Örnek güvenli etkileşim |
|---|---|
| Metrik | Tanım, kaynak, kapsam ve değişim incelemesi; uygun ise hedef/kısıt olarak bağlama |
| Varlık | Ürün, ekipman, hizmet veya şirket profilini keşfetme; senaryo referansı oluşturma |
| Veri kümesi | Kalite ve eşleştirmeyi inceleme; yalnızca senaryo alanına kabul etme |
| Hipotez | Destekleyen/çürüten kanıtları ilişkilendirme; deney adayı oluşturma |
| Model | Uygunluk, sürüm, sınırlama, kamuya açık yöntem açıklaması; özel katsayı yok |
| Senaryo | Dallanma, sabitleme, yeni veriyle rebase, karşılaştırma |
| Deney | Protokol, örneklem, gerçek sonuç, kabul ölçütü; simülasyonla karıştırma yok |
| Karar | Gerekçe, varsayım, alternatif, sorumlu, onay ve gerçekleşen etki |
| Sinyal | Kaynak zamanını, olasılık durumunu, maruziyeti ve karar penceresini inceleme |

## 6. Etkileşim grameri: tek davranış değil, ortak anlam

Araştırma adayları aşağıdaki fiiller üzerinden değerlendirilebilir. Bunlar sabit tuşlar, ikonlar, drag-drop komutları veya zorunlu menüler değildir. Her işlem için izin, geçerli nesne türü, etki kapsamı, maliyet ve geri alınabilirlik anlaşılır olmalı. Bir etkileşim sayısal değişiklik yapmadan önce kullanıcıya preview sunabilir; yetkili işlem olarak kaydetme ayrı adım olabilir.

| Eylem | Anlam | Kritik ayrım |
|---|---|---|
| Explore / Trace | Nesne ve kaynak zincirini incelemek | Yetkisiz ilişkiyi göstermek yok |
| Connect / Expand | İlgili nesne ve ekosistemleri araştırmaya katmak | Görsel bağlantı nedensel kanıt değildir |
| Isolate | Etkeni veya kohortu ayırmak | Filtreleme nedensel müdahale değildir |
| Intervene | Senaryoda izinli varsayımı değiştirmek | Gözlenen gerçek kayıt değişmez |
| Lock / Constrain | Korunacak nitelik ve hedef sınırını belirlemek | Sert kısıt ile kullanıcı tercihi ayrı |
| Compare | Uyumlu alternatifleri aynı tanımda kıyaslamak | Geçersiz kapsam eşitlenmez |
| Branch / Rebase | Yeni araştırma dalı ve güncel referansa taşıma | Eski sonucu sessizce ezmez |
| Combine | Uyumlu değişiklik ve hipotezleri birleştirmek | Çelişki, çift sayım, farklı referans kontrolü |
| Challenge | Karşı kanıt veya alternatif model istemek | Yeni formül otomatik production'a alınmaz |
| Replay / Freeze | Bilinen geçmişi yeniden kurmak ve sürümü sabitlemek | Sonradan öğrenilen veri geçmişe sızmaz |
| Transfer | Analizden simülasyon, deney, Ar-Ge veya karar bağlamı oluşturmak | Kaynak ve yetki yeniden kontrol edilir |
| Run / Cancel / Resume | Bilimsel işin yaşam döngüsünü yönetmek | İptal edilmiş iş başarı olarak gösterilmez |
| Review / Approve | İnsanlar arası inceleme ve karar | Onay gerçek sistemde writeback izni değildir |

## 7. Canlılık ve bilimsel durum makinesi

Canlı bir atölye hem veri güncellemelerini hem kullanıcının araştırmasını hem de hesaplamanın ilerlemesini ayrı durumlar halinde sunar. Önerilen durum boyutları birbirine karıştırılmamalı: (a) veri tazeliği ve mutabakatı, (b) epistemik statü, (c) hesaplama çalışmasının durumu, (d) onay ve yaşam döngüsü, (e) kullanıcının senaryo dalı. Örneğin veri taze olabilir ama tahmin kalibre edilmemiş olabilir; hesaplama bitmiş olabilir ama model uygun olmayabilir. Tek bir yeşil durum ikonu yeterli değildir.

Canlı araştırma yeni kanıt geldiğinde etkilenebilecek nesneleri bildirir; kullanıcı eski sonucu sabitleyebilir veya güncellenmiş senaryo oluşturabilir. Uzun işler kuyruk, çalışma, kısmi sonuç, tamamlanma, iptal, hata, zaman aşımı, yeniden deneme durumlarını ayırt eder. Yüzde ilerleme yalnızca hesaplanabiliyorsa gösterilir. Eski sonuç yeniymiş gibi sunulmaz. Değişiklik sırasında eski ve yeni sonuçlar farklı run kimliğiyle tutulur. Yetki veya model sürümü değiştiğinde yeniden kontrol gerekir.

Computational steering (LEX-R08, LEX-R14) gerçek bilimsel sistemlerde kullanılan bir yaklaşım olmakla birlikte, her işte çalışma esnasında parametre değişikliği mümkün değildir. Bir solver canlı değişimi desteklemiyorsa durdurma ve yeniden başlatma, yeni dal veya checkpoint seçeneği araştırılır. Kısmi sonuçların kesin sonuç olarak kullanılmasına izin verilmez. Hesaplama bütçesi, tenant kotası ve bilimsel yakınsama kriterleri korunur. LLM yokken normal deterministik deneyim çalışır.

## 8. Görsel deneyim: araştırma uzayı, tek bir canvas zorunluluğu değil

Aday temsil aileleri, görev ve veri türüyle seçilmelidir. Etki ağı, çok boyutlu matris, senaryo zaman çizgisi, tablo, dağılım, parametre uzayı, Pareto ön cephesi, harita, fiziksel ürün görünümü ve kanıt listesi aynı nesne bağlamına bağlanabilir. Bunların hepsini bir ekranda göstermek amaç değildir. Kullanıcı kendi çalışma derinliğini belirleyebilmelidir; kritik uyarılar filtre veya sadeleştirme ile kaybolmamalıdır.

| Görünüm | Bilimsel kullanım koşulu | Kaçınılacak hata |
|---|---|---|
| Etki ağı | Bağlantının türü, kanıtı, yönü ve gecikmesi varsa | Nedensellik izlenimi veren süs çizgileri |
| Matris/ısı haritası | Boyut, hücre anlamı, normalizasyon, eksik veri tanımı varsa | Eksik değeri sıfır ve renk şiddetini kesin güven gibi göstermek |
| Zaman/gelecek | Olay zamanı, öğrenme zamanı, tahmin başlangıcı ayrılabiliyorsa | Geleceği gözlenmiş çizgi gibi çizmek |
| Dağılım ve olasılık | Kalibre edilmiş dağılım veya uygun istatistik varsa | Senaryo aralığını olasılık aralığı olarak etiketlemek |
| Pareto | Gerçek uygun çözüm kümesi ve hedef yönleri tanımlıysa | Her güzel eğriyi optimizasyon sonucu saymak |
| Ürün görseli/3B | Geometri veya temsilin kaynağı açık ise | Konsept render'ından fiziksel güvenlik çıkarımı |
| Tablo ve metin | Kesin değer, erişilebilir eşdeğer ve denetim | Sadece hover ile temel bilgi verme |

Semantik yakınlaşma mekânsal zoom olmak zorunda değildir: ağaç, kısayol, arama, liste, yan yana kıyaslama veya farklı yollar aynı anlamı sağlayabilir. Görünümler arasında seçim senkronizasyonu ilişki ve granülerlik doğrulamasından sonra gerçekleşir. Örneğin bir ülke seçimi tüm ürünlerde aynı para birimi dönüşümünü otomatik varsaymamalı. Kullanıcı bağlı ve bağımsız görünümleri ayırabilmeli. Analitik seçim ve gerçek dünya müdahalesi ayrı eylemlerdir.

## 9. İlk iki atölye için deneyim köprüsü

### 9.1 Simulation Universe

Kullanıcı hazır entegrasyon, dosya, manuel varsayım veya kayıtlı şablondan araştırma başlatabilir. Referans durumu, senaryo dalları, hedefler, sert kısıtlar, model uygunluğu, dış dünya verileri, bilimsel belirsizlik ve araştırma çıktıları birlikte keşfedilebilir. Dış faktörlerin bazıları sabit varsayım, bazıları olasılıksal model, bazıları gerçek gözlem olabilir. UI bunların farkını korur. Çoklu senaryolar, tersine hedef çözümü, duyarlılık, stres, rakip reaksiyonu, kalibre edilmiş sanal pazar, araştırma maliyeti ve karar penceresi gerektiğinde ortak nesneler üzerinden açılabilir. Kullanıcı model kurallarını değiştirmez; senaryo izinli girdileri, hedef ve kısıtları değiştirir. Çözüm yok, yetersiz veri ve hesaplama hatası farklı sonuçlardır. Kapsamlı atölye ayrıntıları [Simulation Universe deneyim taslağında](SIMULATION-UNIVERSE-EXPERIENCE.md) araştırılır.

### 9.2 Innovation & R&D Laboratory

Başarılı veya sorunlu mevcut ürün, yeni konsept, hizmet, süreç veya iş modeli araştırmanın başlangıcı olabilir. Bilimsel nesne modeli başarılı özellikler, hedef nitelikler, fiziksel kısıtlar, pazar tercihleri, kültür ve duyusal ölçümler, maliyet ve ambalaj, rekabet, lojistik ve bölgesel uygunluk ile ilişkilendirilebilir. Renk, ses ve görsel analiz gerçek ölçüm, proxy ve tüketici araştırması olarak ayrılmalıdır. Tasarım alternatifi, prototip ve üretim adayı birbirinden ayrılır. Başarılı özellikleri koruma, kritik sorunları izole etme, alternatif dallar, yan etki analizi, bağımsız deney ve onay süreci aynı araştırma soy ağacında takip edilebilir. Fiziksel güvenlik ve mevzuat şartları optimizasyon tercihi değildir. Lab profesyonel CAD/PLM veya fiziksel laboratuvar yerine geçmez; gerektiğinde yetkili çıktı ve bağlantı üzerinden çalışır. Ayrıntı [Innovation & R&D Lab deneyim taslağında](INNOVATION-RD-LAB-EXPERIENCE.md) araştırılır.

### 9.3 Metrik, karar ve erken uyarı ile bağlantı

Bir erken uyarı, mevcut veri ve varsayımları içeren araştırma başlatabilir; kullanıcı uyarının geçerlilik süresini ve dayandığı olasılık durumunu korur. Metrik incelemesinde gerçek hesaplama ile senaryo çıktısı ayrılır. Simülasyondan Ar-Ge'ye geçerken hedef, mevcut özellikler ve kısıtlar taşınır; yeni prototip kanıtı geldiğinde eski simülasyon değişmez, yeni run oluşturulur. Karara aktarımda alternatifler, olası karşı etkiler, kanıt boşlukları ve onay gereklilikleri saklanır. Bir kararın sonucu değiştirebileceği için performative prediction ve karşıolgusal değerlendirme ayrı tutulur. Bu mekanikler sektör paketlerine bağımlı olmadan uygun nesne türleriyle çalışmalıdır.

## 10. Kurgusal deneyim testi: ambalaj şoku

Bu örnek üretim uygulaması veya bilimsel test sonucu değildir. Sadece ortak UX sözleşmelerinin kabul senaryosudur. Birim üretim maliyeti 220 TL, ambalaj 30 TL, taşıma 50 TL. Aylık 10.000 gönderim, 500 TL satış fiyatı, %10 iade, net satıştan %3 komisyon, iade başına 40 TL ek gider, 400.000 TL reklam gideri varsayılır. İade edilen ürünler yeniden satılabilir kabul edilir; vergi ve genel yönetim giderleri hariçtir.

Referans reklam sonrası katkı payı = 9.000 × 500 − 9.000 × 220 − 10.000 × (30+50) − 135.000 − 40.000 − 400.000 = 1.145.000 TL. Şok dalında üretim 242, ambalaj 45, kargo 60 TL: katkı 697.000 TL. Fark −448.000 TL; 198.000 üretim, 150.000 ambalaj, 100.000 taşıma. Bu bir deterministik ayrıştırmadır, küresel olayın nedensel etkisini kanıtlamaz.

Deneyim akışı: finansal sonuçtan maliyet nesnesine geçilir; ilgili tedarik sinyali incelenir. Sinyal doğrulanmış nedensel bağ olarak sunulmaz. Kullanıcı ambalaj değişikliğini içeren yeni dal açar, Ar-Ge'de koruyacağı ürün boyutu, güvenlik ve premium algı hedefini belirler. Simülasyon lojistik ve fiziksel model uygunluk durumunu gösterir; eksik taşıma testi varsa hasar azalması varsayım olarak kalır. Alternatif malzeme için fiyat, ağırlık ve test sonucu geldikçe yeni sürüm üretilir. Başarısız prototip kaybolmaz. Kullanıcı eski hesapla yeni dalı karşılaştırır; onaylı karara yalnızca gerekli yetkiyle geçilir.

Beklenen deneyim: herhangi bir noktada kullanıcı nerede olduğunu, hangi verinin gözlem veya varsayım olduğunu, hangi sonuçların değiştiğini, hangi alanların henüz hesaplanamadığını ve hangi bilimsel çalışmanın sıradaki karar için değerli olabileceğini anlayabilmelidir. Aynı süreç fiziksel ürün yerine hizmet kapasitesi veya makine bakım senaryosu ile de denenmelidir; ürün/sipariş verisinin bulunması zorunlu değildir.

## 11. Mevcut ürün ve teknik aday araştırması

Bu tablo 26 Kasım 2026 tarihli araştırma sırasında erişilen kamuya açık dokümantasyondaki özellikleri ifade eder. Ürünlerin ücretli sürümleri kullanılmadı, karşılaştırmalı render benchmark yapılmadı. Hiçbiri bizim ekosistemimizin eşdeğeri veya onaylı bağımlılık değildir. Lisansların sürüm ve transitif bağımlılık denetimi ayrıca yapılır.

| Referans | Belgelenmiş mekanik | Özgün araştırmamız için soru |
|---|---|---|
| ParaView Catalyst [LEX-R14] | Çalışan simülasyon için in situ/live visualization ve steering parametreleri | Bilimsel run durumuyla etkileşim arasındaki güvenli sınır nasıl olmalı? |
| Palantir Foundry Object Explorer [LEX-R15] | Ontoloji nesnelerini arama, kıyaslama, uyumlu uygulamaya aktarma | Bizim metrik, senaryo, hipotez ve kanıt nesneleri ortak nasıl kullanılabilir? |
| Tableau Actions [LEX-R16] | Görünümler arasında filtre ve highlight | Sadece filtre değil bilimsel bağlam ve veri granülerliği nasıl taşınır? |
| Jupyter [LEX-R17] | Etkileşimli hesaplama ve widget altyapısı | Kod zorunlu olmadan araştırma girdisi ve çıktısı nasıl ilişkilendirilir? |
| Observable [LEX-R18] | Reaktif veri akışı ve canlı değerler | Değişim sonucu ve bağımlılıkları nasıl anlaşılır kılınır? |
| Vega [LEX-R19] | Deklaratif görselleştirme ve reaktif sinyaller | Ortak görsel dil, seçimin etkisi ve değişimlerin tutarlılığı |
| Cytoscape.js [LEX-R20] | Ağ modelleme ve etkileşimli grafik | Büyük ilişki ağlarında okunabilirlik, yerleşim ve seçim |
| deck.gl [LEX-R21] | Katmanlar ve görsel nesne seçimi/picking | Coğrafi ve büyük veri etkileşiminde güvenli seçim |
| WebGPU/WebGL [LEX-R22] | Tarayıcıda GPU tabanlı render | Özel renderer gerçekten gerekli mi, fallback nasıl sağlanır? |

Kendi altyapımızın özgün adayları: bilimsel nesne etkileşim sözleşmesi, bağlam çözümleyici, run/senaryo durum eşleme, çoklu görünüm koordinasyonu, semantik derinlik, güvenli kanıt/etki izdüşümü, araştırma zaman ve sürüm gezintisi, yetenek keşif yüzeyi, özel renderer. Bunların ilk yedisi ürünün bilimsel anlam katmanında tasarlanmadan salt grafik kütüphanesiyle çözülemez. Renderer ise mümkünse mevcut yapı taşlarından yararlanarak veya ölçülmüş bir eksiklik varsa özel implementasyon ile yapılabilir. DOM/SVG, Canvas, GPU, tablo ve metin temsilleri birlikte değerlendirilir. Tarayıcı GPU hesaplaması özel bilimsel IP'nin client tarafına aktarılmasını gerektirmez; sadece yetkilendirilmiş görüntü verisi işlenir.

## 12. PoC ve karşılaştırma protokolü

Aynı görev ve sentetik veri setleriyle en az üç deneyim yaklaşımının araştırılması önerilir: A) geleneksel koordineli panel ve tablolar, B) nesne/ilişki ağı ağırlıklı bilimsel çalışma alanı, C) bağlamı koruyan hibrit çalışma alanı. Bunlar sabit ekranlar değil deney koşullarıdır. Sıradan görevlerde A'nın daha iyi sonuç vermesi mümkündür; ileri araştırmada C veya B avantaj sağlayabilir. Hipotezler sonuç görülmeden tanımlanır. Katılımcı rolü, uzmanlık, görev sırası, cihaz, erişilebilirlik ihtiyacı ve öğrenme etkisi kaydedilir. Görev sıralaması dengelenir; örneklem ve istatistiksel plan uzmanla belirlenir. Kullanıcı görüşü, gözlem ve hatalar birlikte değerlendirilir.

| Ölçü | Önerilen ölçüm yaklaşımı |
|---|---|
| Görev başarısı | Doğru metrik/karar yorumu ve doğru dal oluşturma |
| Bilimsel anlama | Gözlem, tahmin, varsayım, karşı kanıt ve belirsizliği ayırt etme |
| Bağlam sürekliliği | Geçişte kaybolan veya yanlış taşınan bağlam sayısı |
| Bilişsel yük | NASA TLX ve gözlem; tek başına değil |
| Keşif verimi | Geçerli kanıtı bulma süresi ve yanlış yönlenmeler |
| Karar kalitesi | Önceden tanımlı kurgusal referans ve sert kısıt hataları |
| Geri dönüş | Yanlış işlemi geri alma ve eski sonucu bulma başarısı |
| Görsel ölçek | Eşit veri/cihazda p50/p95 seçim, zoom, filtre, render gecikmesi, bellek |
| Hesaplama deneyimi | Bekleme, iptal, eski sonuç ayrımı, geç gelen yanıt doğruluğu |
| Erişilebilirlik | WCAG 2.2 AA hedefi aday; klavye, screen reader, kontrast, hareket kontrolü, eşdeğer temsiller |
| Güvenlik | Yetkisiz nesne/bağlantı, export, cache ve türetilmiş veri negatif testleri |
| Tekrarlanabilirlik | Aynı veri/model/parametre sürümü ve toleransla run yeniden üretimi |

Evrensel başarı yüzdesi veya milisaniye bütçesi uydurulmaz. Gecikme hedefleri iş yükü profili ve referans cihazla prototip öncesinde kararlaştırılır. Basit görevde gereksiz araştırma aracı gösterilmemesi; karmaşık görevde güçlü araçların erişilebilir olması ayrı test edilir. Render motoru seçimi hızın yanında erişilebilirlik, sürdürme maliyeti, ekip bilgisi, açık lisans ve güvenlik kanıtıyla yapılır.

## 13. Kabul testleri (taslak, henüz çalıştırılmadı)

| ID | Given / When | Beklenen sonuç |
|---|---|---|
| LEX-T01 | Aynı metrik iki farklı görünümde açılır | Tanım, sürüm ve değer uyumlu; farklı granülerlik açıkça etiketli |
| LEX-T02 | Ürün analizinden simülasyon oluşturulur | Yetkili bağlam taşınır, gerçek veriye yazılmaz |
| LEX-T03 | Excel veri seti doğrulanmamış alan içerir | Eksik alan uyarısı; geçersiz model/sonuç yok |
| LEX-T04 | TL aylık metrik, EUR günlük bağlama aktarılır | Dönüşüm ve kapsam kuralı yoksa işlem bloke edilir |
| LEX-T05 | Senaryoda maliyet parametresi değiştirilir | Yeni çalışma/dal, eski sonuç korunur |
| LEX-T06 | Yeni dış veri geldiğinde eski run açılır | Sabit kayıt korunur, güncelleme ayrı gösterilir |
| LEX-T07 | Model çalışırken uygun olmayan parametre değişikliği yapılır | Kontrollü yeni run veya red; sessiz durum bozulması yok |
| LEX-T08 | Hesaplama iptal edilir ve geç yanıt gelir | İptal edilmiş çıktı geçerli sonuç diye gösterilmez |
| LEX-T09 | Yetersiz veri ile tahmin istenir | Gerekçe ve uygun alternatif; uydurma yüzde yok |
| LEX-T10 | Karşı kanıt araştırması açılır | Kanıtın kapsamı, kaynağı ve karşı görüş ayrı incelenir |
| LEX-T11 | Kullanıcı korelasyon bağlantısını seçer | Nedensel etki olarak sunulmaz |
| LEX-T12 | Ar-Ge dalı sert güvenlik kısıtını ihlal eder | Ekonomik avantaj olsa da uygun aday sayılmaz |
| LEX-T13 | Prototip başarısız olur | Deney ve başarısız dal korunur; referans ürün değişmez |
| LEX-T14 | Korunan ürün özelliği yeni dalda bozulur | Çakışma ve doğrulama gerekliliği görünür |
| LEX-T15 | Erişim hakkı kaldırılmış nesne eski link ile açılır | Yetki yeniden kontrolü; kimlik/ilişki sızıntısı yok |
| LEX-T16 | Hassas model açıklaması, export ve istemci state incelenir | Özel katsayı, algoritma ve yasak veri açığa çıkmaz |
| LEX-T17 | İki kullanıcı aynı senaryo sürümünü değiştirir | Çakışma tespiti; kayıpsız veya kontrollü ayrı dal |
| LEX-T18 | Sürükleme kullanamayan kişi aynı işi yapar | Eşdeğer klavye/erişilebilir alternatif ile tamamlar |
| LEX-T19 | Büyük etki ağı sadeleştirilir | Kritik durum kaybolmaz; gizlenen kapsam anlaşılır |
| LEX-T20 | Live bağlantı kesilir | Son görülen veri zamanı açık, taslak korunur, tekrar bağlantı tutarlı |
| LEX-T21 | LLM hizmeti erişilemez | Deterministik metrik ve uygun simülasyon kullanılabilir |
| LEX-T22 | Yeni doğrulanmış bilimsel yetenek kaydedilir | Uygun nesne ve bağlamlarda keşfedilebilir; otomatik yetki veya release yok |
| LEX-T23 | Üretim sektörü, sipariş/ürün olmadan bakım analizi başlatır | Ortak araştırma deneyimi çalışır, ilgisiz commerce özellikleri zorunlu değil |
| LEX-T24 | Karar uyarı sonrası gerçekleşen sonucu değiştirir | Müdahale, tahmin, gerçek sonuç ve karşıolgusal iddia ayrı tutulur |

## 14. Kanıt kaynakları ve erişim sınırı

Bağlantılar araştırmada erişilen yayın/kurum veya teknik dokümantasyon sayfalarıdır; erişim tarihi 26.11.2026. A/B kaynakları yalnızca ilgili metodun veya belgelenen özelliğin varlığını destekler. Projemiz için yeni iddialar C kategorisidir. Tam metin replikasyonu, ücretli ürün incelemesi, lisans denetimi, kullanıcı çalışması ve kod benchmark'ı yapılmamıştır.

| ID | Tür | Kaynak ve bağlantı |
|---|---|---|
| LEX-R01 | A | Shneiderman, Direct Manipulation (1983), [University of Maryland yayın listesi ve açıklama](https://www.cs.umd.edu/users/ben/publications.html) |
| LEX-R02 | A | Shneiderman, The Eyes Have It (1996), [Stanford HCI semineri, yöntem özeti](https://hci.cs.stanford.edu/courses/cs547/speaker.php?date=1998-02-20) |
| LEX-R03 | A | Bederson ve Hollan, Pad++ (1994), [DOI](https://doi.org/10.1145/192426.192435), [ACM semantic zoom açıklaması](https://chi1995.acm.org/proceedings/shortppr/bbb_bdy.htm) |
| LEX-R04 | A | Heer ve Shneiderman (2012), Interactive Dynamics for Visual Analysis, [UW araştırma sayfası](https://idl.uw.edu/papers/interactive-dynamics) |
| LEX-R05 | A | Pirolli ve Card (1999), Information Foraging, Psychological Review 106(4), [bibliyografik kayıt/özet](https://openurl.ebsco.com/contentitem/doi%3A10.1037/0033-295x.106.4.643?id=ebsco%3Adoi%3A10.1037%2F0033-295x.106.4.643&sid=ebsco%3Aplink%3Acrawler) |
| LEX-R06 | A | Hollan, Hutchins ve Kirsh (2000), Distributed cognition, [University of California eScholarship](https://escholarship.org/uc/item/8sb9s5rm), [DOI](https://doi.org/10.1145/353485.353487) |
| LEX-R07 | A | Horvitz (1999), Principles of mixed-initiative user interfaces, [DOI](https://doi.org/10.1145/302979.303030), [Microsoft Research](https://www.microsoft.com/en-us/research/publication/principles-mixed-initiative-user-interfaces/) |
| LEX-R08 | A | A survey of computational steering environments (1999), [yayıncı kaydı](https://www.sciencedirect.com/science/article/abs/pii/S0167739X98000478) |
| LEX-R09 | A | Munzner (2009), A Nested Model for Visualization Design and Validation, [UBC](https://www.cs.ubc.ca/labs/imager/tr/2009/NestedModel/), [DOI](https://doi.org/10.1109/TVCG.2009.111) |
| LEX-R10 | A | Hullman (2020), Why Authors Don't Visualize Uncertainty, [PubMed](https://pubmed.ncbi.nlm.nih.gov/31425093/) |
| LEX-R11 | B | W3C WCAG 2.2, [Recommendation](https://www.w3.org/TR/WCAG22/) |
| LEX-R12 | B | NASA Task Load Index, [NASA](https://www.nasa.gov/human-systems-integration-division/nasa-task-load-index-tlx/) |
| LEX-R13 | B | W3C PROV Overview (2013), [W3C Note](https://www.w3.org/TR/prov-overview/) |
| LEX-R14 | B | ParaView Catalyst, [Introduction / Live Visualization](https://docs.paraview.org/en/latest/Catalyst/introduction.html) |
| LEX-R15 | B | Palantir Foundry Object Explorer, [Overview](https://www.palantir.com/docs/foundry/object-explorer/overview) |
| LEX-R16 | B | Tableau Actions, [dokümantasyon](https://help.tableau.com/current/pro/desktop/en-gb/actions.htm) |
| LEX-R17 | B | Jupyter interactive computing, [IPython projects](https://docs.jupyter.org/en/stable/projects/ipython_projects.html) |
| LEX-R18 | B | Observable, [reaktif notebook açıklaması](https://observablehq.com/about) |
| LEX-R19 | B | Vega, [Signals](https://vega.github.io/vega/docs/signals/), [Documentation](https://vega.github.io/vega/docs/) |
| LEX-R20 | B | Cytoscape.js, [resmî teknik dokümantasyon](https://js.cytoscape.org/) |
| LEX-R21 | B | deck.gl, [Interactivity](https://deck.gl/docs/developer-guide/interactivity) |
| LEX-R22 | B | MDN WebGPU API, [teknik referans](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) |

## 15. Sonraki keşif adımları ve bilgi tabanı

İlk belge ortak UX sözleşmelerini tanımlar; aşağıdaki sıra öneridir, kesin geliştirme takvimi değildir. Önce Simulation Universe ve Innovation & R&D Lab ayrıntıları; ardından Metric & Matrix, Scientific Research, Anticipatory & Decision, Professional Terminal, Unified Workspace, Scientific Interaction & Rendering ve Holistic Experience Audit. Yeni belgeler oluşturuldukça bu kayıtlara bağlanır; henüz oluşturulmamış dosyalar için sahte link kullanılmaz. Her atölye belgesi birden fazla alternatif UX hipotezi, gerçek ürün ve bilimsel kanıt, uçtan uca görev, bilimsel durum sözleşmesi, erişilebilirlik, IP/tenant güvenliği, test ve bağımlılık haritası içermelidir. Aynı mekanizmayı tekrar eden ayrı frontend modüllerinden kaçınılır.

Bu belge proje kökünde tutulur ve `INDEX.md` üzerinden deneyim keşfi girdisi olarak erişilir:

```markdown
- [LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md](LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md) — Bilimsel nesne, bağlam, canlı/sabit araştırma durumu, ortak etkileşim grameri ve atölyeler için kanıt temelli deneyim keşfi.
```

Paketteki 14 sabit kaynak, kaynak indeksi, manifest ve karar kaydı değiştirilmez. Bilimsel atölye yönü keşif kapsamındadır; spesifik etkileşimler ve renderer seçimi açık araştırma kararıdır. Bilimsel nesneler, araştırma izleri ve bağlam korunması için mevcut registry ve güvenlik sözleşmelerinden yararlanılır; yeni servis veya DB sayısı türetilmez. İlk doğrulama kapısı: iki ayrı sektör görevinde referans ve yeni deneyim prototipleri, semantik ve güvenlik negatif testleri, kullanıcı anlama ve görev başarısı ölçümü. Sonuçlar doğrulanmadan bir görünümün daha üstün olduğu, kullanıcının beyin işleyişine uyduğu veya üretime hazır olduğu iddia edilmez.
