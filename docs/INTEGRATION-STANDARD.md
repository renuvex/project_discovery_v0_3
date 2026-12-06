# API entegrasyonları ve aşamalı etkinleştirme standardı

[Merkez indeks](INDEX.md) · [Entegrasyon kaydı](INDEX.md) · [Karar kaydı](DECISION-REGISTER.md) · [Kaynak indeksi](SOURCE-INDEX.md)

## Onaylı ürün gereksinimi

Her seçilen harici API entegrasyonu için ayrı, sürümlenebilir bir entegrasyon belgesi tutulur. Entegrasyonların ve ürünün dışa açacağı API yeteneklerinin kapsamı aşama aşama etkinleştirilir. Alınacak alanlar, işlemler ve sınırlamalar sağlayıcı bazında doğrulanır; örnek sağlayıcı listesi destek taahhüdü sayılmaz. Bu gereksinim [D-016](DECISION-REGISTER.md) ile kaydedilmiştir. [D-002](DECISION-REGISTER.md) kapsamında ilk satış altyapısı ikas olarak seçilmiştir; diğer sağlayıcılar ve sıraları açıktır.

## Her entegrasyonun belgesi

Seçilen her sağlayıcı için `integrations/` altında [şablona](integrations/TEMPLATE.md) dayanan ayrı bir dosya açılır ve [entegrasyon kaydına](INDEX.md) eklenir. Belge aşağıdakileri açıkça ayırır:

- Resmî API dokümanıyla doğrulanmış yetenek, örnek kayıtla doğrulanmış davranış, hipotez ve bilinmeyen alan.
- Sağlayıcı hesabı, tenant, ülke, ortam, API sürümü, izin kapsamı ve veri kullanım hakkı.
- Endpoint/webhook ve işlemler: okuma, yazma, olay bildirimi, geçmişe dönük aktarım; desteklenmeyen işlemler.
- Kaynak nesnesi ve alanı → merkezi varlık/olay/alan eşlemesi; kimlik, zaman, para birimi, vergi, durum, granülerlik ve boş değer anlamı.
- Para biçimi ([D-032](DECISION-REGISTER.md#onaylı-kararlar)): sağlayıcı tutarı metin ondalık mı, kayan noktalı sayı mı, en küçük birim tam sayı mı gönderiyor; en küçük birimde sağlayıcının belgelediği basamak ve ISO 4217'den farklı olduğu para birimleri (kaynağıyla). Sağlayıcıya yazılıyorsa kabul ettiği hassasiyet sınırı (ondalık basamak/ölçek) ve sınırda kullanılacak yuvarlama politikası. [Para tipi sözleşmesi](platform/foundation/LOCALIZATION-AND-ACCESSIBILITY.md#para-sozlesmesi)
- Sipariş, sipariş kalemi, ürün, ödeme, iade, reklam, e-posta veya diğer olayların gerçek sağlayıcı anlamı ile platformdaki hesaplama anlamı.
- Sayfalama, artımlı senkronizasyon, webhook tekrarı, idempotency, gecikme, rate limit, retry, geri doldurma ve silme/erişim iptali davranışı.
- Aynı olayın başka entegrasyonda görülmesi halinde tekilleştirme, kaynak önceliği, çelişki çözümü ve mutabakat kuralları.
- Sağlayıcıya özgü manuel/otomatik kayıtlar, durum geçişleri ve olağan dışı olaylar; başka satış, fatura, ödeme veya lojistik kaynağıyla **gerçekten birlikte kullanılıyorsa** kapsama, tetikleyiciye, kimliğe ve geçerlilik dönemine göre ilişki kuralları. Karşı kaynak adının yokluğu zorunlu entegrasyon sayılmaz.
- Veri kalitesi, eksik alanlar, güvenlik/tenant izolasyonu, gözlemleme, hata durumları, test kanıtı, sürüm değişimi ve geri alma yolu.

Bir sağlayıcı reklam dönüşümü bildirdi diye merkezi sistem aynı sipariş gelirini ikinci kez oluşturmaz. Sipariş veya ürün düzeyindeki reklam ilişkisi, sağlayıcının gerçekten sunduğu kimlik ve kanıtlarla sınırlıdır; gözlenen ilişki, attribution ve tahmin ayrı tutulur. Eksik veya desteklenmeyen alanlar sıfır ya da doğrulanmış veri gibi sunulmaz.

Birden çok bağlantının tarih kapsamı, finansal girdilerin yeterliliği, ortak giderin kanal ilişkisi, kaynak ile manuel kural çatışması ve rapor uyarılarının ortak deneyimi [çoklu kaynak inceleme taslağında](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md) ele alınır. Bu taslak sağlayıcı sözleşmelerinin yerini almaz; önerilen gider dağıtımı, ekran durumu ve metrik kabulü gerçek kayıtlarla ayrıca kesinleştirilir.

**Uygulama/deneyim sözleşmesi adayı:** Ortak olay kimliği, zaman, köken, tekilleştirme ve metrik yeterliliği ilkeleri bütün sağlayıcılarda korunur; fatura, sevk, ödeme veya giderin **ne zaman ve hangi koşulla bekleneceği** tek bir evrensel akış değildir. Sağlayıcı sözleşmesi, gerçekten kurulan kaynak çifti ve işletmenin geçerli ayarları birlikte değerlendirilir. Kaynak API'sinden doğrulanan ayar, kullanıcının beyanı ve sistemin gözlemden çıkardığı aday ayrı kanıt düzeyleridir. Hiçbir muhasebe/e-fatura sağlayıcısı bağlantısı satış kanalı için varsayılan zorunluluk olmaz. Yeni/çözümlenemeyen olay ilgili metrikte sınıflandırılmamış veya incelemede kalır; sessizce gelir/gider üretilmez. Ayrıntılı senaryolar [§13 ortak yaşam döngüsü taslağındadır](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#13-kaynaklar-arası-sipariş-fatura-ve-gider-yaşam-döngüsü--inceleme-taslağı). Bu paragraf tekil finansal kuralı veya seçilmiş teknik motoru onaylamaz.

## Coğrafi alan eşleme sözleşmesi

Harita ve bölge raporları için ülke, şehir ve gerekiyorsa idari bölge/ilçe alanları sağlayıcıdan dinamik alınır. Her connector, kullanılan sorguyu, alan yolunu, izin kapsamını, kod/ad tipini, boş değer anlamını ve adresin ait olduğu nesneyi kaydeder. Sağlayıcının sipariş adresi, güncel müşteri profil adresi, fatura adresi ve oturum/IP konumu ayrı anlamlardır.

- Raporun kullanacağı adres türü açıkça tanımlanır. Sağlayıcı sunuyorsa ilgili siparişe bağlı adres alınır. Güncel müşteri adresi geçmiş siparişin adresini kendiliğinden değiştirmez. Alternatif kaynağa geçiş gerekiyorsa kural, gerekçe ve kaynak görünür olur.
- Ham sağlayıcı kodu/adı, sağlayıcı+mağaza+kayıt kimliği, adres türü, gözlem zamanı ve eşleme sürümü izlenir. Ülke/şehir için merkezi kimlik kullanılır. Sağlayıcıdaki `country` veya `city` alan adı tek başına veri tipi ve coğrafi düzeyi kanıtlamaz. Aynı adlar ülke ve gerektiğinde bölge kapsamında eşlenir.
- Kaynak alanı, izin eksikliği, boş/uygulanamaz değer, çözümlenemeyen eşleme ve harita geometrisi bulunamaması ayrı doğrulanır. Şehir bilgisi otomatik olarak işletmenin ülkesine, IP'ye veya kullanıcı diline göre tamamlanmaz.
- Adres düzeltmesi ve sonradan öğrenilen eşleme izlenebilir güncelleme olarak ele alınır. Tekrarlı okuma kayıt çoğaltmaz. Geçmiş ve sabitlenmiş raporların veri/eşleme sürümü korunur. Kişisel adres alanlarının alınması ve saklanması kullanım amacı ve geçerli yetkiyle sınırlandırılır.

İkas'ın resmî `Order` tanımı `shippingAddress` ve `billingAddress` alanlarını ayırır. Connector'a özgü alt alanlar ve örnek kayıt doğrulaması [İkas belgesinde](integrations/commerce-platforms/IKAS.md#71-açık-doğrulamalar-ve-istenecek-kayıtlar) tutulur. [İkas sipariş referansı](https://builders.ikas.com/docs/admin-api/orders#Order)

Harita/tablo, eksik veri ve ülke/bölge genişlemesi [SIR §8.1'de](discovery/SCIENTIFIC-INTERACTION-AND-RENDERING.md#81-coğrafi-veri-harita-ve-tablo-ilişkisi), uygulama ilişkileri [Foundation UX-009'da](platform/foundation/FEATURE-IMPACT-RECORDS.md#137-uiux-mekanizmalarının-etki-kayıtları) izlenir.

## Aşamalı açılış ve doğrulama kapıları

| Aşama | Çıktı ve geçiş koşulu |
|---|---|
| A0 — Aday | İş ihtiyacı, sağlayıcı seçimi gerekçesi, resmî doküman, lisans/veri hakkı ve erişim koşulları kaydedilir. |
| A1 — Sözleşme | Yetenek ve alan haritası, örnek yanıtlar, kimlik/zaman/para birimi kuralları, veri sahibi, manuel/otomatik kayıt farkları, özel durum geçişleri ve başarısızlık senaryoları belgelenir. Fiilen kullanılacak kaynak ilişkilerinin kapsam/tetikleyici/eşleşme adayları ve bilinmeyenler açık yazılır. |
| A2 — İzole doğrulama | Sandbox veya izinli test hesabında kimlik doğrulama, örnek veri, senkronizasyon, tekrar işleme, tenant sınırı, kaynak→merkezi eşleme ve sağlayıcıya özgü istisnalar test edilir; yeni/bilinmeyen olayın güvenli davranışı sınanır. |
| A3 — Sınırlı pilot | Seçili tenant ve yeteneklerle geçmiş veri aktarımı, webhook veya artımlı güncelleme, iki kaynak kullanılıyorsa gerçek eşleşme/çelişki örnekleri, manuel kayıt, geç/iptal/iade olayı, mutabakat, metrik uyarısı, izleme ve kapatma/geri alma yolu doğrulanır. |
| A4 — Genel kullanım | Belgenin sürümü, kabul kanıtı, operasyon sorumlusu, desteklenen kapsam ve değişiklik planı tamamlanır; yetenekler yalnızca doğrulandıkları kapsamda açılır. |

Aşamalar otomatik ilerlemez. Her sağlayıcı, ülke, veri türü ve işlem yeteneği ayrı ayrı hazır olabilir. Sağlayıcının şemasında yeni keşfedilen bir alan, A1 alan haritasına girip doğrulanmadan normalize edilmez; kendiliğinden metrik, sütun veya bilimsel girdi oluşturmaz ([kullanılabilirlik sözleşmesi](ARCHITECTURE-HYPOTHESES.md#kullanilabilirlik-sozlesmesi), [D-031](DECISION-REGISTER.md#onaylı-kararlar)). Yetenek kaydı ve tenant bazlı etkinleştirme, gerçekten erişilemeyen veriye dayalı metriklerin hesaplanmış gibi görünmesini engellemelidir. Üretim ortamına yazma yetkisi, salt okunur veri toplama yetkisinden ayrı değerlendirilir.

## Ülke bazında sağlayıcı adayları ve araştırma sırası

**3 Aralık 2026 — A0 araştırma kaydı.** İlk satış pilotu [D-019’daki](DECISION-REGISTER.md) ikas özel uygulaması üzerinden ilerler. PayTR ve diğer ödeme bağlantıları isteğe bağlıdır. İlk tamamlayıcı ödeme kaynağının ve sonraki sağlayıcıların sırası D-002 kapsamında açık. [SRC-044 ödeme ekosistemi](sources/02-odeme-zekasi.md#44-global-payment-localization--provider-ecosystem) daha geniş aday listesini taşır.

| Aday | Ne zaman ve hangi kanıtla incelenir? |
|---|---|
| **PayTR** | İşletme ilgili kanalın tahsilatında PayTR kullanıyorsa rapordaki sipariş ve aktarım referanslarının ilgili satış ve ödeme grubu ile eşleşmesi incelenir. Tutar ve komisyonun kanıt kapsamı [hakediş taslağında](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#134-hakediş-grubu-ve-banka-mutabakatı) tutulur. |
| **PayPal** | Uygun işletme hesabı PayPal kullanıyorsa işlem geçmişi, hesap raporları ve bu uygulamanın yetkili satıcı hesabına erişim modeli incelenir. Ülke ve hesap türüne göre ilgili ürün/rapor uygunluğu ayrı doğrulanır. [Transaction Search](https://developer.paypal.com/api/transaction-search/v1) · [PayPal raporları](https://developer.paypal.com/reports/overview) · [Ülke referansı](https://developer.paypal.com/api/codes/country-region) |
| **Shopify Payments** | İşletmenin ülkesi uygunsa ve mağazada Shopify Payments etkinse incelenir. Yönetim API’sindeki bakiye hareketleri, izinli finans kullanıcıları için brüt tutar, ücret, net tutar ve ilgili hakediş bağını belgeler. Sipariş verisi erişimiyle ödeme raporu erişimi ayrı doğrulanır. [Ülke uygunluğu](https://help.shopify.com/en/manual/payments/shopify-payments/supported-countries) · [Bakiye hareketleri](https://shopify.dev/docs/api/admin-graphql/latest/objects/ShopifyPaymentsBalanceTransaction) |
| **Stripe ve Adyen** | İşletmenin kullandığı hesap ve ödeme modeli doğrulanınca ödeme grubu ve işlem bazında mutabakat kapsamı incelenir. Stripe’ın otomatik ve manuel aktarım ayrımı, Adyen’in işlem bazlı settlement raporu örnek alınabilir. [Stripe ülke listesi](https://stripe.com/global) · [Stripe hakediş raporu](https://docs.stripe.com/reports/payout-reconciliation) · [Adyen mutabakat raporu](https://docs.adyen.com/reporting/settlement-reconciliation/transaction-level/settlement-details-report) |
| **iyzico, banka POS’u ve diğer yerel adaylar** | Pilot veya yeni pazardaki işletmenin gerçekten kullandığı kaynak önceliklendirilir. Örneğin iyzico ödeme sorgusunda ücret ve blokaj bileşenleri belgelenir. İzinli kayıtla gerçek transfer kapsamı ayrıca doğrulanır. Yerel banka, cüzdan ve ödeme yöntemleri için ilgili kurumun güncel kaynağı aranır. [iyzico ödeme sorgulama](https://docs.iyzico.com/ek-servisler/odeme-sorgulama) |

Kullanıcı ihtiyacı ve seçilen raporun açık veri gereksinimi ilk ödeme adayını belirler. Yeni ülke/pazar gündeme geldiğinde kullanılan yerel satış altyapıları, pazaryerleri ve tahsilat sağlayıcıları birlikte taranır. Örneğin Shopify ve WooCommerce satış altyapısı adayları olarak ödeme sağlayıcılarından ayrı incelenir. Her adayın ülke/işletme uygunluğu, kullanılan hesap türü, tahsilatı yapan taraf, satış ve aktarım para birimleri, izinli geçmiş, rapor veya dosya erişimi ve veri hakkı resmî kaynakla kontrol edilir. Satıcının kuruluş ülkesi, satış pazarı ve alıcının ülkesi ayrı bilgiler olarak tutulur. [Shopify geliştirici belgeleri](https://shopify.dev/docs/api/admin-graphql) · [WooCommerce REST API](https://developer.woocommerce.com/docs/apis/rest-api/)

A0 değerlendirmesinden sonra seçilen sağlayıcının A1 belgesi [entegrasyon şablonuyla](integrations/TEMPLATE.md) açılır ve [merkez kayda](INDEX.md#api-entegrasyon-kaydı) bağlanır. İzinli örneklerle doğrulama A2–A3 aşamalarında tamamlanır. Ülke veya sağlayıcı kapsamı değiştiğinde erişim ve uygunluk yeniden doğrulanır. Seçilen sağlayıcının yayın ve kanıt durumu A0–A4 kayıtlarında izlenir.

## Platformun dışa açtığı API'ler

Ürünün müşterilere veya iş ortaklarına sunacağı API endpoint'leri de ayrı sürümlü sözleşmeye sahip olmalıdır: amaç, yetki ve tenant sınırı, şema, hata kodları, idempotency, kota, veri tazeliği, örnekler, değişiklik ve kaldırma politikası. Endpoint yalnızca güvenlik, finansal doğruluk ve kabul koşulları tamamlanan aşamada açılır. Harici sağlayıcı connector'ı ile ürünün dış API'si aynı yetki ve yayın kararı olarak ele alınmaz.

## Kaynak ve karar sınırı

Bu belge sağlayıcıların güncel API özelliklerini doğrulamaz ve herhangi bir entegrasyonun uygulanmış olduğunu söylemez. Sağlayıcıya özel alanlar, izinler ve limitler gerçek seçim yapıldığında resmî kaynak ve örnek verilerle doldurulur. Sabit `sources/` kopyaları tarihsel gereksinim girdisidir; bu standart yeni onaylı ürün gereksinimini ve önerilen uygulama kapılarını ayrı olarak kaydeder.
