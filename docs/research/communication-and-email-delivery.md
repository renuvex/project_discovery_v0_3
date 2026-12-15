# İletişim ve e-posta gönderimi

[Bilgi kütüphanesi](../INDEX.md#bilgi-kutuphanesi) · [Araştırma ve karar standardı](../RESEARCH-AND-DECISION-STANDARD.md) · [İletişim altyapısı ADR'si (D-035)](../ARCHITECTURE-HYPOTHESES.md#adr-iletisim)

> **Belge kartı** · Durum: araştırma notu ([sözlük](../INDEX.md#belge-durumu)); karar değildir · Son güncelleme: 13 Aralık 2026 · Araştırma derinliği: standart (sağlayıcı bir adaptörün arkasında değiştirilebilir); mevzuat bölümü hukukçu doğrulaması bekler

## 1. Problem ve kullanım alanları

Problem: ürünün ve platform sahibi şirketin kullanıcılara ve abonelere gönderdiği bütün iletileri doğru alıcıya, doğru izinle, bir kez ve güvenilir biçimde ulaştırmak. Bunu yaparken güvenlik iletilerinin pazarlama gönderimlerinden etkilenmemesi ve gönderim sağlayıcısının değiştirilebilmesi gerekir.

Kullanım alanları (kullanıcı girdisi, 13 Aralık 2026):
- kimlik doğrulama ve güvenlik bildirimleri;
- ödeme, fatura ve abonelik bildirimleri;
- sistem ve entegrasyon bildirimleri;
- finansal ve analitik raporlar;
- ürün ve sürüm güncellemeleri;
- bültenler ve pazarlama kampanyaları;
- ileride iletişim otomasyonları.

İlk ihtiyaç kimlik akışlarıdır: doğrulama, parola sıfırlama, hesap kurtarma ve davet. Bu akışlar yerelde gerçek gönderim yapmadan, e-posta yakalayıcıyla sınanır ([PILOT-SLICE §2.1](../PILOT-SLICE.md#paralel-izler)); gerçek gönderim sunucuya geçişte bağlanır ([D-023](../DECISION-REGISTER.md#onaylı-kararlar)).

Bağlı kararlar:
- [D-022](../DECISION-REGISTER.md): hesap erişimi ve kamuya açık yüzeyler;
- [D-023](../DECISION-REGISTER.md#onaylı-kararlar): pilot önce yerelde;
- [D-024](../DECISION-REGISTER.md#onaylı-kararlar): e-posta metinleri merkezi dil sisteminden gelir;
- [D-028 ve D-033](../DECISION-REGISTER.md#onaylı-kararlar): iş kuyruğu;
- [D-034](../DECISION-REGISTER.md#onaylı-kararlar): güvenlik.

Mevcut ayrım ilkeleri [MARKETING-AND-CUSTOMER-TOOLS §37.12](../platform/tooling/MARKETING-AND-CUSTOMER-TOOLS.md) içindedir.

## 2. Teorik ve standart temeli

| Konu | Öz | Kaynak |
|---|---|---|
| Kimlik doğrulama zinciri | SPF ve DKIM gönderen sunucuyu ve imzayı doğrular. DMARC, görünen gönderen alanının (From) SPF veya DKIM alanıyla hizalanmasını ister. İtibar alan adına ve IP'ye göre ayrı tutulur | Google, Yahoo, Microsoft gönderici kuralları; SES DMARC belgesi |
| Tek tıkla abonelikten çıkma | `List-Unsubscribe` başlığında bir HTTPS adresi ve `List-Unsubscribe-Post: List-Unsubscribe=One-Click` bulunur. Alıcının posta sağlayıcısı bu adrese yönlendirmesiz, çerezsiz bir POST isteği gönderir. İki başlık DKIM imzasının kapsamında olmalıdır. Adres, tahmin edilemeyen bir kimlik taşımalıdır | RFC 8058 (IETF, 2017, Önerilen Standart) |
| Teslim garantisi | Gönderim ağı "en az bir kez" çalışır. Tekrarın önlenmesi gönderen tarafta yapılır: her ileti talebinin tekrar önleme anahtarı olur ve sağlayıcıya gidiş kayıt altına alınır. Bu, iş kuyruğundaki tekrar önleme ilkesinin aynısıdır | [İş zamanlama notu](job-scheduling-and-queues.md), D-028 |
| İtibarın ayrılması | Her IP ve DKIM alan adının itibarı ayrı hesaplanır. Pazarlama gönderimi işlem e-postasıyla aynı IP'den veya alan adından çıkarsa, şikâyetleri güvenlik e-postalarının teslimini de düşürür | Yahoo (açık kural), Google (ileti türüne göre ayrı IP önerisi), Postmark |

## 3. Endüstri deneyimi ve kurallar

**Posta sağlayıcılarının gönderici kuralları** (okundu, 13 Aralık 2026):

| Sağlayıcı | Herkes için | Toplu gönderici için |
|---|---|---|
| Google (Gmail) | 1 Şubat 2024'ten beri: SPF veya DKIM, ileri ve geri DNS, TLS, istenmeyen posta oranı %0,3'ün altında; hedef %0,1'in altı | Günde 5.000'den fazla iletide: SPF ve DKIM, DMARC (en az `p=none`), From hizalaması, pazarlama iletilerinde tek tıkla çıkma ve görünür çıkma bağlantısı. Farklı ileti türleri için ayrı IP önerisi |
| Yahoo | SPF veya DKIM, istenmeyen posta oranı %0,3'ün altında, geçerli DNS | SPF ve DKIM, geçen DMARC, hizalama, tek tıkla çıkma (RFC 8058 POST önerilir), **çıkma talebi 2 gün içinde uygulanır**. Toplu ve pazarlama postası, işlem postası ve uyarılarla aynı IP'den gönderilmez |
| Microsoft Outlook (tüketici alan adları) | — | Günde 5.000'den fazla iletide SPF, DKIM ve DMARC (en az `p=none`, hizalı). Mayıs 2025'ten itibaren uymayanlar önce istenmeyen klasörüne düşüyor, sonra reddediliyor (tarih ifadeleri belgede çelişkili) |

**Ayrım uygulamaları:**
- **Postmark:** İşlem ve toplu ("broadcast") akışları ayrı altyapıda ve ayrı IP havuzlarında çalıştırıyor; ayrı alt alan adları ve ayrı DKIM öneriyor. Liste yönetimi ve kampanya aracı sunmuyor; çıkma bilgisi web kancasıyla müşterinin kendi sistemine aktarılıyor.
- **SendGrid:** İşlem ve pazarlama için ayrı IP havuzu örneği veriyor.
- **Postmark'ın notu:** Daha önce toplu iletileri kabul etmediği için müşterilerinin gönderimi birden çok sağlayıcıya böldüğünü yazıyor. Bu, birden çok sağlayıcı kullanımının yaygın bir nedenini gösteriyor, ama yedekleme (failover) tasarımı değil. Yedek sağlayıcı tasarımına dair birincil kaynak bulunamadı.

**Amazon SES** (resmî belge ve fiyat sayfası, okundu 13 Aralık 2026):

| Yetenek | Ne sağlıyor | Bizim için anlamı |
|---|---|---|
| Yapılandırma kümeleri (configuration sets) | Gönderime kurallar bağlar: olay hedefleri, IP havuzu, itibar ölçüleri, bastırma ayarı, izleme alanı, arşivleme. Her kimliğin varsayılan bir kümesi olabilir | Her ileti kategorisi için ayrı küme: ayrı olay akışı, ayrı IP havuzu ve ayrı bastırma kuralı |
| Kiracılar (tenants) | Kimlik, yapılandırma kümesi ve şablonları içeren mantıksal kap. İtibar kiracı başına izlenir, sorunlu kiracı otomatik durdurulabilir; politikalar: standart, katı, yok. Bölge başına 10.000 kiracı (artırılabilir) | Kategorileri ayrı kiracılara koyarak pazarlama sorunu yüzünden güvenlik e-postalarının durması önlenebilir. İleride işletmeler kendi müşterilerine bizim üzerimizden gönderirse işletme başına kiracı da olur. Fiyatlandırmada çelişkili ifadeler var, seçimde yeniden doğrulanmalı |
| Gönderici kimlikleri | Alan adı veya adres kimliği; Easy DKIM varsayılan 2048 bit; kendi DKIM anahtarı; özel MAIL FROM alt alan adı (SPF hizalaması için); DMARC rehberi | Her kategori için ayrı alt alan adı ve DKIM imzası |
| IP'ler | Paylaşımlı (ücretsiz, ayrım yok); standart ayrılmış IP (aylık 24,95 $/IP, 45 günlük ısınma); yönetilen ayrılmış IP (aylık 15 $ + iletiye göre ücret) | Başlangıçta paylaşımlı IP; hacim ve itibar ölçüsüne göre ayrılmış havuza geçiş (tetik) |
| Kota ve deneme ortamı (sandbox) | Sandbox'ta yalnız doğrulanmış alıcılar, günde 200, saniyede 1 ileti. Üretime geçiş başvurusu gerekir (kullanım türü, site, iletişim). Kota bölge başınadır, alıcı sayısıyla ölçülür | Sunucuya geçişten önce başvuru gerekir; kabul süresi bizim kontrolümüzde değil |
| Olay yayımlama | Gönderim, teslim, geri dönen ileti (bounce), şikâyet, ret, gecikme, abonelik, açılma, tıklama, oluşturma hatası olayları; hedefler CloudWatch, Firehose, EventBridge, SNS. Kimlik bildirimleriyle birlikte kullanılırsa olaylar yinelenebilir | Olaylar bizim sistemimize alınır; tekrar önleme alıcı tarafta da gerekir |
| Bastırma listesi | Hesap düzeyinde (kalıcı geri dönüş ve şikâyet); küme düzeyinde geçersiz kılınabilir. Bastırılan ileti kabul edilir ama gönderilmez ve kotadan düşer. Gmail'in "istenmeyen" düğmesi şikâyeti SES'e bildirilmez | Bastırmanın asıl kaynağı bizim izin ve bastırma kaydımızdır; sağlayıcı listesi ikinci hattır |
| Abonelik yönetimi | Hesap başına **tek** kişi listesi ve en fazla 20 konu; tek tıkla çıkma başlıkları yalnız tek alıcılı gönderimde eklenir; Easy DKIM gerektirir | Merkezi izin yönetimi için yetersiz ve sağlayıcıya bağımlı. İzin kaydı bizde tutulur, çıkma adresi bizim uç noktamız olur |
| VDM (teslim yönetimi paneli) | Sağlayıcı ve küme bazında teslim paneli; ücretli (bin ileti başına 0,07 $'dan başlar) | Hacim büyüyünce tetikli |
| Fiyat | Tek tek kullanımda bin ileti 0,10 $. Sayfada ayrıca paketler var: Essentials 0,16 $, Pro aylık 105 $ + ileti ücreti, Enterprise. 1 Haziran 2025'ten sonra açılan yeni hesaplara 21 Temmuz 2026'dan itibaren paket fiyatı uygulanıyor | Seçim anında güncel fiyat yeniden doğrulanır |
| Bölgeler | Türkiye'de bölge yok; en yakın seçenekler AB bölgeleri (Frankfurt, Milano, Stockholm vb.) ve İsrail | Kişisel veri (alıcı adresi, içerik) yurt dışına aktarılır: KVKK md. 9 (aşağıda) |
| Veri | Normal gönderimde içerik saklandığı belgede yazmıyor; arşivleme isteğe bağlı. Olay verisi hedefe akınca silinmesi bize kalır | Olay ve günlük kayıtlarında kişisel veri saklama süresi bizim tasarımımızda |

**Alternatifler (fiyat sayfaları, 13 Aralık 2026):**
- **Resend:** ayda 50.000 ileti 20 $, 100.000 ileti 35–90 $; ayrılmış IP aylık 30 $.
- **Mailgun:** ayda 50.000 ileti 35 $, 100.000 ileti 90 $; ek ayrılmış IP aylık 59 $.
- **Postmark:** işlem ve toplu akışlar ayrı; fiyat okunmadı.

SES ileti başına en ucuz seçenek. Diğerleri daha az kurulumla ayrımı hazır sunuyor; SES'te ayrımı kendimiz kurarız.

**Bülten ve kampanya araçları:**
- **listmonk:** AGPLv3, kendi barındırılır, tek bağımlılığı PostgreSQL. Liste, çift onay ve abonelik durumları var; SES geri dönüşlerini işleyebiliyor.
- **Mautic:** açık kaynak pazarlama otomasyonu (yazılım lisansı sayfada doğrulanmadı).

İkisi de gönderim motoru değil, pazarlama yönetimi katmanıdır.

**Türkiye mevzuatı** (resmî metin; hukuki görüş değildir):
- **6563 sayılı Kanun md. 6–8:** Ticari elektronik ileti önceden onayla gönderilir. Tacir ve esnafa onaysız gönderilebilir, ama ret hakkı vardır. Alıcı her zaman reddedebilir.
- **Ticari İletişim ve Ticari Elektronik İletiler Hakkında Yönetmelik (RG 15.07.2015/29417, 2020 değişiklikleriyle):**
  - md. 6/2: Devam eden abonelik, üyelik, tahsilat, bilgi güncelleme veya teslimat bildirimleri için önceden onay aranmaz, ama bu iletilerde **hiçbir mal veya hizmet tanıtılamaz**.
  - md. 7/4: Onay talebi ticari ileti gönderilerek yapılamaz.
  - md. 7: Onay, mal veya hizmetin ön şartı yapılamaz. İYS dışında alınan onay **üç iş günü içinde İYS'ye kaydedilir; kaydedilmeyen onay geçersizdir**. İspat yükü gönderendedir.
  - md. 8: Ticari iletide tacir için MERSİS numarası ve ticaret unvanı bulunur.
  - md. 9: Her ticari iletide, aynı kanaldan, kolay ve ücretsiz ret imkânı bulunur.
  - md. 10: Ret talebinden sonra **üç iş günü içinde** gönderim durur.
- **İYS SSS:**
  - E-posta onayları da İYS'ye eklenmelidir; İYS'de onayı olmayan alıcıya ticari ileti gönderilemez.
  - Tacir alıcı için onay gerekmez, ama İYS'ye bildirilir.
  - Onay her hizmet sağlayıcı için ayrıdır; bir işletmenin onayı diğerinde kullanılamaz.
  - İletinin ticari mi bilgilendirme mi olduğuna gönderen karar verir.
  - Mobil anlık bildirim bugün İYS kapsamında değildir.
- **KVKK md. 9 (7499 sayılı Kanunla değişik, 2024):** Yurt dışına aktarım yeterlilik kararı veya uygun güvencelerle yapılır. Uygun güvencelerden biri, Kurulun ilan ettiği standart sözleşmedir; imzadan sonra **beş iş günü içinde** Kuruma bildirilir. Bunlar yoksa yalnız arızi aktarım hâlleri uygulanır.

<a id="ulke-karsilastirmasi"></a>
**Ülke karşılaştırması (15 Aralık 2026; hukuki görüş değildir, T20 kapsamında hukukçu teyidi gerekir).**

| Ülke | İşlemsel ileti | Pazarlama izni | Çıkma | Gönderici ve kayıt | Doğrulama durumu |
|---|---|---|---|---|---|
| Türkiye | Bilgilendirme iletisi onaysız gönderilebilir; ticari içerik eklenemez | Önceden onay; tacir ve esnafa onaysız (ret hakkı var). İYS kaydı zorunlu | Ret üç iş günü içinde uygulanır | Onayın ispatı gönderende; İYS | Yukarıda, önceki turda resmî kaynaktan. Bu turda kanun metni yeniden açılamadı |
| ABD (CAN-SPAM) | "Asıl amaç" testi; işlemsel ve ilişkisel ileti beş kategoriyle sınırlı. Konu satırında veya başta ticari içerik varsa ileti ticari sayılır | Önceden izin şartı yok (opt-out modeli) | Ret 10 iş günü içinde işlenir; mekanizma gönderimden sonra en az 30 gün çalışır | Geçerli fiziksel posta adresi; reklam olduğu belirtilir; yanıltıcı başlık yok | FTC rehberi okundu ([FTC](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business)). Ceza tutarı güncel değerle kontrol edilmeli |
| Birleşik Krallık (PECR reg. 22) | Madde doğrudan pazarlama içindir; işlemsel iletinin kapsam dışı olduğu yorumu hukukçuya aittir | Önceden rıza. Esnek izin (soft opt-in): adres satış sırasında alınmışsa, yalnız benzer ürün ve hizmet için, ilk toplamada ve her iletide ücretsiz ret imkânıyla | Her iletide ücretsiz ret | — | Yönetmelik metni okundu ([legislation.gov.uk](https://www.legislation.gov.uk/uksi/2003/2426/regulation/22)) |
| AB (ePrivacy 2002/58 md. 13) | Madde doğrudan pazarlama içindir; işlemsel iletinin kapsam dışı olduğu yorumu hukukçuya aittir | Önceden rıza. İstisna: adres satış sırasında müşteriden alınmışsa, yalnız kendi benzer ürün ve hizmetleri için, toplarken ve her iletide ücretsiz ve kolay ret imkânıyla. Rıza kuralı gerçek kişiler içindir; tüzel kişilerin korunmasını üye devlet belirler | Her iletide; geçerli bir ret adresi bulunur | Gönderenin kimliği gizlenemez | 2009 birleştirilmiş metni okundu ([EUR-Lex](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02002L0058-20091219), uygulama içi tarayıcı). Ülke uygulama kanunları ve GDPR rıza koşulları okunmadı |
| Kanada (CASL) | — | — | — | — | **Erişilemedi** (CRTC sayfaları otomatik erişimi reddediyor, HTTP 403 ve tarayıcı doğrulaması; aşılmadı). T20'de hukukçuya bırakıldı |

Kural:
- Bu araştırmanın eksik olması yerel sentetik deneyi engellemez. Gerçek pazarlama gönderimi ve bir pazara açılış, o ülke için hukukçu onayına bağlı ayrı kapıdır (T20).
- Dil tercihi ile hukuki izin politikası birbirine bağlanmaz.
- İzin politikası alıcının ülkesine ve kategorisine göre izin kaydından gelir. Dil yalnız içeriği belirler.

## 4. Başarısız veya sorunlu yöntemler

- **Pazarlama ile işlem postasını aynı IP ve alan adından göndermek:** Yahoo bunu açıkça yasaklıyor, Google ve Postmark ayrı altyapı öneriyor.
- **İzin ve abonelik kaydını sağlayıcının liste aracında tutmak:** SES'te hesap başına tek liste ve 20 konu sınırı var; sağlayıcı değişince izin geçmişi kaybolur. İspat yükü (Yönetmelik md. 7) ve İYS kaydı bizde olmalı.
- **Bilgilendirme iletisine tanıtım eklemek:** Yönetmelik md. 6/2'ye aykırı; onaysız gönderilebilme hakkını kaybettirir.
- **Yalnız sağlayıcının bastırma listesine güvenmek:** Gmail şikâyetleri SES'e gelmiyor; ret ve çıkma kaydı bizde olmalı.

## 5. Seçenekler (sağlayıcı modeli)

| Model | Güç | Zayıflık | Ne zaman |
|---|---|---|---|
| Tek sağlayıcı, kategori başına ayrılmış akış (ör. SES: ayrı alt alan adı, yapılandırma kümesi, kiracı; ileride ayrı IP havuzu) | En az altyapı, en düşük maliyet, tek olay biçimi | Sağlayıcı kesintisinde bütün kategoriler etkilenir | Başlangıç için önerilen |
| Görevleri ayrılmış iki sağlayıcı (ör. işlem: SES; pazarlama: kampanya aracı + aynı veya ayrı sağlayıcı) | Pazarlama aracı ve itibarı işlem postasından tamamen ayrı | İki olay biçimi, iki bastırma kaynağı (bizde birleşir) | Pazarlama yeteneği geldiğinde |
| Ana ve yedek sağlayıcı | Kesintide güvenlik ve işlem postası sürer | Yedeğin alan adı doğrulaması ve ısınması sürekli bakım ister; soğuk yedek teslimde başarısız olabilir; birincil kaynak bulunamadı | Ölçülen kesinti veya teslim sorunu tetiğiyle, yalnız güvenlik ve işlem kategorisi için |

## 6. Kendi deneylerimiz

Yok. Bu aşamada deney yapılmadı. Sağlayıcı seçimi sunucuya geçişte deneme hesabıyla doğrulanır (D-023).

## 7. Kararlar ve açık konular

- Mimari: [ADR](../ARCHITECTURE-HYPOTHESES.md#adr-iletisim); karar [D-035](../DECISION-REGISTER.md#onaylı-kararlar) (13 Aralık 2026).
- Mevzuat ve veri aktarımı: [T20](../wiki/01_Project/Open_Questions.md#teknik-belirsizlikler).

## 8. Kaynak kaydı

Erişim: 13 Aralık 2026; doğrudan okuma (web-fetch), aksi yazılmışsa uygulama içi tarayıcı.

| Kaynak | Yayıncı, tarih | Kanıt sınıfı | Ne gösterir | Sınırı |
|---|---|---|---|---|
| [Email sender guidelines](https://support.google.com/a/answer/81126) | Google, Şubat 2024 kuralları | Resmî teknik belge | Bütün ve toplu gönderici kuralları | Eşikler sayfada iki yerde |
| [Sender Best Practices](https://senders.yahooinc.com/best-practices/) | Yahoo | Resmî teknik belge | Ayrım kuralı, 2 günlük çıkma süresi | Toplu gönderici eşiği yok |
| [Outlook high-volume sender requirements](https://techcommunity.microsoft.com/blog/microsoftdefenderforoffice365blog/strengthening-email-ecosystem-outlook%E2%80%99s-new-requirements-for-high%E2%80%90volume-senders/4399730) | Microsoft, Nisan 2025 (güncelleme 30 Nisan 2025) | Resmî mühendislik yazısı | Kimlik doğrulama şartları | Yaptırım tarihleri belirsiz |
| [RFC 8058](https://www.rfc-editor.org/rfc/rfc8058) | IETF, Ocak 2017 | Resmî standart | Tek tıkla çıkma | — |
| [Postmark message streams](https://postmarkapp.com/message-streams), [destek makalesi](https://postmarkapp.com/support/article/1207-how-to-create-and-send-through-message-streams) | Postmark, 2026 | Resmî teknik belge / üretici iddiası | Akış ayrımı | Fiyat okunmadı |
| [SendGrid IP Pools](https://www.twilio.com/docs/sendgrid/ui/account-and-settings/ip-pools) | Twilio, 2026 | Resmî teknik belge | IP havuzu ayrımı | Kısa |
| [Resend](https://resend.com/pricing), [Mailgun](https://www.mailgun.com/pricing/) fiyatları | Üreticiler, 2026 | Üretici iddiası | Fiyat | Mailgun SSS ile tablo çelişkili |
| [listmonk](https://listmonk.app/docs/), [Mautic](https://mautic.org/) | Proje siteleri | Resmî teknik belge | Kapsam, lisans (listmonk AGPLv3) | SES gönderim ayarı ve Mautic lisansı doğrulanmadı |
| SES Developer Guide: [configuration sets](https://docs.aws.amazon.com/ses/latest/dg/using-configuration-sets.html), [tenants](https://docs.aws.amazon.com/ses/latest/dg/tenants.html), [Easy DKIM](https://docs.aws.amazon.com/ses/latest/dg/send-email-authentication-dkim-easy.html), [MAIL FROM](https://docs.aws.amazon.com/ses/latest/dg/mail-from.html), [DMARC](https://docs.aws.amazon.com/ses/latest/dg/send-email-authentication-dmarc.html), [dedicated IPs](https://docs.aws.amazon.com/ses/latest/dg/dedicated-ip.html), [quotas](https://docs.aws.amazon.com/ses/latest/dg/quotas.html), [event publishing](https://docs.aws.amazon.com/ses/latest/dg/monitor-using-event-publishing.html), [suppression](https://docs.aws.amazon.com/ses/latest/dg/sending-email-suppression-list.html), [subscription management](https://docs.aws.amazon.com/ses/latest/dg/sending-email-subscription-management.html), [VDM](https://docs.aws.amazon.com/ses/latest/dg/vdm.html), [regions](https://docs.aws.amazon.com/general/latest/gr/ses.html), [data protection](https://docs.aws.amazon.com/ses/latest/dg/data-protection.html) | AWS, tarihsiz | Resmî teknik belge | Yukarıdaki tablo | BYODKIM, kiracı bastırma listesi, şifreleme sayfaları okunmadı |
| [SES pricing](https://aws.amazon.com/ses/pricing/) | AWS, 2026 | Üretici fiyatı | Fiyatlar | Paket ve tek tek kullanım ifadeleri birlikte; seçimde yeniden doğrulanmalı |
| [6563 sayılı Kanun](https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6563&MevzuatTur=1&MevzuatTertip=5) | Mevzuat Bilgi Sistemi | Mevzuat | md. 2, 5–8, 11 | Word metni bozuk karakterli okundu |
| [Ticari İletişim ve Ticari Elektronik İletiler Hakkında Yönetmelik](https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=20914&MevzuatTur=7&MevzuatTertip=5) | RG 15.07.2015/29417, 2020 değişiklikleri | Mevzuat | md. 6–10/A | Uygulama içi tarayıcıyla okundu |
| [İYS SSS](https://iys.org.tr/iys/sss) | İleti Yönetim Sistemi A.Ş. (TOBB) | Resmî kurum sayfası | İYS uygulaması | Uygulama içi tarayıcıyla okundu |
| [6698 sayılı KVKK md. 9](https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6698&MevzuatTur=1&MevzuatTertip=5) | 7499 sayılı Kanunla değişik, 2024 | Mevzuat | Yurt dışına aktarım | kvkk.gov.tr okunamadı (TLS hatası) |

## Güncelleme geçmişi

| Tarih | Değişiklik |
|---|---|
| 13 Aralık 2026 | Not açıldı |
