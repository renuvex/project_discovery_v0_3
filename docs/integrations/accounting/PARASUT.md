# Paraşüt — muhasebe ve e-belge araştırması

[Merkez entegrasyon kaydı](../../INDEX.md#api-entegrasyon-kaydi) · [Entegrasyon standardı](../../INTEGRATION-STANDARD.md) · [İkas belgesi](../commerce-platforms/IKAS.md) · [Ortak istisna ve kabul matrisi](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#133-ortak-istisna-ve-kabul-matrisi)

## 1. Kapsam ve kanıt

| Alan | Durum |
|---|---|
| Belge | Araştırma v0.1 · 28 Kasım 2026 |
| Sağlayıcı durumu | **A0 — isteğe bağlı muhasebe adayı.** İlk satış altyapısı İkas. Muhasebe sağlayıcısı ve geliştirme sırası [D-002](../../DECISION-REGISTER.md) kapsamında açık. |
| Pilot kapsamı | İlk İkas pilotu Paraşüt'e bağlı değildir. İşletme kendi muhasebe sağlayıcısını veya belgeli manuel giriş yolunu kullanabilir. Panel yalnız seçilen raporun eksik girdisini gösterir. |
| Kanıt | Resmî kamuya açık v4 şeması ve rehberler incelendi. Projeye ait izinli şirket kaydı, canlı veya staging testi, API uygulaması ve finansal mutabakat yok. |
| İlk kullanım adayı | Mevcut satış/alış belgeleri, tahsilat ve giderleri okumak, gerektiğinde İkas kayıtlarıyla ilişkilendirmek. Fatura oluşturma, resmileştirme, ödeme yazma ve webhook kaydı ayrı yazma kararı gerektirir. |
| Veri kullanımı | Saklama, silme ve türetilmiş raporlama hakları açık. API erişiminden bu hakların tamamı çıkarılmaz. |

## 2. Resmî API ve kaynaklar

| Kaynak | Doğrulanan bilgi |
|---|---|
| [OpenAPI şeması](https://devhub.parasut.com/openapi.json) · [DevHub kaynakları](https://devhub.parasut.com/kaynaklar) | REST **API v4**, şema sürümü **4.1.0**, OpenAPI biçimi **3.0.0**. İncelenen şemanın son değişiklik kaydı 12.11.2026. Üretim API taban adresi `https://api.parasut.com/v4`, şirket kaynakları `/{company_id}/…` yolunda. |
| [API başvuru yolları](https://devhub.parasut.com/api-basvuru) | Kendi şirketi için API başvurusu ve birden çok şirkete hizmet veren ticari uygulama için iş ortağı başvurusu ayrı. Bu ürün için iş ortağı yolu değerlendirilir. Kullanıcıdan kendi Paraşüt API anahtarı istenmez. |
| [OAuth rehberi](https://devhub.parasut.com/oauth-rehberi) · [Üretim OIDC](https://id.parasut.com/realms/parasut/.well-known/openid-configuration) · [Staging OIDC](https://id-staging.parasut.com/realms/parasut/.well-known/openid-configuration) | Authorization Code, zorunlu PKCE `S256`, kayıtlı geri dönüş adresi ve Bearer token. Staging ayrı kimlik ortamı, istemci ve şirket kullanır. Staging veri API adresi başvuru sırasında ayrıca doğrulanır. |
| [Kullanıcı rol rehberi](https://www.parasut.com/kullanim-kilavuzu/kullanici-yetkilendirme-detaylari) · [Webhook rehberi](https://devhub.parasut.com/webhook-rehberi) | Modül rolleri, webhook erişimi, teslim ve olay istisnaları. |
| [Fatura ve irsaliye](https://devhub.parasut.com/fatura-irsaliye-rehberi) · [İkas–Paraşüt uygulaması](https://support.ikas.com/tr/parasut-entegrasyonu) | Fatura kaydı, tahsilat ve e-belge durumu ayrı. İkas'ın mevcut uygulamasındaki faturalama tetikleyicileri ve panel eşlemesi belgeli. |

## 3. Bağlantı ve izinler

Önerilen akış **Entegrasyonlar → Muhasebe → Paraşüt → Yetkilendir → Şirketi seç → Kapsamı doğrula**. Kullanıcı Paraşüt ekranında yetkilendirir. Sunucu oturuma bağlı `state` değerini doğrular ve kodu PKCE doğrulayıcısıyla token'a çevirir. Yeni istemciler varsayılan confidential türündedir. Bu akışta istemci sırrı sunucuda tutulur. `GET /v4/me?include=companies,user_roles` ile bulunan `company_id` doğru işletme/tüzel kişiyle doğrulanır. Kullanıcı kapsanan satış kanallarını ve tarih aralığını seçer. Muhasebe şirketinin birkaç kanalı kapsaması giderin o kanallara dağıtılması için yeterli kanıt değildir. [OAuth rehberi](https://devhub.parasut.com/oauth-rehberi) · [OpenAPI](https://devhub.parasut.com/openapi.json)

| Katman | Bilinen kapsam ve açık doğrulama |
|---|---|
| OAuth | `openid offline_access` kimlik ve token yenileme kapsamı. İş verisine erişim için istemcinin şirket erişimi, kullanıcının ilgili şirkete ve üçüncü taraf entegrasyonu kurmaya yetkisi, ayrıca ilgili modül rolü gerekir. |
| Şirket rolü | OpenAPI, role bağlı şirketi `UserRole.relationships.company.data.id` üzerinden gösterir. `sales_invoices`, `expenditures`, `own_expenditures`, `accounts`, `employees`, `settings` alanları `rw`, `ro`, `na` değerlerini alır. Fiilî kapsam her GET işlemiyle ayrıca doğrulanır. |
| Satışlar ve Giderler | Paneldeki **Sadece Görebilir** rolleri en dar başlangıç adaylarıdır. Yalnız kendi giderlerini görebilen rol şirket giderlerinin tamamını kapsamaz. Kesin rol, işlem ve belge türüne göre açık. |
| Kasa ve Bankalar, Çalışanlar | Hesap hareketi veya bordro gerçekten gerekiyorsa ayrı değerlendirilir. Rol rehberinde Kasa ve Bankalar yetkisi başka modüllerin görüntüleme erişimini de açabiliyor. |
| Ayarlar ve webhook | Webhook yeteneği istemcide açık olmalı. Abonelik listeleme/görüntüleme Ayarlar okuma, oluşturma/değiştirme/silme tam Ayarlar yetkisi ister. Tam Ayarlar rolü diğer modüllerde de tam erişim açabilir. İlk salt okunur yaklaşım düzenli GET sorgularına dayanır. |

Token süreleri `expires_in` ve `refresh_expires_in` yanıtlarından okunur. Yeni refresh token dönerse son değer kullanılır. Beklenmeyen 401'de bir kez yenileme ve tekrar, `invalid_grant` durumunda yeniden yetkilendirme, 403'te şirket, rol ve istemci kapsamı kontrolü önerilir. Aynı bağlantıda eşzamanlı yenileme eski token'ın yeni token üzerine yazılmasına yol açmamalıdır. Bağlantı kaldırıldığında yeni okumalar durur ve önceki verinin erişim/saklama politikası ayrıca uygulanır. [OAuth rehberi](https://devhub.parasut.com/oauth-rehberi) · [Rol rehberi](https://www.parasut.com/kullanim-kilavuzu/kullanici-yetkilendirme-detaylari)

## 4. Okunabilen veri ve finansal anlam

Şirket kapsamlı yolların önüne `/v4/{company_id}` eklenir. Bu **GET** işlemleri ve alanlar [resmî şemada](https://devhub.parasut.com/openapi.json) belgeli. Rol sütunu başlangıç adayını gösterir. Fiilî API izni, alan doluluğu ve tarih kapsamı bu projede test edilmedi.

| Veri | Belgelenen okuma yolu | Rol adayı ve kullanım sınırı |
|---|---|---|
| Şirket ve roller | `GET /v4/me?include=companies,user_roles` | Yetkili kullanıcı ve istemci kapsamı. Doğru şirket ve rol ilişkisi doğrulanır. |
| Satış faturası | `GET /sales_invoices`, `GET /sales_invoices/{id}`. API kimliği, belge türü, fatura numarası/sırası, `order_no`, `order_date`, düzenleme/vade tarihi, para birimi, vergi/indirim toplamları, ödeme ve arşiv durumu. | Satışlar. Fatura aynı siparişin cirosuna ikinci kez eklenmez. Taslak/teklif, iade, ihracat ve iptal türleri ayrı değerlendirilir. |
| Fatura kalemleri ve tahsilat | `GET /sales_invoices/{id}/details`, `GET /sales_invoices/{id}/payments`. Kalem, ürün ilişkisi, adet/tutar/vergi ve tahsilat/işlem ilişkisi. | Satışlar. Kısmi tahsilat ve ilişki doluluğu açık. Fatura tutarı, tahsilat ve POS hakedişini ayrı kanıtla karşılaştır. |
| Alış faturası, gider fişi ve ödeme | `GET /purchase_bills`, `GET /purchase_bills/{id}`, `GET /purchase_bills/{id}/details`, `GET /purchase_bills/{id}/payments`. Belge, kalem, ödeme ve varsa e-belge ilişkisi. | Giderler. Alış belgesi tarihsel maliyet için aday kanıt. Gerçekleşen stok çıkış maliyeti için yöntem ve ürün/parti ilişkisi ayrıca gerekir. Gider belgesi ile ödemesi tek gider olarak ilişkilendirilir. |
| Banka ve hesap hareketleri | `GET /accounts`, `GET /accounts/{account_id}/transaction_history_items`, bilinen kimlikle `GET /transactions/{id}`. | Kasa ve Bankalar gerektiğinde. Hesap hareketi, transfer ve gider ayrı tutulur. Filtreli tarih/tür geçmişindeki bakiye alanı geçmiş yürüyen bakiye olarak kullanılmaz. |
| Ayrı gider türleri | `GET /bank_fees/{id}`, `GET /bank_fees/{id}/payments`, `GET /taxes`, `GET /salaries`. | Giderler ve bordro için ilgili ek rol. İncelenen şemada tek bir tüm giderler listesi yok. Banka gideri için kimlikle okuma belgeli, koleksiyon GET'i doğrulanmadı. Kanal gideri ancak kanıtla atanır. |
| Cari ve ürün referansı | `GET /contacts`, `GET /products`. | İlgili Satışlar/Giderler erişimi açık. Referanslar ihtiyaç kadar alınır. Ad, e-posta veya SKU tek başına kesin eşleşme sağlamaz. |
| Giden e-belge | `GET /sales_invoices/{id}?include=active_e_document`; daha sonra belge türüne göre `GET /e_invoices/{id}`, `GET /e_archives/{id}` veya `GET /e_smms/{id}`. | Satış/e-belge erişimi işlem bazında açık. Belge kaydı, resmileştirme, gönderim ve alıcı yanıtı ayrı durumlar. |
| Gelen e-fatura | Bilinen kimlikle `GET /e_invoices/{id}?include=invoice`, varsa bağlı alış belgesi ve `inbound_e_invoice` oluşturma bildirimi. | Gider/e-belge erişimi açık. Toplu gelen e-fatura GET listesi doğrulanmadı. `e_invoice_inbox_checks` alıcı posta kutusu uygunluk sorgusudur. Alış belgesine dönüşmemiş geçmiş kayıtlar için kapsam açık. |

Kimlik, şirket + kaynak türü + `data.id` olarak izlenir. `invoice_id` fatura sırası, `invoice_no` belge numarasıdır. `issue_date`, `order_date`, ödeme, güncelleme ve öğrenme zamanı ayrı tutulur. Özgün para birimi ve tutar korunur. Örneğin şemadaki `TRL` değeri, merkezi para birimine eşlenirken kaynak değeri olarak kaydedilir. Gelir tanıma, maliyet, yuvarlama ve dönem kapanışı [D-004](../../DECISION-REGISTER.md) kapsamında açık.

## 5. Geçmiş ve senkronizasyon

- **Listeleme:** Satış ve alış faturası listelerinde `page[number]`, `page[size]` ve sayfa başına en çok 25 kayıt belgeli. Kalem ve ödeme alt yollarının sınırları farklıdır. Satış listesinde `issue_date`, `due_date` ve belge türü filtreleri var. `updated_at` satış faturası alanı olsa da liste filtresi veya sıralama anahtarı olarak belgelenmedi. Tarih aralığı sözdizimi, eski belge görünürlüğü ve azami erişim süresi açık.
- **Arşiv ve iptal:** Varsayılan satış listesi `invoice`, `refund`, `estimate` türlerini tarif ediyor. İhracat ayrı tür, iptal edilmiş kayıt nesne şemasında var. Bir kaydın listede yokluğu iptal veya silinme kanıtı vermez. Bilinen ID ve ilgili liste kapsamı yeniden kontrol edilir. İstenen, taranan ve eksik dönemler ayrı kaydedilir.
- **Webhook:** Teslim ve sıra garanti edilmez. İstek `X-Client-Key` ile doğrulanır. `event_id` aynı abonelikte tekrarı, `data.updated_at` kaynak sürümünü değerlendirmek için kullanılır. Satış faturası güncellemeleri bazı e-belgelere bağlıdır. Gelen e-faturaya bağlı ve tekrarlayan alış kayıtları için ayrı istisnalar var. Satış/alış faturasında silme bildirimi yok. Düzenli GET mutabakatı gerekir.
- **Hız sınırı:** On saniyelik sınır ve aylık kota istemciye göre değişir. 429 yanıtındaki bekleme süresi dikkate alınır. Başarısız sayfa tamamlanmış dönem sayılmaz. Yeniden bağlanma sonrasında sorgulanabilen aralık kaynak kayıtlarıyla karşılaştırılır.

[OpenAPI liste ve işlem şemaları](https://devhub.parasut.com/openapi.json) · [OAuth ve hız sınırı](https://devhub.parasut.com/oauth-rehberi) · [Webhook kuralları](https://devhub.parasut.com/webhook-rehberi)

<a id="6-ikas-ile-eşleşme"></a>
## 6. İkas ile eşleşme

İkas'ın ayrı Paraşüt uygulaması, web siparişinde sipariş, sevk, teslimata hazır olma ve teslim tetikleyicilerini belgeliyor. Mağazadan teslim, POS, kanal kapsamı, manuel gönderim, belge tarihi ve resmileştirme ayarları ayrıca değişebilir. Panelde **İkas Sipariş Numarası** ile **Paraşüt Fatura ID** birlikte gösterilir. Bu panel ilişkisinin veya tetikleyici ayarının proje API'lerinden okunabilirliği doğrulanmadı. [İkas–Paraşüt rehberi](https://support.ikas.com/tr/parasut-entegrasyonu) · [İkas sipariş şeması](https://builders.ikas.com/docs/admin-api/orders#Order)

| Açık soru | İleride kullanılacak izinli kayıt ve beklenen kontrol |
|---|---|
| İkas ve Paraşüt hangi kimlikle eşleşir? | Aynı siparişin İkas `id`, `orderNumber`, `invoices.id` ve `invoiceNumber` alanları, İkas panel eşleme satırı ve Paraşüt `data.id`, `invoice_id`, `invoice_no`, `order_no`, `order_date`. Eşitlik şirket/mağaza/kanal kapsamında kanıtlanır. |
| Otomatik eşleşme için yeterli kanıt var mı? | Doğrulanmış dış referans veya panel eşlemesi aranır. `external_reference_key` v4'te yazma tekrarını önlemek için kullanılabilen bir UUID alanıdır. İkas uygulamasının bu alanı doldurduğu doğrulanmadı. Tutar, tarih veya müşteri benzerliği yalnız inceleme adayı oluşturur. |
| Fatura ne zaman beklenir? | İşletmenin seçili ayarı, kapsanan kanal ve geçerlilik dönemi ile sipariş/sevk/fatura zamanları karşılaştırılır. Ayar kullanıcı beyanıysa bu şekilde saklanır. Manuel gönderim ve tetikleyici öncesi bekleme ayrı görülür. Ayar bilinmiyorsa eksik fatura kararı verilmez. |
| Manuel, kısmi, geç, iptal veya yeniden düzenlenen belge nasıl görünür? | Normal satış, bağımsız/manuel fatura, kısmi veya birden çok belge, kapanış sonrası gelen fatura, iptal ve yeniden düzenleme, kısmi iade ve e-belge bekleme/başarı/hata örnekleri. Satış, tahsilat, iade ve e-belge etkisi ayrı sınanır. |
| Gider siparişle veya kanalla ilişkilendirilebilir mi? | Tedarik belgesi, taşıyıcı faturası veya POS hakedişi, Paraşüt karşılığı ve sipariş/paket/işlem referansı karşılaştırılır. Doğrudan ilişki yoksa gider paylaştırılmamış kalır. Aynı manuel gider sonradan API'den gelirse eşleşme kanıtlanır ya da çelişki incelemeye açılır. |

Paraşüt rehberinde `202` bir takip işinin kabulünü gösterir. İşin tamamlanmasıyla oluşan e-belgenin nihai gönderim durumu ayrıca okunur. İkas iptal/iadesinin Paraşüt'e otomatik işlendiği doğrulanmadı. Aynı gerçek satış veya gider hesapta bir kez etki eder. Başka muhasebe sağlayıcısı seçilirse ilgili kanal, tetikleyici, zaman ve eşleşme kuralı o sağlayıcı çifti için tanımlanır. [Paraşüt fatura rehberi](https://devhub.parasut.com/fatura-irsaliye-rehberi) · [İptal ve iade](https://www.parasut.com/kullanim-kilavuzu/elektronik-faturada-iptal-iade-islemleri)

## 7. Doğrulama planı

| Aşama | Gerekli örnekler | Durum |
|---|---|---|
| A0 — aday araştırması | Resmî sürüm, erişim yolu, kaynak/rol matrisi ve İkas ilişki sınırı. | Belgeli. Sağlayıcı seçimi ve veri kullanım hakkı açık. |
| A1 — sözleşme | İzinli şirket/rol örneği, satış, alış, tahsilat ve e-belge. Bilinen eski kayıt, arşivli/iptal kayıt ve paneldeki ilgili sayıyla karşılaştırma. | Açık, çalıştırılmadı. |
| A2 — izole doğrulama | Şirket sınırı, 401/403/429, sayfalama, yenileme/iptal ve tekrar işleme. Staging e-belge durumları kullanılırsa simülasyon olarak işaretlenir. | Açık, çalıştırılmadı. |
| A3–A4 — pilot ve genel kullanım | İşletme Paraşüt'ü seçerse §6 eşleşmeleri, manuel kayıt çakışması, tarih boşluğu ve rapor uyarıları. | İlk İkas pilotunun geçiş koşulu değildir. Test yapılmadı. |

Kabul kaydı, API sürümünü, şirket/kanal ve izin kapsamını, tarih aralığını, maskeli kaynak kimliğini, beklenen ve gözlenen sonucu ve açık farkı içerir. Sır, token ve müşteri belgesi bu araştırma dosyasına alınmaz. Ayrıntılı hata ve tekrar senaryoları [ortak kabul matrisinde](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#133-ortak-istisna-ve-kabul-matrisi) tutulur.
