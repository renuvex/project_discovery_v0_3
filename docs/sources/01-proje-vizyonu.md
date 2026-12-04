# Proje Vizyonu, Ürün Tanımı ve Fonksiyonel Gereksinimler

## 1. Projenin temel amacı

Projenin temel amacı; e-ticaret işletmelerinin, markaların, perakendecilerin ve farklı satış kanallarında faaliyet gösteren işletmelerin ticari, finansal, operasyonel, pazarlama ve müşteri verilerini tek bir merkezi platformda birleştirerek işletmelerinin gerçek performansını ölçebilmelerini sağlamaktır.

Platform yalnızca satışları, ciroyu veya reklam performansını gösteren klasik bir raporlama uygulaması olmamalıdır. İşletmelerin gerçekte ne kadar kazandıklarını, hangi ürünlerden kâr ettiklerini, hangi satış kanallarının daha verimli olduğunu, hangi giderlerin kârlılığı düşürdüğünü ve hangi alanlarda iyileştirme yapabileceklerini kapsamlı şekilde analiz edebilecekleri bir **birleşik ticari zekâ, finansal analiz ve kârlılık yönetim platformu** olmalıdır.

Sistem mümkün olduğunca otomatik çalışmalı, manuel işlem ihtiyacını en aza indirmeli ve farklı sistemlerde dağınık halde bulunan verileri ortak bir veri modeli altında birleştirmelidir.

Proje başlangıçtan itibaren global pazara yönelik, çok kiracılı (multi-tenant), modüler, güvenli, genişletilebilir ve enterprise seviyesinde geliştirilmeye uygun bir SaaS ürünü olarak ele alınmalıdır.

## 2. Satış kanalları ve entegrasyon altyapısı

Platform, kullanıcıların satış yaptığı farklı kanalları merkezi olarak bağlayabilecekleri bir entegrasyon altyapısına sahip olmalıdır.

### 2.1. Pazaryeri entegrasyonları

- Amazon
- eBay
- Etsy
- Walmart Marketplace
- Trendyol
- Hepsiburada
- n11
- ÇiçekSepeti
- Pazarama
- Diğer global ve yerel pazaryerleri

### 2.2. E-ticaret altyapıları

- Shopify
- WooCommerce
- WordPress tabanlı e-ticaret sistemleri
- Wix
- BigCommerce
- Adobe Commerce / Magento
- ikas
- IdeaSoft
- Ticimax
- T-Soft
- Özel geliştirilmiş e-ticaret altyapıları
- Diğer global ve yerel altyapılar

### 2.3. Fiziksel ve alternatif satış kanalları

- Fiziksel mağazalar
- Perakende satış noktaları
- POS ve kasa sistemleri
- Toptan satış kanalları
- B2B satış kanalları
- Sosyal medya üzerinden yapılan satışlar
- Telefon ve mesaj üzerinden alınan siparişler
- Diğer çevrimdışı satış kanalları

Instagram, Facebook Messenger ve WhatsApp gibi kanallardan alınan siparişler için, mevcut resmi API'lerin yetenekleri ve platform izinleri doğrultusunda özel entegrasyon veya veri toplama çözümleri değerlendirilebilir.

### 2.4. Entegrasyon mimarisi

Entegrasyonlar uygulamanın çekirdek iş mantığına doğrudan bağımlı olmamalıdır. Her sağlayıcı, uygun olduğu durumlarda bağımsız bir adapter veya connector üzerinden sisteme bağlanmalıdır.

Her entegrasyonun desteklediği veri alanları, operasyonlar, kısıtlamalar, senkronizasyon yöntemleri ve yetenekleri ayrı ayrı tanımlanmalıdır.

Yeni bir entegrasyon eklemek, mevcut entegrasyonu değiştirmek veya kaldırmak sistemin diğer bileşenlerini olumsuz etkilememelidir.

Entegrasyon altyapısı başlangıçtan itibaren tasarlanmalı, ancak listelenen bütün sağlayıcıların MVP aşamasında geliştirilmesi zorunlu olmamalıdır.

## 3. Merkezi veri modeli ve senkronizasyon

Farklı altyapılardan alınan veriler sağlayıcıya özgü formatlardan bağımsız, standartlaştırılmış bir merkezi veri modeline dönüştürülmelidir.

Desteklenen entegrasyonların yeteneklerine göre aşağıdaki veriler alınabilmelidir:

- Ürünler ve ürün varyantları
- SKU ve barkod bilgileri
- Kategoriler, markalar ve koleksiyonlar
- Ürün katalogları
- Siparişler ve sipariş kalemleri
- Müşteriler
- Satış ve indirimli satış fiyatları
- Ürün maliyetleri
- Vergiler
- Ödeme yöntemleri
- Ödeme ve tahsilat bilgileri
- Komisyonlar ve işlem ücretleri
- Kargo ve lojistik bilgileri
- Kuponlar, promosyonlar ve kampanyalar
- İade, iptal ve geri ödeme kayıtları
- Trafik ve dönüşüm bilgileri
- Stok verileri
- Reklam ve pazarlama verileri

Veri senkronizasyonu; sağlayıcıya göre webhook, zamanlanmış senkronizasyon, artımlı veri aktarımı, API sorguları ve gerekli diğer mekanizmalarla gerçekleştirilmelidir.

İlk bağlantıda geçmiş verilerin aktarılması, sonrasında yalnızca yeni veya değişen verilerin senkronize edilmesi hedeflenmelidir.

Sistem tekrarlanan kayıtları önlemeli, başarısız işlemleri kontrollü şekilde yeniden deneyebilmeli, veri tutarsızlıklarını tespit edebilmeli ve eksik senkronizasyonları kullanıcıya bildirebilmelidir.

Ham kaynak verileri ile normalize edilmiş veriler, gerektiğinde izlenebilir ve denetlenebilir olmalıdır.

### Kaynaklar arası tekilleştirme ve olay kimliği

Aynı müşteri, sipariş, ödeme, iade, ürün, stok hareketi, kampanya, iletişim olayı, dönüşüm veya gider birden fazla entegrasyondan gelebilir. Kaynak kayıt kimliği ile merkezi varlık ve olay kimliği ayrı tutulmalı; sağlayıcı, hesap, kaynak kayıt kimliği, olay türü ve zamanı gibi eşleştirme kanıtları korunmalıdır.

Yeniden denenen webhook'lar ve geçmiş veri aktarımları idempotent işlenmelidir. Farklı kaynakların aynı gerçek olayı temsil ettiği doğrulandığında hesaplamada tekil olay kullanılmalı, bütün kaynak kayıtları ve eşleştirme kararı izlenebilir kalmalıdır. Gerçekten ayrı olaylar yalnızca benzer müşteri, tutar veya zaman bilgisine sahip diye birleştirilmemelidir.

Kaynaklar çeliştiğinde alan ve olay türüne göre tanımlanmış kaynak önceliği, mutabakat ve düzeltme kuralları uygulanmalıdır. Güvenilir biçimde eşleştirilemeyen kayıtlar otomatik olarak tekilleştirilmiş gibi gösterilmemeli; veri sağlığı ekranında incelenebilmelidir. Tekil sayımlar ve finansal toplamlar bu merkezi kimlik ve mutabakat kurallarını kullanmalıdır.

## 4. Merkezi ürün yönetimi ve ürün eşleştirme

Aynı işletmenin birden fazla satış kanalında aynı ürünü farklı isim, SKU, barkod veya fiyatlarla satabileceği dikkate alınmalıdır.

Platform içerisinde merkezi bir ürün kimliği oluşturulmalı ve farklı kanallardaki ürünler bu kimlikle ilişkilendirilebilmelidir.

Ürün eşleştirmesi aşağıdaki yöntemlerle gerçekleştirilebilir:

- SKU
- Barkod, EAN, GTIN veya UPC
- Sağlayıcıya özgü ürün kimlikleri
- Ürün ve varyant özellikleri
- Otomatik eşleştirme önerileri
- Kullanıcı onaylı eşleştirme

Ürünler kanal bazında ayrı ayrı veya tüm kanallar birleştirilerek analiz edilebilmelidir.

Varyantlı ürünler, paket ürünler, setler, bundle ürünler, birden fazla üründen oluşan kataloglar ve hediye ürünler de desteklenmelidir.

Bir paket ürünün toplam maliyeti, gerektiğinde paketi oluşturan ürünlerin maliyetlerinden hesaplanabilmelidir.

## 5. Manuel işlem politikası

Projenin öncelikli amacı yeni bir e-ticaret altyapısı, sipariş yönetim sistemi, ERP veya muhasebe programı oluşturmak değildir.

Platformun temel yaklaşımı mevcut sistemlerden veri toplamak, bu verileri birleştirmek, analiz etmek ve anlamlandırmak olmalıdır.

Bu nedenle manuel veri girişi ana çalışma yöntemi değil, entegrasyonların desteklemediği durumlar için kontrollü bir tamamlayıcı mekanizma olmalıdır.

Manuel işlemler aşağıdaki durumlarda değerlendirilebilir:

- Kaynak altyapıda bulunmayan ürün maliyetlerinin tanımlanması
- POS komisyonlarının tanımlanması
- Genel ve sabit giderlerin girilmesi
- Özel vergi ve komisyon kurallarının oluşturulması
- Entegrasyonu bulunmayan fiziksel satışların aktarılması
- Eksik verilerin tamamlanması
- Ürün eşleştirmelerinin düzeltilmesi
- Kontrollü finansal veri düzeltmeleri

Excel, CSV ve Google E-Tablolar gibi kaynaklardan şablon tabanlı toplu veri aktarımı ve güncelleme yapılabilmelidir.

Manuel olarak oluşturulan veya değiştirilen veriler kaynak sistemden alınan verilerden ayırt edilebilmelidir.

Manuel değişiklikler kayıt altına alınmalı ve otomatik senkronizasyon sırasında kontrolsüz şekilde üzerine yazılmamalıdır.

## 6. Merkezi maliyet ve gider yönetimi

Tüm maliyetler, giderler ve komisyonlar ortak bir maliyet yönetim sistemi üzerinden yönetilebilmelidir.

### 6.1. Ürün maliyetleri

- Ürün satın alma maliyeti
- Üretim maliyeti
- Hammadde maliyetleri
- Ambalaj ve paketleme maliyetleri
- Ürün başına hazırlık maliyetleri
- Tedarik ve ithalat maliyetleri
- Gümrük ve nakliye giderleri
- Ürünle ilişkilendirilebilen diğer giderler

Ürün maliyeti kaynak altyapıda mevcutsa ve güvenilir şekilde alınabiliyorsa entegrasyon üzerinden senkronize edilmelidir.

Kaynak altyapıda bulunmayan maliyetler platformda tanımlanabilmelidir.

### 6.2. Ödeme ve işlem giderleri

- POS komisyonları
- Sanal POS komisyonları
- Yüzdesel işlem ücretleri
- Sabit işlem ücretleri
- Taksit maliyetleri
- Ödeme sağlayıcısı hizmet ücretleri
- Döviz dönüşüm ücretleri
- Uygulanabilir finansal işlem vergileri
- Chargeback ve ödeme itirazı maliyetleri
- Diğer ödeme giderleri

Türkiye'deki BSMV gibi ülkeye veya finansal işleme özgü maliyetler, uygulanabilir mevzuata ve sağlayıcı koşullarına göre yapılandırılabilmelidir.

### 6.3. Pazaryeri giderleri

- Satış komisyonları
- Kategori bazlı komisyonlar
- Ürün bazlı komisyonlar
- Hizmet ve işlem ücretleri
- Listeleme ücretleri
- Depolama giderleri
- Fulfillment giderleri
- Kampanya katılım ücretleri
- Pazaryeri reklam giderleri
- İade ve ceza giderleri
- Diğer pazaryeri kesintileri

### 6.4. Kargo ve lojistik giderleri

- Gönderim ücretleri
- İade kargo ücretleri
- Desi ve ağırlık bazlı ücretler
- Ülke ve bölge bazlı lojistik giderleri
- Ücretsiz kargo maliyetleri
- Kapıda ödeme giderleri
- Depolama ve sipariş hazırlama maliyetleri

Müşteriden tahsil edilen kargo ücreti ile işletmenin ödediği gerçek kargo maliyeti ayrı ayrı değerlendirilmelidir.

### 6.5. Genel ve operasyonel giderler

- Personel giderleri
- Kira
- Elektrik, su ve internet
- Yazılım abonelikleri
- E-ticaret altyapısı ücretleri
- Muhasebe giderleri
- Depo giderleri
- Ajans ve danışmanlık giderleri
- Sabit ve değişken işletme giderleri
- Diğer operasyonel giderler

Giderler günlük, haftalık, aylık, yıllık, tek seferlik veya özel periyotlarla tanımlanabilmelidir.

Giderlerin siparişlere, ürünlere, satış kanallarına, markalara veya işletmenin geneline dağıtılması için yapılandırılabilir maliyet dağıtım yöntemleri bulunmalıdır.

Sabit giderlerin ürünlere dağıtılması sonucu hesaplanan kârlılık ile dağıtım yapılmadan hesaplanan gerçek katkı payı birbirinden ayrılmalıdır.

## 7. Zamansal veri yönetimi ve geçmiş hesaplamaların korunması

Finansal veriler, fiyatlar, maliyetler, vergi oranları, komisyonlar ve diğer gider kuralları zaman içerisinde değişebilir.

Bu nedenle sistem zamansal veri yönetimi ve versiyonlama mekanizmalarına sahip olmalıdır.

Bir ürünün maliyeti, satış fiyatı, POS komisyonu, kargo ücreti veya başka bir maliyet parametresi güncellendiğinde bu değişiklik varsayılan olarak yalnızca geçerlilik tarihinden sonraki ilgili işlemleri etkilemelidir.

Geçmiş siparişlerin finansal sonuçları güncel maliyetler üzerinden kontrolsüz şekilde yeniden hesaplanmamalıdır.

Her sipariş için ilgili işlem zamanındaki finansal koşullar, hesaplama girdileri ve kullanılan hesaplama kuralları korunmalıdır.

Bununla birlikte sonradan gelen gerçek komisyon, kargo faturası, iade, maliyet düzeltmesi veya tahsilat bilgisi nedeniyle geçmiş bir işlemin düzeltilmesi gerekebilir.

Bu tür değişiklikler kontrollü yeniden hesaplama, mutabakat ve denetim kaydı mekanizmalarıyla gerçekleştirilmelidir.

Tahmini değerler ile kesinleşmiş gerçek değerler birbirinden ayrılmalıdır.

## 8. Global vergi ve finansal hesaplama sistemi

Platform yalnızca Türkiye'ye özgü KDV sistemi üzerinden tasarlanmamalıdır.

Başlangıçtan itibaren farklı ülkelerin vergi yapılarını destekleyebilecek esnek bir vergi hesaplama altyapısı oluşturulmalıdır.

Sistem aşağıdaki kavramları destekleyebilmelidir:

- KDV / VAT
- GST
- Sales Tax
- Vergi dahil ve hariç fiyatlandırma
- İndirilebilir girdi vergileri
- İndirilemeyen vergiler
- Satış üzerinden hesaplanan vergiler
- Ürün ve kategori bazlı vergi oranları
- Ülke ve bölge bazlı vergi kuralları
- Vergiden muaf işlemler
- İade kaynaklı vergi düzeltmeleri
- Pazaryeri tarafından tahsil edilen vergiler
- Sınır ötesi satışlar
- Finansal işlemlere özgü vergiler

Vergi kuralları ülkeye, işletmenin vergi statüsüne, işlem türüne ve ilgili tarihe göre yapılandırılabilmelidir.

Vergi olarak tahsil edilen tutar işletmenin geliriyle, indirilebilir vergiler ise işletmenin gerçek maliyetiyle karıştırılmamalıdır.

Platform finansal analiz ve karar destek sistemi olarak çalışmalı, resmi muhasebe kayıtlarının veya vergi beyannamelerinin yerine geçtiğini varsaymamalıdır.

## 9. Çoklu para birimi desteği

Global bir sistem olması nedeniyle platform başlangıçtan itibaren çoklu para birimini desteklemelidir.

- Sipariş para birimi
- Tahsilat para birimi
- Maliyet para birimi
- Reklam hesabı para birimi
- İşletmenin ana raporlama para birimi
- Gerçekleşen döviz dönüşüm oranları
- Tarihsel döviz kurları
- Kur farkları ve dönüşüm maliyetleri

Orijinal işlem tutarları korunmalı, farklı para birimlerinin birleştirilmesinde kullanılan kur ve dönüşüm yöntemi izlenebilir olmalıdır.

Geçmiş satışlar kontrolsüz şekilde güncel döviz kuru üzerinden yeniden değerlendirilmemelidir.

## 10. Kârlılık hesaplama motoru

Platformun en önemli çekirdek bileşenlerinden biri bağımsız, merkezi, test edilebilir ve genişletilebilir finansal hesaplama motoru olmalıdır.

Kârlılık hesaplamaları ürün, varyant, sipariş kalemi, sipariş, müşteri, kategori, marka, kampanya, mağaza, satış kanalı ve işletme seviyesinde gerçekleştirilebilmelidir.

Sistem aşağıdaki değerleri ayrı ayrı hesaplayabilmelidir:

- Brüt satış
- Net satış
- Vergi hariç satış geliri
- Toplam indirim
- İade ve iptal tutarları
- Satılan malın maliyeti (COGS)
- Brüt kâr
- Brüt kâr marjı
- Değişken giderler
- Reklam öncesi katkı payı
- Reklam sonrası katkı payı
- Toplam pazarlama giderleri
- Operasyonel giderler
- Faaliyet kârı
- Tahmini net kâr
- Kâr marjları
- Başabaş noktası

Kâr hesaplamalarında aynı giderin birden fazla kez düşülmesi, vergilerin yanlış sınıflandırılması veya kampanya indirimlerinin mükerrer hesaplanması engellenmelidir.

Sipariş veya ürün bazında gösterilen kâr ile işletme genelindeki net kâr aynı finansal kavram olarak sunulmamalıdır.

Her metrik için kullanılan formül, veri kaynağı, hesaplama yöntemi, hesaplama seviyesi ve versiyon bilgisi tanımlanmalıdır.

Eksik maliyet veya eksik finansal veri bulunan durumlarda sistem bu değerleri otomatik olarak sıfır kabul ederek yanıltıcı kârlılık sonuçları oluşturmamalıdır.

## 11. Ödeme sağlayıcısı ve finansal mutabakat entegrasyonları

Platform gerekli durumlarda global ve yerel ödeme sağlayıcılarıyla entegre olabilmelidir.

Global ve yerel sağlayıcı adayları, ödeme yöntemleriyle birlikte "Global Payment Localization & Provider Ecosystem" bölümünde ele alınır.

Entegrasyonların desteklediği durumlarda gerçekleşen tahsilatlar, komisyonlar, kesintiler, geri ödemeler, ödeme itirazları ve işletmeye aktarılan net tutarlar alınabilmelidir.

Sipariş tutarı, müşteriden tahsil edilen tutar ve işletmenin hesabına aktarılan tutar karşılaştırılarak finansal mutabakat yapılabilmelidir.

Gerçek işlem maliyeti mevcut olduğunda tahmini komisyon hesaplamasına göre öncelikli kullanılmalıdır.

Siparişin oluşturulması, ödemenin alınması ve tahsilatın işletmeye aktarılması farklı olaylar olarak değerlendirilmelidir.

## 12. Reklam ve pazarlama entegrasyonları

Platform yalnızca satış kanallarıyla değil, işletmelerin reklam ve pazarlama faaliyetlerini gerçekleştirdiği sistemlerle de entegre olabilmelidir.

### Reklam platformları

- Meta Ads
- Google Ads
- TikTok Ads
- Microsoft Advertising
- Pinterest Ads
- Snapchat Ads
- Amazon Ads
- Pazaryeri reklam platformları
- Diğer reklam ağları

### Pazarlama platformları

- Klaviyo
- Mailchimp
- Omnisend
- Brevo
- SMS pazarlama platformları
- Affiliate pazarlama sistemleri
- Influencer pazarlama sistemleri
- Diğer pazarlama otomasyonları

İşletme, e-ticaret altyapısının yerleşik e-posta sistemini ve birden fazla harici e-posta veya SMS servisini aynı anda kullanabilir. Aynı kampanya, ileti, gönderim, teslimat, açılma, tıklama veya dönüşüm farklı kaynaklarda görünürse doğrulanmış eşleşmeler tekil sayılmalıdır. Aynı kişiye yapılan gerçekten ayrı gönderimler birleştirilmemelidir; yalnızca e-posta adresinin aynı olması olayların aynı olduğunu kanıtlamaz.

### Analitik ve trafik kaynakları

- Google Analytics
- UTM parametreleri
- Satış altyapılarının trafik ve dönüşüm verileri
- Diğer analitik sağlayıcıları

Platform reklam harcamalarını, pazarlama gelirlerini, reklamla ilişkilendirilen siparişleri, müşteri edinme maliyetlerini ve reklam sonrası kârlılığı analiz edebilmelidir.

Farklı reklam platformlarının aynı satışı kendi dönüşümü olarak raporlayabileceği dikkate alınmalıdır.

Platform tarafından raporlanan dönüşümler ile merkezi sistem tarafından ilişkilendirilen dönüşümler birbirinden ayrılmalı ve mükerrer gelir hesaplaması önlenmelidir.

Doğrudan siparişle ilişkilendirilemeyen reklam giderleri ayrıca gösterilmeli veya açıkça tanımlanmış kurallara göre dağıtılabilmelidir.

Reklam ilişkilendirme sonuçları, kesin nedensellik kanıtı olarak sunulmamalıdır.

### Reklamdan sipariş kalemine izlenebilir ilişki ve çok kanallı etki

Veri ve izinler elverdiğinde reklam hesabı, kampanya, reklam grubu, tekil reklam ve kreatif; gösterim veya tıklama; trafik kaynağı, oturum ve açılış sayfası; sipariş, sipariş kalemi ve merkezi ürün/varyant kimliği arasında izlenebilir ilişkiler kurulabilmelidir. UTM, tıklama veya ileti kimliği, sağlayıcı kayıt kimliği, kupon ve affiliate kodu gibi kanıtlar kaynaklarıyla birlikte korunmalıdır. Bir sağlayıcının bu alanları vermediği durumda doğrudan ilişki kurulmuş gibi gösterilmemelidir.

Örneğin belirli bir Meta Ads veya Google Ads reklamıyla ilişkilendirilen sipariş kaleminde hangi ürünün, kaç adet ve hangi net tutarla satın alındığı görülebilmelidir. Aynı işlemdeki e-posta/SMS teması, affiliate veya referral kaynağı, organik trafik, kampanya indirimi, sadakat puanı, üyelik, abonelik ve diğer teşvikler ayrı boyutlar olarak bağlanabilmelidir. Fiyat, stok, site deneyimi, sezon, ülke ve uygun iç veya dış etkenler de aynı zaman ve ürün bağlamında incelenebilmelidir.

Reklam ve ürün düzeyindeki analizler uygun veriyle gösterim, tıklama, sepete ekleme, tekil sipariş kalemi, satılan adet, net satış, iade, ürün maliyeti, reklam ve teşvik gideri, katkı payı ile yeni/tekrar müşteri metriklerini destekleyebilmelidir. Birden fazla ürün içeren siparişin tüm geliri her ürüne veya aynı siparişin tüm geliri birden fazla reklama yazılmamalıdır. Kalem bazlı tutarlar ve açık dağıtım kuralları toplam sipariş ve finansal kayıtlarla mutabık olmalı; doğrudan gözlenen gider ile kuralla dağıtılan gider ayrı gösterilmelidir.

Doğrudan gözlenen eşleşme, kurala dayalı attribution, model tahmini ve deneyle ölçülmüş artımlı etki farklı sonuç türleri olarak etiketlenmelidir. Birden fazla reklam, e-posta veya affiliate teması aynı siparişe katkı adayı olabilir; kullanılan pencere, atıf modeli, ağırlıklar, veri kapsamı, belirsizlik ve versiyon gösterilmelidir. Tekil sipariş geliri mükerrer toplanmamalı; çoklu temas sayımları toplamsal gelir gibi sunulmamalıdır. Kanıt yetersizse “bu reklam bu ürünü sattı” iddiası yerine ilişki bilinmiyor veya sınırlı kanıtla ilişkilendirildi durumu gösterilmelidir.

## 13. İndirim, kupon ve kampanya analizleri

Siparişler üzerinden gerçekleştirilen tüm indirimler, kampanyalar ve promosyonlar finansal hesaplamalara doğru şekilde yansıtılmalıdır.

Aşağıdaki kampanya türleri desteklenebilmelidir:

- Ürün bazlı indirim
- Sepet bazlı indirim
- Yüzdesel indirim
- Sabit tutarlı indirim
- Sepet tutarına bağlı indirim
- Kupon kodları
- Kademeli indirimler
- Miktar bazlı indirimler
- Kademeli miktar indirimi
- Ürün kombinasyonu indirimi
- Ücretsiz kargo
- Ücretsiz ürün
- Hediye ürünler
- Bundle kampanyaları
- Upsell
- Cross-sell
- Affiliate kampanyaları
- Influencer kampanyaları
- Sadakat kampanyaları
- E-posta ve SMS kampanyaları
- Diğer promosyon türleri

İndirimin işletme, pazaryeri veya başka bir taraf tarafından karşılanması ayrı ayrı değerlendirilmelidir.

Bir siparişte birden fazla indirim uygulanması durumunda bunların ürünlere dağıtımı doğru şekilde yapılmalıdır.

Kampanyaların yalnızca oluşturduğu ciro değil, oluşturduğu gerçek katkı payı ve kârlılık da ölçülmelidir.

## 14. İade, iptal ve ters yönlü finansal işlemler

Platform aşağıdaki durumları finansal hesaplama motoruna doğru şekilde yansıtabilmelidir:

- Tam sipariş iptali
- Kısmi sipariş iptali
- Tam ürün iadesi
- Kısmi ürün iadesi
- Kısmi geri ödeme
- Tam geri ödeme
- Ürün değişimi
- Chargeback
- Teslim edilemeyen siparişler
- İade edilmeyen komisyonlar
- İade kargo maliyetleri
- Hasarlı veya tekrar satılamayan ürünler

İade edilen ürünün tekrar satılabilir durumda olup olmadığı, ürün maliyetinin geri kazanılması açısından değerlendirilebilmelidir.

İade ve iptal işlemleri hem satışın gerçekleştiği tarih hem de iadenin gerçekleştiği tarih açısından uygun raporlama yöntemleriyle analiz edilebilmelidir.

## 15. Raporlama ve ticari zekâ sistemi

Platform kapsamlı, esnek ve genişletilebilir bir raporlama altyapısına sahip olmalıdır.

### Genel raporlar

- Satış performansı
- Ciro
- Net satışlar
- Kârlılık
- Gelir ve gider dağılımı
- Vergi analizi
- Tahsilat analizi
- Nakit akışı analizi — yeterli veri mevcutsa
- Reklam performansı
- Satış kanalı performansı
- Mağaza performansı
- Operasyonel performans

### Ürün raporları

- En çok satan ürünler
- En kârlı ürünler
- En yüksek katkı payına sahip ürünler
- Zarar ettiren ürünler
- Düşük marjlı ürünler
- Yüksek cirolu ancak düşük kârlı ürünler
- Ürün ve varyant performansı
- Kategori performansı
- Marka performansı
- Koleksiyon performansı
- Katalog performansı
- Ürün fiyat değişimlerinin etkileri
- Ürün maliyet değişimlerinin etkileri
- İade oranları
- Birlikte satın alınan ürünler

### Pazarlama raporları

- Reklam kanalı performansı
- Kampanya performansı
- Kupon performansı
- Affiliate performansı
- Upsell ve cross-sell performansı
- E-posta pazarlama performansı
- Trafik kaynakları
- Organik ve ücretli satış performansı
- Yeni ve mevcut müşteri edinme performansı

### Zamansal ve coğrafi raporlar

- Saatlik, günlük, haftalık, aylık ve yıllık satışlar
- Özel tarih aralıkları
- Satış yoğunluk haritaları
- Saat ve gün bazlı ısı haritaları
- Ülke, şehir ve bölge bazlı satış performansı
- Dönem karşılaştırmaları
- Sezonsallık analizleri
- Büyüme ve değişim eğilimleri

Tüm raporlar desteklenen boyutlar üzerinden filtrelenebilmeli, karşılaştırılabilmeli ve dışa aktarılabilmelidir.

## 16. Standart ve özgün metrik sistemi

Platform sektör genelinde kullanılan standart metriklerin yanı sıra işletmelerin daha doğru ticari kararlar verebilmesini sağlayacak özgün metrikler de geliştirebilmelidir.

Örnek standart metrikler:

- AOV — Ortalama sipariş değeri
- UPT — Sipariş başına ürün adedi
- COGS — Satılan malın maliyeti
- CAC — Müşteri edinme maliyeti
- CPA — Edinme başına maliyet
- ROAS — Reklam harcaması getirisi
- MER — Pazarlama verimliliği oranı
- LTV / CLV — Müşteri yaşam boyu değeri
- Contribution Margin — Katkı payı
- Break-even ROAS — Başabaş ROAS
- Returning Customer Rate — Tekrar satın alan müşteri oranı
- Refund Rate — Geri ödeme oranı
- Return Rate — İade oranı

Platforma özgü geliştirilebilecek analiz ve metrik örnekleri:

- Gerçek ürün kârlılık skoru
- Satış kanalı verimlilik skoru
- İndirim bağımlılığı
- Organik satış gücü
- Reklam bağımlılığı
- Kârlılık kaybı analizi
- Gizli maliyet etkisi
- Kampanya kârlılık skoru
- Ürün büyüme potansiyeli
- Fiyatlandırma verimliliği
- Sepet kârlılığı
- Birlikte satın alma potansiyeli
- Kârlı müşteri segmenti skoru

Bu metrikler henüz kesinleşmiş metrikler olarak değil, araştırılması ve doğrulanması gereken ürün geliştirme adayları olarak değerlendirilmelidir.

Her özgün metriğin matematiksel formülü, kullanım amacı, veri gereksinimleri, sınırları ve yorumlama yöntemi açıkça tanımlanmalıdır.

Tüm metrikler ortak ve merkezi bir metrik katmanı üzerinden yönetilmeli, uygulamanın farklı bölümlerinde aynı metriğin farklı sonuçlar üretmesi engellenmelidir.

Reklam × ürün gibi birleşik metriklerde hesaplama seviyesi (sipariş veya sipariş kalemi), pay ve payda, ilişki kanıtı, atıf penceresi ve modeli, para birimi, tarih, gelir ve gider dağıtım kuralı ile metriklerin toplanabilirliği tanımlanmalıdır. Veri eksikliği veya belirsiz ilişki sıfır satış ya da kesin reklam etkisi olarak yorumlanmamalıdır.

## 17. Müşteri analizi ve segmentasyon

Projeye uygunluğu ve veri işleme gereksinimleri değerlendirilerek müşteri analizi ve segmentasyon sistemi geliştirilebilmelidir.

- Yeni ve mevcut müşteriler
- En çok harcama yapan müşteriler
- En kârlı müşteriler
- Tekrar satın alma oranı
- Satın alma sıklığı
- Ortalama müşteri harcaması
- Müşteri yaşam boyu değeri
- Müşteri edinme maliyeti
- RFM analizi
- Cohort analizi
- Müşteri kaybı analizi
- İndirim odaklı müşteriler
- Organik müşteriler
- Reklamla kazanılan müşteriler
- Satış kanalı bazlı müşteri segmentleri

Farklı satış kanallarında bulunan aynı müşterinin, gerekli izinler ve veri koruma kuralları doğrultusunda ortak bir müşteri kimliğiyle ilişkilendirilmesi değerlendirilebilmelidir.

Müşterinin oluşturduğu ciro ile işletmeye sağladığı gerçek kârlılık birbirinden ayrılmalıdır.

## 18. Birlikte satın alma ve ürün ilişkilendirme analizleri

Platform sipariş verileri üzerinden hangi ürünlerin birlikte satın alındığını analiz edebilmelidir.

Bu analiz yalnızca birlikte satın alma sayısını göstermekle sınırlı olmamalıdır.

Aşağıdaki ayrımlar, gerekli veriler mevcut olduğu ölçüde yapılabilmelidir:

- Doğal olarak birlikte satın alınan ürünler
- Kampanya nedeniyle birlikte satın alınan ürünler
- Kupon nedeniyle birlikte satın alınan ürünler
- Bundle ürün satışları
- Upsell ve cross-sell kaynaklı satışlar
- Reklam veya diğer pazarlama faaliyetleriyle ilişkilendirilen satışlar

Destek, güven ve lift gibi ürün ilişkilendirme metrikleri ile birlikte satın alma davranışları analiz edilebilir.

Bu veriler üzerinden kârlı ürün kombinasyonları, yeni kampanya fırsatları, bundle önerileri, cross-sell fırsatları ve katalog geliştirme önerileri oluşturulabilmelidir.

Yeterli veri bulunmadığında satın alma nedeni hakkında kesin çıkarımlar yapılmamalıdır.

## 19. Gelişmiş filtreleme ve özel rapor oluşturucu

Platform genelindeki raporlama ve analiz sistemi ortak bir filtreleme ve koşul altyapısına sahip olmalıdır.

Kullanıcılar kendi özel raporlarını, dashboard ekranlarını ve analiz görünümlerini oluşturabilmelidir.

Sistem aşağıdaki özellikleri destekleyebilmelidir:

- Birden fazla filtre
- İç içe koşul grupları
- AND / OR mantığı
- Sayısal karşılaştırmalar
- Tarih ve zaman koşulları
- Ürün, müşteri ve kanal bazlı filtreleme
- Metrik bazlı filtreleme
- Özel hesaplanmış metrikler
- Gruplama ve sıralama
- Farklı veri boyutlarının karşılaştırılması
- Pivot benzeri analizler
- Tablo ve grafik görünümleri
- Grafik türü ve veri boyutu seçimi
- Koşul oluşturucu ve karşılaştırma kuralları
- Özel tablo düzenleri
- Kaydedilebilir analizler
- Drill-down ve drill-through
- Kaydedilebilir filtreler
- Kaydedilebilir raporlar
- Kaydedilebilir dashboard görünümleri
- Rapor ve dashboard paylaşımı
- Yetkilendirilmiş veri dışa aktarımı

Özel rapor sistemi, kullanıcıların teknik bilgiye ihtiyaç duymadan kendi iş ihtiyaçlarına uygun analiz ekranları oluşturabilmelerini sağlamalıdır.

Raporlama yetenekleri geliştirilirken performans, veri güvenliği ve tenant izolasyonu korunmalıdır.

## 20. Merkezi dashboard ve çoklu satış kanalı yönetimi

Kullanıcı birden fazla mağaza, marka, işletme veya satış kanalını aynı platform içerisinden yönetebilmeli ve analiz edebilmelidir.

Kullanıcı aşağıdaki seviyeler arasında geçiş yapabilmelidir:

- İşletme geneli
- Marka
- Mağaza
- Satış kanalı
- Ülke
- Ürün
- Kategori
- Kampanya
- Müşteri segmenti

Dashboard ekranları ihtiyaca göre genel performans, finans, ürün, pazarlama, müşteri ve operasyon odaklı farklı görünümler sunabilmelidir.

Kullanıcı kendi dashboard'unu oluşturabilmeli, bileşenleri düzenleyebilmeli ve filtrelerini kaydedebilmelidir.

Özet ekranlarında gösterilen metrikler, ilgili ayrıntılı raporlar ve kaynak işlemlerle ilişkilendirilebilmelidir.

## 21. Veri doğruluğu, kaynak güvenilirliği ve denetlenebilirlik

Platformun en önemli değerlerinden biri kullanıcıya güvenilir ve açıklanabilir sonuçlar sunması olmalıdır.

Bu nedenle her verinin aşağıdaki bilgileri gerektiğinde erişilebilir olmalıdır:

- Veri kaynağı
- Kaynak kayıt kimliği
- Son senkronizasyon zamanı
- Verinin geçerlilik tarihi
- Manuel veya otomatik oluşturulma durumu
- Tahmini veya kesinleşmiş olma durumu
- Veri kalitesi ve eksiklik durumu
- Hesaplama yöntemi
- Hesaplama versiyonu
- Düzeltme geçmişi
- Merkezi varlık veya olay kimliği
- Kaynaklar arası eşleştirme kararı ve güven düzeyi

Birden fazla kaynaktan gelen çelişkili veriler için kaynak önceliği ve çakışma çözümleme kuralları oluşturulmalıdır.

Tekilleştirme kararları, kaynak öncelikleri ve sonradan yapılan eşleştirme düzeltmeleri denetlenebilir olmalıdır.

Kullanıcı eksik maliyetleri, başarısız senkronizasyonları, eşleştirilemeyen ürünleri ve finansal tutarsızlıkları merkezi bir veri sağlığı ekranından takip edebilmelidir.

Sistem, bilmediği veya eksik olan bir değeri biliyormuş gibi göstermemelidir.

## 22. Global ürün altyapısı ve yerelleştirme

Platform ilk MVP aşamasından itibaren global kullanıma uygun şekilde tasarlanmalıdır.

- Çoklu dil desteği
- Çoklu para birimi
- Ülke bazlı vergi yapılandırmaları
- Saat dilimi desteği
- Yerel tarih ve saat biçimleri
- Yerel sayı ve para birimi biçimleri
- Ülke bazlı entegrasyonlar
- Bölgesel özellik farklılıkları
- Çevrilebilir sistem metinleri
- Gerektiğinde sağdan sola dil desteğine uygun altyapı

Ülkeye özgü kurallar çekirdek sistem içerisine kontrolsüz şekilde gömülmemeli, yapılandırılabilir veya uygun adapter ve politika mekanizmalarıyla yönetilmelidir.

## 23. Gelişmiş onboarding sistemi

Platform ilk kullanımdan itibaren kapsamlı ve dinamik bir onboarding sistemine sahip olmalıdır.

Onboarding sistemi sonradan eklenen basit bir tanıtım ekranı olarak değil, bağımsız ve genişletilebilir bir ürün bileşeni olarak tasarlanmalıdır.

Onboarding aşamasında kullanıcıdan gerekli olduğu ölçüde aşağıdaki bilgiler alınabilir:

- İşletme ve organizasyon bilgileri
- Faaliyet gösterilen ülkeler
- Ana para birimi
- Satış kanalları
- E-ticaret altyapıları
- Pazaryerleri
- Ödeme sağlayıcıları
- Reklam platformları
- Vergi ve maliyet yapılandırmaları
- İşletmenin raporlama ihtiyaçları

Onboarding kullanıcının seçtiği satış kanallarına, sektörüne ve işletme yapısına göre dinamik olarak şekillenebilmelidir.

İlk veri senkronizasyonu, ürün eşleştirmeleri, eksik maliyetlerin tespiti ve finansal veri hazırlığı bu süreçle ilişkilendirilebilmelidir.

Kullanıcı onboarding sürecini yarıda bırakabilmeli ve daha sonra kaldığı yerden devam edebilmelidir.

## 24. Akıllı bildirimler, anomaliler ve karar destek sistemi

Platform yalnızca geçmiş verileri gösteren pasif bir raporlama sistemi olmamalıdır.

Gerekli veri yeterliliği sağlandığında aşağıdaki durumları tespit edebilen bir karar destek altyapısı geliştirilebilmelidir:

- Ani kârlılık düşüşleri
- Zararına gerçekleşen satışlar
- Beklenmeyen komisyon artışları
- Ürün maliyeti artışları
- Reklam verimliliği düşüşleri
- Olağan dışı iade oranları
- Eksik tahsilatlar
- Finansal mutabakat farklılıkları
- Veri senkronizasyon hataları
- Satış performansındaki anomaliler
- Potansiyel kampanya fırsatları
- Kârlı ürün kombinasyonları
- Fiyatlandırma fırsatları

Kullanıcı kendi koşullarını ve bildirim kurallarını oluşturabilmelidir.

Gelecekte tahmine dayalı analizler, senaryo simülasyonları, satış tahminleri ve yapay zekâ destekli ticari içgörüler değerlendirilebilir.

Ancak bu yetenekler çekirdek finansal doğruluğun önüne geçmemeli ve sistemin çalışması zorunlu bir yapay zekâ sağlayıcısına bağımlı olmamalıdır.

## 25. Kullanıcı deneyimi ve tasarım sistemi

Uygulama modern, profesyonel, sade, hızlı, erişilebilir ve veri yoğun ekranlarda yüksek kullanılabilirlik sağlayan bir kullanıcı deneyimine sahip olmalıdır.

Tüm uygulama genelinde ortak bir tasarım sistemi oluşturulmalıdır.

shadcn/ui gibi bileşen sistemleri değerlendirilebilir. Ancak herhangi bir kütüphane veya bileşen sistemi zorunlu kabul edilmemelidir.

Her kullanım alanı için performans, erişilebilirlik, bakım kolaylığı, kullanıcı deneyimi, özelleştirilebilirlik ve uzun vadeli sürdürülebilirlik açısından en uygun çözüm seçilmelidir.

Gereksiz bağımlılıklar, ağır bileşenler, işlevsiz animasyonlar ve kullanıcı deneyimini olumsuz etkileyen karmaşık tasarımlardan kaçınılmalıdır.

Gerektiğinde projeye özgü bileşenler geliştirilmelidir.

## 26. Enterprise mimari ve mühendislik prensipleri

Proje sıfırdan geliştirileceği için mimari kararlar mevcut veya önceden seçilmiş bir teknoloji yığınına bağlı kalmadan verilmelidir.

Sistemin temel mühendislik prensipleri aşağıdaki şekilde olmalıdır:

- Modüler mimari
- Açık ve tanımlı domain sınırları
- Kontrollü bileşen bağımlılıkları
- Güçlü tenant izolasyonu
- Kontrollü ortak kaynak kullanımı
- Merkezi finansal hesaplama motoru
- Merkezi metrik ve semantik katman
- Sağlayıcıdan bağımsız entegrasyon sözleşmeleri
- Gerekli alanlarda adapter ve abstraction mekanizmaları
- Minimum ve gerekçelendirilmiş dış bağımlılık
- Veri bütünlüğü ve finansal tutarlılık
- Ölçeklenebilirlik
- Yüksek gözlemlenebilirlik
- Hata toleransı
- Güvenli varsayılan yapılandırmalar
- Otomatik test edilebilirlik
- Geriye dönük uyumluluk
- Kontrollü veri ve şema migrasyonları
- Sürümleme
- Dokümantasyon odaklı geliştirme

Finansal hesaplamalarda kayan nokta kaynaklı hassasiyet hatalarını önleyecek uygun sayısal veri tipleri ve yuvarlama politikaları kullanılmalıdır.

Her modülün hangi veriye sahip olduğu, hangi veriye erişebildiği, hangi bileşenlerden izole olduğu ve hangi kaynakları ortak kullandığı açıkça tanımlanmalıdır.

Mikroservis, modüler monolit, event-driven mimari veya diğer mimari yaklaşımlar ihtiyaçlar ve teknik kanıtlar üzerinden değerlendirilmelidir. Herhangi bir yaklaşım başlangıçtan itibaren zorunlu kabul edilmemelidir.

Enterprise mimari gereksiz mühendislik karmaşıklığı anlamına gelmemelidir.

## 27. Güvenlik, gizlilik ve organizasyon yönetimi

Platform birden fazla işletmenin hassas ticari ve finansal verilerini işleyeceği için güvenlik temel bir mimari gereksinim olmalıdır.

- Organizasyon ve çalışma alanı yönetimi
- Multi-tenant izolasyonu
- Rol tabanlı ve gerektiğinde daha ayrıntılı yetkilendirme
- Kullanıcı ve ekip yönetimi
- Mağaza ve kanal bazlı erişim izinleri
- Finansal veri erişim kontrolü
- Güvenli kimlik doğrulama
- Çok faktörlü kimlik doğrulama desteği
- Güvenli entegrasyon kimlik bilgisi yönetimi
- API erişim kontrolü
- Denetim kayıtları
- Veri şifreleme
- Yedekleme ve felaket kurtarma
- Veri saklama ve silme politikaları
- Veri taşınabilirliği
- Kişisel veri minimizasyonu
- KVKK, GDPR ve ilgili bölgesel gereksinimlere uyum için gerekli mekanizmalar

Entegrasyonların yalnızca gerekli yetkileri talep etmesi ve mümkün olan durumlarda salt okunur erişimle çalışması tercih edilmelidir.

Ödeme entegrasyonlarında gereksiz hassas kart veya ödeme bilgilerinin saklanmasından kaçınılmalıdır.

Bir işletmenin verileri hiçbir koşulda yetkisiz başka bir işletmeye erişilebilir olmamalıdır.

## 28. Performans ve operasyonel sürdürülebilirlik

Platform zamanla yüksek miktarda ürün, sipariş, müşteri, reklam ve finansal veri işleyebilecek şekilde tasarlanmalıdır.

Veri aktarımı, senkronizasyon, finansal hesaplama ve raporlama süreçlerinin birbirlerini kontrolsüz şekilde bloke etmemeleri sağlanmalıdır.

Büyük veri aktarımları, arka plan görevleri, yeniden hesaplamalar, rapor sorguları ve entegrasyon limitleri ayrı ayrı değerlendirilmelidir.

Sistem performansı ölçülebilir hedefler üzerinden yönetilmelidir.

Üretim ortamında hata takibi, log yönetimi, metrikler, dağıtık izleme gerektiğinde tracing, kaynak tüketimi takibi ve sistem sağlığı gözlemlenebilir olmalıdır.

Altyapı ve sağlayıcı maliyetleri de mimari kararların bir parçası olarak değerlendirilmelidir.

## 29. MVP ve geliştirme stratejisi

Projenin tamamı uzun vadeli bir ürün vizyonu olarak değerlendirilmelidir.

MVP aşaması global kullanıma ve gelecekte enterprise seviyesinde genişlemeye uygun bir temel oluşturmalıdır. Ancak tüm entegrasyonların, raporların, metriklerin ve ileri seviye özelliklerin ilk sürümde geliştirilmesi zorunlu olmamalıdır.

Öncelik aşağıdaki çekirdek yeteneklerin doğru ve güvenilir şekilde çalışması olmalıdır:

- Organizasyon ve kullanıcı altyapısı
- Merkezi veri modeli
- Kaynaklar arası olay kimliği, idempotent tekilleştirme ve mutabakat
- Entegrasyon altyapısı
- Seçilen öncelikli satış kanalı entegrasyonları
- Ürün ve sipariş senkronizasyonu
- Ürün eşleştirme sistemi
- Zamansal maliyet yönetimi
- Vergi ve para birimi altyapısı
- Finansal hesaplama motoru
- Ödeme, tahsilat, iade ve geri ödeme olaylarının ayrıştırılması
- Temel reklam gideri entegrasyonu
- Merkezi metrik sistemi
- Temel kârlılık ve satış raporları
- Veri doğruluğu ve denetim mekanizmaları
- Onboarding altyapısı
- Güvenlik ve tenant izolasyonu

İleri seviye özellikler çekirdek sistem üzerinde kontrollü ve aşamalı şekilde geliştirilmelidir.

MVP, seçilen satış ve ödeme akışlarını veri kaynağından güvenilir finansal sonuca kadar birlikte işleyebilen genişletilebilir bir çekirdek ekosistem olarak tanımlanmalıdır. Kesin kapsam, dokümandaki örnek listelerle sınırlandırılmadan ürün keşfi, gerçek veri erişimi ve doğrulama sonuçlarına göre belirlenmelidir.

## 30. Projenin kapsam sınırları ve nihai hedefi

Platform öncelikli olarak bir e-ticaret sitesi oluşturucu, ERP, CRM, muhasebe programı, sipariş operasyon sistemi veya reklam yönetim aracı olarak konumlandırılmamalıdır.

Bu sistemlerin verilerini birleştiren, doğrulayan, analiz eden ve işletmenin ticari kararlarını destekleyen bağımsız bir merkezi zekâ katmanı olmalıdır.

İleride eklenebilecek operasyonel özellikler ürün vizyonuna, gerçek kullanıcı ihtiyaçlarına ve mimari uygunluğa göre ayrıca değerlendirilmelidir.

Nihai hedef, işletmenin farklı platformlara dağılmış verilerini tek bir güvenilir sistemde birleştirerek aşağıdaki sorulara cevap verebilmektir:

- Gerçekte ne kadar kazanıyorum?
- Hangi ürünlerden ne kadar kâr ediyorum?
- Hangi satış kanalım daha verimli?
- Hangi ürünler veya kampanyalar zarar ettiriyor?
- Reklamlardan sonra ne kadar kazancım kalıyor?
- Hangi giderler kârlılığımı düşürüyor?
- Hangi müşteriler işletmem için daha değerli?
- Hangi fiyatlandırma ve indirim stratejileri daha kârlı?
- Hangi ürünler birlikte satılabilir?
- İşletmemin büyümesini hangi faktörler sınırlandırıyor?
- Hangi alanlarda iyileştirme yapmalıyım?

Platform yalnızca **ne olduğunu** değil, verilerin izin verdiği ölçüde **neden olduğunu, işletmeyi nasıl etkilediğini ve hangi aksiyonların değerlendirilebileceğini** açıklayabilmelidir.

Tüm geliştirme kararlarında doğruluk, güvenilirlik, sürdürülebilirlik, kullanıcı deneyimi, performans ve uzun vadeli genişletilebilirlik temel öncelikler olmalıdır.

