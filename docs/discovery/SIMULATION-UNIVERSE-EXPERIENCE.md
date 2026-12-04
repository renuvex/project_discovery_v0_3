---
id: EXP-SIM-001
version: 0.1.0
status: discovery-proposal
language: tr-TR
date: 2026-11-26
---
# Simulation Universe — Living Scientific Simulation Experience

> **Belge kartı** · Durum: keşif adayı ([sözlük](../INDEX.md#belge-durumu)) · Okuma katmanı: P 1, Y 5, U 22 aday · Ortak yetenekler: [OY-11](../CAPABILITY-MAP.md#oy-11) [OY-14](../CAPABILITY-MAP.md#oy-14) [OY-20](../CAPABILITY-MAP.md#oy-20) [OY-22](../CAPABILITY-MAP.md#oy-22) [OY-23](../CAPABILITY-MAP.md#oy-23) [OY-24](../CAPABILITY-MAP.md#oy-24) [OY-25](../CAPABILITY-MAP.md#oy-25) [OY-26](../CAPABILITY-MAP.md#oy-26) [OY-27](../CAPABILITY-MAP.md#oy-27) [OY-28](../CAPABILITY-MAP.md#oy-28) [OY-30](../CAPABILITY-MAP.md#oy-30) [OY-33](../CAPABILITY-MAP.md#oy-33) [OY-34](../CAPABILITY-MAP.md#oy-34) [OY-36](../CAPABILITY-MAP.md#oy-36) [OY-38](../CAPABILITY-MAP.md#oy-38) [OY-40](../CAPABILITY-MAP.md#oy-40) [OY-42](../CAPABILITY-MAP.md#oy-42) [OY-44](../CAPABILITY-MAP.md#oy-44)
> Simülasyon atölyesi, senaryo dünyaları ve bilimsel etkileşim adayları (SU).

## 1. Amaç ve karar sınırı

Bu belge, sektörden bağımsız bilimsel zekâ ekosisteminin simülasyon yeteneklerinin kullanıcıya nasıl dışa vurulacağını araştırır. Simulation Universe çalışma adıdır; ürün adı, menü adı, servis adı veya onaylanmış UI spesifikasyonu değildir. Kullanıcının talebi: birkaç grafik, seçenek veya hesap makinesi yerine geniş, canlı, birbirine bağlı bilimsel bir atölye. Bu atölye hem basit bir what-if işlemini hem de aylar süren çok disiplinli araştırmayı destekleyebilecek bir deneyim ölçeğine sahip olmalıdır. Klasik arayüzlerin taklidi değil, kendi bilimsel çekirdeğimizin özgün yeteneklerinden doğan etkileşim hipotezleri araştırılır.

Belge, uygulama emri, zorunlu ekran dizilimi, renk paleti, fiziksel frontend mimarisi veya kütüphane seçimi değildir. Kullanıcı için anlamlı deneyim sonuçları, bilimsel durum sözleşmeleri ve karşılaştırılabilir araştırma soruları tanımlanır. Sistem kullanıcıya ne yapacağını zorla söylemez; alternatif koşulları, etkileri, kanıtları, sınırları ve tercih ödünleşmelerini inceleme olanağı verir. Yetkili öneri varsa bunun tavsiye niteliği, gerekçesi ve belirsizliği açık kalır. Simülasyon gerçek fiyatı, reklamı, üretimi, ödeme koşulunu veya finansal kaydı değiştirmez. D-013 gereği sohbet/ajan sohbeti yoktur; özgün hesaplamalar LLM'ye bağlı değildir. D-010 ve SRC-187–202 uyarınca özel algoritmalar korunur; standart finansal açıklama ve kendi verisinin denetimi engellenmez.

Canlılık, dekoratif hareket veya biyolojik beyin modeli değildir. Canlılık; araştırma durumunun anlamlı değişmesi, ilişkili bilimsel nesnelerin yeni bilgiyle zenginleşmesi, bağımsız alternatiflerin gelişmesi ve kullanıcının bunları kontrol edebilmesidir. Her anda bütün modellerin hesaplanması, zorunlu ağ görünümü veya sonsuz canvas amaç değildir.

## 2. Kaynak izlenebilirliği

| Kaynak | Korunan sözleşme / deneyim genişletmesi |
|---|---|
| [SRC-094–096, 102, 106–112, 115](../sources/05-bilimsel-ticari-zeka.md) | Matris ilişkileri, ortak durum, nedensellik, model uygunluğu, belirsizlik, dijital ikiz, karar ve hesaplama ekonomisi |
| [SRC-119–141](../sources/06-global-olay-zekasi.md) ve [SRC-142–162](../sources/07-makroekonomik-zeka.md) | Dış olay ve rejim, maruziyet, zaman ve uygunluk; olayın koşullu dünyaya aktarılması |
| [SRC-163–186](../sources/08-kullanici-deneyimi.md) | Aşamalı bilimsel derinlik, erişilebilirlik, açıklama |
| [SRC-187–202](../sources/09-fikri-mulkiyet-korumasi.md) | Server-only IP, güvenli çıktı, çıkarım ve sorgu istismarı denetimi |
| [SRC-203–222](../sources/10-analitik-deneyim.md) | Ortak etkileşim, zaman, görsel doğruluk, veri yoğunluğu ve özel analiz |
| [SRC-223–242](../sources/11-ticari-analiz-terminali.md) | Strategy Lab (231), screener, terminal, indikatör, olay ve araştırma; mevcut finansal veriyi değiştirmeme |
| [SRC-243–268](../sources/12-enterprise-guvenlik-ve-davranis.md) | Organizasyon, yetki, izolasyon, ekip ve bilimsel davranış ölçümü |
| [SRC-269–293](../sources/13-ekosistem-yonetisimi.md) | Ölçüm bütünlüğü, point-in-time, belirsizlik yayılımı, deney ve karar geçmişi, operasyon ve veri hakları |
| [CUSTOM-ANALYTICS-AND-SIMULATION](CUSTOM-ANALYTICS-AND-SIMULATION.md) | CA-01–15; kullanıcı metrikleri, şablon, koşul ve senaryo yaşam döngüsü |
| [HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT](HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md) | HCA-01–04, bağımsız dosya/manüel mod, veri sınıfları, run sözleşmesi |
| [ENTERPRISE-ECOSYSTEM-INTEGRATION](ENTERPRISE-ECOSYSTEM-INTEGRATION.md) | Özel varlık ve veri akışı, sektörel bağlama |
| [ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION](ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md) | ASI; dinamik maliyet, Ar-Ge, geri kazanım, sanal pazar, fiziksel ve duyusal araştırma |
| [ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION](ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION.md) | Erken sinyal, karar penceresi, olasılıksal uyarı |
| [SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE](SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md) | SCE-01–26; öz-eleştiri, gerçek opsiyon, dinamik strateji, deney, performative prediction |
| [CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE](CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE.md) | CBP; yerel bağlam, tercih, ödeme, indirim, uplift, aktarım uygunluğu |
| [LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE](LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md) | LEX-01–24; bilimsel nesneler, etkileşim grameri, bağlı görünümler, canlı/donmuş durum ve bağlam |

Bu belge önceki bilimsel sözleşmeleri değiştirmez. Kaynak bağlantıları PROJECT_DISCOVERY_V0_3 içindeki sabit kaynak kopyalarına gider. Gelecekteki Ar-Ge Lab, Metric & Matrix, Research, Decision ve Rendering belgeleri bu çalışmayı referans alabilir; henüz oluşturulmamış belgelere geçerli bağlantı verilmez. Eşleştirme üst düzeydir; tüm 293 kaynak bölümünün yeniden atomik denetimi değildir.

## 3. Kanıt temelli deneyim araştırması

A: akademik yöntem/araştırma; B: resmî standart veya ürün/araç dokümantasyonu; C: bize özgü doğrulanmamış deneyim hipotezi; D: kendi ürünümüzün ölçülmüş deneyim sonucu. Bu belge A/B/C içerir; D henüz yoktur. Aşağıdaki bulgular, ürünlerin tam sürümlerinin kullanıldığı benchmark değil, kamuya açık açıklama ve özet incelemesidir.

| Kanıt | Kaynağın gerçekten desteklediği | Bizim araştırma sorumuz (C) |
|---|---|---|
| SU-R01 | Canlı simülasyon gözlemi ve uygun steering parametreleri | Ticari senaryoda değişiklik önizlemesi, checkpoint ve kontrollü yeniden hesaplama nasıl anlaşılır? |
| SU-R02–03 | Birden fazla deney türü, parametre varyasyonu, optimizasyon | Deney türü seçimi kullanıcıya yöntem anlamı üzerinden nasıl sunulur? |
| SU-R04–05 | Keşifsel modelleme, senaryo keşfi ve robust karar | Tek tahmin yerine başarısızlık bölgeleri ve farklı geleceklerde dayanıklılık nasıl keşfedilir? |
| SU-R06 | Duyarlılık yöntemleri (Sobol, Morris, FAST) | Yerel değişim, küresel duyarlılık ve bağımlı girdiler arasındaki fark nasıl anlatılır? |
| SU-R07 | Model deneylerini kaydetme ve tekrarlama | Senaryo ailesinin toplu çalışma geçmişi nasıl anlaşılır kalır? |
| SU-R08–09 | Hesaplama ve optimizasyon case kayıtları | Ara sonuç, son geçerli çıktı ve optimum adayı kullanıcı tarafından nasıl ayırt edilir? |
| SU-R10 | Model exchange, co-simulation ve scheduled execution arayüzleri | Birden fazla model çalışırken veri uyumu, zaman ve başarısızlık sınırları nasıl görünür? |
| SU-R11–12 | Model/simülasyon güvenilirliği ve yaşam döngüsü | Kullanıcı, sonucu hangi kullanım amacı için güvenilir sayabileceğini nasıl anlar? |
| SU-R13 | Kaynak geçmişi veri modeli | Deney, girdi, çıktı ve karar kökeni nasıl birlikte gezilir? |
| SU-R14 | Biyolojik simülasyon deneylerinin makinece tanımlanması | Alanımıza özgü tekrar üretilebilir çalışma tanımı ve paylaşım sözleşmesi nasıl oluşturulur? |
| SU-R15–16 | Ensemble/belirsizlik gösterimlerinin algı üzerindeki etkisi | Dağılım, senaryo ve güven aralığı yanlış kesinlik üretmeden nasıl anlatılır? |
| SU-R17 | Etkileşimli karşıolgusal açıklamaların keşfi | Tahmin modelini değiştiren girdi ile gerçek dünyada uygulanabilir müdahale nasıl ayrılır? |
| SU-R18 | Simülasyon çalışmalarında provenance yakalama | Araştırmanın yalnızca sonucu değil, yürütme süreci de nasıl denetlenebilir? |

NASA ve SED-ML gibi alan-spesifik kaynaklardan ilham alınması uygunluk, sertifikasyon veya doğrudan format seçimi iddiası değildir. FMI algoritmaların kendisini veya doğru eşleştirme kurallarını belirlemez. NetLogo ajanları simüle edilen varlıklardır; kullanıcıyla sohbet eden AI ajanları değildir. Model açıklaması nedensel müdahale kanıtı değildir. Görselleştirme araştırmalarının hedef kitleleri ve görevleri farklıdır; doğrudan ticari UX performansına genellenmez.

## 4. Atölyenin özgün deneyim ilkeleri

1. **World as an object:** referans, alternatif koşullar, hedefler, kaynak ve model bağları bir araştırma nesnesi oluşturur. Kullanıcı bir dünyayı inceleyebilir, karşılaştırabilir, kopyalayabilir veya araştırmasını genişletebilir. Dünya, fiziksel 3D ortam anlamına gelmez.
2. **Research as composition:** problem etrafında uygun araçlar ve bilimsel nesneler ilişkilendirilir. Bir metrikten etki incelemesine, oradan senaryoya, deney veya Ar-Ge dalına geçiş bağlamı kaybetmez. Her çalışma tüm bilimsel ekosistemleri zorunlu çalıştırmaz.
3. **Changes as inspectable hypotheses:** fiyat, ambalaj, kapasite, bölge, politika veya model değişikliği yalnızca yeni bir sayı değildir. Değişiklik, kaynağı, koşulu, etkilediği ve etkilemediği alanlarla incelenebilir bir nesnedir.
4. **Multiple truths distinguished:** gözlenen gerçek kayıt, onaylı düzeltme, plan, sentetik örnek, varsayım, tahmin ve nedensel tahmin görünüşte birleşmez. Gerçekleşen ile simülasyon aynı ölçeğe alınabilir ama birbirinin yerine geçmez.
5. **Live yet reproducible:** yeni bilgi, yeni sürüm adayını oluşturabilir; eski bilimsel sonucu sessizce değiştirmez. Kullanıcı referansı sabitleyebilir, yeni değişiklikleri kabul/reddedebilir.
6. **Depth without clutter:** hızlı sonuç, profesyonel araştırma ve bilimsel inceleme aynı semantik nesneleri kullanır. Kullanıcı yalnızca ihtiyacı kadar derinleşir; boş veya bloklu alanların sebebi anlaşılır.
7. **Action remains separate:** deney, hipotez ve karar üretim işlemi değildir. Dış sistemlerde değişiklik ayrı açık yetki ve onay sürecine bağlıdır.

## 5. Deneyim yetenekleri kataloğu

P0 ortak güvenilirlik ve keşif sözleşmesi; P1 ilk atölye prototipiyle araştırılacak; P2 ileri bilimsel ve teknik uygunlukla araştırılacak. Bu öncelikler MVP kapsamı kararı değildir. Her SU kaydı LEX ve var olan CA/HCA/ASI/SCE/CBP yeteneklerinden yararlanır; yeni bağımsız servis sayısı değildir.

| ID | Yetenek | Kullanıcı deneyimi sonucu | Öncelik |
|---|---|---|---|
| SU-01 | World & Baseline Identity | Referansın veri kesiti, kapsamı ve sürümü anlaşılır | P0 |
| SU-02 | Independent Data Workshop | Entegrasyonsuz CSV/XLSX, manuel, sentetik veya hibrit veriyle araştırma yapılabilir | P0 |
| SU-03 | World Composition | Uygun varsayım, olay, model, hedef, veri ve değişkenler aynı bağlamda bir araya gelir | P1 |
| SU-04 | Variable & Intervention Exploration | Sabit, kontrol edilebilir, dışsal, belirsiz ve türetilmiş değişkenler ayrılır | P0 |
| SU-05 | Impact Path Interaction | Doğrudan/dolaylı etki, gecikme, etkileşim ve bilinmeyen yollar keşfedilir | P1 |
| SU-06 | Model Eligibility Experience | Kullanılan, hariç, eksik, çelişkili ve uygulanamaz model durumları anlaşılır | P0 |
| SU-07 | Scenario Branching & Diff | Alternatif dünyalar, parent ve değişiklik farkları korunur | P0 |
| SU-08 | World Rebase & Merge | Yeni referans ile çelişen değişiklikler incelenir; sessiz merge olmaz | P1 |
| SU-09 | Temporal Research Navigation | Bilginin mevcut olduğu an, olay zamanı, referans ve alternatif gelecek ayrılır | P0 |
| SU-10 | Live Research & Steering | Yeni girdiler ve uygun hesaplama müdahaleleri kontrollü izlenir | P1 |
| SU-11 | Scientific Run & Resource Experience | Sıra, ilerleme, kısmi çıktı, iptal, tekrar, tahmini maliyet ve hata anlaşılır | P0 |
| SU-12 | Deterministic What-if | Açık varsayımlar altında kesin koşullu sonuç elde edilir | P0 |
| SU-13 | Parameter Space & Sensitivity | Aralıklar, çoklu parametreler, eşikler ve etkileşimler incelenir | P1 |
| SU-14 | Probability & Ensemble Space | Geçerli dağılım, yüzdelik, risk, model ayrılığı ve örnek yollar incelenir | P2 |
| SU-15 | Causal & Counterfactual Experience | Müdahalenin tanımı, identification, sınır ve alternatif açıklama incelenir | P2 |
| SU-16 | Inverse Problem Workshop | Hedefe erişen koşullar, çözümsüzlük, alternatif hedef ve fizibilite keşfedilir | P1 |
| SU-17 | Constraint & Trade-off Space | Sert kısıt, tercih, maliyet ve Pareto ödünleşmeleri anlaşılır | P1 |
| SU-18 | Stress & Resilience Workshop | Olumsuz koşullar, ters stres, kırılganlık ve dayanıklılık incelenir | P1 |
| SU-19 | Virtual Market & Context Transfer | Bölgesel/kültürel tercih, rakip, ödeme, indirim ve ikame koşulları araştırılır | P2 |
| SU-20 | Dynamic System & Co-simulation Experience | Stok-akış, kuyruk, geri besleme ve model bağlama sonuçları yorumlanır | P2 |
| SU-21 | Experiment & Information Gap | Bilgi açığı, deney alternatifi ve varsa bilgi değeri görülebilir | P1 |
| SU-22 | Scientific Challenge & Disagreement | Karşı kanıt ve model farkı araştırılır, sonuç gerektiğinde daraltılır | P0 |
| SU-23 | Cross-Workspace Transmutation | Sonuç/metrik/hipotez Ar-Ge, terminal, araştırma veya karar bağlamına taşınır | P1 |
| SU-24 | Decision & Outcome Comparison | Onay, müdahale ve gerçekleşen sonuç ayrılır; performative etki dikkate alınır | P1 |
| SU-25 | Reproducibility & Research Memory | Sürüm, bağlam, deney ve güvenli çıktı geçmişi korunur | P0 |
| SU-26 | Accessible & Scalable World Exploration | Büyük dünya ve senaryo aileleri erişilebilir, performanslı biçimde keşfedilir | P0 |
| SU-27 | Collaborative Scenario Governance | Yetkili kullanıcılar dallar, yorumlar ve kararlarla çalışır; erişim sınırları korunur | P0 |
| SU-28 | Template, Watch & Lifecycle Transfer | Uygun senaryo şablonu yeniden kullanılır; izleme ve uyarı ayrı yetkiyle bağlanır | P1 |

## 6. Dünya nesnesi ve ortak bağlam

Mantıksal ayrım: Project/Research Study = problem ve araştırma geçmişi; World = referans veya koşullu alternatif; Scenario Spec = parametre, müdahale, kısıt ve model referansları; Run = tek yürütme; Result = değişmez, sürümlü çıktı; View = kullanıcı görünümü; Decision = ayrı, yetkili karar kaydı. Bir dünya birden fazla run barındırabilir; aynı run farklı yetkili görünümlerde incelenebilir. Filtre/görünüm değiştirmek run'ın bilimsel girdisini değiştirmez. Bir görünümdeki kohort seçimini müdahale olarak kullanmak açık yeni senaryo oluşturur.

Ortak bağlam tenant, organizasyon, legal entity, yetkili varlıklar, grain, pazar, para birimi, zaman, veri kesiti, referans, senaryo dalı, model ve metrik sürümü, filtre, hedef, tercih, kanıt ve veri haklarını taşır. Görünümün kaydırma/zoom gibi kişisel durumu bilimsel girdiden ayrıdır. Birden fazla sekmede farklı dünyalar açılabilir; hangi dünyanın etkin olduğu her müdahalede anlaşılır. Ortak seçim iki görünümde farklı grain'e sahipse uygun mapping yapılır veya kapsam değişimi bildirilir. Kullanıcı şirket/pazar değiştirince eski yetkisiz araştırma verisi taşınmaz.

Önerilen nesne ilişkileri: dünya `derived_from` referans, `uses` veri/model/metrik, `varies` varsayım, `constrained_by` kısıt, `tested_by` run/experiment, `supported_by` / `challenged_by` kanıt, `compared_with` alternatif, `informs` karar. Bunlar şema taslağıdır, veritabanı seçimi değildir. Ağın bir kenarı nedensellik ispatı değildir; ilişkinin türü, yönü, koşulu ve dayanağı ayrı görünür.

### 6.1 Entegrasyon zorunlu değildir

Bağlı gerçek veriden referans oluşturma, yüklenmiş bağımsız dataset, kullanıcı tanımlı şablon, manuel girdiler, sentetik örnek ve hibrit senaryo araştırması aynı deneyim dilini kullanır. HCA-01–04'te tanımlanan ACTUAL_SOURCE, ACTUAL_MANUAL, SCENARIO_INPUT, PLAN/TARGET, SYNTHETIC, MODEL_OUTPUT sınıfları korunur. Yüklenen dosyanın biçimi sınıfını belirlemez. Veri sözleşmesi; kolon eşleme, örnek satır, birim/para birimi/tarih, eksik değer ve hata ayırımı, kullanım hakkı, sürüm ve geçerli veri kümesi görünürlüğü sağlar. Formula/macro yürütülmez; serbest SQL, Python, JavaScript veya ağ erişimi yoktur. Bağlı gerçek veriye erişemeyen kullanıcı basit hesap yapabilir, fakat yeterli geçmiş veri olmadan kalibre talep tahmini yapamaz.

### 6.2. Sabit referans ve müdahalesiz gelecek tahmini

**3 Aralık 2026 — SU-01/07/12/15/25 ve CA-08/09/11 ayrıntısı.** [Buynomics 3.0 resmî duyurusu](https://www.buynomics.com/articles/introducing-buynomics-3.0) istatistiksel müdahalesiz gelecek referansı üzerine aksiyon takvimi kurmayı ve birleşik finansal etkiyi açıklıyor. Bu sağlayıcı beyanı bizim tahmin/etki modelimizin doğrulandığı anlamına gelmez. Mevcut referans ve karşıolgusal kavramlar aşağıdaki ayrımla açıklığa kavuşturulur; yeni bağımsız SU yeteneği açılmaz.

- **Gözlenen sabit referans:** Belirli geçmiş veri kesitinin sonuçlarıdır. **Koşullu sabit-değer uzatımı:** Geçmiş adedin/fiyatın aynı kalacağını varsayan what-if girdisidir; geleceğin kalibre tahmini değildir. **Müdahalesiz gelecek:** Tanımlanan yeni aksiyonlar uygulanmazken, kapsamı belirtilmiş sezon/eğilim ve dış koşullarla geleceğin model tahminidir. “Hiçbir şey yapmamak” pazarın ve rakiplerin donması demek değildir. Mevcut kampanya/sözleşmelerden hangilerinin sürdüğü açık belirtilir.
- Referansın bilgi kesiti, tahmin üretim zamanı, ufku, işletme/kanal, mevcut politika, dış koşullar, maliyet/metrik/model sürümü ve belirsizliği kaydedilir. Alternatifle aynı ufuk, kapsam ve uyumlu dış koşullarda karşılaştırılır. Bir dış şok ayrıca senaryolaştırılıyorsa fark görünürdür. Sonradan öğrenilen veriler eski tahmine sızdırılmaz; güncellenen tahmin yeni sürümdür, eski karar dayanağını silmez.
- Fiyat/promosyon/portföy aksiyonları aynı referansın alternatifleri olarak incelenir. Bireysel aksiyonların kazançları etkileşim varken doğrudan toplanmaz; birleşik plan ayrıca hesaplanır. Sonuç farkı önce modelin koşullu farkıdır; deney veya uygun nedensel yöntem olmadan kanıtlanmış gerçekleşmiş aksiyon faydası değildir. Eksik veri/uygun model yoksa varsayımlı hesap açıkça sunulur veya ilgili sonuç üretilemez; tahmin uydurulmaz.

**Geliştirmede kabul — henüz çalıştırılmadı:** Sezon nedeniyle zaten büyüyecek satışın tamamı kampanyaya yazılmaz. Aynı referansa bağlı iki aksiyonun etkileşimi toplamda iki kez sayılmaz. Sabit-değer varsayımıyla model tahmini ayrılır; gecikmiş veri sonrası orijinal referans korunur. Uyumsuz ufuk/kapsam uyarılır, uygun modeli olmayan kayıtta kesin fayda üretilmez. Referans model, ufuk, mevcut politikaların devamı, güncelleme ve belirsizlik yöntemi ile kesin tasarım/model seçimi açık. [CA eşlemesi](CUSTOM-ANALYTICS-AND-SIMULATION.md#63-ek-mekanizmalar-fiyat-aileleri-finansal-katmanlar-ve-gelecek-referansı) · [Foundation etki kaydı](../platform/foundation/FEATURE-IMPACT-RECORDS.md#138-kampanya-portföy-ve-senaryo-araştırmasının-etki-eşlemesi)

## 7. Özgün etkileşim araştırmaları

Aşağıdaki kavramlar mekanik hipotezlerdir; zorunlu düğüm ağı, sayfa, jest, panel veya özel motor anlamına gelmez. Aynı görevin tablo/klavye odaklı alternatifi de araştırılır.

| Deneyim mekaniği | Araştırılacak davranış | Bilimsel sınır |
|---|---|---|
| World Lens | Aynı dünyayı finansal, fiziksel, yerel, zamansal, davranışsal veya kanıt perspektifinden inceleme | Lens değiştirmek model girdisini sessizce değiştirmez |
| Intervention Preview | Değişiklikten önce hangi nesne ve hesaplamaların etkilenebileceğini keşfetme | Önizleme, hesaplanmış etki değildir |
| Impact Pulse | Yeni geçerli çıktıların ve güncelliğini yitiren bağımlılıkların görünür olması | Animasyon nedensellik veya işlem tamamlanma kanıtı değil |
| Scenario Constellation | Alternatif dünyaları bağımsız veya ortak referans üzerinden düzenleme | Geometrik yakınlık, tanımlı metrik yoksa benzerlik anlamına gelmez |
| Scientific Time Lens | Tarihsel bilgi kesiti, olay zamanı, tahmin ufku ve alternatif geleceği ayırma | Backtest'e sonradan öğrenilen veri sızmaz |
| Evidence Lens | Model dayanağı, veri kapsamı, karşı kanıt, belirsizlik ve bilgi boşluğu keşfi | Özgün formül/katsayı dışarı çıkmaz |
| Goal-to-World | Hedef metriği koşul olarak tanımlayıp uygun çözüm bölgelerini araştırma | Hedefi zorla karşılayan sahte veri yok |
| World Difference | Sayısal fark, değişen girdiler, model sürümü ve kapsam farkını birlikte inceleme | Karşılaştırılamaz değerler birleştirilmez |
| Research Portal | Sonuçtan Ar-Ge hipotezi, deney, özel analiz veya karar çalışması oluşturma | Referans, veri hakkı ve statü korunur |
| Scientific Pause | Canlı araştırmayı sabitleme, hesaplamayı uygun checkpoint'te durdurma veya iptal etme | Solver desteklemiyorsa yeni run gerekir |
| Knowledge Arrival | Yeni tedarik teklifi, pazar verisi veya test sonucu geldiğinde etkilenmiş çalışmaların fark edilmesi | Önceki sonuç ve onay otomatik değişmez |
| Boundary Explorer | Hangi koşulda hedef, model veya operasyonel sınır ihlal ediliyor? | Hesaplanmamış uzayda güvence yok |

Özgünlük hipotezi: aynı bilimsel nesnenin bu etkileşimlerde anlamsal bütünlüğünü koruması, klasik birbirinden kopuk analiz/simülasyon/Ar-Ge araçlarına göre kullanıcının araştırma bağlamını kaybetmesini azaltabilir. Bunun kanıtı karşılaştırmalı görev testiyle üretilecektir. Ekranın doluluğu, animasyon sayısı veya düğüm sayısı başarı metriği değildir.

## 8. Canlılık, hesaplama ve epistemik durum

Canlı veri akışı, kullanıcı düzenlemesi, model yürütme ve bilimsel sonuç dört farklı durum eksenidir. Örnek: veri güncel, taslak değişmiş, solver çalışıyor, son doğrulanmış sonuç eski olabilir. Tek bir yeşil durum göstergesi bu dört ekseni temsil edemez.

- Draft/ready: girdiler düzenleniyor veya koşullar uygun. Queued/running: iş sırada/çalışıyor. Partial: ara çıktı; hangi kapsamın eksik olduğu anlaşılır. Succeeded: yürütme tamamlandı; bilimsel validasyon otomatik değildir. Failed/cancelled: son geçerli sonuç korunur. Invalidated/superseded: model/veri/politika değişimi ile kullanım sınırı. Approved: ayrı insan kararı.
- Hızlı what-if önizlemesi, yaklaşık surrogate, tam model ve gözlem ayrı işaretlenir. Yaklaşım hatası ve geçerlilik bölgesi biliniyorsa görünür; bilinmiyorsa tahmini kesinmiş gibi sunulmaz. Kısmi hesaplama önceki sonuçla karıştırılmaz.
- Kullanıcı sürükleme/slider ile değişiklik araştırabilir; ağır hesaplamalar her hareket için başlatılmaz. Debounce/batch/commit veya eşdeğer yöntem adaydır. Sonuç doğru sürümle eşleşir; geç gelen eski cevap yeni dünya üzerine yazılmaz.
- Canlı steering sadece modelin desteklediği değişken, checkpoint, güvenli zaman ve izinlerle uygulanabilir. Destek yoksa run iptal/yeniden başlatma veya yeni branch. Geçerli run'ın başlangıç koşulları ve tüm değişiklik olayları kayıtlıdır.
- Sistem yeni bir olayla karşılaşınca ilgili sonuçları stale işaretleyebilir, kullanıcıya yeni dal karşılaştırması sunabilir. Ağ kesilmesi veya işin tamamlanamaması eski veriyi taze göstermez. İş durumu ve hesaplama bütçesi kullanıcı tarafından denetlenebilir. Animasyon bu gerçek durumu desteklediği ölçüde kullanılabilir, azaltılmış hareket tercihine uyulur.

## 9. Bilimsel çalışma biçimleri ve uygun kullanıcı deneyimi

| Mod | Anlamsal girdi / çıktı | Araştırılabilecek gösterim ve etkileşim |
|---|---|---|
| Deterministik what-if | Sabit parametreler, koşullu sayısal değer | Referans farkı, hesap kalemleri, hızlı düzenleme |
| Parameter sweep | Aralık, örnekleme, çıktı kümesi | Tepki yüzeyi, küçük çoklu görünüm, paralel koordinat, eşik keşfi |
| Sensitivity | Yöntem, aralık/dağılım ve bağımlılık varsayımı | Yerel eğim, küresel önem, etkileşim, yöntem açıklaması; sıralama nedensellik değildir |
| Monte Carlo / ensemble | Geçerli ortak dağılım, seed, model/örnek sayısı | Yüzdelik, dağılım, fan, örnek yollar ve model ayrılığı; senaryo sayısı olasılık değildir |
| Forecast / backtest | Eğitim ve test kesiti, ufuk, baseline, model | Gerçek/tahmin ayrımı, prediction interval, kalibrasyon, hata; geçmiş veri sızıntısı kontrolü |
| Causal counterfactual | Müdahale, identification, gözlem kapsamı | Alternatif dünya farkı, confounder, varsayım ve karşı kanıt; korelasyon otomatik nedensellik değildir |
| Inverse / optimization | Hedef, karar değişkeni, sert kısıt, tercih, bütçe | Feasible alan, Pareto, kısıt ihlali, yerel optimum ve solver durumu; garanti yok |
| Stress / robust | Gelecek koşulları, kritik eşik, belirsizlik seti | Kırılganlık bölgeleri, minimax regret, ters stres, seçeneklerin dayanıklılığı; olasılık gerekmeden araştırılabilir |
| Discrete event / system dynamics | Olay, kaynak, kuyruk, stok-akış, zaman | Süreç, kapasite, geri besleme, zaman oynatma; örnek animasyon gözlem değildir |
| Agent-based / virtual market | Kalibre davranış kuralları, etkileşim, dış seçenek | Toplulaştırılmış dağılımlar, ikame, rekabet, segment ve pazar bağlamı; LLM persona gerçek tüketici değildir |
| Co-simulation | Uyumlu modeller, birim/zaman, coupling ve solver | Model çalışma ağı, gecikme, veri aktarımı, stabilite ve kısmi başarısızlık |

Tek bir görsel temsil her moda uygulanmaz. Fan chart yalnızca tanımı belirli aralıkla; heatmap birim, renk ölçeği ve payda ile; ağ çizgisi ilişki türüyle; Pareto sadece hesaplanmış feasible adaylardan türetilir. Ortak görünümlerde renk tek bilgi kanalı değildir. Kullanıcı dağılım ile tek koşullu sonucu, olasılık ile senaryo payını, güven aralığı ile tahmin aralığını ayırt edebilmelidir. Bölge/pazar seçimi kültürel stereotip üretmez. Ölçüm eşdeğerliği ve aktarım geçerliliği CBP ile değerlendirilir. Neuro/duyusal sonuç sadece gerekli bilimsel ölçüm varsa kullanılır.

## 10. Zaman, alternatif dünyalar ve deney tasarımı

Zaman eksenleri: event time (gerçek olay zamanı), knowledge/available time (bilginin erişilebilir olduğu an), snapshot cut (veri kesiti), simulation clock (model içi zaman), wall-clock run time (iş yürütme), forecast horizon (tahmin ufku), decision window (aksiyon hazırlık süresi ve zaman sınırı). Bir zaman oynatıcısı gerçek dünyanın kontrolü değildir. Kullanıcı geçmişi yalnızca o tarihte bilinen verilerle replay edebilir; sonradan düzeltilen veriyi kullanıyorsa ayrı revised-history çalışması olarak işaretler.

Branch oluşturulduğunda immutable parent, ortak referans, değişiklik seti, bağlam ve erişim taşınır. Rebase yeni referansla varsayım çatışmalarını, geçersiz model ve veri eksiklerini görünür kılar. Merge ancak çelişkiler çözüldüğünde yetkili onayla yeni senaryo sürümü üretir; gerçek ticari kayıt merge hedefi değildir. Karşılaştırma aynı dönem, metrik sürümü, grain, para birimi, popülasyon ve kapsamla mümkün olur; farklıysa kullanıcıya anlamı açıklanır. Bağımsız dalların sonucu ortalanarak ortak gerçeklik oluşturulmaz.

Bir araştırma tek bir alternatifle sınırlı değildir. Senaryo ailesi, örnekleme tasarımı, değişken aralıkları ve ortak seed politikası (uygun yöntemlerde) ile yüzlerce/çok sayıda çalışma yapılabilir. Kullanıcı seçilen filtre ile başarısız alanları, sıra dışı koşulları ve çözüm kümelerini keşfeder. Hesaplanan nokta sayısı ile hesaplanmamış alan ayrılır. Toplu deneyin seçime bağlı yanlılığı, geçersiz ve iptal edilen run'lar görünür kalır. Maliyet ve süre öngörüsü güvenilir değilse aralık veya bilinmiyor olarak gösterilir. Durdurma koşulları, hesaplama kotası ve bilimsel uygunluk sürümlenir.

## 11. Ekosistemlerle çift yönlü deneyim

| Ekosistem | Simülasyona girebilen | Simülasyondan çıkabilen |
|---|---|---|
| Finans/ödeme/abonelik | Mutabakatlı gerçek değer, ücret, tahsilat, iade, sadakat | Koşullu katkı, nakit, yaşam döngüsü ve tahsilat senaryosu |
| Makro/global olay | Ekonomik şok, kur, tedarik, olay ve maruziyet | Etki yolları, stres testi, risk koşulu |
| Kültür/davranış | Yerel seçim kümesi, indirim, ödeme ve teslimat tercihleri | Geçerli tepki eğrisi, artımlı dönüşüm, segment belirsizliği |
| Ar-Ge Lab | Ürün/varlık sürümü, korunan özellik, test ve kısıt | Yeni hipotez, kritik özellik, hedef aralık, test gereksinimi |
| Bilimsel araştırma | Yöntem, kanıt, model uygunluğu, deney tasarımı | Karşı kanıt, bilgi açığı ve yeniden doğrulama isteği |
| Erken uyarı | Sinyal, olay zamanı, etki hipotezi, karar penceresi | Koşullu etki, aksiyon alternatifleri, izlenecek koşul |
| Terminal/metrik/matris | Yetkili nesne, filtre, metrik, varlık kohortu | Senaryo ölçümü, bağlı görünüm, referans farkı |
| Karar/iş birliği | Hedef, karar sahibi, kaynak, yetki | Karşılaştırma, ödünleşme, onay adayı, deney ve outcome referansı |
| Kurumsal özel ekosistem | ERP/MES/WMS, özel veri, süreç, kaynak, sözleşme | Kapasite, kalite, maliyet, darboğaz veya özel metrik analizi |

Örneğin bir ambalaj maliyeti şoku, tüm modelleri zorla aktive etmez. Gerçek maruziyet ve model uygunluğu varsa maliyet/lojistik/Ar-Ge ve davranış modellerine koşullu etki yayılır. İlişki yoksa kapsam dışı kalır. Aynı şokun iki ayrı maliyet kanalında çift sayılması engellenir. Çapraz etkilerin görsel anlatımı özel model topolojisini, katsayıları veya gizli tenant bilgisini ifşa etmez.

## 12. Temsili araştırma görevleri ve sayısal oracle

### 12.1 Sentetik örnek — referans, şok ve Ar-Ge geçişi

Bu sentetik testte aylık gönderim 10.000, satış fiyatı 500 TL (vergi hariç), iade %10, ürün maliyeti 220 TL, ambalaj 30 TL, kargo 50 TL, net satıştan komisyon %3, iade başı ek gider 40 TL, reklam 400.000 TL. İadeler yeniden satılabilir stok olarak kabul edilir, iade maliyeti yeniden satıştan önceki ek giderle sınırlıdır; diğer genel yönetim giderleri hariç. Bu metrik net kâr değildir. Katkı = N(1-r)[p(1-f)-c] - N(a+k) - N*r*h - A. Bu açık örnek formül özel IP değildir.

| Dünya | N | p | r | c | a | k | Aylık katkı TL |
|---|---:|---:|---:|---:|---:|---:|---:|
| Referans | 10000 | 500 | 0.10 | 220 | 30 | 50 | 1145000 |
| Şok | 10000 | 500 | 0.10 | 242 | 45 | 60 | 697000 |
| Ar-Ge hipotezi | 10000 | 500 | 0.06 | 248 | 34 | 48 | 983800 |
| Hibrit hipotez | 9600 | 520 | 0.06 | 248 | 34 | 48 | 1103513.60 |

İlk şokun farkı -448.000 TL; üretim -198.000, ambalaj -150.000, kargo -100.000. Hibrit senaryoda hacim ve iade varsayımdır; fiyat esnekliği veya kültürel tercih tahmini değildir. Ar-Ge maliyeti 180.000 TL tek seferlik ek varsayım olursa hibrit ilk ay sonucu 923.513,60 TL olur (yatırım nakit akışı ile muhasebe gideri ayrımı ayrıca gerekir). Ar-Ge hipotezinin diğer şartları sabitken 1.000.000 TL aylık katkı için r <= 150000/2770000 ≈ %5,4152. Bu tersine problem matematiksel olarak çözülür; iade oranının gerçekten bu değere düşürülebileceği kanıtlanmaz.

Kullanıcı deneyimi görevi: Şok dünyasını oluştur, değişiklik farklarını incele, talep modelinin bulunmadığını gör, yeni Ar-Ge dalında ambalaj alternatifini araştır, iade hedefini kısıt olarak taşı, varsayım ile doğrulama gereksinimini ayır, eski referansı koru. Yeni tedarik teklifinin gelmesi üzerine rebase önizlemesi yapılır; önceki 697.000 TL sonucu sessizce değişmez. Ar-Ge Lab'e taşınan nesne; ürün sürümü, maliyet koşulu, iade hedefi, mevcut kanıt, eksik dayanıklılık testi ve ilgili senaryo bağlantısıdır. Yeni ürünün production uygunluğu bu simülasyonla onaylanmaz.

### 12.2 Bağımsız hizmet/üretim araştırması

Entegrasyonu olmayan bir işletme, manuel CSV'de hizmet kapasitesi 120 saat, satılan saat 100, saat başı net gelir 900 TL, değişken maliyet 300 TL ve dönemsel ek gider 20.000 TL tanımlar. Koşullu katkı 40.000 TL'dir. Kapasiteyi 150 saate yükseltme ve 130 saat satılacağını varsayma halinde, ek gider 35.000 TL ise katkı 43.000 TL'dir. Hacim varsayımı ve ek gider ayrı seçilebilir olmalı. Talep modeli yokken kapasite artışından talep artışı otomatik türetilmez. Hedef kapasite 150, satılan saat 160 olduğunda model başka kapasite/outsourcing sözleşmesi sunulmadan kısıt ihlali gösterir. E-ticaret modüllerinin çalışması gerekmez.

### 12.3 Belirsizlik ve davranış araştırması

Kapıda ödeme tercihi, gerçek teklif kümesi, sipariş oluşumu, teslimat/tahsilat ve iade aşamaları ayrı nesneler olarak izlenir. CBP belgesindeki sentetik örnekler test fixture olarak kullanılabilir. Yeni ülkenin ödeme erişim verisi tek başına firmanın ödeme tercih olasılığı değildir. Kullanıcı veri boşluğu durumunda oranı varsayım olarak girebilir, alternatif aralıkları deneyebilir veya bağımsız deney oluşturabilir. Bu durumda çıktı what-if olur. İzinli kalibre model varsa model sürümü ve kullanım koşulu görünür. Kültürden bireysel din/etnisite/psikolojik özellik çıkarımı yapılmaz.

## 13. Teknoloji ve özgün altyapı araştırma sınırı

Araştırma adayları; anlamsal nesne etkileşimi, güvenli ortak bağlam, senaryo fark gösterimi, run state coordination, büyük sonuç kümelerinde progressive refinement, bağlı görünüm, zaman ve etki ağı, erişilebilir tablo/ağ eşdeğeri, karşılaştırma ve kanıt görselleştirmesi. Bunların domain semantiği bize özgü olabilir. Genel render, metin, çizim, GPU, tablo ve grafik primitive'leri için açık kaynak ve standartlar araştırılır; ihtiyaç karşılanmadığında özel bileşen/renderer değerlendirilir. Mevcut genel kütüphanelerin yetersizliği kanıtlanmadan tümünün sıfırdan yazılması istenmez. Özgün IP, kullanıcıya veri akışı ve etkileşim sözleşmesinden ayrı tutulur.

PoC karşılaştırma eksenleri: klasik koordineli tablo/grafik; nesne/ilişki merkezli canvas; hibrit esnek atölye. Her üçü aynı semantik servis, aynı sentetik veri, aynı senaryo ve görev üzerinde denenir. Büyük graph, binlerce alternatif ve çoklu zaman serisinde çözünürlük/örnekleme/virtualization stratejisi bilimsel ayrıntı kaybını belirtmeli. Renderer hesaplama motoru değildir; hesaplanmamış ara değerleri veri gibi üretmez. WebGL/WebGPU, canvas, SVG veya HTML seçimi gelecekte cihaz, erişilebilirlik, latency, bellek ve bakım maliyeti benchmark'ına bağlıdır. Sunucu doğrulaması, tenant izolasyonu, iptal ve kota şartları istemci hızından bağımsızdır. Hiçbir framework, lisans veya sürüm onaylanmamıştır.

## 14. Kabul testleri taslakları

Aşağıdaki SU-T01–28 kayıtları beklenen kullanıcı deneyimi davranışını tanımlar; henüz çalıştırılmış test değildir. Model doğruluğu ve güvenlik testleri ayrıca yürütülür.

| Test / kapsam | Görev ve gözlenebilir kabul koşulu |
|---|---|
| SU-T01 / SU-01 | İki referans aynı adla kaydedilir; kullanıcı kaynak, kapsam, zaman ve sürümü ayırabilir. |
| SU-T02 / SU-02 | Bağlantısız geçerli CSV ile hizmet what-if; hatalı birim ve zorunlu kolon eksikliği açıkça gösterilir, actual değişmez. |
| SU-T03 / SU-03 | Metrik ve yeni dış olay eklenir; bağlam ve uygun nesne ilişkisi korunur, geçersiz kombinasyon açıklanır. |
| SU-T04 / SU-04 | Kullanıcı türetilmiş metriği kontrol değişkeni yapmak ister; izinli müdahale ile hedef arasındaki fark anlaşılır. |
| SU-T05 / SU-05 | Maliyet şoku farkı -448.000 TL üç kaleme ayrılır; varsayımsal ilişki gözlenen nedensellik olarak gösterilmez. |
| SU-T06 / SU-06 | Talep verisi yoktur; bilimsel talep modeli kullanılamaz, açık what-if yolu kalır. |
| SU-T07 / SU-07 | A ve B dalları aynı parent'tan; değişiklikler bağımsız, eski sonuç değişmez. |
| SU-T08 / SU-08 | Yeni fiyat teklifi ve eski override çatışır; karşılaştırma, kullanıcı onayı ve yeni sürüm gerekir. |
| SU-T09 / SU-09 | Geçmiş tarih replay'inde daha sonra gelen veri dahil edilmez; revised-history ayrı gösterilir. |
| SU-T10 / SU-10 | Steering destekleyen/desteklemeyen iki model; biri kontrollü müdahale kaydeder, diğeri yeni run gerektirir. |
| SU-T11 / SU-11 | Kuyruk, iptal, partial ve geç dönen yanıt; yeni sürüm eski çıktıyla ezilmez, bütçe kaydı korunur. |
| SU-T12 / SU-12 | Sentetik dört dünya hesap oracle'ı ile eşleşir; net kâr etiketi kullanılmaz. |
| SU-T13 / SU-13 | İki parametre değişir; aralık, hesaplanmış örnek ve sabit koşullar anlaşılır; hassasiyet nedensellik değildir. |
| SU-T14 / SU-14 | Ortak dağılım bilinmiyor; Monte Carlo kalibre tahmin olarak sunulmaz, koşullu stres seçeneği var. |
| SU-T15 / SU-15 | Sadece korelasyon bulunan veri; nedensel karşıolgusal sonuç bloklanır veya açık hipotez kalır. |
| SU-T16 / SU-16 | %5,4152 iade eşiği hesaplanır; ürünün fiziksel ulaşılabilirliği doğrulanmış sayılmaz. |
| SU-T17 / SU-17 | Güvenlik kısıtını ihlal eden kârlı alternatif feasible kümede yer almaz. |
| SU-T18 / SU-18 | Olasılık atanamayan olumsuz gelecekte dayanıklılık karşılaştırılır; gerçekleşme sıklığı iddiası yok. |
| SU-T19 / SU-19 | Yeni pazarın ödeme erişimi biliniyor ancak yerel tercih modeli yok; aktarım uygunluğu açıklanır. |
| SU-T20 / SU-20 | İki model zaman/birim uyuşmazlığı; çalıştırma reddi veya sınırlı sonuç, çift sayım yok. |
| SU-T21 / SU-21 | İade hipotezinden ambalaj deneyi; kanıt ve maliyet aktarılır, beklenen bilgi değeri hesaplanamıyorsa uydurulmaz. |
| SU-T22 / SU-22 | İki model karşıt sonuç verir; ayrı gösterim, kapsam ve karşı kanıt korunur. |
| SU-T23 / SU-23 | Ambalaj hipotezi Ar-Ge'ye, sonuç terminale taşınır; bağlam/sürüm/statü ve yetki korunur. |
| SU-T24 / SU-24 | Erken uyarı sonrası müdahale ve olayın gerçekleşmemesi; tahmin başarısı veya önlenen kayıp otomatik kesinleştirilmez. |
| SU-T25 / SU-25 | Aynı dondurulmuş run yeniden üretilir veya veri silinmesi/nondeterminism nedeniyle neden mümkün olmadığı gösterilir. |
| SU-T26 / SU-26 | Büyük senaryo ailesinde özet ve ayrıntı arasında geçiş; örnekleme görünür, klavye ve metinle eşdeğer görev tamamlanabilir. |
| SU-T27 / SU-27 | Başka tenant ve yetkisi iptal edilmiş kullanıcı senaryo, cache, export ve türetilmiş çıktı üzerinden erişemez. |
| SU-T28 / SU-28 | Şablon başka dataset'e uygulanır; yeniden binding/uygunluk kontrolü yapılır, özel IP veya eski tenant verisi taşınmaz. |

## 15. UX deney planı ve üretim kapıları

Temel soru: bağlamlı bilimsel atölye, geleneksel analitik çalışma alanına göre kullanıcıların bir koşullu sonucu anlamasını, karşı kanıtı bulmasını, bir alternatifi oluşturup geri almasını ve karar hatalarından kaçınmasını iyileştiriyor mu? Katılımcılar en azından yönetici, analist, Ar-Ge/operasyon uzmanı ve veri bağlamı sınırlı işletme temsilcisi görevlerine göre seçilir. Örneklem büyüklüğü etki büyüklüğü ve tasarım üzerinden araştırılır; şimdiden uydurma hedef sayı verilmez. Aynı veriler, görev sırası dengelenmiş tasarım, eğitim düzeyi, cihaz koşulu ve erişilebilirlik testleri ile karşılaştırılır. NASA TLX ve WCAG 2.2 önceki LEX belgesiyle ortak ölçüm adaylarıdır; yalnızca memnuniyet skoru yeterli değildir.

Ölçümler: doğru epistemik sınıflandırma, doğru referans farkı, hatalı nedensel yorum sıklığı, görev başarısı, bağlamı yeniden kurma ihtiyacı, geri alma başarısı, yetkisiz eylem denemesi/engelleme, bilişsel yük, zaman, erişilebilir görev başarısı, P50/P95 etkileşim gecikmesi, görünür veri tazeliği, bellek, çizim akıcılığı, büyük veride detay kaybı. Hedefler referans prototip ve risk sınıfından türetilir, önceden ilan edilir. Eşit veri ve bilimsel yeteneklerle A/B/C prototipleri karşılaştırılır; yeni bir teknik mekanik sadece gösterişli olduğu için tutulmaz. Güvenlik, veri bütünlüğü, bilimsel doğruluk ve erişilebilirlik kapıları ekonomik fayda adına atlanmaz.

Aşamalar: (a) basit ve bağımsız deterministik dünya + sürüm/bağlam ispatı; (b) bağlı görünüm, dal karşılaştırma, etki ve Ar-Ge transferi; (c) bilimsel uygunluk varsa tersine çözüm ve stres; (d) geçerli veri/model ile stokastik, dinamik, sanal pazar ve çoklu model; (e) daha büyük çalışma ve özel renderer gerekçesi. Bu sıra keşif adaylarıdır, zorunlu sprint planı değildir. Ar-Ge atölyesi tasarımıyla karşılıklı keşif yapılır.

## 16. Referans kayıtları

26 Kasım 2026 tarihinde web aramasıyla erişilen başlık, özet ve/veya kamuya açık dokümantasyon kayıtları. Ücretli ürünler kurulmadı, açık kaynak kodları çalıştırılmadı, tüm makale tam metinleri incelenmedi, transitif lisans ve sürüm denetimi yapılmadı. Referanslar doğrulanabilir teknik/akademik kapsamı destekler; bizim deneyimimizin performansını değil. Sürüm sabitlemesi ve güvenlik/lisans taraması bağımsız PoC kapısına bırakılır.

| ID | Tip | Kaynak | İlgili kapsam |
|---|---|---|---|
| SU-R01 | B | [ParaView Catalyst introduction](https://docs.paraview.org/en/latest/Catalyst/introduction.html) | Live visualization ve steering |
| SU-R02 | B | [AnyLogic Experiments](https://www.anylogic.help/anylogic/experiments/about-experiments.html) | Deney türleri |
| SU-R03 | B | [AnyLogic Parameter variation](https://anylogic.help/anylogic/experiments/parameter-variation.html), [Optimization](https://anylogic.help/anylogic/experiments/optimization.html) | Çoklu çalışma ve kısıtlı optimizasyon |
| SU-R04 | A | [Kwakkel (2017), The Exploratory Modeling Workbench](https://research.tudelft.nl/en/publications/the-exploratory-modeling-workbench-an-open-source-toolkit-for-exp/) | Keşifsel modelleme ve robust karar |
| SU-R05 | B | [EMA Workbench, Open exploration](https://emaworkbench.readthedocs.io/en/latest/indepth_tutorial/open-exploration.html) | Scenario discovery ve analiz |
| SU-R06 | B | [SALib documentation](https://salib.readthedocs.io/en/main/) | Duyarlılık yöntemleri |
| SU-R07 | B | [NetLogo BehaviorSpace](https://docs.netlogo.org/behaviorspace) | Tekrarlı model deneyleri |
| SU-R08 | B | [OpenMDAO Case Reader](https://openmdao.org/newdocs/versions/latest/features/recording/case_reader.html) | Case geçmişi |
| SU-R09 | B | [OpenMDAO Driver Recording](https://openmdao.org/newdocs/versions/latest/features/recording/driver_recording.html) | Hedef, kısıt ve tasarım değişkenleri |
| SU-R10 | B | [FMI 3.0 specification](https://fmi-standard.org/docs/3.0/) | Model exchange/co-simulation |
| SU-R11 | B | [NASA-STD-7009B](https://standards.nasa.gov/standard/NASA/NASA-STD-7009) | Model/simülasyon güvenilirliği |
| SU-R12 | B | [NASA-HDBK-7009](https://standards.nasa.gov/standard/nasa/nasa-hdbk-7009) | Uygulama rehberi |
| SU-R13 | B | [W3C PROV-DM](https://www.w3.org/TR/prov-dm/) | Provenance veri modeli |
| SU-R14 | B | [SED-ML](https://sed-ml.org/) | Biyolojik simülasyon deneylerinin taşınabilir tanımı |
| SU-R15 | A | [Effects of ensemble and summary displays on interpretations of geospatial uncertainty data](https://pmc.ncbi.nlm.nih.gov/articles/PMC5626802/) | Gösterim ve kullanıcı yorumları |
| SU-R16 | A | [Graphical uncertainty representations for ensemble predictions](https://journals.sagepub.com/doi/10.1177/1473871618807121) | Belirsizlik, görev ve numeracy |
| SU-R17 | A | [DECE: Decision Explorer with Counterfactual Explanations](https://pubmed.ncbi.nlm.nih.gov/33074811/) | Tahmin modeli kararlarının etkileşimli keşfi |
| SU-R18 | A | [SIMPROV: Provenance capturing for simulation studies](https://doi.org/10.1371/journal.pone.0327607) | Simülasyon araştırma geçmişi |

## 17. Bilgi tabanı ve karar kaydı

Bu belge proje kökünde tutulur ve `INDEX.md` üzerinden simülasyon deneyimi keşif girdisi olarak erişilir:

`- [SIMULATION-UNIVERSE-EXPERIENCE.md](SIMULATION-UNIVERSE-EXPERIENCE.md) — Canlı bilimsel simülasyon atölyesi, alternatif dünyalar, bilimsel etkileşim, zaman, belirsizlik, hesaplama durumu ve Ar-Ge bağlantıları.`

[Innovation & R&D Lab deneyim taslağı](INNOVATION-RD-LAB-EXPERIENCE.md), LEX ve SU ortak nesne/bağlam/sürüm/kanıt sözleşmelerini kullanarak yeni ürün veya hizmet geliştirme deneyimini araştırır. Daha sonra metrik/matris, araştırma, karar, terminal, collaboration ve rendering keşifleri aynı sözleşmeyi eleştirebilir. Her yeni belge, kaynaklarla çakışma ve mevcut yeteneklerin gereksiz çoğaltılması açısından denetlenir.

Sonuç: Bu dosya bilimsel simülasyonun kullanıcı deneyimindeki kapsamına ilişkin araştırma önerisidir. Kesin tasarım, teknoloji kararı veya testten geçmiş ürün değildir. Paketteki sabit kaynaklar, kaynak indeksi ve manifest değiştirilmez. Yeni kimlikler ve kabul testleri izlenebilir taslaklardır; bağımsız araştırma ve kullanıcı onayı ile birleştirilebilir, değiştirilebilir veya elenebilir.
