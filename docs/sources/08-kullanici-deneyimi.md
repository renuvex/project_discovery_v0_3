# Advanced UI/UX, Contextual Knowledge & Explainable Intelligence Experience

## 163. Enterprise kullanıcı deneyimi vizyonu

Platformun kullanıcı deneyimi, sistemin arka planındaki bilimsel, matematiksel, finansal ve mimari karmaşıklığı kullanıcıya doğrudan yansıtmamalıdır.

Sistem arka planda son derece gelişmiş hesaplamalar gerçekleştirebilir; ancak kullanıcı arayüzü hızlı, anlaşılır, sezgisel, profesyonel, tutarlı ve kolay kullanılabilir olmalıdır.

Kullanıcının platformdan yararlanabilmesi için matematikçi, veri bilimci, ekonomist, yazılım mühendisi veya profesyonel analist olması gerekmemelidir.

Bununla birlikte ileri seviye kullanıcılar ihtiyaç duyduklarında hesaplamaların bilimsel ve teknik ayrıntılarına erişebilmelidir.

Temel amaç karmaşıklığı ortadan kaldırmak değil, doğru seviyede ve doğru zamanda sunmaktır.

## 164. Progressive Disclosure Architecture

Platform genelinde aşamalı bilgi sunumu prensibi uygulanmalıdır.

Kullanıcılara ihtiyaç duydukları bilginin tamamı aynı anda gösterilmemelidir.

Araştırılabilecek bilgi seviyeleri:

- Temel bilgi: Metrik adı ve sonuç.
- Kısa açıklama: Tooltip veya bilgi ikonu.
- Bağlamsal açıklama: Popover veya kısa bilgi kartı.
- Detaylı açıklama: Contextual Knowledge Drawer.
- Hesaplama ayrıntıları: Formüller, değişkenler ve hesaplama girdileri.
- Bilimsel açıklama: Metodoloji, varsayımlar ve sınırlamalar.
- Teknik açıklama: Veri kaynakları, hesaplama bağımlılıkları ve model versiyonları.
- Araştırma seviyesi: Akademik çalışmalar, doğrulama raporları ve deney sonuçları.

Her bileşen için bütün bilgi seviyelerinin bulunması zorunlu olmamalıdır.

Bilgi derinliği ilgili bileşenin karmaşıklığına, önemine ve kullanıcı ihtiyacına göre belirlenmelidir.

## 165. Contextual Information System

Uygulamanın gerekli alanlarında bağlama uygun bilgi ikonları, tooltip'ler, açıklama kartları ve yardım mekanizmaları kullanılmalıdır.

Bilgilendirme gereken alanlar:

- Metrikler
- KPI kartları
- Matematiksel indikatörler
- Grafikler
- Tablolar
- Tablo sütunları
- Filtreler
- Koşullar
- Formüller
- Finansal hesaplamalar
- Vergi alanları
- Gider tanımları
- Entegrasyon ayarları
- Veri kaynakları
- Model sonuçları
- Bilimsel analizler
- Matrisler
- Tahminler
- Risk göstergeleri
- Anomaliler
- Optimizasyon önerileri
- Onboarding
- Yetkilendirme
- Abonelik ve kullanım limitleri
- Veri kalitesi durumları

Bilgi ikonları kullanım bağlamına göre farklı anlamlar taşımalıdır.

Information, Help, Warning, Error ve Scientific Evidence gibi durumlar birbirinden görsel ve anlamsal olarak ayrılmalıdır.

Her bileşene gereksiz bilgi ikonu eklenmemelidir.

## 166. Tooltip Design System

Tooltip'ler ortak bir tasarım ve etkileşim standardına sahip olmalıdır.

Tooltip'in temel amacı kısa ve bağlamsal bilgi vermektir.

Aşağıdaki konular tasarım sistemi içerisinde tanımlanmalıdır:

- Açılma ve kapanma davranışı
- Hover gecikmesi
- Klavye ile erişim
- Dokunmatik ekran davranışı
- Ekran sınırlarına göre otomatik konumlandırma
- Tooltip yerleşimi
- Maksimum içerik genişliği
- Tipografi
- Kontrast
- Katman ve z-index yönetimi
- Görsel tutarlılık
- Responsive davranış
- Erişilebilirlik
- Reduced motion desteği

Tooltip'ler uzun dokümantasyon metinleriyle doldurulmamalıdır.

Etkileşim gerektiren bağlantılar, butonlar veya ayrıntılı içerikler için uygun popover, drawer veya diğer bileşenler tercih edilmelidir.

Önemli ve kullanıcı tarafından bilinmesi zorunlu bilgiler yalnızca tooltip içerisinde gizlenmemelidir.

## 167. Contextual Knowledge Drawer

Platformda gerekli durumlarda ekranın sağ tarafından açılabilen gelişmiş bir bağlamsal bilgi paneli tasarlanmalıdır.

Kullanıcı bilgi ikonuna, metrik adına, grafik öğesine, model sonucuna veya ilgili yardım alanına tıkladığında mevcut çalışma bağlamını kaybetmeden ayrıntılı bilgiye erişebilmelidir.

Bilgi paneli uygun durumlarda aşağıdaki bölümleri içerebilir:

- Genel açıklama
- İşletme açısından önemi
- Nasıl yorumlanacağı
- Formül
- Matematiksel değişkenler
- Hesaplamada kullanılan gerçek değerler
- Veri kaynakları
- Hesaplama örnekleri
- İlgili metrikler
- Bağlı indikatörler
- Bağlı matrisler
- Varsayımlar
- Veri yeterlilik koşulları
- Bilimsel geçerlilik koşulları
- Belirsizlikler
- Sınırlamalar
- Model versiyonu
- Bilimsel kaynaklar
- İlgili akademik araştırmalar
- Sık yapılan yorumlama hataları
- Potansiyel aksiyonlar

Panel kullanıcının mevcut sayfasındaki filtreleri, tarih aralığını, ülkeyi, markayı, ürünü ve diğer ilgili analiz bağlamlarını dikkate alabilmelidir.

Bir metrik genel olarak açıklanırken kullanıcının mevcut verilerindeki karşılığı da uygun durumlarda gösterilebilmelidir.

Drawer her ekranda zorunlu olarak kullanılmamalıdır. Mobil cihazlarda bottom sheet, tam ekran bilgi görünümü veya daha uygun responsive etkileşim biçimleri değerlendirilebilmelidir.

## 168. Explainable Metrics & Explainable Intelligence

Platform tarafından üretilen sonuçlar mümkün olduğu ölçüde açıklanabilir olmalıdır.

Kullanıcı yalnızca nihai metriği değil, bu sonucun nasıl oluştuğunu anlayabilmelidir.

Açıklanabilirlik sistemi aşağıdaki sorulara cevap verebilmelidir:

- Bu metrik nedir?
- Neden gösteriliyor?
- Nasıl hesaplandı?
- Hangi veriler kullanıldı?
- Hangi dönem değerlendirildi?
- Hangi formül kullanıldı?
- Hangi maliyetler dahil edildi?
- Hangi maliyetler hariç bırakıldı?
- Bu sonuç kesin mi, tahmini mi?
- Veri kalitesi yeterli mi?
- Model neden etkinleştirildi?
- Bu sonuç neden değişti?
- Hangi faktörler değişime katkı sağladı?
- Bu sonuç işletmem açısından neden önemli?
- Sonuç hangi koşullarda yanıltıcı olabilir?
- Hangi bilimsel araştırmalara dayanıyor?

Her açıklamanın yapay zekâ tarafından üretilmesi zorunlu olmamalıdır.

Deterministik hesaplama açıklamaları doğrudan formül, veri ve hesaplama kayıtlarından oluşturulabilmelidir.

Yapay zekâ gerektiğinde bu doğrulanmış bilgileri daha anlaşılır şekilde sunmak için kullanılabilir.

## 169. Interactive Formula & Calculation Explorer

Platformun karmaşık finansal ve bilimsel hesaplamaları için etkileşimli bir hesaplama inceleme sistemi araştırılmalıdır.

Kullanıcı gerekli yetkiye sahip olduğunda:

- Formülü görüntüleyebilmeli.
- Formüldeki değişkenleri inceleyebilmeli.
- Gerçek hesaplama değerlerini görebilmeli.
- Ara hesaplamaları takip edebilmeli.
- Sonucun hangi aşamalardan oluştuğunu anlayabilmeli.
- İlgili giderleri ayrı ayrı inceleyebilmeli.
- Vergi ve para birimi dönüşümlerini görüntüleyebilmeli.
- Yuvarlama farklarını anlayabilmeli.
- Hesaplamanın bağlı olduğu diğer metrikleri keşfedebilmeli.
- Kaynak siparişlere veya finansal olaylara ulaşabilmeli.

Örneğin bir siparişin katkı payı gösterildiğinde kullanıcı ilgili satış tutarı, ürün maliyeti, komisyon, ödeme gideri, kargo gideri, reklam dağıtımı ve diğer hesaplama bileşenlerini inceleyebilmelidir.

Hesaplama önizleme ve simülasyon işlemleri gerçek finansal kayıtları değiştirmemelidir.

## 170. Scientific Model Explainability

Bilimsel modeller, indikatörler, tahminler ve optimizasyon algoritmaları için uygun açıklanabilirlik mekanizmaları geliştirilmelidir.

Kullanıcı gerektiğinde aşağıdaki bilgileri inceleyebilmelidir:

- Modelin çalışma amacı
- Kullanılan matematiksel yöntem
- Kullanılan veri kapsamı
- Veri geçmişi
- Örneklem yeterliliği
- Modelin varsayımları
- Geçerlilik alanı
- Modelin eğitim veya kalibrasyon tarihi
- Doğrulama sonuçları
- Tahmin performansı
- Belirsizlik aralıkları
- Model riskleri
- Alternatif açıklamalar
- Modelin hangi koşullarda çalışmadığı
- Model versiyonu
- İlgili bilimsel kaynaklar

Model çıktıları kesin finansal kayıtlarla aynı görsel veya anlamsal kategoride gösterilmemelidir.

Gözlemlenmiş veri, tahmin, hipotez, korelasyon, nedensel tahmin ve optimizasyon önerileri açıkça ayrılmalıdır.

## 171. Adaptive Help & Knowledge Experience

Bilgilendirme sistemi her kullanıcıya aynı miktarda ve aynı seviyede bilgi göstermek zorunda olmamalıdır.

Kullanıcının tercihleri, deneyim seviyesi, mevcut görevleri ve analiz ihtiyaçları doğrultusunda uygun bilgi derinliği sunulabilmelidir.

Kavramsal kullanım görünümleri:

- Essential View
- Business View
- Professional View
- Analyst View
- Scientific View
- Developer View

Bu görünümler ayrı abonelik paketleri veya farklı veri doğruluğu seviyeleri olarak kabul edilmemelidir.

Kullanıcı istediği bilgi derinliğine geçebilmelidir.

Yeni kullanıcılar için temel açıklamalar ve rehberlik ön plana çıkabilirken deneyimli kullanıcılar daha yoğun analitik ekranları tercih edebilmelidir.

Sistem kullanıcıyı gereksiz yere otomatik olarak belirli bir bilgi seviyesine kilitlememelidir.

## 172. Explainable Intelligence Activation

Adaptive Intelligence Orchestration sistemi tarafından bir metrik, model veya indikatör etkinleştirildiğinde, sınırlandırıldığında veya devre dışı bırakıldığında kullanıcı gerektiğinde bunun nedenini anlayabilmelidir.

Örneğin:

- Yeterli tarihsel veri bulunmuyor.
- İlgili reklam entegrasyonu henüz bağlanmamış.
- Modelin istatistiksel koşulları karşılanmıyor.
- İlgili ürün için yeterli gözlem bulunmuyor.
- Model işletmenin faaliyet alanına uygun değil.
- Veri sağlayıcısının son güncellemesi gecikmiş.
- Model yeniden kalibrasyon aşamasında.
- Potansiyel ekonomik etki analiz eşiğinin altında.

Sistem yalnızca özelliği gizlemek veya kullanılamıyor olarak göstermek yerine, gerekli durumlarda kullanılamama nedenini açıklayabilmelidir.

Uygun olduğunda kullanıcıya özelliğin kullanılabilir hale gelmesi için gereken koşullar gösterilmelidir.

Bilimsel olarak kullanılamayan bir özellik yalnızca abonelik yükseltmesiyle geçerli hale gelebilecekmiş gibi sunulmamalıdır.

## 173. Context-Aware Insight Presentation

Sistem tarafından oluşturulan ticari ve bilimsel içgörüler kullanıcının bulunduğu ekran ve analiz bağlamına göre sunulmalıdır.

Örneğin ürün detay ekranında ilgili ürünün kârlılığını etkileyen faktörler, reklam ekranında reklam verimliliğine ilişkin bulgular ve ülke analizinde bölgesel ticari etkiler gösterilebilir.

İlgisiz global gelişmeler veya düşük değerli öneriler her ekrana yerleştirilmemelidir.

İçgörülerin sunumunda aşağıdaki faktörler değerlendirilebilir:

- Ticari etki
- Önem derecesi
- Aciliyet
- Kanıt seviyesi
- Veri güncelliği
- Uygulanabilirlik
- Kullanıcının mevcut görevi
- İlgili ürün veya satış kanalı
- Potansiyel finansal sonuç

Kullanıcı bir içgörünün neden kendisine gösterildiğini anlayabilmelidir.

## 174. Universal Knowledge & Help Infrastructure

Uygulama içerisindeki bilgi sistemleri birbirinden bağımsız ve mükerrer içeriklerle oluşturulmamalıdır.

Merkezi bir Knowledge Infrastructure değerlendirilmelidir.

Bu altyapı aşağıdaki sistemlerle ilişkilendirilebilmelidir:

- Metric Registry
- Formula Registry
- Model Registry
- Indicator Registry
- Matrix Registry
- Integration Registry
- Capability Registry
- Scientific Knowledge Base
- Engineering Knowledge Base
- Evidence Registry
- Glossary
- Business Rule Registry
- UI Component Registry
- User Documentation

Bir metriğin formülü değiştiğinde ilgili tooltip, bilgi paneli, hesaplama açıklaması ve kullanıcı dokümantasyonu eski veya çelişkili bilgiler göstermemelidir.

Mümkün olduğu ölçüde bilgi içerikleri merkezi ve sürümlenebilir tanımlardan üretilmelidir.

Mühendislik dokümantasyonu ile kullanıcıya sunulan açıklamalar farklı hedef kitlelere uygun olmalıdır. Ancak temel anlamları ve iş kuralları birbiriyle çelişmemelidir.

## 175. In-Product Knowledge Search

Kullanıcılar uygulama içerisinde ihtiyaç duydukları kavramları, metrikleri, formülleri, özellikleri ve yardım içeriklerini arayabilmelidir.

Araştırılabilecek özellikler:

- Global knowledge search
- Command palette
- Metric discovery
- Formula discovery
- Integration discovery
- Glossary search
- Contextual documentation search
- Keyboard shortcuts
- İlgili içerik önerileri
- Yetkilendirilmiş doğal dilde arama

Arama sonuçları yalnızca anahtar kelime eşleşmesine değil, gerektiğinde kavramsal ve anlamsal ilişkilere de dayanabilmelidir.

Bununla birlikte semantik arama için belirli bir yapay zekâ veya vector database teknolojisi zorunlu kabul edilmemelidir.

## 176. Interactive Onboarding & Guided Learning

Onboarding yalnızca ilk kayıt aşamasındaki kurulum süreciyle sınırlı olmamalıdır.

Kullanıcı yeni bir özellik, entegrasyon, rapor, matris veya analiz yöntemi kullanmaya başladığında bağlamsal rehberlik sunulabilmelidir.

Potansiyel yetenekler:

- Guided tours
- Contextual walkthroughs
- Interactive product education
- Özellik tanıtımları
- Örnek analizler
- Demo veri setleri
- Entegrasyon kurulum rehberleri
- Metrik açıklamaları
- İlk kullanım önerileri
- Kontrol listeleri
- Sandbox çalışma alanları

Rehberlik zorlayıcı, tekrarlayan veya kullanıcı iş akışını engelleyen bir yapıya dönüşmemelidir.

Kullanıcı rehberliği kapatabilmeli ve daha sonra tekrar erişebilmelidir.

## 177. Advanced Data Visualization Design System

Platformdaki grafikler ve veri görselleştirmeleri yalnızca estetik amaçla oluşturulmamalıdır.

Her görselleştirme veri yapısına, kullanıcının analiz amacına ve bilimsel doğruluk gereksinimlerine uygun olmalıdır.

Araştırılabilecek görselleştirme türleri:

- Line chart
- Area chart
- Bar chart
- Waterfall chart
- Heatmap
- Scatter plot
- Box plot
- Distribution plot
- Funnel chart
- Sankey diagram
- Treemap
- Network graph
- Correlation matrix
- Geographic visualization
- Candlestick-inspired commercial indicators
- Forecast visualization
- Confidence interval visualization
- Scenario comparison
- Sensitivity visualization
- Pareto frontier
- Multi-axis visualization

Grafiklerde aşağıdaki konular dikkate alınmalıdır:

- Doğru ölçekler
- Ölçü birimleri
- Zaman aralıkları
- Veri boşlukları
- Belirsizlik gösterimi
- Eksenlerin yanıltıcı kullanılmaması
- Gerçek ve tahmini verilerin ayrılması
- Karşılaştırılabilir renk sistemleri
- Erişilebilirlik
- Veri yoğunluğu
- Responsive davranış
- Büyük veri hacimlerinde performans

Her veri için grafik kullanmak zorunlu olmamalıdır.

Tablo, metin, sayı, mikro grafik veya başka bir bileşen daha doğru bir deneyim sağlayabilir.

## 178. Context-Preserving Analytical Navigation

Kullanıcıların analizler arasında bağlamı kaybetmeden geçiş yapabilmeleri sağlanmalıdır.

Ortak analitik etkileşimler "Unified Analytical Interaction System" bölümünde tanımlanır. Bu bölüm, ekranlar arasında tarih aralığı, seçili ülke veya segment, metrik, filtreler ve karşılaştırma bağlamının korunmasına; deep link, geri dönüş ve gezinme geçmişine odaklanır.

Örneğin kullanıcı global satış grafiğindeki belirli bir ülkeye tıkladığında ilgili ülkenin ürün, reklam, müşteri ve kârlılık analizlerine mevcut tarih bağlamını koruyarak erişebilmelidir.

## 179. Component Semantics & Visual Language

Platform genelinde ortak bir görsel dil ve bileşen anlamlandırma sistemi oluşturulmalıdır.

Örneğin:

- Daire içerisinde bilgi ikonu: Bağlamsal açıklama.
- Daire içerisinde soru işareti: Yardım ve kullanım rehberliği.
- Uyarı ikonu: Dikkat gerektiren durum.
- Hata ikonu: Gerçekleşmiş hata veya geçersiz işlem.
- Bilimsel kaynak ikonu: Araştırma ve kanıt bilgileri.
- Hesaplama ikonu: Formül ve hesaplama detayları.
- Bağlantı ikonu: Veri kaynağı veya ilişkili analiz.
- Saat ikonu: Veri güncelliği veya zamansal bilgi.
- Kilit ikonu: Yetkilendirme veya erişim sınırı.

Bunlar kesinleşmiş ikon seçimleri değildir. UX araştırması ve erişilebilirlik değerlendirmesi sonucunda belirlenmelidir.

Aynı ikon uygulamanın farklı bölümlerinde çelişkili anlamlarda kullanılmamalıdır.

Anlam yalnızca renk veya ikon üzerinden aktarılmamalıdır.

## 180. Data Confidence & Status Design

Platformdaki verilerin güvenilirlik ve geçerlilik durumları ortak bir görsel ve anlamsal sistemle ifade edilmelidir.

Potansiyel durumlar:

- Verified
- Estimated
- Incomplete
- Pending reconciliation
- Delayed
- Outdated
- Experimental
- Insufficient data
- Statistically uncertain
- Unavailable
- Not applicable

Bu durumlar finansal veri, analitik veri, bilimsel model ve entegrasyon sistemlerinde uygun biçimde kullanılabilmelidir.

Güven seviyeleri keyfi puanlara dönüştürülmemelidir.

Bir modelin veri yeterliliği, istatistiksel güvenilirliği ve tahmin doğruluğu farklı kavramlar olarak korunmalıdır.

Kullanıcı ilgili durumun üzerine geldiğinde veya tıkladığında açıklama ve gerekçeye erişebilmelidir.

## 181. Contextual Error & Empty State Intelligence

Platformdaki hata, boş veri ve eksik veri durumları yalnızca genel sistem mesajlarıyla gösterilmemelidir.

Sistem ilgili durumun gerçek nedenini mümkün olduğu ölçüde açıklamalıdır.

Aşağıdaki durumlar birbirinden ayrılmalıdır:

- Henüz veri bulunmuyor.
- Gerçek değer sıfır.
- Veri kaynağı bağlı değil.
- Entegrasyon başarısız oldu.
- Kullanıcı gerekli erişim yetkisine sahip değil.
- Seçilen filtreler sonucu veri bulunamadı.
- Bilimsel hesaplama için veri yetersiz.
- İlgili model işletmeye uygun değil.
- Hesaplama devam ediyor.
- Veri kaynağı geçici olarak erişilemiyor.
- Sonuç henüz kesinleşmedi.

Bir alanın veri içermemesi otomatik olarak sıfır değer anlamına gelmemelidir.

Kullanıcı gerektiğinde ilgili problemi nasıl çözebileceğini veya hangi koşulların oluşmasını beklemesi gerektiğini anlayabilmelidir.

## 182. Contextual Help Performance

Bağlamsal yardım ve bilimsel açıklamalar, "Frontend & Analytics Performance Architecture" bölümündeki genel performans ilkelerine uygun sunulmalıdır.

Kullanılmayan bilgi panelleri ve ayrıntılı bilimsel açıklamalar başlangıç yüklemesine kontrolsüz şekilde dahil edilmemelidir.

Tooltip açılması her defasında gereksiz API çağrısı yapılmasını gerektirmemelidir.

Basit bilgi içerikleri uygun merkezi metadata ve önbellekleme yöntemleriyle sunulabilmelidir.

Detaylı formüller, veri dökümleri ve bilimsel açıklamalar ihtiyaç halinde yüklenebilmelidir.

## 183. Accessibility & Inclusive Interaction

Platformun kullanıcı deneyimi erişilebilirlik gereksinimlerini başlangıçtan itibaren dikkate almalıdır.

Aşağıdaki konular araştırılmalı ve doğrulanmalıdır:

- WCAG standartları
- Klavye navigasyonu
- Screen reader uyumluluğu
- Focus management
- Focus restoration
- Accessible names
- ARIA semantiği
- Renk kontrastı
- Dokunmatik etkileşim
- Reduced motion
- Zoom ve metin büyütme
- Responsive bileşenler
- Erişilebilir grafik alternatifleri
- Erişilebilir tablolar
- Matematiksel formüllerin erişilebilir sunumu

Hover etkileşimi tek erişim yöntemi olmamalıdır.

Kullanıcı bilgi ikonlarına klavye ve dokunmatik ekran üzerinden de erişebilmelidir.

Drawer ve diğer geçici arayüzlerin odak yönetimi, kapanma davranışı ve ekran okuyucu semantiği bileşenin gerçek çalışma biçimine uygun olmalıdır.

## 184. Globalized Knowledge & UX Localization

Platformun çoklu dil desteği yalnızca arayüz metinlerinin çevrilmesiyle sınırlı kalmamalıdır.

Aşağıdaki içerikler de yerelleştirilebilmelidir:

- Tooltip içerikleri
- Metrik açıklamaları
- Formül açıklamaları
- Finansal terminoloji
- Bilimsel model açıklamaları
- Yardım dokümanları
- Onboarding içerikleri
- Uyarılar
- Hata mesajları
- Öneriler
- Yerel vergi açıklamaları
- Ülkeye özgü entegrasyon rehberleri
- Grafik etiketleri
- Ölçü birimleri
- Para birimleri

Bilimsel ve finansal terimlerin farklı dillere çevrilmesi hesaplama anlamlarını değiştirmemelidir.

Ülkeye özgü bir kavramın diğer ülkelerde doğrudan eşdeğeri bulunmadığında uygun bağlamsal açıklamalar sunulmalıdır.

## 185. UX Research, Design Validation & Continuous Improvement

UI/UX kararları yalnızca geliştiricilerin veya agent'ların kişisel tasarım tercihleri üzerinden verilmemelidir.

Araştırılabilecek yöntemler:

- User research
- Usability testing
- Cognitive walkthrough
- Heuristic evaluation
- Information architecture testing
- Tree testing
- Card sorting
- Task completion analysis
- Time-on-task measurement
- Error rate measurement
- User comprehension testing
- Dashboard usability testing
- Data visualization research
- Accessibility audits
- A/B testing
- Design critique
- Design quality assurance

Özellikle finansal ve bilimsel analizlerde kullanıcının sonucu doğru anlayıp anlamadığı test edilmelidir.

Görsel olarak başarılı görünen ancak yanlış finansal yorumlara neden olan bir tasarım başarılı kabul edilmemelidir.

## 186. Open-Ended Design & Interaction Discovery

Bu dokümanda belirtilen tooltip, drawer, popover, dashboard, ikon ve diğer etkileşim örnekleri kesin veya zorunlu tasarım kararları olarak değerlendirilmemelidir.

Agent bağımsız olarak:

- Güncel UI/UX araştırmalarını incelemeli.
- Enterprise uygulamaların kullanıcı deneyimlerini araştırmalı.
- Finansal terminal ve ileri seviye analitik araçların başarılı tasarım yaklaşımlarını değerlendirmeli.
- Bilimsel veri görselleştirme yöntemlerini araştırmalı.
- Kullanıcıların karmaşık bilgileri nasıl daha kolay anlayabileceğini değerlendirmeli.
- Mevcut bileşenlerin yeterliliğini araştırmalı.
- Gerektiğinde kendi bileşen sistemlerimizi geliştirmeli.
- Gereksiz bağımlılıkları ve ağır tasarım çözümlerini elemelidir.
- Kullanıcı deneyimini iyileştirebilecek yeni etkileşim yöntemleri önermelidir.

shadcn/ui, Radix UI veya diğer bileşen ve tasarım sistemleri yalnızca uygunlukları doğrulandığında kullanılmalıdır.

Her bileşenin erişilebilirliği, performansı, bakım maliyeti, özelleştirilebilirliği ve uzun vadeli sürdürülebilirliği değerlendirilmelidir.

Belirli bir tasarım kütüphanesine gereksiz bağımlılık oluşturulmamalıdır.

Nihai hedef bilimsel olarak son derece gelişmiş bir sistemin, herhangi bir işletme sahibinin rahatlıkla kullanabileceği kadar anlaşılır; ileri seviye analistlerin ihtiyaçlarını karşılayabilecek kadar derin; enterprise kullanım için yeterince hızlı, erişilebilir ve güvenilir bir kullanıcı deneyimine sahip olmasıdır.

