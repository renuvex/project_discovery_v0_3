# Yerelleştirme ve erişilebilirlik

> Foundation v0.2 inceleme taslağı, §4–5

[Konu haritası](../PLATFORM_FOUNDATION.md#konu-haritasi) · [Göreve göre okuma](../../INDEX.md#goreve-gore-okuma)

## 4. Uluslararasılaştırma (i18n) ve yerelleştirme (l10n)

Uluslararasılaştırma ilk günden mimari gereksinim olmalıdır. Sonradan metinleri çevirmek, tarih/sayı davranışını düzeltmek veya RTL düzeni eklemek için ekranları baştan ele almak zorunda kalınmamalıdır.

### 4.1. Merkezi çeviri sistemi

- **MUST:** Kullanıcıya gösterilen ürün metinleri bileşenlerin içine doğrudan sabit metin olarak yazılmamalıdır.
- **MUST:** Metinler merkezi, namespace/modül bazlı çeviri kataloglarında tutulmalıdır.
- **MUST:** Çeviri anahtarları anlamlı, sabit ve kod içinde tip güvenli şekilde kullanılmalıdır.
- **MUST:** Çeviri anahtarlarının eksikliği CI/test aşamasında tespit edilmelidir.
- **MUST:** Değişken yerleştirme, çoğul kuralları, tarih/sayı gibi biçimlendirme ve bağlama uygun çeviri desteği bulunmalıdır.
- **SHOULD:** Cümleleri farklı dillerde bozulacak şekilde parçalara bölüp string birleştirme yapılmamalıdır. Tam cümle bağlamı çeviri sisteminde korunmalıdır.
- **SHOULD:** Çevirmenler için bağlam, açıklama ve gerekiyorsa ekran/özellik referansı sağlanmalıdır.
- **MUST:** Kullanıcı tarafından girilen içerik (rapor adı, açıklama, formül adı vb.) ürün arayüzünün çeviri kataloğuyla karıştırılmamalı; kullanıcı içeriği varsayılan olarak değiştirilmeden gösterilmelidir.

**Bütün yüzeyler ve tek terim sözlüğü ([D-024](../../DECISION-REGISTER.md#onaylı-kararlar), 3 Aralık 2026):**

- **MUST:** Merkezi çeviri sistemi yalnız panelde değil; tanıtım web sitesi, işlem e-postaları, bildirimler, dışa aktarma başlıkları, yardım metinleri ve sunucudan gelen hata mesajlarında da kullanılır. Sunucu kullanıcıya metin değil **hata kodu ve parametre** döndürür; metni istemcinin veya e-posta şablonunun kataloğu üretir.
- **MUST:** Finansal terimler ve durum etiketleri (ör. net satış, katkı payı, mutabık, tahmini, eksik, geçmiş boşluğu) **terim sözlüğünde bir kez** tanımlanır. Bütün yüzeyler aynı anahtarı kullanır; terim değişikliği tek yerden yapılır.
- **MUST:** Kural ilk satırdan geçerlidir. Prototip, pilot ve geçici metinler de kataloğa girer; "sonra kataloğa taşırız" yaklaşımı kullanılmaz.
- **MUST:** Koddaki sabit kullanıcı metni otomatik kontrolle (lint/CI) yakalanır; eksik çeviri anahtarı varsayılan dile düşer ve raporlanır.
- **SHOULD:** Kataloglar koddan ayrı dosyalarda tutulur; metin değişikliği iş mantığı değişikliği gerektirmez. İleride geliştirici olmayan kişilerin metin düzenleyebilmesi için çeviri yönetim aracına bağlanabilir.
- **MUST:** Yeni dil eklemek ekranları değiştirmez; yalnız o dilin katalog dosyası (ve tanıtım sitesinde sayfa karşılıkları) eklenir. Çeviri terim sözlüğüne bağlı kalır, insan tarafından gözden geçirilir; eksik anahtar raporu sıfır olmadan dil yayına alınmaz.
- **SHOULD:** Yeni dil öncesinde sahte yerelleştirme (uzatılmış ve aksanlı sahte metin) ile ekranlar sınanır; böylece Almanca gibi uzun metinlerde taşma veya kesilme önceden görülür. Sağdan sola diller §4.4 kurallarıyla ayrıca sınanır.
- **Açık:** İlk desteklenecek diller (öneri: Türkçe varsayılan, İngilizce ikinci) ve çeviri yönetim aracı ayrıca seçilir.

### 4.2. Dil seçimi ve profil

- Dil seçimine [ilk kurulumun](WORKSPACE-AND-ACCESS.md#24-onboarding-ve-ilk-kurulum) ilk ekranından erişilebilmelidir.
- İlk kurulumda tarayıcı/işletim sistemi dili başlangıç önerisi olarak algılanabilir.
- Kullanıcının açıkça seçtiği dil, sonraki oturumlarda profil tercihinden yüklenmelidir.
- Kullanıcı dilini profilinden istediği zaman değiştirebilmelidir.
- Dil değişikliği tercihen uygulama genelinde tam sayfa yenilemesine ihtiyaç duymadan uygulanmalıdır; teknik olarak mümkün olmadığı durumlar açıkça ele alınmalıdır.
- Desteklenmeyen dil için belirlenmiş bir fallback dili bulunmalıdır.
- Organizasyon desteklenen dilleri sınırlandırabiliyorsa bu politika kullanıcıya anlaşılır biçimde gösterilmelidir.

### 4.3. Locale, saat dilimi, tarih, sayı ve para birimi birbirinden ayrılmalı

Dil tercihi tek başına tarih/saat/para birimi davranışını belirlemek için yeterli değildir. Veri modelinde en azından şu alanlar ayrı kavramlar olmalıdır:

- `uiLocale`: Arayüz dili ve yerel biçimlendirme tercihi (ör. `tr-TR`, `en-US`).
- `timeZone`: Kullanıcının tercih ettiği IANA saat dilimi kimliği (ör. `Europe/Istanbul`).
- `currencyCode`: Para miktarının ait olduğu para biriminin kodu; iş verisinin niteliğidir, yalnızca sembol değildir.
- `measurementSystem` / unit preferences: Gösterim için tercih edilen ölçü sistemi/birimler.
- Veri alanının kendi semantiği: tarih mi, zaman damgası mı, para mı, oran mı, ölçü mü olduğu.

Kurallar:

1. **MUST:** Sayılar, tarihler ve para değerleri depolamada yerelleştirilmiş metin olarak tutulmamalıdır. Hesaplanabilir tipli değer ve gerekli metadata saklanmalıdır.
2. **MUST:** Tarih-saat gösteriminde locale ve görüntüleme saat dilimi açık olmalıdır. İşletmenin raporlama saat dilimi ve dönem sınırı ayrı bir kuraldır. Kişisel gösterim tercihi değiştiğinde raporlama dönemindeki kayıtların kapsamı korunur.
3. **MUST:** Bir anı temsil eden zaman damgası ile takvimsel `date-only` değer (ör. doğum tarihi, muhasebe dönemi tarihi) birbirinden ayrılmalıdır. `date-only` değer UTC dönüşümü nedeniyle bir gün ileri/geri kaymamalıdır.
4. **MUST:** Zaman dilimleri sabit `UTC+3` gibi ofsetlerle sınırlı modellenmemeli; IANA timezone ID ve güncel timezone verisi kullanılmalıdır.
5. **MUST:** Tarih/saat girdilerinde belirsiz formatlar (ör. `03/04/2026`) kullanıcıya açıkça çözdürülmeli; sessizce tahmin edilmemelidir.
6. **MUST:** Ondalık ve binlik ayırıcılar locale'e göre gösterilmeli; iç hesaplamalarda bu gösterim karakterleri kullanılmamalıdır.
7. **MUST:** Para birimi en azından ISO 4217 koduyla tanımlanmalıdır. Sadece `$`, `£` veya `₺` gibi sembollerle veri saklanmamalıdır.
8. **MUST:** Miktar ve ölçü birimleri değerle birlikte saklanmalıdır. Bilimsel/teknik veri alışverişinde UCUM gibi makine tarafından yorumlanabilir birim kod sistemi değerlendirilmelidir.
9. **MUST:** Bir para birimini veya ölçü birimini başka birine çevirmek, yalnızca gösterim tercihi gibi yapılmamalıdır. Dönüşüm gerekiyorsa dönüşüm oranı/kur, kaynak, zaman ve hassasiyet politikası açık olmalıdır.
10. **SHOULD:** Kullanıcı orijinal değeri ve birimi görebilmeli; birim dönüşümü yapıldıysa dönüştürülmüş değer ve dönüşüm bağlamı açıklanmalıdır.

**Kur verisi.** Özgün tutar, para birimi ve kaynakta varsa işlemde uygulanan kur korunur. Pilotun raporlarında gerekli tutarlar ortak para birimindeyse dış kur API'sine ihtiyaç yoktur. Dönüşüm gerektiğinde ve amaca uygun dönüşüm değeri kaynakta bulunmadığında dış kur verisi devreye alınır. Kur, kaynak ve hedef para birimi çifti ile referans tarihine göre alınır. Ülke veya kanal, kur isteğinin anahtarı olarak kullanılmaz.

İşlemde fiilen uygulanan kur ilgili tahsilatın mutabakatını, analitik referans kuru rapor dönüşümünü destekler. Kullanılan kurun kaynağı, tarihi ve türü izlenebilir olmalıdır. Sağlayıcı seçimi ve tatil, hafta sonu veya geçerli kur yayımlanmayan günlerde uygulanacak kural açıktır. [Finansal rapor para birimi ve kur verisi](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#41-rapor-para-birimi-ve-kur-verisi)

<a id="para-sozlesmesi"></a>
**Para tipi sözleşmesi ve sağlayıcı farkları (4 Aralık 2026, belge kontrolü).** Sağlayıcılar parayı farklı biçimlerde verir; ürün içinde tek biçime çevrilir.

| Kaynak | Tutarın biçimi | Not |
|---|---|---|
| Shopify Admin API | `MoneyV2`: `amount` keyfî hassasiyetli ondalık, **metin olarak** gönderilir; `currencyCode` ayrı. `MoneyBag` aynı tutarı mağaza para biriminde (`shopMoney`) ve müşterinin gördüğü para biriminde (`presentmentMoney`) birlikte verir. | [MoneyBag](https://shopify.dev/docs/api/admin-graphql/latest/objects/MoneyBag) · [Decimal](https://shopify.dev/docs/api/admin-graphql/latest/scalars/Decimal) |
| ikas Admin API | Fiyat alanları (`totalFinalPrice`, `totalPrice`, `netTotalFinalPrice`) GraphQL `Float`; `currencyCode`, isteğe bağlı `currencySymbol` ve `currencyRates` listesi ayrı. | [ikas sipariş](https://builders.ikas.com/docs/admin-api/orders) |
| Ödeme sağlayıcıları (ör. Stripe) | Tutar en küçük para biriminde tam sayı (10,99 USD = `1099`; 10 JPY = `10`); bazı para birimlerinde özel kurallar. | [Stripe para birimleri](https://docs.stripe.com/currencies) |

Kurallar:

1. **MUST:** Ürün içinde para her zaman **tutar + ISO 4217 kodu** çiftidir; tutar tam ondalık olarak (sözleşmelerde metin, veritabanında `NUMERIC`) taşınır. Bu tip [ortak sözleşmede](../../ARCHITECTURE-HYPOTHESES.md#cok-dilli-sozlesme) bir kez tanımlanır ve bütün dillerde oradan üretilir.
2. **MUST:** Her bağlayıcı sağlayıcının biçimini bu tipe çevirir. Metin ondalık doğrudan alınır; en küçük birimli tam sayı, **o sağlayıcının belgelediği** basamağa bölünür (çoğunlukla ISO 4217 basamağı; ör. Adyen CLP, CVE, IDR, ISK için farklı). Sağlayıcı basamağı ISO'dan farklıysa entegrasyon belgesine kaynağıyla yazılır; basamağa sığmayan tutar sessizce yuvarlanmaz, hata verir ([D-032](../../DECISION-REGISTER.md#onaylı-kararlar)); `Float` gelen alanlar (ikas) JSON'dan kayan noktalı sayıya dönüştürülmeden, kayıpsız okunur ve ham yanıt saklanır.
3. **MUST:** Kuruş basamağı sabit `2` varsayılmaz; **resmî ISO 4217 listesinin** yayın tarihli anlık görüntüsünden gelir (ör. JPY 0, KWD 3, IQD 3 basamak). Para birimi kodu da yalnız bu listeden doğrulanır; ISO'dan çıkmış tarihsel kodlar (ör. HRK, BGN) geçmiş kayıtlar için geçerlidir ama basamakları bilinmediğinden yuvarlanmaz. CLDR (`Intl`) yalnız gösterim biçimi içindir, basamak kaynağı değildir ([D-032](../../DECISION-REGISTER.md#onaylı-kararlar)).
4. **MUST:** Bir işlemin birden fazla para birimi olabilir: işlem (müşterinin gördüğü), mağaza ve rapor para birimi. Hepsi kendi tutarı, kuru, kur kaynağı ve tarihiyle ayrı saklanır; biri diğerinin yerine yazılmaz.
5. **MUST:** Farklı para birimleri dönüştürülmeden toplanmaz; kur yoksa toplam kısmi işaretlenir (yukarıdaki kur kuralı). Ortak sözleşmedeki düşük seviyeli `add`/`sub` yalnız tutar aritmetiğidir ve para birimine bakmaz; finansal, anlamsal ve kullanıcı tanımlı hesaplar para birimi (ve birim) uyumunu ayrıca zorunlu kılar, farklı para birimini ancak doğrulanmış dönüşümden sonra birleştirir.
6. **MUST:** Gösterim, kullanıcının `uiLocale` değeri ve para birimi koduyla platform API'sine (`Intl.NumberFormat`, CLDR) bırakılır. Sembolün önde mi arkada mı olduğu, ayırıcılar ve kuruş basamağı oradan gelir (ör. `de-DE` + EUR → `123.456,79 €`; `en-US` + USD → `$3,500.00`); elle birleştirme yapılmaz. Aynı ekranda birden fazla "$" para birimi varsa sembol yerine kod (`USD`, `CAD`) gösterilir. [MDN Intl.NumberFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat)
7. **MUST (D-032), içerik açık (G2/D-004):** Yuvarlama tek küresel mod değildir; bağlama göre (döviz dönüşümü, vergi, fatura satırı, rapor gösterimi) seçilen ve kaynağı yazılı bir politikadır. Hangi bağlamda yarıyı yukarı veya en yakın çifte kullanılacağı ve yuvarlamanın satırda mı toplamda mı yapılacağı finans uzmanı ve referans örneklerle D-004'te belirlenir; karar verilmemiş politikayla yuvarlama reddedilir. Bugün kaynağıyla doğrulanmış tek politika avro ulusal para dönüşümüdür (AB 1103/97 md. 5: sente, tam yarıda yukarı).
8. **MUST (D-032):** Dışa yazılan sistemin hassasiyet sınırı (ör. Google `Money` 9 ondalık) entegrasyon sözleşmesinde belirtilir; sınırda açıkça seçilen ölçek ve modla yuvarlanır, sessizce kesilmez.

<a id="para-resmi-kaynaklar"></a>
**Resmî kaynaklarla karşılaştırma (5 Aralık 2026, tarayıcıyla birincil kaynaklardan okundu; [İP-1](../../ARCHITECTURE-HYPOTHESES.md#deneme-kapanis) uygulamasıyla kıyaslandı).**

| Kaynak | Ne diyor | Bizim durumumuz |
|---|---|---|
| [ISO 4217 List One (SIX, yayın 17 Eylül 2026)](https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards.html) | Para birimi kodları ve resmî küçük birim basamakları; 178 kayıt | Karşılaştırma anında İP-1 listeyi CLDR'den üretiyordu ve bu kural 3 ile çelişiyordu; D-032 ile ISO anlık görüntüsüne geçildi. Karşılaştırma: **15 para biriminde basamak farklı** (ör. IQD CLDR 0 / ISO 3; AFN, ALL, IRR, LBP, RSD, YER… CLDR 0 / ISO 2); CLDR listesinde ISO'dan çıkmış **6 kod** var (ANG, BGN, CUC, HRK, SLL, ZWL); ISO'da olup CLDR'de olmayan 11 kod var (ör. XAD, VED, fon kodları). Pilot para birimleri (TRY, USD, EUR, JPY, KWD) iki kaynakta aynı. Yuvarlamanın bu 5 para birimiyle sınırlanması doğru güvenlik önlemiydi |
| [Adyen para birimi kodları](https://docs.adyen.com/development-resources/currency-codes) | API tutarları küçük birim tam sayı; CLP, CVE, IDR, ISK için Adyen'in basamağı ISO'dan farklı ve **Adyen tablosu geçerli** | Kural 2 "ISO basamağına böl" diyor; kanıt, en küçük birim çevriminde **sağlayıcının belgelediği basamağın** esas alınması gerektiğini gösteriyor (öneri, aşağıda) |
| [Google `google.type.Money`](https://github.com/googleapis/googleapis/blob/master/google/type/money.proto) ve [`google.type.Decimal`](https://github.com/googleapis/googleapis/blob/master/google/type/decimal.proto) | Money: ISO 4217 kodu + `units` (int64) + `nanos` (en çok 9 ondalık). Decimal: metin; yalnız `.` ayırıcı, binlik ayırıcı yok; servis desteklediği aralığı, hassasiyeti ve ölçeği **belgelemeli**, aralık dışını hata ile reddetmeli | Uyumlu: tutar metin, sınırlar belgeli (28+18) ve aralık dışı reddediliyor. Bizim 18 ondalık basamağımız Google Money'nin 9 basamağından geniş: Google sistemlerine (ör. reklam API'leri) yazarken sınırda açık yuvarlama gerekir |
| [PostgreSQL sayısal tipler](https://www.postgresql.org/docs/current/datatype-numeric.html) ve [`money` tipi](https://www.postgresql.org/docs/current/datatype-money.html) | `numeric` tam değerlidir ve yuvarlamada eşitliği sıfırdan uzağa götürür; `NaN`/`Infinity` özel değerlerdir. `money` tipi tek, yerel ayara bağlı ondalık hassasiyet kullanır; para için kayan nokta önerilmez | Uyumlu: `numeric` + CHECK ile `NaN`/`Infinity` reddi; ölçülen HALF_UP eşitliği belgeyle aynı. `money` tipi çok para birimli ürüne uygun değil, kullanılmıyor |
| [Python `decimal`](https://docs.python.org/3/library/decimal.html) ve [decimal.js API](https://mikemcl.github.io/decimal.js/) | Python varsayılanı 28 basamak + yarıda çifte; decimal.js varsayılanı 20 basamak + yarıda yukarı; parasal yuvarlama için `quantize` / `toDecimalPlaces` | Varsayılanlar **farklı**; İP-1 ikisini de 64 basamağa ve açıkça seçilen moda sabitliyor (testli) |
| [AB 1103/97 sayılı Tüzük, md. 4–5 (EUR-Lex)](https://eur-lex.europa.eu/eli/reg/1997/1103/2001-01-01/eng) | Avro dönüşümünde tutar en yakın sente yuvarlanır, tam yarıda yukarı; dönüşüm kurları 6 anlamlı basamakla kullanılır, yuvarlanmaz/kesilmez; ters kur kullanılmaz; ulusal paralar arası dönüşüm avro üzerinden | Yuvarlama kuralının **bağlama ve hukuka göre** değişebileceğinin kanıtı (D-004): tek bir küresel mod yerine kural türü + yetki alanı. Kur kuralları ileride döviz dönüşümü (rapor para birimi) için girdi |
| [ethereum.org — ether birimleri](https://ethereum.org/developers/docs/intro-to-ether/) | En küçük birim wei = 10⁻¹⁸ ether | 18 ondalık basamak sınırı bu ölçeği taşıyor; kripto ürün kapsamında değil, ISO kodu yok |

Doğrulanamayanlar: Stripe para birimi sayfası bu oturumdaki tarayıcıda açılmadı; ISO 20022 tutar tipinin resmî şeması (toplam/ondalık basamak sınırı) bulunamadı, yalnız ikincil kaynaklar var.

**Öneriler — 5 Aralık 2026'da onaylandı ([D-032](../../DECISION-REGISTER.md#onaylı-kararlar)); kurallar 2, 3, 7 ve 8 buna göre güncellendi:** (a) Para birimi kodu ve küçük birim için tek kaynak resmî ISO 4217 listesi olur (yayın tarihiyle sürümlü anlık görüntü); geçmiş kayıtlar için ISO'nun tarihî kod listesi de geçerli sayılır (ör. BGN, HRK geçmiş siparişlerde görülebilir); CLDR yalnız gösterim biçimi için kullanılır. (b) Kural 2 netleşir: sağlayıcının en küçük birim tam sayısı, o sağlayıcının belgelediği basamakla çevrilir; ISO'dan farklıysa entegrasyon belgesine yazılır. (c) Dışa yazılan sistemin hassasiyet sınırı (ör. Google Money 9 ondalık) entegrasyon sözleşmesinde belirtilir, sınırda açık yuvarlama yapılır. (d) Yuvarlama kuralı tek küresel mod değil, bağlama göre (dönüşüm, vergi, fatura satırı, rapor) seçilen ve kaynağı yazılı bir politika olarak D-004'te karara bağlanır.

**Mimari denemedeki uygulama (5 Aralık 2026, *sentetik testte geçti*; ürün kodunda değil).** ISO anlık görüntüsü [`contracts/iso4217.json`](../../../experiments/arch-spike/contracts/iso4217.json) (List One 17.09.2026: 178 kayıt; List Three'den 129 tarihsel kod; dosya indirilmedi, tarayıcıda okunup sayımla karşılaştırıldı). Geçerli kod 294 (165 basamaklı güncel + 129 tarihsel). Sağlayıcı istisnaları [`provider-minor-units.json`](../../../experiments/arch-spike/contracts/provider-minor-units.json) (şimdilik yalnız Adyen), bağlam politikaları [`rounding-policies.json`](../../../experiments/arch-spike/contracts/rounding-policies.json). TypeScript ve Python aynı referans örnekleri ve rastgele gidiş-dönüş testleriyle aynı sonucu ve aynı hata kodunu veriyor; bağımsız incelemenin bulduğu dil farkları düzeltildi, politika para birimine bağlandı (avro dönüşümü yalnız EUR). Test etmediğimiz: gerçek bir Adyen/Stripe yanıtı, ISO listesinin otomatik yenilenmesi. Ürün kodu için not (6 Aralık 2026): anlık görüntü yayın tarihiyle sürümlü ama denemede tek anlık görüntü var; "o tarihte geçerli basamak" sorgusu yok. Güncel bir para biriminin basamağı ileride değişirse eski kayıtlar yeni basamakla yuvarlanır. Öneri (karar değil): ürün kodunda yuvarlama, kaydın tarihinde geçerli anlık görüntüyle yapılsın.

**Sipariş zamanı ve tarih filtresi.** Sağlayıcıdan bağımsız ortak kural olarak sipariş zamanı, satış kanalının bildirdiği ve anlamı doğrulanmış sipariş zamanı alanından alınır. Tek kanallı ve birleşik sipariş raporlarında “Bugün”, “Dün” ve seçilen tarih aralıklarının sınırları işletmenin raporlama saat dilimine göre hesaplanır. Aktarım zamanı veri güncelliği için, kullanıcının saat dilimi ayrıntı gösterimi için kullanılır. Bu iki bilgi siparişin rapor dönemini değiştirmez.

- **Raporun kullandığı tarih.** Rapor ve varsa dışa aktarımı, filtreleme ve gruplamada hangi olay tarihinin kullanıldığını belirtir. Sipariş, iade ve tahsilatın olay zamanları ayrı tutulur. İade ve tahsilatın hangi finansal döneme yazılacağı ve geçmiş raporları nasıl etkileyeceği D-004 kapsamında açıktır.
- **Yalnız günlük toplam gelirse.** Kaynağın yerel günü ve biliniyorsa saat dilimi korunur. İşlem zamanları olmadan toplam başka bir saat diliminin günlerine kesin tutar olarak bölünmez. Ortak raporlama aralığıyla eşdeğerlik gösterilemiyorsa birleşik raporda bu kapsam sınırı belirtilir.
- **İşletmenin raporlama saat dilimi değişirse.** Üretilmiş rapor sürümünde kullanılan saat dilimi ve tarih aralığı izlenir. Yeni ayarın geçmiş dönemlere uygulanması ve yeniden hesaplama koşulları ayrı karar olarak açık kalır.

[Finansal raporlarda tarih ve dönem kuralları](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#31-tarih-filtresi-ve-raporun-dönem-kuralları)

**İkas doğrulaması açık.** İkas panelindeki sipariş tarihine karşılık gelen v2 API alanı, bu projeye ait izinli mağazada henüz doğrulanmadı. Aynı siparişin paneldeki tarihi ve API zaman alanları karşılaştırılacak. Gece yarısına yakın bir kayıtla tarih filtresinin doğru güne dahil ettiği de sınanacak. [İkas doğrulama planı](../../integrations/commerce-platforms/IKAS.md#7-aşama-doğrulaması-ve-açık-boşluklar)

### 4.4. Sağdan sola (RTL) ve karma yönlü metin

- **MUST:** Altyapı yalnızca soldan sağa (LTR) dilleri varsaymamalıdır.
- **MUST:** RTL diller için belge yönü, bileşen yönü ve satır içindeki karma metin yönü yönetilebilmelidir.
- **SHOULD:** CSS'te `left/right` varsayımları yerine mantıksal yön özellikleri (`inline-start`, `inline-end`, `block-start`, `block-end`) tercih edilmelidir.
- **MUST:** Arapça/İbranice metin içinde URL, kod, sayı ve LTR parçası bulunduğunda bidi izolasyonu ve doğru metin yönü ele alınmalıdır.
- **MUST:** Yön değişikliği yalnızca metnin hizasını değiştirmek olarak görülmemeli; menü açılış yönü, ikon yerleşimi, panel sırası ve gezinme akışı da test edilmelidir.

### 4.5. Tarih ve sayı biçimlendirme uygulaması

Web arayüzünde yerel biçimlendirme için platformun standart internationalization API'leri (`Intl.DateTimeFormat`, `Intl.NumberFormat` vb.) veya bunlarla uyumlu bir katman kullanılmalıdır. Locale verisi için Unicode CLDR yaklaşımı referans alınmalıdır. Kendi tarih/sayı biçimlendirme motorumuzu yazmak varsayılan tercih olmamalıdır.

---

<a id="iletisim-dili"></a>
### 4.6. İletişim dili ve e-posta yerelleştirmesi (15 Aralık 2026)

**Onay durumu (kullanıcı, 15 Aralık 2026):** Varsayılan e-posta dilinin İngilizce olması, kavramların ayrı tutulması, konumun dil tercihini değiştirmemesi ve güvenlik, finans ve hukuk içeriğinin insan incelemesi olmadan otomatik çeviriyle gönderilmemesi **onaylandı** ([D-025 eki](../../DECISION-REGISTER.md#onaylı-kararlar)). Aşağıdaki ayrıntılı sözleşmeler tasarımdır ve Faz 1 iletişim kodundan önce `contracts/` altında kesinleşir. Çok dilli kampanya ve çeviri yönetim aracı ilgili aşamayı bekler.

D-024, D-025, D-035 ve D-036 korunur. Bu bölüm yalnız eksik sözleşmeleri ekler. Dayanaklar:
- BCP 47: RFC 5646 dil etiketleri; RFC 4647 "lookup", yani etiketi sondan kısaltarak geri düşme;
- CLDR çoğul kuralları;
- IANA saat dilimi veritabanı;
- W3C dil seçimi rehberleri;
- Keycloak deneyi: kullanıcı `locale` özniteliği e-postayı Türkçe üretti ([kimlik deneyi](../../research/identity-session-and-access.md#kimlik-deney-sonuclari-2)).

Kurum kaynaklarının kanıt sınıfı:
- **Auth0:** Kendi belgesine göre e-posta türü başına tek şablon var ve çok dillilik şablon içi koşullarla sağlanıyor (müşteriye sunulan ürünün belgesi).
- **Amazon SES:** Belgesinde şablon ve kişiselleştirme var; dil seçimi özelliği yok. Dil başına şablonu bizim seçmemiz gerekir.
- **Shopify** ([yardım sayfası](https://help.shopify.com/en/manual/international/languages/checkout-and-notifications), okundu): müşteri bildirimi, çevirisi varsa siparişin verildiği dilde gider; yönetici müşterinin bildirim dilini değiştirebilir. Çevirisi yoksa ne olduğu ve çeviri onayı sayfada yazmıyor; bu yüzden ikisini kendi sözleşmemizde tanımlıyoruz (madde 3 ve 4).

**1. Ayrı yönetilen kavramlar:**
1. arayüz dili (`uiLocale`, mevcut);
2. **iletişim dili** (`communicationLocale`; boşsa arayüz dili);
3. tercih edilen biçim yereli;
4. saat dilimi (IANA, mevcut);
5. ülke ve hedef pazar;
6. işletmenin raporlama saat dilimi (mevcut);
7. iş verisinin para birimi (mevcut);
8. iletişim izinleri ve uygulanacak hukuki politika ([ülke karşılaştırması](../../research/communication-and-email-delivery.md#ulke-karsilastirmasi)).

Konuma dayalı kural: IP adresi, fiziksel konum veya VPN değişikliği açıkça seçilmiş dili değiştirmez. Konum yalnız ilk öneri için ve kullanıcı seçimine kadar kullanılabilir (W3C: `Accept-Language` tek başına yerel belirlemek için yetmez).

**2. Dil seçim önceliği (BCP 47 lookup ile, desteklenen dillere karşı):**

| Alıcı | Öncelik |
|---|---|
| Hesabı olan kullanıcı | iletişim dili → arayüz dili → işletmenin varsayılan dili → platform varsayılanı |
| Davet edilen kişi (hesabı yok) | daveti gönderenin seçtiği davet dili → işletmenin varsayılan dili → platform varsayılanı. Kabulden sonra kendi seçimi geçerli |
| Hesabı olmayan bülten abonesi | kayıt sırasında seçilen dil (abonelik sayfasının dili) → platform varsayılanı |

**Platform varsayılan e-posta dili İngilizcedir** (kullanıcı kararı, 15 Aralık 2026). Yalnız geri düşme dilidir; kullanıcının seçtiği dilin yerine geçmez.

**3. Eksik çeviri ve desteklenmeyen dil (kategoriye göre):**

| Kategori (D-035) | Kural |
|---|---|
| (a) Güvenlik ve kimlik | **Sessizce kaybolmaz.** Önce lookup ile geri düşülür, sonra platform varsayılan diliyle gönderilir. Olay kaydına "geri düşüldü" işaretlenir |
| (b) Hizmet ve işlem | Geri düşme serbest; işaretlenir |
| (c) Ürün bildirimi | O dilde onaylı sürüm yoksa gönderilmez veya varsayılan dille gönderilir; kampanya ayarıdır |
| (d) Pazarlama, bülten ve hukuki metin | **Onaylanmamış dil sürümü kullanılmaz;** o dil için gönderilmez |

**4. Şablon sözleşmesi** (D-024 merkezi dil sistemi bütün e-posta ve bildirim kategorilerinde):
- **Yerelleştirilen öğeler:** konu, HTML gövde, düz metin sürümü, düğmeler, alt bilgi, tarih, saat, sayı ve para biçimi (CLDR), erişilebilirlik metinleri, bağlantılar (dil önekli sayfalara).
- **Terimler:** Ortak terim sözlüğü kullanılır.
- **Sürüm ve onay:** Şablonlar sürümlüdür. Dil başına yayın ve onay durumu tutulur.
- **Otomatik denetimler:**
  - eksik çeviri;
  - parametre doğrulaması (her dil sürümü aynı parametre kümesini kullanır);
  - UTF-8;
  - sağdan sola dil (RTL) yönü.
- **Otomatik çeviri:** Güvenlik, finans ve hukuk içeriği insan incelemesi olmadan otomatik çeviriyle yayımlanmaz.

**5. Kuyrukta beklerken dil değişirse:**

| Kategori | Kullanılan dil |
|---|---|
| Güvenlik ve kimlik iletileri | Gönderim anındaki güncel tercih (kullanıcının anlaması öncelikli) |
| Hizmet ve işlem kayıtları (fatura, makbuz, hukuki bildirim) | Olay anındaki dil (belgenin kendisi o anın kaydıdır) |
| Pazarlama | Gönderim anındaki tercih |

Gönderilen dil ve şablon sürümü kaydedilir; içerik günlüğe yazılmaz.

**6. Çok dilli kampanya ve bülten (iç operasyon platformu, D-036):**
- **Dil sürümleri:** Bir kampanyanın birden çok dil sürümü olur.
- **Filtreler:** dil, ülke, hedef pazar, segment, abonelik ve izin durumu bağımsız filtrelenir.
- **Dil başına:** önizleme, çeviri onayı, gönderime uygun alıcı sayısı ve teslim istatistiği.

**7. Zamanlama sözleşmesi:**
- **Yerel saatle planlama:** Bülten, kampanya ve rutin rapor alıcının IANA saat dilimindeki yerel saate planlanabilir. Sabit UTC ofseti saklanmaz.
- **Yaz saati geçişi:**
  - var olmayan yerel saat (ileri alma) → ilk geçerli ana kaydırılır;
  - iki kez yaşanan yerel saat (geri alma) → ilk geçiş kullanılır.
- **Tekrar yok:** Tekrar önleme anahtarı `alıcı + kampanya + planlanan yerel tarih ve saat` biçimindedir; geçişte tekrar veya atlama olmaz.
- **İstisna:** Güvenlik ve acil hizmet iletileri yerel gönderim saatini beklemez.

**8. Kimlik sağlayıcıyla ilişki (iki ayrı dil sistemi oluşmaz):**
- **Tek gerçek kaynak:** Dil tercihinin tek gerçek kaynağı bizim profilimizdir. Kimlik sağlayıcısındaki `locale` özniteliği bundan eşitlenir.
- **Faz 1:**
  - Keycloak'ın kimlik e-postaları bizim SMTP rölemize (D-035) gider. Deneyde bu yolla Türkçe e-posta üretildi.
  - Keycloak teması, metinleri D-024 kataloğundan üretilmiş dosyalarla geçersiz kılar.
- **Sonraki aşama:** Kimlik olayları (parola sıfırlama, doğrulama) Keycloak olay dinleyicisiyle bizim iletişim servisimize taşınır ve şablonlar tek yerde kalır.
- **Personel tarafı:** Müşteriye giden teknik bildirimlerin dili ile personelin iç operasyon ve alarm dili ayrıdır.

**9. Aşamalar:**
- **Faz 0:** Bu sözleşmeler.
- **Faz 1 kimlik geliştirmesi:** Temel çok dilli işlem e-postaları; kategori (a) ve (b).
- **İlgili aşamaya bırakılanlar:** Gerçek gönderim, gelişmiş kampanya yönetimi ve çeviri yönetim aracı. Uygulama içi bildirim, anlık bildirim ve SMS aynı talep sözleşmesine yeni kanal olarak eklenir.

## 5. Erişilebilirlik ve klavye odaklı kullanım

**Pilot önceliği erişilebilirliktir.** Pilotta açılan her işlev için temel klavye, odak ve yardımcı teknoloji davranışı aynı fazda tasarlanır ve kabulde sınanır. Yeni işlevler açıldıkça aynı kurallar uygulanır. Ürüne özel kısayollar ve sürükleme, ilgili kullanım ihtiyacı oluştuğunda aşamalı olarak açılır.

### 5.1. Uyum hedefi

- **Ürün hedefi:** WCAG 2.2 AA düzeyini temel erişilebilirlik kabul kriteri olarak benimsemek.
- Bu hedef tek başına otomatik uygunluk veya sertifikasyon iddiası oluşturmaz. Uygunluk, tüm kapsam için test ve değerlendirmeyle doğrulanmalıdır.
- Özel etkileşimli bileşenlerde W3C WAI-ARIA Authoring Practices Guide (APG) desenleri izlenmelidir.
- Uygun olduğunda özel ARIA widget'ı yazmak yerine yerel HTML semantiği ve native form kontrolleri tercih edilmelidir.

### 5.2. Zorunlu davranışlar

- **MUST:** Tüm temel işlevler klavyeyle kullanılabilmelidir.
- **MUST:** Klavye odağı görünür, tahmin edilebilir ve mantıklı sırada olmalıdır.
- **MUST:** Kullanıcı klavye odağını bir bileşene girdikten sonra klavyeyle o bileşenden çıkabilmelidir; keyboard trap oluşmamalıdır.
- **MUST:** Form alanlarının programatik olarak belirlenebilir etiketi bulunmalıdır.
- **MUST:** Hatalar sadece renkle anlatılmamalı; metinsel açıklama ve ilgili alana bağlantı sağlanmalıdır.
- **MUST:** Dinamik durum değişiklikleri (kaydediliyor, kaydedildi, hata, sorgu tamamlandı, ilerleme) yardımcı teknolojilere uygun şekilde duyurulmalıdır.
- **MUST:** Renk tek başına bilgi taşıma yöntemi olmamalıdır.
- **MUST:** Metin ve etkileşim öğeleri kontrast, yeniden boyutlandırma ve reflow ihtiyaçları gözetilerek tasarlanmalıdır.
- **MUST:** Animasyon/hareket azaltma tercihi dikkate alınmalıdır; otomatik hareket kritik bilgiye erişimi engellememelidir.
- **MUST:** Modal, popover, menü, sekme, ağaç görünümü ve grid gibi bileşik bileşenlerde odak yönetimi ve klavye davranışı tanımlanmalıdır.
- **SHOULD:** Grafiklerin kritik bilgisi erişilebilir metinsel özet ve gerektiğinde tablo/veri alternatifiyle sunulmalıdır.
- **SHOULD:** Uzun veri tabloları için ekran okuyucu başlık/kolon ilişkileri, satır ve hücre konumu ile klavye gezinme modeli test edilmelidir.

### 5.3. Kısayol sistemi

Ürüne özel kısayollar merkezi bir komut kaydında tanımlanır. Pilotun bağlantı ve rapor inceleme akışları görünür denetimler ve standart klavye davranışlarıyla tamamlanır. Ürün genelinde özel bir tuş ataması pilotun ön koşulu değildir.

- Komutun adı, kapsamı, etkin olduğu ekran ve düzenleme durumu, varsayılan tuşu, platform karşılığı, yetki koşulu ve çakışma davranışı kayıtlı olmalıdır.
- Windows/Linux ve macOS için `Ctrl` / `⌘ Command` eşlemesi ele alınmalıdır.
- Açılan kısayollar ilgili görünür komutun yanında veya yardım alanında keşfedilebilir olmalıdır. Kısayol ve görünür komut aynı kapsam ve yetki denetimlerini kullanır.
- Metin alanı, açık pencere ve aktif editör kendi klavye bağlamını korur. Uygulama eşlemeleri desteklenen tarayıcılar, Türkçe klavye, işletim sistemi ve yardımcı teknolojilerle çakışma açısından sınanır.
- Sadece harf/karakter tuşuyla tetiklenen global kısayollar kullanılmamalı; kullanılırsa WCAG 2.1.4 seçeneklerinden biri (kapatma, yeniden eşleme veya yalnızca ilgili bileşen odaktayken etkin olma) sağlanmalıdır.
- Kısayollar temel klavye erişiminin yerine geçmemelidir.

**İlk düzenleme komutları.** İlgili düzenleme yüzeyi kullanıma açıldığında aşağıdaki eşlemeler aktif bağlamda sınanır. Görünür denetimler aynı işlemleri sunar.

| Komut | Etkin bağlam ve sonuç |
|---|---|
| **Kaydet** · `Ctrl/Cmd + S` adayı | Aktif kişisel düzeni veya yetkili taslağı kaydeder. Bekleyen otomatik kayıt varsa kaydı başlatır. “Kaydedildi” durumu sunucu onayıyla gösterilir. Finansal düzeltmeyi rapora uygulama, önizleme ve yetkili onaya sahip ayrı bir komuttur. |
| **Geri al** · `Ctrl/Cmd + Z` | Aktif düzenleyicide geri alınabilir son değişikliği geri alır. Metin alanı odaktaysa alanın doğal geri alma davranışı korunur. Finansal düzeltmeler ve geçmiş sürüm geri yükleme §6.2–6.3'teki ayrı akışları kullanır. |
| **İleri al** | İlgili editörün geri alma kapsamındaki işlemi yeniden uygular. Varsayılan tuş eşlemesi desteklenen platform ve tarayıcıda doğrulanır. |

**Sonraki faz adayları.** Komut paleti, `Ctrl/Cmd + K` eşlemesi, gelişmiş tablo kısayolları ve tam kısayol ayarları, sık kullanılan işlemler doğrulandığında değerlendirilir. Kişiselleştirme açıldığında izin verilen komutlar için yeniden atama, kapatma, varsayılana döndürme ve aynı bağlamdaki çakışmayı gösterme sunulur. Bu tercih kullanıcıya aittir. WCAG 2.1.4 kapsamındaki kontroller, ilgili tek karakter kısayolu açıldığı andan itibaren uygulanır. [VS Code Web kısayol sınırları](https://code.visualstudio.com/docs/remote/vscode-web#_keyboard-shortcuts) · [Eşleme ve çakışma örnekleri](https://code.visualstudio.com/docs/configure/keybindings)

### 5.4. Erişilebilirlik doğrulaması

Her yeni ortak bileşen ve kritik akış için aşağıdaki doğrulamalar yapılmalıdır:

1. Klavye ile uçtan uca kullanım.
2. Görünür focus ve focus sırası.
3. Ekran okuyucu ile isim/rol/değer ve durum duyuruları.
4. Kontrast, zoom/reflow ve hareket azaltma kontrolleri.
5. Otomatik erişilebilirlik taraması.
6. Özel etkileşimlerde WAI-ARIA APG desenine uygunluk incelemesi.

Otomatik tarama manuel klavye ve ekran okuyucu testinin yerine geçmez.

**Pilot kabul örnekleri**

- Kullanıcı yalnız klavyeyle dil seçebilmeli, zorunlu işletme alanlarını tamamlayabilmeli ve **Şimdilik geç** ile bağlantısız Genel Bakış'a ulaşabilmelidir. Ekran okuyucu alanın zorunlu olup olmadığını, varsa hatayı ve veri durumunu açıklayabilmelidir.
- İkas kurulumu, bağlantı hatasından toparlanma ve bağlantı sonucunu okuma klavyeyle tamamlanabilmelidir. İsteğe bağlı muhasebe bağlantısı gösteriliyorsa bağlama ve geçme eylemlerinin ikisi de erişilebilir olmalıdır.
- Raporun tarih ve kanal filtreleri klavyeyle kullanılabilmelidir. Uygulanan filtre kapsamı ve yenilenen sonuç anlaşılabilir olmalıdır. Arka plan eşitlemesi odağı korur. Odaktaki öğe kaldırılırsa odak mantıklı bir sonraki denetime taşınır.
- Maliyet düzenleme açılırsa klavyeyle taslak kaydetme, hata düzeltme, önizleme ve açık onayla rapora uygulama sınanır. Pencere kapandığında odak uygun denetime döner ve kaydedilmemiş taslak için tanımlanan çıkış davranışı çalışır.

### 5.5. Sürükle-bırak ve alternatif denetimler

Sürükleme, gerek duyulan yüzeyler için bir özelliktir. Açıldığında aynı sonuç tıklama veya dokunmayla sürüklemeden ve klavyeyle elde edilebilmelidir.

- Dosya yüklemede **Dosya seç** denetimi aynı doğrulama ve önizleme yoluna gider.
- Kart ve sütun sıralamada konuma uygun **Yukarı taşı**, **Aşağı taşı**, **Sola taşı** veya **Sağa taşı** eylemleri sunulur. Taşıma sonrası odak öğede kalır ve yeni konumu duyurulur.
- Panel boyutu değiştirilebiliyorsa sürükleme tutamacına ek olarak boyut seçimi veya **Büyüt** ve **Küçült** denetimleri sunulur.

[W3C sürükleme ölçütü ve tek işaretçi alternatifleri](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)

---

