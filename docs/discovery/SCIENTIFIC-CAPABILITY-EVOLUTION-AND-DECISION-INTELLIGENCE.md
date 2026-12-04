# Scientific Capability Evolution & Decision Intelligence

> **Belge kartı** · Durum: keşif adayı ([sözlük](../INDEX.md#belge-durumu)) · Okuma katmanı: U 26 aday · Ortak yetenekler: [OY-30](../CAPABILITY-MAP.md#oy-30) [OY-32](../CAPABILITY-MAP.md#oy-32) [OY-33](../CAPABILITY-MAP.md#oy-33) [OY-34](../CAPABILITY-MAP.md#oy-34) [OY-37](../CAPABILITY-MAP.md#oy-37) [OY-38](../CAPABILITY-MAP.md#oy-38) [OY-41](../CAPABILITY-MAP.md#oy-41) [OY-42](../CAPABILITY-MAP.md#oy-42) [OY-45](../CAPABILITY-MAP.md#oy-45)
> Bilimsel geçerlilik, karar dayanıklılığı ve kontrollü yetenek evrimi adayları (SCE).

**Sürüm:** 0.1 | **Tarih:** 2026-11-26 | **Durum:** Kanıta dayalı keşif ve doğrulama adayları; onaylanmış production gereksinimi veya ADR değildir.

## 1. Amaç ve kaynak sınırı

Bu belge, son tartışmadaki 10 ana yetenek, 15 ek yetenek ve bunların bileşilebilir bilimsel evrimini tek bir araştırma kaydında toplar. Amaç mevcut bilimsel çekirdeği çoğaltmak değil; mevcut yetenekleri daha güçlü, ölçülebilir ve kontrollü hale getirmektir. Platform e-ticarete bağımlı değildir; üretim, hizmet, holding, özel kurumsal veri ve bağımsız dosya/senaryo alanları da kapsamdadır. Kullanıcıya açık LLM sohbeti yoktur. Finansal gerçeklik ve bilimsel hesaplama LLM olmadan çalışır. Projenin adı belirlenmemiştir.

**İzlenebilirlik:** [05-bilimsel-ticari-zeka](../sources/05-bilimsel-ticari-zeka.md), [13-ekosistem-yonetisimi](../sources/13-ekosistem-yonetisimi.md), [CUSTOM-ANALYTICS-AND-SIMULATION](CUSTOM-ANALYTICS-AND-SIMULATION.md), [ENTERPRISE-ECOSYSTEM-INTEGRATION](ENTERPRISE-ECOSYSTEM-INTEGRATION.md), [HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT](HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md), [ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION](ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md), [ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION](ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION.md), [COMPETITIVE-INTELLIGENCE](COMPETITIVE-INTELLIGENCE.md). Yerel bağlantılar nihai proje köküne göredir.

Bu turda ilgili orijinal kaynak bölümleri doğrudan incelendi; kamuya açık akademik makale özetleri, yayıncı sayfaları ve teknik dokümantasyon arandı. Tüm yayınların tam metinleri, atıf zincirleri, kodları ve deneyleri bağımsız olarak yeniden üretilmedi. Kaynakların bir yöntemi desteklemesi, onun platformda işe yaradığının veya ticari üstünlük sağladığının kanıtı değildir. Bir önceki konuşmadaki öneriler bu belgede **SCE** kimlikleriyle tutulur; yeni gereksinim olarak otomatik kabul edilmez.

### 1.1 Kanıt ve durum sözleşmesi

- **A:** Hakemli çalışma / akademik kitap / yöntemsel araştırma (bibliyografik kayıt veya özet üzerinden doğrulanan kapsam).
- **B:** Resmî standart, kurum kılavuzu veya proje dokümantasyonu (belgelenen yetenek; bağımsız performans kanıtı değil).
- **C:** Platforma önerilen uyarlama (hipotez; veri, matematik ve deney gerektirir).
- **D:** Platforma ait doğrulanmış deney/benchmark. Bu belge için D seviyesinde sonuç yoktur.
- Bir modelin kabulü: kaynak → lisans → teorik koşullar → reproduksiyon → referans yöntem → gerçek veri → bağımsız inceleme → kontrollü sürüm. Bir yayının açık erişilebilir olması ticari kullanım izni anlamına gelmez. Açık kaynak kod, veri, model ağırlığı, patent ve standart hakları ayrı kaydedilir.
- **Öncelik P0:** temel sözleşmede dikkate al; ilk MVP'de her ileri yöntemi kur demek değildir. P1: ilgili yetenek geliştirilirken; P2: fayda/uygulanabilirlik doğrulandıktan sonra.

## 2. Yetenek haritası

| Kimlik | Yetenek | Öncelik | Mevcut dayanak (SRC) | Araştırma kanıtı |
|---|---|---|---|---|
| SCE-01 | Scientific Self-Criticism | P0 | 102, 105–108, 274, 280 | R01–R03, R24 |
| SCE-02 | Unknown Unknowns / Novelty Discovery | P1 | 106–108, 131, 148, 283 | R04, R05, R06 |
| SCE-03 | Scientific Discovery / Equation Discovery | P1 | 89–93, 105, 117 | R07–R10 |
| SCE-04 | Opportunity–Capability Matching | P1 | 100, 111, 286 | R11, R12, R13 |
| SCE-05 | Strategic Resilience | P0 | 108, 111, 284 | R14–R16 |
| SCE-06 | Dynamic Strategy / Adaptive Pathways | P1 | 111–112, 281, 284 | R16, R17 |
| SCE-07 | Real Options Intelligence | P1 | 110–111, 281 | R18, R19 |
| SCE-08 | Performative Intelligence | P0 | 102, 112, 281–282 | R20, R21 |
| SCE-09 | Competitive Reaction Intelligence | P2 | 95, 102–103, 282 | R22, R23 |
| SCE-10 | Active Experiment Intelligence | P0 | 110, 112, 280, 282 | R25–R27 |
| SCE-11 | Counterfactual Business History | P1 | 102, 272 | R21, R03 |
| SCE-12 | Strategic Memory | P0 | 112, 116, 272, 277, 281 | R28 |
| SCE-13 | Decision Dependency Intelligence | P1 | 95, 273, 279, 281–282 | R28–R30 |
| SCE-14 | Knowledge Transfer Intelligence | P1 | 106, 117, 279, 286 | R31, R04 |
| SCE-15 | Minimum Intervention Intelligence | P1 | 100, 110–111 | R13, R27 |
| SCE-16 | Cascade Failure Intelligence | P1 | 123, 273, 284, 289 | R29 |
| SCE-17 | Redundancy Intelligence | P1 | 111, 284, 289 | R14, R29 |
| SCE-18 | Commercial Ecosystem Mapping | P0 | 94–96, 136, 279 | R28–R30 |
| SCE-19 | Nonlinear Tipping Point Detection | P2 | 148, 284 | R32, R33 |
| SCE-20 | Model Applicability Intelligence | P0 | 106–108, 161, 274 | R04–R06, R24 |
| SCE-21 | Decision Reversibility | P1 | 111, 281, 291 | R17–R19 |
| SCE-22 | Strategic Conflict Resolution | P1 | 100, 111, 279 | R13, R14 |
| SCE-23 | Resource Opportunity Cost | P0 | 110–111, 288, 293 | R13, R25, R34 |
| SCE-24 | Long-Term Consequence Intelligence | P1 | 95, 111, 123, 282 | R17, R20, R29 |
| SCE-25 | Emerging Technology Intelligence | P1 | 89–91, 103, 117, 119–141 | R35, R36 |
| SCE-26 | Compositional Scientific Intelligence & Capability Evolution | P0 | 92–96, 105, 117, 279, 291–293 | R30, R37, R38 |

Önceki bölümlerde kendini sorgulama (SRC-274), karar vermeme (SRC-108), VOI (SRC-110), geri alınabilirlik ve kısa/uzun vade (SRC-111), deney girişimi (SRC-282) ve kontrollü genişleme (SRC-291) zaten vardır. Bu nedenle bunlar yeni bağımsız servisler değil, mevcut gereksinimlere somutlaştırıcı araştırma kayıtlarıdır. Özellikle ASI model coupling ve AIE erken karar ile çakışan her mekanizma tek ortak sözleşmeye bağlanmalıdır.

## 3. Epistemik güvenlik, keşif ve model bilimleri

### SCE-01 — Scientific Self-Criticism
**Kanıt:** National Academies model güvenilirliği çalışması yapısal model hatası ve belirsizliği; NASA model/simülasyon standardı doğrulama ve geçerlilik; DoWhy ise placebo, veri alt kümesi ve benzeri refutation yöntemlerini ele alır [R01–R03]. Bunlar bir modelin bütün hatalarını keşfetme garantisi vermez.

**Öneri:** Her yüksek etkili bulgu için destekleyici ve karşıt kanıtlar, alternatif hipotezler, negatif kontroller, duyarlılık analizleri, ölçüm hatası ve tanımlanabilirlik değerlendirmesi. Tahmin modeli ile eleştiri prosedürü ayrı test edilmeli; aynı modelin kendi açıklamasını tekrar üretmesi bağımsız doğrulama sayılmaz. Karşıt kanıt bulunan bulgu geri çekilebilir veya kapsamı daraltılabilir. İç/dış veri toplama, lisans ve izin politikalarını geçer.

**Veri ve çıktı:** hipotez kimliği, estimand, varsayımlar, veri snapshot, model sürümü, çürütme protokolü, karşı kanıt, karar ve gerekçe. Kullanıcıya doğrulanmış sınırlar gösterilir; özel formül ve katsayılar gösterilmez.

**Kabul SCE-T01:** Sentetik veride sahte bir nedensel ilişkiyi negatif kontrol veya confounding duyarlılık testiyle işaretle; bağımsız doğrulama yoksa kesin nedensel dil kullanma. Test başarısı nedensellik kanıtı sayılmaz. 

### SCE-02 — Unknown Unknowns / Novelty Discovery
**Kanıt:** WILDS gerçekçi dağılım kaymalarında model başarısının düşebildiğini, BROAD ise farklı OOD türlerinin ayrı değerlendirilmesi gerektiğini gösteren benchmark araştırmalarıdır [R04–R05]. NIST RMF izleme ve yönetim önerir [R06].

**Öneri:** Standart metrikler normal görünse bile artık hata (residual), ilişki kırılması, çok değişkenli anomali, kavram kayması, yeni kategori ve kaynak şema değişimlerini ayrı sinyal türü olarak izle. Anomali bir hipotez üretir; otomatik kök neden veya fırsat değildir. Sezon, fiyat, kampanya, veri gecikmesi ve kaynak hatası alternatif açıklamalar olarak değerlendirilir. Her sinyal AIE uyarı süzgecinden geçer.

**Kabul SCE-T02:** Zaman sıralı testte hem bilinçli eklenmiş dağılım kaymalarını hem zararsız mevsimselliği kullan; algılama gecikmesi, yanlış alarm, kaçırılan olay ve alarm maliyeti raporla. Hiçbir sinyal yoksa bilinmeyen problem bulunmadığı sonucunu çıkarma.

### SCE-03 — Scientific Discovery / Equation Discovery
**Kanıt:** Cranmer'in PySR/SymbolicRegression.jl çalışması ve açık kaynak uygulaması sembolik ifade aramasını; Brunton, Proctor ve Kutz'un SINDy makalesi seyrek regresyonla dinamik denklem keşfini belgeliyor [R07–R10]. Bunlar ticari veriden evrensel yasa keşfedildiğini kanıtlamaz.

**Aday yöntem:** sembolik regresyon, sistem tanılama, seyrek modelleme, genetik programlama, boyutsal analiz. Örnek SINDy gösterimi: `dX/dt ≈ Θ(X) Ξ`; burada aday fonksiyon kütüphanesi Θ ve seyrek katsayılar Ξ seçilir. Türev kestirimi, gürültü, örnekleme hızı, tanımlanabilirlik, doğrusal olmayan dinamikler ve dış müdahale değerlendirilmelidir. Ticari olaylar çoğunlukla ayrık/zamansal olduğundan sürekli ODE modelinin uygunluğu varsayılmaz. Alternatif olarak basit regresyon, durum uzayı veya ayrık zaman modelleri karşılaştırılır.

**Öneri:** İzole Ar-Ge alanında mevcut doğrulanmış ölçümlerden yeni ilişki/formül adayları üret. Her aday için birim, aralık, monotonluk veya muhasebesel invariant, eğitim/holdout ayrımı, hata, karmaşıklık, belirsizlik, geçerlilik ve IP kökeni kaydedilir. Metrik isimleri otomatik olarak yeni bir bilimsel gerçek oluşturmaz. Özellikle hassas psikolojik veya biyometrik çıkarımlarda veri yokken yeni metrik türetilmez.

**Kabul SCE-T03:** Bilinen sentetik fonksiyonda sembolik arama ve basit referans regresyon karşılaştırılır. Sonra zaman bazlı gerçek veri holdout ve sektör dışı test yapılır; boyutsal hata, sahte korelasyon ve ileri tarih sızıntısı bulunan formül reddedilir. Kaynak, lisans ve bağımsız inceleme olmadan production'a geçmez.

### SCE-20 — Model Applicability Intelligence
**Kanıt:** Model Cards intended-use ve değerlendirme koşullarını kaydetmeyi önerir [R24]; WILDS ve NIST izleme ihtiyacını destekler [R04–R06]. Conformal prediction, uygun koşullar altında kapsama sağlayan bir yöntem ailesidir; değişebilirlik (exchangeability) veya seçilen yöntemin diğer varsayımları ihlal edildiğinde garanti koşulsuz taşınmaz [R39].

**Öneri:** Model eligibility kaydı: sektör, bölge, zaman rejimi, birimler, kapsam, minimum örneklem, ölçüm sistemi, kalibrasyon, dağılım, veri tazeliği, yetki, lisans, hesaplama bütçesi ve risk sınıfı. Sonuçlar `eligible / degraded / research-only / abstain / suspended` durumlarından uygun birine ayrılır. Bunlar önerilen kavramsal durumlar; mevcut registry'ye uyarlanır. Pahalı yöntem her zaman daha doğru değildir.

**Kabul SCE-T20:** Kalibrasyon aralığı dışında ülke, yeni ürün veya değişmiş veri dağılımı girdisi modelin geçerlilik kontrolünü tetikler; yetersiz kanıtta basit uygun modele dön veya sonuç verme. Tahmin aralığının kapsamasını sektör/zaman gruplarında ayrıca ölç.

## 4. Karar, strateji ve belirsizlik bilimleri

### SCE-04 — Opportunity–Capability Matching
**Kanıt:** Barney'nin kaynak temelli firma teorisi ve Teece vd. dinamik yetenekler yaklaşımı firma varlıkları, koordinasyon ve değişime uyumu rekabet bağlamında ele alır [R11–R12]. Bunlar hazır fırsat skorlama formülü değildir. MCDA, seçeneklerin kriterlerle değerlendirilmesi için bir yöntem ailesidir [R13].

**Öneri:** Fırsatı işletmenin finansman, üretim, lojistik, uzmanlık, kapasite, veri, hukuki uygunluk ve zaman kısıtlarıyla eşleştir. Sert kısıtları (ör. ürün güvenliği, sözleşme, nakit sınırı) yumuşak tercihlerden ayır. Uygun değilse alternatif tedarik, pilot, ortaklık, bölgesel lansman veya ürün recovery seçeneklerini çalıştır. Bilinmeyen kapasiteyi sıfır veya sonsuz kabul etme.

**Kabul SCE-T04:** Yüksek tahmini kârı olan ama kritik kapasite koşulunu karşılamayan fırsat doğrudan uygulanabilir olarak gösterilemez; gerekirse şartlı alternatif sunulur.

### SCE-05 — Strategic Resilience
**Kanıt:** Lempert vd. RDM yaklaşımında stratejileri geniş gelecek koşulları altında sınar, kırılgan gelecek kümelerini ve korunma ödünleşmelerini araştırır [R14]. EMA Workbench bunu destekleyen araştırma yazılımıdır [R15]. DMDU altında olasılık dağılımı üzerinde uzlaşı olmaması mümkündür [R16].

**Öneri:** Olasılıkların güvenilir olmadığı durumlarda dahi senaryo kümesi, reverse stress test, maximin, minimax regret, çok amaçlı dayanıklılık ve eşik ihlali değerlendirmesi. Minimax regret örneği: `R(a,s)=max_b U(b,s)−U(a,s)`; `min_a max_s R(a,s)`. U ortak ve karşılaştırılabilir fayda tanımıdır; çok amaçlı durumda tek sayıya zorlamak yerine Pareto ve tercih duyarlılığı kullan. Senaryo kümesi gerçek dağılım değildir, keyfî senaryo sayısı frekans olasılığı değildir.

**Kabul SCE-T05:** Aynı stratejiyi normal, enflasyon, tedarik, likidite ve talep şoklarında çalıştır; kırılganlık ve dayanıklılık farkları gösterilsin. Güvenilir olasılık yoksa beklenen kâr adı altında sahte ağırlıklı skor üretme.

### SCE-06 — Dynamic Strategy / Adaptive Pathways
**Kanıt:** Haasnoot vd. DAPP yöntemi zaman içinde hedefleri karşılayamayan politikaların hangi alternatif yollara geçebileceğini inceler; Deltares bu yöntemi açıklar [R16–R17].

**Öneri:** Stratejileri dondurulmuş öneri değil, sürümlü plan ve geçerlilik koşulları olarak tut. Tetikleyici, gözlem penceresi, hazırlık süresi, son karar tarihi, alternatif yol, geçiş maliyeti ve onay sahibi belirle. `threshold breach` otomatik yürütme değil, yeniden değerlendirme tetikleyicisidir. Histerezis ve cooldown ile eşik çevresinde sürekli uyarı veya strateji değişimi engellenir.

**Kabul SCE-T06:** Kur ve ambalaj maliyeti hedef marjı bozduğunda mevcut stratejiyi geçersiz kılacak koşulu göster; önceki karar ve veri sürümü silinmeden alternatif üret.

### SCE-07 — Real Options Intelligence
**Kanıt:** Gerçek opsiyon literatürü belirsizlik altında erteleme, aşamalı yatırım ve vazgeçme esnekliğini inceler; ampirik araştırma derlemesi kavramın farklı kullanımlarına da dikkat çeker [R18–R19].

**Öneri:** Ar-Ge, üretim tesisi, yeni pazar ve holding yatırımı için pilot, bekle, büyüt, küçült, terk et seçeneklerini ağaç üzerinden karşılaştır. Sonlu durumlu basit aday: `V_t(s)=max_a [r_t(s,a)+δ E(V_{t+1}(S')|s,a)]` (uygun Markov durumu, geçiş modeli ve fayda/iskonto varsayımları altında). Geleneksel NPV ile karşılaştır; gerçek opsiyonun finansal piyasa modeli gibi fiyatlanması ancak varsayımlar sağlanırsa anlamlıdır. Opsiyon hakkının sözleşmesel olarak mevcut olduğunu doğrula.

**Kabul SCE-T07:** Pilot yatırımın maliyeti, öğrenme sonucu, büyütme bütçesi ve vazgeçme değeri dahil olmak üzere aşamalı ve tek seferlik yatırım karşılaştırılır. Belirsiz geçişler açıkça etiketlenir.

### SCE-22 — Strategic Conflict Resolution
**Kanıt:** MCDA ve robust çok amaçlı karar yöntemleri çelişen amaçların açık değerlendirilmesini sağlar [R13–R14].

**Öneri:** Ürün, finans, müşteri deneyimi, üretim ve risk hedeflerini sert kısıt/soft hedef şeklinde kaydet. Pareto front, tercih ağırlığı duyarlılığı ve karar sahibinin onayı. Grup kârı ile iştirak likiditesi gibi çatışmalar saklanmamalı. Kanıtları ağırlıklandırmak, bilimsel olguları oylamak anlamına gelmez.

**Kabul SCE-T22:** Kâr hedefini karşılayan fakat ürün güvenliğini ihlal eden alternatif elenir; çelişen geçerli alternatifler kullanıcıya ödünleşmeleriyle sunulur.

### SCE-23 — Resource Opportunity Cost
**Kanıt:** SRC-110/111 zaten bu kavramı içerir. UK Green Book ve VOI kılavuzu karar alternatifi/maliyet ve ek bilgi değeri değerlendirmeleri sunar [R25, R34]. Kamu sektörü değerlendirme kuralları özel işletmeye aynen taşınmaz.

**Öneri:** Sermaye, personel, üretim saati, stok, reklam ve hesaplama kaynaklarının en iyi vazgeçilen **uygun** alternatifine göre fırsat maliyeti. Batık maliyet ile marjinal maliyet ayrı tutulur. Aynı fırsat maliyeti farklı matrislerde tekrar gider olarak muhasebeleştirilmez. Optimizasyon için shadow price varsa bunun geçerlilik aralığı ve kısıtları belirtilir.

**Kabul SCE-T23:** Aynı üretim saati iki ürüne aynı anda tahsis edilemez; karar karşılaştırması gerçek kısıtları ve alternatif katkıyı dikkate alır.

### SCE-21 — Decision Reversibility
**Öneri/kanıt:** Real options ve DAPP ilkeleri [R17–R19] kullanılarak geri alınabilirlik süresi, sözleşmesel kilit, yeniden kurulum, müşteri etkisi, sunk cost, güvenlik ve çıkış planı kaydedilir. Geri alınabilir küçük test ile geri alınamaz yüksek riskli yatırım ayrılır. Dijital rollback fiziksel ürünün piyasadan geri çekilmesiyle aynı şey değildir.

**Kabul SCE-T21:** Bir aksiyonun geri alınması mümkün değilse UI bunu açıkça belirtir; gerekli onay sağlanmadan dış işlem başlatmaz.

## 5. Müdahale, deney, geri besleme ve karşıolgusal zekâ

### SCE-08 — Performative Intelligence
**Kanıt:** Perdomo vd. (ICML 2020) tahmine göre verilen kararların veri dağılımını değiştirdiği performative prediction problemini biçimselleştirir [R20]. Karşıolgusal nedensel çıkarım için Hernán ve Robins [R21].

**Öneri:** Tahmin anındaki veri, model ve politika sürümü dondurulur. Uyarı gönderimi, görülmesi, karar, gerçek uygulama, doz/etkinlik, zaman, eşzamanlı müdahale ve sonucu ayrı olaylar olarak tut. Tahminin hedefi `aksiyonsuz`, `belirli politika altında`, `gerçekleşen politika` olarak ayrılmalı. Uyarı sonrasında olayın olmaması ne otomatik yanlış alarm ne otomatik önlenmiş kayıptır. Müdahale etkisi uygun deney, yarı-deney veya açık karşıolgusal modelle ve belirsizlikle değerlendirilir.

**Kabul SCE-T08:** Stok tükenme uyarısından sonra tedarik yapıldığında tahmin kaydı değişmez; olayın gerçekleşmemesi politika değişikliği etiketiyle değerlendirilir. Önlenmiş kayıp yalnızca tahmin olarak veya uygun nedensel kanıtla gösterilir.

### SCE-09 — Competitive Reaction Intelligence
**Kanıt:** Oyun teorisi karşılıklı kararları biçimselleştirir [R22]; OpenSpiel araştırma için çok aktörlü oyun ortamlarını ve algoritmaları belgeler [R23]. Bu araç ticari rakip davranışını kendiliğinden kalibre etmez.

**Öneri:** Tek firma fiyat/ürün/kanal değişiminde rakip tepkisinin statik, gecikmeli, alternatif ve adversary senaryolarını test et. Tepki fonksiyonları veri ve hukuki izinle araştırılır. Rakip gerçek satış verisi yoksa tahmin olarak etiketlenir. Ticari fiyat koordinasyonu, rakiple gizli bilgi paylaşımı veya rekabet hukukuna aykırı yönlendirme yapılmaz. Rakip tepkileri tahmini; rekabetçi ortamda uygulanabilir ve bağımsız karar desteği amaçlanır.

**Kabul SCE-T09:** Aynı fiyat senaryosu için sabit ve tepki veren rakip koşullarını karşılaştır; sonucu gerçek rakip niyeti olarak sunma, rekabet uyum kontrolünden geçmeyen öneriyi engelle.

### SCE-10 — Active Experiment Intelligence
**Kanıt:** ISPOR VOI çalışma grubu EVPI, EVPPI, EVSI ve ENBS yöntemlerini açıklar [R25]; NIST DOE deney tasarımına, BoTorch pahalı değerlendirmeler için Bayesian optimization araştırmasına destek sağlar [R26–R27]. Sağlık alanındaki VOI yöntemleri ticari utility ve zaman kısıtlarıyla yeniden tanımlanmalıdır.

**Öneri:** Sistem karar için hangi verinin/deneyin en faydalı olabileceğini araştırır. Standart karar teorisi tanımları (risk-nötr ortak fayda): `EVPI=E_θ[max_a U(a,θ)]−max_a E_θ[U(a,θ)]`; `EVSI=E_X[max_a E(U(a,θ)|X)]−max_a E_θ[U(a,θ)]`; `ENBS=EVSI−araştırmanın toplam maliyeti` (aynı karar ufku ve birimlerde; gecikme ve uygulama kaybı ayrıca dahil edilebilir). Shannon bilgi kazancı ile ekonomik karar değeri aynı şey değildir. Aktif öğrenme/Bayesian optimization seçimi, ölçüm ve fiziksel deneylerin güvenlik/etik koşullarına tabidir.

**Kabul SCE-T10:** Ambalaj testi, müşteri tercih testi ve pilot üretimi karar değerine göre karşılaştır. Veri yoksa EVSI uydurma. Test süresi fırsat penceresini aşarsa değer yeniden değerlendirilir; deney protokolü sonuçlardan önce kaydedilir.

### SCE-11 — Counterfactual Business History
**Kanıt:** Potansiyel sonuçlar ve müdahale tanımlarına dayanan nedensel yöntemler [R21]; placebo ve refutation kontrolleri [R03].

**Öneri:** Geçmiş bir fiyat, reklam veya üretim kararı için ne olurdu senaryosu oluştur; zamanında bilinen veri snapshot'ıyla ex-ante karar analizi, sonradan edinilen kanıtla ex-post değerlendirme ayrılır. Karşıolgusal sonuç gözlemlenmiş tarih değildir. Tanımlanabilirlik yoksa yalnızca varsayımsal what-if.

**Kabul SCE-T11:** Sonradan açıklanan maliyetleri tarihsel tahmine sızdırma; gözlenen ve modellenen alternatif sonuçlar ayrı depolanır.

### SCE-12 — Strategic Memory
**Kanıt:** W3C PROV-O varlık, faaliyet, aktör ve türetim ilişkilerini tanımlayan standart ontolojidir [R28]. Bu standart kurumsal karar kalitesi garantisi sunmaz.

**Öneri:** Karar, araştırma sorusu, varsayım, kanıt, model, onay, uygulama, sonuç, başarısız deneme ve geçerlilik süresi arasında sürümlü lineage. Erişim kullanıcı/şirket/tenant/amaç düzeyinde değerlendirilir; silme ve saklama politikaları korunur. Bu, chat hafızası değil yetkilendirilmiş kurumsal bilgi kaydıdır.

**Kabul SCE-T12:** Bir raporun hangi karar ve veri/model sürümüne dayandığını yeniden kur; başka tenant'ın kararı, arama indeksi veya türetilmiş özet yoluyla sızmaz.

### SCE-15 — Minimum Intervention Intelligence
**Öneri/kanıt:** Kısıtlı optimizasyon, DOE, karar değeri [R13, R27] ve mevcut ASI Targeted Recovery üzerinden mümkün olan en küçük güvenli müdahale araştırılır. Minimum değişiklik adedi her zaman minimum toplam maliyet değildir. Müdahale kapsamı, geri dönüş riski, koruyucu metrikler ve işlem maliyetini içeren uygun amaç fonksiyonu seçilir.

**Kabul SCE-T15:** Başarılı ürünün kilitli özelliklerini bozmadan ambalaj/malzeme alternatiflerini karşılaştır; güvenliğe ilişkin sert kısıtı hiçbir ekonomik optimizasyon aşamaz.

### SCE-24 — Long-Term Consequence Intelligence
**Öneri/kanıt:** DAPP, performative prediction ve etkileşimli ağlar [R17, R20, R29] gecikmeli ve ikinci derece etkilerin araştırılmasına temel sağlar. Kısa/orta/uzun vadeli maliyet, talep, müşteri tutma, kalite, bakım ve sermaye ihtiyacı ayrı zaman profilleriyle çalışır. İskonto oranı ve varsayımlar kayıtlıdır; uzun vade tahminleri artan belirsizliği taşır.

**Kabul SCE-T24:** Bugün kârlı fakat bakım yükü veya iade riski nedeniyle gelecekte olumsuz olabilecek iki alternatifi karşılaştır. Gözlenen uzun vadeli sonuç ile simülasyon ayrı gösterilir.

## 6. Ağlar, sistem bağlama ve kurumsal çevre

### SCE-13 — Decision Dependency Intelligence
**Öneri/kanıt:** W3C provenance, ağ araştırmaları ve çok disiplinli optimizasyon [R28–R30] temelinde kararların varlık, kaynak, hedef, kısıt ve diğer kararlarla bağlantıları tutulur. Nedensel kenar, muhasebesel bağımlılık, korelasyon ve operasyonel önkoşul ayrı türdür. Karşılıklı etkiler zaman indeksli dinamik model gerektirebilir; sıradan DAG içine döngü eklenmez.

**Kabul SCE-T13:** Aynı kapasiteyi kullanan iki departmanın ayrı ayrı uygun görünen kararları birlikte çalıştırıldığında kaynak çatışması tespit edilir.

### SCE-16 — Cascade Failure Intelligence
**Kanıt:** Buldyrev vd. (Nature 2010) belirli bağımlı ağ modellerinde bir bozulmanın diğer ağlara yayılıp zincirleme parçalanma oluşturabileceğini gösterir [R29]. Bu, herhangi bir şirket ağında aynı eşiğin geçerli olduğu anlamına gelmez.

**Öneri:** Tedarikçi → malzeme → üretim → teslimat → nakit gibi ağlarda doğrudan ve dolaylı maruziyet, ortak kaynak, gecikme, kapasite ve ikame seçeneklerini modelle. Aynı olayın birden çok rota üzerinden etkisini toplamadan önce ortak neden ve ekonomik çift sayım kontrolü. Karşılıklı bağlantı için yakınsama, bütçe ve durdurma koşulları.

**Kabul SCE-T16:** Tek tedarikçi kaybının etkilenen ürünleri ve bağlı şirketleri işaretle; ortak maliyetin iki kere yazılmadığını doğrula. Bilinmeyen kenarlara sayısal ağırlık uydurma.

### SCE-17 — Redundancy Intelligence
**Öneri/kanıt:** RDM ve ağ dayanıklılığı [R14, R29] ile alternatif tedarikçi, rota, kapasite, yedek sistem ve nakit rezervinin ekonomik değerini araştır. Ortak arıza kaynakları, bağımlı tedarikçiler ve aynı coğrafyaya maruziyet nedeniyle sözde yedeklilik ayıklanır. Teknik servis yedekliliği ile işletmenin tedarik yedekliliği ayrı domainlerdir.

**Kabul SCE-T17:** İki tedarikçi aynı alt tedarikçiye bağlıysa ortak şok senaryosu çalıştırılır; yedeklilik faydası varsayımsal değil modellenmiş kapasiteyle değerlendirilir.

### SCE-18 — Commercial Ecosystem Mapping
**Öneri/kanıt:** PROV-O, ağlar ve OpenMDAO türü bağlama yöntemleri [R28–R30] araştırma referanslarıdır. Ortak Enterprise Ontology içinde firma, varlık, ürün/hizmet, süreç, sözleşme, kaynak, müşteri grubu, pazar, olay, karar ve metrik arasında tipli, zamansal, yetkili ilişkiler. Entity resolution belirsizse eşleşme otomatik kesinleştirilmez. Graph database zorunlu değildir; PostgreSQL veya farklı temsiller PoC ile karşılaştırılır.

**Kabul SCE-T18:** Aynı şirketin farklı kaynaklardan gelen kimliklerini doğru bağla; belirsiz birleştirme beklemeye alınır, holding yetkisi iştirak verisinin otomatik açılmasına neden olmaz.

### SCE-19 — Nonlinear Tipping Point Detection
**Kanıt:** Scheffer vd. (Nature 2009) bazı dinamik sistemlerde kritik geçişlerden önce erken sinyallerin ortaya çıkabileceğini inceler [R32]. DAPP hedeflerin artık karşılanamadığı adaptasyon eşiklerini ele alır [R33]. Bu iki eşik türü aynı değildir.

**Öneri:** Kritik yavaşlama (uygun dinamik varsayımlarda artan otokorelasyon/varyans), change point, darboğaz ve sözleşmesel eşik ayrı analiz türleri. Bazı geçişler hiçbir öncü sinyal vermeyebilir. Uzun trend, mevsimsellik ve ölçüm gürültüsü yanlış alarm yaratabilir. Basit değişim noktası ve referans modelle karşılaştır.

**Kabul SCE-T19:** Kritik geçiş içeren ve içermeyen sentetik/gerçek zaman serileriyle yanlış alarm ve lead time ölç; her ani değişimi faz geçişi veya kesin öngörü olarak etiketleme.

### SCE-14 — Knowledge Transfer Intelligence
**Kanıt:** Bareinboim ve Pearl heterojen domainlerden nedensel bulguların hangi koşullarda taşınabileceğini biçimsel olarak ele alır [R31]. WILDS yeni veri ortamlarında başarının düşebildiğini gösterir [R04].

**Öneri:** Ortak bilimsel yöntemin yeni sektör, ülke, ürün veya ölçüm sistemine aktarımı bir geçerlilik değerlendirmesidir. Kaynak/hedef popülasyon, ölçüm birimleri, değişen mekanizmalar, farklar, lokal kalibrasyon ve holdout. Tenant verisi veya öğrenilmiş parametreler, diğer tenant'a ancak ayrı hak ve gizlilik koşullarıyla taşınabilir; ortak yöntem paylaşımı verinin paylaşılması değildir.

**Kabul SCE-T14:** Bir ülkede kalibre edilmiş fiyat tercih modelini yeni ülkeye uygulamadan önce lokal test ve model eligibility; geçerlilik gösterilemezse research-only.

### SCE-25 — Emerging Technology Intelligence
**Kanıt:** OECD 2026 teknoloji horizon scanning kılavuzu ile 2025 STI Outlook, yeni teknolojiler ve erken sinyallerin sistematik araştırılmasını ele alır [R35–R36].

**Öneri:** Bilimsel yayın, patent, açık kaynak release, standart, düzenleyici kaynak, teknolojik üretim kapasitesi ve sektör uygulamalarını izinli kaynaklardan taramak. Patent başvurusu üretilebilirlik, yayın ticari başarı, GitHub yıldızı bilimsel güvenilirlik değildir. Gelişme → maruziyet → fizibilite → deney → Ar-Ge/erken uyarı bağları. Dış kaynak güncelliği, sürüm, yayın tarihi, öğrenilme tarihi ve kullanım hakları takip edilir.

**Kabul SCE-T25:** Aynı teknolojinin yeniden yayımlanan haberlerini tekilleştir; gerçekten yeni araştırma ile yorum/duyuru ayrılır. Fırsat önerisi firmanın kapasite ve risk koşullarına bağlanır.

### SCE-26 — Compositional Scientific Intelligence & Capability Evolution
**Kanıt:** OpenMDAO çok disiplinli analiz/optimizasyon için açık kaynak araştırma altyapısı sunar [R30]. FMI model exchange ve co-simulation arayüzlerini tanımlar; co-simulation orkestrasyon algoritmasını standardın kendisi sağlamaz [R37]. NASA model/simülasyon standardı yaşam döngüsü ve kabul kriterlerine ilişkin referanstır [R38]. Bunlar ticari zekâ platformunun hazır çözümü değildir.

**Öneri:** Her yeni yöntem bir capability sözleşmesiyle tanıtılır. Girdi/çıktı semantiği, boyut, birim, zaman, veri hakları, sürüm, belirsizlik, çalışma maliyeti, uygunluk, güvenlik, çıktı görünürlüğü, yan etkiler ve doğrulama kayıtları bulunur. Uygun bağlama adaylarını grafik üzerinden keşfet; ancak yeni kenar yalnızca semantik, matematiksel, bilimsel, lisans ve güvenlik testlerinden sonra aktif edilir. Sinyal, karar, metrik, matris ve simülasyon aynı registry'leri yeniden kullanır. Finansal, bilimsel ve yönetim plane'leri ayrı yetkidedir. Arbitrary code, dış binary/FMU, araştırma scripti veya üçüncü taraf model otomatik yüklenmez; sandbox, tedarik zinciri incelemesi ve kaynak kotaları zorunludur.

**Kabul SCE-T26:** Yeni ambalaj hasar modeli, veri/ölçüm koşulları uygun olduğunda iade ve lojistik simülasyonuna bağlanır; finansal kesin kayıtlarına yalnızca yetkili gerçek olaylar yazılır. Uygunsuz birim veya veri hakkı bağlantıyı engeller; model geri çekildiğinde bağımlı tahminler işaretlenir. Döngü yakınsamıyorsa sınırlı iterasyon sonunda `inconclusive` sonucu üretilir.

## 7. Ortak çalışma sözleşmesi ve örnek akış

```text
İç/dış veri → kanıt ve hak kontrolü → doğrulanmış durum/senaryo snapshot
    → problem ve hedef tanımı → uygun model/yöntem keşfi
    → model applicability + karşı kanıt + alternatif hipotez
    → çapraz matris hesaplama / simülasyon / optimizasyon
    → karar seçenekleri + sağlamlık + karar penceresi + araştırma değeri
    → insan onayı / dış uygulama kaydı → gerçekleşen sonuç
    → müdahale etkisi, hata, negatif bilgi → izole Ar-Ge
    → doğrulanan değişiklik → sürümlü ve geri alınabilir yayın
```

Akış doğrusal olmak zorunda değildir. Ek bilgi gerekli ise SCE-10, model geçersizse SCE-20, yeni problem varsa SCE-02, fırsat hazırlığı gerekli ise AIE, kritik ürün zayıflığı varsa ASI Recovery, koşullar değiştiyse SCE-06 devreye alınabilir. Hiçbir tetikleyici tek başına production modelini değiştiremez. Her yol için durdurma koşulu, zaman sınırı, tenant bütçesi, veri izni ve bilimsel yeterlilik bulunur. Çelişkili sonuçlar ortalamayla saklanmaz; model varsayımları ve karşıt kanıt ayrılır. Operasyonel görev başarısızsa doğrulanmış finansal verinin doğruluğundan ödün verilmez.

### 7.1 Temsili uçtan uca vaka (gerçek tahmin değildir)

Bir şirketin mevcut ürününün ambalaj maliyeti yükseliyor, yeni bölgesel talep sinyalleri beliriyor ve taşıma hasarı konusunda şikâyetler artıyor.

1. **AIE + ASI:** Kaynak olayları, firmanın gerçek paketleme faturaları, rota verileri, rakip fiyatları ve yorumlar ayrı zaman damgalarıyla alınır. Olayın politik/ekonomik kaynağı varsa işletmenin fiilî maruziyeti araştırılır; genel TÜFE otomatik olarak maliyete uygulanmaz.
2. **SCE-02/01/20:** Maliyet-talep ilişkisi geçmiş modelden sapmış olabilir. Ürün karması, eksik teslimat verisi ve farklı paketleme partileri karşıt açıklamalardır. Mevcut modelin yeni rota için geçerli olduğu varsayılmaz.
3. **SCE-04/18/13/16:** Ürün, ambalaj, üretim, tedarik, taşıyıcı, ülke, tüketici beklentisi ve finans arasında izinli ilişkiler. Yeni pazara girişin hazırlık süresi ve nakit ihtiyacı tespit edilir.
4. **ASI + SCE-15/22:** Başarılı tasarım ve algısal özellikler korunarak ambalaj ve boyut alternatifleri araştırılır. Fiziksel dayanıklılık, renk, dokunma, ses gibi duyusal koşullar gerçek ölçüm/protokol ile ele alınır; müşteri yorumu nörolojik ölçüm değildir. Ürün güvenliği ve lojistik kabul kriterleri sert kısıttır.
5. **SCE-10/07/23:** Tam lansman, pilot taşıma testi, küçük pazar denemesi veya bekleme seçenekleri. VOI yöntemi veri yeterliliği varsa hangi testin kararı iyileştireceğini belirler; kapasite maliyeti ve fırsat süresi hesaba katılır.
6. **SCE-05/09/19/24:** Enflasyon, tedarik kaybı, rakip tepki senaryosu ve talep değişimlerinde dayanıklılık; geçici trend kalıcı talep olarak sunulmaz. Alternatif stratejiler için risk ve portföy etkileri gösterilir.
7. **SCE-06/21/12:** İnsan onaylı koşullu plan; örneğin test başarısına göre küçük pilot, daha sonra genişleme; marj veya hasar eşiği aşılırsa tekrar değerlendir. Karar sürümü kaydedilir.
8. **SCE-08/11/14/03/26:** Gerçek uygulama sonrası iade ve satış sonuçları ölçülür; müdahale ile değişen dünya göz önünde tutulur. Yeni matematiksel ilişki ancak izole Ar-Ge'de geliştirilir. Bir bölgede başarılı olan yöntem diğer bölgeye otomatik taşınmaz. Doğrulanan yöntem uygun ekosistemlerde tekrar kullanılabilir.

Bu vaka bütün modüllerin her seferinde çalışacağı anlamına gelmez. Kural: ilgili, yetkili, yeterli ve ekonomik olarak anlamlı olan yöntemleri etkinleştir; basit hesaplama yeterliyse ileri modele geçme.

### 7.2 Kavramsal capability kaydı (teknoloji seçimi değildir)

```yaml
capability_id: SCE-26
status: research_candidate
version: 0.1
owner: unassigned
source_sections: [92, 93, 94, 95, 96, 105, 117, 279, 291, 292, 293]
method_refs: [R30, R37, R38]
inputs:
  - semantic_type: scenario_dataset
    unit_contract: required
    snapshot: required
    tenant_scope: required
    rights_check: required
outputs:
  - semantic_type: model_result
    epistemic_type: required
    uncertainty: required_when_applicable
    lineage: required
eligibility:
  scientific: pending
  data: pending
  authorization: pending
  license: pending
  compute_budget: pending
execution:
  side_effects: none_by_default
  isolation: required
  timeout_policy: required
  convergence_policy: required_when_cyclic
validation:
  acceptance_tests: [SCE-T26]
  independent_reviewer: unassigned
  benchmark: not_run
  release_status: blocked_pending_validation
```

Kayıt hiçbir gizli formülü, müşteri verisini veya üretim token'ını içermemelidir. Fiziksel tablo/servis adları değildir; mevcut registry sözleşmesine uyarlanır.

## 8. Araştırma ve PoC sıralaması

| Paket | Öncelikli kanıt/test | Çıkış koşulu |
|---|---|---|
| 1 — Epistemik güvenlik | SCE-01/20/12; model kartı, negatif kontrol, temporal leakage | Doğrulanmamış model sonuçları güvenilir gerçek olarak yayınlanmaz |
| 2 — Veri ve bağlama | SCE-18/13/26; tipli grafik, veri hakkı, birim, döngü | İki sektörel örnek ve dosya tabanlı senaryo aynı sözleşmeyle çalışabilir |
| 3 — Karar değeri | SCE-04/05/10/23; basit referans, VOI, regret | Örnek problemin alternatifleri ve bilgi maliyeti tekrarlanabilir |
| 4 — Müdahale döngüsü | SCE-08/11/06/21; karar/aksiyon ayrımı | Uyarı sonrası politika değişikliği yanlışlıkla model hatası/başarısı sayılmaz |
| 5 — Bilimsel keşif | SCE-02/03/14/19; sentetik doğruluk ve gerçek zamanlı holdout | Basit modelden ek değer, tanımlanabilirlik, sınırlama ve tekrar üretim kanıtı |
| 6 — İleri uygulama | SCE-07/09/15/16/17/22/24/25 | Gerçek kullanıcı faydası ve operasyonel maliyet gerekçesi |

PoC'ler sentetik veriyle işleyişi doğrular, ticari tahmin doğruluğunu değil. Gerçek veri pilotu ayrıca zorunlu. Finansal doğruluk, erişim kontrolü, tenant izolasyonu, IP ve operasyonel dayanıklılık her pakette korunur. Başarı eşikleri veri ve risk düzeyine göre deneyden önce belirlenir; bu belgede keyfî doğruluk yüzdesi, gecikme hedefi veya ROI vaadi yoktur.

## 9. Kanıt kayıtları ve kaynakça

Aşağıdaki bağlantılar 26 Kasım 2026 araştırma turunda kamuya açık arama sonuçları ve erişilebilir yayıncı/kurum/proje sayfaları üzerinden bulunmuştur. Özet düzeyinde değerlendirme yapıldı; ücretli/tam metin ve kodların her sürümü için lisans ve reproduksiyon incelemesi bir sonraki bilimsel keşif kapısına bırakılır. R kodları bu belgeye özgüdür. Yayınların kendi yöntemlerini desteklemesi ile önerdiğimiz ürün uyarlaması ayrı değerlendirilir.

| ID | Kaynak / bağlantı | Tür ve doğrulanan kapsam |
|---|---|---|
| R01 | [National Academies — Assessing the Reliability of Complex Models (2012), model discrepancy ve UQ](https://www.nationalacademies.org/read/13395/chapter/7) | A; model yeterliliği, yapısal belirsizlik, inverse problem |
| R02 | [NASA — Standard for Models and Simulations](https://standards.nasa.gov/node/263) | B; doğrulama, geçerlilik, belirsizlik ve kabul yaklaşımı |
| R03 | [DoWhy — causal refuters](https://www.pywhy.org/dowhy/main/dowhy.causal_refuters.html) | B; placebo, alt küme, sensitivity ve benzeri kontrol yöntemleri |
| R04 | [Koh vd. (2021), WILDS, ICML](https://proceedings.mlr.press/v139/koh21a.html) | A; gerçek dünya dağılım kaymaları benchmark'ı |
| R05 | [Expecting the Unexpected: Towards Broad Out-of-Distribution Detection, NeurIPS 2024](https://proceedings.neurips.cc/paper_files/paper/2024/hash/ec80d18205e39d42a27192d5f3ddd688-Abstract-Datasets_and_Benchmarks_Track.html) | A; farklı OOD kategorileri ve değerlendirme |
| R06 | [NIST AI RMF Playbook](https://www.nist.gov/itl/ai-risk-management-framework/nist-ai-rmf-playbook) / [Measure](https://airc.nist.gov/airmf-resources/playbook/measure/) | B; risk yönetişimi, ölçme, değişim izleme; sertifikasyon iddiası yok |
| R07 | [Cranmer (2023), Interpretable Machine Learning for Science with PySR and SymbolicRegression.jl](https://arxiv.org/abs/2305.01582) | Aday akademik çalışma; bu turda preprint kaydı üzerinden, hakemli sürüm ayrıca doğrulanmalı |
| R08 | [PySR kaynak deposu](https://github.com/astroautomata/PySR) | B; sembolik regresyon; depo Apache-2.0 olarak listeleniyor, bağımlılık ve sabit sürüm lisansı ayrıca denetlenmeli |
| R09 | [Brunton, Proctor, Kutz (2016), SINDy, PNAS](https://doi.org/10.1073/pnas.1517384113) | A; seyrek regresyonla dinamik denklem keşfi |
| R10 | [PySINDy dokümantasyonu](https://pysindy.readthedocs.io/en/stable/) / [orijinal örnek reproduksiyonu](https://pysindy.readthedocs.io/en/stable/examples/sindy-original-example/30f4dcd/original_paper.html) | B; sistem tanılama aracı ve örnekler; kendi reproduksiyonumuz yapılmadı |
| R11 | [Barney (1991), Firm Resources and Sustained Competitive Advantage](https://doi.org/10.1177/014920639101700108) | A; firma kaynakları ve rekabet avantajı |
| R12 | [Teece, Pisano, Shuen (1997), Dynamic capabilities and strategic management](https://doi.org/10/d9mr5f) | A; varlıklar, koordinasyon, evrimsel yollar |
| R13 | [UK Government — Multi-criteria analysis manual](https://www.gov.uk/government/publications/multi-criteria-analysis-manual-for-making-government-policy) | B; seçenek değerlendirmesinde çok kriterli yöntemler |
| R14 | [Lempert vd. (2006), A General, Analytic Method for Generating Robust Strategies and Narrative Scenarios](https://doi.org/10.1287/mnsc.1050.0472) | A; robust decision making, kırılganlık ve ödünleşmeler |
| R15 | [Kwakkel (2017), Exploratory Modeling Workbench makalesi](https://www.sciencedirect.com/science/article/pii/S1364815217301251) / [EMA dokümantasyonu](https://emaworkbench.readthedocs.io/en/latest/) | A/B; computational experiments, scenario discovery ve robust optimization |
| R16 | [Decision making under deep uncertainties: a review (2021)](https://doi.org/10.1016/j.techfore.2021.120939) | A; DMDU yöntemlerinin pratik uygulanabilirliği |
| R17 | [Haasnoot vd. (2013), Dynamic adaptive policy pathways](https://doi.org/10.1016/j.gloenvcha.2012.12.006) | A; dinamik adaptasyon planı, yol ve eşik |
| R18 | [25 Years of Real Option Empirical Research in Management](https://doi.org/10.1111/emre.12324) | A; gerçek opsiyon ampirik literatürü ve sınırları |
| R19 | [Adner ve Levinthal (2004), What Is Not a Real Option](https://faculty.wharton.upenn.edu/wp-content/uploads/2012/05/AMR-Real-Options.pdf) | A; bibliyografik/arama özeti düzeyi, opsiyon olarak nitelendirme koşulları; tam metin analizi yapılmadı |
| R20 | [Perdomo vd. (2020), Performative Prediction, ICML](https://proceedings.mlr.press/v119/perdomo20a.html) | A; karara bağlı veri dağılımı ve performatif tahmin |
| R21 | [Hernán ve Robins, Causal Inference: What If](https://miguelhernan.org/whatifbook) | A; ücretsiz erişilebilen akademik kitap, karşıolgusal/müdahale çerçevesi |
| R22 | [The Nash equilibrium: A perspective (2004), PNAS](https://doi.org/10.1073/pnas.0308738101) | A; oyun teorisi ve denge kavramı |
| R23 | [OpenSpiel dokümantasyonu](https://openspiel.readthedocs.io/en/latest/intro.html) / [kaynak deposu](https://github.com/google-deepmind/open_spiel) | B; çok aktörlü oyun ortamları; depo Apache-2.0 olarak listeleniyor, sabit sürüm ve bağımlılıklar denetlenmeli |
| R24 | [Mitchell vd. (2019), Model Cards for Model Reporting](https://doi.org/10.1145/3287560.3287596) | A; amaçlanan kullanım, değerlendirme ve model sınırlarının dokümantasyonu |
| R25 | [ISPOR VOI Task Force, Value of Information Analytical Methods (2020)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7373630/) | A; EVPI, EVPPI, EVSI, ENBS yöntemleri |
| R26 | [BoTorch — Bayesian Optimization](https://botorch.org/docs/overview) | B; pahalı değerlendirmeler için Bayesian optimization altyapısı |
| R27 | [NIST/SEMATECH — DOE](https://itl.nist.gov/div898/handbook/pmd/section3/pmd31.htm) / [deney tasarımı seçimi](https://itl.nist.gov/div898/handbook/pri/section3/pri3.htm) | B; sistematik deney tasarımı |
| R28 | [W3C PROV-O](https://www.w3.org/TR/prov-o/) | B; provenance ontolojisi |
| R29 | [Buldyrev vd. (2010), Catastrophic cascade of failures in interdependent networks](https://doi.org/10.1038/nature08932) | A; bağımlı ağların zincirleme bozulması |
| R30 | [OpenMDAO dokümantasyonu](https://www.openmdao.org/docs/) | B; multidisipliner analiz ve optimizasyon |
| R31 | [Bareinboim ve Pearl (2013), Meta-Transportability of Causal Effects](https://proceedings.mlr.press/v31/bareinboim13a.html) | A; heterojen domainler arasında nedensel sonuç aktarımı |
| R32 | [Scheffer vd. (2009), Early-warning signals for critical transitions](https://www.nature.com/articles/nature08227) | A; belirli dinamik sistemlerde kritik geçiş sinyalleri |
| R33 | [Deltares — Dynamic Adaptive Policy Pathways](https://www.deltares.nl/en/expertise/areas-of-expertise/sea-level-rise/dynamic-adaptive-policy-pathways) | B; adaptasyon eşiği ve alternatif yol |
| R34 | [UK Green Book 2026](https://www.gov.uk/government/publications/the-green-book--2/the-green-book-2026) | B; maliyet, fayda, risk, fırsat maliyeti; özel firmaya bağlayıcı değil |
| R35 | [OECD (2026), Building capacity in technology horizon scanning](https://www.oecd.org/en/publications/building-capacity-in-technology-horizon-scanning_b4f0d383-en.html) | B; teknoloji tarama kılavuzu |
| R36 | [OECD Strategic Foresight](https://www.oecd.org/en/about/programmes/strategic-foresight.html) / [STI Outlook 2025 — actionable strategic intelligence](https://www.oecd.org/en/publications/2025/10/oecd-science-technology-and-innovation-outlook-2025_bae3698d/full-report/tools-for-agility-actionable-strategic-intelligence-and-policy-experimentation_288971cb.html) | B; zayıf sinyaller ve teknoloji değerlendirmesi |
| R37 | [FMI Specification](https://fmi-standard.org/docs/main/) | B; Model Exchange ve Co-Simulation arayüzü; orkestrasyon algoritması standardın dışında |
| R38 | [NASA — Standard for Models and Simulations](https://standards.nasa.gov/node/263) | B; R02 ile aynı kaynak, bağlama ve kabul açısından tekrar referans; bağımsız ikinci kanıt sayılmaz |
| R39 | [Angelopoulos ve Bates (2023), Conformal Prediction: A Gentle Introduction](https://www.emerald.com/ftmal/article-abstract/16/4/494/1332423/Conformal-Prediction-A-Gentle-Introduction?redirectedFrom=PDF) / [preprint](https://arxiv.org/abs/2107.07511) | A; distribution-free UQ, varsayıma bağlı kapsama; koşulsuz bireysel garanti değildir |

### 9.1 Açık kaynak adaylarının seçim disiplini

PySR (sembolik arama), PySINDy (sistem tanılama), DoWhy (nedensel kontrol), EMA Workbench (keşifsel senaryo), BoTorch (Bayesian optimization), OpenSpiel (oyun simülasyonu), OpenMDAO (multidisipliner optimizasyon) teknik adaylardır. Hiçbiri zorunlu bağımlılık veya üretim teknolojisi değildir. Önce sabit commit/release, SPDX lisansı, transitive dependency, güvenlik, ticari kullanım, veri/model hakları, sayısal doğruluk, CPU/RAM, deterministik tekrar, bakım ve bağımlılıktan çıkış planı kontrol edilir. FMI bir standarttır; kütüphane seçimi değildir. Aynı yeteneğin basit, bağımsız referans implementasyonu ile karşılaştırılması gerekir.

## 10. Bilgi tabanındaki konum ve karar sınırı

Bu belge proje kökünde tutulur ve `INDEX.md` üzerinden keşif girdisi olarak erişilir:

```markdown
- [SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md](SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md) — Bilimsel öz-eleştiri, matematiksel keşif, karar dayanıklılığı, aktif deney, müdahale etkisi ve kontrollü yetenek evrimi için kanıt ve PoC adayları.
```

Orijinal 14 kaynak, SOURCE-INDEX ve source manifest değiştirilmez. Bu belge doğrudan yeni mimari onayı veya 26 yeni mikroservis talebi değildir. Mevcut HCA/ASI/AIE ve SRC kayıtlarıyla aynı kavramlar atomik gereksinim çalışmasında birleştirilir. SCE adayları için onaylı ürün kararı oluşturulmadı; kesin kabul edilen yeni kapsam kararları kullanıcı onayı ve doğrulama kanıtıyla karar kaydına işlenir, teknik seçimler için ADR gerekir. Araştırma ölçülebilir kullanıcı değeri ve geçiş kapılarıyla ilerler.
