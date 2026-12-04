---
id: EXP-RDL-001
version: 0.1.0
status: discovery-proposal
language: tr-TR
date: 2026-11-26
---
# Innovation & R&D Laboratory — Living Scientific Innovation Experience

> **Belge kartı** · Durum: keşif adayı ([sözlük](../INDEX.md#belge-durumu)) · Okuma katmanı: P 1, U 29 aday · Ortak yetenekler: [OY-11](../CAPABILITY-MAP.md#oy-11) [OY-24](../CAPABILITY-MAP.md#oy-24) [OY-27](../CAPABILITY-MAP.md#oy-27) [OY-28](../CAPABILITY-MAP.md#oy-28) [OY-30](../CAPABILITY-MAP.md#oy-30) [OY-37](../CAPABILITY-MAP.md#oy-37) [OY-38](../CAPABILITY-MAP.md#oy-38) [OY-39](../CAPABILITY-MAP.md#oy-39) [OY-40](../CAPABILITY-MAP.md#oy-40) [OY-42](../CAPABILITY-MAP.md#oy-42)
> Ar-Ge ve inovasyon atölyesi deneyim adayları (RDL).

## 1. Amaç ve sınır

Bu belge bilimsel zekâ ekosisteminin inovasyon, mevcut varlığın kurtarılması ve yeni konsept geliştirilmesi alanlarında kullanıcıya nasıl dışa vurulabileceğini araştırır. Amaç birkaç grafik, ürün öneri kartı veya sabit bir geliştirme formu değildir. Kullanıcı araştırmanın kapsamı büyüdükçe aynı bağlamı koruyabilen, bilimsel nesneleri birleştirebilen, alternatifleri deneyebilen, karşı kanıtı inceleyebilen, geçmişi ve geleceği birlikte araştırabilen büyük bir atölye deneyimine sahip olmalıdır. Belge kesin ekran yerleşimi, menü, frontend mimarisi, render teknolojisi, marka, uygulama emri veya MVP taahhüdü değildir.

ASI, SCE, CBP, LEX ve SU belgelerindeki bilimsel yetenekler ve sınırlar değişmez. RDL kimlikleri yeni bilimsel motorları değil, bu yeteneklerin deneyim karşılıklarını tanımlar. Ar-Ge Lab e-ticaret dışında hizmet, endüstri, süreç, yazılım, abonelik, lojistik, varlık ve holding yatırımı için uygun nesne türleriyle kullanılabilir. Örneğin bir hizmette fiziksel malzeme yerine hizmet süresi, insan kaynağı ve müşteri deneyimi araştırılır. Her araştırmada tüm ekosistemlerin çalışması gerekli değildir. Yetkisiz veya uygulanamaz yöntem, kullanıcıya anlamlı bir durum olarak yansır.

AI chatbot veya ajan sohbeti eklenmez. Bilimsel hesaplar LLM'den bağımsızdır. Arka plandaki araştırma otomasyonu kullanıcıya iş durumu, kanıt, hipotez, sınır ve sonuç biçiminde yansıyabilir. Korunan bilimsel IP client'a aktarılmaz. Platform CAD/CAE/PLM/MES, fiziksel laboratuvar, resmî muhasebe, sertifikasyon kurumu veya üretim kontrol sistemi yerine geçmez. Varsayılan entegrasyon salt okunur; dış sistemde uygulama ayrı yetki ve onay gerektirir.

## 2. Mevcut kaynaklara izlenebilirlik

ASI §6–8, LEX §9.2–9.3 ve SU §12 ile ilgili belge başlıkları bu genişletmenin temelidir. Aşağıdaki üst düzey eşleştirme tüm 293 bölümün atomik yeniden denetimi değildir. Bu projedeki sabit kaynak kopyaları `sources/` altındadır.

| Kaynak | Korunan yetenek ve deneyim bağı |
|---|---|
| [SRC-163–186](../sources/08-kullanici-deneyimi.md) | Aşamalı derinlik, bağlamsal yardım, bilimsel açıklama, güven durumu, erişilebilirlik |
| [SRC-187–202](../sources/09-fikri-mulkiyet-korumasi.md) | Özel formül ve model koruması, güvenli açıklama sınırları |
| [SRC-203–222](../sources/10-analitik-deneyim.md) | Analitik tutarlılık, bağlantılı görünümler, filtre ve zaman semantiği |
| [SRC-223–242](../sources/11-ticari-analiz-terminali.md) | Strateji, varlık, indikatör ve sinyal araştırması |
| [SRC-88–118](../sources/05-bilimsel-ticari-zeka.md) | Bilimsel çekirdek, model, deney, belirsizlik, karar ve doğrulama |
| [SRC-243–268](../sources/12-enterprise-guvenlik-ve-davranis.md) | Güvenlik, iş birliği, bilimsel davranış ve nöropazarlama sınırı |
| [SRC-269–293](../sources/13-ekosistem-yonetisimi.md) | Veri ve metrik bütünlüğü, yaşam döngüsü, sektörler, haklar ve doğrulama |
| [CUSTOM-ANALYTICS-AND-SIMULATION](CUSTOM-ANALYTICS-AND-SIMULATION.md) | Özel metrik, şablon, filtre ve simülasyon |
| [ENTERPRISE-ECOSYSTEM-INTEGRATION](ENTERPRISE-ECOSYSTEM-INTEGRATION.md) | Özel varlıklar, veri akışı ve kurum bağlamı |
| [HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT](HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md) | Bağımsız veri, sektör paketi, deney ve karar döngüsü |
| [ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION](ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md) | ASI-07–18; duyusal bilim, başarı/başarısızlık, tersine çözüm, ürün kurtarma, sanal pazar, readiness |
| [ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION](ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION.md) | Fırsat/tehdit, karar penceresi ve erken aksiyon |
| [SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE](SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md) | SCE-01–26; öz-eleştiri, deney değeri, minimum müdahale, gerçek opsiyon, öğrenme |
| [CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE](CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE.md) | CBP-01–14; dinamik tercih, ödeme, indirim, uplift ve kültürel bağlam |
| [LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE](LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md) | LEX-01–24; ortak nesne, bağlam, zaman, canlı/donmuş durum, etkileşim ve güvenli açıklama |
| [SIMULATION-UNIVERSE-EXPERIENCE](SIMULATION-UNIVERSE-EXPERIENCE.md) | SU-01–28; alternatif dünyalar, model eligibility, run, tersine çözüm, etki, deney ve karar |

## 3. Kanıt ve araştırma ayrımı

A: akademik bilimsel yöntem; B: resmî standart, kurum veya ürün dokümantasyonu; C: ekosisteme özgü deneyim hipotezi; D: kendi ürünümüzde ölçülmüş sonuç. Bu belge A/B/C içerir; D yoktur. İncelenen kamuya açık web açıklamaları ve özetler, araçların gerçekten kullanıldığı benchmark veya tam metin sistematik literatür taraması değildir. Her kaynak desteklediği sınırlı iddia için kullanılır.

| Kaynak | Desteklediği yaklaşım | Açık araştırma sorumuz (C) |
|---|---|---|
| RDL-R01–02 | Alternatif tasarım, trade study, gereksinim ve V&V | Ticari ve fiziksel hedeflerin farklı statüleri nasıl bir arada keşfedilir? |
| RDL-R03 | DSM ile karmaşık sistem bağımlılıkları | Bir ürün özelliğinin bağlı etkileri kullanıcıya nasıl sunulur? |
| RDL-R04–05 | Deney amacına uygun tasarım ve tepki yüzeyi | Deney kapsamı, değişken uzayı ve sonuç sınırları nasıl anlaşılır? |
| RDL-R06–07 | Çok disiplinli optimizasyon, fizibilite araştırması | Ekonomik olarak uygun fakat fiziksel olarak doğrulanmamış çözümler nasıl ayrılır? |
| RDL-R08 | Çok duyulu algı araştırması | Fiziksel uyaran, algısal deney ve ekonomik etki nasıl ayrıştırılır? |
| RDL-R09–10 | Yaşayan risk incelemesi ve taşıma test prosedürleri | Değişiklik sonrası hangi testlerin yeniden gerekli olduğu nasıl anlaşılır? |
| RDL-R11–12 | Tasarım dalları, merge ve gereksinim izlenebilirliği | Korunan özellikler ve alternatif konseptler nasıl birlikte yönetilir? |
| RDL-R13–14 | Laboratuvar deney kayıtları ve şablonlar | Bilimsel protokol ile deney gözlemi nasıl bağlanır? |
| RDL-R15–16 | Konsept ve ürün test hizmetleri (sağlayıcı beyanı) | Talep kanıtı ile araştırma hipotezi nasıl ayrılır? |
| RDL-R17 | Varlık, faaliyet ve sorumluluk kökeni | Ürün değişikliği, deney, simülasyon, karar ve sonuç nasıl izlenir? |

NASA ve ISTA dokümanlarına başvuru platformun sertifikalı veya bu standartlara uygun olduğunu göstermez. NIQ hizmet açıklaması bağımsız performans testi değildir. Onshape ve Siemens örnekleri atölyenin CAD veya PLM ürünü olacağı anlamına gelmez. Oxford araştırmasının varlığı belirli ses, renk veya koku etkisinin bizim ürünlerimizde kanıtlandığı anlamına gelmez.

## 4. Atölyenin bilimsel nesne mantığı

Bir Ar-Ge çalışmasının merkezinde araştırılan varlık, referans, amaç, bilgi açığı, kapsam, sürüm, bilimsel kanıt ve alternatifler vardır. Çalışma tek bir doğrusal sihirbazla sınırlandırılmamalıdır. Kullanıcı yeni bilgiyle önceki aşamaya dönebilir, bağımsız dal açabilir, bir hipotezi reddedebilir veya çözümü ekonomik olarak anlamlı bulmadığında durabilir. Basit görevler için hızlı araştırma yolu, ileri düzey kullanıcılar için genişletilebilir araştırma ortamı aynı bilimsel anlamı korur.

| Nesne ailesi | Kullanıcının anlaması gereken ilişkiler |
|---|---|
| Research project | Amaç, problem, sahip, yetki, kapsam, referans ve aktif dallar |
| Asset / Product Genome | Özellikler, bileşenler, fiziksel ve ticari bağlam, zaman, veri niteliği |
| Requirement / Constraint / Lock | Hedef, tolerans, sert kısıt, korunması istenen özellik, kaynak, sorumluluk |
| Hypothesis / Evidence | İddia, karşı açıklama, destekleyen ve çürüten kanıt, belirsizlik |
| Concept / Change proposal | Referanstan fark, gerekçe, bağımlılık, tahmini ve ölçülmüş etkiler |
| Experiment / Prototype | Protokol, örneklem, numune, ölçüm koşulu, cihaz ve ölçüm sürümü |
| Simulation world / Run | Senaryo, uygun modeller, varsayım, sonuç ve zaman kesiti |
| Risk / Decision / Release evidence | Kritik risk, açık gereksinim, yetkili onay, harici üretim referansı |
| Outcome / Learning | Uygulama sonrası sonuç, karşıolgusal sınır, negatif bilgi ve aktarım koşulu |

Nesne kimliği, kaynak, sürüm, gözlem zamanı, bilgiye erişim zamanı, organizasyon kapsamı, haklar ve epistemik tür LEX/SU ortak sözleşmesini izler. Bu mantıksal nesneler ayrı veri tabanı tabloları veya mikroservis zorunluluğu değildir. Bir PLM kaydı bağlanabilir fakat platformdaki araştırma referansı PLM kaydını sessizce değiştiremez. Ürün resmi, ölçümsüz görsel konsept ve fiziksel prototip birbirinden farklı nesnelerdir.

## 5. Deneyim yetenekleri kataloğu

P0: ortak tasarım güvenilirliği; P1: atölye prototipi araştırması; P2: ileri yöntem ve veri yeterliliğine bağlı araştırma. Her kayıt C kategorisi, ilgili mevcut yeteneğin deneyim karşılığıdır. Bunlar ayrı menü veya modül sayısı değildir.

| ID | Yetenek | Kullanıcının kazanacağı deneyim | Öncelik |
|---|---|---|---|
| RDL-01 | Research Identity & Entry | Mevcut varlık, sıfırdan hedef, sinyal veya dosyayla araştırma açma | P0 |
| RDL-02 | Product / Asset Genome | Çok boyutlu özellik ve ilişki profili; tek birleşik skor zorunlu değil | P1 |
| RDL-03 | Success & Failure Anatomy | Başarı, sorun, yakın başarısızlık ve karşı açıklama araştırması | P1 |
| RDL-04 | Opportunity Landscape | İzinli dış kanıt, pazar ihtiyacı ve işletme uygunluğuyla keşif | P1 |
| RDL-05 | Need-to-Requirement Trace | Müşteri ihtiyacından ölçülebilir gereksinime ve teste geçiş | P0 |
| RDL-06 | Attribute Lock & Tolerance | Başarılı veya zorunlu özellikleri koruma; değişiklik kapsamını anlama | P0 |
| RDL-07 | Targeted Recovery | Tüm varlığı değiştirmeden kritik eksikliği izole ederek araştırma | P1 |
| RDL-08 | Concept Composition | Yeni konsept, varyant, izinli bileşen ve özellik alternatiflerini inceleme | P1 |
| RDL-09 | Evolution & Branch Graph | Konsept soy ağacı, referans, fork ve sürüm farklarını koruma | P0 |
| RDL-10 | Change Impact & Regression | Etkilenen özellikler, varsayımlar, testler ve kanıtların tespiti | P0 |
| RDL-11 | Visual & Color Research | Referans görsel, renk ölçümü, görüntü farkı ve temsil uygunluğu | P1 |
| RDL-12 | Acoustic & Sensory Research | Frekans, ses seviyesi, algısal ölçüm, duyusal deney ayrımı | P2 |
| RDL-13 | Human Preference & Culture | Tercih, yerel bağlam, erişim ve davranışsal kanıtı inceleme | P1 |
| RDL-14 | Material & Physical Feasibility | Malzeme, geometri, dayanıklılık, üretilebilirlik ve eksik fiziksel veri | P2 |
| RDL-15 | Packaging & Logistics Research | Koruma, ağırlık, hacim, rota, maliyet ve testler arasındaki denge | P1 |
| RDL-16 | Dynamic Economics & Portfolio | Girdi maliyeti, enflasyon, katkı, nakit, kanibalizasyon ve fırsat maliyeti | P1 |
| RDL-17 | Virtual Market Link | Kalibre edilmiş uygun modellerle sanal pazar; yoksa koşullu simülasyon | P2 |
| RDL-18 | Goal & Inverse Design Link | Hedeften çözüm alanına; çözümsüzlük ve alternatif hedefler | P1 |
| RDL-19 | Cross-Disciplinary Trade-off | Sert kısıt, ölçülmüş ve tahmini sonuç, Pareto adayları | P1 |
| RDL-20 | Evidence & Scientific Challenge | Çelişkiler, veri açığı, model uygunluğu, alternatif açıklamalar | P0 |
| RDL-21 | Experiment & Information Value | Deney amacı, protokol, maliyet, varsa bilgi değeri | P1 |
| RDL-22 | Prototype & Test Trace | Numune, ölçüm, test koşulu, sonucu ve sürümü bağlama | P0 |
| RDL-23 | Risk & Failure Mode Research | Hata türleri, etkiler, mitigasyon ve açık güvenlik kısıtları | P0 |
| RDL-24 | Readiness & Release Boundary | Ticari, fiziksel, kalite, hukuki ve onay kapılarını ayırma | P0 |
| RDL-25 | Decision & Staged Investment | Pilot, bekleme, büyütme, durdurma ve geri dönüş alternatifleri | P1 |
| RDL-26 | Real Outcome & Negative Knowledge | Başarısız deney, saha sonucu, müdahale ve öğrenme kaydı | P0 |
| RDL-27 | Live Research & Evidence Aging | Yeni olay/kanıtın aktif ve donmuş çalışmalara etkisini inceleme | P0 |
| RDL-28 | Research Collaboration & Rights | Uzman, analist, ürün ve finans ekiplerinin yetkili ortak çalışması | P0 |
| RDL-29 | Cross-Workspace Transfer | Metrik, senaryo, erken uyarı, deney ve karar arasında bağlam aktarımı | P0 |
| RDL-30 | Adaptive & Accessible Studio | Sektör ve göreve uygun çalışma yüzeyi, performans ve erişilebilir eşdeğerler | P0 |

## 6. Özgün etkileşim araştırması: canlı bilimsel atölye

Aşağıdaki isimler kullanıcı deneyimini araştırmaya yarayan çalışma kavramlarıdır. Bir ürünün benzeri, zorunlu görsel şekil veya bilimsel standart olarak sunulmaz. Örneğin Product Genome bir DNA animasyonu zorunluluğu değil, farklı özellik ve ilişkileri güvenilir biçimde keşfetme fikridir. Çok sayıda ilişki olduğunda tablo, filtre, karşılaştırma, bağlantılı görünüm veya başka deneyim daha uygun olabilir.

| Mekanik adayı | Etkileşim anlamı | Kritik sınır |
|---|---|---|
| Genome Lens | Aynı varlığı fiziksel, duyusal, ekonomik, kalite veya bölgesel bakışla keşfetmek | Ölçülmemiş özellik puan olarak doldurulmaz |
| Attribute Anchor | Bir özelliğin neden korunacağını ve kabul toleransını tanımlamak | Güvenlik kilidi sıradan tercih gibi kaldırılamaz |
| Feature Lineage | Bir özelliğin kaynağını, sürümlerini ve haklarını izlemek | Rakip özelliğini kopyalamaya otomatik izin vermez |
| Recovery Focus | Kritik problemi izole edip en küçük etkili müdahaleleri araştırmak | Nedensel sonuç varsayılmaz |
| Change Echo | Değişiklikle etkilenen model, test ve kanıtları keşfetmek | Bilinmeyen etkiler sıfır değildir |
| Concept Constellation | Birden çok geliştirme dalının ortak ve farklı özellikleri | Dalların otomatik birleştirilmesi yok |
| Sensory Translation | Fiziksel uyaran, algısal deney ve ticari ilişkiyi bağlamda incelemek | EEG, göz takibi veya dB doğrudan satın alma olasılığı değildir |
| Need-to-Test Thread | İhtiyaç, gereksinim, hipotez, test ve sonucun izini sürmek | Ölçüm yöntemi değişirse karşılaştırılabilirlik kontrolü |
| Feasibility Boundary | Ekonomik, fiziksel ve hukuki çözüm sınırlarını keşfetmek | Model sonucunu üretim onayı saymaz |
| Evidence Aging | Yeni veriyle eski kanıtın kullanım kapsamını değerlendirmek | Eski deney kaydı silinmez |
| Prototype Mirror | Öngörülen ve ölçülen prototip değerlerini aynı bağlamda karşılaştırmak | Farklı ölçüm koşulları gizlenmez |
| Experiment Fork | Hipotezden bağımsız deney veya pilot oluşturmak | Çalıştırılmamış deney sonucu varmış gibi gösterilmez |
| Readiness Gate Lens | Hangi test ve onayların açık olduğunu anlama | Tek toplam skorla güvenlik engeli geçilemez |
| Research Portal | Ar-Ge nesnesini simülasyona taşıyıp sonuçla yeni dal üretmek | Referans ve sürüm kaybolmaz |
| Negative Knowledge Trace | Başarısızlığın hangi şartlarda oluştuğunu keşfetmek | Bir ürünün başarısızlığı tüm kategorilere genellenmez |

Etkileşimler tek tek görünüm tercihi değil, problem çözmenin anlamını taşıyan işlemlerdir. Kullanıcı örneğin bir ambalaj özelliğini karşılaştırırken onu hedef, kilit, değişken, deney faktörü veya dış olay maruziyeti olarak farklı bağlamlarda kullanabilir. Bu işlemler aynı nesnenin farklı izinli izdüşümleridir; kopyalanmış tutarsız değerler olmamalıdır. Bağlantı, kaynakta gerçekten kayıtlı ilişki, model hipotezi, korelasyon, nedensel kanıt veya hesaplama bağımlılığı olarak ayrılır. Görsel okun yönü tek başına nedensellik göstermez.

## 7. Product Genome ve değişiklik deneyimi

Özellik profili bir katalog değildir. Kullanıcı varlığın bileşimini, ölçülebilir niteliklerini, kullanım amacını, gereksinimlerini ve etkilerini araştırabilmelidir. Bilgi derinliği hedefe göre değişir. Fiziksel varlık için geometri, malzeme, ağırlık, boyut, performans, ses, renk, doku, servis edilebilirlik, ambalaj ve kullanım koşulu; hizmet için kapasite, süre, müşteri erişimi, güvenilirlik, fiyat, süreç ve personel; yazılım için performans, güvenlik, erişilebilirlik, kullanım ve değer gibi alanlar uygun olduklarında görünür. Model her özellik için değer, birim, kaynak, yöntem, tarih ve koşul taşır; bilinmeyen alan boş/eksik olarak kalır.

Özellik kilidi bir referans ve kabul koşuluna bağlıdır. Örnek: "mat siyah görünüm korunmalı" araştırma tercihi olabilir; gerçek renk toleransı ancak ölçüm yöntemi, aydınlatma ve kabul ölçütü belirlendiğinde nicel gereksinimdir. "Elektrik güvenliği sağlanmalı" sert kısıttır. Kullanıcı tercihi değiştirebilir; yetkili gereksinim değişikliği kayıt ve tekrar inceleme gerektirir. Sert güvenlik kısıtını ekonomik kazançla değiştirmek mümkün değildir. Bir özellik kilitliyken başka dalda değiştirilmesi gerekirse çelişki çözülmeden onay verilmez.

Değişiklik karşılaştırmasında referans değer, önerilen değer, ölçülen değer, belirsizlik, değişiklik gerekçesi, etkilenen bağımlılıklar, veri/model uygunluğu, test kapsamı ve yeni riskler ayrılır. Değişiklik önizlemesi kesin tahmin değildir; hesaplanmış etki, bilinmeyen etki ve henüz çalıştırılmamış hesap ayrı görünür. İlişki ağının genişlemesiyle oluşan karmaşıklık aşamalı derinlikle yönetilir. Kullanıcı arayüzden her gizli bilimsel katsayıya ulaşamaz; standart ve izinli finansal kalemlerin denetlenebilirliği korunur.

### 7.1. Ürün özelliklerini ihtiyaca göre tamamlama

**3 Aralık 2026 — Product Genome / ASI-08 ayrıntısı; inceleme taslağı.** Mevcut özellik profili yeniden oluşturulmaz. Ortak kimlik/kapsam alanları, sektöre/varlık türüne özgü alanlar ve seçilen analizin gerektirdiği özellikler birlikte değerlendirilir. İçecekte hacim/paket adedi, mobilyada ölçü/malzeme, tekstilde beden/kumaş ve hizmette süre/kapasite temsili alanlardır; her kullanıcıya aynı zorunlu form açılmaz. Kesin ekran, şablon kataloğu, veri/model ve kütüphane seçimi açıktır.

1. **Kimlik ve kaynak eşleme:** Sağlayıcı/mağaza/ürün/varyant kimliği ile özellik adı, anlamı ve sahibi belirlenir. SKU/ad veya aynı adlı alan tek başına kaynaklar arası eşleme kanıtı değildir. Ürün ölçüsü ile gönderi/paket ölçüsü ayrılır. Hacim, uzunluk, ağırlık ve sayım için tür/birim doğrulanır; cl/ml/litre gibi dönüşümler yalnız uyumlu niceliklerde yapılır. Eksik, uygulanamaz ve bilinmeyen sıfırdan ayrıdır.
2. **Sorunun gerektirdiği eksikler:** Fiyat analizi, hacim değişiminin talep etkisi ve desi/kargo analizi farklı girdiler ister. Seçili analiz/model hangi alanı neden istediğini gösterir. Örneğin “fiyat karşılaştırması yapılabilir; paket ölçüsüne bağlı kargo hesabı için ölçüler eksik” durumu mümkündür. Veri yeterliliği ile model uygunluğu ayrı kapılardır; bir hücreyi doldurmak modelin o değişkeni desteklediğini kanıtlamaz.
3. **Tamamlama yolları:** Entegrasyon, izinli tedarikçi/kurumsal veri, sürümlü dosya veya panelden tekil/toplu giriş aynı alan sözlüğüne eşlenir. Kaynaklara kör bir öncelik verilmez. Ölçüm/tedarikçi kaydı, kullanıcı beyanı, tahmin ve senaryo varsayımı farklı kanıt türleriyle saklanır. Görsel/metinden çıkarım kullanılırsa doğrulanmamış öneridir; fotoğraftan kesin ölçü/malzeme veya fiziksel performans üretilmez. Kullanıcı incelemesi ve gerektiğinde ölçüm kanıtı aranır. Kullanıcıya özel alan kararlı kimlik, tür, birim/değer kümesi ve izinle tanımlanabilir; serbest kod veya otomatik bilimsel etki yaratmaz.
4. **Kaynak ile iç kayıt ayrımı:** Sağlayıcı katalog değeri, uygulamadaki ek özellik/düzeltme ve senaryodaki deneme değeri ayrı saklanır. Sağlayıcı alanı sessizce üzerine yazılmaz; düzeltmenin hangi hesapta kullanılacağı, kanıtı ve gerekçesi görünürdür. Sonraki senkron çakışması mevcut [kaynak/manuel düzeltme kurallarını](MULTI-SOURCE-FINANCIAL-READINESS.md#6-otomatik-veri-manuel-girdi-ve-düzeltme) kullanır. Maliyetler kendi [tarihli maliyet editöründe](MULTI-SOURCE-FINANCIAL-READINESS.md#102-ürün-maliyeti-için-kaynak-gerçeği-ve-editörün-sınırı) kalır; yeni özellik akışı maliyet yöntemini değiştirmez.
5. **Önizleme ve sürüm:** Alanın kapsamı (ürün/varyant/parti/paket/konsept), kaynak, ölçüm yöntemi/koşulu ve geçerlilik tarihi korunur. Eski/yeni değer, eksik/çelişkili kayıt ve etkilenecek hesap/şablon/model bağımlılıkları önizlenir. Yeni ürün veya değişen ambalaj ayrı sürüm/konsepttir; güncel ölçü geçmiş satışı sessizce yeniden sınıflandırmaz. Kaydetme sonrası etkilenen sonuçlar güncelliğini yitirmiş olarak işaretlenebilir; yeniden hesaplama kontrollü olur. Canlı katalog ve geçmiş çalışma değiştirilmez.

**Model/veri açıkları:** İlk sektör şablonları, sağlayıcı alanlarının gerçek kapsamı, kaynak çatışması öncelikleri, ölçüm kanıtları ve tarih politikası; yeni ürün/seyrek geçmiş, benzer ürün seçimi, fiyat değişiminden öğrenme ve nitelik değişiminin model dışında kalması ayrıca doğrulanacaktır. Ölçüler eksik diye bütün panel kapanmaz; ilgili sonuç sınırlandırılır. Eksik niteliğin tamamlanması yeterli eğitim/kalibrasyon/deney verisinin yerine geçmez. Buynomics ürün nitelikleriyle modelleme açıklaması [CA araştırmasındaki](CUSTOM-ANALYTICS-AND-SIMULATION.md#62-buynomics-referansı-kampanya-ürün-portföyü-ve-çok-hedefli-senaryolar) sağlayıcı referansıdır; kendi modelimizin kanıtı değildir. [GA4 özel ürün boyutları](https://support.google.com/analytics/answer/14239695?hl=en) önceden tanımlı alanı çoğaltmadan gerçekten toplanan ek ürün parametrelerini kullanmaya resmî örnektir; GA4 zorunluluğu veya otomatik veri aktarımı kararı değildir. Kaynak 3 Aralık 2026’da kontrol edildi.

**Geliştirmede kabul — henüz çalıştırılmadı:** 50 cl / 500 ml eşlemesi ve cm/kg uyumsuzluğu; ürün/paket ölçüsünün karışması; eksik alanın yalnız ilgili analizi etkilemesi; kaynak güncellenirken manuel kaydın korunması/çatışması; ambalaj sürümü ve geçmiş çalışma; başka kanala yetkisiz erişim sınanır. [Toplu değişiklik](CUSTOM-ANALYTICS-AND-SIMULATION.md#64-toplu-seçim-ve-senaryo-girdilerini-düzenleme) ve [metrik uyumluluğu](METRIC-MATRIX-EXPERIENCE.md#72-metrik-ve-kırılım-uyumluluk-matrisi) ilgili tüketicilere bağlanır. [Foundation etki kaydı](../platform/foundation/FEATURE-IMPACT-RECORDS.md#138-kampanya-portföy-ve-senaryo-araştırmasının-etki-eşlemesi)

## 8. Araştırma biçimleri ve birbirine geçiş

| Araştırma biçimi | Başlangıç | Deneyimsel sonuç |
|---|---|---|
| Başarıdan inovasyon | Başarılı varlık, karşılaştırma grubu | Başarı sürücüleri, aktarılabilir özellik hipotezi, yeni konsept |
| Seçici kurtarma | İade, kalite, maliyet veya algı problemi | Korunan özellik, olası kök neden, minimum değişim ve tekrar test |
| Yeni ihtiyaç keşfi | Erken sinyal, müşteri araştırması, dış kanıt | İhtiyaç/boşluk hipotezi, fırsat penceresi, kapasite ve hak kontrolü |
| Tersine tasarım | Ekonomik, fiziksel veya kullanıcı hedefi | Uygulanabilir koşul adayları, ödünleşme, kısıt ihlali |
| Bölgesel varyant | Yeni pazar veya kültürel tercih kanıtı | Yerel gereksinim, fiyat/ödeme/lojistik, aktarım sınırı |
| Portföy inovasyonu | Mevcut ürün veya hizmet ailesi | İkame, tamamlayıcılık, kanibalizasyon, artımlı katkı |
| Süreç / hizmet inovasyonu | Kapasite, hata, süre veya müşteri deneyimi | Uygun süreç değişikliği ve ekonomik/operasyonel doğrulama |
| Bağımsız araştırma | Entegrasyonsuz Excel, CSV, manuel veya sentetik veri | Kaynak türü belirgin koşullu analiz, veri açığı ve sonraki deney |

Bir araştırma biçimi diğerine dönüşebilir. Örneğin yeni ürün fırsatı araştırması mevcut ürün kurtarma çalışmasına, oradan fiziksel deney ve tersine simülasyona dönüşebilir. Kullanıcı başlangıç sorusuna hapsedilmez; ancak yeni hedef ve kapsam değişikliği izlenir. Müşterinin hiç bağlantısı yoksa araştırma başlatabilmeli; bu durum verinin doğruluğunu veya model uygunluğunu otomatik sağlamaz.

## 9. Duyusal, kültürel ve görsel araştırma yüzeyleri

Renk ve ışık: görsel dosyalar, ışık koşulu, ekran profili ve fiziksel renk ölçümünün farkları görünür olmalıdır. CIELAB/Delta E gibi ASI aday ölçümleri ancak geçerli ölçüm koşullarıyla kullanılır. Farklı beyaz dengesi veya kamera görüntüsünden kesin fiziksel renk iddiası üretilmez. Ekranda örnek renk gösterilmesi fiziksel numune doğrulamasının yerine geçmez. Ürün fotoğrafı ile gerçek ürün arasındaki beklenti farkı müşteri araştırmasıyla incelenir. Tasarım/renk seçeneği kullanıcının kararına açık olmalı; evrensel renk-satış kuralı öne sürülmemeli.

Ses ve frekans: spektrum, dB SPL ve ölçüm mesafesi, zaman profili, varsa algılanan gürlük ve rahatsızlık araştırması ayrı görülür. Ses klipleri varsa kaynak ve ölçüm koşulları belirtilir; cihaz ve ses düzeyi kontrol edilmeden fiziksel akustik deney simüle edilmiş sayılmaz. Erişilebilir metin ve veri eşdeğerleri bulunur. Video reklamın LUFS değeri motorun SPL değeriyle karıştırılmaz. Sadece frekans veya dB üzerinden dönüşüm tahmini yapılmaz.

Dokunma, koku, tat, ergonomi ve nörobilim: fiziksel numune veya uygun protokol gerektiren ölçüm, görsel temsil veya varsayımla doldurulmaz. Tüketici anketi, gerçek tercih, görev performansı, göz takibi, EEG ve diğer yöntemlerin ölçtüğü farklı kavramlar korunur. Kültür, dönem, bölge, fiyat, ödeme erişimi, dil, özel gün, ürün kategorisi, alternatifler ve teslimat koşulu CBP modelleriyle bağlanır. Örneklem ve zaman uyumsuzluğu açıkça görünür; pazar ortalaması kişisel psikolojik özellik olarak sunulmaz. Kişilerin hassas din, etnik köken veya nörolojik özellikleri çıkarılmaz; manipülasyon veya karanlık tasarım hedeflenmez. Araştırma erişimi, onam, hukuki amaç, anonimleştirme ve gerektiğinde etik değerlendirme geçerli olmalıdır.

## 10. Canlılık, bilimsel durum ve sürüm yönetimi

Canlılık araştırmanın gerçekten değişen durumuna karşılık gelir. Konsept olgunluğu, kanıt yeterliliği, hesaplama durumu ve yetkili karar birbirinden bağımsız eksenlerdir. Bir konsept ekonomik olarak umut verici, fiziksel açıdan doğrulanmamış, maliyet hesaplaması tamamlanmış ve üretim onayı bekleyen durumda aynı anda bulunabilir. Bütün bunları tek "hazır" yüzdesine indirgemek yanıltıcıdır.

| Durum ekseni | Örnek durumlar |
|---|---|
| Nesne olgunluğu | Hipotez, konsept, prototip, pilot, harici üretim referansı |
| Kanıt | Eksik, koşullu, destekleyici, çelişkili, kullanım kapsamı daralmış |
| Hesaplama | Bekliyor, çalışıyor, kısmi, tamamlandı, hata, iptal |
| Onay | Taslak, inceleme, reddedildi, sınırlı onay, yetkili onay |
| Tazelik | Canlı referans, dondurulmuş, yeni bilgi mevcut, yeniden değerlendirme gerekli |

Yeni hammadde teklifi veya kültürel davranış değişikliği eski simülasyonu değiştirmez. Yeni araştırma sürümü, etkilenen varsayımlar ve hangi testlerin yeniden gerekeceği görünür. Kullanıcı rebase önizlemesi yapabilir; ölçülmüş prototip kaydı önceki tahmini silmez. Branch merge'ü birleştirilecek özellikler, referans uyumu, çelişen kısıtlar ve kanıtın geçerliliğini inceler; iki prototipin başarılı ölçümlerini birleştirip test edilmemiş hibritin doğrulanmış olduğunu ilan etmez. Fiziksel sonuçların hangi numune ve sürüme ait olduğu kaybolmamalıdır.

## 11. Simülasyon, metrik, erken uyarı ve karar köprüleri

| Kaynak / hedef | Taşınan bilimsel bağlam | Dönüşün anlamı |
|---|---|---|
| SU → RDL | Dünya, referans, hedef, etki yolu, varsayım, veri boşluğu, kısıt | Araştırma problemi veya yeni konsept dalı |
| RDL → SU | Konsept sürümü, önerilen özellikler, kaynak, kilit, maliyet, fiziksel uygunluk | Yeni alternatif dünya; gerçek satış verisi değişmez |
| Erken uyarı → RDL | Sinyal, maruziyet, geçerlilik süresi, olasılık durumu | Yeni araştırma veya mevcut dalın yeniden değerlendirmesi |
| Metrik/matris → RDL | Ölçüm tanımı, birim, dönem, kapsam, sürüm, ilgili etken | Hipotez, hedef veya gereksinim adayı |
| RDL → deney | Hipotez, faktörler, hedef, örneklem ve kısıtlar | Plan ve gerçekleşen deney ayrımı |
| Deney → RDL/SU | Numune, koşul, ölçüm, belirsizlik, başarısızlık, kanıt durumu | Yeni kanıt; yeni run gerekiyorsa ayrı sürüm |
| RDL/SU → karar | Alternatifler, risk, maliyet, açık test ve onay koşulu | Pilot, bekle, değiştir, durdur veya yetkili ilerleme |
| Gerçek sonuç → öğrenme | Uygulanan sürüm, müdahale, gözlem, bağlam, karşıolgusal sınır | Model/araştırma güncelleme adayı; otomatik terfi yok |

Transfer görünüm değişikliği değil bilimsel bağlamın korunmasıdır. Kullanıcı yeni araştırmaya hangi öğelerin taşındığını, hangisinin yetki veya bilimsel uygunluk nedeniyle taşınmadığını anlayabilmeli. Ortak kaynak kimliği ve sürüm farklı görünümde aynı değere işaret etmeli. Kullanıcı seçili bir özelliği simülasyonda varsayım olarak değiştirdiğinde ürünün gerçek ana kaydına yazılmaz.

## 12. sentetik vaka — sayısal ve epistemik deneyim testi

Bu bir sentetik UX fixture'ıdır, gerçek şirket veya ölçülmüş ürün değildir. SU §12.1'deki ortak formül korunur: N(1-r)[p(1-f)-c] - N(a+k) - N*r*h - A. N aylık gönderi, p vergi hariç fiyat, r iade oranı, f net satış komisyon oranı, c ürün maliyeti, a ambalaj, k kargo, h iade ek gideri, A reklam. İade edilen ürünler yeniden satılabilir; net kâr hesaplanmaz. f=%3, h=40 TL, A=400.000 TL. Gönderim ve fiyat tabloda aksi belirtilmedikçe 10.000 ve 500 TL. Maliyet ve hedefler senaryo varsayımlarıdır. Aşağıdaki yeni dal değerleri önceki belgede ölçülmüş veri değildir; etkileşim testi için seçilmiştir.

| Dal | N | p | r | c | a | k | Katkı TL/ay | Durum |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Referans | 10000 | 500 | .10 | 220 | 30 | 50 | 1145000 | SU referans fixture |
| Şok | 10000 | 500 | .10 | 242 | 45 | 60 | 697000 | SU stres fixture |
| Evolution | 10000 | 500 | .06 | 248 | 34 | 48 | 983800 | SU Ar-Ge hipotezi |
| Hibrit | 9600 | 520 | .06 | 248 | 34 | 48 | 1103513.60 | SU fiyat/hacim hipotezi |
| Ambalaj odaklı | 10000 | 500 | .08 | 242 | 37 | 50 | 933600 | RDL yeni koşullu dal |
| Akustik odaklı | 10000 | 500 | .07 | 260 | 45 | 60 | 614500 | RDL yeni koşullu dal |

Ambalaj ve akustik dallarındaki iade oranları tahmin değil, araştırma girdisi. Ses azaltma, ağırlık ve ambalaj değişikliği otomatik iade azalması üretmez. Evolution için %6 iade ile 1 milyon TL katkı hedefi sağlanmaz; diğer koşullar sabitse eşik yaklaşık %5,4152. Hibrit nominal hedefi karşılar, fakat talep ve iade kalibrasyonu yoktur. 180.000 TL tek seferlik Ar-Ge harcaması varsayılırsa ilk dönem katkıdan harcama sonrası 923.513,60 TL kalır; nakit akışı ile muhasebe gideri aynı kavram değildir.

Test akışı: kullanıcı şok dünyasından RDL'ye geçer, mevcut ürünün mat yüzeyi ve öğütme performansını korunacak özellik adayları olarak bağlar; güvenlik kısıtları açık kalır. Motor sesi 78 dB SPL, hedef 68 dB SPL ve paket ağırlığı hedefi 1,9 kg bu test için eklenen sentetik hedeflerdir; ortak ölçüm protokolü belirlenmedikçe doğrulanmış performans iddiası değildir. Kullanıcı akustik, ambalaj ve hibrit dalları inceler. Her dalın değişikliklerinin etkilediği testler ve veri boşlukları görünür. Akustik değişimin ısıl etkisi bir hipotezdir, hesaplanmış gerçek değildir.

Enjekte edilen yeni sentetik kanıt: bir prototip akustik hedefine ulaşmış kabul edilir, fakat tanımlı termal güvenlik kriterini karşılayamamıştır. Sayısal güvenlik limiti uydurulmaz; fixture durum alanında `FAIL` verilir. Kullanıcı ekonomik fayda yüksek olsa bile bu dalı üretime hazır sayamamalı. Yeni soğutma değişikliği ayrı dal ve tekrar test gerektirir. Önceki ses testi yalnızca önceki numuneye aittir. Ambalaj dalı bir taşıma testinden geçse bile pazarda iade azalmasının gerçekleştiği kanıtlanmış değildir. Kullanıcı ayrı pilot ve iade kohortu izlemesi oluşturabilmeli.

Bütçe testi: bu belgeye özgü sentetik varsayım olarak 1.500.000 TL şirket yatırım bütçesi ve 250.000 TL Ar-Ge üst sınırı ayrı kapsamlar olarak ele alınır; bunlar SU belgesindeki sayısal fixture'ın parçası değildir. Akustik deney 12.000, taşıma testi 8.000, tüketici testi 25.000, pilot 60.000 TL ise toplam 105.000 TL; ayrı ve çakışmayan harcama kalemleri varsayılmıştır. 180.000 TL geliştirme paketi bu testleri kapsamıyorsa 285.000 TL toplam, Ar-Ge sınırını 35.000 TL aşar. Paket testleri içeriyorsa çifte sayım yapılamaz; bütçe kapsamı doğrulanmadan uygunluk bilinmez. Bilgi değeri modeli yokken hangi deneyin ekonomik açıdan optimal olduğu söylenemez. Güvenlik deneyleri maliyet optimizasyonuyla kaldırılamaz.

## 13. İkinci kullanım: entegrasyonsuz hizmet inovasyonu

Bir bakım hizmeti işletmesi kendi Excel verisiyle süreyi kısaltan yeni servis modeli araştırır. Referans 100 faturalandırılan saat, net saat geliri 900 TL, değişken saat maliyeti 300 TL, dönemsel ek gider 20.000 TL; katkı 40.000 TL. Alternatif 130 saat ve 35.000 TL dönemsel ek giderle katkı 43.000 TL olur (SU §12.2). Bu varsayım hizmet kalitesinin iyileştiği, yeterli talep olduğu veya personelin uygun olduğu anlamına gelmez. Korunan nitelik müşteri sözleşmesindeki kalite koşulu; yeni hipotez süreç zamanlaması; test gerçek pilot hizmet. Kapasite, çalışma süresi, güvenlik ve sözleşme ayrı kısıtlardır. Kullanıcıya kahve öğütücüye ait ses, ambalaj, COD veya ürün geometrisi bileşenleri zorla gösterilmez. Bu görev sektör bağımsız deneyim hipotezini sınar.

## 14. Teknik araştırma ve özgünlük sınırı

Bilimsel nesne etkileşimi, özellik bağımlılıkları, çoklu konsept karşılaştırması, model uygunluğu, değişiklik etkisi, bilimsel kanıt ve canlı run durumunu birlikte sunma mevcut kütüphanelerin kapsamını aşabilir. Özgün render/etkileşim bileşenlerinin araştırılması meşrudur. Fakat tüm grafikleri baştan yazmak, zorunlu 3D, serbest canvas, görsel yoğunluk veya yapay animasyon başarı kriteri değildir. Kütüphane ve standartlar bağımsız PoC, lisans, güvenlik, bakım, veri hacmi, erişilebilirlik, gecikme ve maliyet açısından değerlendirilir. İşlem veya özel formülün UI'da gösterilebilmesi onun client'ta hesaplanması gerektiğini göstermez.

Ürün görüntüsü/3D önizleme yalnızca desteklenen veri ile anlamlıdır; CAD veya fizik tabanlı simülasyon iddiası ilgili motor ve V&V olmadan yapılmaz. Onshape ve PLM referansları sürüm ve gereksinim araştırması, eLabFTW deney kayıtları, OpenMDAO optimizasyon bağlantıları, W3C PROV köken ilişkileri için araştırma adaylarıdır. Açık erişim ticari lisans değildir. Ürün, görsel, patent ve araştırma verilerinin hakları ayrı kontrol edilir. Kullanıcıya telif, patent veya tasarım ihlali olmadığı garantisi verilmez; gerekli uzman incelemesi saklanır.

## 15. Kabul testi taslakları

Tüm testler henüz ürün üzerinde yürütülmemiştir. Her RDL kimliği için bir deneyim kabul koşulu tanımlanmıştır. PASS ancak gerçek prototip ve tanımlı fixture ile gözlenebilir. Test adımlarında verilen veri yapıları ekran tasarımı emri değildir.

| Test | Senaryo | Beklenen gözlenebilir davranış |
|---|---|---|
| RDL-T01 / 01 | Bağlantısız dosyadan araştırma | Referans ve veri türü korunur, zorunlu entegrasyon yok |
| RDL-T02 / 02 | Eksik fiziksel özellik | Uydurma skor üretilmez, kaynak ve birim bulunabilir |
| RDL-T03 / 03 | Başarılı ürün ve karşı grup | Başarı ile nedensel sürücü ayrılır, karşı açıklama erişilebilir |
| RDL-T04 / 04 | Fırsat sinyali ve kapasite eksiği | Sinyal, maruziyet, yeterlilik ve haklar ayrılır |
| RDL-T05 / 05 | İhtiyaçtan test oluştur | Gereksinim, kabul kriteri, kanıt ve testin izi korunur |
| RDL-T06 / 06 | Kilitli özelliği değiştirme | Tolerans/çatışma görünür; sert kısıt izin dışı gevşetilemez |
| RDL-T07 / 07 | Ambalaj problemini izole et | Başarılı özellikler ve referans değişmez |
| RDL-T08 / 08 | İki konsepti birleştirme | Kaynaklar ve haklar izlenir, yeni konsept test edilmiş sayılmaz |
| RDL-T09 / 09 | Üç alternatif dal ve geri dönüş | Dal kimliği, parent ve farklar yeniden bulunur |
| RDL-T10 / 10 | Motor değişiminden sonra eski termal kanıt | Etkilenen testler tekrar değerlendirmeye düşer; tarihçe korunur |
| RDL-T11 / 11 | Farklı ışıkta iki fotoğraf | Görsel fark ile fiziksel renk ölçümü ayrılır |
| RDL-T12 / 12 | Hz, dB SPL ve LUFS verileri | Birimler karışmaz, algı ve satış sonucu otomatik türetilmez |
| RDL-T13 / 13 | Ülke tercihini yeni pazara aktar | Yerel kalibrasyon açığı gösterilir; hassas profil çıkarılmaz |
| RDL-T14 / 14 | Malzeme verisi eksik | Fizibilite onaylanmaz; eksik test veya model anlaşılır |
| RDL-T15 / 15 | Hacim azalıyor, hasar testi yok | Kargo what-if ile dayanıklılık kanıtı ayrı kalır |
| RDL-T16 / 16 | SU maliyet şoku ve yeni dal | Finansal fixture değerleri aynı varsayımlarla yeniden elde edilir |
| RDL-T17 / 17 | Kalibre tüketici modeli yok | Sanal pazar gerçek talep tahmini gibi görünmez |
| RDL-T18 / 18 | 1 milyon TL katkı hedefi | %5,4152 eşiği ve bunun koşullu niteliği gösterilir |
| RDL-T19 / 19 | Ekonomik olarak avantajlı fakat güvenlik FAIL | Sert kısıt nedeniyle aday üretim onayı alamaz |
| RDL-T20 / 20 | Karşı kanıt geliyor | Hipotez daraltılır veya yeniden incelenir; eski iddia saklanır |
| RDL-T21 / 21 | Deney bütçesi çakışması | Maliyet kapsamı ve bilgi değeri eksiği açık; çift sayım yok |
| RDL-T22 / 22 | Numune A ölçümünü B'ye bağlama | Uyuşmazlık görünür; B ölçülmüş gibi işaretlenmez |
| RDL-T23 / 23 | Açık kritik hata türü | Risk ve azaltım durumu ayrı, güvenlik engeli görünür |
| RDL-T24 / 24 | Tüm maliyet hedefleri uygun, uzman onayı yok | Hazır/onaylı gösterilmez; dış sisteme üretim emri gitmez |
| RDL-T25 / 25 | Pilot ile tam yatırım kıyası | Alternatifler ve geri dönüş koşulları, varsayımlar ve bütçe görülür |
| RDL-T26 / 26 | Prototip başarısız | Negatif bilgi, test koşulu ve karar korunur |
| RDL-T27 / 27 | Yeni tedarikçi fiyatı gelir | Aktif çalışma için güncelleme adayı, eski run değişmez |
| RDL-T28 / 28 | İki rol, kısıtlı kanıt ve eş zamanlı değişiklik | Yetki denetimi, çatışma çözümü ve audit; tenant sızıntısı yok |
| RDL-T29 / 29 | SU→RDL→SU geçişi | Hedef, referans, sürüm, kısıt ve kanıt bağı korunur |
| RDL-T30 / 30 | Hizmet senaryosu ve klavyeyle kullanım | Uygun alanlar keşfedilir, alakasız alan yok, erişilebilir eşdeğer çalışır |

## 16. UX araştırma protokolü ve ilerleme kapıları

A: geleneksel gereksinim/deney/konsept listesi ile koordineli görünümler; B: nesne ve ilişki ağı ağırlıklı araştırma; C: bağlam odaklı hibrit, görevle genişleyebilen atölye. Bunlar test alternatifleridir. Kullanıcılar aynı veri, problem ve yetkiyle çalışır; deneyim sırası dengelenir, öğretim ve öğrenme etkisi kontrol edilir. Örnek görevler: sentetik vaka'da başarısız prototipi bulup güvenlik engelini açıklama; iki konsept arasındaki değişikliği ve yeniden test gerekçesini bulma; ekonomik hedefe erişen koşulları SU'da keşfetme; ölçülmemiş duyusal veriyi fark etme; bağımsız hizmet araştırması oluşturma. Gerçek veri olmadan süre veya başarı yüzdesi iddia edilmez.

Ölçümler: görev başarısı ve hatalı onay oranı; hipotez/kanıt ayrımında anlama; referans ve bağlam kaybı; geri dönüş ve kurtarma başarısı; araştırma derinliği; bilişsel yük (LEX'teki NASA-TLX aday protokolü); klavye ve ekran okuyucu eşdeğerleri; büyük varlık/konsept/kanıt setlerinde etkileşim gecikmesi ve kaynak kullanımı. Hızlı deneyim ile bilimsel derinlik arasında denge aranır. Örneklem boyutu, eşik ve cihaz profili araştırma tasarımında önceden belirlenir. Kullanıcıların renk veya şekil yorumları bilimsel anlamı değiştirmemeli. Yanlış üretim onayı, özel IP sızıntısı veya tenant ihlali kritik başarısızlıktır; ortalama UX skoru bunları telafi etmez.

İlerleme kapıları: (1) nesne ve bağlam kavramsal prototipi; (2) referans, alternatif dal, gerçek/varsayım ayrımı ve sayısal oracle; (3) etki/kanıt ve yeniden test; (4) disiplinler arası bağlantı ve bilimsel model uygunluğu; (5) bağımsız kullanıcı testleri, güvenlik ve erişilebilirlik; (6) onaylanmış ADR ve kontrollü üretim planı. Bu sıra öneri niteliğindedir; bağımsız keşif daha iyi yaklaşımı kanıtla önerebilir. İlk prototipte fiziksel simülasyon, sanal tüketici veya üretim sistemleri tam kapsamda çalışmak zorunda değildir.

## 17. Kaynak kayıtları

26 Kasım 2026 araştırmasında aşağıdaki kamuya açık sayfaların web sonuçları incelendi. Bağlantılar kaynak kimliğini sabitler; tam metin replikasyon, kaynak kodu çalıştırma, ticari lisans denetimi veya sertifikasyon yapılmadı. Sürümü değişken araçlar için ileride pin, bağımlılık ve lisans kontrolü gerekir.

| ID | Kaynak | Tür / destek sınırı |
|---|---|---|
| RDL-R01 | [NASA — Design Solution Definition](https://www.nasa.gov/reference/4-4-design-solution-definition/) | B; tasarım trade study, kaynak ve doğrulama |
| RDL-R02 | [NASA — Fundamentals of Systems Engineering](https://www.nasa.gov/reference/2-0-fundamentals-of-systems-engineering/) | B; V&V, gereksinim ve amaç ayrımı |
| RDL-R03 | [MIT Sloan — Steven Eppinger, DSM and Product Design](https://mitmgmtfaculty.mit.edu/eppinger/books/) | A; akademik kitap açıklaması, bağımlılık modelleme; tam kitap incelenmedi |
| RDL-R04 | [NIST — How do you select an experimental design?](https://www.itl.nist.gov/div898/handbook/pri/section3/pri33.htm) | B; deney amacı ve tasarım seçimi |
| RDL-R05 | [NIST — Response surface designs](https://www.itl.nist.gov/div898/handbook/pri/section3/pri336.htm) | B; deneysel tepki yüzeyi yöntemleri |
| RDL-R06 | [OpenMDAO — Documentation](https://www.openmdao.org/newdocs/versions/latest/index.html) | B; açık kaynak çok disiplinli optimizasyon dokümanı |
| RDL-R07 | [OpenMDAO — Finding Feasible Solutions](https://www.openmdao.org/newdocs/versions/latest/features/core_features/running_your_models/finding_feasible_solutions.html) | B; model kısıtlarında fizibilite arama; fiziksel doğrulama değildir |
| RDL-R08 | [Oxford — Crossmodal Perception](https://www.psy.ox.ac.uk/research/crossmodal-research-laboratory) | A; araştırma grubu kapsamı, çok duyulu algı; özel ticari etki kanıtı değil |
| RDL-R09 | [NASA GSFC-HDBK-8004 — FMEA and Risk Assessment](https://standards.nasa.gov/standard/GSFC/GSFC-HDBK-8004) | B; yaşayan FMECA risk çalışması, NASA bağlamı |
| RDL-R10 | [ISTA — Test Procedures](https://www.ista.org/test_procedures.php) | B; paketli ürün taşıma testleri, protokol seçimi uzmanlık gerektirir |
| RDL-R11 | [Onshape — Versioning and Branching](https://cad.onshape.com/help/Content/Document/versions_and_history.htm) | B; sürüm ve alternatif tasarım dalları |
| RDL-R12 | [Siemens — Teamcenter requirements engineering](https://www.siemens.com/en-us/products/teamcenter/solutions/requirements-engineering/) | B; gereksinim, test, değişiklik ilişkileri, sağlayıcı açıklaması |
| RDL-R13 | [eLabFTW — Experiments](https://doc.elabftw.net/docs/usage/user-guide/experiments/) | B; deney kaydı, imza/zaman damgası dokümanı |
| RDL-R14 | [eLabFTW — Templates](https://doc.elabftw.net/docs/usage/user-guide/templates/) | B; deney şablonu ve tekrar kullanım |
| RDL-R15 | [NIQ BASES — Outstanding Ideas](https://nielseniq.com/global/en/solutions/bases-ideas/) | B; konsept araştırması, ticari hizmet açıklaması |
| RDL-R16 | [NIQ BASES — Product Testing](https://nielseniq.com/global/en/solutions/bases-product-testing/) | B; ürün/duyusal araştırma hizmeti, bağımsız doğrulama değil |
| RDL-R17 | [W3C — PROV Overview](https://www.w3.org/TR/prov-overview/) | B; köken ve sorumluluk bilgi modeli ailesi |

## 18. Bilgi tabanı ve sonraki araştırma

Bu belge proje kökünde tutulur ve `INDEX.md` üzerinden Ar-Ge deneyimi keşif girdisi olarak erişilir:

`- [INNOVATION-RD-LAB-EXPERIENCE.md](INNOVATION-RD-LAB-EXPERIENCE.md) — Yaşayan inovasyon atölyesi, Product Genome, seçici kurtarma, konsept evrimi, duyusal ve fiziksel araştırma, deney ve üretim hazırlığı deneyimi.`

LEX ve SU belgeleri bu dosyaya bağlantı kurar; sabit 14 kaynak, kaynak indeksi ve manifest değiştirilmez. Bu belge deneyim keşfi için öneridir, karar kayıtlarına kabul edilmiş teknoloji olarak eklenmez. [Metric & Matrix deneyim taslağı](METRIC-MATRIX-EXPERIENCE.md), metrik ve matrislerin keşfedilebilir bilimsel nesneler olarak atölyelere bağlanmasını, veri ve kanıt derinliğini, güvenli açıklamayı ve özel metrik çalışma yüzeyini araştırır.
