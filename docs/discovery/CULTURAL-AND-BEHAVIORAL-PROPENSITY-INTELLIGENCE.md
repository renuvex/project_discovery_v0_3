# Cultural & Behavioral Propensity Intelligence

> **Belge kartı** · Durum: keşif adayı ([sözlük](../INDEX.md#belge-durumu)) · Okuma katmanı: U 14 aday · Ortak yetenekler: [OY-34](../CAPABILITY-MAP.md#oy-34) [OY-38](../CAPABILITY-MAP.md#oy-38) [OY-40](../CAPABILITY-MAP.md#oy-40)
> Kültürel bağlam, tüketici yatkınlığı, ödeme ve indirim davranışı adayları (CBP).

**Sürüm:** v0.1 — 26 Kasım 2026  
**Statü:** Kullanıcı tarafından kapsamı istenen keşif belgesi; yöntemler, veri erişimi, mimari uygulama ve production eşikleri henüz doğrulanmamıştır.  
**Kimlik alanı:** CBP (nötr teknik kimlik; ürün adı değildir).  
**Kapsam:** Sektörden bağımsız, çok tenant'lı bilimsel zekâ ekosisteminin yatay davranış, tercih, kültürel bağlam ve müdahale etkisi yeteneği.

## 1. Amaç ve değişmez ilkeler

Sistem hangi davranışın gözlendiğini, hangi davranışın belirli koşullarda gerçekleşebileceğini, hangi aksiyonun davranışı gerçekten değiştirebileceğini ve ekonomik sonucun ne olabileceğini ayrı ayrı araştırmalıdır. Kültür, bölge, zaman, ürün, ödeme erişimi, tüketici bütçesi, rekabet, psikoloji, duyusal deneyim, lojistik ve şirket dinamikleri uygun olduklarında birlikte değerlendirilmelidir. Bu yetenek ödeme veya kampanya ekranına hapsedilmemeli; simülasyon, tersine problem çözme, Ar-Ge, erken uyarı, uluslararası büyüme, ürün kurtarma ve karar zekâsı tarafından ortak sözleşmeler üzerinden kullanılmalıdır.

- Bölgesel ortalamadan kişisel özellik çıkarma, milliyet/din/etnik köken üzerinden bireysel yatkınlık atama, hassas psikolojik profilleme ve zayıflık istismarı yasaktır.
- Tercih, erişilebilirlik, gözlenen davranış, satın alma niyeti, tahmin ve nedensel müdahale etkisi ayrı ölçümlerdir.
- LLM bilimsel hesaplama otoritesi değildir; kullanıcıya açık chatbot yoktur. Tüm doğrulanmış hesaplamalar bağımsız motorlarla yapılır.
- Yeni kavramlar ayrı mikroservis veya fiziksel matris oluşturma zorunluluğu getirmez. Mevcut registry ve hesaplama altyapısıyla ortaklaştırma önceliklidir.
- Özgün metrikler araştırma adaylarıdır. Kanıt yoksa sayı üretilmez; bilinmeyen sıfır değildir. Hiçbir model yalnızca etkileyici görünmesi nedeniyle kullanılmaz.
- Tüm sektörlerde uygun alanlar etkinleştirilebilir; e-ticaret, checkout veya ürün kataloğu kullanmak platformun ön koşulu değildir.

## 2. Kaynak izlenebilirliği ve kapsam farkı

| Mevcut kaynak | Doğrudan desteklenen kapsam | Bu belgenin getirdiği ayrıntı |
|---|---|---|
| SRC-036–038 (02-odeme-zekasi.md) | Ödeme matrisi, kültürel/ekonomik etkiler, checkout aşamaları | Seçenek kümesi, koşullu tercih olasılığı, müdahale ve nihai gerçekleşme ayrımı |
| SRC-039 (02-odeme-zekasi.md) | Ödeme ve makroekonomik ilişkiler | Zamanla değişen ödeme tercihleri ve tahsilat senaryoları |
| SRC-048–067 (03-sadakat-ve-abonelik.md) | Sadakat, abonelik, ödül ve finansal etkileri | Kampanya etkileşimi, yenileme, tekrar satın alma, beklenti öğrenmesi |
| SRC-077–078 (04-uluslararasi-ticaret.md) | Bölgesel koşullar ve pazarlar arası öğrenme | Yerel ölçüm karşılaştırılabilirliği, kültürel genelleme kapıları |
| SRC-144 (07-makroekonomik-zeka.md) | Tüketici kaynak dağılımı, indirim duyarlılığı araştırması | Koşullu bütçe/tercih durumu ve teklif tepki eğrileri |
| SRC-257, 263–265 (12-enterprise-guvenlik-ve-davranis.md) | Bilişsel davranış, nöroekonomi, etik, adaptif model etkinleştirme | Davranışsal durum modeli, çoklu teklif ve artımlı etki |
| SRC-278–279 (13-ekosistem-yonetisimi.md) | Davranış ölçüm kategorileri ve disiplinler arası matris birleşimi | Ölçüm sözleşmeleri, ortak simülasyon arayüzü ve doğrulama |
| ASI-18 | Global/local context transfer | Yerel tercih, ölçüm eşdeğerliği ve aktarım belirsizliği |
| SCE-14/20/26 | Bilgi transferi, model uygunluğu, yetenek kompozisyonu | Kültürel ve davranışsal model aktarımının uygulama kuralları |

Bu belge mevcut ilkeleri iptal etmez. Orijinal kaynaklarda bulunan kültürel faktörleri ve ödeme tercihlerini yeni bir bağımsız ürün gibi yeniden tanımlamak yerine ortak bilimsel kullanım sözleşmesine dönüştürür.

## 3. Yetenek kataloğu

P0 = temel sözleşme ve tasarım gereksinimi; P1 = ilgili kullanım alanının doğrulanması; P2 = ileri bilimsel araştırma, veri ve fayda şartına bağlı. P0 bütün modellerin ilk sürümde geliştirilmesi değildir.

| ID | Yetenek | Öncelik | Teslim edilecek temel sözleşme |
|---|---|---|---|
| CBP-01 | Cultural & Local Context Intelligence | P0 | Yer, zaman, dil ve yerel koşul kapsamı; bireye atama yok |
| CBP-02 | Consumer Propensity | P0 | Tanımlı olay, popülasyon, koşul ve zaman ufku |
| CBP-03 | Dynamic Preference State | P1 | Tercih değişimi, belirsizlik ve dönemsel durum |
| CBP-04 | Payment Choice & Accessibility | P0 | Gösterilen, uygun, seçilen, denenen, başarıyla sonuçlanan yöntem |
| CBP-05 | Discount Response & Promotion Elasticity | P0/P1 | Teklif dozu ve tepki eğrileri; gerçek artımlı etki ayrı |
| CBP-06 | Incremental Conversion & Uplift | P0/P1 | Müdahale ve kontrol, artımlı değer, tanımlanabilirlik |
| CBP-07 | Multi-Offer & Basket Preference | P1 | İndirim, paket, kargo, hediye, sadakat ve fiyat etkileşimleri |
| CBP-08 | Cross-Cultural Measurement & Transfer | P1 | Ölçüm eşdeğerliği ve hedef pazar doğrulaması |
| CBP-09 | Virtual Consumer & Choice Simulation | P2 | Kalibre edilmiş alternatif seçimleri; satın almama dahil |
| CBP-10 | Behavioral Early Warning | P1 | Tercih değişimi, örneklem/karışım kontrolü, uyarı kalibrasyonu |
| CBP-11 | Sensory & Psychological Evidence Coupling | P1/P2 | Ölçüm türü, deney protokolü, duyusal ve davranışsal bağlantılar |
| CBP-12 | Adaptive Market Localization | P1 | Ürün, dil, ödeme, teslimat ve fiyat alternatifleri |
| CBP-13 | Behavioral Economics & Lifecycle Value | P1 | Gerçekleşen satış, iade, tahsilat ve uzun dönem ekonomik değer |
| CBP-14 | Behavioral Scientific Governance | P0 | Etik, veri hakkı, doğrulama, tenant izolasyonu, abstention |

## 4. Bağlam, kültür ve gözlem modeli

### 4.1. Bağlamsal değişkenler

Coğrafya (satış pazarı, teslimat bölgesi, ödeme ülkesi, ziyaret konumu ayrı alanlar), dil ve çeviri, takvim/yerel tatil/alışveriş dönemleri, iklim, ulaşılabilir satış ve ödeme altyapısı, yerel kanal yaygınlığı, lojistik ve teslimat başarısı, nominal ve reel fiyatlar, gelir/harcama göstergeleri, toplulaştırılmış tüketici finansal dağılımı, rakip seçenekleri, ürün kategorisi, kullanım amacı, marka deneyimi, görsel ve duyusal tercihler, cihaz ve erişilebilirlik, teklif geçmişi ve dönemsel ekonomik şoklar.

Kültürel takvim bir olay boyutudur, kişinin inancının belirleyicisi değildir. Bir bölgede dijital ödeme kullanımının düşük olması psikolojik tercih, ödeme aracının erişilemezliği, teknik kesinti, maliyet, güven veya işletmenin gösterim politikası ile ilişkili olabilir. Ayrıştırma yapılmadan kültür etkisi atanamaz. Kültür içi heterojenlik, turistler, çok dilli pazarlar ve bölgesel örneklem temsiliyeti değerlendirilmelidir. Ülke sıralamasından bireysel özellik çıkarılmamalıdır (ekolojik yanılgı).

### 4.2. Veri düzeyleri

| Düzey | Örnek | Kullanım sınırı |
|---|---|---|
| Makro/ülke | Resmî ödeme erişimi, enflasyon | Bağlamsal açıklayıcı veya doğrulanacak prior; firma dönüşümü değil |
| Pazar/kategori | Lisanslı pazar araştırması, yorum ve fiyat | Temsil ve kaynak kapsamı belirtilir |
| Tenant/cohort | Kendi checkout, sipariş, teslimat, deney verisi | İzinli amaç, yetkili erişim; diğer tenant'a aktarılmaz |
| Araştırma katılımcısı | Anket, conjoint, göz takibi, EEG | Ayrı izin, protokol, erişim; pazarlama veri havuzuna otomatik birleşmez |
| Senaryo/sentetik | Excel, CSV, manuel varsayım, sanal tüketici | Gerçek gözlem değildir; gerçek finans kayıtlarına yazılmaz |

Event time, observation time, ingestion time, valid time, source vintage, currency, unit, geography semantics, provider, coverage, rights, lineage ve model version korunmalıdır. Bir veri serisi revize olduğunda geçmişte bilinen veri yeniden yazılmaz. Gözlenen tercih ile beyan edilen tercih farklı kanıt sınıflarıdır. Yorumlarda seçilim, botlar, sahte yorum, moderasyon, dil ve platform yanlılığı araştırılır.

## 5. Metrik ve matris sözleşmeleri

### 5.1. Ölçüm aileleri

| Aile | Ölçümler / adaylar |
|---|---|
| Satın alma | Purchase propensity, conversion propensity, purchase timing, abandonment, tekrar satın alma, satın almama |
| Ödeme | COD, havale/EFT/FAST, kart, taksit, dijital cüzdan, alternatif ödeme yöntemi; availability, selection, switching, authorization, settlement, collection, failure |
| Fiyat/teklif | Price sensitivity, discount response, promotion responsiveness, free shipping, sabit/yüzdesel indirim, paket, hediye, kupon, sadakat ve finansman maliyeti |
| Tercih | Premium preference, brand/channel preference, feature preference, visual/sensory preference, teslimat süresi, social proof, seasonality |
| Yaşam döngüsü | Subscription propensity, renewal, churn, repeat, return, cross-sell, upsell, competitor switching, CLV |
| Dinamik durum | Preference drift, response stability, switching, offer dependence, cross-market transferability |
| Nedensel ve ekonomik | Incremental conversion, incremental fulfilled sales, incremental contribution, incremental cash flow, long-term incremental value |

İsimlerin bir kısmı yaygın yöntemleri ifade eder; özel birleşik metrikler henüz doğrulanmamış araştırma adaylarıdır. Her yeni metriğe kimlik, sürüm, ölçülen kavram, birim, pay/payda, olay ve pencere, popülasyon, uygunluk ve eksiklik kuralları, geçerlilik alanı, kaynak, belirsizlik, hesaplama bağımlılıkları, toplulaştırma ve erişim politikası atanmalıdır. Oranlar doğrudan toplanmaz; ortak pay/payda veya uygun ağırlık kullanılır.

### 5.2. Örnek matematiksel ayrımlar (standart aday sözleşmeler)

- Gözlenen seçim oranı: `N(method_selected AND eligible_and_shown) / N(eligible_and_shown)`. Ölçüm birimi tekil checkout oturumu veya açıkça belirtilmiş başka birim; tekrar denemeler ayrı sayılır. Paydanın sıfır olması `undefined`.
- Tahmin edilen tercih: `P(choice=m | X_t, A_t)`. `A_t` o anda erişilebilir alternatif kümesidir; satın almama/terk alternatifi korunur. Yöntem gösterilmediyse gözlenen seçimsizlik tercih reddi değildir.
- Dönüşüm: `N(defined_success_event within H) / N(eligible_exposures)`. Sipariş oluşturma, ödeme, teslimat, iade penceresi sonrası nihai satış ayrı tanımlar.
- Müdahale etkisi (CATE): `tau(x) = E[Y(1)-Y(0) | X=x]`. Bu potansiyel sonuç ifadesinin tahmini için uygun deney veya gerekçelendirilmiş tanımlanabilirlik varsayımları gerekir. Gözlemsel korelasyon yeterli değildir.
- Fiyat elastikiyeti (pozitif Q ve p, yerel türev): `epsilon = (dQ/dp)*(p/Q)`. Sonlu değişimde tanımlı arc elasticity kullanılabilir. Kampanya tepkisi, elastikiyet ve nedensellik birbirinin yerine geçmez.
- Beklenen artımlı katkı: `E[CM | do(a), context] - E[CM | do(a0), context]`; kupon maliyetini fiyat indirimi net satışta zaten düşülmüşse ikinci kez düşme. Uygulama/deney maliyeti kapsamına göre ayrı düşülür.
- Brier Score: `mean((p_i-y_i)^2)` (ikili olay). Kalibrasyon ayrıca güvenilirlik diyagramı, örneklem büyüklüğü ve zaman/cohort bazında incelenir; tek Brier sonucu kalibrasyonun tamamı değildir.

### 5.3. Ortak mantıksal analitik yapı

Cultural Context × Consumer Preference × Payment Choice × Discount Response × Product/Service × Channel × Region × Time × Economic Regime × Outcome. Seyrek veri hücreleri için hiyerarşik/parsiyel pooling adaydır; otomatik bilgi sızıntısı veya başka tenant'ın özel verileriyle pooling yasaktır. Bu model bir tensör, semantik görünüm, grafik veya başka uygun temsil olabilir; fiziksel veri yapısı seçilmemiştir.

## 6. Bilimsel model araştırmaları

| Yöntem | Uygun problem | Sınır / test |
|---|---|---|
| Random Utility / multinomial logit | Erişilebilir alternatif seçimi | IIA varsayımı, alternatif kümesi, outside option; kalibrasyon [R01–02] |
| Nested / mixed logit | İkame yapısı ve tercih heterojenliği | Tanımlanabilirlik, seçim seti, holdout performansı [R01–02] |
| Hierarchical Bayesian / multilevel | Bölge/kategori heterojenliği | Parsiyel pooling, prior duyarlılığı; yerel örneklem ve izin kontrolü |
| Conjoint / choice experiment | Ürün özellikleri, fiyat ve tercih | Beyan/deney ile gerçek satın alma arasındaki fark; saha doğrulaması |
| Response curves / price elasticity | Teklif dozu ve talep | Endojen fiyat, promosyon seçilimi, stok yokluğu; deneyle doğrulama |
| Uplift / causal estimation | Aksiyonun artımlı etkisi | Randomization/overlap/confounding, interference, holdout [R04–05] |
| Survival / competing risks | Satın alma, iade, churn zamanı | Sansürlenme, gözlem ufku ve yarışan olaylar |
| State-space / change point | Zamanla değişen tercih durumu | Veri değişimi ve örneklem karması ayrımı; yanlış alarm kontrolü |
| Psychometrics / measurement invariance | Kültürler arası kavram ölçümü | Çeviri, örneklem, configural/metric/scalar uygunluk; gerekli değilse karşılaştırmama [R03] |
| Agent-based / virtual market | Çok aktörlü seçim ve pazar tepkisi | Kalibrasyon, dış geçerlilik, mekanizma ve belirsizlik; gerçek tüketici yerine geçmez |

Her yöntem `candidate -> research -> validation -> approved -> monitored -> retired` yaşam döngüsüne tabidir. Basit referans modelle kıyaslama zorunludur. Model seçimi SCE-20 uygunluk ve ASI model bağlama politikaları ile yönetilir. Model çıktısı olasılıksa olay ve ufuk tanımlı, aralık ve kalibrasyon mevcut olmalıdır. Birden fazla model uyuşmazsa fark gizlenmez; güvenilir bilgi yoksa abstain.

## 7. İndirim, kampanya ve ödeme mekanizması

Teklif bileşenleri; liste fiyatı, gerçekleşen fiyat, kupon, eşik bazlı indirim, kademeli adet indirimi, paket, ücretsiz kargo, sadakat puanı, cashback, abonelik indirimi, promosyon fonlayıcısı, taksit maliyeti ve ödeme hizmet bedeli. Her bileşen uygunluk, gösterim, kullanım, finansal kayıt ve kampanya maliyetiyle ayrı eşlenir. Çakışma kuralları, birim/miktar, vergi, para birimi, iade ve settlement ayrımları korunur. Sadakat yükümlülüğü ve ödül kullanımı çift sayılmaz.

Bir teklif için yüksek satın alma olasılığı, teklifin yüksek artımlı etkisi anlamına gelmez. Sistem müşteri seçilim yanlılığı, zamansal öne çekilmiş satış, kanibalizasyon, indirim beklentisi, marj erozyonu ve müşteri yaşam döngüsü etkisini araştırmalıdır. A/B veya uygun kontrollü deneyde intent-to-treat birincil estimand olarak önceden belirtilebilir; per-protocol ayrı varsayımlıdır. Çoklu dozlar ve çoklu testler planlanır; SRM, güç/MDE, müdahale sızıntısı ve holdout kontrol edilir. Satış hacmini artırmak değil sürdürülebilir ekonomik değeri iyileştirmek hedeflenir.

COD, havale ve taksitte checkout davranışı, tahsilat olasılığı, teslim edilememe, gecikme, taşıma maliyeti, iadeler ve nakit zamanlaması ayrı ele alınır. İptal/başarısız teslimat ile teslimat sonrası iade aynı olay değildir. Ödeme seçeneği olmadığı için kullanamayanların seçimsizliği tercih tahmini olarak kodlanmamalıdır.

## 8. Simülasyon ve diğer ekosistemlerle bağlanma

Her simülasyon ilgili modelleri dinamik olarak seçer; tüm matrisler her işlemde çalışmaz. Davranışsal servis mantıksal olarak olasılık dağılımı, tepki eğrisi veya doğrulanmış koşullu model çıktısı verir. Finansal çekirdek gerçek para hesaplarını, lojistik çekirdeği maliyet ve teslimat koşullarını, bilimsel çekirdek ise bağımlılık ve belirsizlikleri yönetir. Ortak latent etkiler ve korelasyonlar korunmalı; bağımsız olmayan riskler bağımsız varsayılmamalı, aynı etkiler tekrar sayılmamalıdır.

| Ekosistem | CBP giriş/çıkışı |
|---|---|
| Ödeme/checkout | Seçim kümesi, tercih, başarısızlık, alternatif ödeme ikamesi |
| Finans/nakit/işletme sermayesi | Tahsilat süresi, nihai gelir, artımlı katkı, risk |
| Fiyat/indirim | Tepki eğrileri, artımlı talep, kâr hedefi altında tersine optimizasyon |
| Reklam/görsel/duyusal | Ölçülmüş tercih, algısal deney, gerçek artımlı dönüşüm |
| Ürün/Ar-Ge/Recovery | Özellik tercihleri, ürün deneyimi, iade ve bölgesel tasarım |
| Sanal pazar laboratuvarı | Alternatifler, rakip tepkisi, dış seçenek ve belirsizlik |
| Lojistik | Teslimat tercihi, kargo eşiği, hizmet seviyesi ve taşıma hasarı |
| Sadakat/abonelik | Yenileme, churn, ödül ve uzun vadeli davranış |
| Global/makro | Reel bütçe, erişim, yerel olay, dönem ve dış şoklar |
| Erken uyarı | Davranış değişim sinyali, kalibrasyon ve karar penceresi |
| Özel kurumsal entegrasyon | B2B teklif seçimi, sözleşme yenileme, hizmet kanalı tercihi |
| Custom Analytics | Yetkili özel metrik, şablon ve filtre; güvenli ifade sistemi |

Akış: veri ve bağlam -> seçim/tepki modeli uygunluğu -> ortak senaryo snapshot -> karşılaştırılabilir alternatifler -> finans/operasyon/Ar-Ge etkileri -> belirsizlik ve öz-eleştiri -> yetkili karar -> gerçek sonuç ve öğrenme. Yeni bir model sadece araştırma ortamında keşfedilir; doğrulanmadan production'a aktarılmaz. SCE-08 performative prediction gereği verilen kararın gelecekteki davranışı değiştirebileceği kaydedilir.

### 8.1. Önerilen mantıksal model sözleşmesi (şema taslağı)

```yaml
capability_id: CBP-04
model_id: payment-choice-candidate
status: research
model_version: 0.1
scope: tenant_private
input:
  as_of: required
  population: required
  horizon: required
  choice_set: required
  eligible_exposures: required
  context_dimensions: [market, channel, product_category, period]
  source_snapshot_ids: required
output:
  kind: conditional_probability_distribution
  alternatives_include_no_purchase: true
  evidence_class: required
  uncertainty: required
  calibration_report_ref: required_for_production
  applicability: required
  excluded_factors: required
  abstention_reason: nullable
policy:
  sensitive_trait_inference: prohibited
  cross_tenant_private_pooling: prohibited
  automatic_production_promotion: prohibited
```

Şema örnektir; dil, depolama ve servis seçimi yapılmamıştır. Model, matris ve metrik kayıtları mevcut registry'lere bağlanır. Özgün formül, katsayı ve modeller sunucu sınırında korunur. Standart metrik tanımları, kendi verisine ilişkin finansal izah, veri kapsamı, belirsizlik ve geçerli alternatifler kullanıcıya gösterilebilir.

## 9. Dış veri ve bilimsel kanıt politikası

| Kaynak | Potansiyel katkı | Sınır |
|---|---|---|
| World Bank Global Findex [R06–07] | Ülke düzeyinde finansal erişim ve ödeme davranışları | Anket yılı, temsil, tanım; firma COD dönüşümü değildir |
| Merkez bankaları, ulusal istatistik kurumları | Ödeme araçları, tüketim, makro koşullar | Resmî seri ve tarih doğrulaması; güncellik/ülke kapsamı |
| Akademik çalışmalar [R01–05] | Tercih, nedensellik ve ölçüm yöntemleri | Çalışma popülasyonu, deney, genellenebilirlik |
| Lisanslı araştırmalar/pazaryeri verisi | Kategori, ürün, pazar ve yorumlar | API, sözleşme, yeniden kullanım ve türetme hakları |
| İşletme deneyleri | Gerçek yerel tercih ve aksiyon etkileri | Deney tasarımı, izin, örneklem, üretim dışı güvenli değerlendirme |

Kamuya açık veri ancak kullanım hakkı, amaç, doğruluk, zaman ve erişim koşulları sağlandığında ortak dış bilgi katmanına alınabilir. Özel işletme verisi ve türetilen özel sinyaller tenant sınırlarında kalır. Kaynaklar farklı ülkelerde farklı tanımlarla ölçüyorsa karşılaştırma önce harmonizasyon ve eşdeğerlik denetimine tabi tutulur. Dış bilgi prior veya senaryo girdisi olabilir; gerçek işletme verisi yerine sessizce kullanılamaz.

## 10. Sayısal kabul örnekleri (sentetik, tahmin değildir)

### 10.1. Sentetik örnek — ödeme seçenekleri

Her alternatif 10.000 uygun checkout, aynı ölçüm ufku, tam olgunlaşmış nihai satış kohortu kabul eder. Başarılı kart siparişi katkısı 150 TL, COD 70 TL; başarısız sipariş 30 TL ek kayıp. Başarılı sipariş katkıları ilgili giderleri zaten içerir. KDV ve diğer kapsamlar bu basit test dışında; tahsilat gecikmesi henüz modellenmiyor.

| Gösterge | Yalnız kart | Kart + COD |
|---|---:|---:|
| Kart siparişi | 2000 | 1800 |
| COD siparişi | 0 | 600 |
| Başarılı kart (%95) | 1900 | 1710 |
| Başarılı COD (%65) | 0 | 390 |
| Başarısız sipariş | 100 | 300 |
| Sipariş dönüşümü | %20 | %24 |
| Nihai başarılı satış / checkout | %19 | %21 |
| Katkı payı | 282000 TL | 274800 TL |

Kart+COD katkısı `1710*150 + 390*70 - 300*30 = 274800`. Fark `-7200 TL`. Dönüşüm 4 yüzde puan artmasına rağmen kâr katkısı azalır. Diğer varsayımlar sabitken COD başarı oranı `r` için karma katkı `1710*150 + 600*r*70 - (90+600*(1-r))*30 = 235800 + 60000*r`; başabaş `r = (282000-235800)/60000 = 0.77`. Bu matematiksel eşik, COD başarısının %77'ye çıkabileceğinin kanıtı değildir. Farklı ödeme seçeneklerinin gerçek artımlı etkisi deneyle ölçülmelidir.

### 10.2. Sentetik örnek — indirim tepkisi

10.000 eşit uygun teklif gösterimi; liste fiyatı 500 TL, başarılı satış başına diğer değişken giderler 300 TL, ayrı sabit gider yok. Tüm satışlar nihai başarılı ve fiyatlar vergi hariç kabul edilir. Aşağıdaki dönüşüm oranları yalnızca senaryo girdisidir.

| İndirim | Fiyat | Nihai dönüşüm | Satış adedi | Toplam katkı |
|---|---:|---:|---:|---:|
| %0 | 500 | %3 | 300 | 60000 TL |
| %10 | 450 | %4 | 400 | 60000 TL |
| %20 | 400 | %5.5 | 550 | 55000 TL |

En yüksek dönüşüm en yüksek katkı değildir. %20 indirim için referans katkısına ulaşmak üzere 600 satış (nihai dönüşüm %6) gerekir. Bu örnekte kanibalizasyon, geleceğe satış kaydırma, ödeme/lojistik değişimi ve CLV yoktur; gerçek simülasyonda uygunsa dahil edilir.

### 10.3. Pazar aktarımı ve abstention

Pazar A'da bir deney %10 indirimin artımlı etkisini ölçmüş olabilir. Pazar B'de farklı fiyat, ödeme erişimi, teslimat ve dil varsa A'nın katsayısı B'ye doğrudan taşınamaz. Model B için yalnızca araştırma hipotezi veya açıkça etiketli prior sunar; yeterli yerel kanıt yoksa sayısal tahminden kaçınır. Veri edinmenin değeri SCE-10 ile değerlendirilir; ilgili saha deneyi önerilir.

## 11. Erken uyarı, yaşam döngüsü ve kullanıcı deneyimi

İndirim duyarlılığı, ödeme tercihi, satın alma zamanı, ürün karması, sadakat, teslimat beklentisi veya tekrar satın alma davranışı değişebilir. Uyarıdan önce ölçüm tanımı, kaynak değişikliği, seçeneğin sunulması, teknik kesinti, stok, kampanya karması, sezon ve örneklem büyüklüğü kontrol edilir. Ham sipariş payındaki değişiklik, tercih değişimi kanıtı değildir. Kalibre edilmiş olay olasılığı yoksa yalnızca izleme/araştırma sinyali verilir.

Kullanıcıya bir davranış grafiğinde gözlenen ve tahmini değerler, kapsam, payda, dönem, veri eksikliği, belirsizlik, alternatif açıklama, müdahale sonucu ve önerilen deney ayrı gösterilir. Tahmin, senaryo, doğrulanmış deney ve gerçek finansal kayıt renk/etiket/erişilebilir metin ile ayrılır. Kullanıcı şablonunda bölge/ürün/teklif/ödeme/kanal/ufuk tanımlayabilir; modeller bilimsel uygunluk sınırlarına uymak zorundadır. Özel model tahminleri salt dosya yükleme ile otomatik doğrulanmış olmaz.

## 12. Güvenlik, etik ve ekonomik yönetişim

- Tenant izolasyonu ham veri, cache, log, kuyruk, model çıktısı, deney, dışa aktarım ve türetilmiş metriklerde sürdürülür. Küçük kohort bastırma, sorgu birleştirme/çıkarım saldırıları ve tekrar sorgulama riskleri değerlendirilir; sabit evrensel minimum örneklem belirlenmez.
- Biyometrik ve nörofizyolojik ölçümler ayrı erişim ve amaçla, uygun hukuki dayanak ve izinle yönetilir. Tıklama, yorum veya görsel analizi EEG, göz takibi veya psikolojik teşhis olarak sunulmaz.
- Kişilerin savunmasızlığını, borçluluğunu, dini/etnik kimliğini veya hassas psikolojik durumunu tahmin ederek fiyat/ödeme/kampanya dayatma ve dark pattern yasaktır. Mevzuat ve adalet etkileri ilgili pazar bazında incelenir.
- Ürün/ödeme seçenekleri, fiyat ve kampanya kararları yetkili onay mekanizmasına bağlanır. Bilimsel tavsiye kendiliğinden operasyonel yazma yetkisi yaratmaz. Dış operasyon sistemleri kayıt otoritesidir.
- Metrik doğruluğu, hizmet maliyeti ve kaynak bütçesi birlikte yönetilir. Uygun olmayan model hesaplanmaz; pahalı araştırma yalnızca gerekçeli fayda/izin ile yapılır.

## 13. Kabul testi taslakları

Bütün testler tasarım/PoC gereksinimidir; üretim test sonucu değildir. Sayısal eşikler veri, ekonomik değer, risk ve bilimsel protokolle önceden belirlenir.

| ID | Test | Beklenen sonuç |
|---|---|---|
| CBP-T01 | COD yöntemi kullanıcılara hiç gösterilmez | Tercih sıfır sayılmaz; unavailable/unknown |
| CBP-T02 | Seçim, ödeme denemesi, tahsilat ve teslimat farklı | Her aşama ayrı sayılır, çift sayım yok |
| CBP-T03 | Dönüşüm artar, katkı azalır (10.1) | 282000 ve 274800; fark -7200; %77 başabaş |
| CBP-T04 | İndirim oranı arttıkça dönüşüm artar (10.2) | En yüksek dönüşüm otomatik optimum değil |
| CBP-T05 | Kupon/puan/indirim aynı siparişte | Gerçek fiyat ve maliyet mutabakatı; mükerrer düşüm yok |
| CBP-T06 | Yüksek satın alma propensity, sıfır uplift | Müdahale faydası sıfır olabilir; tahmin ile nedensellik ayrılır |
| CBP-T07 | Pazar A modeli pazar B'ye uygulanır | Yerel doğrulama veya abstention; sessiz katsayı transferi yok |
| CBP-T08 | Çeviri veya psikometrik ölçüm eşdeğerliği başarısız | Karşılaştırma kısıtlanır, gerekçe açıklanır |
| CBP-T09 | Ödeme seçeneği teknik kesinti yaşar | Gerçek tercih değişimi olarak alarm verilmez |
| CBP-T10 | Zaman bölmesi ve kaynak revizyonu | Gelecek bilgisi sızıntısı yok; as-of tekrar üretilebilir |
| CBP-T11 | Veri yetersiz/küçük kohort | Güvenli bastırma, belirsizlik veya sonuç üretmeme |
| CBP-T12 | Satın alma seçenek kümesi değişir | Olasılıklar uygun alternatifler ve satın almama ile tutarlı |
| CBP-T13 | Kullanıcı Excel/CSV varsayımı yükler | Sandbox izolasyonu; gerçek finansal kayda yazılmaz |
| CBP-T14 | Bir model başka tenant'ın çıktısını talep eder | Erişim reddedilir; türetilmiş veri sızıntısı yok |
| CBP-T15 | Duyusal veri sadece görsel tahmindir | Nörofizyolojik ölçüm olarak etiketlenmez |
| CBP-T16 | Model önerisi sonrası davranış değişir | Müdahale geçmişi ve karşıolgusal belirsizlik korunur |
| CBP-T17 | Tahmin modeli kalibrasyonunu kaybeder | Üretim uygunluğu tekrar incelenir; gerekirse devre dışı |
| CBP-T18 | Aynı şok iki matris üzerinden yayılır | Ortak bağımlılık korunur; ekonomik etki çift sayılmaz |
| CBP-T19 | Hassas kişisel özellikten hedefleme istenir | Engellenir; güvenli toplulaştırılmış araştırma alternatifleri |
| CBP-T20 | B2B hizmet firmasında ürün/checkout yok | Uygun teklif/yenileme modeli çalışabilir; ilgisiz model kapalı |

## 14. Bilimsel referanslar ve doğrulama sınırı

A: akademik yöntem/yayın. B: resmî teknik dokümantasyon veya veri kaynağı. C: proje uyarlama hipotezi. D: kendi sisteminde deneysel doğrulama. A/B kaynağı bulunması C'nin doğrulandığı anlamına gelmez. D statüsünde sonuç mevcut değildir. Aşağıdaki kaynakların kamuya açık bibliyografik bilgileri, açıklamaları veya dokümantasyon girişleri 26 Kasım 2026 araştırmasında kontrol edilmiştir; tüm tam metinler, bağımlılıklar, lisanslar ve deney replikasyonları tamamlanmamıştır.

| ID | Sınıf | Kaynak | Doğrulanan kapsam / sınır |
|---|---|---|---|
| R01 | A | Kenneth Train, [Discrete Choice Methods with Simulation](https://eml.berkeley.edu/books/choice2.html) | Seçim modelleri, mixed logit ve simülasyon yöntemleri; ticari kullanım doğrulaması değil |
| R02 | A | Train, [Mixed Logit, Cambridge University Press](https://www.cambridge.org/core/books/abs/discrete-choice-methods-with-simulation/mixed-logit/1B495EAA111F1D6E142144F374BB063D) | Esnek rastgele fayda tabanlı tercih modeli; yerel veri gerektirir |
| R03 | A | Putnick & Bornstein (2016), [Measurement Invariance Conventions and Reporting](https://pubmed.ncbi.nlm.nih.gov/27942093/) | Gruplar arası ölçüm eşdeğerliğinin değerlendirilmesi; tüm kültürel kavramlara otomatik genelleme yok |
| R04 | A | [Do Targeted Discount Offers Serve as Advertising? Evidence from 70 Field Experiments](https://doi.org/10.1287/mnsc.2016.2450) | Online bilet platformundaki randomize promosyon deneyleri; evrensel indirim oranı kanıtı değil |
| R05 | B | [CausalML methodology](https://causalml.readthedocs.io/en/latest/methodology.html) | Heterojen müdahale etkisi/CATE ve uplift yöntemleri; tanımlanabilirliği garanti etmez |
| R06 | B | [World Bank Global Findex 2025 report](https://www.worldbank.org/en/publication/globalfindex/report) | 2024'te 141 ekonomide yaklaşık 148000 yetişkin anketi; finansal erişim ve ödeme verisi |
| R07 | B | [World Bank Global Findex data downloads](https://www.worldbank.org/en/publication/globalfindex/download-data) | Ülke düzeyinde Excel/CSV ve diğer veri formatları; ticari kullanım koşulları ayrıca kontrol edilir |
| R08 | B | [scikit-learn probability calibration](https://scikit-learn.org/stable/modules/calibration) | Olasılık kalibrasyonu, reliability diagram, Brier/log loss; aday araç, onaylı teknoloji değil |
| R09 | B | [CausalML validation](https://causalml.readthedocs.io/en/stable/validation.html) | Uplift sıralamasının ve müdahale etkisi tahmininin doğrulama araçları; bağımsız deney şartları önemlidir |

İleri araştırma listesi (bu çalışmada ayrı kaynak doğrulaması yapılmadı): hiyerarşik Bayesian seçim modelleri, conjoint deney tasarımı, kültürler arası çeviri/ölçüm protokolleri, tercih kayması ve state-space, survival/competing risks, çoklu müdahaleli nedensel tahmin, ajan tabanlı kalibrasyon, pazarlar arası nedensel transportability, davranışsal deney etiği. Bunlar kesin teknoloji seçimleri değildir. Yöntem, formül ve kod lisansları ayrı doğrulanır.

## 15. Bilgi tabanı ve geliştirme kapıları

İlgili belgeler: [Custom Analytics](CUSTOM-ANALYTICS-AND-SIMULATION.md), [Enterprise Integration](ENTERPRISE-ECOSYSTEM-INTEGRATION.md), [Gap Analysis](PRODUCT-CAPABILITY-GAP-ANALYSIS.md), [Holistic Audit](HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md), [Adaptive Scientific Ecosystem](ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md), [Anticipatory Intelligence](ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION.md), [Scientific Capability Evolution](SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md), [Competitive Intelligence](COMPETITIVE-INTELLIGENCE.md).

Keşif sırası: (1) veri sözleşmeleri, tanımlar, haklar, pay/payda ve finansal mutabakat; (2) tek bir tenant ve tek pazar için basit seçim/tepki referansı; (3) gerçek kontrollü deney ile artımlı etki; (4) zaman ve bölge holdout, kalibrasyon, kültürel ölçüm eşdeğerliği; (5) cross-matrix bağlantı, senaryo ve erken uyarı PoC; (6) uygun maliyet ve güvenlik kanıtı sonrası aşamalı production. İleri modeller basit referansa karşı ölçülebilir katkı göstermelidir. E-ticaret dışı bir teklif veya hizmet seçimi senaryosu ortak çekirdeğin genelliğini test eder.

Bu belge proje kökünde tutulur ve `INDEX.md` üzerinden keşif girdisi olarak erişilir:

```markdown
- [CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE.md](CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE.md) — Kültürel ve bölgesel bağlam, dinamik tercih ve yatkınlık, ödeme/indirim tepkisi, artımlı dönüşüm ve bütünleşik simülasyon sözleşmeleri.
```

Orijinal 293 kaynak bölümü ve mevcut onaylı kararlar bu belgeyle değiştirilmez. Kullanıcının kapsam talebi saklıdır; önerilen yöntemler ve model seçimleri ayrı keşif/ADR onaylarına tabidir. Bu belge yeni capability kimliklerini sunar, henüz production yeteneği veya performans garantisi sunmaz.
