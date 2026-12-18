# Product Capability Gap Analysis — Rakip Özellikleri ve Ürün Yeteneklerinin Genişletilmesi

> **Belge kartı** · Durum: keşif adayı ([sözlük](../INDEX.md#belge-durumu)) · Okuma katmanı: P 6, Y 13, U 3 aday · Ortak yetenekler: [OY-01](../CAPABILITY-MAP.md#oy-01) [OY-02](../CAPABILITY-MAP.md#oy-02) [OY-04](../CAPABILITY-MAP.md#oy-04) [OY-07](../CAPABILITY-MAP.md#oy-07) [OY-08](../CAPABILITY-MAP.md#oy-08) [OY-15](../CAPABILITY-MAP.md#oy-15) [OY-17](../CAPABILITY-MAP.md#oy-17) [OY-18](../CAPABILITY-MAP.md#oy-18) [OY-19](../CAPABILITY-MAP.md#oy-19) [OY-30](../CAPABILITY-MAP.md#oy-30) [OY-38](../CAPABILITY-MAP.md#oy-38) [OY-41](../CAPABILITY-MAP.md#oy-41)
> Rakiplerde olup üründe eksik kalan yetenekler ve genişletme adayları (GAP).

**Belge ID:** DISC-GAP-001  
**Sürüm:** 0.2  
**İlk araştırma tarihi:** 26 Kasım 2026  
**Hedefli güncelleme:** 3 Aralık 2026 — §10.1–10.3 farklılaşma ve açık doğrulama alanları; 22 GAP kaydı korundu.  
**Durum:** Keşif girdisi / değerlendirme adayları; onaylanmış gereksinim, ADR veya MVP taahhüdü değildir.  
**Referans tabanı:** 26 Kasım analizinde 14 sabit kaynak kopyası ve 51 rakip/araştırma referansı; özel analiz keşif kapsamı D-017. Rakip kaydı 3 Aralık’ta 54 referansa genişledi. Bu hedefli ek bütün 22 GAP kaydının 54 referansla yeniden denetlendiği anlamına gelmez.  
**Proje adı:** Belirlenmedi.

[Merkez indeks](../INDEX.md) · [Rakip araştırması](COMPETITIVE-INTELLIGENCE.md) · [Kaynak indeksi](../SOURCE-INDEX.md) · [Ürün kapsamı](../PRODUCT-BASELINE.md) · [Özel analiz ve simülasyon](CUSTOM-ANALYTICS-AND-SIMULATION.md) · [Karar kaydı](../DECISION-REGISTER.md) · [AI politikası](../AI-AGENT-POLICY.md)

## 1. Amaç ve okuma kuralları

Bu belge, önceki rakip/yetenek araştırmasını mevcut ürün kapsamıyla ilişkilendirerek bağımsız keşifte değerlendirilecek açık noktaları somutlaştırır. Rakip özelliklerini kopyalamak, her yetenek için yeni servis açmak veya mevcut ürün kapsamını kontrolsüz genişletmek amaçlanmaz.

- **Genişletme:** Temel yetenek kaynak belgelerde vardır; kullanım sözleşmesi, ölçüm semantiği, UX veya kabul koşulları detaylandırılmalıdır.
- **Açıklaştırma:** İlgili yetenekler vardır ancak önerilen uçtan uca bağlantı ayrı bir akış olarak yeterince açık değildir.
- **Araştırma adayı:** Bağımsız olarak gerekçelendirilmesi, doğrulanması ve gerekirse ürün sahibi tarafından onaylanması gereken öneridir.
- **P0:** Temel tasarımda erken ele alınmalı; bütün uygulaması ilk MVP'de zorunlu değildir. **P1:** İlgili yetenek geliştirilirken. **P2:** İhtiyaç, veri ve ekonomik değer doğrulandığında.
- GAP kimlikleri araştırma kayıtlarıdır; atomik REQ kimliği veya onaylı karar değildir. REF kimlikleri `COMPETITIVE-INTELLIGENCE.md`, SRC kimlikleri `SOURCE-INDEX.md` ile eşleşir.
- Rakip kanıtı, kamuya açık ürün/yardım sayfalarında daha önce araştırılan sağlayıcı beyanıdır. Ücretli uygulama testi, algoritma incelemesi ve bağımsız benchmark değildir. İlk 22 GAP’ın bağlantıları önceki araştırmadan aktarılmıştır; tamamı bu hedefli güncellemede yeniden doğrulanmadı. §10.1–10.3, rakip belgesindeki tarihli kayıtları ve 3 Aralık’ta kontrol edilen seçili resmî sayfaları kullanır; uygulama testi değildir. Derin keşifte erişim tarihi, ürün/plan, API kapsamı, bölge ve lisans yeniden kaydedilmelidir.
- Mevcut kaynağın bir özelliği farklı terimlerle içerebileceği unutulmamalıdır. Aşağıdaki boşluk sınıfları geçici sentezdir; atomik izlenebilirlik çalışmasında doğrulanır. Belirtilmeyen rakip özelliği yok kabul edilmez.

## 2. Yetenek boşluğu indeksi

| ID | Yetenek | Durum | Öncelik | İlgili mevcut kaynak |
|---|---|---|---|---|
| GAP-001 | Digital Shelf & Product Visibility | Genişletme | P1 | SRC-103, 230 |
| GAP-002 | Inventory & Capital Intelligence | Genişletme | P0 | SRC-81, 285 |
| GAP-003 | Cash Flow & Working Capital | Genişletme | P0 | SRC-41, 84, 85, 231, 285 |
| GAP-004 | Commercial Target & Budget Pacing | Genişletme | P1 | SRC-84, 24 |
| GAP-005 | Creative Intelligence Library | Genişletme | P1 | SRC-101, 260 |
| GAP-006 | Experiment Health & Validation | Genişletme | P0 | SRC-102, 106, 280, 282 |
| GAP-007 | Product Launch & Portfolio Intelligence | Genişletme | P1 | SRC-18, 109, 231, 282 |
| GAP-008 | Conversion Friction & Session Analysis | Genişletme / araştırma | P2 | SRC-102, 256–266, 287 |
| GAP-009 | Commercial Watchlists | Genişletme | P1 | SRC-132, 230, 240, 253, D-017 |
| GAP-010 | Scheduled Report & Insight Distribution | Açıklaştırma | P1 | SRC-19, 24, 253, D-017 |
| GAP-011 | Integration Health & Data Coverage | Genişletme | P0 | SRC-21, 24, 289 |
| GAP-012 | Evidence Explorer | Genişletme | P0 | SRC-21, 170, 187–202, 274 |
| GAP-013 | Financial Exception & Correction Workflow | Genişletme | P0 | SRC-21, 41–42, 285, 289 |
| GAP-014 | Model Performance & Decision Impact Tracking | Genişletme | P1 | SRC-106, 280–282, 289 |
| GAP-015 | Commercial Variance Analysis | Araştırma / genişletme | P0 | SRC-15, 84, 285 |
| GAP-016 | Commercial & Fiscal Calendar | Araştırma / genişletme | P1 | SRC-84, 103, 231, 272 |
| GAP-017 | Profit Leakage, Returns & Logistics Economics | Genişletme | P1 | SRC-24, 81, 285, 287 |
| GAP-018 | Customer Acquisition Payback | Araştırma / genişletme | P1 | SRC-17, 101 |
| GAP-019 | Corporate Benchmarking | Genişletme | P2 | SRC-68–87, 275, 290 |
| GAP-020 | Commercial Knowledge Timeline | Açıklaştırma | P1 | SRC-136, 253, 272, 281 |
| GAP-021 | Embedded Analytics & Enterprise Data Exchange | Araştırma | P2 | SRC-19, 243–255, 275, 290 |
| GAP-022 | Agency & Client Workspace | Genişletme | P1 | SRC-68–87, 243–255, D-006 |

## 3. Rakiplerden öğrenilen özellikler ve proje önerileri

**Güncel çapraz okuma:** [Rakiplerin ortak yetenekleri ve DIFF-001–005 adayları](COMPETITIVE-INTELLIGENCE.md#farklilasma-adaylari) · [Pilot doğrulama alanları](#101-pilot-için-açık-doğrulama-alanları) · [Uzun vadeli alanlar](#102-uzun-vadeli-vizyon-için-açık-doğrulama-alanları). Bu bağlantılar 22 GAP kimliğini değiştirmez.

### GAP-001 — Digital Shelf & Product Visibility Intelligence

**Rakip referansı:** Similarweb (REF-027), Stackline (REF-001), Centric (REF-028).

- [Similarweb Retail Intelligence](https://support.similarweb.com/hc/en-us/articles/28233845772573-Retail-Intelligence): dijital perakende, görünürlük ve rekabet verileri.
- [Stackline](https://www.stackline.com/): kategori, ürün, pazar ve perakende istihbaratı.
- [Centric Software](https://www.centricsoftware.com/): ürün, fiyat ve pazar analitiği referansı.

**Mevcut durum:** SRC-103 ürün görünürlüğü, rakip fiyatları, yorumlar ve arama trendlerini zaten kapsar. Öneri bunları ortak dijital raf analizine bağlamaktır.

**Proje adayları:** Organik/sponsorlu sıralama, Share of Search, Share of Digital Shelf, destekleyen pazaryerlerinde Buy Box kazanma oranı, rakip fiyat endeksi, listeleme içerik kalitesi, rakip stok/bulunabilirlik sinyalleri, anahtar kelime/kategori performansı, promosyon ve fiyat geçmişi, yorum eğilimi. AI destekli alışveriş yüzeylerinde marka görünürlüğü ayrıca P2 araştırma adayıdır.

**Bağlantı:** Product, Market, Organic, Advertising, Pricing, Profitability; Screener ve Watchlist.

**Veri ve doğrulama:** Pazaryeri, ülke, cihaz, anahtar kelime, konum, arama zamanı ve örneklem kapsamı tutulur. Kişiselleşen arama sonuçları evrensel sıralama olarak sunulmaz. Share metriklerinin pay/payda ve gözlem evreni tanımlanır. Rakip stok görünürlüğü gerçek stok adedi değildir. Veri lisansı, API koşulları ve crawling izni doğrulanır. Görünürlük artışı nedensel satış artışı olarak sunulmaz.

### GAP-002 — Inventory & Working Capital Intelligence

**Rakip referansı:** RELEX (REF-024), Kinaxis (REF-023).

- [RELEX Inventory Optimization](https://www.relexsolutions.com/resources/inventory-optimization/): talep, tedarik ve stok optimizasyonu yaklaşımı.
- [Kinaxis Maestro Solver Studio](https://www.kinaxis.com/en/maestro-solver-studio): eş zamanlı planlama ve optimizasyon araştırması.

**Mevcut durum:** SRC-81 stok/depo, fulfillment, stok tükenmesi, fazla stok ve maliyetleri; SRC-285 stok değerlemeyi zaten kapsar. Sermaye verimliliği ve stok ekonomisi görünümü detaylandırılmalıdır.

**Proje adayları:** GMROI, stok gün sayısı, sell-through, stok yaşlandırma, ölü stok, safety stock, tahmini kayıp satış, taşıma/bulundurma maliyeti, phantom inventory, stok sermayesi verimliliği, stok ve talep senaryoları.

**Ölçüm:** GMROI için örnek standart tanım = dönem brüt kârı / aynı dönemin maliyet bedeliyle ortalama stok yatırımı. Yıllık brüt kâr, ortalama stok sermayesi ile karşılaştırılır; dönem farklılıkları ve sıfır payda kontrol edilir. 500.000 TL stok / 600.000 TL yıllık brüt kâr = 1,2x; 150.000 / 450.000 = 3,0x; 900.000 / 180.000 = 0,2x. Bu temsili örnektir, onaylanmış hesaplama politikası değildir.

**Bağlantı:** Inventory, Finance, Product, Pricing, Cash Flow, Advertising, Supply Chain, Strategy Lab.

**Doğrulama:** Satılabilir, rezerve, transit, hasarlı ve muhasebe stokları ayrılır. Değerleme ve kur politikası sürümlenir. Stok hareketleri kaynak sistemle mutabık olmalıdır. Kayıp satış gözlem değil tahmindir; stok yokluğu nedeniyle sansürlenen talep kontrol edilir. Doğrudan depo operasyonu yürütülmez.

### GAP-003 — Cash Flow & Working Capital Planning

**Rakip referansı:** Netkadran (REF-015), Stripe (REF-031), Anaplan (REF-022).

- [Netkadran](https://netkadran.com/): pazaryeri hakedişi ve finansal görünüm referansı.
- [Stripe](https://stripe.com/): ödeme, tahsilat, settlement ve finansal olay kayıtları referansı.
- [Anaplan](https://www.anaplan.com/): bağlantılı kurumsal planlama referansı.

Bu referansların her birinin aşağıdaki önerilerin tamamını sunduğu iddia edilmez.

**Mevcut durum:** SRC-41 tahsilat, settlement ve gerçek/tahmini nakit akışını açıkça içerir. SRC-285 tahakkuk ve nakit esasını ayırır. Öneri bunları ileriye yönelik, bütünleşik işletme sermayesi çalışma alanına dönüştürmektir.

**Proje adayları:** Cash Flow Calendar, rolling cash forecast, cash runway (uygun nakit tüketimi varsayımı varsa), cash conversion cycle, alacak/borç yaşlandırma, likidite riski, sermaye dağılımı, finansman maliyeti, stres senaryoları.

**Bağlantı:** Payment/Settlement, Finance, Inventory, Tax, Subscription, Loyalty, Risk, Strategy Lab.

**Doğrulama:** Satış, tahakkuk, tahsilat, banka transferi, vergi, borç ve gelir tanıma ayrı tutulur. Gerçek banka bakiyesi ile planlanan nakit karışmaz. DSO/DIO/DPO için uygun payda ve dönem tanımlanır; eksik borç/alacak kaydı sıfır değildir. Kısmi tahsilat, iade, chargeback, kapıda ödeme, havale, çoklu para birimi ve rezerv/bloke senaryoları test edilir. Stres tahminleri belirsizlik ve varsayımlarıyla gösterilir.

### GAP-004 — Commercial Target & Budget Pacing

**Rakip referansı:** Triple Whale (REF-004).

- [Triple Whale BFCM Command Center](https://kb.triplewhale.com/en/articles/17152597-set-up-your-bfcm-command-center): hedef ve gerçekleşen performansın pacing üzerinden izlenmesi.

**Mevcut durum:** SRC-84 hedef ve bütçeleri içerir. Kalan süreye göre hedefe ulaşma hızı ve hedef sapmasına tepki akışı detaylandırılmalıdır.

**Proje adayları:** Ciro, net gelir, katkı payı, müşteri edinme, stok, nakit ve reklam hedefleri; günlük/haftalık/dönemsel pacing; kalan hedef ve gerekli hız; sezon/ağırlıklı plan; hedef versiyonu, tahmin ve sapma uyarısı.

**Örnek:** 31 günlük dönemde 10 milyon TL hedef, 15. günde 4,2 milyon TL gerçekleşme; doğrusal projeksiyon 8,68 milyon TL, kalan 16 günde gerekli ortalama 362.500 TL/gün. Örnek yalnızca aritmetik hız projeksiyonudur, bilimsel satış tahmini değildir.

**Bağlantı:** Goals, Finance, Advertising, Demand, Inventory, Calendar, Custom Templates, Alerts, Strategy Lab.

**Doğrulama:** Geçen/tam kalan gün tanımı, saat dilimi, kapanış takvimi, sezonluk ağırlık, hedef sürümü, eksik gün ve bütçe değişikliği sınanır. Oranların paydaları doğru olmalı, hedefe ulaşmak için kârlılık guardrail'i ihlal edilmemelidir.

### GAP-005 — Creative Intelligence Library

**Rakip referansı:** Triple Whale (REF-004), NIQ BASES (REF-035).

- [Triple Whale Creative Analysis](https://kb.triplewhale.com/en/articles/6362638-analyze-creative-performance-with-the-creative-analysis-dashboard): kreatif performansının merkezi görünümü.
- [NIQ BASES AD360](https://nielseniq.com/global/en/products/bases-ad360/): reklam etkililiği ve bilimsel tüketici araştırması referansı.

**Mevcut durum:** SRC-101 ve 260 kreatif yorgunluğu, görsel/işitsel unsurlar, landing page uyumu ve ekonomik ilişkileri kapsar. Kreatiflerin kimlik, etiket ve sürüm üzerinden sorgulanabilir analitik kütüphanesi önerilir.

**Proje adayları:** Statik/video/carousel, hook, mesaj, teklif, UGC/stüdyo, süre, format, dil, hedef sayfa, kreatif versiyonu, tekrar sıklığı, yaşam döngüsü, fatigue; CAC, ROAS, katkı payı ve uygun durumda artımlı etkiyle ilişkilendirme.

**Bağlantı:** Advertising, Product, Conversion, Behavioral, Finance, Experiments, Custom Templates.

**Doğrulama:** Aynı kreatifin farklı reklam ve kanallarda kullanımında kimlik/harcama tekilleştirilir. Otomatik etiketler doğrulanabilir ve düzeltilebilir olur. Harici görsel/AI analizi gerçek eye-tracking veya EEG sayılmaz. İçerik hakları ve tenant gizliliği korunur. Kârlılık ilişkisi nedensel kanıtla karıştırılmaz.

### GAP-006 — Experiment Health & Validation Center

**Rakip referansı:** Optimizely (REF-039), Google Meridian/GeoX (REF-047), Measured (REF-011).

- [Optimizely Experiment Results](https://docs.optimizely.com/experimentation-strategy/docs/p_zW-optimizely-experiment-results-page): deney sonuçları ve istatistiksel değerlendirme referansı.
- [Google Meridian](https://developers.google.com/meridian): pazarlama modelleme ve kalibrasyon araştırması.
- [Measured](https://www.measured.com/): incrementality deneyleri referansı.

**Mevcut durum:** SRC-102 nedensel yöntemleri; SRC-280 yeniden üretilebilirliği; SRC-282 çoklu test, sıralı deneyler, etkileşim ve guardrail metriklerini içerir. Yeni öneri bunları kullanıcı ve araştırmacı açısından deney sağlığı akışına bağlamaktır.

**Proje adayları:** Sample Ratio Mismatch (SRM), A/A testi, güç ve MDE, uygun koşulda CUPED, çoklu test düzeltmesi, sequential testing protokolü, deney sızıntısı/etkileşimi, guardrail metrikleri, deney kaydı ve yeniden üretilebilir sonuç.

**Bağlantı:** Causal Intelligence, Advertising, Behavior, Conversion, Finance, Model Registry, Decision Lifecycle.

**Doğrulama:** Deney birimi, atama mekanizması, birincil metrik, örneklem, analiz planı, durdurma koşulları ve ekonomik anlamlılık önceden tanımlanır. CUPED için tedavi öncesi uygun kovaryat ve yöntem varsayımları test edilir. SRM veya kontaminasyon varsa sonuç uyarılır/bloke edilir. İstatistiksel anlamlılık ekonomik değerle eşit değildir. Platform harici deney sonuçlarını içe alabilir; kendi A/B dağıtım SDK'sı veya mağaza değişikliği ayrı ürün kararıdır.

### GAP-007 — Product Launch & Portfolio Intelligence

**Rakip referansı:** Buynomics (REF-003), Stackline (REF-001), RELEX (REF-024), Centric (REF-028).

- [Buynomics Price Pack Architecture](https://www.buynomics.com/use-case-price-pack-architecture): fiyat, paket boyutu ve portföy senaryoları.
- [Stackline](https://www.stackline.com/) ve [RELEX](https://www.relexsolutions.com/): pazar ve talep planlama referansları.

**Mevcut durum:** Ürün kombinasyonları, dijital ikiz, Strategy Lab ve kanibalizasyon var. Yeni ürün ve mevcut portföy kararlarının tek bir çalışma modunda birleşmesi önerilir.

**Proje adayları:** Henüz satışa çıkmamış ürün için benzer ürün/soğuk başlangıç modeli, varyant ve ambalaj boyutu, birim fiyat, yeni ürünün mevcut satışa etkisi, portföyden çıkarma, lansman zamanı, sezon, promosyon sonrası talep, ürün olgunluğu, B2B/toptan ticari koşullar.

**Bağlantı:** Product, Demand, Pricing, Customer, Competitive, Inventory, Finance, Strategy Lab.

**Doğrulama:** Gerçekleşmiş satış ile benzerlik tahmini ayrılır; benzer ürün seçiminin yanlılığı ve yeni ürün belirsizliği değerlendirilir. Kanibalizasyon ve net ek talep mükerrer hesaplanmaz. Senaryo, canlı katalog veya stok kaydı oluşturmaz.

**3 Aralık 2026 ayrıntı eşlemesi:** [Buynomics PPA](https://www.buynomics.com/use-case-price-pack-architecture), [Product Mix](https://www.buynomics.com/use-case-mix) ve [Trade Terms](https://www.buynomics.com/use-case-trade-terms) referansları [CA §6.2’deki](CUSTOM-ANALYTICS-AND-SIMULATION.md#62-buynomics-referansı-kampanya-ürün-portföyü-ve-çok-hedefli-senaryolar) ürün niteliği/birimleri, yeni konsept–SKU ayrımı ve üretici/perakendeci fiyat-maliyet rolleriyle ilişkilendirildi. İlgili kabul örnekleri orada tutulur; yeni bir GAP veya pilot teslimatı değildir. Hangi niteliklerin modellenebileceği, kaynak/lisans ve kalibrasyon açık; kesin tasarım/model seçilmedi.

Fiyat ailesi, KVI dayanağı ve fiyat sonları/yuvarlamanın aile kısıtlarıyla birlikte denetlenmesi [CA §6.3’te](CUSTOM-ANALYTICS-AND-SIMULATION.md#63-ek-mekanizmalar-fiyat-aileleri-finansal-katmanlar-ve-gelecek-referansı) mevcut GAP-007/CA-10 ilişkisine eklendi; yeni bir portföy yeteneği açılmadı.

### GAP-008 — Conversion Friction & Session Analysis

**Rakip referansı:** Contentsquare (REF-037), Amplitude (REF-038), Baymard (REF-040).

- [Contentsquare Session Replay](https://support.contentsquare.com/hc/en-us/articles/37271701884817-Introduction-to-Session-Replay): oturum tekrarları ve davranış incelemesi.
- [Amplitude](https://amplitude.com/): yolculuk ve ürün analitiği referansı.
- [Baymard Institute](https://baymard.com/): e-ticaret kullanılabilirlik araştırmaları.

**Mevcut durum:** Davranışsal bilim, dönüşüm ve müşteri geri bildirimi var. Belirli sürtünme sinyalleri ve kaynaklardan alınacak ölçümlerin semantiği detaylandırılabilir.

**Proje adayları:** Rage click, dead click, form friction, scroll depth, izinli ve maskelenmiş session replay, journey mapping, hata/dönüşüm ilişkisi, Friction-to-Revenue araştırması.

**Bağlantı:** Web Analytics, Conversion, Behavioral, Payment, Product, Finance, Experiments.

**Doğrulama:** Önce mevcut analitik sağlayıcılarının izinli özet verileri araştırılır. Ham kayıt toplama zorunlu değildir. Şifre, ödeme alanı, hassas form içeriği ve kişisel veri maskelenir veya hiç toplanmaz; hukuki dayanak, saklama, erişim ve silme koşulları doğrulanır. Click/scroll sinyalleri nörolojik ölçüm veya kesin niyet değildir. Sürtünmeden doğan gelir kaybı tahmindir; kontrol grubu ve ölçüm kapsamı değerlendirilir. Kendi takip SDK'sı ayrı karar gerektirir. Ön değerlendirme: [mağaza sitesi davranış ölçümü](../research/site-behavior-measurement.md).

### GAP-009 — Commercial Watchlists

**Rakip referansı:** TradingView (REF-041).

- [TradingView Watchlists](https://www.tradingview.com/support/solutions/43000745825-mastering-the-tradingview-watchlists/): izleme listesi ve liste odaklı çalışma prensibi.

**Mevcut durum:** SRC-132 olay izleme listeleri, SRC-253 Product watchlists ve [özel analiz keşif taslağı](CUSTOM-ANALYTICS-AND-SIMULATION.md) dinamik filtre/şablon adaylarını kapsar. Öneri bunların ortak ticari varlık izleme sistemi olmasıdır.

**Proje adayları:** Sabit ve dinamik listeler, ürün/rakip/kampanya/pazar/olay/ekonomik gösterge izleme, kişisel/ekip listesi, ortak koşul uyarıları, listeye bağlı analiz ve simülasyon, değişim geçmişi.

**Doğrulama:** Dinamik üyelik zaman ve filtre sürümüyle yeniden üretilebilir; yetkisiz varlık listeden/uyarıdan sızmaz. Uyarı tekrarları birleştirilir. Watchlist yeni bir sorgu motoru değildir; özel analiz taslağındaki ortak filtre/şablon sözleşmesiyle değerlendirilir.

### GAP-010 — Scheduled Report & Insight Distribution

**Rakip referansı:** Polar Analytics (REF-005), Slack (REF-044).

- [Polar Analytics Automations](https://support.polaranalytics.com/articles/1854001882-understanding-automations-formerly-schedules): otomatik rapor zamanlaması ve dağıtımı.
- [Slack](https://slack.com/): ekip içi dağıtım ve bağlamsal iletişim referansı.

**Mevcut durum:** Özel analiz keşif taslağı tekrar çalıştırma, bildirim ve dışa aktarımı aday olarak kapsar. Belirli alıcılara zamanlı/koşullu rapor teslimi daha açık bir sözleşmeye bağlanmalıdır.

**Proje adayları:** Günlük özet, haftalık yönetim raporu, aylık finans incelemesi, özel şablondan zamanlama, koşullu gönderim, e-posta/Slack/Teams/izinli webhook, süreli ve yetki kontrollü bağlantı, teslimat geçmişi.

**Doğrulama:** Saat dilimi ve mali dönem, idempotent gönderim, retry, durdurma/abonelikten çıkma, güncel alıcı yetkisi ve dış hedef izinleri kontrol edilir. Yetki iptali sonrası eski bağlantı çalışmamalı; hassas veri e-posta ekine varsayılan olarak konmamalıdır. Gönderim, finansal sonucu veya kullanıcıya açık chatbot'u tetiklemez.

## 4. Veri güvenilirliği ve karar yaşam döngüsü

### GAP-011 — Integration Health & Data Coverage

**Rakip referansı:** [Polar Analytics](https://www.polaranalytics.com/) (REF-005), [Triple Whale Help Center](https://kb.triplewhale.com/) (REF-004). Connector sağlığı ve birleşik veri deneyimi araştırılır. Aşağıdaki üretim sözleşmesi proje önerisidir.

**Mevcut:** SRC-21 merkezi veri sağlığı, kaynak kimliği, son senkronizasyon ve çakışmaları zaten belirtir.

**Öneri:** Son başarılı aktarım, kaynak olay zamanı/işleme zamanı, freshness, API kapsamı, izin bitişi, kota, retry, hata nedeni, bekleyen dönemler, kaynak bütünlük raporu, metrik başına kapsam matrisi, kontrollü historical backfill, schema drift tespiti, karantina ve yeniden işleme.

**Kabul:** Yinelenen webhook/backfill ekonomik olayı çoğaltmaz. Eksik kaynak, raporda tazelik ve kapsam olarak görünür. Şema değişiminde güvenilmeyen veri çekirdeğe sessizce girmez. Kaynak karşılaştırması sipariş sayısı, parasal toplam ve dönem/para birimiyle doğrulanır; metrik uygunluğu etkilenir. Yetki alanları ve tenant'lar izole edilir.

### GAP-012 — Evidence Explorer

**Rakip referansı:** [Triple Whale](https://www.triplewhale.com/) (REF-004), [Palantir Foundry Ontology](https://www.palantir.com/docs/foundry/ontology/overview) (REF-020). Veri/analiz bağlamı ve izlenebilirlik araştırılır; birebir Evidence Explorer özelliği iddia edilmez.

**Mevcut:** SRC-21, 170, 274 veri kökeni, açıklanabilirlik ve epistemik sınıfları içerir.

**Öneri:** Metrik, finansal bulgu, hipotez ve bilimsel öneri için kaynak/dönem, veri güncelliği, kapsam, yöntem kategorisi, hesaplama/model sürümü, belirsizlik, alternatif açıklama, geçersizlik ve düzeltme geçmişi; yetkili kayıt detayına drill-through.

**Kabul:** Gözlem, finansal gerçek, tahmin, hipotez ve nedensel tahmin farklı statülerde sunulur. Kaynak geri çekildiğinde etkilenen bulgu işaretlenir. Standart finansal formül ve müşterinin denetim hakkı korunur; SRC-187–202 uyarınca özel formül, ağırlık, eşik, matris içi algoritma ve araştırma verisi gösterilmez. Birleşik sorgudan dolaylı IP veya tenant verisi sızması test edilir.

### GAP-013 — Financial Exception Inbox & Data Correction

**Rakip referansı:** [Netkadran](https://netkadran.com/) (REF-015), [Stripe](https://stripe.com/) (REF-031). Mutabakat ve işlem yaşam döngüsü referansları; önerilen birleşik inbox bizim tasarım adayımızdır.

**Mevcut:** SRC-21 eksik maliyet, eşleşmeyen ürün ve finansal tutarsızlık ekranı; SRC-41–42 mutabakat; SRC-285 ters kayıt/düzeltme ve denetim izi.

**Öneri:** Eksik maliyet, uyuşmayan sipariş/ödeme/settlement, kısmi ödeme, iadeler, ücret farkı, kur farkı, promosyon/sadakat çakışması ve kaynak çatışması için ortak istisna kuyruğu. Sorumlu, durum, önem, kanıt, önerilen eşleştirme, yetkili onay, çözüm ve etki kaydı.

**Kabul:** Bilinmeyen maliyet sıfır olmaz; benzer tutar/tarih tek başına eşleştirme kanıtı değildir. Geçmiş kayıtlar sessizce üzerine yazılmaz. Yetkili düzeltme, zamansal geçerlilik ve hesaplama versiyonuyla ilgili metrikleri günceller. Kapalı dönem politikası D-004'e tabidir. Onaysız işlem ve tenant dışı erişim engellenir.

### GAP-014 — Model Performance & Decision Impact Tracking

**Rakip referansı:** [Aera Technology](https://www.aeratechnology.com/technology/) (REF-021), [o9 Digital Brain](https://o9solutions.com/digital-brain) (REF-002). Karar, senaryo ve planlama yaklaşımı araştırılır.

**Mevcut:** SRC-106 model yönetimi, SRC-280 bilimsel yeniden üretilebilirlik, SRC-281 karar yaşam döngüsü, SRC-282 deney etkileşimleri.

**Öneri:** Tahminin gerçekleşen sonuçla karşılaştırılması; model versiyonu, kalibrasyon, sapma ve drift; öneri → karar → onay → dış uygulama → ölçüm → doğrulama → geri besleme. Kararın hedefi, maliyeti, fırsat maliyeti, sorumlusu ve sonuç statüsü kaydedilir.

**Kabul:** Sonuçlar veri kesim tarihiyle (point-in-time) yeniden üretilebilir. Kıyaslama için doğru baseline ve mümkünse karşıolgusal/deney tasarımı kullanılır. Tahmini ekonomik fayda, gerçekleşmiş muhasebe sonucu ve nedensel ek fayda ayrıdır. Başarısız/sonuçsuz kararlar silinmez. Model güncelleme otomatik üretim onayı anlamına gelmez; rollback ve güvenlik kapıları korunur.

## 5. Rakiplerden bağımsız ürün geliştirme önerileri

Aşağıdaki kayıtlar önceki değerlendirmedeki önerilerin ayrıntılandırılmasıdır. Bir rakibin aynı özelliği sunduğu veya kaynaklarda tamamen bulunmadığı iddia edilmez.

### GAP-015 — Commercial Variance Analysis

- Amaç: İki dönem, kanal veya plan/gerçekleşen arasındaki gelir ve kâr değişimini fiyat, hacim, ürün karması, maliyet, kur, reklam, iade ve diğer etkenlere ayrıştırmak.
- Örnek (TL): önceki faaliyet kârı 1.500.000; hacim +220.000; fiyat −180.000; maliyet −260.000; reklam −190.000; diğer −90.000; güncel 1.000.000. Fark −500.000. Bu aritmetik örnek nedensel kanıt değildir.
- İncelenecek yöntemler: Price-volume-mix bridge, uygun ayrıştırma yöntemleri, etkileşim payı, FX sabit kur karşılaştırması ve açıklanamayan residual. Yöntem seçimi ve sıralama duyarlılığı belgelenir; toplam etki gerçek farkla mutabık olmalıdır. Oranlar toplanmaz. İki farklı matris aynı maliyet etkisini yeniden saymaz.
- Bağlantı: Financial Truth, Semantic Metric Engine, Product, Advertising, Pricing, FX, Evidence Explorer, Strategy Lab. Referans SRC-15, 84, 285.

### GAP-016 — Business & Fiscal Calendar Intelligence

- Ticari etkinlik, kampanya, resmi tatil, sezon, maaş günü (uygun toplulaştırılmış veri), ödeme ve tedarik takvimi; özel mali yıl, 4-4-5 gibi perakende dönemleri, karşılaştırılabilir satış günleri ve tatil kaymaları.
- Commercial Calendar Simulator: gelecek kampanya, sezon, bütçe, stok ve likidite senaryoları; hedef pacing ile bağlantı.
- Ülke, saat dilimi, yerel tarih, olay tarihi, yayın tarihi, öğrenilme tarihi ve senaryo tarihi ayrılır. 53. hafta ve eksik dönem test edilir. Takvim ilişkisi tek başına nedensel etki değildir. Referans SRC-84, 103, 231, 272.

**3 Aralık 2026 ayrıntı eşlemesi:** [Buynomics promosyon](https://www.buynomics.com/trade-promotion-optimization) ve [hedefe göre takvim değerlendirmesi](https://www.buynomics.com/prescriptive-ai-rgm), [CA §6.2’de](CUSTOM-ANALYTICS-AND-SIMULATION.md#62-buynomics-referansı-kampanya-ürün-portföyü-ve-çok-hedefli-senaryolar) ürün/kanal/dönem planı, bütçe/finansman, kampanya birleşimi, satışın öne çekilmesi ve portföy etkisiyle eşlendi. Gerçek kampanya geçmişi ile önerilen takvim ayrı; sürükleme veya başka bir yerleşim seçilmiş değildir. Etki penceresi, ROI formülü ve karşıolgusal model geçerliliği açık; kampanya artışı tek başına nedensel fayda sayılmaz.

### GAP-017 — Profit Leakage, Returns & Logistics Economics

- Profit leakage: beklenmeyen komisyon, eksik tahsilat, yanlış/çakışan indirim, mükerrer gider, kayıp hakediş, önlenebilir taşıma gideri; sözleşme ve gerçek kayıt farkı.
- Returns Intelligence: neden, ürün/kanal/ödeme yöntemi, iadenin yeniden satılabilirliği, kısmi iade, chargeback ayrımı, ters lojistik, geri kazanılan stok değeri ve ekonomik kayıp.
- Logistics Economics: teslimat bölgesi, taşıyıcı, gecikme, başarısız teslimat, kapıda ödeme, fulfillment ve iade maliyeti; müşteri deneyimi/kârlılık bağlantısı.
- Beklenen tasarruf gerçek geri kazanım değildir; onaylı istisna akışı ve kaynak mutabakatı gerekir. Doğrudan kargo/depo operasyonu yürütülmez. Referans SRC-24, 81, 285, 287.

### GAP-018 — Customer Acquisition Payback

- CAC geri kazanım süresi, kohort bazlı katkı payı birikimi, ilk sipariş ve tekrar satış ekonomisi, reklam/organik/referral/affiliate karşılaştırması, abonelik ve sadakat etkileri.
- Kohort dönemi, yeni müşteri tanımı, maliyet kapsamı, refund ve eksik takip verisi belirtilir. Brüt ciro ile katkı payı bazlı payback karıştırılmaz. Henüz geri kazanılmamış kohortlar sağdan sansürlü olarak değerlendirilir. Referans SRC-17, 101 ve SRC-48–67.

### GAP-019 — Corporate Benchmarking

- İzinli ve yeterli toplulaştırılmış sektörel/kanal/bölge kıyaslamaları, benzer işletme grupları, normalize performans ve belirsizlik.
- Mevcut global kıyaslama vizyonunun güvenli uygulaması araştırılır; ham tenant verisi paylaşımı veya müşteri kimliklerinin birleştirilmesi değildir. Veri paylaşım izni, minimum grup büyüklüğü, tekrar sorgularla çıkarım riski ve karşılaştırılabilir maliyet/kur/ölçüm tanımı doğrulanır. Referans SRC-68–87, 275, 290.

### GAP-020 — Commercial Knowledge Timeline

- Ürün, fiyat, promosyon, reklam, maliyet, stok, ödeme, global olay, deney, kullanıcı notu ve karar geçmişini ortak zaman ekseninde ilişkilendirme.
- Olay tarihi ve kayıt/öğrenilme zamanı ayrı; geçmişe dönük bilgi sızıntısı önlenir. Kullanıcı notu bilimsel gerçek olarak kabul edilmez. Timeline, canonical event ve mevcut terminal/karar geçmişini yeniden kullanır; ikinci gerçeklik kaynağı değildir. Referans SRC-136, 253, 272, 281.

### GAP-021 — Embedded Analytics & Enterprise Data Exchange

- Müşterinin yetkili kendi veri ambarı/BI aracı üzerinden veri alımı ve çıktı paylaşımı; gerekirse gömülü analitik, kontrollü API, veri sözleşmesi, dışa aktarım.
- D-002/D-003/D-007 ve IP politikalarına bağlı ileri aşama adayı. Ham müşteri verisi, güvenli toplulaştırılmış çıktı ve özel IP ayrılır. Her sorgu güncel yetkiyle sınırlı; veri aktarımı ve silme denetlenebilir. Serbest SQL veya özel model çalıştırma yetkisi verilmez. Referans SRC-19, 243–255, 275, 290.

### GAP-022 — Agency & Client Workspace

- Ajansın birden fazla müşteriye hizmet vermesi için ayrı tenant'lar, müşteri bazlı izin, yetki süresi, kişisel/ekip çalışma alanları, güvenli rapor dağıtımı ve devir/erişim iptali.
- Organizasyon/tenant sınırı ile ajans ilişkisi aynı şey değildir. Yetki verilen müşteriler arasında bile varsayılan veri birleştirme yoktur. D-006 kapsamında RBAC/ABAC ve gerekiyorsa ilişki bazlı erişim araştırılır; cache, export, alert, background job, paylaşılan şablon ve türetilmiş metriklerde negatif test gerekir. Referans SRC-68–87, 243–255.

## 6. Tekrar tanımlanmaması gereken mevcut yetenekler

| Yetenek | Yetkili kaynak |
|---|---|
| RFM, LTV, müşteri segmentasyonu | SRC-17 |
| Bundle, cross-sell, ürün kombinasyonları | SRC-18 |
| Özel metrik, filtre, rapor, parametreli şablon ve simülasyon | SRC-19, 218, D-017 / [özel analiz keşif taslağı](CUSTOM-ANALYTICS-AND-SIMULATION.md) |
| Ödeme davranışı, taksit, havale, kapıda ödeme, settlement | SRC-31–47 |
| Sadakat, teşvikler, abonelik ve tekrar gelir | SRC-48–67 |
| Uluslararası ticaret ve konsolidasyon | SRC-68–87 |
| MMM, MTA, incrementality, nedensellik | SRC-101–102 |
| Olasılıksal analiz, dijital ikiz | SRC-108–109 |
| Global olaylar, etki yayılımı ve knowledge graph | SRC-119–141, 136 |
| Makroekonomi, adaptif orkestrasyon ve uygunluk | SRC-142–162 |
| Özel formül ve IP koruması | SRC-187–202 |
| Profesyonel analiz terminali ve screener | SRC-223–242 |
| Kurumsal iş birliği ve güvenlik | SRC-243–255 |
| Consumer Neuroscience ve etik | SRC-256–266 |
| Karar yaşam döngüsü ve deney etkileşimi | SRC-281–282 |
| Voice of Customer ve veri taşınabilirliği | SRC-287, 290 |

## 7. Ortak mimari ve etkileşim ilkeleri

Önerilen yetenekler mevcut mantıksal ekosistemi paylaşmalıdır; 22 yeni fiziksel servis, 22 veri tabanı veya ayrı hesaplama çekirdeği önerilmemektedir.

1. Canonical Commerce Model ve Financial Truth: ticari kimlik, olay, para birimi, maliyet ve mutabakat tek yetkili kaynaktan gelir.
2. Metric/Dimension/Formula Registry: her standart ve özel metrik anlam, birim, payda, zaman, kaynak, versiyon, uygunluk ve hesaplama bağımlılığıyla kayıt altına alınır. Özel IP güvenli ortamda kalır.
3. Semantic Query, Screener, Template Library, Strategy Lab: GAP-001–022 yetenekleri gerektiğinde ortak filtre, grafik, özel metrik, şablon ve parametre sözleşmelerini yeniden kullanır.
4. Multi-Matrix & Scientific Core: bağımlılıklar, ortak ekonomik etkiler, belirsizlik ve nedensel ön koşullar yönetilir. Kullanıcı etkileşimi otomatik olarak bütün matrisleri yeniden hesaplatmaz.
5. Adaptive Orchestration: yetki, abonelik, veri yeterliliği, bilimsel geçerlilik, maliyet ve ekonomik önem birbirinden ayrı kontrollerdir. Gereksiz ağır hesaplama çalıştırılmaz; eksik durumda açıklama veya sonuç vermeme uygulanır.
6. Evidence & Governance: gözlem, finansal gerçek, tahmin ve öneri ayrılır; sürümlendirme, audit, correction, rollback ve erişim kontrolü çapraz kesen kurallardır.
7. Collaboration & Delivery: aynı karar ve rapor nesneleri yetki kontrollü paylaşılır; yeni genel amaçlı mesajlaşma ürünü oluşturulmaz.
8. AI & Agent Layer: gerektiğinde sınırlandırılmış arka plan araştırma/sınıflandırma/açıklama. LLM bağımsız finansal hesaplama ve doğrulanmış bilimsel motorların yerine geçmez; kullanıcıya açık sohbet yoktur.

### Örnek birleşik akış (kurgusal)

- Ürün listesinde stok sermayesi yüksek, marjı düşen ve satışları büyüyen ürünler özel analiz taslağındaki şablonla taranır.
- GAP-011 veri kapsamını ve güncelliği kontrol eder; GAP-013 eksik gider ve mutabakat farklarını gösterir.
- GAP-015 kâr farkını ayrıştırır; GAP-001 pazar görünürlüğünü, GAP-005 kreatif performansını, GAP-017 iade/lojistiği ilişkili boyutlar olarak sunar.
- GAP-012 kanıt ve belirsizlik bilgisi sunar. Ürün GAP-009 izleme listesine alınır.
- Strategy Lab fiyat/reklam/stok senaryolarını GAP-002, 003, 004, 007, 016 ile ilişkilendirir; varsayımlar ayrı tutulur. Sonuçlar gerçek finansal kayıtları değiştirmez.
- Yetkili ekip öneriyi değerlendirir. GAP-006 deney planını ve koruyucu metrikleri takip eder; işletme değişikliği kendi harici sisteminde uygular (varsayılan read-only sınırı).
- GAP-014 gerçek sonuç ile tahmini karşılaştırır; kanıt yetersizse ek fayda iddiası üretilmez. GAP-010 yetkili ekibe rapor gönderir. Model veya formül otomatik olarak üretime alınmaz.

## 8. Bilinçli kapsam sınırları

| Rakipte bulunabilecek özellik | Bu projedeki sınır |
|---|---|
| AI sohbet/asistan | Kullanıcıya açık chatbot ve konuşulabilir AI ajanı yok (D-013) |
| E-ticaret sitesi oluşturucu | Kapsam dışı |
| ERP / resmi muhasebe | Ticari analiz ve mutabakat; yasal muhasebe ürünü ayrı karar |
| Ödeme işleme | Analiz ve mutabakat; doğrudan tahsilat hizmeti varsayılmaz |
| Genel amaçlı CRM/WMS | Müşteri/stok zekâsı ve entegrasyon; operasyon yönetimi değil |
| Otonom fiyat/reklam değişikliği | Varsayılan read-only; gelecekte D-003 ve ayrı onay/güvenlik değerlendirmesi |
| Genel mesajlaşma | Analiz, karar, deney ve çalışma alanı bağlamıyla sınırlı iş birliği |
| Serbest SQL/Python/JS | Güvenli sınırlandırılmış hesaplama sözleşmeleri; özel analiz taslağı ve IP kuralları |
| Rakip algoritmalarını kopyalama | Bağımsız bilimsel ve mühendislik araştırması |
| Manipülatif nöropazarlama | Etik sınırlar; doğrudan nörolojik ölçüm yoksa öyle sunulmaz |

## 9. Öncelik ve kabul kapıları

| Öncelik | Araştırma kapsamı |
|---|---|
| P0 | GAP-002, 003, 006, 011, 012, 013, 015: finansal/veri güvenilirliği, sermaye, kanıt ve deney tasarımı |
| P1 | GAP-001, 004, 005, 007, 009, 010, 014, 016, 017, 018, 020, 022: ilgili domain teslimatında değerlendirme |
| P2 | GAP-008, 019, 021 ve AI alışveriş görünürlüğü: talep, izin, veri ve maliyet doğrulaması sonrası |

P0/P1/P2 araştırma sırasıdır; müşteri değerine göre yeniden düzenlenebilir. İlk MVP için gerekli olmayan bir yetenek sırf burada P0 diye production sürümüne zorunlu eklenmez.

**Her GAP kaydının keşif kabulü:**

- Mevcut SRC/D kararları ile atomik REQ eşleştirmesi; mükerrer gereksinim varsa mevcut kayıt genişletilir.
- Sağlayıcı kanıtı: resmi URL, erişim tarihi, ürün adı, plan/bölge, doküman özeti, erişim durumu; gerektiğinde bağımsız deney.
- Gerçek müşteri problemi, beklenen değer ve ölçüm/kabul kriteri.
- Veri sözleşmesi, kaynak hakları, veri kalitesi ve eksik durumda sistem davranışı.
- Semantik tanım, birim ve dönem, referans hesaplama/test, varsa bilimsel varsayım ve belirsizlik.
- Tenant izolasyonu, IP, erişim, dışa aktarım, denetim ve kötüye kullanım riskleri.
- Maliyet/performans ölçümü ve mevcut altyapının yeniden kullanım değerlendirmesi.
- Sonuç: mevcut gereksinime bağla / araştırmayı sürdür / genişletme öner / ertele / reddet; gerekçeyi kaydet. Kapsam veya teknoloji kararı gerekiyorsa ürün sahibine ADR/karar adayı sun.

## 10. Başlangıç için açık konular ve sonraki adım

Bu belge keşfe başlamaya engel olan yeni bir ön koşul oluşturmaz. Mevcut D-001–D-012 kararları ve G0–G5 kapıları yürürlüktedir. İlk satış altyapısı İkas olarak seçilmiştir; özellikle ilk müşteri segmenti, reklam/ödeme ve diğer sağlayıcı seçimleri, izinli veya anonim pilot veri, finansal tanıma/maliyet politikası, veri saklama/izolasyon, kapasite ve maliyet hedefleri, hosting, ilk kabul kriterleri keşif sırasında ele alınır. Teknoloji veya marka adı bu belgeyle belirlenmez.

İlk hedef uçtan uca çalışan ve mutabakatı doğrulanmış ticari/finansal dilimdir. Bilimsel araştırma, UX ve güvenlik çalışmaları gerekli ölçüde paralel yürür. Rakip araştırması sürekli yeni özellik toplamak için değil, karar ve ürün değerini doğrulamak için kullanılır.

### 10.1. Pilot için açık doğrulama alanları

**3 Aralık 2026 inceleme notu.** Aşağıdakiler unutulmuş özellik veya yeni servis listesi değildir; mevcut taslakların ürün/uygulama kanıtına dönüşmesini bekleyen alanlardır. [DIFF-001–005](COMPETITIVE-INTELLIGENCE.md#farklilasma-adaylari) kanıtlanmış üstünlük olarak kaydedilmez. Pilot, tek işletme ve İkas satış kaynağıyla finansal inceleme/tamamlama başlangıcını hedefler; Paraşüt isteğe bağlıdır. Bütün uzun vadeli yetenekler ilk pilota taşınmaz. Canlı mağaza ve uygulama testleri bu belgeleme çalışmasında yapılmaz.

| Açık alan ve ilişkisi | Mevcut durum / kapanması için gereken kanıt |
|---|---|
| Hedef kullanıcı ve satın alma nedeni · D-001, DIFF-001/004 | Kullanıcı segmenti ve hangi mevcut iş akışından neden geçeceği açık. Görüşme ve aynı işin mevcut çözümle karşılaştırması; sorunun sıklığı, etkisi ve ödeme isteği araştırılır. Rakip müşteri logosu bizim ürün talebimiz değildir. |
| İlk finansal raporun anlamı · D-004, GAP-012/013/017, DIFF-001/002 | İlk sonuç metriği, gider kapsamı, maliyet yöntemi, ortak gider/reklam/kargo dağıtımı, dönem ve vergi anlamı için [finansal sözlük](MULTI-SOURCE-FINANCIAL-READINESS.md#4-finansal-sözlük-ve-metrik-bağımlılıkları) ve referans hesap kabulü gerekir. Gelir/sipariş/fatura/tahsilat çift sayılmaz; eksik gider sıfır yapılmaz. Bu kuralların ayrıntıları kesinleşmiş sayılmaz. |
| Gerçek kaynak verisi ve eşleşme · D-002, GAP-011/013, DIFF-001/004 | [İkas](../integrations/commerce-platforms/IKAS.md) ve yalnız ilgili işletme kullanıyorsa [Paraşüt](../integrations/accounting/PARASUT.md) sözleşmeleri var; bu ürüne ait canlı kapsam kabulü açık. İzinli sipariş, iade, indirim, ürün maliyeti, gerçek gider ve belge ilişkileri kaynak kayıtlarıyla doğrulanacak. Güncel alış fiyatı geçmiş sipariş maliyeti olarak kendiliğinden kabul edilmez. |
| Tarihli maliyet ve düzeltme · GAP-012/013/020, DIFF-002 | [Geçmiş maliyet akışı](MULTI-SOURCE-FINANCIAL-READINESS.md#10-geçmiş-aktarımı-ve-eksik-veri-tamamlama--ürün-akışı-taslağı) taslak. Geçerlilik zamanı ile öğrenme zamanı, tahmini/gerçek gider, yetkili düzeltme ve rapor revizyonu referans kayıtla sınanacak; maliyet yöntemi/dönem kapanışı D-004 kapsamında açık. |
| Uçtan uca kullanılabilirlik ve finansal denetim · GAP-012/013, DIFF-001/003 | Ortak UX kuralları var; temsilî görevde eksik maliyeti bulma, tamamlama, etkiyi anlama ve rapora dönme henüz test edilmedi. Kullanıcı standart hesap ve kaynak kaydını denetleyebilmeli; özel model IP’sini korumak müşterinin kendi tutar/kaynak/düzeltme izini gizlemek anlamına gelmez. |
| Yetki ve işletilebilirlik · D-005/006/007/010, GAP-011/022 | Kanal/işlem/üyelik ayrımı taslak; kesin roller ve negatif erişim kabulü açık. Hacim/maliyet, kurtarma, arka plan işleri, bağlayıcı bakımı ve hata teşhisi ölçülecek. Milyarlarca kayıt hedefi veya ortak UI kuralı üretimde ölçek/erişilebilirlik kanıtı değildir. |

### 10.2. Uzun vadeli vizyon için açık doğrulama alanları

| Alan ve ilişkisi | Pilotla sınır ve gereken kanıt |
|---|---|
| SKU tahmini, talep/stok ve portföy · GAP-002/007, D-009 | SKU belirli ürün/varyantın stok kodudur; SKU düzeyinde tahmin belirli dönem ve kapsam için satış/talep gibi açıkça seçilmiş hedefi tahmin eder. Satış ve talep, stok yokluğu gibi koşullarda aynı gözlem sayılmaz. [Stackline](https://www.stackline.com/) benzer yetenek beyan ediyor. Ürün/kanal kimliği, tahmin ufku, yeterli geçmiş, yeni ürün/seyrek satış/iadeler, basit referans yöntem, zaman sıralı değerlendirme ve belirsizlik kabulü gerekir. İlk pilotun otomatik tahmin vaadi değildir. |
| Senaryo, optimizasyon ve hedef sonucu · GAP-004/006/014/015, CA-08–13, DIFF-003/005 | Varsayımlı hesap, uygun modelle tahmin, nedensel karşıolgusal ve kısıtlı optimizasyon ayrı tutulur. [Buynomics–Danone](https://www.buynomics.com/danone-testimonial) bu alanın mevcut pazar karşılığına örnektir. [Simülasyon yaşam döngüsü](CUSTOM-ANALYTICS-AND-SIMULATION.md#5-simülasyon-yaşam-döngüsü) kapsamında yeterli veri/model yoksa kullanıcı varsayımı açıkça etiketlenir veya sonuç verilmez. Gerçek kayıtlar değişmez. Tahmin-gerçekleşen karşılaştırması, deney, koruyucu metrikler ve hesaplama bütçesi doğrulanacak. |
| Rakip/pazar/dış olay ve kıyaslama verisi · GAP-001/007/019/020/021, DIFF-005 | Kaynak, lisans, toplulaştırma/mahremiyet, tarihsel sürüm, ülke/ürün eşlemesi ve maliyet açık. Satış kanalı API’sinin bütün rakip, makroekonomi veya tüketici verisini sağladığı varsayılmaz. Göstergeyle satışın birlikte değişmesi nedensellik kanıtı değildir. |
| Ar-Ge ve kurumsal genişleme · D-018, GAP-006/014/021/022, DIFF-004/005 | Bilimsel yöntem, sektör/ürün/ülke geçerliliği, deney verisi, rol/yetki ve operasyon maliyeti ayrı kapılardır. E-ticaret finansal pilotunun kabulü, holding/Ar-Ge modellerinin doğrulandığı anlamına gelmez. [Model geçerliliği taslağı](SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md) ve [Ar-Ge deneyimi](INNOVATION-RD-LAB-EXPERIENCE.md) kendi araştırma sınırlarında kalır. |

### 10.3. Farklılaşma iddiasını doğrulama ve izleme

Rakipte bir yeteneğin bulunması kendi ürünümüze zorunlu ekleme; kendi dokümanımızda yer alması da rakibe üstünlük değildir. [Polar](https://www.polaranalytics.com/) kaynaklarla kontrol, ortak metrik ve özel analitiği; [Daasity](https://www.daasity.com/) yönetilen çok kanallı ve katkı payı modellerini belgeliyor. Bu resmî sayfalar 3 Aralık 2026’da kontrol edildi; rakiplerin doğruluğu burada bağımsız test edilmedi. Karşılaştırma dayanakları [rakip belgesi §2.2–2.3’te](COMPETITIVE-INTELLIGENCE.md#ortak-yetenekler), ayrıntılı müşteri kanıtları kendi REF kayıtlarındadır.

- Her DIFF hipotezi, ilgili GAP/D kararı, kullanıcı görevi, karşılaştırılabilir veri ve rakip/mevcut iş akışı referansına bağlanır. İlk pilot örneği; eksik tarihli ürün maliyetini fark etme, doğru döneme tamamlama ve kaynakla mutabık rapora dönmedir. Sonraki simülasyon veya Ar-Ge testleri bu göreve yapılmış gibi eklenmez.
- Doğruluk için beklenen referans sonuç; kullanım için tamamlama çabası/süresi, hata, eksik veriyi fark etme ve işletme açısından değer ayrı ölçülür. Kabul ölçütü ve deney koşulları sonuç görülmeden belirlenir. Kullanıcı memnuniyeti finansal doğruluğun; geçmiş tahmin başarısı nedensel faydanın yerine geçmez.
- Hipotez, uygulanmış yetenek ve test edilmiş sonuç ayrı durumlarla izlenir. Sahip, kapsam, test revizyonu, veri/hesap/model sürümü ve olumlu/olumsuz kanıt ilgili [Foundation özellik etki kaydına](../platform/foundation/CHANGE-CONTROL.md#135-özellik-etki-kaydı) bağlanır. Kanıt oluşmadıkça yeşil/doğrulandı veya pazarlama üstünlüğü statüsü verilmez.
- Fayda gösterilemezse, maliyet kullanıcı değerini aşarsa veya veri/model geçerliliği sağlanamazsa aday daraltılır, ertelenir ya da reddedilir. Başarısız karşılaştırma kaydı korunur. Hiçbir karşılaştırmalı kullanıcı testi, canlı sağlayıcı kabulü veya model benchmark’ı bu güncellemeyle yapılmış değildir.

## 11. Bilgi tabanındaki konum

Bu keşif sentezi `docs/discovery/` altında yer alır ve [merkez indeksten](../INDEX.md) erişilir. GAP kayıtları onaylı kaynak gereksinimi veya karar değildir; kabul edilirlerse ilgili yetkili gereksinim ve karar kayıtları normal değişiklik süreciyle güncellenir. Paket içi `sources/`, `SOURCE-INDEX.md`, `source-manifest.json` ve `source-sections.json` bu belge nedeniyle değiştirilmez.

## 12. Sınırlamalar

Bu dosya önceki rakip özellikleri ve önerileri, v0.3 paketindeki keşif girdileriyle ilişkilendiren tamamlayıcı bir sentezdir. Paket içindeki kaynak başlıkları ve seçili ilgili içerikler incelenmiştir; 293 bölümün her atomik gereksinime ayrıştırıldığı tam kapsam denetimi yapılmamıştır. Önceki kamuya açık kaynak bağlantıları kullanılmıştır; ücretli demolar, gerçek API verileri, lisans denetimi, rakiplerin dahili teknolojileri, bağımsız benchmark ve bilimsel model doğrulaması bu belgeyle tamamlanmış sayılmaz. Öncelikler ve önerilen kabul koşulları mühendislik görüşüdür.

## 13. Güncelleme kaydı

| Sürüm / tarih | Değişiklik ve sınır |
|---|---|
| 0.1 / 26 Kasım 2026 | 51 referanslık tabana dayanan 22 GAP kaydı ve keşif kabul kapıları. |
| 0.2 / 3 Aralık 2026 | Mevcut 22 GAP kimliği korundu. DIFF-001–005 adayları pilot ve uzun vadeli doğrulama alanlarına eşlendi; finansal/veri, kullanıcı, bilimsel model, dış veri ve işletilebilirlik kanıtları ayrıldı. Yeni ürün kapsamı, üstünlük, araç veya model başarısı onaylanmadı; uygulama testleri yapılmadı. |
| 0.2 (taslak ayrıntısı) / 3 Aralık 2026 | GAP-007 ve GAP-016, Buynomics resmî PPA/ürün karması/ticari koşullar/promosyon kaynakları ile CA §6.2 ve kabul örneklerine bağlandı; 22 GAP kimliği korundu. |
