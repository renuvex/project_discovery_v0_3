# Custom Analytics, Templates & Commercial Simulation

> **Belge kartı** · Durum: keşif adayı (D-017) ([sözlük](../INDEX.md#belge-durumu)) · Okuma katmanı: P 1, Y 12, U 2 aday · Ortak yetenekler: [OY-09](../CAPABILITY-MAP.md#oy-09) [OY-13](../CAPABILITY-MAP.md#oy-13) [OY-14](../CAPABILITY-MAP.md#oy-14) [OY-15](../CAPABILITY-MAP.md#oy-15) [OY-16](../CAPABILITY-MAP.md#oy-16) [OY-20](../CAPABILITY-MAP.md#oy-20) [OY-21](../CAPABILITY-MAP.md#oy-21) [OY-22](../CAPABILITY-MAP.md#oy-22) [OY-24](../CAPABILITY-MAP.md#oy-24) [OY-42](../CAPABILITY-MAP.md#oy-42)
> Özel metrik, analiz, şablon, senaryo ve optimizasyon adayları (CA).

**Belge ID:** CAP-CUSTOM-001  
**Sürüm:** 0.9 — 3 Aralık 2026  
**İlk taslak:** 26 Kasım 2026; hedefli ekler §6.1–6.7. CA-01–CA-15 kimlikleri korundu.  
**Durum:** Kullanıcının keşif kapsamına alınmasını istediği ürün yeteneğinin taslağı ([D-017](../DECISION-REGISTER.md)). D-017 teknik yöntemleri, UX ayrıntılarını, fazları veya test önerilerini onaylı ADR ya da tamamlanmış uygulama yapmaz. Proje adı belirlenmedi.

[Merkez indeks](../INDEX.md) · [Ürün tabanı](../PRODUCT-BASELINE.md) · [Mimari hipotezler](../ARCHITECTURE-HYPOTHESES.md) · [Karar kaydı](../DECISION-REGISTER.md) · [Kaynak indeksi](../SOURCE-INDEX.md)

## 1. Amaç ve kaynak izlenebilirliği

Kullanıcı; kod yazmadan, izinli metrikleri, indikatörleri, boyutları, koşulları, hesaplamaları ve parametreleri seçerek kendi ticari analizini oluşturabilmeli; bunu kişisel veya yetkili ekip şablonu olarak saklayabilmeli; uygun şablondan doğrudan tarama, uyarı, geçmiş analiz veya Strategy Lab simülasyonu başlatabilmelidir. Bu dört işlem farklı anlamlara sahiptir: gözlem, tarama, izleme ve alternatif dünya hesaplaması birbirine karıştırılmaz.

Bu genişletme yeni, bağımsız bir analitik çekirdek gerektirmez. Mevcut kaynak gereksinimlerini birleştirir:

| Kaynak bölümleri | İlişki |
|---|---|
| SRC-019–020, 024 | Özel filtre/rapor, dashboard, bildirim |
| SRC-094–096, 102, 106–111, 115 | Metrikler, matrisler, nedensellik, belirsizlik, dijital ikiz, karar, hesaplama |
| SRC-151, 157–161 | Uygunluk, tetikleme, hesaplama bütçesi ve abonelik ayrımı |
| SRC-168–173, 187–202 | Açıklanabilirlik ve fikrî mülkiyet sınırları |
| SRC-207–208, 214–218, 220 | Dashboard, ortak filtre bağlamı, özel hesaplama ve performans |
| SRC-225, 228–233, 239–241 | Grafik şablonu, indikatör, screener, Strategy Lab, uyarılar ve çalışma alanı |
| SRC-253–254, 269–275, 280–282, 288–292 | İş birliği, semantik bütünlük, zaman, güvenlik, yeniden üretilebilirlik, karar ve operasyon |

## 2. Yetenek sözleşmeleri (atomik gereksinim çalışmasına girdi)

| Kimlik | Yetenek | Beklenen davranış |
|---|---|---|
| CA-01 | Metric Explorer | Aranabilir, izinli ve uygun metrik/indikatör kataloğu; birim, anlam, kapsam, tazelik, veri kalitesi ve kullanım kısıtları |
| CA-02 | Filter & Condition Builder | AND/OR/NOT, iç içe gruplar, aralık, eşik, tarih, eksik değer, önceki döneme göre değişim; varlık ve metrik filtreleri ayrılır |
| CA-03 | Custom Metric Builder | İzinli metriklerden güvenli ifadeler; oranlar, aritmetik, koşullu hesaplar; semantik ve boyut doğrulaması |
| CA-04 | Analysis Builder | Gruplama, pivot, sıralama, karşılaştırma, grafik, drill-down; ortak filtre ile yerel filtre ayrımı |
| CA-05 | Template Library | Kişisel, organizasyon, ekip ve sistem şablonları; kaydet, çoğalt, düzenle, paylaş, sürümle, arşivle |
| CA-06 | Parameterized Templates | Varsayılan değer, tür, birim, aralık, zorunluluk, izinli boyutlar; çalışma anında parametre değiştirme |
| CA-07 | Template-to-Screener | Aynı filtre ve metrik sözleşmesiyle varlık tarama; uygunluk ve ekonomik önem kontrolü |
| CA-08 | Template-to-Strategy Lab | Seçili kohort ve referans dönemini kullanarak alternatif senaryo oluşturma; parametre ve hedef metrik seçimi |
| CA-09 | Scenario Comparison | Baseline, A/B/C, iyimser/kötümser, duyarlılık, model uygunsa olasılıksal sonuç; gerçek ile tahmin ayrı |
| CA-10 | Optimization | İzinli hedef metrikleri ve kısıtları kullanarak alternatifleri değerlendirme; optimum iddiası yöntem ve kapsamla sınırlı. [Kampanya etkileşimi, klasik referans ve kuantum araştırma adayı](#ca-10-kampanya-etkilesimi) |
| CA-11 | Saved Runs & Reproducibility | Veri snapshot/versiyonu, zaman, şablon/model/metrik sürümü, parametre, seed gerekiyorsa, çıktı ve kanıt kaydı |
| CA-12 | Alert & Recurring Evaluation | Şablonu elle, zamanla veya uygun olayla çalıştırma; eşik, cooldown, tekilleştirme, alıcı erişimi ve kota |
| CA-13 | Collaboration & Decision | Yetkili paylaşım, yorum, senaryo onayı, deney bağlantısı, gerçekleşen sonuçlarla karşılaştırma |
| CA-14 | Safe Export | İzinli filtrelenmiş veri ve sonuç çıktısı; CSV/Excel/PDF gibi formatlar ihtiyaçla belirlenir; özel IP veya yetkisiz veri sızmaz |
| CA-15 | Lifecycle & Portability | Bağımlılık değişiminde uyumluluk kontrolü, eski sürüm, geçersiz şablon bildirimi, erişim iptali, güvenli içe/dışa aktarma |

## 3. Şablon ve parametre modeli

Şablon yalnızca görsel dashboard düzeni değildir. Önerilen ortak metadata sözleşmesi: `template_id`, sürüm, tür, sahiplik ve paylaşım kapsamı, izinli varlık türü, metrik/indikatör referansları ve sürümleri, filtre ağacı, boyut/granularity, karşılaştırma, görsel düzen, parametrik alanlar, çalışma modu, hedef/kısıtlar, ilgili model yetenek referansları, bildirim politikası, yaşam döngüsü. Fiziksel şema ve seri format keşifte seçilir.

- Görünüm şablonu: düzen + filtre + metrik; gözlemlenen verileri gösterir.
- Tarama şablonu: uygun varlık kümesi ve koşulları değerlendirir.
- Simülasyon şablonu: baseline seçimi, müdahale değişkenleri, hedefler, kısıtlar ve model uygunluğu içerir.
- Bildirim şablonu: izlenecek koşulları, çalışma politikasını ve alıcıları tanımlar.
- Birleşik çalışma alanı bu referansları ilişkilendirebilir; aynı metrik tanımı çoğaltılmaz. Kullanıcı şablonunun kopyası özel bilimsel formülleri veya bağlı veriyi taşımaz. Başka organizasyona şablon aktarımı yalnızca yetkili, veri içermeyen, yeniden doğrulanan tanımlarla mümkün olabilir.

## 4. Semantik ve güvenli hesaplama

Özel hesaplama için izinli, tür denetimli bir ifade ağacı/DSL veya eşdeğer güvenli yöntem araştırılır. Serbest SQL, JavaScript, Python, shell veya ağ erişimi verilmez. Kullanıcıya açık standart ve onaylanmış çıktı metrikleri referans olarak kullanılabilir; özel formülün kendisi, ağırlık, eşik veya model artifact'i dışarı verilmez. Kullanıcı formülüyle platformun onaylı metriği ayrı namespace ve provenance taşır; kullanıcı tanımı global bilimsel gerçekliği değiştiremez.

- Oranların toplamı/ortalaması, payda, birim, para birimi, zaman, popülasyon, grain ve toplama kuralları doğrulanır.
- Eksik değer sıfır değildir; sıfıra bölme, uyumsuz boyut, döngüsel hesaplama, sınır aşımı reddedilir veya açıkça kullanılamaz olarak işaretlenir.
- Varlık filtreleri hesaplamadan önce, toplulaştırılmış metrik koşulları uygun toplama aşamasından sonra uygulanır; birbiriyle değiştirilemez.
- Yetkiler şablon yaratma, düzenleme, çalışma, paylaşma, dışa aktarma ve planlama sırasında ayrı kontrol edilir. Türetilmiş metrik ile gizli maliyet çıkarımı, çapraz tenant sızıntısı ve küçük kohort riski değerlendirilir.

## 5. Simülasyon yaşam döngüsü

1. Kullanıcı analiz veya screener sonucundan bir senaryo oluşturur; kohort ve referans dönemi açıkça sabitlenir veya yeniden seçim politikası kaydedilir.
2. Sunucu izin, entitlement, veri yeterliliği, bilimsel uygunluk ve hesaplama bütçesini bağımsız doğrular. Model yoksa basit what-if hesabı ancak açık kullanıcı varsayımıyla yapılır; tahmin olarak etiketlenmez.
3. Kullanıcı fiyat, indirim, maliyet, reklam, ödeme dağılımı, kargo, stok, iade, kur, vergi, talep, dönüşüm, sadakat, abonelik ve diğer uygun değişkenlerden bir veya birkaçını seçer. Geçerli müdahaleler ile sadece ölçülen metrikler ayrılır.
4. Hedefler (ör. katkı payı, nakit akışı, ROAS, müşteri değeri, özel metrik) ve kısıtlar (stok, bütçe, azami risk, asgari marj vb.) belirlenir. Gözlemsel ilişki otomatik nedensellik sayılmaz.
5. Sürümü sabitlenen veri ve model ile ayrı senaryo alanında çalıştırılır. Etkilenen bağımlılıklar yeniden hesaplanır; gerçek finansal kayıt, canlı fiyat veya reklam bütçesi değişmez.
6. Baseline ve alternatifler aynı kapsam, birim, dönem ve kurallarla karşılaştırılır. Gerçek/gözlem, manuel varsayım, model tahmini, nedensel tahmin, güven/belirsizlik aralığı ayrı gösterilir. Model belirsizliği veya veri boşluğu varsa sonuç daraltılır veya üretilmez.
7. Çalışma kaydedilir, yetkili ekip paylaşımı ve karar onayı yapılabilir. Sonraki gerçek veriler ile beklenen sonuç karşılaştırılır; model otomatik olarak üretime güncellenmez.

Bilimsel yöntem adayları: deterministik what-if, duyarlılık, geçmişte o tarihte bilinen verilerle backtest, doğrulanmış nedensel karşıolgusal, Monte Carlo ve kısıtlı çok amaçlı optimizasyon. Yöntem ve hesaplama motoru probleme göre seçilir; tek bir şablon tüm yöntemleri zorunlu kılmaz.

## 6. Uçtan uca kabul senaryosu (temsili)

Kullanıcı "Yüksek talep, düşük kârlılık" adlı şablonunu oluşturur. Son 30 gün; seçili ülke ve kanallar; sipariş hacmi >= 100; satış artışı > %10; reklam sonrası katkı payı marjı < %15; yeterli maliyet verisi koşulu. Eşikler kullanıcı tarafından değiştirilebilir. Özel metrik olarak yalnızca yetkili bileşenlerden "reklam sonrası katkı / net satış geliri" oranı seçilir. Tarama sonuçlarındaki ürünler Strategy Lab'e taşınır.

A: birim fiyat +%5; B: reklam gideri -%10; C: fiyat +%5 ve reklam gideri -%10. Kullanıcı talep tepkisini kendisi varsayabilir veya ancak uygun ve doğrulanmış modelden alabilir. Ürün maliyeti, ödeme ücreti, iade ve stok kısıtı etkileşimleri hesaba katılır. Gerçek kayıtlar değişmez. Uygun sonuçlar senaryo kartı/karşılaştırma tablosunda gösterilir. Kullanıcı şablonu ekip ile paylaşabilir ve koşul yeniden sağlandığında bildirim almayı tanımlayabilir. Eşikler bilimsel veya ürün varsayılanı olarak onaylanmış değildir.

### 6.1. Buynomics referansı: fiyat değişimi, ciro/kâr hedefi ve ürünler arası etki

**Durum — 3 Aralık 2026:** Kullanıcının paylaştığı iki ekran görüntüsü ve aşağıdaki resmî sayfalar, mevcut CA-06/08/09/10/11/13 yeteneklerinin somut araştırma referansıdır. Görsellerde ürün/rakip satırları, değiştirilebilir fiyat, satış/ciro/kâr sütunları, toplamlar ve ciro/kâr hedefi seçenekleri görülüyor. Bu bir pazarlama/arayüz gösterimidir; ücretli üründe uçtan uca kullanım, hesaplama hızı veya model doğruluğu testi yapılmadı. Ekran tasarımı kopyalanmaz; kesin yerleşim, kontroller, grafik ve model seçimi açıktır. Bu ek ilk pilot teslimatı veya yeni bağımsız CA yeteneği değildir.

**Resmî kaynaklar — 3 Aralık 2026’da erişildi:**

| Kaynak | Belgelenen mekanizma ve kanıt sınırı |
|---|---|
| [Buynomics ana sayfa](https://www.buynomics.com/) | Fiyat, promosyon, ürün ve portföy kararlarında çapraz etkiler, kanibalizasyon ve rekabeti dikkate alan simülasyon yaklaşımı. Kullanıcının görselindeki sekmelerle ilişkilidir; tanıtım görseli gerçek mağaza sonucu veya etkileşim testi değildir. |
| [Pricing](https://www.buynomics.com/use-case-pricing) | Seçilen fiyat aralığı/KPI için öneri; tek veya çok fiyat değişiminin SKU, portföy ve kategoriye etkisi; rakip fiyat/promosyonu ve tüketicinin alternatif ürüne geçmesi/satın almaktan vazgeçmesi. Sağlayıcı açıklamasıdır; kendi modellerimizde bu yeteneklerin doğrulandığı anlamına gelmez. |
| [Prescriptive AI for RGM](https://www.buynomics.com/prescriptive-ai-rgm) | Hedef/kısıtları belirleme → senaryoları çalıştırma → seçenekleri ödünleşimleriyle inceleme; fiyat, portföy ve promosyon alternatiflerini KPI’lara göre değerlendirme. Sağlayıcının senaryo sayısı, hız veya doğruluk iddiaları bizim kabul hedefimiz değildir. |

**Projemizde ilişkilendirilecek çalışma mekanizması — taslak:**

1. **Referans ve kapsam — CA-06/08/11.** Kullanıcı ürün/varyant veya portföyü, işletme/kanal, dönem, para birimi, fiyatın vergi anlamı ve veri/maliyet sürümünü belirler. Kaynak fiyatı ile senaryoda denenen fiyat ayrı saklanır. Rakip ürünü varsa kendi ürünümüzden ayrılır; eşleme, kaynak, gözlem tarihi ve veri kullanım hakkı belirtilir. Rakip fiyatı satış kanalı API’sinden otomatik gelmiş varsayılmaz.
2. **Fiyat müdahalesi — CA-06/08.** Kullanıcı tek veya birden fazla fiyatı izinli aralıkta değiştirir. Örneğin A ürününün 499 TL’den 529 TL’ye taşınması temsili bir senaryo girdisidir; satış veya kâr sonucu belirtilmiş değildir. Satış/talep tepkisi ya açık kullanıcı varsayımıdır ya da uygunluğu doğrulanmış model çıktısıdır. Fiyat değişince satış adedini kanıtsız biçimde sabit tutup bunu model tahmini diye gösterme yoktur.
3. **Bağlı sonuçlar — CA-09.** Aynı kapsamda adet, tanımı belirlenmiş gelir/ciro ve kâr/katkı metrikleri referansla karşılaştırılır. Birim kâr artışı toplam portföy kârının artacağını kanıtlamaz. İlgili maliyet, indirim/iade ve diğer uygun bağımlılıklar hesaba katılır; eksik bileşenler görünür olur. Buynomics görselindeki Profit sütunu bizim herhangi bir net kâr tanımımızla kendiliğinden eşdeğer sayılmaz.
4. **Ürünler arası etki — CA-09/10 ve GAP-007.** Uygun veri/model varsa A’daki değişimin B’ye kayış, portföy içi kanibalizasyon, rakibe geçiş veya satın almaktan vazgeçme etkisi incelenir. Hem ürün hem portföy toplamı aynı model/kapsamla değerlendirilir; aynı satış iki yerde yeniden yaratılmaz. Çapraz etki verisi/modeli yoksa bağımsız ürün hesabı açık sınırlamasıyla sunulur; kanibalizasyon sıfır varsayılıp doğrulanmış sonuç üretilmez.
5. **Hedefe göre arama — CA-10.** Ciroyu ençoklama ile kârı/katkıyı ençoklama ayrı hedeflerdir; ürün/kanal/dönem ve maliyet kapsamı açıkça tanımlanır. Kullanıcı fiyat aralığı, adım, asgari marj, stok, bütçe veya değiştirilemeyecek ürün gibi geçerli kısıtları seçebilir. Uygun alternatif bulunamaması geçerli sonuçtur. Öneri, yalnız incelenen aralık, yöntem ve varsayımlar içindeki adaydır; küresel optimum veya gelecekte gerçekleşecek kâr garantisi verilmez.
6. **Kontrollü çalışma ve karar — CA-11/13.** Hangi değişimin hangi hesaplamayı tetiklediği, önizleme ile başlatılmış işin farkı ve kaynak bütçesi açıklanır. Gecikmiş önceki sonuç yeni fiyat/hedef seçiminin üzerine yazılmaz; referans, değişiklik ve son geçerli sonuç sürümleri ayrılır. Çalışma kaydedilip karşılaştırılabilir; gerçek katalog fiyatı, sipariş, finansal kayıt veya reklam değişmez. Dış sisteme yazma D-003 ve ayrıca onaylanacak akışa tabidir.

**Kabul örnekleri — geliştirme aşamasında, henüz çalıştırılmadı:**

| Örnek | Beklenen kontrol |
|---|---|
| Aynı veri, farklı hedef | Ciro ve kâr hedeflerinin en iyi alternatiflerinin farklı olduğu bilinen sentetik örnekte doğru seçenekler ayrılır; aynı çözümün her iki hedefte de seçilmesi zorlanmaz. |
| A fiyatı ve B’ye kayış | Tanımlı sentetik modelde A/B adetleri ile portföy toplamı beklenen sonuçla karşılaştırılır. Portföy içi kayış yeni toplam talep diye sayılmaz; kapsam dışına çıkış ve bilinmeyen etki ayrı gösterilir. |
| Model veya maliyet eksik | Sonuç ya açık varsayımlı hesap olarak etiketlenir ya da ilgili hedef için üretilemez durumu gösterilir; eksik maliyetle doğrulanmış net kâr/optimum iddiası yoktur. |
| Kısıt ve yeniden hesaplama | İzinli fiyat aralığı/stok/marj sınırını ihlal eden aday önerilmez. Fiyat/hedef değiştirildikten sonra gelen eski sonuç etkin senaryoyu geçersiz biçimde güncellemez. |
| Yeniden üretim ve gerçek veri ayrımı | Aynı kayıtlı veri/model/parametre sürümünde uygun tekrar sonucu alınır; gerçek mağaza fiyatı ve finansal kayıtlar değişmemiştir. |

**Açık kalanlar:** Fiyat aralığı/adımı, kanal ve vergi anlamı, hangi kâr metriğinin hedefleneceği, gider dağıtımı, talep/çapraz etki modelinin veri ve geçerlilik koşulları, rakip veri kaynağı/lisansı, hesaplama tetikleyicisi/gecikmesi/bütçesi ve sonuç sunumunun kesin tasarımı uygulama öncesi ilgili kapsamda netleştirilir. Virtual Shoppers veya başka bir model/algoritma seçilmedi. İlk finansal pilot için verinin doğrulanması ile ileri senaryo/optimizasyon açılışı ayrı tutulur.

**İzlenebilirlik:** [Buynomics REF-003](COMPETITIVE-INTELLIGENCE.md#ref-003), [GAP-007 portföy çalışması](PRODUCT-CAPABILITY-GAP-ANALYSIS.md#gap-007--product-launch--portfolio-intelligence), [isteğe bağlı hedef araştırması](MULTI-SOURCE-FINANCIAL-READINESS.md#12-kârlılık-hedefini-kaydetmek-ve-araştırmayı-isteğe-bağlı-başlatmak--inceleme-taslağı), [Simulation Universe](SIMULATION-UNIVERSE-EXPERIENCE.md). Özellik uygulamaya alındığında CA-06/08–11/13, hedef/metrik, veri/model uygunluğu, yetki, arka plan işi, bağlı grafik/tablo ve kabul kanıtı [Foundation özellik etki kaydında](../platform/foundation/CHANGE-CONTROL.md#135-özellik-etki-kaydı) ilişkilendirilir. Bu kaynak eklemesi test, bilimsel başarı veya rakipten üstünlük kaydı değildir.

### 6.2. Buynomics referansı: kampanya, ürün portföyü ve çok hedefli senaryolar

**Durum — 3 Aralık 2026:** Kullanıcının paylaştığı beş yeni tanıtım görseli mevcut yeteneklerle aşağıda eşleştirildi. Bu ek araştırma ayrıntısıdır; yeni bağımsız CA/GAP/SU yeteneği, ilk pilot teslimatı veya uygulanmış ekran değildir. Resmî sayfalar sağlayıcının sunduğunu açıkladığı mekanizmaya kanıttır; kapalı ürünün hesap doğruluğu, hızı veya kullanılabilirliğinin bağımsız testi değildir. Kesin tasarım, model/algoritma ve kütüphane seçimi açıktır.

**Resmî kaynaklar — 3 Aralık 2026’da kontrol edildi:**

| Kaynak | Doğrulanan açıklama ve sınır |
|---|---|
| [Trade Promotion Optimization](https://www.buynomics.com/trade-promotion-optimization) | Kampanya finansmanı, çoklu alım/bundle, süre/sıklık ve takvim önerileri; doğrudan ürün, satın almanın öne çekilmesi, portföy ve pazar etkilerini ayrı inceleme. ROI açıklaması bizim metrik formülümüzü belirlemez. |
| [Prescriptive AI](https://www.buynomics.com/prescriptive-ai-rgm) | KPI, kısıt ve koruma sınırlarından senaryo karşılaştırmasına geçiş; hedef ürün, bütçe ve kampanya pencereleriyle alternatif takvimleri değerlendirme. Görseldeki sınıf eşikleri veya belirli bir Pareto algoritması doğrulanmış değildir. |
| [Price Pack Architecture](https://www.buynomics.com/use-case-price-pack-architecture) | Fiyat/paket değişimi, yeni ürün, portföyden çıkarma ve kanibalizasyon senaryolarının adet, ciro ve kâra etkisi. Sektöre özel her ürün niteliğinin desteklendiği çıkarılmaz. |
| [Product Mix](https://www.buynomics.com/use-case-mix) | Perakendeciye göre ürün karması ve dağıtım; üretici, perakendeci ve tüketici bakışlarını birlikte değerlendirme. |
| [Trade Terms](https://www.buynomics.com/use-case-trade-terms) | Maliyet, fiyat, promosyon ve dağıtım değişimlerinin işletme ile ticari ortağa etkisini farklı bölge/segment/perakendeci kapsamında inceleme. Bu açıklama veri erişim hakkı sağlamaz. |

**Mevcut kapsamla eşleme ve tamamlanacak ayrıntı:**

| Görsel / iş | Mevcut kayıtlar | Bu ekle açıklığa kavuşan çalışma |
|---|---|---|
| 1 · Kampanya alternatifleri | SRC-013, CA-06/08/09/10; TVM-20/21 | Kampanyasız referans ve farklı mekanikleri aynı dönem/kapsamda karşılaştırma; adet, gelir, tanımlı kâr/katkı ve uygun ROI’yi ayrı değerlendirme. |
| 2 · Kampanya takvimi | GAP-016, CA-06/08/10/11; TVM-21 | Ürün × kanal/perakendeci × dönem düzeyinde plan; bütçe, finansmanı karşılayan taraf, zaman penceresi, süre/sıklık ve birlikte uygulanabilen kampanyalar. |
| 3 · Ürün özellikleri ve fiyat katmanları | GAP-007, CA-06/08/09/11; RDL-19 | Fiyat/paket mimarisi ve ürün karması senaryosu; yeni konsept ile mevcut SKU ayrımı, nitelik/birim doğrulaması ve üretici/perakendeci ekonomisi. |
| 4–5 · Ciro–kâr alternatifleri | CA-09/10/11, SU-13/16/17, SIR-16 | Referansa göre iki hedefte aday karşılaştırması; uygulanabilirlik, hedef yönü, seçilme gerekçesi ve varsa hesaplanmış Pareto ilişkisi. |

**Proje için çalışma kuralları — inceleme taslağı:**

1. **Gerçekleşen kampanya ve alternatif gelecek ayrılır.** Geçmiş kampanyanın satış/gider kaydı finansal analize girer. Kampanya olmasaydı ne olacağı ise uygun deney veya doğrulanmış model gerektirir; yalnız kampanya etiketli satış toplamı nedensel ek gelir değildir. Satış kanalının kupon/kampanya alanı tüketici tercih modeli, rakip veri veya promosyon bütçesini kendiliğinden sağlamaz. Veri kaynağı, kullanım hakkı ve eksikler her çalışma için kontrol edilir.
2. **Etki penceresi ve çift sayım kontrolü.** Kampanya dönemi yanında uygun önce/sonra pencereleri incelenebilir. Gelecek satışın öne çekilmesi ve kendi ürünleri arasındaki kayış, yeni toplam talep gibi sayılmaz. Ürün, portföy ve pazar sonuçları örtüşen kapsamlar olabilir; birbirine eklenmez. Pazar verisi yoksa yalnız kapsanan ürün/kanal sonucu sunulur. ROI için ek kazanç tanımı, payda, finansman/maliyet kapsamı ve dönem önceden kaydedilir; sıfır/bilinmeyen payda hesaplanmış ROI üretmez.
3. **Takvim senaryosu.** Bölge, kanal/perakendeci, ürün grubu, segment ve zaman kapsamı sürümlenir; tanımlı olmayan segment veya bayi bağı gelişi güzel türetilmez. Kampanya çakışması her zaman hata değildir: birlikte uygulanabilirlik, öncelik, kupon birleşimi ve finansmanı karşılama kuralları açıkça kontrol edilir. Bütçe, stok, marj ve ticari kısıtlar uygun olduğu yerde kullanılır; sessiz varsayım yapılmaz. Önerilen takvim canlı kampanya oluşturmaz. Hesaplanmamış gelecek haftalar iyileştirme kanıtı gibi işaretlenmez.
4. **Ürün ve fiyat katmanları.** Paket hacmi/adedi, malzeme veya içerik gibi nitelikler alan ve birim sözleşmesiyle izinli senaryo değişkeni olabilir; her sektör için zorunlu alan değildir. Yeni konsept henüz satılan SKU sayılmaz. Üretici maliyeti, üreticinin satış fiyatı, perakendecinin maliyeti ve son tüketici fiyatı farklı rollerdir; aynı kâr hesabına gelişigüzel toplanmaz. Vergi, para birimi, ticari koşullar ve hesaplayan taraf belirtilir. Güncel ürün maliyeti geçmiş maliyetin kanıtı olmaz; mevcut tarihli maliyet kuralları korunur. Model yeni nitelik kombinasyonunu desteklemiyorsa sonuç açık varsayım/uygunsuzluk olarak kalır.
5. **Çok hedefli değerlendirme.** Görselde yatay eksen referansa göre ciro değişimi, dikey eksen kâr değişimidir; noktalar alternatif senaryolardır, zaman serisi veya gerçekleşme olasılığı değildir. Bizde hedefler ve artış/azalış yönü görevle tanımlanır. Sıfır referansta yüzde farkı tanımsızsa mutlak fark ve açıklama kullanılır. “En iyi/kabul edilebilir” sınıfları varsa kural/eşik sürümü ve gerekçesi görünürdür; en kârlı aday her hedef için en iyi sayılmaz. Pareto sınırı yalnız aynı kapsamda hesaplanmış ve kısıtları sağlayan adaylardan türetilir; aranmayan alan veya küresel optimum iddiası yoktur. Başarısız, tamamlanmamış ve uygun olmayan adaylar başarılı sonuç gibi sıralanmaz.
6. **Kayıt ve ilişkili yüzeyler.** Referans, müdahaleler, kapsam, veri/metrik/model/kural sürümü ve sonuçlar CA-11 ile korunur. Ortak filtre, kaydedilmiş görünüm ve senaryo kaydı farklı amaçlardır. Grafik, tablo, detay ve dışa aktarım aynı yetkili sonuç sürümünü kullanır. Taslak/çalışma/sonuç ve gerçek kayıt ayrı kalır; geciken iş cevabı yeni seçimi ezmez. Kesin ekran ve etkileşimler [görsel referans notuyla](SCIENTIFIC-INTERACTION-AND-RENDERING.md#83-buynomics-senaryo-etkileşimleri--tasarım-referansı) birlikte tasarımda değerlendirilir.

**Geliştirmede kabul örnekleri — henüz çalıştırılmadı:**

| Örnek | Beklenen kontrol |
|---|---|
| Kampanyada yükseliş, sonraki dönemde düşüş | Bilinen sentetik modelde satın almanın öne çekilmesi doğru ayrılır; dönem penceresi kaydedilir, kampanya haftası toplamı ek talep diye sunulmaz. |
| A ürünü kazanırken B kaybeder | Ürün/portföy toplamı ve finansman tarafı mutabık olur; portföy içi kayış iki kez ek kazanç sayılmaz. Eksik pazar verisinden pazar payı üretilmez. |
| Aynı üründe iki kampanya | Birlikte uygulanabilir ve yasak birleşimler ayrı denenir; bütçe/öncelik ve maliyetler tanımlı kurala göre işlenir, canlı kampanya değişmez. |
| Paket veya ticari taraf değişir | Hacim/adet birimi, vergi, üretici/perakendeci rolleri ve desteklenmeyen yeni nitelik sınanır; senaryo SKU veya tarihsel maliyet kaydını değiştirmez. |
| Daha kârlı ama kısıtı ihlal eden aday | Uygulanabilir en iyi/Pareto kümesine girmez. Sıfır referans, eşit sonuç, kısmi/başarısız iş ve farklı kapsam ayrıca denenir. |
| Filtre değişir, eski sonuç gecikir | Grafik/tablo/detay/çıktı aynı sonuç sürümünü korur; eski iş yeni seçimi ezmez. Erişim iptali ve farklı kanal yetkisi tekrar doğrulanır. |

**Açık kalanlar:** Kampanya ROI ve etki penceresi, finansman/dağıtım kuralları, ticari taraflar ve kullanılacak veri, yeni ürün kalibrasyonu, segment uygunluğu, aday sıralama/sınıflama, belirsizlik, hesaplama maliyeti ve sayfa bazlı UX kabulü. Bunlar D-003/004/009/012 ve ilgili keşif kapılarıyla netleştirilir; Buynomics performans iddiaları projeye aktarılmaz. Mevcut [GAP-007](PRODUCT-CAPABILITY-GAP-ANALYSIS.md#gap-007--product-launch--portfolio-intelligence), [GAP-016](PRODUCT-CAPABILITY-GAP-ANALYSIS.md#gap-016--business--fiscal-calendar-intelligence), [Simulation Universe](SIMULATION-UNIVERSE-EXPERIENCE.md) ve [Foundation etki eşlemesi](../platform/foundation/FEATURE-IMPACT-RECORDS.md#138-kampanya-portföy-ve-senaryo-araştırmasının-etki-eşlemesi) üzerinden izlenir.

### 6.3. Ek mekanizmalar: fiyat aileleri, finansal katmanlar ve gelecek referansı

**3 Aralık 2026 — mevcut yeteneklerin ayrıntılandırılması.** Yeni bağımsız yetenek veya pilot teslimatı oluşturulmaz. [Buynomics perakende çözümünde](https://www.buynomics.com/solutions-for-retail) ürün aileleri/paketler arasında fiyat mimarisi, KVI (Key Value Items), fiyat algısı ve yuvarlamayı sonradan eklemek yerine kurallara uyan öneriler açıklanıyor. Bu sağlayıcı beyanı kendi modelimizin veya kapalı ürünün bağımsız doğrulaması değildir. Kesin tasarım, model/algoritma ve kütüphane seçimi açıktır; gerçek mağazaya yazma D-003 kapsamında ayrıca değerlendirilir.

**Fiyat ailesi kuralları — CA-06/08/10/11, GAP-007 ve SU-17:**

- Ürün/varyant aileleri, paket/adet birimleri, işletme/kanal, para birimi, vergi anlamı ve geçerlilik dönemi açık eşlemeyle tanımlanır. Aynı kategori veya benzer ürün adı kendiliğinden bir fiyat ailesi oluşturmaz. KVI sınıfı atanacaksa işletme tercihi veya veri/model dayanağı kayıtlı olur; yalnız yüksek satış adedi yeterli kanıt sayılmaz.
- Tek ürünün fiyat aralığı yanında ürünler arası izinli fark/oran, paket ilişkisi, fiyat sonları/adımları ve sabit tutulacak ürün gibi kurallar araştırılabilir. Örneğin standart/premium farkını koruma işletmenin seçebileceği temsili kuraldır; büyük paketin birim fiyatının her zaman düşük olması gibi evrensel varsayım konmaz. Sert kısıt ile tercih/ceza ayrılır. Öncelik ve istisna yetkisi açık olmadan çelişen kurallardan biri sessizce yok sayılmaz.
- Aday üretimi ve son gösterilen/aktarılacak fiyat aynı kural sürümüyle doğrulanır. Ticari fiyat sonu seçimi ile parasal hesap hassasiyeti/yuvarlaması farklıdır. Önce optimize edip sonra fiyatı yuvarlamak, marj veya aile ilişkisini bozuyorsa sonuç geçerli öneri olarak yayımlanmaz. Kuralların çözümsüz bırakması geçerli sonuçtur; neden ve etkilenen aile gösterilir. İşletme/kanal ve tarih kapsamı dışında kural uygulanmaz; manuel istisna kayıt ve yetki gerektirir.
- Kural değişimi eski senaryoyu veya kaynak fiyatını üzerine yazmaz. Sürüm, gerekçe ve ilgili veri/metrik/model referansları CA-11 ile korunur. Kuralın sağlanması talep tahmininin doğrulandığı veya gelecekte kârın gerçekleşeceği anlamına gelmez. KVI/fiyat algısı ölçümü, varsayılan aile kuralları ve istisna politikası açık araştırma konularıdır.

**Ayrıntı sahipliği ve tekrar önleme:** [Finansal katman sözleşmesi MMX §7.1’de](METRIC-MATRIX-EXPERIENCE.md#71-işletmeye-özgü-gelir-ve-kesinti-katmanları), [gelecek referansı SU §6.2’de](SIMULATION-UNIVERSE-EXPERIENCE.md#62-sabit-referans-ve-müdahalesiz-gelecek-tahmini) tutulur; burada ikinci hesaplama tanımı oluşturulmaz. Finansal katmanlar CA-01/03/09/10, gelecek referansı CA-08/09/11 ile bağlanır.

Sepet ve teklif etkileri [CBP-07 ve teklif mekanizmasında](CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE.md#7-i̇ndirim-kampanya-ve-ödeme-mekanizması), maliyet şokunun aktarımı [ASI maliyet araştırmasında](ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md) zaten vardır; yeniden yetenek açılmaz. Fiyat eşiği/çıpa gibi etkiler için [Buynomics Behavioral Pricing](https://www.buynomics.com/glossary-blog/behavioralpricing) araştırma referansıdır: içerik bu etkilerin her sektöre otomatik aktarılamayacağını da belirtir. Bu bir hazır ürün ekranının kanıtı değildir. Mevcut bilimsel deney/kanıt sözleşmesi kullanılmalı; gözlem veya hipotez, doğrulanmış davranış kuralı yapılmamalıdır.

**Geliştirmede kabul — henüz çalıştırılmadı:** Aile kuralıyla çelişen fiyat sonu/yuvarlama, iki sert kuralın çözümsüzlüğü, farklı birimli paketler ve bir kanalın kuralının başka kanala sızması sınanır. Eski kayıtlı çalışmada kural sürümü korunur; yetkisiz istisna engellenir. Finansal katman ve gelecek referansı kabulü kendi bölümlerinde tutulur. Bağlantılar [Foundation §13.8’de](../platform/foundation/FEATURE-IMPACT-RECORDS.md#138-kampanya-portföy-ve-senaryo-araştırmasının-etki-eşlemesi) izlenir.

### 6.4. Toplu seçim ve senaryo girdilerini düzenleme

**3 Aralık 2026 — CA-02/04/06/08/09/11/15 ayrıntısı.** [Ortak toplu seçim](../platform/foundation/LISTS-AND-FILE-WORKFLOWS.md#811-bağlamı-koruyan-detay-ve-toplu-işlem-yaklaşımları) yeniden yapılmaz; ürün/varyant veya uygun varlık seçimini senaryo/Ar-Ge çalışma kapsamına taşır. Geçmiş gerçekleşen rapor salt okunur kalır; deneme yapılacaksa ayrı senaryo dalına geçilir. Her çalışma alanına fiyat editörü eklemek zorunlu değildir. Araştırma/analiz/Ar-Ge’de yalnız nesne türünün, yetkinin ve modelin desteklediği girdiler değiştirilebilir. Kesin yerleşim, bileşen, jest ve kütüphane seçimi açıktır.

**İşlemler aynı şey değildir — aynı para birimi/vergi bazında, başlangıç fiyatları 500 ve 1.000 TL olan iki ürün için temsili önizleme:**

| Kullanıcı niyeti | Satır bazında dönüşüm | Sonuç |
|---|---|---|
| Fiyatı %5 artır | Her satırın seçilen baz fiyatı × 1,05 | 525 TL / 1.050 TL |
| Fiyata 50 TL ekle | Her satırın seçilen baz fiyatı + 50 TL | 550 TL / 1.050 TL |
| Fiyatı %10 azalt | Her satırın baz fiyatı × 0,90 | 450 TL / 900 TL |
| Her ürün için %10 kampanya indirimi tanımla | Seçilen liste/senaryo fiyatına ayrı indirim bileşeni | Bu başlangıç örneğinde etkin fiyat 450 TL / 900 TL; katalog fiyatını azaltmakla aynı işlem değildir. |
| Hepsinin fiyatını 550 TL yap | Her satıra aynı mutlak değeri ata | 550 TL / 550 TL; farklar bilerek kaldırılır. |

- **Seçim ve düzenleme kapsamı:** Tek satır, seçili satırlar, sayfa ve filtreli bütün sonuçlar ayrılır; ürün/alt varyant kapsamı ve aynı varlığın birden fazla kanalda bulunması açık olur. Tek hücreye tıklamak seçili bütün satırların aynı değere dönüşmesine sessizce yol açmaz. Çoklu düzenleme etkinse hangi alanın kaç ürünü etkileyeceği ve “karışık değerler” durumu görünürdür. Ortak yüzde/tutar veya eşit değer atama niyeti açık seçilir; tekil istisna kapsamı ayrı gösterilir. Fare, klavye ve dokunma için eşdeğer yol sağlanır.
- **Baz ve işlem sırası:** Kaynak fiyat, senaryo başlangıç fiyatı, mevcut taslak fiyat veya indirim sonrası fiyatın hangisinin değiştiği belirtilir. Yüzde/tutar değişimi, kampanya indirimi ve varsa diğer dönüşümlerin sırası/yuvarlama politikası kaydedilir. Yeni önizleme aynı başlangıca göre yeniden hesaplanır; tekrar tıklama veya yeniden deneme %5 artışı yanlışlıkla üst üste bindirmez. Kullanıcı işlemleri özellikle birleştirirse sıralı zincir açık olur. Farklı para birimlerinde “50 TL ekle” sessizce uygulanmaz; uyumlu gruplar veya açık kur/tarih politikası gerekir.
- **İncelenebilir önizleme:** Etkilenen sayı/kapsam, satırın eski/yeni/baz ve etkin fiyatı, indirim bileşenleri, varsa tekil istisnalar ve aile/marj/stok/birim/model kısıtları gösterilir. Tür, boş/negatif değer, izin verilmeyen sıfır fiyat, indirim sınırı ve çelişki alan bazında doğrulanır. Eksik maliyetli satırda fiyat dönüşümü mümkünken kâr sonucu hazır sayılmaz. Hesaplanmış finansal fark ile henüz çalıştırılmamış talep/ikame tahmini ayrılır; bütün alan değişimlerinde pahalı model otomatik çalıştırılmaz.
- **Büyük seçim ve tutarlılık:** Filtreli bütün sonuçlar tarayıcıya indirilmek zorunda değildir. Önizleme/uygulama için kimlik kümesi veya eşdeğer sürümlü seçim tanımı ve bilgi kesiti korunur; filtre sonradan genişleyip yeni ürünleri sessizce kapsamaz. Örnek satırlar bütün sonuçların önizlemesiymiş gibi sunulmaz; toplam kapsam ve kontrol durumu görünürdür. Kaynak, senaryo sürümü, seçim veya yetki değişirse önizleme geçerliliği tekrar değerlendirilir. Ortak uzun iş/iptal/yeniden deneme kuralları kullanılır; kapasite ve işlem sınırları ölçümle açık kalır.
- **Kaydetme ve sonuç:** Değişiklikler kaynak ürünü değil senaryo girdilerini değiştirir. Taslak geri alma/yeniden yapma, kurtarma ve sürüm kuralları kullanılır; kayıtlı geçmiş çalışmanın üzerine yazılmaz. Hatalı/uygunsuz satırlar ve dışlananlar görünürdür; sessiz atlayıp tam portföy sonucu gösterilmez. Kısmi çalışmada sonuç kapsamı etiketlenir. Karşılaştırma, grafik/tablo, şablon ve aktarım aynı tamamlanan girdi/sonuç sürümüne bağlanır. Dış mağazaya yazma ayrıca onaylanacak D-003 akışıdır.

**Resmî örnekler — 3 Aralık 2026’da kontrol edildi:** [Shopify toplu seçim](https://help.shopify.com/en/manual/shopify-admin/productivity-tools/bulk-actions) sayfa/filtreli bütün sonuç kapsamını; [toplu editör](https://help.shopify.com/en/manual/shopify-admin/productivity-tools/bulk-editing) seçilen ürün/varyant ve özelliklerin tablo içinde düzenlenmesini örnekler. Bizim yüzde/tutar/senaryo davranışlarımız proje taslağıdır; Shopify veya Buynomics’in aynısını yaptığı iddia edilmez. Buynomics’in önceki görsellerindeki tek fiyat seçimi çoklu seçim davranışını kanıtlamaz; [tasarım referansı](SCIENTIFIC-INTERACTION-AND-RENDERING.md#83-buynomics-senaryo-etkileşimleri--tasarım-referansı) olarak kalır.

**Geliştirmede kabul — henüz çalıştırılmadı:** İki farklı fiyatta yukarıdaki beş işlem ayrılır. Karışık para birimi, ürün/varyant tekrarı, tek satır istisnası, %5 işlemin tekrar denenmesi, fiyat artışı+kampanyanın sırası ve aile kuralı ihlali sınanır. Filtreli tüm seçimde sonradan eklenen ürün, değişen kaynak/izin, iptal/kısmi hata ve gecikmiş sonuç denenir. Gerçek katalog değişmemeli; tamamlanmamış seçimin kârı tam kapsam sonucu sayılmamalıdır. [Özellik tamamlama](INNOVATION-RD-LAB-EXPERIENCE.md#71-ürün-özelliklerini-ihtiyaca-göre-tamamlama), [metrik–kırılım](METRIC-MATRIX-EXPERIENCE.md#72-metrik-ve-kırılım-uyumluluk-matrisi) ve [Foundation etki kaydı](../platform/foundation/FEATURE-IMPACT-RECORDS.md#138-kampanya-portföy-ve-senaryo-araştırmasının-etki-eşlemesi) tüketicileridir. Açılış fazı, atomik/kısmi uygulama politikası, işlem limitleri ve model yeterliliği açık.

### 6.5. Pazaryeri ücretleri ve teşvik senaryoları

**3 Aralık 2026 — CA-06/08/09/10/11 ve SU-17 ayrıntısı.** Fiyat veya kampanya değiştiğinde ilgili teklif için geçerli olabilecek ücret tarifesi ve teşvik, yürürlük dönemiyle beraber senaryoya girer. Walmart’ın raporunda önerilen fiyat, mevcut/indirimli komisyon ve son geçerlilik tarihi belgeleniyor. Amazon SP-API ürün ücreti için ayrı tahmin işlemi sunuyor. Bunlar sağlayıcı sözleşmesi araştırması için başlangıç noktasıdır. [Walmart fiyat raporları](https://developer.walmart.com/global-marketplace/docs/request-a-pricing-report) · [Amazon ürün ücret tahmini](https://developer-docs.amazon.com/sp-api/docs/get-product-fee-estimates-asin)

- Ücret kuralı için kanal/pazar, işletme/hesap, ilgili ürün veya teklif, varsa kategori ve gönderim yöntemi, ücret matrahı, vergi anlamı, para birimi, kaynak ve geçerlilik aralığı kaydedilir. Fiyat eşiği, minimum ücret veya birleştirilebilen kampanyalar yalnız kanıtlanan kural için değerlendirilir. Kuponu/indirimi finanse eden taraf ile komisyon teşviki ayrı mali hareketlerdir.
- Referans ve alternatifler, kendi fiyat/dönem/teklif koşullarına göre hesaplanır. Önerilen teşvik, sağlayıcının doğruladığı uygunluk, yürürlükteki sözleşme, manuel varsayım ve sonradan gerçekleşen hakediş ayrı veri türleridir. Uygunluk belirsizse teşvikli ve teşviksiz koşullu sonuçlar gösterilebilir. Her sonucun geçerli olduğu koşul ayrı gösterilir. Teşvik sona eriyorsa ilgili satış dönemi ayrı hesaplanır. Diğer teklifler, stok, teslimat veya talep etkisi için [metrik ve veri uygunluğu](METRIC-MATRIX-EXPERIENCE.md#721-pazaryerine-özgü-metrikler-ve-filtreler) kontrol edilir.
- Birim katkı ve varsa doğrulanabilir ödeme vadesi koşulu, satış hacmi tahmininden ayrı gösterilir. Toplam katkı açık bir satış adedi varsayımıyla koşullu hesaplanabilir, uygun bir talep modeliyle de tahmin edilebilir. Nakit hesabı ayrıca tahsilat ve gider zamanlarına dayanır. Koşullar farklılaştığında fiyat ve kesinti sürümleri saklanır. Gerçek kesinti ve banka kanıtının eşlemesi [hakediş mutabakatı](MULTI-SOURCE-FINANCIAL-READINESS.md#134-hakediş-grubu-ve-banka-mutabakatı) akışındadır.

**Temsili kabul örneği.** Vergi ve diğer kesintilerin dışarıda bırakıldığı koşullu hesapta birim maliyet 350 TL’dir. 550 TL fiyat ve %15 komisyon 117,50 TL birim katkı verir. 530 TL fiyat, yalnız ilgili teklif teşvike uygunsa %10 komisyonla 127 TL katkı verir. Teşvik yoksa veya süresi biterse örneğin %15 oranıyla katkı 100,50 TL olur. Sınır fiyat, süre değişimi, doğrulanamayan uygunluk, eksik ücret ile indirim/teşvik çakışması geliştirmede sınanır. Bu oranlar sentetik girdilerdir. Sağlayıcı kuralları, satış tepkisi modeli ve kesin ekran tasarımı açıktır.

### 6.6. o9 referansı: etki ağı, plan sapması ve senaryo karşılaştırması

**3 Aralık 2026 — CA-04/08/09/11/13 için araştırma referansı.** Kullanıcının paylaştığı tanıtım görseli tedarik ağını, çeyreklik plan–gerçekleşen farkını ve referans–alternatif senaryoların finansal sonuçlarını birlikte gösteriyor. o9’un resmî belgeleri çok katmanlı tedarik bağımlılıklarını, gerçekleşen performansın planla incelenmesini ve alternatiflerin ciro ile marj etkisinin karşılaştırılmasını açıklıyor. [o9 Supplier Collaboration](https://o9solutions.com/solutions/supplier-collaboration) · [o9 APEX](https://o9solutions.com/apex) · [o9 Digital IBP](https://o9solutions.com/solutions/integrated-business-planning-docs)

1. **Etki ağı — CA-04/08.** Bir kampanya değişikliği, kapsadığı ürün/varyant ve satış kanalları üzerinden indirim, finansman, komisyon ve ilgili maliyet kurallarına, oradan da net satış geliri ve katkı payına bağlanabilir. Her bağlantının dayanağı kaynak kuralı, açık varsayım veya doğrulanmış model etkisi olarak izlenebilir. Satış adedi ve ürünler arası talep etkisi, uygun varsayım veya model varsa değerlendirilir. Eksik ilişki görünür olur. Birden fazla yoldan görünen aynı finansal kalem, toplamda tekilleştirilir.
2. **Planla gerçekleşeni karşılaştırma — CA-04/11/13.** Dönem için kaydedilmiş plan sürümü, aynı işletme, kanal, ürün kapsamı, para birimi ve metrik tanımındaki gerçekleşen veriyle eşleştirilir. Sapma, gerçekleşen eksi plan olarak gösterilir. Kısmi dönem, eksik maliyet veya sonradan gelen düzeltme, kullanılan veri kesitiyle görünür olur. Sapmanın belirli bir kampanyaya atfedilmesi ayrıca kanıt gerektirir. [Zamansal doğrulama](TEMPORAL-INTELLIGENCE-AND-PROSPECTIVE-VALIDATION.md)
3. **Alternatiflerin ciro ve kâr etkisi — CA-08/09/11.** Referans senaryo ve kampanya alternatifi kendi kimlikleri, varsayımları, girdi ve hesap sürümleriyle kaydedilir. Aynı dönem, kapsam ve metrik sözleşmesinde net satış geliri ile katkı payı için ayrı farklar hesaplanır. Kâr karşılaştırmasının geçerliliği tarihli maliyet ve gider kapsamına bağlıdır. [Müdahalesiz gelecek referansı](SIMULATION-UNIVERSE-EXPERIENCE.md#62-sabit-referans-ve-müdahalesiz-gelecek-tahmini) · [Gelir ve kesinti katmanları](METRIC-MATRIX-EXPERIENCE.md#71-işletmeye-özgü-gelir-ve-kesinti-katmanları)

**Temsili kabul örneği.** Bir kanalda aynı ay için plan 100.000 TL net satış ve 25.000 TL katkı, gerçekleşen 96.000 TL net satış ve 23.000 TL katkı ise plan sapmaları −4.000 TL ve −2.000 TL’dir. Ayrı simülasyonda, değişikliksiz referans 98.000 TL net satış ve 24.000 TL katkı, kampanya alternatifi 108.000 TL net satış ve 22.000 TL katkı veriyorsa senaryo farkı +10.000 TL ve −2.000 TL’dir. Geliştirmede iki farkın kendi karşılaştırma tabanından hesaplanması, eksik maliyetle kâr sonucunun sınırlandırılması ve ortak giderin tekilleştirilmesi sınanır.

Etki ağının gösterim biçimi, grafik/tablo düzeni ve bileşen seçimi tasarım aşamasında netleştirilir. Örnek, mevcut yetenekler için tasarım ve işleyiş referansıdır. Uygulama kabulü beklemededir. [o9 rakip kaydı](COMPETITIVE-INTELLIGENCE.md#ref-002) · [Foundation etki eşlemesi](../platform/foundation/FEATURE-IMPACT-RECORDS.md#138-kampanya-portföy-ve-senaryo-araştırmasının-etki-eşlemesi)

<a id="o9-hedef-acigina-gore-aksiyon-secimi"></a>
#### 6.6.1. Hedef açığına göre aksiyon seçimi

**3 Aralık 2026 — CA-09/10/11 araştırma adayı.** o9’un gelir büyüme örneği, finansal hedef açığını olası fiyat, promosyon ve ürün karması aksiyonlarına bağlıyor. Projede bu yaklaşım, kullanıcının seçtiği aksiyonları ortak bir referans üzerinde karşılaştırmasına ve hedefe kalan farkı görmesine uyarlanabilir. [o9 gelir yönetimi](https://o9solutions.com/articles/what-is-revenue-management) · [Görsel örnek](SCIENTIFIC-INTERACTION-AND-RENDERING.md#o9-planlama-gorsel-referanslari)

1. **Hedef ve kapsam.** Metrik tanımı, hedefin yönü, dönem, kanal/ürün kapsamı, birim ve hedef sürümü görünür. Gerçekleşen plan sapması §6.6'ya, gelecek senaryosu sabit müdahalesiz referansa dayanır.
2. **Seçim ve yeniden hesaplama.** Kullanıcı bir veya birden çok aksiyonu senaryo taslağında seçer. Bütçe, stok ve varsa alt marj sınırı uygulanabilirlik için değerlendirilir. Seçimin birleşik ciro ve katkı payı etkisi aynı referans ve sürümle hesaplanır. Örtüşen etkiler [CA-10](#ca-10-kampanya-etkilesimi) üzerinden ele alınır. Etkileşim veya maliyet verisi eksikse ilgili tahmin varsayımlı veya hesaplanamıyor olarak gösterilir.
3. **Sonuç ve karar.** Daha yüksek değerin hedeflendiği metrikte kalan açık `hedef − senaryodaki değer` ile bulunur. Hedef aşıldığında aşım ayrıca etiketlenir. Beklenen ek ciro, katkı ve kısıt sonucu görünür. Senaryo seçimi, karar kaydı ve varsa harici uygulama ayrı aşamalardır. [Karar ve yetki sınırı](ANTICIPATORY-DECISION-EXPERIENCE.md#11-insan-kararı-iş-birliği-ve-harici-işlem-sınırı)

**Temsili kabul örneği.** Katkı payı hedefi 25.000 TL, aynı dönem için müdahalesiz tahmin 24.000 TL. A tek başına +900 TL, B tek başına +700 TL katkı getiriyorsa ve birlikte uygulandıklarında etkileşim −800 TL ise birleşik katkı 24.800 TL, kalan açık 200 TL olur. Kalan açık A tek başına seçildiğinde 100 TL'dir. Aday seçimi ve kısıt değişikliği aynı hesap sürümüyle doğrulanır. Ekran tasarımı, tahmin modeli ve uygulanabilir alternatifleri arama yöntemi açık.

<a id="ca-10-kampanya-etkilesimi"></a>
### 6.7. CA-10 kampanya etkileşimi ve kısıtlı seçim

**3 Aralık 2026 — araştırma ve kabul örneği.** Aynı referans dönemi, ürün ve kanal kapsamındaki kampanyaları birlikte değerlendirmek için ikili seçim modeli denenebilir. Amaç, bütçe, stok ve kampanya uyumluluğu kısıtları altında beklenen ek katkı kârını ençoklamaktır. [Kampanya takvimi ve etki penceresi](#62-buynomics-referansı-kampanya-ürün-portföyü-ve-çok-hedefli-senaryolar)

$$
\Delta K(x)=\sum_i k_i x_i+\sum_{i<j} d_{ij}x_i x_j,\qquad
\sum_i c_i x_i \le B,\qquad x_i\in\{0,1\}.
$$

- \(x_i\) kampanya seçimidir. \(k_i\), kampanya tek başına çalıştığında referansa göre beklenen ek katkıdır. \(d_{ij}\), ikisinin birlikte çalışmasından doğan ek kazanç veya kayıptır. \(c_i\) bütçe kullanımı, \(B\) toplam bütçedir. Aynı kampanya gideri katkıdan bir kez düşülür.
- Karşılaştırılabilir \(K\) katkı ölçümleri varsa \(d_{ij}=K(i+j)-K(i)-K(j)+K(\varnothing)\) ile ikili etkileşim tahmin edilebilir. Katsayıların kapsamı, dönem ve kaynağı kaydedilir. Kanıt için uygun kontrollü deney veya doğrulanmış talep modeli kullanılır. Eksik katsayı için açık varsayımlı senaryo veya uygunluk uyarısı sunulur. [NIST etkileşim etkileri](https://itl.nist.gov/div898/handbook/pri/section6/pri615.htm)

**Temsili örnek.** Her kampanyanın bütçe kullanımı 500 TL ve toplam bütçe 1.000 TL. A, B ve C'nin tekil katkıları sırasıyla 1.000 TL, 900 TL ve 750 TL. Varsayılan ikili etki A+B için −650 TL, diğer iki çift için 0 TL.

| Uygun çift | Ek katkı hesabı | Beklenen ek katkı |
|---|---|---:|
| A + B | 1.000 + 900 − 650 | 1.250 TL |
| A + C | 1.000 + 750 | **1.750 TL** |
| B + C | 900 + 750 | 1.650 TL |

Örnekte A+C, tekil katkıya göre seçilen A+B'den 500 TL daha yüksek sonuç verir. Üç kampanya birlikte bütçeyi aşar. Rakamlar sentetik kabul girdileridir.

**İlk deneme klasik çözücüyle.** Küçük sentetik kümede tüm uygun kombinasyonlardan beklenen sonucu çıkar. Sonra bütçe ve stok kısıtlarıyla CP-SAT veya eşdeğer bir klasik tamsayılı çözücüyü bu referansa karşı değerlendir. CP-SAT kullanılırsa ikili çarpımlar yardımcı 0/1 değişkeniyle, para tutarları metrik sözleşmesine uygun tamsayı ölçeğiyle temsil edilebilir. Uygulanabilirliği, bulunan hedef değerini, süreyi ve çözücü durumunu kaydet. Çözücü seçimi ve PoC sonucu açık. [OR-Tools CP-SAT](https://developers.google.com/optimization/cp/cp_solver/)

**Kuantum donanımı araştırma adayı.** CA-10 simülasyon çalışması planlanırken aday yeniden değerlendirilir ve gerekçesi iş kaydına bağlanır. Bir Ising/QUBO deneyi anlamlı görülürse bütçe ve stok kısıtlarının eşdeğer kodlanması doğrulanır. Aynı veri ve kısıtlarla güçlü klasik referansa karşı uygun çözüm oranı, hedef değeri, uçtan uca süre ve toplam maliyet karşılaştırılır. Veri hazırlama, iş kuyruğu ve sonuç işleme süreleri de kaydedilir. Donanım denemesinin açılışı ve üstünlük iddiası için proje kanıtı gerekir. [Lucas, Ising formülasyonları](https://doi.org/10.3389/fphy.2014.00005) · [QOBLIB kıyaslama çalışması](https://arxiv.org/abs/2504.03832) · [D-009 ve D-012](../DECISION-REGISTER.md)

## 7. Mimari bağlam ve çalışma sınırları

Tek bir semantik sorgu/filtre sözleşmesi, kontrollü ifade doğrulama, şablon metadata yaşam döngüsü, Strategy Lab ve restricted scientific execution arasında referanslar kurulur. Ortak hesaplama grafiği varsa güvenli bağımlılıkları kullanır. UI istemcisi yalnızca izinli metadata ve çıktı sözleşmelerini alır. Ağır işler asenkron yürütülebilir; iptal, durum, tekrar, idempotency, kota, zaman/işlem/bellek sınırı ve tenant kapsamlı cache gerekir. Kullanıcı tanımlı kural model yayımlamaz. Ajan kullanımı [AI-AGENT-POLICY.md](../AI-AGENT-POLICY.md) sınırlarında; chatbot yoktur. Bu bölüm fiziksel servis, dil veya veritabanı seçmez.

## 8. Önerilen aşamalı teslimat

- İlk finansal dilim: ortak metrik/boyut/filtre sözleşmeleri ve güvenilir sonuç; küçük kaydedilebilir görünüm prototipi ihtiyaçla belirlenir.
- Sonraki: özel metrik, güvenli koşul oluşturucu, şablon sürümü, screener, paylaşımlar; ardından deterministik simülasyon ve karşılaştırma.
- İleri: doğrulanmış nedensellik, stok/portföy etkileşimleri, olasılıksal simülasyon, optimizasyon, programlı izleme ve deney geri beslemesi. Sıralama adaydır; keşif kabul kriterlerine göre karara bağlanır.
- CA-10 kampanya optimizasyonu planlandığında [klasik referans denemesini ve kuantum donanımı adayı değerlendirmesini](#ca-10-kampanya-etkilesimi) aynı iş kaydına bağla.

## 9. Asgari doğrulama örnekleri

| Test | Beklenen sonuç |
|---|---|
| Aynı kapsamda standart ve özel oran | Matematiksel olarak eşdeğer tanımlar eşit sonuç verir; oran doğru ağırlıkla toplanır |
| İç içe AND/OR, null ve tarih sınırı | Referans veri ile doğru kohort; belirsiz null davranışı yok |
| Şablon sürümü değişir | Eski çalışma kaydı ve bağlamı korunur; yeni çalışma seçilen sürüme göre yürür |
| Aynı snapshot, sürüm ve parametre | Deterministik sonuç yeniden üretilebilir; stochastic koşullar kayıtlıdır |
| Maliyet veya deney verisi eksik | Eksiklik gösterilir; doğrulanmamış nedensel tahmin oluşturulmaz |
| Simülasyon sonrası finansal kayıt | Gerçek kayıt ve harici sistem değişmemiştir |
| Yetki iptali veya farklı tenant | Şablon, çalışma, cache, export ve uyarı yoluyla erişim engellenir |
| Özel ifade ile gizli maliyet çıkarımı | Türetilmiş erişim politikası uygulanır; özel IP sunulmaz |
| Sorgu / senaryo bütçesi aşımı | Kontrollü ret/iptal; diğer tenant ve çekirdek finans korunur |
| Paylaşılan şablon ve bildirim | Alıcı her çalışmada güncel yetkisiyle değerlendirilir |

## 10. Açık keşif kararları

İlk hedef kullanıcıların şablon ihtiyaçları, basit/ileri ifade dili, izinli özel hesaplama kapsamı, şablon paylaşım seviyeleri, snapshot politikası, model uygunluk kuralları, maksimum hesaplama bütçeleri, paylaşım/izleme lisans ve plan sınırları, zamanlanmış çalıştırma ve ilk simülasyon kullanım alanları doğrulanmalıdır. Bağımsız rakip incelemesinde [COMPETITIVE-INTELLIGENCE.md](COMPETITIVE-INTELLIGENCE.md) içindeki semantik metrik, terminal, deney ve senaryo referanslarından yararlanılabilir; rakip özellikleri otomatik gereksinim değildir.

## 11. Güncelleme kaydı

| Sürüm / tarih | Değişiklik |
|---|---|
| 0.1 / 26 Kasım 2026 | Özel analiz, şablon ve simülasyon için CA-01–CA-15 keşif tabanı. |
| 0.2 / 3 Aralık 2026 | Buynomics fiyat senaryosu ve hedef optimizasyonu örneği §6.1’e resmî kaynaklarla eklendi; ürünler arası etki, veri/model sınırı ve ileri kabul örnekleri mevcut CA kayıtlarına bağlandı. Kesin tasarım/model/araç seçimi açık; uygulama testi yapılmadı. |
| 0.3 / 3 Aralık 2026 | Beş Buynomics görseli mevcut CA/GAP/SU/SIR kayıtlarına eşlendi; kampanya etkisi/takvimi, ürün ve ticari taraflar, çok hedefli adaylar ile gelecek kabul örnekleri §6.2’de ayrıntılandırıldı. Tasarım referansı ve etki kaydı bağlandı; kesin tasarım/model seçilmedi, uygulama testi yapılmadı. |
| 0.4 / 3 Aralık 2026 | Fiyat ailesi/KVI ve yuvarlama-kısıt ayrıntıları §6.3’e eklendi. Finansal katman ve müdahalesiz gelecek sözleşmeleri MMX/SU belgelerine bağlandı. Mevcut sepet/davranış/maliyet kapsamı çoğaltılmadı; kesin tasarım/model açık, uygulama testi yapılmadı. |
| 0.5 / 3 Aralık 2026 | §6.4 toplu senaryo dönüşümleri eklendi; tekil/toplu kapsam, farklı başlangıç fiyatları, baz/sıra, önizleme, tekrar ve kısmi iş ayrıldı. Ürün özellikleri RDL §7.1’e, metrik uyumluluğu MMX §7.2’ye bağlandı; kesin tasarım ve açık veri/model ihtiyaçları korundu. Uygulama testi yapılmadı. |
| 0.6 / 3 Aralık 2026 | §6.5’e pazaryeri ücretleri ve teşviklerin geçerlilik/uygunluk etkisi eklendi. Metrik kapsamı ve hakediş mutabakatına bağlandı. |
| 0.7 / 3 Aralık 2026 | §6.6’ya o9’un etki ağı, plan sapması ve senaryo karşılaştırması resmî kaynaklarıyla eklendi. Mevcut CA kayıtlarına ve Foundation etki eşlemesine bağlandı. Kesin tasarım açık. |
| 0.8 / 3 Aralık 2026 | §6.7’ye CA-10 kampanya etkileşim formülü, sentetik kabul örneği ve klasik çözücü denemesi eklendi. Kuantum donanımı için simülasyon fazında yeniden değerlendirme bağlantısı kuruldu. |
| 0.9 / 3 Aralık 2026 | §6.6.1'e o9 referansıyla hedef açığı, aksiyon seçimi, birleşik etki ve temsili kabul örneği eklendi. Tasarım ve model seçimi açık. |
