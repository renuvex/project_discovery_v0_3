# Payment Intelligence, Payment Behavior Matrix & Transaction Economics

## 31. Universal Payment Method Architecture

Platform işletmelerin kullandığı tüm ödeme yöntemlerini genişletilebilir ve sağlayıcıdan bağımsız bir ödeme modeli üzerinden değerlendirebilmelidir.

Desteklenmesi araştırılacak ödeme yöntemleri:

- Kredi kartı
- Banka kartı
- Ön ödemeli kart
- Tek çekim
- Taksitli ödeme
- Havale
- EFT
- FAST
- Kapıda nakit ödeme
- Kapıda kredi kartıyla ödeme
- Fiziksel mağazada nakit ödeme
- Fiziksel POS
- Sanal POS
- Dijital cüzdan
- Mobil ödeme
- QR kod ile ödeme
- Açık bankacılık üzerinden ödeme
- Buy Now Pay Later (BNPL)
- Vadeli ödeme
- Cari hesap üzerinden ödeme
- Abonelik ödemeleri
- Hediye kartı
- Mağaza kredisi
- Sadakat puanı
- Pazaryeri tarafından tahsil edilen ödeme
- Birden fazla ödeme yöntemiyle gerçekleştirilen karma ödeme
- Ülkeye ve bölgeye özgü yerel ödeme yöntemleri

Ödeme yöntemleri sabit ve genişletilemez bir liste olarak modellenmemelidir.

Yeni ülkeler, ödeme teknolojileri ve ödeme sağlayıcıları sisteme çekirdek mimariyi bozmadan eklenebilmelidir.

## 32. Payment Method, Provider & Transaction Separation

Ödeme yöntemleri ve ödeme sağlayıcıları birbirinden ayrılmalıdır.

Aşağıdaki kavramlar bağımsız ticari ve finansal varlıklar olarak modellenmelidir:

- Payment Method
- Payment Provider
- Payment Gateway
- Payment Instrument Type
- Payment Transaction
- Payment Authorization
- Payment Capture
- Payment Settlement
- Payment Refund
- Payment Dispute
- Payment Fee
- Payment Tax
- Payment Status
- Payment Currency
- Settlement Currency

Örneğin kredi kartı bir ödeme yöntemidir; iyzico, PayTR, Stripe veya Adyen ise potansiyel ödeme hizmeti sağlayıcılarıdır.

Bir sipariş birden fazla ödeme işlemi, kısmi ödeme, başarısız ödeme denemesi, iade veya ödeme sağlayıcısı içerebilir.

## 33. Payment Cost & Transaction Economics

Her ödeme yönteminin gerçek maliyet yapısı ayrı ayrı değerlendirilebilmelidir.

Potansiyel maliyet bileşenleri:

- Yüzdesel işlem komisyonu
- Sabit işlem ücreti
- Minimum işlem ücreti
- Taksit komisyonu
- Banka komisyonu
- Sanal POS komisyonu
- Fiziksel POS komisyonu
- Ödeme sağlayıcısı hizmet bedeli
- Kapıda ödeme tahsilat bedeli
- Kapıda ödeme kargo ek ücreti
- Havale ve transfer ücretleri
- Uluslararası işlem komisyonları
- Döviz dönüşüm ücretleri
- Kur farkları
- Para çekme ücretleri
- İade işlem ücretleri
- Chargeback ücretleri
- Başarısız işlem ücretleri
- Aylık ve yıllık sabit hizmet bedelleri
- Ödeme sağlayıcısının uyguladığı rezerv ve bloke tutarları
- Erken ödeme komisyonları
- Finansman maliyetleri
- BSMV ve ilgili diğer ülkeye özgü vergiler

Ücretlerin vergiler dahil veya hariç olması, indirilebilirliği, geçerlilik tarihleri, işlem türleri ve ülkeye özgü kuralları dikkate alınmalıdır.

Komisyon politikaları gerektiğinde sağlayıcı, banka, kart türü, taksit sayısı, ülke, para birimi, satış kanalı, işlem tutarı ve geçerlilik tarihi bazında farklılaşabilmelidir.

Sabit ücretler, yüzdesel ücretler, kademeli komisyonlar, minimum ve maksimum ücretler ile karma ücretlendirme modelleri desteklenebilmelidir.

Kesinleşmemiş ödeme giderleri ile gerçekleşmiş giderler birbirinden ayrılmalıdır.

## 34. Cash on Delivery Intelligence

Kapıda ödeme yöntemleri ayrı operasyonel ve finansal riskler taşıyabileceği için özel olarak değerlendirilmelidir.

Araştırılabilecek metrikler:

- Kapıda ödeme sipariş oranı
- Kapıda ödeme dönüşüm oranı
- Kapıda ödeme teslimat başarı oranı
- Teslim alınmayan sipariş oranı
- İade ve geri dönüş oranı
- Tahsilat başarı oranı
- Ortalama tahsilat süresi
- Kapıda ödeme ek hizmet maliyeti
- Gidiş kargo maliyeti
- Geri dönüş kargo maliyeti
- Teslim alınmayan siparişlerin finansal etkisi
- Ürün hasarı ve kayıp maliyetleri
- Tahsilat gecikmesinin nakit akışı etkisi
- Kapıda ödeme başına gerçek katkı payı

Kapıda ödeme ile oluşturulan siparişlerin tamamı gerçekleşmiş satış veya tahsil edilmiş gelir olarak değerlendirilmemelidir.

Sipariş, sevkiyat, teslimat, tahsilat ve işletmeye aktarım aşamaları ayrı ayrı takip edilebilmelidir.

Kapıda ödeme yönteminin dönüşüme sağladığı olası katkı ile oluşturduğu ek maliyet ve riskler birlikte değerlendirilmelidir.

## 35. Bank Transfer & Direct Payment Intelligence

Havale, EFT, FAST ve diğer doğrudan banka ödeme yöntemleri ayrı ödeme davranışları olarak değerlendirilebilmelidir.

Potansiyel analiz alanları:

- Havale ile oluşturulan siparişler
- Ödeme bekleyen siparişler
- Ödemesi tamamlanan siparişler
- Ödeme yapılmadan iptal edilen siparişler
- Eksik veya fazla ödeme
- Kısmi ödeme
- Ortalama ödeme tamamlama süresi
- Banka transferi maliyetleri
- Havale indirimi
- Sipariş ile banka işlemi eşleştirmesi
- Manuel mutabakat ihtiyacı
- Operasyonel işlem maliyeti
- Havale kaynaklı dönüşüm kayıpları
- Havale yönteminin gerçek katkı payı

Havale yönteminin ödeme komisyonu düşük veya sıfır olsa bile operasyonel maliyeti, ödeme tamamlama oranı ve dönüşüm üzerindeki etkisi dikkate alınmalıdır.

Banka entegrasyonları bulunmadığında yetkilendirilmiş manuel kayıt ve kontrollü mutabakat mekanizmaları değerlendirilebilir.

## 36. Payment Behavior Matrix

Platformun bilimsel çoklu matris ekosistemine Payment Behavior Matrix dahil edilmelidir.

Bu matris müşterilerin ödeme tercihlerini, ödeme davranışlarını ve bunların ticari sonuçlarını değerlendirebilmelidir.

Potansiyel analiz boyutları:

- Ödeme yöntemi × Ürün
- Ödeme yöntemi × Ürün kategorisi
- Ödeme yöntemi × Satış fiyatı
- Ödeme yöntemi × Sepet tutarı
- Ödeme yöntemi × Müşteri segmenti
- Ödeme yöntemi × Yeni veya mevcut müşteri
- Ödeme yöntemi × Ülke
- Ödeme yöntemi × Bölge
- Ödeme yöntemi × Cihaz
- Ödeme yöntemi × Satış kanalı
- Ödeme yöntemi × Pazaryeri
- Ödeme yöntemi × Trafik kaynağı
- Ödeme yöntemi × Reklam kampanyası
- Ödeme yöntemi × Dönüşüm
- Ödeme yöntemi × İade
- Ödeme yöntemi × Teslimat
- Ödeme yöntemi × Müşteri yaşam boyu değeri
- Ödeme yöntemi × Kârlılık
- Ödeme yöntemi × Nakit akışı
- Ödeme yöntemi × Ekonomik koşullar
- Ödeme yöntemi × Faiz oranları
- Ödeme yöntemi × Enflasyon
- Ödeme yöntemi × Kampanya ve indirimler

Ödeme davranışları yalnızca gerçekleşmiş siparişler üzerinden araştırılmamalıdır.

Gerekli veri bulunduğunda ödeme seçeneğinin gösterilmesi, seçilmesi, değiştirilmesi, ödeme denemesi, başarısız ödeme ve checkout terk davranışları da değerlendirilebilmelidir.

## 37. Payment Intelligence & Behavioral Science Integration

Ödeme tercihleri ekonomik, davranışsal, bilişsel, kültürel ve operasyonel faktörlerden etkilenebilir.

Araştırılabilecek bilimsel konular:

- Pain of Paying
- Payment Salience
- Mental Accounting
- Payment Decoupling
- Liquidity Constraints
- Intertemporal Choice
- Present Bias
- Perceived Payment Risk
- Payment Trust
- Payment Friction
- Payment Convenience
- Payment Preference
- Perceived Affordability
- Consumer Credit Behavior

Ödeme yöntemlerinin tüketici kararları üzerindeki etkileri Consumer Neuroscience, Behavioral Economics, Neuroeconomics ve Cognitive Psychology araştırmalarıyla ilişkilendirilebilir.

Örneğin taksitli ödemenin toplam fiyat algısına, kapıda ödemenin algılanan güvene veya dijital cüzdanın ödeme kolaylığına olan etkileri araştırılabilir.

Ancak bu ilişkiler her işletme, müşteri segmenti ve ülke için geçerli varsayımlar olarak kabul edilmemelidir.

Davranışsal verilerden müşterilerin kişisel finansal veya psikolojik durumları hakkında doğrulanmamış hassas çıkarımlar yapılmamalıdır.

## 38. Payment Conversion & Checkout Intelligence

Platform ödeme yöntemlerinin satın alma yolculuğuna olan etkisini değerlendirebilmelidir.

Potansiyel metrikler:

- Payment Method Availability Rate
- Payment Selection Rate
- Payment Method Conversion Rate
- Payment Authorization Rate
- Payment Success Rate
- Payment Failure Rate
- Payment Retry Rate
- Payment Abandonment Rate
- Payment Switching Rate
- Checkout Completion Rate
- Payment Completion Time
- Payment Friction Indicator
- Payment-related Revenue Loss
- Payment-related Profit Loss

Bir ödeme yönteminin yalnızca gerçekleşen siparişlerdeki kullanım oranına bakılarak dönüşüm üzerindeki etkisi hesaplanmamalıdır.

İlgili ödeme yöntemini gören, seçen, deneyen ve başarıyla tamamlayan kullanıcı gruplarının ölçüm kapsamları ayrılmalıdır.

Başarısız ödeme, teknik hata, banka reddi, dolandırıcılık önleme sistemi reddi ve müşteri tarafından terk edilen ödeme işlemleri mümkün olduğunda ayrı sınıflandırılmalıdır.

## 39. Payment & Macroeconomic Intelligence

Makroekonomik değişikliklerin tüketici ödeme davranışlarına olan etkisi araştırılabilmelidir.

Örnek ilişkiler:

- Faiz oranları × Taksitli ödeme tercihleri
- Enflasyon × Ödeme yöntemi seçimi
- Reel gelir × Ortalama sepet tutarı
- Kredi koşulları × Ödeme başarı oranı
- Satın alma gücü × Taksit sayısı
- Ekonomik belirsizlik × Harcama ertelemesi
- Döviz kuru × Uluslararası ödeme maliyetleri
- Yerel ödeme alışkanlıkları × Ülke bazlı dönüşüm
- Tasarruf eğilimi × Satın alma sıklığı

Bu ilişkiler Payment Behavior Matrix, Macroeconomic Matrix, Customer Matrix, Conversion Matrix ve Profitability Matrix üzerinden araştırılabilmelidir.

Korelasyon ve nedensellik ayrımı korunmalıdır.

## 40. Payment-Based Revenue, Expense & Profitability Filtering

Ödeme yöntemleri platform genelinde ortak ve yetkilendirilmiş bir analitik boyut olarak kullanılabilmelidir.

Kullanıcı aşağıdaki alanları ödeme yöntemlerine ve ödeme sağlayıcılarına göre filtreleyebilmeli, gruplandırabilmeli ve karşılaştırabilmelidir:

- Satışlar
- Siparişler
- Brüt gelir
- Net gelir
- Tahsil edilen gelir
- Bekleyen tahsilatlar
- Ürün maliyetleri
- Ödeme komisyonları
- Kargo giderleri
- İade giderleri
- Finansman giderleri
- Vergiler
- Reklam giderleri
- Operasyonel giderler
- Katkı payı
- Kâr marjı
- Nakit akışı
- Müşteri edinme maliyeti
- Müşteri yaşam boyu değeri
- Dönüşüm oranları

Ödeme yöntemiyle doğrudan ilişkili olmayan giderlerin tamamı keyfi olarak ödeme yöntemlerine dağıtılmamalıdır.

Ortak giderler için uygun dağıtım politikaları kullanılmalı, dağıtılmış ve doğrudan gözlemlenmiş tutarlar birbirinden ayrılmalıdır.

Birden fazla ödeme yöntemiyle gerçekleştirilen siparişlerde gelir ve giderlerin mükerrer hesaplanması engellenmelidir.

Ödeme yöntemi filtreleri diğer marka, ülke, mağaza, ürün, kategori, tarih ve kanal filtreleriyle birlikte çalışabilmelidir.

## 41. Payment Settlement & Cash Flow Intelligence

Bir ödeme yönteminin kârlılığı ile işletmeye nakit sağlama süresi ayrı ayrı değerlendirilmelidir.

Araştırılabilecek alanlar:

- Ortalama tahsilat süresi
- Ortalama settlement süresi
- Bloke edilen tutarlar
- Sağlayıcı rezervleri
- Bekleyen ödemeler
- Tahsil edilmiş ancak işletmeye aktarılmamış tutarlar
- Erken ödeme seçenekleri
- Finansman maliyeti
- Nakit dönüşüm süresi
- Ödeme sağlayıcısı mutabakatı
- Gerçekleşmiş ve tahmini nakit akışı
- Paranın zaman değeri

Örneğin daha düşük işlem komisyonuna sahip ancak ödemeyi daha geç aktaran bir sağlayıcı, işletmenin nakit ihtiyacına bağlı olarak daha yüksek ekonomik maliyet oluşturabilir.

Bu etkiler işletmenin gerçek finansman koşulları üzerinden değerlendirilmelidir.

## 42. Payment Risk & Fraud Intelligence

Ödeme yöntemlerinin oluşturduğu farklı ticari ve finansal riskler araştırılmalıdır.

Potansiyel risk alanları:

- Chargeback riski
- Dolandırıcılık kaynaklı kayıplar
- Teslim alınmayan siparişler
- Ödeme reddi
- Sahte siparişler
- Mükerrer tahsilatlar
- Hatalı para birimi dönüşümleri
- Eksik tahsilatlar
- Sağlayıcı kesintileri
- Ödeme sağlayıcısı bağımlılığı
- Tahsilat gecikmeleri
- Bloke ve rezerv riskleri
- İade ve mutabakat problemleri

Risk tahminleri müşterilere ilişkin hassas veya ayrımcı profilleme yöntemlerine dönüşmemelidir.

Sistem riskleri bilimsel doğrulama, gerçek işlem verileri ve uygun gizlilik mekanizmaları üzerinden değerlendirmelidir.

## 43. Proprietary Payment Indicators

Ödeme davranışları ve işlem ekonomisi için özgün bilimsel indikatörler araştırılabilmelidir.

Potansiyel indikatör adayları:

- Payment Profitability Index
- Payment Friction Index
- Payment Preference Strength
- Payment Completion Momentum
- Payment Cost Pressure Index
- Payment Method Dependency Index
- Cash on Delivery Risk Index
- Settlement Efficiency Index
- Payment Capital Efficiency
- Payment Conversion Impact
- Payment-to-Profit Efficiency
- Installment Sensitivity Index
- Payment Economic Exposure
- Payment Reliability Index
- Payment Opportunity Index

Bu indikatörlerin matematiksel tanımları, veri gereksinimleri, bilimsel geçerlilikleri ve ekonomik faydaları araştırılmalıdır.

İndikatörler gelişmiş analitik terminal, ürün grafikleri, fırsat tarayıcısı, özel raporlar ve ilgili matrislerle uyumlu çalışabilmelidir.

## 44. Global Payment Localization & Provider Ecosystem

Platform farklı ülkelerin farklı ödeme alışkanlıkları ve altyapılarına sahip olduğunu dikkate almalıdır.

Potansiyel entegrasyon adayları:

- Stripe
- PayPal
- Adyen
- Shopify Payments
- Checkout.com
- Klarna
- iyzico
- PayTR
- Sipay
- Param
- Moka United
- Bankaların sanal POS sistemleri ve yerel banka POS çözümleri
- Apple Pay
- Google Pay
- Pix
- UPI
- iDEAL
- Alipay
- WeChat Pay
- Diğer ödeme kuruluşları ve yerel veya bölgesel ödeme sistemleri

Bu liste kesin entegrasyon taahhüdü değildir.

Her sağlayıcının mevcut API yetenekleri, veri erişim kapsamı, komisyon bilgileri, ülke desteği, kullanım koşulları ve entegrasyon maliyetleri resmi kaynaklar üzerinden araştırılmalıdır.

Ödeme yöntemleri ve sağlayıcılar adapter mimarisi üzerinden genişletilebilir olmalıdır.

Platformun kendisinin ödeme işlemi gerçekleştiren bir finansal hizmet sağlayıcısına dönüşmesi zorunlu değildir.

Başlangıçta ödeme verilerinin güvenli şekilde alınması, analiz edilmesi ve mutabakatı öncelikli olabilir.

## 45. Payment Optimization & Scientific Experimentation

Platform farklı ödeme yöntemlerinin işletmenin gerçek ticari performansına olan etkisini araştırabilmelidir.

Örnek araştırma soruları:

- Havale indirimi gerçek kârlılığı artırıyor mu?
- Kapıda ödeme seçeneği eklemek toplam katkı payını artırır mı?
- Taksit seçenekleri sepet değerini nasıl etkiliyor?
- Yeni bir dijital cüzdan eklemek checkout terk oranını azaltır mı?
- Ödeme komisyonu daha düşük bir sağlayıcıya geçmek ekonomik açıdan avantajlı mı?
- Ödeme sağlayıcıları arasında işlem yönlendirmesi fayda sağlayabilir mi?
- Belirli bir ödeme seçeneğinin kaldırılması dönüşüm ve kârlılığı nasıl etkiler?
- Belirli ülkelerde yerel ödeme seçenekleri yeni satış fırsatları oluşturabilir mi?

Bu sorular uygun nedensel modeller, kontrollü deneyler, senaryo simülasyonları ve finansal hesaplamalar üzerinden araştırılmalıdır.

Ödeme optimizasyonu yalnızca daha düşük komisyon veya daha yüksek dönüşüm oranı hedeflememelidir.

Gerçek katkı payı, müşteri deneyimi, risk, tahsilat süresi, operasyonel maliyet ve uzun vadeli müşteri değeri birlikte değerlendirilmelidir.

## 46. Payment Security, Privacy & Isolation

Ödeme verileri Enterprise Security Architecture kapsamında özel olarak değerlendirilmelidir.

PCI DSS kapsamı, ödeme verisi güvenliği, tokenization, veri minimizasyonu, erişim kontrolü, güvenli webhook doğrulaması ve ödeme sağlayıcısı erişim anahtarlarının korunması araştırılmalıdır.

Platformun analiz yapabilmesi için gerekli olmayan hassas kart verileri toplanmamalıdır.

Tam kart numaraları, CVV/CVC kodları ve diğer hassas ödeme kimlik doğrulama verileri analitik sistemde saklanmamalıdır.

Ödeme entegrasyonları, finansal kayıtlar, ödeme davranışları ve bilimsel ödeme modelleri uygun tenant izolasyonu ve yetkilendirme sınırlarına tabi olmalıdır.

Ödeme analitiği ile doğrudan ödeme işlemi gerçekleştirme yetkileri birbirinden ayrılmalıdır.

## 47. Transaction-Level Completeness & Independent Discovery

Agent bu bölümde belirtilen ödeme yöntemleri, metrikler, matrisler ve finansal analizlerle sınırlı kalmamalıdır.

Önceki ürün vizyonunun tamamını işlem ve sipariş yaşam döngüsü seviyesinde yeniden incelemelidir.

Özellikle gözden kaçabilecek küçük ancak finansal veya davranışsal açıdan önemli ticari ayrıntıları bağımsız olarak keşfetmelidir.

Ödeme, sipariş, indirim, kargo, vergi, iade, tahsilat, komisyon, fatura, stok, reklam, müşteri davranışı ve diğer ticari olaylar arasında eksik kalan ilişkileri belirlemelidir.

Her ticari olayın veri sahipliği, zaman bilgisi, finansal etkisi, analiz boyutları, ilgili metrikleri, matris ilişkileri, güvenlik sınırları ve hesaplama kuralları tanımlanmalıdır.

Bir alanın küçük bir işlem ayrıntısı olması, bilimsel veya finansal açıdan önemsiz olduğu anlamına gelmemelidir.

Bununla birlikte her ayrıntı ayrı bir servis, matris veya kullanıcı arayüzü bileşenine dönüştürülmemelidir.

Amaç gerçek ticari işlemlerin hiçbir önemli bileşenini gözden kaçırmadan, ortaklaştırılmış, doğrulanabilir ve genişletilebilir bir ticari ekosistem oluşturmaktır.

