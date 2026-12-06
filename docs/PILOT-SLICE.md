---
id: PILOT-SLICE
status: Faz 1 onaylı (2026-12-05); Faz 2–4 doldurulacak
date: 2026-12-05
---
# Pilot dilimi — kapsam ve kabul kriterleri

[Merkez indeks](INDEX.md) · [Karar kaydı](DECISION-REGISTER.md) · [ikas sözleşmesi](integrations/commerce-platforms/IKAS.md) · [Çoklu kaynak ve finansal veri yeterliliği](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md) · [ADR taslağı](ARCHITECTURE-HYPOTHESES.md#adr-d008-taslak) · [Güncel durum](wiki/01_Project/Current_Status.md#mevcut-faz)

**Ne işe yarar:** Uygulama sırasında "bu faz bitti mi?" sorusunun tek cevap yeridir. Kapsamı, kapsam dışını ve ölçülebilir kabul kriterlerini fazlara göre toplar. Ayrıntılı alan kuralları kendi belgelerinde kalır; burada yalnız bağlantı verilir.

**Durum:** Faz 1 kapsamı, 16 kabul kriteri ve paralel iz planı **5 Aralık 2026'da kullanıcı tarafından onaylandı**. Faz 2–4 bölümleri, ihtiyaç duydukları girdiler geldikçe doldurulur. Hiçbir kriter henüz ürün koduyla çalıştırılmadı ([ön kanıt](#on-kanit)).

## 1. Pilotun tanımı

- Pilot, kullanıcıya açılmayan, gerçek ikas verisiyle çalışan iç canlı test ortamıdır; hedef mimarinin küçük ölçekte çalışan halidir ([D-021](DECISION-REGISTER.md#onaylı-kararlar)).
- Tek işletme ile başlar; veri modeli çok işletmeye ve şirketler arası geçişe açık kurulur ([D-020](DECISION-REGISTER.md#onaylı-kararlar)).
- İlk satış altyapısı ikas, bağlantı yolu mağazaya özel uygulamadır ([D-019](DECISION-REGISTER.md#onaylı-kararlar)).
- Kullanıcıya açık AI sohbeti yoktur ([D-013](AI-AGENT-POLICY.md)); ürün adı seçilmez ([D-014](DECISION-REGISTER.md#onaylı-kararlar)).

## 2. Faz haritası

| Faz | Amaç | Çıktı | Durum |
|---|---|---|---|
| **1** | ikas'tan salt okunur veri; ham ve normalize kayıt | Doğrulanmış veri tabanı ve veri sağlığı raporu | Kapsam ve kriterler onaylı (5 Aralık 2026); uygulanmadı |
| **2** | Maliyet, iade, kargo, ödeme kesintisi ve mutabakat | Finansal hesap motoru ve referans örneklerle geçen testler | Girdi bekliyor (§4) |
| **3** | Denetlenebilir kârlılık paneli | Panel ekranları ve sayıdan kaynak kayda iniş | Arayüz yönü bekliyor (§4) |
| **4** | Panel, veri akışı ve UI/UX'in gerçek veriyle canlı ayarı | Ayarlanmış panel ve ölçüm sonuçları | Faz 3'e bağlı (§4) |

Fazlar sırayla kapanır; bir fazın kabul kriterleri geçmeden sonraki fazın sonucu "doğrulanmış" sayılmaz. Çoklu entegrasyon, çok mağaza ve kullanıcıya açılış ayrı kararla gelir.

<a id="paralel-izler"></a>
### 2.1. Paralel izler (onaylı, 5 Aralık 2026)

Fazlar veri ve finans doğruluğunun sırasıdır; panel ve hesap ekranlarının bunu beklemesi gerekmez. [D-023](DECISION-REGISTER.md#onaylı-kararlar) gereği **İz A ve İz B yerelde yürür**; İz C ancak yerel pilot tamamlanıp ürün sahibi emin olduktan sonra başlar. Bütün izlerde metinler merkezi dil sisteminden gelir ([D-024](DECISION-REGISTER.md#onaylı-kararlar)).

| İz | Kapsam | Ne zaman başlar | Bağımlılık |
|---|---|---|---|
| **A — Veri ve finans** | Faz 1 → Faz 2: ikas verisi, ham/normalize kayıt, finansal hesap ve mutabakat | Faz 0 kapanınca | [D-008](DECISION-REGISTER.md), ikas özel uygulaması |
| **B — Uygulama kabuğu ve panel** | Merkezi dil sistemi ve tasarım sistemi; giriş/çıkış ve işletme bağlamı; ana menü; panel ekranları önce sentetik veriyle, İz A ilerledikçe gerçek veriyle. Faz 3–4 bu izin gerçek veriye bağlandığı noktadır. | Faz 0 kapanınca, İz A ile aynı anda; **öncelikli iz** | D-008, kimlik altyapısı ([D-022](DECISION-REGISTER.md)), kullanıcının arayüz yönü |
| **C — Açılış hazırlığı** | Sunucuya geçiş (barındırma, yedekleme, gözlem), alan adı ve URL yapısı, işlem e-postası (şifre sıfırlama, davet, doğrulama), tanıtım web sitesi, kayıt, demo hesabı, KVKK ve çerez metinleri, abonelik, yardım merkezi ve durum sayfası; arama, yapay zekâ ve reklam ölçümü hazırlığı ([plan](platform/PUBLIC-SITE-READINESS.md)) | Yerel pilot tamamlanıp ürün sahibi onayladıktan sonra (D-023) | [D-015](DECISION-REGISTER.md), [D-011](DECISION-REGISTER.md), [D-022](DECISION-REGISTER.md) |

- **Yerel pilotta giriş vardır; kayıt, e-posta ve alan adı yoktur.** Kimlik modeli (kullanıcı, işletme, üyelik, oturum) sonradan değiştirmesi pahalı olduğu için yerelde de hedef haliyle kurulur (D-021). Şifre sıfırlama ve davet gibi e-posta gerektiren akışlar yerelde gerçek e-posta göndermeden, geliştirme ortamındaki bir e-posta yakalayıcıyla sınanır; gerçek gönderim servisi İz C'de bağlanır. Herkese açık kayıt ve demo İz C'dedir.
- **Panel gerçek veriden önce tasarlanabilir.** Sentetik veri ikas v2 alanlarına göre üretilir; böylece İz A tamamlandığında ekranlar değişmeden gerçek veriye geçer. Sentetik veri, gerçek finansal sonuçlara karışmayan ayrı bir veri sınıfıdır; aynı sınıf ileride demo hesabının da temelidir.
- **Bileşen ve URL kararları:** [Sistem bileşenleri ve karar zamanı](ARCHITECTURE-HYPOTHESES.md#sistem-bilesenleri) · [Alan adı ve URL ilkeleri](ARCHITECTURE-HYPOTHESES.md#alan-adi-ve-url).

<a id="faz-1"></a>
## 3. Faz 1 — ikas'tan salt okunur veri ve ham/normalize kayıt

### 3.1. Amaç

Bu ürüne ait ikas özel uygulamasıyla bir mağazanın ürün, sipariş ve tahsilat verisini eksiksiz, tekrarsız ve kaynağına geri izlenebilir biçimde almak. Faz 1 finansal sonuç üretmez; Faz 2'nin güvenebileceği veri tabanını kurar. İlgili ortak yetenekler: [OY-01](CAPABILITY-MAP.md#oy-01), [OY-04](CAPABILITY-MAP.md#oy-04), [OY-07](CAPABILITY-MAP.md#oy-07), [OY-10](CAPABILITY-MAP.md#oy-10), [OY-12](CAPABILITY-MAP.md#oy-12). Entegrasyon aşaması olarak ikas'ı A1'den A2'ye taşır ([aşama standardı](INTEGRATION-STANDARD.md#aşamalı-açılış-ve-doğrulama-kapıları)).

### 3.2. Kapsam

| Alan | Faz 1'de yapılan | Kaynak |
|---|---|---|
| Bağlantı | Özel uygulama kimlik bilgisiyle sunucu tarafında token alma; sırrın şifreli saklanması; mağaza kimliğinin ve izinlerin doğrulanması | [ikas §3.A](integrations/commerce-platforms/IKAS.md#3-kurulum-yolları-ve-kullanıcı-onboardingi) |
| Okunan veri | Mağaza bilgisi; ürün ve varyantlar (fiyatlar ve `buyPrice` dahil); siparişler ve kalemleri, panelde görünen paket durumu (`orderPackageStatus`), indirim (`orderAdjustments`), siparişe uygulanan üst/çapraz satış teklifleri (`campaignOffers`), kargo satırları, vergi satırları, ödeme yöntemi; siparişlerin tahsilat işlemleri (`listOrderTransactions`) ve kart markası/tipi/ailesi, banka ve taksit alanları (kart numarası ve BIN alınmaz); kampanya, kupon ve teklif tanımları — biten kampanyalar API'de görünmediği için bağlantı anından itibaren **sürümlü** saklanır ([kampanya gözlemi](integrations/commerce-platforms/IKAS.md#kampanya-gozlem-2026-12-04)). Eklemeler 5 Aralık 2026 onayı. | [ikas §4](integrations/commerce-platforms/IKAS.md#4-yetki-ve-yetenek-matrisi) |
| İlk aktarım | Analiz başlangıcından aktarım anına kadar, küçük ve tekrar çalıştırılabilir parçalarla. Başlangıç işletme/bağlantı bazında bir ayardır; varsayılanı kaynağın erişebildiği en eski kayıttır, pilotta 4 Ekim 2024 ([D-030](DECISION-REGISTER.md#onaylı-kararlar)) | [Çoklu kaynak §3, §10.1](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#3-kurulumdan-sonraki-tarih-ve-veri-yeterliliği) |
| Artımlı aktarım | `updatedAt` filtresiyle zamanlanmış okuma; ürün ve kupon için sayfalı yeniden tarama | [ikas §6](integrations/commerce-platforms/IKAS.md#6-senkronizasyon-ve-değişiklik-güvenliği) |
| Ham kayıt | Her API yanıtının değiştirilmeden saklanması: sorgu, API sürümü, alınma zamanı ve içerik özeti (hash) | [ADR taslağı](ARCHITECTURE-HYPOTHESES.md#adr-d008-taslak) |
| Normalize kayıt | Mağaza, ürün, varyant, sipariş, sipariş kalemi, indirim, kargo satırı, vergi satırı ve tahsilat işlemi için sağlayıcıdan bağımsız kayıtlar; her değişiklik yeni sürüm | [SRC-003](sources/01-proje-vizyonu.md#3-merkezi-veri-modeli-ve-senkronizasyon) |
| Kapsam kaydı | Her veri türü için istenen başlangıç, taranan ve doğrulanan aralıklar, boşluklar, son başarılı aktarım | [Çoklu kaynak §3](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#3-kurulumdan-sonraki-tarih-ve-veri-yeterliliği) |
| İş yönetimi | İş durumu, ilerleme, yeniden deneme, istek sınırına uyum, kaldığı yerden devam, karantina | [Foundation §9.2](platform/foundation/BACKEND-AND-OPERATIONS.md#92-api-ve-kalıcılık-ilkeleri) |
| Görünürlük | Veri sağlığı raporu (komut satırı çıktısı veya basit iç sayfa). Tasarım işi Faz 3'tedir. | — |

### 3.3. Kapsam dışı

- Finansal hesap: net satış, maliyet, kâr, mutabakat (Faz 2).
- Panel ve kullanıcı arayüzü tasarımı (Faz 3).
- ikas'a her türlü yazma: webhook kaydı dahil. Webhook ayrı bir yazma kararıdır; o zamana kadar artımlı okuma kullanılır ([ikas §3.A madde 7](integrations/commerce-platforms/IKAS.md#3-kurulum-yolları-ve-kullanıcı-onboardingi)).
- Müşterinin kişisel alanları (ad, adres, iletişim). İzin verilidir ve korunur, ama Faz 1'de müşteri yalnız ikas müşteri kimliğiyle izlenir ([D-027](DECISION-REGISTER.md#onaylı-kararlar)).
- Admin uygulaması / OAuth kurulumu ([D-019](DECISION-REGISTER.md#onaylı-kararlar)).
- ikas dışındaki sağlayıcılar ([D-002](DECISION-REGISTER.md)).
- Bulut barındırma; Faz 1 yerelde çalışabilir ([D-007](DECISION-REGISTER.md)).
- Stok miktarı ve stok lokasyonları (kârlılık için gerekmez; sonraki faza bırakıldı, 5 Aralık 2026).

### 3.4. Faz 1'de hedef mimariye göre kurulacak yapılar

[D-021](DECISION-REGISTER.md#onaylı-kararlar) gereği Faz 1 küçük ölçekte çalışır, ama şu yapılar ilk günden hedef haliyle kurulur. Ayrıntı [ADR taslağındadır](ARCHITECTURE-HYPOTHESES.md#adr-d008-taslak).

- **Tenant ve bölge:** her kayıtta işletme (tenant) kimliği ve ev bölgesi; tek işletme olsa bile.
- **Kimlik:** kaynak kimliği = sağlayıcı + mağaza + kaynak kayıt kimliği; merkezi kayıt kimliği ayrı.
- **İki zaman ekseni:** olay zamanı (ör. `orderedAt`, `updatedAt`) ile bizim öğrenme zamanımız ayrı saklanır; saatler UTC tutulur.
- **Para:** tutarlar kayan noktalı sayı ile tutulmaz; para birimi kodu her tutarla birlikte saklanır.
- **İş sözleşmesi ve kuyruk:** aktarım işleri kabul, durum, ilerleme, iptal ve yeniden deneme bilgisiyle; kuyruk değiştirilebilir bir sözleşme arkasında.
- **İstek sınırı:** (tenant, sağlayıcı) başına sınırlayıcı; ikas için yayımlanan sınır 10 saniyede 50 istek.

<a id="faz-1-kabul"></a>
### 3.5. Kabul kriterleri

Her kriter, bu ürüne ait özel uygulama ve izinli mağaza üzerinde çalıştırılır. Karşılaştırma için ikas paneli veya izinli dışa aktarım kullanılır. Sonuçlar işlem, sürüm, izin, tarih aralığı, maskeli kayıt referansı, beklenen ve gözlenen sonuçla kaydedilir; sırlar ve kişisel veri kayda girmez ([ikas §7.1](integrations/commerce-platforms/IKAS.md#71-açık-doğrulamalar-ve-istenecek-kayıtlar)).

| # | Kriter | Nasıl sınanır | Geçer sayılması için |
|---|---|---|---|
| 1 | **Bağlantı ve izin doğrulaması** | Geçerli kimlik bilgisiyle bağlan; `getMerchant`, `me` ve `getAuthorizedApp` ile mağaza ve izinleri oku | Mağaza kimliği ve verilen izinler kaydedilir. Eksik izin varsa bağlantı "kısmi" olur ve etkilenen veri türleri listelenir. |
| 2 | **Hatalı kimlik bilgisi ve mağaza uyuşmazlığı** | Yanlış veya iptal edilmiş sırla, ayrıca başka mağazaya ait kimlik bilgisiyle dene | Bağlantı hata verir; hiçbir veri işlenmez; hata mesajı sırrı içermez. |
| 3 | **Sırrın korunması** | Aktarım sonrası log, ham kayıt, rapor ve hata çıktılarını tara | `client_secret` ve token hiçbir log, dosya, URL veya raporda görünmez. |
| 4 | **Sipariş tamlığı** | Analiz başlangıcından aktarım anına kadar sipariş sayısını panelle karşılaştır; kullanıcının seçtiği 10 siparişi alan alan karşılaştır (no, tarih, net tutar, kalem sayısı, durum) | Sayılar tutar; 10 siparişin hepsi eşleşir. Tutmayan varsa nedeni kaydedilir ve kriter geçmez. |
| 5 | **Sayfa kapanışı** | Son sayfası dolu olan bir listeyi ve aynı `updatedAt` değerine sahip kayıtları içeren bir aralığı tara | Atlanan veya iki kez alınan kayıt yoktur. `hasNext` davranışına körü körüne güvenilmez ([ikas §6](integrations/commerce-platforms/IKAS.md#6-senkronizasyon-ve-değişiklik-güvenliği)). |
| 6 | **Ürün ve varyant** | Ürün/varyant sayısını panelle karşılaştır; boş, dolu ve varsa açıkça sıfır `buyPrice` içeren varyantları incele | Sayılar tutar. Boş `buyPrice` boş kalır, sıfıra dönüşmez; `buyPrice` geçmiş maliyet olarak işaretlenmez. |
| 7 | **Tahsilat işlemleri** | Her sipariş için işlemleri oku; işlemi olmayan bir sipariş bul | İşlemler siparişe bağlanır. İşlem kaydı olmayan sipariş "kayıt yok" durumundadır, sıfır tahsilat değildir. |
| 8 | **Tekrarsızlık** | Aynı ilk aktarımı ikinci kez çalıştır | Merkezi kayıt sayıları değişmez; yeni sipariş veya kalem oluşmaz. |
| 9 | **Değişiklik ve sürüm** | Panelde bir siparişte değişiklik yap (ör. durum veya kısmi iade); artımlı aktarımı çalıştır. Ayrıca (eklendi 7 Aralık 2026, [T13](wiki/01_Project/Open_Questions.md#teknik-belirsizlikler)): sorguya yeni bir alan ekleyip aynı siparişleri yeniden oku; bir siparişte aynı anda gerçek bir değişiklik de olsun | Sipariş yeni sürüm alır, yeni sipariş oluşmaz. Önceki sürüm ve iki sürümün öğrenme zamanları saklıdır. Yalnız sorguya alan eklenmesi ticari değişiklik sürümü oluşturmaz, sorgu kapsamı değişikliği olarak ayrı kaydedilir; aynı anda gerçek değişikliği olan sipariş yine yeni sürüm alır (yalnız iki sorguda da bulunan alanlar karşılaştırılır). |
| 10 | **Kaynağa geri izleme** | Rastgele 10 normalize kayıt seç | Her biri kendi ham yanıtına (sorgu, API sürümü, alınma zamanı, hash) ulaşır; ham ve normalize tutarlar kuruşu kuruşuna aynıdır. |
| 11 | **Zaman ve gün sınırı** | Panelle karşılaştırılacak siparişler (eklendi 6 Aralık 2026, [ikas zaman alanları gözlemi](integrations/commerce-platforms/IKAS.md#zaman-alanlari-2026-12-06)): 23.30–23.59 arası bir sipariş; 00.00–03.00 arası bir sipariş (UTC günü ile Europe/Istanbul günü farklı); `orderedAt` ile `createdAt` değerleri farklı güne ve farklı aya düşen birer sipariş; siparişteki `timezone` değeri boş veya Europe/Istanbul dışında olan bir sipariş. Tahsilatta panelin gösterdiği ödeme zamanı için bir işlem | Saat UTC saklanır; Europe/Istanbul'a çevrilmiş gün panelle tutar. Panelin sipariş tarihi ve ödeme zamanı için hangi alanı (`orderedAt` / `createdAt`; `createdAt` / `processedAt`) gösterdiği kayda geçer. Gün sınırı siparişteki `timezone` alanından değil, işletmenin raporlama saat diliminden hesaplanır. `orderedAt`, `createdAt`, `cancelledAt` ve `timezone` normalize kayıtta saklanır; seçilen alan sonradan değişirse yeniden hesaplanabilir. Gün aralığı başlangıç dahil, bitiş hariçtir ([çoklu kaynak §3.1](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#31-tarih-filtresi-ve-raporun-dönem-kuralları)). |
| 12 | **Kapsam kaydı ve boşluk** | Bir aralığın okunmasını yapay olarak başarısız kıl (ör. ağ kesintisi) | O aralık "okunamadı" olarak kaydedilir, sıfır sipariş sayılmaz; rapor boşluğu gösterir. |
| 13 | **İstek sınırı ve kaldığı yerden devam** | İlk aktarım sırasında süreci durdurup yeniden başlat; 429 yanıtını taklit et | 10 saniyede 50 istek aşılmaz; 429'da geri çekilip yeniden denenir; yeniden başlayınca kopya kayıt oluşmaz. |
| 14 | **Bilinmeyen değer** | Beklenmeyen bir durum değeri, eksik zorunlu alan veya [ortak para sözleşmesine](platform/foundation/LOCALIZATION-AND-ACCESSIBILITY.md#para-sozlesmesi) uymayan parasal alan (sınır dışı tutar, ISO 4217'de olmayan para birimi kodu) içeren bir yanıtı işle | Kayıt karantinaya alınır, iş durmaz, rapor karantinayı gösterir. Ürün kodunda bütün parasal alanlar veriyi alırken çalışma anında ortak sözleşmeden geçer (kanonik tutar + ISO kodu; [D-032](DECISION-REGISTER.md#onaylı-kararlar)); Faz 2'de eklenen maliyet, gider ve komisyon alanları da aynı kontrolü kullanır. Not: mimari denemenin veri çekme kodu tutarları kayıpsız okur ama bu kontrolden geçirmez; sözleşme denemede yalnız testlerde sınandı. |
| 15 | **Tenant izolasyonu** | İki sahte işletme tanımla; birine veri yükle; diğerinin bağlamından sorgula | Diğer işletmenin hiçbir kaydı dönmez. |
| 16 | **Veri sağlığı raporu** | Faz 1 sonunda raporu üret | Veri türü bazında: kayıt sayıları, istenen / taranan / doğrulanan aralıklar, boşluklar, karantina, son başarılı aktarım, izin durumu; aynı `updatedAt` ile farklı içerik çakışmaları, kaynakta artık dönmeyen işlemler ve sipariş ile tahsilat arasındaki sınıflandırılmış fark (eklendi 5 Aralık 2026). |

**Ölçülecek, eşik konmayacak:** ilk aktarımın toplam süresi, istek sayısı ve karşılaşılan 429 sayısı; artımlı aktarımın süresi ([ölçüm senaryoları](platform/PERFORMANCE_ENGINEERING_STANDARD.md#26-pilot-için-ilk-ölçüm-senaryoları)). Sayısal hedefler [D-005](DECISION-REGISTER.md) kapsamında sonra konur.

### 3.6. Faz 1 için gereken girdiler

| Girdi | Kimden | Gerektiği an |
|---|---|---|
| Backend dili kararı ([D-008](DECISION-REGISTER.md)) | Kullanıcı — **tamam**, 4 Aralık 2026 | Kodlamadan önce |
| Bu ürüne ait ikas özel uygulaması ve izinli mağaza; panel erişimi | Kullanıcı — **tamam**, 4 Aralık 2026: kullanıcının mevcut mağazasında bu ürün için ayrı, salt okunur özel uygulama açıldı ([§3.8](#gercek-veri)) | Gerçek veriyle ilk testten önce (mimari deneme sahte sunucuyla başlayabilir) |
| Analiz başlangıç tarihi | Kullanıcı | İlk aktarımdan önce |
| Karşılaştırma için seçilmiş 10 sipariş (farklı türlerden: kuponlu, kargolu, iadeli, gece yarısına yakın) | Kullanıcı — mimari denemede 10 sipariş verildi ve tutarları kullanıcı doğruladı; gece yarısına yakın örnek henüz panelle karşılaştırılmadı | Kriter 4 ve 11'den önce |
| Git deposu ve yerel geliştirme ortamı | **Tamam**, 4 Aralık 2026 (Git, Node 24, PostgreSQL 18 Docker'da) | Kodlamadan önce |

### 3.7. Faz 1'in açık soruları

- ~~Analiz başlangıcı ne olacak?~~ Varsayılan en eski erişilebilen kayıt, bağlantı bazında değiştirilebilir ([D-030](DECISION-REGISTER.md#onaylı-kararlar)).
- ~~`read_campaigns` izni verilecek mi?~~ Verildi ve erişim çalışıyor. Ancak biten kampanya ve kuponlar API'de görünmüyor; tanımların bağlantı anından itibaren sürümlü saklanması gerekiyor ([kampanya gözlemi](integrations/commerce-platforms/IKAS.md#kampanya-gozlem-2026-12-04)).
- `read_customers` izni: kullanıcı kararıyla verilir ve korunur; müşteri analizi, segmentasyon ve demografik çalışmalar ileriki fazlarda yapılacak ([D-027](DECISION-REGISTER.md#onaylı-kararlar)). Faz 1 kârlılık için müşteri alanı okumaz.
- ~~Stok verisi Faz 1'de alınacak mı?~~ Sonraki faza kaldı (§3.3).
- Yalnız v1'de bulunan bir işleme ihtiyaç var mı (ör. silinmiş ürünleri listeleme)?

<a id="on-kanit"></a>
### 3.7.1. Mimari denemeden gelen ön kanıt (kriter geçti sayılmaz)

Kabul kriterleri ürün koduyla çalıştırılır; mimari deneme kodu ürün kodu değildir. Aşağıdakiler kriterlerin gerçek mağazada uygulanabilir olduğunu gösteren ön kanıttır (4 Aralık 2026; [canlı gözlem](integrations/commerce-platforms/IKAS.md#canli-gozlem-2026-12-04), [deneme testleri](../experiments/arch-spike/README.md#testler)):

| Kriter | Ön kanıt |
|---|---|
| 1 | Mağaza kimliği ve izinler okundu (`me.scopes`). |
| 4 | API sayısı panel sayısıyla tuttu; kullanıcının verdiği 10 siparişin tutarlarını kullanıcı doğruladı. Durum metninin panelde `orderPackageStatus` alanından geldiği öğrenildi. |
| 7 | 5.516 siparişin tahsilatı okundu; 15 siparişte işlem yok ("kayıt yok", hepsi ödenmemiş havale); sipariş ile tahsilat farkı tamamen açıklandı ([D-029](DECISION-REGISTER.md#onaylı-kararlar)). |
| 8 | Tekrar çalıştırmada yeni sipariş veya kalem oluşmadı. |
| 10 | Her normalize kayıt ham yanıta bağlı; ham kayıt şimdilik sayfa düzeyinde, sipariş düzeyine geçecek ([T2](wiki/01_Project/Open_Questions.md#teknik-belirsizlikler)). |
| 13 | Sahte sunucuyla 429, zaman aşımı, 5xx ve kaldığı yerden devam testleri geçti. |
| 2, 3, 5, 6, 9, 11, 12, 14, 15, 16 | Henüz sınanmadı. |

<a id="gercek-veri"></a>
### 3.8. Gerçek mağaza verisiyle çalışma kuralları

Kullanıcının mevcut ikas mağazası gerçek veri kaynağı olarak kullanılır (4 Aralık 2026). Gerçek sipariş verisi müşterilerin adı, adresi ve iletişim bilgisi gibi kişisel veriler içerir; bu yüzden:

- **Ayrı ve salt okunur uygulama:** Bu ürün için mağazada yeni bir özel uygulama açılır; yalnız okuma izinleri verilir, yazma izni verilmez ([D-019](DECISION-REGISTER.md#onaylı-kararlar)). Başka projelerin uygulamaları ve anahtarları kullanılmaz.
- **Sırlar sohbete yazılmaz:** `client_id` ve `client_secret` kullanıcı tarafından yalnız yerel, git'e girmeyen bir ortam dosyasına yazılır; sohbete, belgelere, loglara, test kayıtlarına veya ekran görüntüsüne girmez. Sızdığından şüphelenilirse ikas panelinden yenilenir.
- **Kişisel veri amaca göre ve aşamalı alınır:** Müşteri verisi ürünün kapsamındadır ([D-027](DECISION-REGISTER.md#onaylı-kararlar)), ama her alan ancak onu kullanan özellik geliştirilirken alınır. Kârlılık aşamasında müşteri yalnız ikas müşteri kimliğiyle (tekrar alım gibi ölçümler için) izlenir; ad, adres, telefon ve e-posta müşteri analizi özelliği başlarken amacı, KVKK aydınlatması ve saklama süresiyle birlikte alınır. Kişisel alanlar loglarda ve hata mesajlarında yer almaz.
- **Yapay zekâ ajanları ile gerçek veri ayrılır:** Kodu yazan ajanlar gerçek müşteri kayıtlarını okumaz; hata ayıklama ve testlerde sentetik veya maskelenmiş örnek kullanılır. Gerçek veriyle yapılan kabul kontrollerinin sonucu yalnız sayılar ve maskeli referanslarla kaydedilir ([AGENTS.md kanıt kuralı](../AGENTS.md); [ikas §7.1](integrations/commerce-platforms/IKAS.md#71-açık-doğrulamalar-ve-istenecek-kayıtlar)).
- **Sıra:** İlk plan mimari denemeye sahte ikas sunucusuyla başlamaktı. 4 Aralık 2026'da kullanıcı isteğiyle gerçek mağazanın salt okunur okuması öne alındı (alan biçimi, tutar ve sayfalama gerçeği için). Hata, tekrar, sırasız olay ve yük senaryoları yine yalnız sahte sunucuyla yapılır; gerçek mağaza bunlar için kullanılmaz. Güncel parça durumu: [deneme README](../experiments/arch-spike/README.md#durum).

<a id="faz-2-4"></a>
## 4. Faz 2–4 — doldurulacak

| Faz | Doldurulmadan önce gereken | Başlangıç kaynakları |
|---|---|---|
| **2 — Finansal doğruluk** | Kullanıcının mağazasından 5–10 referans sipariş ve doğru sonuçları (kısmi iade, kupon, ücretsiz kargo, çoklu ödeme vb.); varsa ödeme dökümü ve kargo faturası; kargo ve ödeme kaynağının nereden geleceği ([D-002](DECISION-REGISTER.md)) | [Çoklu kaynak §4, §6, §8, §10.2](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#8-mvp-tasarım-kapıları-ve-doğrulanacak-örnekler), [ikas §5 ve §7.1](integrations/commerce-platforms/IKAS.md#5-kaynak-alanı--finansal-anlam-ve-eksik-veri-kuralları) |
| **3 — Kârlılık paneli** | Kullanıcının arayüz yönü (beğenilen ürün örnekleri, yoğunluk ve renk tercihi veya bir tasarım sistemi) | [Foundation](platform/PLATFORM_FOUNDATION.md), [çoklu kaynak §7](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#7-onboarding-entegrasyon-ayarları-ve-rapor-durumu), [P katmanı](CAPABILITY-MAP.md#pilot-p) |
| **4 — Canlı ayar** | Faz 3'ün çalışan ekranları | [Performans ölçüm senaryoları](platform/PERFORMANCE_ENGINEERING_STANDARD.md#26-pilot-için-ilk-ölçüm-senaryoları) |

## 5. Bu belgenin bakımı

- Kabul kriteri, kapsam veya faz durumu değiştiğinde **yalnız bu belge** güncellenir; ayrıntılı alan kuralı değişirse kendi belgesinde güncellenir ve buradan bağlantı verilir.
- Bir faz kapandığında sonuç kanıtı (test kaydı, rapor) bu belgedeki ilgili faza bağlanır ve [Current_Status](wiki/01_Project/Current_Status.md#mevcut-faz) güncellenir.
- Kriterler kullanıcı onayıyla "onaylı" olur; onay tarihi §2'deki durum sütununa yazılır.
