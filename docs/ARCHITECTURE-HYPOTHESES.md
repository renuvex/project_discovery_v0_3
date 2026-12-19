# Mantıksal mimari hipotezleri — karar değildir

[Merkez indeks](INDEX.md) · [Ürün başlangıcı](PRODUCT-BASELINE.md) · [Karar kaydı](DECISION-REGISTER.md)

| Mantıksal alan | Sorumluluk | Güven sınırı |
|---|---|---|
| Experience | Panel, terminal, kullanıcı dokümantasyonu | Sadece güvenli ve yetkili sonuçlar |
| Control | Tenant, kimlik, entitlement, politika, quota | Yönetim yetkisi ayrı |
| Integration | Connector, kaynak veri, retry, karantina; [sağlayıcı sözleşmesi](INTEGRATION-STANDARD.md) | Dış veri güvenilmez; kimlik bilgileri izole |
| Commerce/Finance | Kanonik olaylar, finans kuralları, mutabakat | Tenant bazında özel veri ve sonuç |
| Semantic/Query | Metrik, boyut, filtre, toplama, veri kalitesi | Türetilmiş veri yetkisi |
| Shared Knowledge | Lisanslı global olay/ekonomi/bilim verisi | Özel müşteri girdisi içermez |
| Restricted Intelligence | Bilimsel yürütme, hesaplama grafiği, etki, tahmin | Sunucu tarafında, tenant kapsamı |
| Research | Deney, model registry, benchmark, release | Üretimden ayrılmış; yetkili erişim |
| Management | Telemetri, yedek, kurtarma, güvenlik | Ayrı operasyon rolleri |

Bu alanlar fiziksel servis listesi değildir. Kritik finansal sonuçların doğruluğu ile dış istihbarat/AI kullanılabilirliği birbirinden bağımsız olmalıdır (SRC-115, 138, 245–251, 289).

<a id="teknoloji-adaylari"></a>
## İlk teknoloji karşılaştırması (öneri)

- Ana backend: Go, Java + Spring Boot/Modulith, TypeScript + Fastify, C# + ASP.NET Core. Rust/Axum ve Rails de alternatif olarak değerlendirilir.
- Panel: React/Vite ve Next.js aynı yoğun analitik senaryoda karşılaştırılır; kamu sitesi ve oturumlu uygulama ayrı ihtiyaçtır.
- İşlemsel veri: PostgreSQL güçlü aday; alternatifler ve tenant modeli doğrulanmalıdır.
- Bilimsel yürütme: Python ekosistemi; DuckDB/Polars/Arrow gibi açık araçlar, gerekli durumda Rust; üretim hesaplaması referans testlere tabi.
- Analitik: PostgreSQL özetleri ile ClickHouse veya uygun analitik motorlar karşılaştırılır. Başlangıçtan her veri sistemi kurulmaz.
- Başlangıç topolojisi: modüler çekirdek, ayrılabilir worker, özel araştırma ve hesaplama güven sınırları. Fiziksel ayrımlar tehdit, iş yükü ve operasyon maliyetine göre seçilir.

İlk araştırma referansları: [Go diagnostics](https://go.dev/doc/diagnostics), [Spring Modulith](https://spring.io/projects/spring-modulith/), [Fastify plugins](https://fastify.dev/docs/latest/Reference/Plugins/), [ASP.NET Core performance](https://learn.microsoft.com/en-us/aspnet/core/performance/overview), [DuckDB Python](https://duckdb.org/docs/stable/clients/python/overview). Bu kaynaklar araç yeteneklerini destekler; projeye özgü performans üstünlüğünü kanıtlamaz.

**3 Aralık 2026 — adayların ölçüm kapsamı.** API ve bağlayıcı için Go, JVM, TypeScript veya .NET arasından iş yüküne ve bakım kapasitesine göre kısa liste oluşturulur. Rust/Axum uygun bir API adayı olarak aynı koşullarda denenebilir. Hesaplamada önce uygun hazır motor ölçülür. Örneğin Python üzerinden Polars'ın Rust çekirdeği kullanılabilir. Özel bir Rust uygulaması, profil belirli bir hesaplama darboğazı gösterdiğinde aynı veri, doğruluk koşulları ve kaynak bütçesinde karşılaştırılır. Dağıtım ve yönetilen servis kararı D-007, uygulama adayları D-008, bilimsel yöntem ve veri uygunluğu D-009 kapsamında açık. [Axum](https://github.com/tokio-rs/axum) · [Rust bellek sahipliği](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html) · [Polars](https://docs.pola.rs/) · [G3 ölçüm planı](platform/PERFORMANCE_ENGINEERING_STANDARD.md#teknoloji-poc-olcum-plani)

Shopify'ın modüler çekirdek deneyimi, bileşen bağımlılıklarının yönetimi için bir örnektir. Discord'un Read States vakası, belirli bir Go servisinde ölçülen gecikme sıçramalarının Rust alternatifini deneme gerekçesi olduğunu gösterir. Projemiz için karar kanıtı, kendi iş yükümüzün sonuçlarıdır. [Shopify mühendislik yazısı](https://shopify.engineering/shopify-monolith) · [Discord Read States vakası](https://discord.com/blog/why-discord-is-switching-from-go-to-rust)

<a id="adr-d008-taslak"></a>
## ADR taslağı — D-008 teknoloji ve fiziksel sınırlar (dil ve yığın 4 Aralık 2026 onaylı; diğer bileşenler öneri)

**Durum:** 3 Aralık 2026 ilk öneri; **4 Aralık 2026'da kanıtla revize edildi** (aşağıda). Dil karşılaştırma PoC'si yapılmadı ve artık önerilmiyor; yerine mimari deneme önerilir. [D-021](DECISION-REGISTER.md#onaylı-kararlar) uyarınca hedef duruma göre değerlendirilir: çok bölgeli, çok sağlayıcılı (pazar yeri, ödeme, muhasebe, reklam), çok mağazalı veri çekme; simülasyon ve kişiselleştirilebilir arayüz; mobil, tablet ve masaüstü istemciler. Kütüphane olgunluğu, lisans ve mevzuat uygunluğu kesinleşmeden güncel birincil kaynakla yeniden kontrol edilir.

**Önerilen dil ve iş yükü eşlemesi**

| İş yükü | Doğası | Önerilen dil | Gerekçe |
|---|---|---|---|
| Entegrasyon ve veri çekme | Yoğun eşzamanlı ağ isteği, sağlayıcı limitleri, webhook, yeniden deneme | TypeScript (Node.js) | Ağ beklemesi ağırlıklı iş; Node.js'in olay döngüsü bu iş için uygundur. Ölçek, işçi sayısı, kuyruk ve adil zamanlamayla büyür. Ölçülen bir darboğaz çıkarsa yalnız o parça Go'ya taşınır (tetik aşağıda). |
| Finans çekirdeği ve ürün API'si | İş kuralı, finansal doğruluk, tenant ve yetki | TypeScript (Node.js) | Finansal kurallar tek dilde ve tek yerde kalır; para kuralı aşağıda |
| Simülasyon, tahmin, istatistik | Ağır sayısal hesap | Python | Bilimsel ekosistem; sıcak noktalar Rust uzantısıyla (PyO3) hızlandırılabilir |
| Arayüz | Yoğun etkileşim, büyük tablo/grafik, cihaz profilleri | TypeScript + React | Arka uçla aynı dil; tipler sözleşmeden üretilir |
| Kullanıcı formülü yürütme | Güvenli ve sınırlı hesap | SQL'e derlenen kısıtlı ifade dili; gerekirse Rust/WASM sandbox | `eval` yok; [güvenli yürütme ilkeleri](platform/tooling/DATA-VIEWS-AND-EDITORS.md#362-güvenli-yürütme-ilkeleri) |

Başlangıçta iki dil vardır: **TypeScript** (arayüz, API, finans, veri çekme) ve **Python** (bilimsel hesap). Go ve Rust yalnız aşağıdaki tetiklerle, tanımlı sınırlarda ve ADR ile eklenir.

**4 Aralık 2026 revizyonunun kanıtı:** 3 Aralık önerisi (Go veya .NET) akıl yürütmeye dayanıyordu. Kanıt farklı yönü gösterdi:
- Bu sektörde büyük ölçekte çalışan firmalar ana dil olarak TypeScript/Node.js veya Ruby kullanıyor; ölçeği dil değiştirerek değil mimariyle (kuyruk, analitik veritabanı, iş akışı motoru) çözüyor. ikas yalnız TypeScript kullandığını belirtiyor ([ikas](https://support.ikas.com/which-programming-language-is-used-for-development)); Triple Whale Node.js, TypeScript ve Python ile ClickHouse ve Temporal kullanıyor ([iş ilanı](https://job-boards.greenhouse.io/triplewhale/jobs/5003348008), [ClickHouse](https://www.triplewhale.com/blog/clickhouse-triple-whale)); Shopify Ruby modüler monolit ve yalnız sistem işlerinde Go/Rust kullanıyor ([Shopify](https://shopify.engineering/shopify-monolith)); Lifetimely Ruby on Rails kullanıyor (iş ilanı). Bunlar iş ilanı ve firma yazılarıdır; tam teknik mimari belgesi değildir.
- Kodu ağırlıkla yapay zekâ ajanları yazacak (kullanıcı girdisi). GitHub Octoverse 2025'e göre TypeScript GitHub'ın en çok kullanılan dili oldu ve GitHub bunu kısmen yapay zekâ araçlarına bağlıyor ([Octoverse](https://github.blog/news-insights/octoverse/octoverse-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/)). Kod modelleri eğitim verisinde çok bulunan dillerde daha başarılıdır ([MultiPL-E](https://arxiv.org/pdf/2208.08227)). Go ve C# için güncel modellerle doğrudan karşılaştırma bulunamadı.
- Arayüz ve arka uç aynı dilde olunca tipler ve araç zinciri ortaktır; ajanın ve bakımın bilmesi gereken dil sayısı düşer.

**Değerlendirilip seçilmeyenler:** Go ve .NET ana dil olarak (bu sektörde ana dil örneği bulunamadı; üçüncü dil maliyeti). Ruby on Rails (olgun ve verimli, ancak arayüzle tip paylaşımı yok, üçüncü dil olur ve bizim ihtiyacımızda TypeScript + Python'ın karşılamadığı bir yetenek getirmez; Shopify ve Lifetimely örnekleri ekiplerinin Rails uzmanlığına dayanır).

<a id="para-kurali"></a>
**Para kuralı:** Tutarlar sağlayıcıdan gelir (ör. ikas `netTotalFinalPrice`), ama ürün bu tutarlarla **yeni hesaplar** yapar: toplamlar, komisyon yüzdeleri, iade düşümü, gider paylaştırma, kur çevirisi. Bilgisayarların varsayılan ondalıklı sayı tipi (JavaScript `number`, Python `float`) bazı ondalıkları tam tutamaz (`0,1 + 0,2 = 0,30000000000000004`); binlerce işlemde bu küçük hatalar birikir ve mutabakat birkaç kuruşla tutmaz. Bu yüzden: (1) Sağlayıcıdan gelen tutar ilk okunduğu anda tam ondalık olarak alınır, kayan noktalı sayıya hiç dönüştürülmez. (2) Veritabanında `NUMERIC` kullanılır. (3) Kodda tutar her zaman tam ondalık tip (decimal kütüphanesi; Python'da `Decimal`) veya en küçük para birimi cinsinden tam sayı olarak, para birimi koduyla birlikte taşınır. (4) Yuvarlama yöntemi ve yuvarlamanın satırda mı toplamda mı yapılacağı tek yerde tanımlanır ve referans örneklerle test edilir. Kayan noktalı sayının para için kullanımı otomatik kontrolle (lint) yasaklanır. Sağlayıcı biçimleri (Shopify metin ondalık, ikas `Float`, ödeme sağlayıcılarında en küçük birim), kuruş basamakları, çoklu para birimi ve yerel gösterim: [para tipi sözleşmesi](platform/foundation/LOCALIZATION-AND-ACCESSIBILITY.md#para-sozlesmesi).

**Go ve Rust tetikleri (baştan yeri belli, ölçümle açılır)**

| Yer | Tetik koşulu |
|---|---|
| Python hesaplama çekirdeği (PyO3) | Profil, hazır motorların (Polars/DuckDB/NumPy) aynı doğruluk ve kaynak bütçesinde hedefi karşılamadığı belirli bir sıcak noktayı gösterir. |
| Tarayıcıda WASM modülü | Hedef cihaz profilinde büyük veri hesabı veya çizimi etkileşim bütçesini aşar ve sunucu tarafı toplama çözüm değildir. |
| Formül/ifade sandbox'ı | SQL'e derleme ihtiyacı karşılamaz ve kullanıcı tanımlı hesabın izole yürütülmesi gerekir. |
| Bağlayıcı veya API sıcak yolu (Go veya Rust) | Node.js, ölçülen bir eşzamanlılık, gecikme veya bellek sorununu işçi sayısı ve mimari ayarla aynı yükte çözemez; yalnız o parça ayrı süreç olarak taşınır (örnek: [Discord Read States](https://discord.com/blog/why-discord-is-switching-from-go-to-rust); Shopify'ın sistem işlerinde Go/Rust kullanımı). |

**Hedefe göre baştan kurulacak yapılar (altyapı miktarı yükle büyür)**

- **Modüler sınırlar ve fiziksel parçalar:** başlangıçta API + alan modülleri, aynı kod tabanından ayrı süreç olarak entegrasyon/arka plan işçisi ve Python hesaplama işçisi. Mikroservis sayısı artırılmaz; ayrı servis yalnız güven sınırı, iş yükü veya bölge gerektirdiğinde çıkarılır.
- **Bölge farkında tenant modeli:** her işletmenin ev bölgesi ve tenant kimliği bütün kayıtlarda; ölçek yeni hücre (cell) ekleyerek büyür. Veri yerelleştirme kuralları (KVKK, GDPR vb.) birincil kaynak ve hukuki inceleme ile doğrulanır ([D-007](DECISION-REGISTER.md)).
- <a id="ozellik-erisimi"></a>**Özellik erişimi (paket) katmanı:** Paketler ([D-011](DECISION-REGISTER.md)) henüz belli değil, ama kod paket adı bilmez. Her ekran ve işlem "bu işletme bu özelliği kullanabilir mi?" sorusunu tek bir merkezi kontrol üzerinden sorar; özellik listesi, paket → özellik eşlemesi ve kota sınırları kodda değil, yapılandırma verisinde tutulur. Pilotta tek bir "pilot" paketi bütün özellikleri açar; paketler sonradan yalnız veri değiştirilerek tanımlanır. Kullanıcı rolü (yetki), paket (erişim hakkı), veri yeterliliği ve bilimsel uygunluk ayrı kontrollerdir (SRC-161); bütün kontrollerin sırası ve ortak durum sözlüğü [kullanılabilirlik sözleşmesindedir](#kullanilabilirlik-sozlesmesi) ([D-031](DECISION-REGISTER.md#onaylı-kararlar)).
  - **Görünürlük durumları (öneri):** *açık*; *kilitli* (pakette yok, görünür, kısa değer açıklaması ve gerçek müşteri verisi yerine sentetik örnek veriyle önizleme, yükseltme yolu); *gizli* (bu işletme için anlamsız olan, ör. bağlı olmayan bir entegrasyonun ekranı); *yetkisiz* (rolü olmayan kullanıcıdan gizlenir). Kilit işaretleri seçici kullanılır: ana menü kalabalıklaşmaz, boş veya bozuk ekran gösterilmez. Hangi özelliğin kilitli mi gizli mi görüneceği her özelliğin yapılandırmasında tutulur. Tanıtım sitesindeki demo hesap bu önizlemenin yerine geçmez, onu tamamlar.
- **Veri çekme hattı:** sağlayıcı başına bağlayıcı; sağlayıcının tanımladığı anahtar ve birimle (istek sayısı veya sorgu maliyeti; bağlantı, uygulama + mağaza veya uygulama geneli) hız sınırı ve adil zamanlama ([T1](wiki/01_Project/Open_Questions.md#teknik-belirsizlikler)); imza doğrulama → ham kaydı kalıcı yaz → kabul → asenkron işleme; karantina; idempotent tekilleştirme ([ikas §6](integrations/commerce-platforms/IKAS.md#6-senkronizasyon-ve-değişiklik-güvenliği)).
- **Ham ve normalize kayıt, iki zaman ekseni:** ham yanıt hash ve alınma zamanıyla saklanır; finansal kayıtlarda olay zamanı ile öğrenilme zamanı ayrıdır. Geç gelen düzeltme ve "o tarihte bilinen" görünüm ([OY-26](CAPABILITY-MAP.md#oy-26)) buna dayanır.
- **Para temsili:** tutarlar kayan noktalı sayı ile tutulmaz; veritabanında `NUMERIC`, uygulamada decimal tip veya en küçük para birimi cinsinden tam sayı; yuvarlama kuralı referans örneklerle sabitlenir.
- **Olay ve kuyruk sözleşmesi (outbox):** başlangıçta PostgreSQL tabanlı kuyruk; yük gerektirirse aynı sözleşmeyle NATS/Kafka benzeri bir sisteme geçilir.
- **Analitik ayrımı:** metrik sorguları semantik katman üzerinden; arkadaki motor PostgreSQL özetlerinden ClickHouse benzeri bir motora ölçümle geçebilir, API değişmez.
- **Hesaplama iş sözleşmesi:** simülasyon ve uzun işler kabul/durum/iptal/kota sözleşmesiyle; motor ve dil bu sözleşmenin arkasındadır.
- **API ve istemci:** REST + OpenAPI, uzun işlerde kabul + durum, ilerleme için SSE; mobil, tablet ve masaüstü [istemci profilleri](platform/PERFORMANCE_ENGINEERING_STANDARD.md#istemci-performans-profilleri) sayfalama ve sunucu tarafı toplama sözleşmesine girer.

<a id="sistem-bilesenleri"></a>
**Sistem bileşenleri ve karar zamanı (öneri)**

| Bileşen | Önerilen yön ve adaylar | Ne zaman kararlaşır | Bağlı karar |
|---|---|---|---|
| Backend dili | TypeScript (Node.js); Python bilimsel hesap; Go/Rust tetikle | Faz 0 | D-008 |
| Oturumlu uygulama arayüzü | React + TypeScript; yoğun etkileşimli çalışma alanı için Vite tabanlı tek sayfa uygulama | Faz 0 | D-008 |
| İşlemsel veritabanı | PostgreSQL | Faz 0 | D-008 |
| Önbellek | Teknoloji seçilmedi (Redis, Valkey, KeyDB, Memcached, uygulama içi önbellek adaydır); kurallar [önbellek ilkeleri](#onbellek-ilkeleri) | Gerçek kullanım ve ölçülen ihtiyaçla, ilgili aşamada | D-005, D-021 |
| İş kuyruğu | PostgreSQL tabanlı, değiştirilebilir sözleşme arkasında; iş durumu bizim tablomuz; teslim katmanı Faz 1'de ince `SKIP LOCKED` katmanı (İP-2 ölçümüyle) ([ADR](#adr-is-kuyrugu)) | Faz 0 — kararlaştı (D-033); ölçek yolu D-005 | D-028, D-033 |
| Kimlik ve oturum | İki yol: uygulama içi kütüphane veya kimlik sağlayıcı (kendi barındırılan: Keycloak, Zitadel; yönetilen: Auth0, Clerk vb.). Ölçütler: MFA ve passkey, kurumsal SSO/SAML ve SCIM ([SRC-247](sources/12-enterprise-guvenlik-ve-davranis.md)), D-020 çok şirketli üyelik, veri yerleşimi, maliyet ve bağımlılık riski; [gereksinim tablosu](#kimlik-gereksinimleri) (13 Aralık 2026), personel ve müşteri kimlik alanlarının ayrımı ([yüzeyler](#yuzeyler-ve-operasyon)), yerelde çalışabilme (D-023). **Seçildi: Keycloak, kendimiz işletiriz (18 Aralık 2026)** | Faz 0; pilotta iç giriş gerektiği için | D-041, D-022, D-006 |
| İşlem e-postası | Şifre sıfırlama, davet, e-posta doğrulama ve bildirimler için gönderim servisi; SPF/DKIM/DMARC. Ortak iletişim altyapısı: [ADR](#adr-iletisim), [D-035](DECISION-REGISTER.md#onaylı-kararlar) (Amazon SES öncelikli aday; seçim yok) | Yerel pilot onaylandıktan sonra, sunucuya geçişte (D-023) | D-022 |
| Sır ve anahtar yönetimi | Zarf şifreleme; yerelde yerel anahtar, sunucuda yönetilen anahtar servisi | Faz 0 (yerel); sunucuya geçişte (yönetilen, D-023) | D-007 |
| Barındırma ve bölge | Yönetilen konteyner + yönetilen PostgreSQL | Yerel pilot onaylandıktan sonra, sunucuya geçişte (D-023) | D-007 |
| Gözlem ve hata izleme | OpenTelemetry + hata izleme | Yerel pilot onaylandıktan sonra, sunucuya geçişte (D-023) | D-005 |
| Yedekleme ve geri yükleme | Yönetilen veritabanı yedeği ve düzenli geri yükleme testi | Gerçek veri sunucuya girmeden önce | D-005, D-007 |
| Tanıtım web sitesi | Uygulamadan ayrı; arama motoru için sunucu tarafında veya statik üretilen sayfalar (ör. Next.js, Astro) | Açılış hazırlığı | D-022 |
| Alan adı, DNS, CDN | Marka adı seçildikten sonra; pilot geçici teknik alan adıyla çalışabilir | Açılış hazırlığı | D-015, D-022 |
| Abonelik ve ödeme alma | Paket ve kota modeline göre | Açılış hazırlığı | D-011 |
| Yardım merkezi ve durum sayfası | Barındırılan veya statik | Açılış hazırlığı | D-022 |

<a id="onbellek-ilkeleri"></a>
**Önbellek ilkeleri (6 Aralık 2026 kullanıcı yönü; teknoloji seçimi değildir).** Finansal sonuçlar, metrikler, formüller, grafikler, tablolar, matrisler, bilimsel hesaplamalar, simülasyon, optimizasyon ve Ar-Ge sonuçları uygun koşullarda önbelleğe alınabilir. Önbellekle ilgili diğer belgelerdeki kurallar (önbellek anahtarı: [performans standardı](platform/PERFORMANCE_ENGINEERING_STANDARD.md), istemci önbelleği: [kalite ve performans](platform/tooling/QUALITY-AND-PERFORMANCE.md), tarayıcı önbelleğinin yetki kanıtı olmaması: [tercihler ve kurtarma](platform/foundation/PREFERENCES-AND-RECOVERY.md), silmede önbelleğin akıbeti: [BACKEND-AND-OPERATIONS](platform/foundation/BACKEND-AND-OPERATIONS.md)) bu ilkelerin parçasıdır.

1. **Tek kaynak değildir.** Önbellek hiçbir zaman gerçek verinin, kalıcı sonucun veya yeniden üretilebilir araştırma kaydının tek kaynağı olmaz; kaybolduğunda kalıcı ticari veri ve araştırma sonucu kaybolmaz, yeniden hesaplanır veya kalıcı kayıttan okunur.
2. **Bağlamın tamamı anahtarda veya geçerlilik kontrolündedir:** işletme, kullanıcı yetki kapsamı, veri sürümü ve kesiti, formül ve hesaplama sürümü, model ve senaryo parametreleri, filtreler, dil/birim ve ilgili diğer bağlam.
3. **Eski sonuç yeniyi ezmez.** Önbelleğe yazma sürüme bağlıdır; daha eski sürümlü bir hesaplama sonucu yenisinin üstüne yazılamaz (tahsilat gözlemlerindeki sıra kuralının, [T16](wiki/01_Project/Open_Questions.md#teknik-belirsizlikler), önbellekteki karşılığı). Kaynak: [Meta, Cache made consistent](https://engineering.fb.com/2022/06/08/core-infra/cache-made-consistent/) ("eski veri yeniyi ezmemeli"; sürüm bilgisi önbellekten atılınca bu korumanın zayıfladığı da belirtiliyor).
4. **Yetki önbellekten geçmez.** Yetkisi kaldırılan kullanıcı önbellek üzerinden erişmeye devam edemez; her erişimde güncel yetki doğrulanır ([WORKSPACE-AND-ACCESS](platform/foundation/WORKSPACE-AND-ACCESS.md) MUST kuralı) veya yetki sürümü anahtarın parçasıdır.
5. **Silinen geri gelmez.** Veri silme ve yasal silmeden sonra eski kayıtlar önbellekten dönmez (silmede önbellek temizliği veya sürüm geçersizleştirme; [veri yönetimi standardı maddesi](platform/foundation/BACKEND-AND-OPERATIONS.md)).
6. **Tutarlılık ölçülür.** Önbelleğin kalıcı kayıtla tutarlılığı izlenir (Meta'nın Polaris yaklaşımı örnektir); ayrıntısı önbellek ilk kullanıldığında belirlenir.

Teknoloji (Redis, Valkey, KeyDB, Memcached, uygulama içi önbellek veya başka seçenek) gerçek kullanım alanı, tutarlılık ihtiyacı, performans, lisans ve işletme maliyetine göre ilgili aşamada seçilir ([D-021](DECISION-REGISTER.md#onaylı-kararlar): altyapı ölçülen ihtiyaçla eklenir). Lisanslar seçim anında güncel resmî kaynaktan doğrulanır.

<a id="adr-is-kuyrugu"></a>
**İş kuyruğu ve iş yaşam döngüsü (ADR; 4 Aralık 2026'da kullanıcı onayladı: [D-028](DECISION-REGISTER.md#onaylı-kararlar))**

*Onaylanan:* yön ve iş sözleşmesi. *Açık:* teslim katmanı kütüphanesi (aşağıdaki ölçütlerle mimari denemede seçilir). **Güncel durum:** teslim katmanı 6 Aralık 2026'da [D-033](DECISION-REGISTER.md#onaylı-kararlar) ile kararlaştı (Faz 1 için ince `SKIP LOCKED` katmanı); bu satır tarihsel kayıttır.

*Bağlam.* Veri çekme, yeniden hesaplama, dışa aktarım ve bilimsel işler uzun sürer, kesilebilir ve tekrar edilebilir. [D-021](DECISION-REGISTER.md#onaylı-kararlar) gereği karar hedef duruma (çok bölge, çok mağaza, çok entegrasyon) göre verilir. Dış denetim listesi iş yaşam döngüsü, kalıcı sahiplik, checkpoint ve kiracı adaletini ürün öncesi işler arasında sayar.

*Ayrım — üç farklı ihtiyaç tek kuyruğa konmaz:*

| İhtiyaç | Örnek | Yön |
|---|---|---|
| İş yönetimi | Bir mağazanın bir akışını eşitle, maliyeti yeniden hesapla, araştırmayı çalıştır | PostgreSQL içinde (bu öneri) |
| Uzun, çok adımlı süreç | Günler süren, zamanlayıcılı, adım adım ilerleyen bilimsel iş | Önce aynı yapı; ölçülen ihtiyaçla iş akışı motoru (ör. Temporal) |
| Yüksek hacimli olay akışı | Reklam, site davranışı, tıklama olayları | İş kuyruğundan geçmez; ayrı alım hattı ve analitik depo (ölçümle, ClickHouse benzeri) |

*Karar.*
1. **İş durumu bizim sözleşmemizdir, kütüphanenin değil.** Bir `job` kaydı: tenant, bölge, sağlayıcı/mağaza, iş türü, tekrar önleme anahtarı, durum (bekliyor, çalışıyor, tekrar denenecek, durduruldu, iptal, kısmen tamamlandı, tamamlandı, kalıcı hata, karantina), deneme sayısı ve bütçesi, sahiplik süresi (lease) ve son yaşam sinyali, ilerleme ve checkpoint, hata kodu, sürüm bilgileri. Checkpoint, verinin yazıldığı işlemle birlikte ilerler (mimari denemede uygulandı: [README](../experiments/arch-spike/README.md#testler)). Bu kayıt ürün durumudur; kullanıcıya gösterilen ilerleme buradan okunur.
2. **İş oluşturma veriyle aynı işlemde yapılır.** Sipariş yazıldı ve hesaplama işi oluştu birlikte kalıcı olur veya hiçbiri olmaz; ayrı bir kuyruk sisteminde bunun için ek bir aktarım katmanı (outbox) gerekirdi.
3. **Teslim katmanı (işi bir işçiye verme, bekleme, tekrar zamanlama) değiştirilebilir bir modülün arkasındadır.** Kod yalnız iş sözleşmesini görür; motor değişirse bu modül değişir, ürün değişmez.
4. **İki dil:** TypeScript ve Python işçileri aynı sözleşmeyi kullanır; sözleşme belgelenmiş tablolar ve SQL fonksiyonlarıdır ([çok dilli sözleşme](#cok-dilli-sozlesme)).

*Teslim katmanı adayları (birincil kaynaklardan, 4 Aralık 2026):*

| Aday | Lisans | Dil desteği | Not |
|---|---|---|---|
| [pg-boss](https://github.com/timgit/pg-boss) | MIT | Node (22.12+); README'ye göre Node dışı çalışma ortamları için işlemlerin çoğunda SQL desteği | Tekrar ve üstel bekleme, dead letter, öncelik, zamanlama, eşzamanlılık politikaları hazır. PostgreSQL 13+. npm'de güncel sürüm 12.41.0, 4 Aralık 2026'da güncellenmiş (`npm view`). |
| [pgmq](https://github.com/pgmq/pgmq) | PostgreSQL License | Resmî Python ve Rust istemcisi; TypeScript istemcileri topluluk yapımı | SQS benzeri mesaj kuyruğu; görünürlük süresi dolunca mesaj yeniden görünür. Eklenti olmadan yalnız SQL ile kurulabilir; PostgreSQL 15–18. İş yaşam döngüsü (tekrar politikası, zamanlama) üstüne bizim yazmamız gerekir. |
| [Graphile Worker](https://worker.graphile.org/docs/sql-add-job) | MIT | İş SQL ile her dilden eklenir; işçiler Node | `add_job` veritabanı sahibi yetkisi ister (SECURITY DEFINER sarmalayıcı önerilir). Python işçisi için uygun değil. |
| [Procrastinate](https://github.com/procrastinate-org/procrastinate) | MIT | Python | PostgreSQL 15+, Python 3.11+; proje ek bakımcı arıyor. Node tarafını karşılamaz. |
| Kendi ince teslim katmanımız | — | Dilden bağımsız SQL | `FOR UPDATE SKIP LOCKED` ile iş alma (PostgreSQL 9.5'ten beri; [SELECT, kilitleme maddesi](https://www.postgresql.org/docs/current/sql-select.html): resmî belge bunu genel amaçlı iş için değil, kuyruk benzeri tablolarda birden çok tüketicinin kilit çekişmesini önlemek için uygun bulur; tablo düzeyi kilit yine alınır). Bağımlılık yok, ama tekrar, temizlik ve zamanlama bakımı bize kalır. |

Seçim mimari denemede ölçülerek yapılır; ölçütler: Python işçisinin aynı işi alabilmesi, kiracı başına adil zamanlama ve kota, sahiplik süresi ve yaşam sinyali, iş oluşturmanın veri işlemine katılması, tablo şişmesi altında davranış, bakım yükü. Rails 8'in veritabanı tabanlı kuyruğu (Solid Queue) varsayılan yapması ve aynı `SKIP LOCKED` yöntemini kullanması bu yaklaşımın ana akımda olduğunu gösterir ([solid_queue](https://github.com/rails/solid_queue)); bizim yük profilimizi kanıtlamaz.

*Bilinen riskler ve işletme kuralları* ([Microsoft, Nisan 2026](https://techcommunity.microsoft.com/blog/adforpostgresql/potential-consequences-of-using-postgres-as-a-job-queue/4514332)): sık güncellenen kuyruk tablolarında ölü satır birikmesi ve vacuum'un yetişememesi, yabancı anahtar kilitlerinden MultiXact beklemeleri, yüksek WAL hacmi. Karşılıkları: kuyruk tablolarına özel daha sık autovacuum, biten işlerin bölümlenip (partition) toptan silinmesi, sıcak kuyruk tablosunda yabancı anahtar kullanmamak, ölü satır ve kuyruk derinliğinin izlenmesi. Kaynağın kaba eşiği (yaklaşık 100 eşzamanlı işçinin altı sorunsuz) bizim ölçümümüz değildir; [yük testinde](#poc-d008) doğrulanır.

*Geçiş tetikleri (ölçümle, ADR ile):* iş hızı veya iş alma gecikmesi hedefi kuyruk ayarı ve bölümlemeye rağmen aşılırsa; bölgeler arası iş dağıtımı gerekirse; çok adımlı, zamanlayıcılı süreçler elle yönetilemez olursa (iş akışı motoru); olay hacmi iş kuyruğuna girmeye başlarsa (akış sistemi). Taşınan yalnız teslim katmanıdır; iş sözleşmesi aynı kalır.

*Alternatifler.* Baştan Kafka/NATS veya Redis tabanlı kuyruk: ikinci altyapı, iş ile veri arasında ek outbox ve ikinci yedek/izleme noktası gerektirir; bugünkü iş hacmi için gerekçesi ölçülmedi. Baştan Temporal: kalıcı iş akışı için güçlü, ama ayrı bir hizmet ve kendi veritabanı demektir ([persistence](https://docs.temporal.io/self-hosted-guide/persistence)); çok adımlı süreç ihtiyacı doğunca değerlendirilir. *Geri alınabilirlik:* teslim katmanı değiştirilebilir; iş sözleşmesi pahalı değişir, bu yüzden ürün kodundan önce sabitlenir.

*Karar (D-033, 6 Aralık 2026).* Faz 1 teslim katmanı ince `SKIP LOCKED` katmanıdır. İP-2'de adil sıra kriteri son kodla 13 koşunun 12'sinde karşılandı; başarısız koşunun nedeni kanıtlanmadı; kabul kriteri değiştirilmedi ([sonuçlar](../experiments/arch-spike/services/queue/README.md#sonuçlar)). Endüstri kaynakları, başarısız yöntemler ve kaynak kaydı: [bilgi kütüphanesi notu](research/job-scheduling-and-queues.md). Aşağıdaki iki bölüm, teslim katmanı hangisi olursa olsun gereken açık işlerdir.

<a id="is-zamanlama-gereksinimleri"></a>
*İş sözleşmesi ve zamanlama gereksinimleri (açık; tek kayıt burasıdır).* Veri aktarımı, finansal hesap, raporlama, bilimsel model, simülasyon, optimizasyon, Ar-Ge ve gelecekteki bütün arka plan işleri için ortaktır.

| # | Gereksinim | Kaynak / mevcut karşılık | Aşama |
|---|---|---|---|
| 1 | İş türüne ve işçi yeteneğine göre alım (denemede Python işçisi bir veri aktarımı işini de alabilir) | İP-2 bulgusu | Faz 1 iş sözleşmesi |
| 2 | İş türüne göre yalıtılmış işçi havuzları (bir iş türünün sorunu diğerlerini durdurmaz; iş türüne göre kaynak ayarı) | [Pinterest Pacer](https://medium.com/pinterest-engineering/pacer-pinterests-new-generation-of-asynchronous-computing-platform-5c338a15d2a0): eski sistemde "bir kötü kuyruk bütün işçi kümesini düşürebiliyordu"; her kuyruğa ayrı işçi grubu | Faz 1'de iş türüne göre alımla hazırlık; havuz ayrımı işçi kümesi kurulurken |
| 3 | Öncelik (kullanıcının beklediği iş toplu işin önüne geçer) | İP-2 bulgusu; Meta FOQS'ta öncelik sıralamasının ek dizin maliyeti var ([Meta Async](https://engineering.fb.com/2023/01/31/production-engineering/meta-asynchronous-computing/)) | Faz 1 iş sözleşmesi |
| 4 | İşletme ve iş türü başına eşzamanlılık sınırı ve kota | Bu ADR'de "kiracı başına adil zamanlama ve kota"; [hesaplama iş sözleşmesi](#adr-d008-taslak) "kabul/durum/iptal/kota" | Faz 1 iş sözleşmesi; kota içeriği D-011 |
| 5 | Adalet yalnız görev sayısıyla değil, işlem süresi ve kaynak tüketimi payıyla da ölçülür | [Amazon SQS fair queues](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-fair-queues-detailed.html): işlenen mesaj payı ve işlem süresi payı; gürültülü işletme atılmaz, yalnız sessizlerin arkasına alınır (bizdeki boşta işçi bırakmayan sırayla aynı). İnce katman bugün çalışan iş sayısı ve son hizmet anına bakar | Uzun hesap işleri (simülasyon, model) eklenmeden önce |
| 6 | CPU, RAM, GPU ve süre ihtiyacına göre kaynak zamanlama; büyük işler için yer ayırma ve boşluğu küçük işlerle doldurma | [NASA PBS](https://www.nas.nasa.gov/hecc/support/kb/PBS-Scheduling-Policy_179.html) (kuruluş payları, bekleyen işin önceliğinin artması, ilk N iş için yer ayırma); [Google Borg](https://research.google/pubs/large-scale-cluster-management-at-google-with-borg/) (kabul denetimi, sığdırma, yalıtım; yalnız özet okundu). Bizde yalnız izleme var ([performans standardı](platform/PERFORMANCE_ENGINEERING_STANDARD.md): CPU/RAM/VRAM ve işletme başına maliyet) | İşçi kümesi ve GPU/HPC işçisi eklenirken |
| 7 | İş kabul denetimi: kapasite yetersizse işin kontrollü ertelenmesi veya gerekçeli reddi | Borg'da kabul denetimi; Meta Async'te akış denetimi ("doğru sayıda" iş gönderme) | Faz 1'de erteleme (`run_after`) var; ret ve kota bağlantısı Faz 1 iş sözleşmesi |
| 8 | Çalışan işin iptali | Bu ADR'deki iş durumları; [BACKEND-AND-OPERATIONS](platform/foundation/BACKEND-AND-OPERATIONS.md) iptal politikası; denemede yalnız durum değeri var | Faz 1 iş sözleşmesi |
| 9 | Çok adımlı işler | Yukarıdaki "iş akışı motoru" tetiği | Tetik oluşunca |
| 10 | Yüksek hacimli olay akışı iş kuyruğundan geçmez | Bu ADR'nin ayrım tablosu; Meta Async aynı ayrımı yapıyor (akış: yüksek trafikli kısa işler; kuyruk: uzun işler ve tek tek yeniden deneme) | Karşılandı (karar) |

<a id="kuyruk-olcek-yolu"></a>
*Ölçek yolu (iki seçenek; hiçbiri şimdi seçilmedi, D-005'te değerlendirilir).* Ölçülen sınır: adil alım her alımda vadesi gelmiş işleri tarar; 100.000 bekleyen işte 243 iş/sn, aynı tablo adaletsiz sırayla 1.376 iş/sn. Pinterest'in eski sisteminde de "her iş alma isteği bütün parçaları tarıyor", aynı tabloya giden iş parçacıkları kilit çekişmesi yaratıyor ve isteklerin %50'den fazlası boş dönüyordu ([Pacer](https://medium.com/pinterest-engineering/pacer-pinterests-new-generation-of-asynchronous-computing-platform-5c338a15d2a0)).

| Seçenek | Ne yapar | Bedel ve risk |
|---|---|---|
| (a) İşletme düzeyinde zamanlama tablosu | İşletme başına bekleyen/çalışan iş ve son hizmet anı; alım küçük tablodan dizinle seçer, iş tablosunu taramaz | Sayaçların iş tablosuyla tutarlı kalması ve periyodik düzeltme; büyük işletmenin satırında yazma yoğunluğu |
| (b) Bölünmüş dağıtıcı (Pinterest Pacer benzeri) | Her bölüm tek dağıtıcıya atanır, işler önceden belleğe alınır; alımda tarama ve yarış kalmaz (Pinterest: kilit çekişmesi "tamamen ortadan kalktı", iş verme 1 ms'nin altında) | Durum tutan ek servis, bölüm ataması ve lider seçimi (Pinterest'te Helix ve ZooKeeper), çökme sonrası devralma |

İkisi de iş tablosunu ve iş sözleşmesini değiştirmez; yalnız teslim katmanının içi değişir. Karşılaştırma ölçütleri: performans, kaynak tüketimi, veri bütünlüğü, çökme sonrası kurtarma, bakım maliyeti ve gerçek yük profili. Kapasite değerlendirmesi yalnız saniyede iş sayısına bakmaz: işletme ve iş türü başına bekleme süresi (p50/p95/en uzun), uzun süre bekleyen işler ve en eski işin yaşı, kaynak tüketimi, iş alma gecikmesi ve veritabanına etkisi (CPU, kilit beklemesi, ölü satır, WAL hacmi) birlikte ölçülür.

<a id="adr-yetki-izolasyon"></a>
**İşletme izolasyonu ve yetkilendirme (ADR; 7 Aralık 2026'da kullanıcı onayladı: [D-006, D-034](DECISION-REGISTER.md#onaylı-kararlar))**

*Onaylanan:* izolasyon birimi ve üyelik modeli (D-006), uygulama katmanı + PostgreSQL satır güvenliği iki katmanlı yapı ve aşağıdaki karar sınırları (D-034). *Açık:* teknoloji seçimleri (kimlik altyapısı, veritabanı erişim aracı, ileride politika motoru), pilot rol ve işlem matrisi, işlem kataloğu (aşağıda §6).

*1. Bağlam.* Problem, bütün kullanım yolları, teori, endüstri deneyimi, gerçek olaylar ve kaynaklar: [bilgi kütüphanesi notu](research/tenant-isolation-and-authorization.md). Bağlı kayıtlar: [T4](wiki/01_Project/Open_Questions.md#teknik-belirsizlikler), [D-006](DECISION-REGISTER.md), [D-020](DECISION-REGISTER.md#onaylı-kararlar), [D-021](DECISION-REGISTER.md#onaylı-kararlar), [D-031](DECISION-REGISTER.md#onaylı-kararlar), [WORKSPACE-AND-ACCESS §2.1](platform/foundation/WORKSPACE-AND-ACCESS.md), [PILOT-SLICE kriter 15](PILOT-SLICE.md#faz-1-kabul), [önbellek ilkeleri](#onbellek-ilkeleri). Araştırma derinliği: tam (işletme izolasyonu ve güvenlik).

*Tehdit modeli (özet).* Varlıklar: işletmenin ticari ve finansal verisi, müşteri verisi (D-027), bağlantı sırları, bilimsel model ve araştırma kayıtları (D-010), varlık bilgisinin kendisi (D-031).

| Tehdit aktörü | Saldırı yolu | Önlem (aşağıdaki katman) | Kanıt |
|---|---|---|---|
| Başka işletmenin kullanıcısı | Kayıt kimliğini değiştirme, istemciden işletme gönderme, toplu atama (BOLA, BOPLA) | K1, K3, K4 | İP-3 (sentetik test) |
| Aynı işletmede düşük yetkili üye | Yetkisiz işlem, izinsiz kanal, alan (BFLA) | K2, K3 | Tasarım |
| Yetkisi kaldırılan üye | Önbellek, uzun iş, kayıtlı bağlantı, süreli belirteç | K2, K6 | İP-3 (üyelik kaldırılınca sonraki istek); diğerleri tasarım |
| Ele geçirilmiş işçi veya servis | Geniş veritabanı rolüyle başka işletmeye yazma, iş tablosunu değiştirme | K1 (karışık vekil), K4 (en az yetki) | İP-4 sınırları |
| Sahte veya hatalı sağlayıcı verisi | Webhook veya yanıtta başka mağaza; bağlantı eşlemesi hatası | K1 (bağlantı → işletme kesin eşleme) | ExtraReplica dersi |
| Kendi SQL'ini yazan kullanıcı (ileride özel analiz, terminal) | `EXPLAIN` ve istatistikle başka işletmenin hacmi ve değerleri; şema nesnelerinden sızıntı | K5 | §6 deney 8 |
| Geliştirici hatası | Satır güvenliği unutulmuş tablo, tek sütunlu yabancı anahtar, küresel benzersizlik, süper kullanıcı görünümü, özet görünüm | K4 (katalog denetimi CI'da) | §6 deneyleri 2–6, 10 |
| İç AI ajanı veya istem enjeksiyonu | Araç çağrısıyla başka işletmenin verisi | K3 (ajan da bir uygulama noktasıdır), [AI-AGENT-POLICY](AI-AGENT-POLICY.md) | Tasarım |
| Operatör / destek | Sürekli geniş erişim | K7 | G kapısında kayıtlı; tasarım |
| Altyapı | Paylaşılan anahtar, kimlik eşleme deseni, ağ | Sır yönetimi ve kimlik kararları (Faz 0) | ChaosDB, ExtraReplica dersleri |

*2. Seçenekler.* Veri katmanı: paylaşımlı tablo + satır güvenliği / işletme başına şema / işletme başına veritabanı / karma. Yetki kararı: kendi modülümüz / gömülü politika motoru / ilişki tabanlı yetki servisi / kimlik sağlayıcıda yetki. Karşılaştırma: [not §5](research/tenant-isolation-and-authorization.md#5-seçenekler-ve-karşılaştırma).

*3. Kanıt.* İP-3 (19 test) ve araştırma deneyleri (11 test, 7 Aralık 2026; iki tur bağımsız incelemenin bulguları düzeltildi), *sentetik testte geçti*: [not §6](research/tenant-isolation-and-authorization.md#6-kendi-deneylerimiz-7-aralık-2026), [ham sonuçlar](../experiments/arch-spike/services/api/README.md).

*4. Yapı (D-034; teknoloji seçmez).*

| Katman | Öneri |
|---|---|
| K0 Kimlik | Kimlik doğrulama ayrı Faz 0 kararı; kimlik sağlayıcı yalnız "kim" sorusunu cevaplar. Üyelik, rol ve izinler her durumda bizim veritabanımızda kalır. |
| K1 Bağlam çözümü | İşletme bağlamı her zaman sunucuda kurulur: istekte oturum → kullanıcı → istenen işletmede üyelik; işte, işi oluşturan bağlamdan gelen ve sonradan değiştirilemeyen işletme ve işlem (iş bir "yetki" taşır, işçi başka işletme seçemez); sağlayıcı olayında bağlantı kimliği → işletme, kesin eşitlikle ve sağlayıcı imzasıyla; sistem işinde açık "sistem" öznesi ve kapsamı. İstemcinin gönderdiği işletme yalnız seçicidir. |
| K2 Yetki kararı | Tek modül: `karar(özne, işlem, kaynak, bağlam) → izin/ret + gerekçe`. Varsayılan ret; merkezi işlem kataloğu (rapor görüntüleme, dışa aktarma, entegrasyon yönetimi, düzeltme uygulama vb.); roller işlem demetidir; kaynak kapsamı işletme ve kanal (WORKSPACE §2.1.1); paylaşım için ilişki kaydına açık veri modeli. TypeScript ve Python aynı politika tanımını ve aynı test takımını kullanır. Yetki değişikliği anında geçerlidir (ASVS 8.3.2); karar, aracı servisin değil asıl öznenin yetkisiyle verilir (8.3.3). |
| K3 Uygulama noktaları | API (işlev ve nesne düzeyi), veri erişim katmanı (her sorgu işletme kapsamlı), iş başlangıcı ve uzun işte yazmadan önce yeniden denetim, dışa aktarım ve dosya indirme anında denetim, önbellek (anahtarda işletme ve yetki sürümü), ajan araç katmanı, yönetim arayüzü. Hepsi K2'yi çağırır. |
| K4 Veri katmanı (ikinci hat) | Her işletme tablosunda `business_id`, `ENABLE` + `FORCE` satır güvenliği; migration'lar süper kullanıcı olmayan sahip rolüyle; servis başına ayrı kısıtlı rol (API, veri çekme, hesaplama), hiçbiri `BYPASSRLS` değil, sahip rolüne üye değil, `TEMP` yetkisi yok; işletme tablolarında `TRUNCATE`, `TRIGGER` ve `REFERENCES` yalnız sahipte; izin veren politika tek ve yalnız işletme eşitliği, ek koşullar kısıtlayıcı (restrictive) politikayla; birincil ve yabancı anahtarlar `(business_id, kimlik)` bileşik; benzersizlik işletme kapsamlı (küresel olması gerekenler ayrıca tasarlanır); görünümler `security_invoker`; işletme verisi üzerinde özet görünüm yok, yerine satır güvenlikli özet tablo; `SECURITY DEFINER` fonksiyonlar izin listesinde, `search_path` sonunda `pg_temp` ve tablo adları şemalı; üyelik ve oturum tanımlayıcı fonksiyonla çözülür; iş yaşam döngüsü tanımlayıcı fonksiyonlarla; katalog denetimi CI'da her migration'dan sonra çalışır, yeni boşluk derlemeyi durdurur. |
| K5 Yan kanallar | Kullanıcının yazdığı SQL paylaşımlı veritabanında işletme rolüyle çalışmaz (planlayıcı tahmini ve katalog sızar); ayrı yürütme ortamı veya bizim derlediğimiz sorgu dili. Olmayan ve yasak aynı 404 (D-031). Kimlikler tahmin edilemez (UUID). Toplam hacmin katalogdan görünmesi kayıtlı ve kabul edilebilir risk. |
| K6 Tutarlılık | Sunucu tarafı oturum (anında iptal); uzun işler yetkiyi yeniden denetler; önbellek yetki sürümüne bağlı (önbellek ilkesi 4); silinen veri önbellekten dönmez (ilke 5). |
| K7 Denetim ve operatör | Hassas işlemlerin ve yetki retlerinin denetim kaydı ([denetim kaydı ilkeleri](#denetim-kaydi)); operatör erişimi süreli, gerekçeli ve kayıtlı (sürekli geniş erişim yok); denetim kaydını okuyan ile platform yöneticisi ayrı. |
| K8 Doğrulama | İşlem kataloğundan otomatik üretilen negatif test matrisi (iki işletme × işlem × kaynak türü × yol); TS ve Python için aynı politika testleri; özellik tabanlı testler; katalog denetimi; dolu veritabanında tekrar. |

*D-006 (onaylandı, 7 Aralık 2026).*

1. **İzolasyon birimi (tenant) = işletme.** Her işletme kapsamlı kayıt `business_id` taşır; satır güvenliği, silme, ev bölgesi, ileride işletme başına şifreleme anahtarı, iş, önbellek ve dosya kapsamı bu birimdir. Gerekçe: finansal kapsam işletmededir (WORKSPACE §2); aynı kullanıcı şirketler arasında geçer (D-020); bir işletme başka organizasyona taşınabilir veya satılabilir; Stripe ve Shopify'da organizasyon, ayrı hesapları veya mağazaları üstten gruplar. Alternatifler: organizasyonu izolasyon birimi yapmak (taşıma ve işletme başına silme/bölge zorlaşır); bağlantıyı veya mağazayı birim yapmak (bir muhasebe bağlantısının birden çok kanalı kapsaması bunu kırar, WORKSPACE genişleme örneği).
2. **Organizasyon = yönetim ve gruplama katmanı.** Üyeleri, politikaları ve ileride faturalamayı yönetir. Satır güvenliği anahtarı değildir; organizasyon yöneticisinin bir işletmeye erişimi de o işletmedeki üyelik veya açık yetkiyle değerlendirilir.
3. **Üyelik = (özne, işletme, rol, kanal kapsamı, isteğe bağlı bitiş tarihi).** Ajans veya muhasebeci erişimi, dış kullanıcının müşteri işletmesine sınırlı rol ve sürelerle üyeliğidir. Veri kopyalanmaz; işletme sahibi kaldırabilir; denetim kaydı tutulur.
4. **İşletmeler arası (konsolide) rapor:** Her işletme kendi bağlamında ve kullanıcının o işletmedeki izniyle okunur, sonra birleştirilir. İşletme bağlamı olmayan sorgu yoktur; yeni işletme kapsama kendiliğinden girmez; para birimi kuralları D-032 ve D-029'a göre işler.
5. **Kişi dışı özneler** (işçi, entegrasyon bağlantısı, sistem işi, operatör) modelin parçasıdır; her birinin kapsamı ve yetkisi tanımlıdır.
6. **Pilot** tek işletme ve tek sahip rolüyle çalışır, ama yapı hedef haliyle kurulur (D-021).

*Karar sınırları (7 Aralık 2026 netleştirmesi; D-034'ün parçası).* Aşağıdakiler yeni eksiklik değil, K1–K8'in nasıl zorlanacağını belirler. Kanıt düzeyi: aksi yazılmadıkça *yalnız tasarım*; ürün kodunda ilk testle doğrulanır.

1. **İş kimliği, sahiplik belirteci, servis kimliği ve kapsam.**
   - **Kapsam serbest bir değişken değildir.** İP-3'te işletme, oturum ayarı (`set_config`) ile seçiliyordu; o role açık her SQL bu ayarı değiştirebilir (İP-3 bilinen sınırı). Ürün kodunda satır güvenliği, yalnız doğrulayıcı bir fonksiyonun yazabildiği *doğrulanmış kapsamdan* okunur. İstekte doğrulama oturum ve üyeliktir; işte iş kimliği + sahiplik belirtecidir. Kapsam o işleme bağlıdır. Politika biçimi `business_id = (select app_scope_business_id())` olur, böylece sorgu başına bir kez okunur.
   - **İşte doğrulama.** İşçi işletme kimliğini kendisi vermez; fonksiyona yalnız iş kimliğini ve sahiplik belirtecini verir. Fonksiyon şunları denetler: iş çalışıyor; belirteç eşleşiyor; sahiplik süresi dolmamış; işin türü, çağıran servis rolünün işleyebileceği türlerden biri (servis rolü → iş türü tablosu). Sonra kapsamı işin değiştirilemez işletmesinden kurar. İşin işletmesini, türünü ve yükünü işçi değiştiremez (İP-4'te sütun yetkisiyle sınandı).
   - **Servis kimliği.** Her servisin ayrı veritabanı rolü ve ayrı sırrı vardır. Rol yalnız kendi iş türlerinin tablolarına yazabilir: hesaplama rolü ham veriye, veri çekme rolü hesap sonuçlarına yazamaz.
   - **Kalan risk (kabul edilen sınır).** Bütün işletmelere hizmet veren ele geçirilmiş bir işçi, kendi türünde bekleyen işi olan işletmelere o işler üzerinden erişebilir. İşi olmayan işletmeye erişemez, iş tanımını değiştiremez, işin kapsamı dışına çıkamaz; her alım kaydedilir. Bundan daha dar sınır, işletme başına ayrı işçi kimliğiyle mümkündür (gelişim yolu: büyük kiracı veya kurumsal paket).

2. **Uzun işler, sonuç yazımı, dışa aktarım ve dosya.**
   - **Kimin adına çalışıyor:** İş, kullanıcı adına (dışa aktarım, kullanıcı tetikli hesap) veya bağlantı adına (veri çekme) çalışır. Kullanıcı adına çalışan işte yetki işin başında, her checkpoint'te ve sonuç yazılmadan hemen önce, yazımla **aynı işlemde** yeniden denetlenir. Bağlantı adına çalışan işte aynı noktalarda bağlantının durumu denetlenir.
   - **Sıralama:** Yazma işlemi ilgili üyelik veya bağlantı satırını paylaşımlı kilitle okur, yetki kaldırma o satırı günceller. Böylece ikisinin sırası veritabanında kesinleşir. Kaldırma, yazmadan önce kesinleşmişse yazım yapılmaz; sonra kesinleşmişse sonuç kaldırmadan önceye aittir (ASVS 8.3.2: değişiklik anında uygulanır).
   - **Yetkisi kaldırılan iş:** "yetki kaldırıldı" durumuyla biter; yarım sonuç yayımlanmaz (önce yaz, sonra tek adımda yayımla).
   - **Sonuçların sahibi işletmedir, kullanıcı değil:** Kullanıcının erişimi kalkınca sonuç silinmez; görünürlüğü okuma anında denetlenir.
   - **Dosya:** Dışa aktarım dosyası işletmeye ait yolda saklanır. İndirme izni dosya oluşturulurken değil, indirme anında güncel yetkiyle verilir. İndirme bağlantısı ancak bu denetimden sonra ve kısa süreli üretilir; paylaşılan bağlantı her açılışta yeniden denetlenir (WORKSPACE §2.1). Önceden indirilmiş bir dosya geri alınamaz (açık sınır).
   - **Önbellek:** Anahtar yetki sürümünü taşır ([önbellek ilkesi 4](#onbellek-ilkeleri)).

3. **İşletme kapsamlı tabloların eksiksiz tanımı.**
   - **Kapsamı yazılmamış nesne derlemeyi durdurur.** Ürün kodunda her tablo, görünüm ve fonksiyon migration'da kapsamıyla tanımlanır: *işletme* (satır güvenliği ve bileşik anahtar zorunlu), *kontrol* (üyelik, oturum; çalışan roller yalnız tanımlayıcı fonksiyonla erişir), *küresel başvuru* (ör. ISO para birimi listesi; işletme sütunu yok, çalışan roller yalnız okur), *sistem* (iş tablosu; sütun yetkisi ve tanımlayıcı fonksiyonlarla), *platform sahibi şirket verisi*, *ürün analitiği*, *denetim kaydı*. Sınıf listesinin tek tanımı [kapsam türleri](#kapsam-turleri) maddesidir; şema denetimi yedi sınıfın hepsini bilir.
   - **Denetim bu tanımdan yürür.** Kapsamı olmayan nesne hata verir. `business_id` sütunu yalnız tutarlılık denetimidir: işletme kapsamlı tabloda olmalı, diğerlerinde bulunursa uyarı verir. Denemedeki `isolation-lint.ts` sütuna dayanır; bu, ürün koduna geçişte değişecek sınırdır.
   - <a id="kapsam-turleri"></a>**Kapsam türleri (tek yetkili tanım; 13 Aralık 2026'da kullanıcı onayladı: [D-037](DECISION-REGISTER.md#onaylı-kararlar)).**
     - **Kural:** Her istek, iş, olay ve kuyruk iletisi **açık bir kapsam** taşır. Kapsam sunucuda, doğrulanmış bağlamdan kurulur: oturum ve üyelik, işin değiştirilemez kapsamı, belirteç. İstemcinin gönderdiği kimlik yalnız seçicidir. **Kapsamı olmayan veya doğrulanamayan işlem reddedilir; kapsamın yokluğu hiçbir zaman sınırsız erişim değildir.** Başka belgeler kapsam türlerini tekrar yazmaz, bu maddeye bağlantı verir.

     *Üç ayrı kavram:*
     - **İstek kapsamı:** işlemin kimin adına ve hangi sınırda yapıldığı.
     - **Veri nesnesi sınıfı:** bir tablonun veya nesnenin hangi kurallarla korunduğu.
     - **Veri alanı (A–E):** verinin amacı ve yaşam döngüsü ([yüzeyler](#yuzeyler-ve-operasyon)).

     | İstek kapsamı | Kurulduğu kanıt | Açtığı veri nesnesi sınıfları | Açmadıkları |
     |---|---|---|---|
     | işletme | Oturum + o işletmede üyelik, veya işin işletmesi | *işletme* (alan A) | Başka işletme |
     | organizasyon | Oturum + organizasyon üyeliği | Organizasyon ayarı, SSO ve SCIM yapılandırması, organizasyon üyelikleri (*kontrol* sınıfı, alan B) | İşletme verisi. Bir işletmenin üyeliğini değiştirmek işletme kapsamlı karardır; organizasyon yöneticisi kendisine doğrudan veya dolaylı yoldan (başka hesap, rol, grup, SCIM eşlemesi veya otomatik katılım ayarı) işletme üyeliği ya da işletme verisi erişimi veremez; işletme sahibinin veya açıkça yetkilendirilmiş bağımsız bir onaylayıcının onayı gerekir ([D-037](DECISION-REGISTER.md#onaylı-kararlar), 14 Aralık 2026; D-006 madde 2 ve D-034 korunur). Konsolide rapor işletme başına okunur |
     | kullanıcı hesabı | Oturum | Kendi profili, giriş yöntemleri, oturumları, tercihleri (*kontrol*, alan B) | Başka kullanıcı, her işletme verisi |
     | işletme (makine) | Servis kimliği veya kişisel API anahtarı ([API anahtarları](#api-anahtarlari)); sağlayıcı olayında bağlantı → işletme kesin eşlemesi ve imza (D-034 K1) | Anahtarın veya bağlantının işletmesinde, verilen rolle sınırlı *işletme* verisi | Başka işletme; kullanıcı hesabı ve organizasyon işlemleri |
     | platform | Personel oturumu + personel rolü | Platform görevleri; *sistem*; *platform sahibi şirket verisi* (alan C); personel rolüne göre *kontrol* sınıfındaki platform hesap verisi (alan B: kullanıcı, organizasyon, abonelik yönetimi); *ürün analitiği* (alan D, yalnız analitik rolü); *denetim kaydı* (alan E, yalnız denetçi rolü) | **Müşteri işletme verisi** (yalnız destek erişim izniyle, süreli bir işletme kapsamına girilir). **Müşteri hesabının ve organizasyonunun güvenlik ayarları:** personel, hangi rol veya acil erişimle olursa olsun, müşteri kullanıcısının e-postasını, giriş yöntemlerini, MFA'sını, üyeliklerini ve rollerini; organizasyonun SSO, SCIM ve kimlik sağlayıcı ayarlarını **değiştiremez**. Personelin yapabileceği tek şey, gerekçeli ve denetim kayıtlı olarak, müşteriye bildirimle **askıya almak veya kilitlemektir** (yetkiyi daraltan, güvenli yönde işlem) |
     | herkese açık | Kimlik yok, hız sınırı | Kayıt, giriş, sıfırlama talebi, bülten aboneliği; yalnız kendi tek işi | Her şey |
     | belirtece bağlı (eylem) | Tek kullanımlık, süreli belirteç | Belirtecin taşıdığı tek işlem: sıfırlama, davet kabulü, doğrulama | Her şey |
     | belirtece bağlı (amaçlı bağlantı) | İmzalı, amaca bağlı, tekrar kullanılabilir bağlantı | Yalnız o alıcının tercih merkezi ve tek tık çıkma (RFC 8058) | Her şey |

     İşletme kapsamı ayrıca o işletmenin kendi *denetim kaydını* (alan E) okuma iznine sahip rollere açar.

     Diğer veri nesnesi sınıfları: *küresel başvuru* (ör. ISO para birimi listesi; herkes okur, kimse yazmaz), *ürün analitiği* (alan D) ve *denetim kaydı* (alan E). Her biri kendi modülünün ve rolünün sahipliğindedir.

     *Kapsamın taşıyıcılara etkisi:*
     - **HTTP isteği:** Kapsam her istekte yeniden kurulur.
     - **İş, kuyruk iletisi ve olay:** Kapsamı oluşturuldukları anda yazılır ve değiştirilemez (D-034 karar sınırı 1).
     - **Dosya deposu:** Yol ve erişim kapsam önekiyle ayrılır; indirmede yetki yeniden denetlenir.
     - **Önbellek:** Anahtar kapsamı ve yetki sürümünü içerir (önbellek ilkesi 2 ve 4).
     - **Türetilmiş veri** (özet tablo, analitik, model): Kaynağın kapsamını taşır. Kapsamlar arası birleştirilmiş türetme ancak tanımlı ve izinli bir akışla yapılır.
     - **Denetim kaydı:** Hem işlemin kapsamını hem öznesini yazar.
     - **Birden çok işletmeyi kapsayan işlem** (konsolide rapor, toplu işlem): Tek bir "çok işletmeli" kapsam yoktur. İşlem, her işletme için ayrı ayrı doğrulanmış işletme kapsamlarının listesiyle çalışır. Listedeki her işletme için yetki ayrı denetlenir. Yetkisi olmayan işletme sessizce atlanmaz; sonuçta tek tip bir "erişilemez" durumu görünür. Bu durum var olmayan işletmeyle aynıdır, varlığı sızdırmaz (D-031, K5).

4. **`SECURITY DEFINER` fonksiyonları.**
   - **Yer:** Yalnız ayrı bir güvenilir şemada durur; o şemada `CREATE` yetkisi yalnız sahip rolündedir. Çalışan rollerin hiçbir şemada `CREATE` ve `TEMP` yetkisi yoktur.
   - **Sahip:** Fonksiyon ailesi başına giriş yapamayan, süper kullanıcı ve `BYPASSRLS` olmayan bir roldür; yalnız işinin gerektirdiği tablolara yetkisi vardır. Bütün tabloların sahibi olan migration rolü sahip olmaz.
   - **Arama yolu:** `pg_catalog, pg_temp` sırasıyla sabittir (`pg_temp` en sonda) ve bütün nesne adları şemayla yazılır. Kanıt: geçici tabloyla kandırma testi (*sentetik testte geçti*).
   - **Çağırma yetkisi:** `EXECUTE` varsayılan olarak `PUBLIC`'e verilir. Bu yetki her fonksiyon için kaldırılır, yalnız gereken role açıkça verilir.
   - **Girdi ve çıktı:** Girdi doğrulanır, en az veri döner. Dinamik SQL yoktur; zorunluysa yalnız güvenli tırnaklama ile yazılır.
   - **Kayıt ve test:** Her fonksiyon izin listesinde ve kendi testiyle (kandırma senaryosu dahil) bulunur; şema denetimi kuralları zorlar.

5. **Kaynak bağlantısı ve satış kanalı (T14).**
   - **İki ayrı kavram:** *Kaynak bağlantısı* bir sağlayıcı hesabına izinli erişimdir: işletme, sağlayıcı, sağlayıcıdaki hesap kimliği, sır başvurusu, durum ve izinler. *Satış kanalı* işletmenin satış yaptığı ortamdır (ör. ikas mağazasındaki `salesChannelId`).
   - **Kapsama çoktan çoğadır:** Bağlantı ile kanal arasında ayrı bir kapsama ilişkisi vardır (işletme, bağlantı, kanal, geçerlilik aralığı). Tek bir muhasebe bağlantısı birden çok kanalı kapsayabilir; tek bir ikas bağlantısı birden çok kanalı getirebilir.
   - **Kayıtların kimliği:** Kayıt işletme kimliğini, kaynak bağlantısını (köken) ve uygun olduğunda kanal kimliğini taşır. Veri sahipliği sağlayıcıdaki hesaba bağlıdır, bağlantıya değil. Tekilleştirme anahtarı (işletme, sağlayıcı, sağlayıcı hesabı, kaynak kayıt kimliği) olduğu için aynı hesap yeniden bağlanınca kopya oluşmaz.
   - **Kaldırma kuralları:** Bir kanal kapsamdan çıkarılınca ortak bağlantı etkilenmez. Ortak bağlantı kesilince etkilenen bütün kanalların sonuçlarında D-031 durumu görünür. "Bağlantıyı kaldır" ile "veriyi sil" ayrı işlemdir (T14 (1)–(3) korunur).
   - **Yetki sınırları:** İzolasyon birimi işletmedir. Kanal, işletme içindeki bir yetki boyutudur (WORKSPACE §2.1.1) ve uygulama katmanında uygulanır; ileride kanal kısıtı kısıtlayıcı satır politikasıyla da eklenebilir. Bağlantı yönetimi ayrı bir işlem iznidir.

*5. Bilinen sınırlar.* Doğrulanmış kapsam, SQL düzeyinde başka bir işletmenin seçilmesini engeller; ama uygulama mantığının, kullanıcının üye olduğu yanlış işletmeyi seçmesine karşı korumaz (K1 ve K2 korur). Bütün işletmelere hizmet veren ele geçirilmiş işçinin kalan riski karar sınırı 1'de. Tahmin ve katalog sızıntısı paylaşımlı veritabanında tam kapatılamaz (K5 ile önlenir). Katalog denetimi yapısal boşlukları bulur, politikanın içeriğinin doğruluğunu (ör. `using (true)`) kanıtlamaz; sınırları [api README](../experiments/arch-spike/services/api/README.md). Zamanlama yan kanalları, önbellek, dosya ve paylaşım yolları sınanmadı. Kaynaklardan bazıları okunamadı ([not §8](research/tenant-isolation-and-authorization.md#8-kaynak-kaydı)).

*6. Açık gereksinimler.* Pilot rol ve işlem matrisi (WORKSPACE §2.1 "açık"); işlem kataloğunun ilk sürümü; küresel benzersiz olması gereken değerlerin listesi ve tasarımı (ör. aynı mağazanın iki işletmeye bağlanması, T14); denetim kaydı içeriği ve saklama süresi; operatör erişim süreci; kullanıcı SQL'i için yürütme ortamı (özel analiz/terminal geldiğinde); işletme silme ve ayrılmanın bütün depolara etkisi (T17, T18).

*7. Gelişim yolları ve değişim tetikleri.*

| Tetik | Yeniden değerlendirilecek |
|---|---|
| Paylaşılan çalışma alanı, rapor paylaşımı veya ajans erişimi ürüne girer | İlişki tabanlı yetki (ilişki tablosu veya Zanzibar türevi servis) |
| Politika kuralı sayısı veya istisnası kod incelemesinde izlenemez hale gelir; politika değişikliğinin izin farkı elle sınanamaz | Gömülü politika motoru (analiz edilebilir dil) |
| Tek işletmenin verisi veya yükü ortak veritabanında diğerlerini etkiler (D-005 ölçüleri) ya da sözleşme ayrı veri yeri ister | O işletme için ayrı şema veya veritabanı (karma model); `business_id` ve bileşik anahtarlar sayesinde taşınabilir |
| Kullanıcının kendi sorgusunu yazdığı yetenek | Ayrı yürütme ortamı (işletme başına veri kesiti) |
| Müşteri verisi alınmaya başlar (D-027) veya silme yükümlülüğü doğar | İşletme veya veri sınıfı başına şifreleme anahtarı ve anahtar silerek silme (T18) |
| Kurumsal müşteri SSO/SCIM ister | Kimlik kararının o bölümü; yetki modeli değişmez |

<a id="kimlik-gereksinimleri"></a>
**Kimlik, oturum ve erişim yaşam döngüsü (gereksinimler ve mimari; 13 Aralık 2026; teknoloji seçimi değildir)**

*Durum:* MFA tabanı ve kapsam türleri [D-037](DECISION-REGISTER.md#onaylı-kararlar) ile onaylandı. Rol ayrımı (sistem rolü, özel rol, yetkisiz unvan) kullanıcı tarafından kabul edildi. Diğer politika maddeleri ürün kodundan önce kesinleşecek tasarımdır. Kimlik ve veritabanı deneylerinin üç turu yapıldı, altyapı seçimi kullanıcı onayı bekliyor ([kimlik protokolü](research/identity-session-and-access.md#kimlik-deney-protokolu), [veritabanı protokolü](research/database-access-and-migrations.md#veritabani-deney-protokolu)).

- **Kanıt ve kaynaklar:** [bilgi kütüphanesi notu](research/identity-session-and-access.md).
- **Bağlı kararlar:** D-006 ve D-034 korunur. Yetki ve üyelik, hangi kimlik altyapısı seçilirse seçilsin bizim veritabanımızda kalır.
- **"İlk sürüm":** Kullanıcıya açılan ilk sürümün hedefidir. Yerel pilot aynı modeli hedef haliyle kurar (D-021); yerelde gerçek e-posta gönderilmez (D-023).
- **Durum:** Gereksinim tablosu kullanıcı kararıdır. Aşağıdaki mimari ve politika maddeleri öneridir; kanıt düzeyleri *standart veya resmî belge* ve *yalnız tasarım*.

| Yetenek | Gereksinim | Aşama |
|---|---|---|
| E-posta ve parola, TOTP, passkey, kurtarma kodları, oturum ve cihaz yönetimi | Hedef gereksinim | Kullanıcıya açılan ilk sürüm |
| Google ve Microsoft ile giriş | Teknoloji seçiminde desteklenmesi zorunlu yetenek | Etkinleştirme zamanı ayrı ürün kararı |
| Kurumsal SSO (OIDC, SAML 2.0), SCIM, şirkete özel kimlik politikaları | Sonradan eklenebilecek şekilde seçim ölçütü | Kurumsal genişleme |
| Açık kayıt, davetli kayıt, kontrollü kayıt (yönetici onaylı dahil), satış sonrası müşteri hazırlama | Hepsi aynı mimaride desteklenir | Hangisinin ne zaman açılacağı ayrı karar (pilotta davetli) |

*Kavram ayrımı.* Aşağıdakilerin her biri ayrı kayıt ve ayrı karardır:
- **Kullanıcı kimliği:** küresel hesap.
- **Giriş yöntemi:** parola, passkey, TOTP, Google, Microsoft veya kurumsal SSO bağlantısı (`iss + sub`).
- **Oturum.**
- **Organizasyon ve işletme.**
- **Üyelik ve rol** (D-006).
- **Yetki kararı** (D-034 K2).
- **Paket ve özellik erişimi** (D-011).
- **İşlem onayı ve yetki yükseltme** (aşağıda).

Bunlardan biri ötekinin yerine geçmez: kimlik doğrulama yetki vermez, onay yetki vermez, paket güvenlik kontrolünü atlatmaz.

*Ortak giriş ve kurtarma politikası.*
- **Bütün yollar aynı politikadan geçer:** parola, passkey, Google, Microsoft, kurumsal SSO ve kurtarma akışı. Politika, girişten sonra ve her hassas işlemde sunucuda uygulanır.
- **Sosyal giriş MFA sayılmaz:** Google ve Microsoft girişi tek başına MFA yapılmış kanıtı değildir. `amr` ve `acr` değerleri sağlayıcıya göre değişir ve isteğe bağlıdır. Bizim ikinci faktörümüz uygulanır. Kurumsal SSO'nun MFA'sına ancak organizasyon yöneticisi o kimlik sağlayıcıyı güvenilir olarak tanımlarsa ve `acr`/`amr`/`auth_time` doğrulanırsa güvenilir. Snowflake'te varsayılan, kimlik sağlayıcının MFA'sına güvenmektir; Snowflake kendi MFA adımını isteğe bağlı olarak ekleyebiliyor (arama özeti).
- **Hesap eşleme yalnız `iss + sub` ile:** E-posta eşleşmesi hesap birleştirmez. Yeni giriş yöntemi yalnız oturum açmış ve yeniden doğrulanmış kullanıcı tarafından bağlanır. Son giriş yöntemi kaldırılamaz. Her bağlama ve kaldırma bildirilir.
- **Kurtarma MFA'yı atlatmaz:** Parola sıfırlama MFA'yı kaldırmaz.
- **Organizasyon kapsamı:** Organizasyonun SSO, SCIM, oturum iptali ve erişim kaldırma işlemleri yalnız o organizasyonun üyeliklerini ve o organizasyona ait oturum kapsamını etkiler. Kullanıcının küresel kimliğine ve diğer organizasyonlardaki meşru erişimine dokunmaz. SCIM ile "kapatılan" kullanıcının yalnız o organizasyondaki üyeliği kapanır. Oturum küreseldir, ama her organizasyonun verdiği erişim ayrı ayrı kapatılabilir. Organizasyon yöneticisi kullanıcının diğer organizasyonlardaki oturum bilgisini göremez.
- **SSO güveninin kapsamı:** Organizasyon A'nın güvendiği kimlik sağlayıcının MFA beyanı yalnız A kapsamındaki işlemler için geçerlidir. Kullanıcı hesabı kapsamında (giriş yöntemi değiştirme gibi) ve B organizasyonunda geçmez.
- **Kimlik sağlayıcı ekleme:** Alan adı doğrulaması gerekir. E-postaya göre otomatik hesap eşleme ve otomatik kullanıcı oluşturma kapalıdır. Microsoft çok kiracılı uygulamada kiracı (`tid`) bazında `iss` doğrulanır.
- **Zorunlu SSO ve kişisel parola:** Organizasyon SSO'yu zorunlu kıldığında, aynı kullanıcının kişisel küresel hesabındaki parola veya passkey o organizasyona girişte kabul edilmez. Diğer organizasyonlarda ve kendi hesabında geçerli kalır.
- **MFA tabanı (13 Aralık 2026'da kullanıcı onayladı: D-037):** İşletme üyeliği üzerinden korunan verilere erişen bütün insan kullanıcılar için MFA zorunludur ve korunan işletme kaynağına erişimden **önce** uygulanır.
  - **Yaşam döngüsü aşamaları ayrıdır:** (1) kayıt (kimlik oluşturma); (2) hesap doğrulama (e-posta); (3) MFA kaydı; (4) işletmeye üyelik (davet kabulü veya işletme oluşturma); (5) işletme verisine erişim. (5)'e, (3) tamamlanmadan geçilmez. MFA kaydını kayıt sırasında, henüz hiçbir üyelik yokken istemek, ele geçirme penceresini en aza indirir ([ilk MFA kaydı](#ilk-mfa-kaydi)).
  - **Yöntem önceliği:** passkey öncelikli; TOTP desteklenir; kayıtta iki güçlü yöntem zorunludur (D-043). Kurtarma kodunun sunulup sunulmayacağı açıktır; ikinci yöntem yerine geçmez.
  - **Ayrı politikalar:** Müşteri, personel ve makine kimliklerinin politikaları ayrıdır (aşağıda).
  - **Organizasyon yönetimi (14 Aralık 2026 genişletmesi, D-037):** Korunan organizasyon yönetim işlemlerini yapabilen bütün insan kullanıcılar da MFA tabanına tabidir. SSO, SCIM, üyelik ve organizasyon güvenlik politikasını yöneten hesaplar: organizasyon kapsamındaki her yazma işlemi, oturumda MFA ile doğrulanmış olmayı ister (yalnız kayıtlı olması yetmez). SSO, SCIM ve kimlik sağlayıcı değişiklikleri bizim G3 faktörümüzü ister; değiştirilen kimlik sağlayıcının kendi MFA beyanı bu işlemler için sayılmaz. "Korunan organizasyon yönetim işlemi", işlem kataloğunda organizasyon kapsamlı ve yazma türündeki her işlemdir.

<a id="oturum-ve-iptal"></a>
*Oturum ve iptal mimarisi (15 Aralık 2026; Keycloak D-041, süreç ayrımı D-042 ve oturum süreleri D-044 ile kararlaştı; kira süresi hâlâ öneridir; [kanıt](research/identity-session-and-access.md#kimlik-deney-sonuclari-3)).*

Sorun: Keycloak'ta kapatılan veya kilitlenen bir kullanıcı, bağlantı kesikse bizim açık oturumumuzla çalışmayı sürdürebilir.

1. **Yetkili durum bizde tutulur.** Hesap kilidi, oturum iptali, üyelik ve rol kendi veritabanımızdadır ve her istekte verinin okunduğu işlemin içinde denetlenir. Kilitleme ve iptal **önce bizim kaydımıza** yazılır, sonra Keycloak'a iletilir. Böylece kesintide bile bir sonraki istekte etkilidir. Keycloak yönetim konsolu günlük iş yolu değildir; yalnız acil durumda kullanılır.
2. **Üç kat eşitleme.**
   - Hızlı yol: arka kanal çıkışı (back-channel logout).
   - Güvenilir yol: eşitleyici iki kaynağı birlikte kullanır. Keycloak olay günlüğünü bir imleçten okur; ayrıca işlem yapabilecek herkesin (açık oturumu, kişisel API anahtarı veya açık onayı olanların) canlı durumunu, **en son uyguladığımız durumla** karşılaştırır. Karşılaştırma gereklidir: yöneticinin koyduğu parola olay üretmez, yanıtı kaybolan kendi silme isteğimiz de öyle. Arka kanal bildirimi bir kez gönderilir, kaybolabilir (OIDC Back-Channel Logout §2.5: ancak düzeltilebilir hatada yeniden gönderilir).
   - Giriş anı: oturum açılmadan önce giren kişinin yeni olayları ve canlı durumu işlenir (süren eski bir tura güvenilmez). Tam tur yalnız kira bitmeye yaklaştıysa beklenir.
   - Onaylı işlem anı: isteyenin ve onaylayanın canlı durumu, işlemden hemen önce sorulur; API anahtarı yolunda da.

   Geç, yinelenen ve sırasız bildirim zararsızdır: her adım yalnız erişimi kaldırır ve belirli bir oturuma veya belirli bir andan öncesine uygulanır. Aynı kişinin işleri sıraya girer, farklı kişilerinki yan yana yürür.
3. **Kira (lease).** Son başarılı eşitlemenin üzerinden belirlenen süreden çok geçtiyse oturumlar ve kişisel API anahtarları reddedilir (503). Kira ve imleç her Keycloak örneği için ayrıdır. İmleç Keycloak'ın saatiyle, kira veritabanının saatiyle tutulur; servisin saati kullanılmaz. Yalnız bir kişinin durumu okunamıyorsa yalnız onun kirası biter; bu da örnek başına tutulur, bir sağlayıcının teyidi ötekinin yerine geçmez. Süre dolana kadar yalnız okuma sürer.

| Kimlik sağlayıcı erişilemezken | Davranış |
|---|---|
| Normal görüntüleme | Kira süresi kadar sürer, sonra durur. Öneri: 5 dakika (güvenlik ile süreklilik arasındaki ürün kararı) |
| Hassas işlem (dışa aktarma, onay, giriş yöntemi değiştirme) | Hemen durur; canlı yanıt ister |
| Yeni giriş | Yapılamaz |
| Kendi kilidimiz, üyelik ve rol değişikliği | Bir sonraki istekte etkili |
| Servis kimliğiyle çalışan API anahtarı ve arka plan işi | Sürer; giriş sağlayıcısına bağlı değildir. Kişi onayı gereken işlem durur |
| Kişisel API anahtarı | Kira süresi kadar sürer, sonra durur |

4. **Kimlik türüne göre ayrı sözleşme:**

| Kimlik | Doğrulama | İptal |
|---|---|---|
| Tarayıcı (müşteri) | Sunucu oturumu, HttpOnly çerez. Belirteçler tarayıcıya verilmez (BFF; RFC 10017 §6.1) | Yukarıdaki düzen |
| Kullanıcı OAuth belirteci (mobil, Chrome, üçüncü taraf) | Her istekte introspection; yanıt önbelleğe alınmaz (RFC 7662 §4: önbellek, bayat bilgi riskidir). Yenileme belirteci döner; herkese açık istemcide döndürme veya gönderene bağlama zorunlu (RFC 9700 §2.2.2) | Keycloak + kendi kilidimiz |
| Müşteri API anahtarı (kişisel) | Kendi tablomuz, özetlenmiş | Anahtarın iptali, sahibin ayrılması veya kilitlenmesi |
| Servis kimliği | Kendi tablomuz veya istemci kimliği | Anahtarın iptali |
| Personel | Ayrı kimlik alanı, daha kısa oturum ve kira, hassas her işlemde canlı denetim | Aynı düzen, ayrı issuer ve audience |

5. **Maliyet (yerel, tek kullanıcı; yük testi değildir):** oturumla okuma ortanca 3–4 ms; canlı denetimli hassas işlem yaklaşık 20 ms; her istekte introspection ortalama 8–12 ms; 9 açık kullanıcıyla bir eşitleme turu 60–110 ms. Canlı durum karşılaştırması kişi başına üç istek yapar; çok kullanıcıda olay günlüğü sık, tam karşılaştırma seyrek çalıştırılır. Eşik Faz 1'de ölçülür.
6. **Hesap kilidi nedenler kümesidir.** Keycloak'ta kapatma, güçlü doğrulayıcının kalmaması, kurtarma incelemesi ve güvenlik olayı ayrı nedenlerdir; birinin kalkması ötekini kaldırmaz.
7. **Posta kutusu tek başına yetmez.** *(18 Aralık 2026: aşağıdaki e-posta + eski parola yolu denendi, ama [D-043](DECISION-REGISTER.md#onaylı-kararlar) ile ürüne alınmadı. İki yöntemini de kaybeden kişi yeniden davet edilir. Posta kutusunun tek başına yetmemesi ilkesi geçerlidir.)* Kullanılabilir ikinci faktörü kalmayan kişi, e-posta bağlantısına ek olarak **eski parolasını** bilmek zorundadır. Son parola değişikliği mevcut bir ikinci faktörle yapılmadıysa (yalnız e-postayla veya yönetici eliyle) bağlantı gönderilmez, hesap elle incelemeye alınır. Bağlı dış hesapla giriş eski parolanın yerine geçmez; dış hesabı bağlı kişi e-postayla yeniden kayıt alamaz, elle incelemeye gider. Aynı anda tek bağlantı yaşar; kayıt sırasında veya hemen sonrasında beklenmeyen bir faktör belirirse hesap incelemeye alınır. İlk davet de aynı kuralı kullanmalıdır (deneyde kurulmadı).
8. **Bilinen sınırlar:** Doğrudan Keycloak'ta yapılan kapatma en geç bir eşitleme aralığında görülür. Bir kişinin işlenemeyen olayı yalnız o kişiyi durdurur ve sıradan çıkarılmaz; alarm ister. Olay günlüğünün kendisi okunamazsa bütün girişler kira sonunda durur. Keycloak olay günlüğünün saklama süresi, en uzun beklenen kesintiden uzun olmalıdır.

<a id="guvenlik-kurallari"></a>
*Güvenlik kurallarının birleşmesi (18 Aralık 2026, [D-045](DECISION-REGISTER.md#onaylı-kararlar); yalnız tasarlandı). İlk iki madde karardır; diğerleri tasarım önerisidir ve model yazılırken kesinleşir.*
- **En sıkısı kazanır:** Etkin şart; platform, organizasyon, işletme, rol ve işlem şartlarının birleşimidir. Platform tabanı (D-037) hiçbir kapsamda gevşemez ve geçiş süresi tanımaz.
- **Kapsam ayrımı:** Yöntem kişiye, şart kapsama aittir. A işletmesinin kuralı, kişinin B işletmesindeki erişimini veya hesabındaki yöntemleri değiştirmez.
- **Uymayan kişi:** Üyeliği silinmez; o kapsamın verisine erişimi, şartı karşılayana kadar kapanır.
- **Karşılanamayan kural kaydedilmez** (ör. yalnız TOTP ile en az G3 birlikte). Yönetici kendini kilitleyecek kuralı kaydedemez.
- **Gevşetme**, G3, ikinci onay, bekleme süresi ve bildirim ister; **sıkılaştırma** da ikinci onay ister. Onaylayıcı kuralları [işlem güvenliği](#islem-guvenligi) bölümündedir.
- **Model:** Kurallar sürümlüdür. Oturum, her yöntemin doğrulama zamanını ayrı tutar. Üyelik başına uyum durumu tutulur.

<a id="islem-guvenligi"></a>
*Ortak işlem güvenliği politikası (D-034 işlem kataloğunun parçası).* Kataloğun her işlemi bir güvenlik profili taşır:
- **Gerekli doğrulama gücü:** G1 tek faktör, G2 çok faktör, G3 oltalamaya dayanıklı ve kullanıcı doğrulamalı (UV bayrağı sunucuda denetlenen passkey veya donanım anahtarı; UV yoksa G3 sayılmaz), G4 cihaza bağlı (eşitlenmeyen) donanım doğrulayıcısı; güvenilir bir köke (FIDO MDS veya üretici) zincirlenen doğrulama belgesi (attestation), izinli model listesi (AAGUID) ve BE=0 ile kanıtlanır; `none` ve kendi kendine doğrulama belgesi kabul edilmez.
- **Güncellik:** son doğrulamadan bu yana geçebilecek en uzun süre.
- **İzin verilen yöntemler** ve **gerekli oturum güvence düzeyi.**
- **Risk sinyalleri:** yeni cihaz, yeni konum, yakın zamanda kurtarma yapılmış olması, yöntem değişikliği. Sinyal kanıt değildir; yalnız ek doğrulama tetikler (NIST §5.3).
- **İkinci yetkili onayı:** gerekiyorsa sayı, kimlerin onaylayabileceği ve görev ayrılığı.
- **Onayın geçerlilik kapsamı.**

Kurallar:
- **Kimse muaf değildir:** Owner dahil hiçbir rol varsayılan olarak bu kontrollerden muaf değildir.
- **Yetkili rol herkese açıktır:** Mekanizma personele özel değildir; müşteri organizasyonu ve işletmedeki bütün uygun roller kullanabilir.
- **Onayın bağlandığı şeyler:** kullanıcı, oturum, işletme, işlem türü ve işlem parametrelerinin özeti ("ne görüyorsan onu onaylarsın"). Çift onaylı ve yıkıcı işlemlerde parametre özeti her zaman zorunludur. İsteyenin veya onaylayanın rolü ya da üyeliği değişirse bekleyen onaylar düşer.
- **Onayın kendisi:** Onay tek kullanımlık ve süreli; sunucuda üretilir ve atomik olarak tüketilir. Parametre değişirse geçersiz olur. Aynı onayı iki kez kullanma ve yarış durumları atomik tüketimle önlenir.
- **Onay yetki değildir:** İşlem yürütülmeden hemen önce yetki ve güncel güvenlik politikası sunucuda yeniden denetlenir (D-034 K2).
- **İkinci onaylayıcı:** İsteyen kişi olamaz, o işlem için yetkili olmalı, kendisi de güncel bir yeniden doğrulamadan geçer. İstek süresi dolunca düşer (Google Ads: 20 gün). Destek ekibi onayı atlatamaz.
- **Tek yöneticili başlangıç (kalıcı kural, pilot istisnası değil):** Kilitlenmeyi önlemek için ikinci onay ancak en az iki **uygun** onaylayıcı varsa zorunlu olur. Google Ads bu eşiği üçten fazla yöneticide uyguluyor (arama özeti); bizim eşiğimiz ürün kararıdır. Tek uygun onaylayıcı varken işlem ek bekleme süresi ve bildirimle yapılır. Bildirim işletmenin bütün üyelerine ve kurtarma kişisine gider; bekleme bildirimden iptal edilebilir.
- **Eşik yapışkandır:** İşletmede bir kez iki veya daha çok uygun onaylayıcı olduysa, sayının 1'e düşmesi hangi yolla olursa olsun (rol düşürme, SCIM veya kimlik sağlayıcıdan kapatma, kurtarma sonrası bekleme, MFA sıfırlama) tek yönetici yolunu açmaz. Bu durumda çift onay gereken işlemler ya ikinci uygun onaylayıcı gelene kadar bekler ya da [erişim sürekliliği kurtarmasıyla](#erisim-surekliligi) çözülür (o yol kapalıyken bekler). Aynı yapışkan kural organizasyon kapsamındaki çift onaylı işlemler için de geçerlidir. SCIM veya kimlik sağlayıcıdan kapatma erişimi **anında** kaldırır (güvenlik önce gelir), ama eşik politikasını düşürmez.
- **Eşik düşürülemez:**
  - Onaylayıcıyı kaldırmak, rolünü düşürmek veya onay politikasını gevşetmek de çift onay ister.
  - Onaylayıcı sayısı istek anında sabitlenir.
  - Yeni eklenen yetkili belirli bir süre (ör. 7 gün) onaylayıcı olamaz.
  - Onaylayıcı, isteyen kişinin aynı süre içinde davet ettiği veya oluşturduğu bir kimlik olamaz.
- **G sınıfları ve NIST AAL:** G1–G4 bu uygulamanın **kendi** güvence sınıflarıdır. NIST AAL düzeyleriyle doğrudan ve doğrulanmış bir eşdeğerlik kurulmaz. Bir sınıfın bir AAL'yi karşıladığı ancak ilgili NIST şartları tek tek doğrulanırsa söylenir. NIST'e göre eşitlenen passkey AAL3'te kullanılamaz; bu bir NIST kuralıdır, G sınıfı tanımı değildir.

<a id="dogrulayici-guvence"></a>
*Doğrulayıcıların güvence farkları* (kaynak: NIST 800-63B-4 §3 ve Ek B, WebAuthn L3; kanıt düzeyi: resmî standart, sınıf ataması mimari çıkarım):

| Doğrulayıcı | Oltalamaya dayanıklı mı | Anahtar cihazdan çıkabilir mi | Kişi doğrulaması | Önerilen kullanım |
|---|---|---|---|---|
| Eşitlenen passkey (bulut hesabıyla eşitlenir) | Evet | Evet; eşitleme hesabının güvenliğine bağlı ("ortak kader") | UV bayrağı denetlenirse (PIN veya biyometrik) | Müşteri için birincil yöntem; G3'ü karşılar |
| Cihaza bağlı passkey (eşitlenmez) | Evet | Hayır (beyan edilir; doğrulama belgesi olmadan kanıtlanmaz) | UV ile | G3; G4 için doğrulama belgesi ve izinli model listesi gerekir |
| Donanım güvenlik anahtarı | Evet | Hayır | UV'li modelde PIN | G4 (personel yönetici işlemleri); doğrulama belgesi, izinli model listesi (AAGUID) ve yedekleme bayrakları (BE/BS) denetlenirse |
| Yalnız kullanıcı varlığı (UP), UV yok | Evet | Türe bağlı | Hayır, yalnız dokunma | Tek faktör sayılır (NIST Ek B) |
| TOTP | Hayır | Tohum kopyalanabilir; buluta eşitlenebilir (Retool) | — | G2 |
| Kurtarma kodu | Hayır | — | — | Yalnız kurtarma; G sınıfı vermez |
| E-posta veya SMS kodu | Hayır | — | — | Ürün kararı olarak MFA faktörü kabul edilmez. NIST e-postayı yasaklar, SMS'i "kısıtlı" doğrulayıcı sayar |

*Kimlik türlerine göre politika:*
- **Müşteri:** MFA tabanı; passkey öncelikli, TOTP kabul. İşlem profiline göre G2 veya G3.
- **Personel:** Sosyal giriş yok. Girişte en az G3; yönetici işlemlerinde G4. Kısa oturum.
- **Makine** (işçi, servis kimliği, API anahtarı): MFA akışı yoktur. Kısa ömürlü kimlik bilgisi, dar kapsam, döndürme ve iptal ([API anahtarları](#api-anahtarlari)).

*Federasyon güveni:* Google veya Microsoft ile giriş, MFA şartını kendiliğinden karşılamaz. Kimlik sağlayıcı, doğrulama yöntemi (`amr`), güvence (`acr`) ve güncellik (`auth_time`) ayrı ayrı değerlendirilir. Sosyal girişte bizim faktörümüz istenir. Kurumsal SSO'nun beyanına ancak organizasyon kapsamında, açıkça güvenilir tanımlandığında güvenilir (yukarıda).

*Örnek risk ve kontrol matrisi.* Kesin işlem listesi, eşikler ve süreler ilgili yetenek geliştirilirken genişletilir. Süreler öneridir: GitHub sudo modu 2 saat (arama özeti), NIST AAL2 hareketsizlik sınırı 1 saat.

| İşlem | Güç | Güncellik | İkinci onay | Ek |
|---|---|---|---|---|
| Rapor görüntüleme | G2 oturumu (MFA tabanı) | Oturum süresi | — | — |
| Dışa aktarım ve büyük veri indirme | G2 | 1 saat | — | Kurtarmadan sonraki bekleme süresinde kısıtlı |
| E-posta, parola, MFA veya kurtarma yöntemi değiştirme | G2; mevcut en güçlü yöntemle | 10 dakika | — | Eski ve yeni kanala bildirim; yeni yöntem için bekleme süresi |
| Üye davet etme ve rol değiştirme | G2 | 1 saat | Yönetici veya onaylayıcı rolü verme ve kaldırmada evet; diğerlerinde işletme politikasına göre | Yalnız sahip olduğun ve devredilebilen izinler; davet eden başına hız sınırı |
| Entegrasyon bağlantısı ekleme veya sırrını değiştirme | G3 | 10 dakika | İsteğe bağlı | Denetim kaydı |
| API anahtarı üretme | G3 | 10 dakika | — | Süreli, kapsamlı anahtar |
| Organizasyon SSO, SCIM veya güvenlik politikası değiştirme | G3 | 10 dakika | Evet (iki yetkili varsa) | Kimlik sağlayıcı eklemek kritik işlemdir (Scattered Spider) |
| İşletme verisini silme | G3 | 10 dakika | Evet | Bekleme süresi ve geri alma penceresi |
| Sahiplik devri | G3, iki taraf için | 10 dakika | Alıcının kabulü | Bildirim; son sahip kaldırılamaz |
| Personel: destek erişim izni, toplu e-posta, özelliği herkese açma, personel rolü değiştirme | G4 | 5 dakika | Evet, görev ayrılığıyla | Denetim kaydı |
| Personel: acil erişim | G4 | Anlık | Sonradan zorunlu inceleme | Yalnız platform kapsamı: **personel ve platform yöneticisi** kurtarma, özellik durdurma. Müşteri üyeliği oluşturamaz veya değiştiremez, müşteri hesabı kurtaramaz, destek erişim izni veremez; **müşteri işletme verisini asla açmaz** |

<a id="islem-sozlesmesi"></a>
*İşlem güvenliği sözleşmesi.* Dört kavram ayrıdır:

| Kavram | Ne yapar | Örnek |
|---|---|---|
| Yeniden doğrulama (re-authentication) | Aynı kişinin hâlâ oturumda olduğunu, mevcut bir yöntemle yeniden kanıtlar | Uzun hareketsizlikten sonra passkey |
| Kademeli yükseltme (step-up) | Oturumun güvence sınıfını işlemin gerektirdiği sınıfa çıkarır | G2 oturumda G3 işlem için passkey |
| İşlem onayı (transaction authorization) | Belirli bir işlemi ve parametrelerini kişinin gördüğü haliyle onaylatır | "B bağlantısının sırrını değiştir" onayı |
| Çok taraflı onay (multi-party approval) | Bağımsız ikinci yetkilinin onayı | Yönetici rolü verme |

Hiçbiri yetki vermez. Yetki her zaman D-034 K2'den gelir.

**İşlem güvenlik profili** (işlem kataloğunun her kaydında):
1. işlemi başlatabilecek kimlik türü ve üyelik;
2. kaynak ve işlem kapsamı ([kapsam türleri](#kapsam-turleri); işletme dışı kapsamlar dahil);
3. gereken izin;
4. gereken G sınıfı ve güncellik;
5. izinli doğrulama yöntemleri;
6. onayın bağlandığı parametreler;
7. onay süresi ve tek kullanımlık;
8. gerekiyorsa bağımsız ikinci onay (sayı, uygun onaylayıcı, görev ayrılığı, eşik koruması);
9. yürütme anında başlatanın ve onaylayanların yetkisinin yeniden denetimi;
10. iptal, zaman aşımı, tekrar oynatma ve eşzamanlı yürütme davranışı;
11. parametre değişince geçersizlik;
12. dış sistem işlemi başarısız veya belirsiz kalırsa davranış;
13. denetim kaydı ve kullanıcı bildirimi.

**Onay kaydı** (sunucuda tutulur) şunları içerir: kapsam türü ve kapsam kimliği (işletme, organizasyon, kullanıcı hesabı veya platform), işlem türü, parametre özeti, başlatan, onaylayanlar, oturumlar, geçerlilik süresi, durum.

Durumlar: *bekliyor*, *onaylandı*, *reddedildi*, *süresi doldu*, *iptal edildi*, *kullanıldı*, *geçersiz*. Geçişler tek yönlüdür. Tüketim atomiktir (aynı onay iki kez kullanılamaz). Belirteç olarak kullanılan onay kimliği özetlenmiş saklanır.

**Dış sistem işlemleri:**
- Yürütme belirsiz kalırsa (ör. sağlayıcıya yazma isteğinin yanıtı kaybolur) onay *kullanıldı* sayılır ve sonuç "belirsiz" diye kaydedilir.
- Yeniden deneme aynı tekrar önleme anahtarıyla yapılır. Yeni bir yürütme yeni onay ister.
- Başarısız işlem onayı geri getirmez.

**Kanallar politikayı atlatamaz:** Arayüz, API, mobil istemci, Chrome istemcisi, iç operasyon araçları ve arka plan işleri aynı K2 kararını ve aynı profili kullanır.
- İstemci tarafında atlanan bir adım sunucuda reddedilir.
- Arka plan işi, işi başlatan kişinin onayını taşır ve yürütmede yeniden denetler.
- Bunun kanıtı, kimlik deneyinde ve İz B'de her kanal için aynı negatif testlerin geçmesidir (henüz *sınanmadı*).

<a id="pilot-istisnalari"></a>
**Pilot istisnaları hedef politikadan ayrı kaydedilir:**

| İstisna | Hedef politika | Sona erme koşulu |
|---|---|---|
| Entegrasyon ekleme G3 yerine G2 + taze doğrulama | G3 | Kullanıcıya açılan ilk sürümden önce veya sahibin passkey kaydetmesiyle |
| Yerelde e-posta yakalayıcı (gerçek bildirim yok) | Gerçek bildirim | Sunucuya geçiş (D-023) |

Her istisna denetim kaydında istisna olarak işaretlenir. İstisna listesi kullanıcıya açılış öncesi kontrol listesindedir.

<a id="rol-modeli"></a>
*Rol ve yetki devri modeli.*
- **Rol bir izin demetidir:** Kişinin unvanı veya kimliği değildir. Roller doğrusal bir "Owner > Admin > User" sırası değildir. Birbirinden bağımsız sorumluluk alanları ayrı rollerle verilir: finans, entegrasyon, analitik, araştırma, güvenlik, üyelik yönetimi, salt görüntüleme. Bir kişinin birden çok rolü olabilir; izinleri birleşir (Stripe, Shopify).
- **Kapsam ve koşullar:** Kapsam organizasyon, işletme veya kanal (WORKSPACE §2.1.1); bağlamsal koşul (ör. süre) ve geçici yetki (bitiş tarihli) eklenebilir.
- **Yetki devri:** Kimse sahip olmadığı veya devredilemez işaretli bir izni veremez. Devredilemeyenler: sahiplik devri, güvenlik politikasını gevşetme, kurtarma yöntemlerini başkası adına değiştirme. Kendi yetkisini yükseltemez. Bir işletmedeki rol başka işletmeye yayılmaz.
- **Son sahip:** Kaldırılamaz, rolü düşürülemez, ayrılamaz.
- **Müşteri yöneticisinin sınırı:** Yalnız kendi kapsamındaki üyelikleri, erişimleri ve güvenlik politikalarını yönetir. Kullanıcının küresel kimliğini, giriş yöntemlerini ve diğer organizasyonlardaki erişimini değiştiremez.
- **Rol adı ve unvan (önerilen kullanıcı deneyimi):**
  1. **Sistem rolleri:** Ön tanımlı ve adı sabit; adlar merkezi dil sisteminden çevrilir (D-024). Kullanıcı rol seçerken bunlardan seçer, rolün içindeki izinleri görebilir.
  2. **Özel roller (kurumsal genişleme):** Organizasyon yöneticisi rolü adlandırır ve izinleri katalogdan seçer. Yalnız kendi sahip olduğu ve devredilebilen izinleri ekleyebilir. Google Workspace, Entra ve Shopify'da özel roller ileri paketlerde ve katalogdan seçilerek kuruluyor.
  3. **Unvan:** Profilde serbest metin alanıdır (ör. "Finans Müdürü"). Kullanıcı kendisi veya yöneticisi girebilir. **Hiçbir yetki etkisi yoktur**; yalnız gösterilir (Entra'daki `jobTitle` alanı gibi).
  4. **Etiket ve ekip:** İsteğe bağlı gruplama içindir, yetki vermez. Yetki yalnız rol atamasından gelir.
  5. **Kullanıcı kendi rolünü giremez:** Rol yetki demek olduğu için bu mümkün değildir; unvanını girebilir.
- **Açık karar:** Pilotta hangi sistem rollerinin olacağı ve özel rollerin hangi pakette açılacağı ürün kararıdır.

*Bağımsız kavramlar* ([kavram ayrımı](#kimlik-gereksinimleri)): kullanıcı kimliği; organizasyon ve işletme üyeliği; rol (izin demeti); izin; **izin devretme yetkisi** (ayrı bir izindir: bir izni kullanabilmek onu başkasına verebilmek demek değildir); kaynak kapsamı; geçici yetki (bitiş tarihli); işlem güvenlik profili; paket ve özellik erişim hakkı (D-011).

*Etkiler:*
- **Birden çok rol:** İzinler birleşir, ama yalnız aynı kapsam içinde. A işletmesindeki rol B işletmesine veya organizasyona taşmaz. Organizasyon rolü işletme izni vermez.
- **Özel rol değişikliği:** Rolün izinleri azalınca bütün sahiplerine anında yansır. Artması, rolü değiştirenin o izinlere ve devretme yetkisine sahip olmasını ve işlem profilindeki onayı ister. Rol değişikliği yetki sürümünü artırır.
- **Yetki iptali:**
  - Etkin oturumlar yeniden giriş istemez, ama bir sonraki istekte yeni yetkiyle değerlendirilir (D-034 K6).
  - İptal edilen izne bağlı **bekleyen onaylar** geçersiz olur.
  - Yürütmeyi bekleyen işler yürütme anında reddedilir.
  - Yetki gerektiren önbellek kayıtları yetki sürümüyle düşer.
- **Ticari paket:** Özel rollerin hangi pakette sunulacağı kararlaştırılmadı. Mimari yetenek ile ticari paketleme ayrıdır; paket yalnız özellik erişimi katmanından okunur (D-011).

*Kayıt, davet ve üyelik yaşam döngüsü.* Kimlik oluşturma, giriş yöntemi bağlama, organizasyon veya işletme oluşturma, üyelik ve davet ayrı işlemlerdir.
- **Davet tanımı:** Davet belirli bir işletmeye, role, davet edene ve e-posta adresine bağlıdır. Süreli (Stripe: 10 gün), tek kullanımlıktır ve belirteci özetlenmiş saklanır.
- **Kabul:**
  - Bağlantıyı açmak (GET) yalnız bir sayfa gösterir; kabul oturum açmış kullanıcının açık eylemiyle (POST) olur. E-posta güvenlik tarayıcıları bağlantıları otomatik açar.
  - Kabul atomiktir; aynı daveti eşzamanlı iki kez kabul etmek veya tekrar kullanmak engellenir.
  - Davet mevcut hesaba üyelik ekler, gereksiz yeni hesap açmaz. Kullanıcı istediği giriş yöntemiyle girer. Davet adresi hesap adresinden farklıysa davet adresine gönderilen kodla adresin denetimi kanıtlanır veya davet eden yeniden onaylar; iletilen veya çalınan bağlantı tek başına yetmez. SSO'yu zorunlu kılan organizasyona davet, o organizasyonun kimlik sağlayıcısıyla kabul edilir.
- **Kabulde yeniden denetlenenler:** Davet edenin yetkisi hâlâ var mı, rol hâlâ devredilebilir mi, davet iptal edilmiş mi? İşletmenin MFA ve SSO politikası kabulde uygulanır; MFA kaydı tamamlanmadan üyelik etkin olmaz.
- **Diğer durumlar:**
  - Mevcut üyeye tekrar davet yeni üyelik açmaz.
  - Davet değiştirilince eski bağlantı geçersiz olur; reddetme ve süre dolumu kaydedilir.
- **Erişim e-posta adresinden gelmez:** Doğrulanmış e-posta veya şirket alan adı tek başına hiçbir işletmeye erişim vermez. Alan adıyla otomatik katılım, SCIM veya grup eşlemesi **tek başına hiçbir işletme üyeliği oluşturamaz**. Bir işletme rolüne eşleme ancak o işletmenin sahibinin veya onun atadığı bağımsız onaylayıcının onayıyla kurulur; eşlemeyi değiştirmek işletme kapsamlı bir işlemdir (kurumsal genişleme). Bağımsız onaylayıcıyı işletme sahibi atar; organizasyon yöneticisi veya onun davet ettiği kişiler olamaz.
- **E-posta kimlik değildir:** Değiştirmek yeniden doğrulama, yeni adresin doğrulanması ve eski adrese bildirim ister. Başka bir çalışana yeniden verilen kurumsal adres, eski hesaba yalnız e-postayla erişim sağlamaz; MFA tabanı sayesinde ikinci faktör her zaman gerekir. SSO organizasyonlarında kimlik kimlik sağlayıcının `sub` değeridir.
- **Ayrılma ve devir:** İşten ayrılma ve üyelik kaldırma o kapsamdaki oturum yetkisini anında düşürür (D-034 K6). Sahiplik devri alıcının kabulü ve her iki tarafın yeniden doğrulamasıyla olur.
- **Hesap silme:** Hesap silme, hesabın son sahip olduğu işletmeler için önce devir veya işletme silme kararını ister.

*Hesap ele geçirme ve kurtarma.*
- **Tehdit modeli:** Şunların ele geçirilmesi senaryoları dahildir: e-posta hesabı, Google veya Microsoft hesabı, parolamız, etkin oturum, TOTP sırrı, passkey cihazı veya eşitleme hesabı, kurtarma kodları, müşteri yöneticisi, personel hesabı.
- **Akışlar ayrıdır:**
  - parola sıfırlama (MFA kalır);
  - MFA kaybı (kurtarma kodu veya ikinci passkey);
  - e-posta adresine erişim kaybı;
  - cihaz kaybı;
  - bütün yöntemlerin kaybı;
  - sosyal giriş hesabının kaybı;
  - kurumsal kimlik sağlayıcı kesintisi (organizasyonun tanımladığı yedek sahip girişi).
- **Kurtarma alternatif bir kapı değildir:** NIST AAL2 kurtarması ya iki ayrı yoldan gelen iki kurtarma kodu, ya bir kod ile kalan bir doğrulayıcı, ya da kimliğin yeniden kanıtlanmasını ister.
- **İlk MFA kaydı yarışı:** Parolayı ele geçiren saldırgan, yalnız parolalı hesapta veya davet kabulünde kendi TOTP'sini önce kaydedebilir. Bunu önlemek için ilk kayıt taze e-posta onayı ve bildirim ister; yeni kaydedilen faktör bekleme süresince hassas işlemlerde G2 sayılmaz.
- **İki ayrı güven sınırı:** *Destekle kimlik kurtarma*, bir kişinin **kendi hesabına** tekrar girmesini sağlar; hiçbir işletmede üyelik veya rol vermez, yalnız mevcut üyeliklerine (MFA tabanı ve bekleme süresiyle) geri döner. *Erişim sürekliliği kurtarması* ise **işletmenin** yönetimini sürdürür ve yeni sahip üyeliği oluşturabilir; bu yüzden sahiplik kanıtı ister. Biri diğerinin yerine kullanılamaz. Personel acil erişimi ikisini de başlatamaz.
- **Destekle kurtarma (yalnız bütün yöntemler kaybolunca; kimlik kanıtlama yöntemi tanımlanana kadar kapalıdır):** Bu sürede tek yol, işletme sahibinin kişiyi kaldırıp yeniden davet etmesi veya erişim sürekliliği kurtarmasıdır. Tanımlandığında şu adımlarla çalışır:
  - kimlik kanıtlama;
  - iki personelin onayı;
  - bekleme süresi;
  - bütün kanallara bildirim.

  Personel parola belirleyemez ve kullanıcı adına hareket edemez (ASVS 6.4.6; Scattered Spider dersi).
- **Kurtarma sonrası:**
  - bütün oturumlar ve yenileme belirteçleri düşer;
  - eski yöntemler gözden geçirilir;
  - bekleyen hassas işlem onayları iptal edilir;
  - yeni veya değişen yöntem için bekleme süresi uygulanır (ör. 24–72 saat dışa aktarım, sahiplik devri ve API anahtarı yok);
  - eski ve yeni kanallara bildirim gider.
- **Ortak kader riski:** Eşitlenen passkey ve sosyal giriş aynı bulut hesabına bağlı olabilir. Personel ve yüksek riskli roller için cihaza bağlı anahtar önerilir; müşteriye birden çok passkey ve yedek yöntem önerilir.

<a id="erisim-surekliligi"></a>
*Çift onay ve erişim sürekliliği.* Eşik koruması ([işlem güvenliği](#islem-guvenligi)) hiçbir durumda gevşetilmez.

| Durum | Davranış |
|---|---|
| Tek yönetici (hiç iki uygun onaylayıcısı olmamış işletme) | Çift onay gereken işlem bekleme süresi ve bütün kanallara bildirimle yürür; bekleme bildirimden iptal edilebilir. Kalıcı kuraldır, pilot istisnası değildir. **Bir kez çift onaya geçmiş işletme hiçbir yolla bu satıra dönmez** (eşik yapışkan) |
| İkinci yönetici henüz onaylayıcı olamıyor (yeni eklendi) | Uygun onaylayıcı sayısı 1 kalır; tek yönetici yolu geçerlidir. Yeni yönetici onaylayamaz, bu yüzden kendi eklediği ikinci hesapla onaylatamaz |
| Onaylayıcı isteği reddeder | İstek biter. Aynı istek bekleme süresinden sonra yeniden açılabilir. Ret üst yola taşınmaz ve atlatılmaz. Tekrarlanan reddetme bir denetim sinyalidir |
| Bir yönetici ayrıldı veya ulaşılamıyor | Onu kaldırmak da çift onay ister. Onaylayan yoksa erişim sürekliliği kurtarması devreye girer (aşağıda); personel ulaşılamayan yöneticiye ulaşma girişimlerini belgelemek zorundadır |
| Bütün yöneticiler erişimini kaybetti | Erişim sürekliliği kurtarması |
| Kurumsal SSO kesintisi | Organizasyonun önceden belirlediği en fazla iki "SSO dışı acil sahip" hesabı, oltalamaya dayanıklı yöntemle girer. Kullanımları bütün yöneticilere bildirilir ve denetim kaydına yazılır. Bu hesaplar yoksa erişim sürekliliği kurtarması |

**Erişim sürekliliği kurtarması** (yavaş ama güvenli yol):
1. Talep, işletmenin kalan bir üyesinden veya kimliği doğrulanan bir başvurandan gelir.
2. İşletmeye sahiplik kanıtlanır: bağlı sağlayıcı hesabında sahiplik, ticari belge veya önceden tanımlanmış kurtarma kişisi. Kanıt yöntemi ürün kararıdır. **Kanıt yöntemi tanımlanıp onaylanana kadar bu yol kapalıdır;** sahiplik kanıtlanmadan hiçbir yol (acil erişim ve komut satırı kurtarması dahil) yeni sahip üyeliği oluşturamaz.

   **Kapalıyken sonucu (kabul edilmiş risk):** Yol kapalıyken "onaylayan yok", "bütün yöneticiler erişimi kaybetti" ve "SSO dışı acil sahip yok" durumlarının **çözümü yoktur; işletme yönetimi kalıcı olarak kilitlenir** (veri silinmez, salt okunur erişimi olan üyeler sürer). Bu risk pilotta kabul edilir; sahiplik kanıtı yönteminin tanımlanması kullanıcıya açılış öncesi kapıdır.
3. İki personel onay verir.
4. Uzun bir bekleme süresi uygulanır (ör. 7 gün).
5. Bütün mevcut yönetici ve üyelere bildirim gider. Bekleme içinde herhangi bir yönetici bildirimden iptal edebilir.
6. Tamamlanınca yalnız yeni bir sahip üyeliği oluşur. Eski yöneticilerin erişimi kendiliğinden kalkmaz; yeni sahip çift onay kurallarıyla düzenler.
7. Kurtarmayla oluşan üyelik, kurtarmayı başlatan kişinin isteklerinde onaylayıcı sayılmaz; başlatan zaten yöneticiyse kurtarma yalnız eksik onaylayıcıyı tamamlamak için değil, ulaşılamayan yöneticinin yetkisini askıya almak için yapılır.
8. Bütün bildirimler işletmenin bütün üyelerine ve kurtarma kişisine gider; yalnız başlatanın kanallarına gitmez.

Bu yol, eşik düşürme korumasının arka kapısı olmaz: hızlı değildir, personel tek başına yürütemez, mevcut yöneticiler iptal edebilir.

<a id="ilk-mfa-kaydi"></a>
*İlk MFA kaydının riskleri.* Saldırganın hem parolayı hem e-posta hesabını ele geçirmesi, ilk kayıt korumalarını (taze e-posta onayı) aşar. Bu durumda teknik önlemler riski azaltır, tamamen kaldıramaz.

| Durum | Risk | Önlem |
|---|---|---|
| Yeni kayıt (üyelik yok) | Düşük: saldırganın eline geçen hesapta veri yok | MFA kaydı kayıt sırasında zorunlu; üyelik ancak sonra |
| Davet kabulü | Yüksek: kabul, işletme verisine erişim açar | Kabulde MFA kaydı zorunlu. Davet edene kabul eden kimlik, cihaz ve zaman bildirilir. Yönetici ve finans rollerinde yöneticinin önceden etkinleştirme onayı **varsayılan olarak açıktır**; diğer rollerde işletme politikasına bağlıdır |
| Mevcut üye, MFA'sı yok (geçiş dönemi veya tabandan önce açılmış hesap) | Yüksek | MFA kaydı ilk erişimde zorunlu; işletme yöneticilerine bildirim; yeni faktörle bekleme süresi bitene kadar hassas işlem yok |
| Hesap kurtarma (bütün yöntemler kayıp) | En yüksek | Kurtarma kuralları: iki bağımsız kanıt, bekleme süresi, bildirim, personel parola belirleyemez |

Kalan risk: E-posta ve parola, MFA kaydından önce birlikte ele geçirilirse hesap saldırgana geçer. Bu yüzden MFA kaydı mümkün olan en erken anda (kayıtta) istenir ve kayıt bütün kanallara bildirilir.

<a id="api-anahtarlari"></a>
*API anahtarları ve servis kimlikleri* (teknoloji seçilmedi):

| | Kişisel API anahtarı | İşletmenin servis kimliği |
|---|---|---|
| Sahibi | Kullanıcı; bir işletme kapsamına bağlı | İşletme; adlandırılmış bir servis öznesi |
| Yetkisi | Sahibinin o işletmedeki yetkisinin alt kümesi; her istekte yeniden denetlenir | Atanan rol; kişiye bağlı değil |
| Çalışan ayrılınca | Üyelik bitince anında iptal | Etkilenmez; servis sürekliliği korunur |
| Yönetimi | Kullanıcı (kendi anahtarları) | Yetkili yönetici; oluşturma ve rol verme işlem profiliyle (G3, gerekirse çift onay) |
| Yetki devri | Devredilemez | Rolü yalnız o izinlere ve devretme yetkisine sahip olan verir |
| Döndürme | Süreli; yeni anahtar üretip eskisini kapatma | Süreli; çakışan iki anahtarla kesintisiz döndürme |
| İptal | Kullanıcı, yönetici veya güvenlik olayı; anında | Yönetici veya güvenlik olayı; anında |
| Saklama | Özet; tanınabilir önek; son kullanım zamanı | Aynı |

Her iki türde istek denetim kaydına anahtar kimliğiyle yazılır; anahtarın kendisi yazılmaz.

*Oturum.*
- Sunucu tarafı, anında kapatılabilir (D-034 K6).
- Müşteri oturumunda NIST'in AAL2 için önerdiği süreler örnek alınır: toplam en fazla 24 saat, hareketsizlik 1 saat (işletme politikası daha sıkı yapabilir). Bu, oturumun AAL2 olduğu anlamına gelmez.
- Personel oturumunda NIST'in AAL3 için verdiği süreler örnek alınır: 12 saat ve 15 dakika.
- Yetki değişince oturum kimliği yenilenir.
- Kullanıcı ve organizasyon yöneticisi oturumları görür ve kapatır.
- Faktör değişince diğer oturumları kapatma seçeneği; kurtarmada otomatik kapanır.
- Destek erişimi ayrı bir oturum türüdür.

*Güvenlik merkezi ve operasyon (gelecekteki arayüz gereksinimleri).*
- **Kullanıcı güvenlik merkezi:** etkin oturumlar, kayıtlı cihaz ve yöntemler, güvenlik geçmişi, şüpheli giriş ve ele geçirilme bildirimi, bekleyen işlem onayları.
- **Organizasyon güvenlik yönetimi:** müşteri tarafı; personel paneliyle ayrıdır.
- **Müdahale mekanizmaları:** acil oturum iptali, yöntem iptali, erişim kısıtlama, işletme kapsamlı erişim kaldırma, güvenli yeniden etkinleştirme.
- **İstemciler politikayı atlatamaz:** API, işçi, mobil, Chrome uzantısı ve gelecekteki istemciler aynı politikayı kullanır.
- **Makine kimlikleri:** Anahtar veya iş kimliğiyle çalışır (D-034 karar sınırı 1); kullanıcı MFA akışı uygulanmaz, kendi gereksinimleri vardır (kısa ömür, kapsam, döndürme).

<a id="kimlik-senaryolari"></a>
*Senaryo listesi.* Kimlik altyapısı denemesinin ölçütü ve İz B kimlik kodunun negatif testleri olur. Tehdit modeliyle ([D-034](#adr-yetki-izolasyon)), işlem kataloğuyla ve [T21](wiki/01_Project/Open_Questions.md#teknik-belirsizlikler) ile bağlıdır.
1. **Alan adı:** Alan adı veya passkey alan bağı (RP ID) değişikliği; ilişkili kaynaklar.
2. **Geçiş:** Kimlik sağlayıcıdan başka sağlayıcıya geçiş (parola özeti, passkey, `iss + sub` taşıma).
3. **Hesap değişiklikleri:** Cihaz kaybı; e-posta değişikliği; kurumsal adresin başkasına verilmesi.
4. **Sahiplik ve yönetici:** Son işletme sahibi; ilk platform yöneticisinin güvenli oluşturulması.
5. **Sonradan gelen davet:** Google veya Microsoft ile hesap açmış kişinin sonradan davet alması; mevcut parola hesabıyla davet kabulü.
6. **Birden çok kimlik:** Aynı veya farklı e-postalı farklı giriş kimlikleri; bağlama, kaldırma, yinelenen hesap.
7. **Davet saldırıları:** İletilen, çalınan, yeniden kullanılan veya eşzamanlı kabul edilen davet; tarayıcının otomatik açması; mevcut üyeye tekrar davet; kabul anında yetki değişimi.
8. **Organizasyon kapsamı:** Organizasyon SSO veya SCIM'inin diğer organizasyondaki erişimi bozmaması; kimlik sağlayıcı ekleme ve otomatik eşleme saldırısı.
9. **Kurtarma ve onay:** Sosyal giriş veya kurtarma yoluyla MFA'nın atlatılmaması; onayın parametre değişiminde ve tekrar kullanımda geçersizliği; owner'ın kontrollerden muaf olmaması.
10. **Personel erişimi:** Acil erişimin müşteri verisini açmaması; hiçbir personel rolünün müşteri kullanıcısının e-postasını, giriş yöntemini, MFA'sını, üyeliğini veya organizasyonun SSO/SCIM ayarını değiştirememesi (yalnız askıya alma ve kilitleme); sözleşmesel dayanak yolunun ikinci onay ve bildirim olmadan çalışmaması; çift onay eşiğinin onaylayıcı kaldırılarak düşürülememesi.
11. **Oturum ve federasyon temelleri:** girişte ve kademeli yükseltmede yeni oturum kimliği; MFA öncesi yarım oturumun hiçbir erişimi olmaması; OAuth `state`, `nonce`, PKCE, tam yönlendirme adresi, `iss` karışma denetimi, açık yönlendirme yapmayan dönüş adresi; API, mobil ve uzantı belirteçleri her istekte sunucu tarafındaki oturum veya iptal durumuna karşı denetlenir (iptal bir sonraki istekte etkili, K11); kısa ömür tek başına yetmez; yenileme belirteci döndürülür.
12. **Kaba kuvvet ve hesap tespiti:** parola denemesi ve kimlik bilgisi doldurma sınırı, sızmış parola denetimi; TOTP deneme sınırı ve geçerlilik penceresinde tekrar kullanımın reddi; kayıt, giriş, davet ve sıfırlamada aynı yanıt.
13. **API anahtarı yaşam döngüsü:**
    - sahibi kullanıcı mı, işletmenin servis öznesi mi;
    - oluşturanın üyeliği bitince otomatik iptal;
    - kapsamı oluşturanın yetkisinden geniş olamaz ve her istekte yeniden denetlenir;
    - özetlenmiş saklanır; sır taramasının tanıyacağı bir önek taşır;
    - son kullanım zamanı tutulur; döndürülebilir.
14. **Bildirimler:** en az iki bildirim adresi; "bu ben değildim" bağlantıları tarayıcıların otomatik açmasına karşı yalnız açık eylemle (POST) çalışır; davet e-postasında serbest metin yoktur.
15. **Destek kurtarmasında kimlik kanıtlama:** Hesap açılışında kimlik kanıtlanmadığı için tabanı yoktur. Bu yüzden öncelikli yol, işletme sahibinin kişiyi kaldırıp yeniden davet etmesidir. Bilgiye dayalı sorular yasaktır. NIST 63A-4 okunduktan sonra kesinleşir.
16. **Ele geçirme:** E-posta, sosyal hesap, oturum, TOTP, passkey ve yönetici ele geçirmesi; destek kurtarmasının sosyal mühendislik dayanıklılığı.

17. **Erişim sürekliliği:** tek yönetici; ikinci yöneticinin bekleme süresi; onaylayıcının reddi; yöneticinin ayrılması; bütün yöneticilerin erişim kaybı; kurumsal SSO kesintisi ve SSO dışı acil sahip; erişim sürekliliği kurtarmasının iptal edilebilmesi.
18. **İlk MFA kaydı:** parola ve e-postanın birlikte ele geçirilmesi; yeni kayıt, davet kabulü, mevcut üye ve kurtarma ayrımı.
19. **Kapsam:** her kapsam türü için kapsamsız, doğrulanamayan veya istemcinin uydurduğu kapsamın reddi; organizasyon ve platform kapsamının işletme verisini açmaması; çok işletmeli işlemde her işletmenin ayrı denetimi.
20. **Kanal atlatma:** aynı işlemin arayüz, API, mobil, Chrome, iç araç ve arka plan işiyle denenmesi; her kanalda aynı ret.
21. **Onay yaşam döngüsü:** onaylayanın yetkisinin yürütmede yeniden denetimi; yetki iptalinin bekleyen onayları düşürmesi; belirsiz dış işlem; eşzamanlı tüketim.
22. **API anahtarı ve servis kimliği:** çalışan ayrılınca kişisel anahtarın iptali, servis kimliğinin sürmesi; kesintisiz döndürme.

*Araştırmalara etkisi.*

| Araştırma | Ölçüt |
|---|---|
| Kimlik altyapısı | İki kimlik alanı; organizasyon başına SSO ve SCIM (sonradan); passkey (UV, birden çok passkey), TOTP, kurtarma kodu; `acr`/`max_age` veya kendi kademeli yükseltme adımımız; `iss + sub` eşleme; e-posta gönderiminin [iletişim altyapısına](#adr-iletisim) bağlanabilmesi; yerelde çalışma; parola özeti içe ve dışa aktarımı; yukarıdaki senaryolar |
| Oturum | Yukarıdaki oturum maddeleri; işlem bazlı güncellik; destek oturumu |
| Yerel sır | Sosyal ve SSO istemci sırları; SAML imza anahtarı; TOTP tohumları (şifreli); kurtarma kodları ve davet belirteçleri (özetlenmiş); çıkma bağlantısı imza anahtarı; e-posta sağlayıcısı ve İYS kimlik bilgileri; personel ve müşteri anahtarlarının ayrılması ([sır notu](research/secrets-and-key-management.md)) |
| Veritabanı erişim aracı | Kimlik, iletişim, denetim, platform hesap modülleri; kapsam sınıfları ([karar sınırı 3](#adr-yetki-izolasyon)) ([veritabanı notu](research/database-access-and-migrations.md)) |

*Faz 0'da kalacak olanlar ve ertelenebilecekler (inceleme önerisi).*
- **Faz 0'da kalacaklar** (kimlik altyapısı seçimini ve veri modelini etkilediği için):
  - işlem kataloğunda güvenlik profili alanı, onay kaydı, kapsam türleri;
  - oturumda güvence düzeyi ve `auth_time`;
  - MFA tabanı ve eşik düşürme korumasının değişmez testleri.
- **Personel ve destek gerçekten oluştuğunda:** G4 ve acil hesaplar, destek izni akışı, iki personelli kimlik kanıtlama.
- **İlgili ürün aşamasında:** risk sinyali motoru, özel roller, SCIM, alan adıyla otomatik katılım.
- **Pilotta entegrasyon ekleme:** Yalnız TOTP'si olan sahibi engellememek için G2 + taze doğrulama yeterlidir; G3 politika seçeneği olarak kalır.

*Kimlik altyapısı yolu (öneri, seçim değil).*
- **Bulgu:** Yönetilen hizmetler yerelde internetsiz çalışmıyor (D-023). Okunan fiyat sayfalarında veri yeri belirtilmiyor; bazılarının AB bölgesi olabilir (doğrulanmadı). Türkiye'deki kullanıcı verisi için KVKK md. 9 değerlendirmesi gerekir (T20). Saf kütüphane veya kendi yazdığımız çözüm kurumsal SSO ve SCIM yükünü bize bırakıyor.
- **Deney kısa listesi** (13 Aralık 2026'da onaylandı, D-037; indirme ve kurulum ayrıca onayla; yerelde, sentetik kullanıcılarla, yukarıdaki senaryolarla):
  - kendi barındırılan iki kimlik sağlayıcı: Keycloak (Apache-2.0, realm ayrımı, `acr`) ve Logto (MPL-2.0, TypeScript, passkey, TOTP ve yedek kod, kurumsal SSO, organizasyon);
  - kütüphane yolu: Better Auth (MIT).
- **Yalnız belge üzerinde değerlendirilecekler** (deneye alınmaz): ZITADEL (AGPL hukuki değerlendirmesi gerektiği için) ve yönetilen hizmetlerden WorkOS (kurumsal SSO ve SCIM karşılaştırma ölçütü olarak).
- **Kısa listeye almadıklarım:** Lucia (kullanımdan kaldırıldı), Auth.js (Better Auth'a devredildi), Ory Kratos (kurumsal SSO ve SCIM ücretli lisansta).

<a id="adr-iletisim"></a>
**İletişim altyapısı (ADR; 13 Aralık 2026'da kullanıcı onayladı: [D-035](DECISION-REGISTER.md#onaylı-kararlar); teknoloji seçmez)**

*1. Bağlam.* Kullanım alanları, teori, SES yetenekleri, alternatifler ve mevzuat: [bilgi kütüphanesi notu](research/communication-and-email-delivery.md). Şimdi yalnız kimlik akışlarını taşıyacak ortak sözleşme gerekir; pazarlama ve otomasyon sistemi geliştirilmez. Araştırma derinliği: standart (sağlayıcı değiştirilebilir); mevzuat hukukçu doğrulaması bekler ([T20](wiki/01_Project/Open_Questions.md#teknik-belirsizlikler)).

*2. Ayrı yetenekler.* Üçü ayrı modüldür ve aralarında yalnız sözleşmeyle konuşur:
- **Gönderim motoru:** iletiyi alır, izni denetler, oluşturur, sağlayıcıya verir, olayları işler.
- **Pazarlama yönetimi:** liste, segment, kampanya, bülten.
- **İletişim otomasyonu:** tetik ve akışlar.

Pazarlama yönetimi ve otomasyon, gönderim motorunu çağıran istemcilerdir; izin kaydına yazmak için onu kullanır, kendi gölge izin listesini tutmaz.

*3. Önerilen yapı (gönderim motoru).*

| Parça | Öneri |
|---|---|
| İleti talebi sözleşmesi | `contracts/` altında: kategori, alıcı (kullanıcı kimliği veya adres), şablon anahtarı ve parametreleri, dil, işletme ve organizasyon bağlamı, **tekrar önleme anahtarı**, isteğe bağlı gönderim zamanı. Ürün modülleri yalnız bunu üretir; sağlayıcıyı bilmez |
| Kategoriler | (a) güvenlik ve kimlik; (b) hizmet ve işlem (fatura, abonelik, entegrasyon, rapor); (c) ürün bildirimi ve sürüm duyurusu; (d) pazarlama ve bülten. Her kategorinin izin kuralı, gönderici alt alan adı, sağlayıcı akışı (ör. SES yapılandırma kümesi ve kiracısı), önceliği ve bastırma kuralı ayrıdır. (a) ve (b) tanıtım içeremez (Yönetmelik md. 6/2); bu şablon denetiminde zorlanır |
| Kuyruk | Talep, iş verisiyle aynı veritabanı işleminde giden kutusuna yazılır ve iş kuyruğundan (D-028, D-033) işlenir. Ayrı ileti kuyruğu kurulmaz. Güvenlik kategorisi yüksek öncelikte ve kendi işçi kotasıyla çalışır; pazarlama kuyruğu güvenlik iletisini bekletemez |
| İzin ve tercih kaydı | Tek merkezi kayıt: kanal, kategori ve konu bazında onay ve ret, kaynağı, tarihi, kanıtı; alıcı tipi (bireysel veya tacir); İYS'ye kayıt durumu. Tercih merkezi ve RFC 8058 tek tıkla çıkma uç noktası bizimdir, sağlayıcının liste aracı değildir |
| Bastırma | Kalıcı geri dönüş, şikâyet ve ret bizim kaydımızda tutulur; sağlayıcının bastırma listesi ikinci hattır |
| Şablon | Metinler merkezi dil sisteminden (D-024); şablon sürümlüdür; gönderilen iletide şablon sürümü kaydedilir |
| Sağlayıcı adaptörü | Tek arayüz: gönder, durum, olay al. Sağlayıcı değişikliği veya ikinci sağlayıcı yalnız yeni adaptör ve yapılandırma demektir; modüller değişmez. Yerelde adaptör e-posta yakalayıcıdır |
| Olay alımı | Teslim, geri dönüş, şikâyet ve çıkma olayları imza doğrulamasıyla alınır, tekrarına karşı korunur; izin ve bastırma kaydını günceller |
| Güvenlik ve gizlilik | Güvenlik iletisindeki bağlantılar tek kullanımlık ve kısa sürelidir; içerikte sır ve gereksiz kişisel veri yok; günlük kayıtlarında ileti içeriği yok; sağlayıcıya giden veri en aza indirilir (KVKK md. 9, T20) |

*4. Sağlayıcı modeli önerisi.* Başlangıç tek sağlayıcı, kategori başına ayrılmış akış: ayrı alt alan adı ve DKIM, ayrı yapılandırma kümesi, gerekirse ayrı SES kiracısı; ilk aşamada paylaşımlı IP. SES öncelikli aday olarak kalır; seçim sunucuya geçişte deneme hesabıyla doğrulanır. Görevleri ayrılmış ikinci sağlayıcı pazarlama yeteneği geldiğinde değerlendirilir. Ana-yedek modeli yalnız ölçülen kesinti veya teslim sorunu tetiğiyle ve yalnız (a) ile (b) kategorileri için kurulur.

*5. Aşamalar.*
- **Kimlik koduyla (İz B, yerel):** sözleşme, kategori (a), giden kutusu, izin kaydının şeması, şablon, yakalayıcı adaptörü.
- **Sunucuya geçişte (İz C):** gerçek sağlayıcı, DNS (SPF, DKIM, DMARC), olay alımı, üretim izni başvurusu, KVKK aktarım güvencesi.
- **Pazarlama yeteneğiyle:** İYS entegrasyonu, tercih merkezi, kampanya aracı (hazır veya açık kaynak).

*6. Değişim tetikleri.*
- İstenmeyen posta oranı %0,1'e yaklaşırsa veya tek kategorinin itibarı diğerini etkilerse: ayrılmış IP havuzu.
- Sağlayıcı kesintisi güvenlik iletisini geciktirirse: yedek sağlayıcı.
- İşletmeler kendi müşterilerine bizim üzerimizden gönderim isterse: işletme başına kiracı ve ayrı itibar.
- SMS, anlık bildirim ve uygulama içi bildirim eklenirse: aynı talep sözleşmesine yeni kanal adaptörü.

*7. Netleştirmeler (13 Aralık 2026, kullanıcı onayıyla).*
- **Teslim anlamı:** Sağlayıcıya yapılan dış gönderim için kesin tek sefer garantisi verilmez. Sağlayıcı iletiyi kabul edip yanıt kaybolabilir; sonuç belirsiz kalabilir. Bu durumlar ayrı tanımlanır:
  - **Belirsiz sonuç:** Belirsiz durumdaki ileti aynı tekrar önleme anahtarıyla, sağlayıcı destekliyorsa sağlayıcının kendi tekrar önleme anahtarıyla yeniden denenir.
  - **Güvenlik iletisi:** Yeni bir belirteçle yeniden üretilir; eski belirteç geçersiz kılınır.
  - **Sağlayıcı değişimi:** Bekleyen iletiler kayıtlı durumlarıyla yeni adaptöre devredilir. Belirsiz olanlar "belirsiz" diye işaretlenir; sessizce ikinci kez gönderilmez.
- **Durumlar ayrı anlamdadır:** talep, gönderim kabulü, teslim, geri dönüş, şikâyet, bastırma, süre dolumu, iptal.
  - Durum geçişleri tek yönlü kurallarla yapılır. Gecikmiş, yinelenmiş veya sırasız gelen sağlayıcı olayı kaydı geri götürmez; ör. "teslim edildi"den sonra gelen gecikmiş "gönderildi" olayı durumu değiştirmez.
  - Olaylar sağlayıcı olay kimliğiyle tekilleştirilir (tahsilat gözlemlerindeki sıra kuralının karşılığı, T16).
- **Gönderim anında yeniden denetim:** iletişim izni, alıcının geçerliliği ve bastırma durumu, ilgili yetki, kampanya veya davet durumu (iptal edilmiş davetin e-postası gitmez).
- **Güvenlik iletilerinin süresi:** Süresi dolmuş veya iptal edilmiş güvenlik iletisi gönderilmez.
- **Hassas belirteçler** (parola sıfırlama, davet, doğrulama bağlantısı):
  - kuyruk yükünde, günlük kayıtlarında, hata kayıtlarında ve izleme sistemlerinde düz metin bulunmaz;
  - kuyrukta yalnız belirteci üretecek kimlik veya şifreli değer taşınır;
  - şablon oluşturma anında çözülür;
  - sağlayıcının arşivleme özelliği güvenlik kategorisinde kapalıdır.
- **İzleme kapalı:** Güvenlik ve kimlik iletilerinde açılma ve tıklama izleme varsayılan olarak kapalıdır; bağlantı yeniden yazılmaz.
- **Ayrımın sınırı:** SES kiracıları, yapılandırma kümeleri ve IP havuzları itibar ve olay akışını ayırır. Ama hesap, bölge, sağlayıcı kesintisi, hesap düzeyinde gönderim kotası ve hesabın askıya alınması bütün kategoriler için ortak risktir. Güvenlik iletisi için tetikli yedek sağlayıcı bu yüzden gelişim yolunda kalır.
- **İkinci sağlayıcı kural atlatmaz:** Ret, şikâyet veya bastırma kurallarını aşmak için kullanılmaz. Bastırma ve izin kaydı sağlayıcıdan bağımsız olarak bizdedir; her adaptör onu uygular.
- **Gelen e-posta ayrı yetenektir:** Gelen e-posta, destek konuşması ve talep yönetimi giden iletişim motorundan ayrıdır; ilgili aşamada araştırılır.
- **Seçim anında yeniden doğrulama:** SES'in güncel paketleri ve toplam işletim maliyeti (olay altyapısı, ayrılmış IP, izleme, kiracı ücreti dahil) nihai seçim sırasında yeniden doğrulanır.

<a id="yuzeyler-ve-operasyon"></a>
**Yüzeyler ve iç operasyon platformu (ADR; 13 Aralık 2026'da kullanıcı onayladı: [D-036](DECISION-REGISTER.md#onaylı-kararlar))**

*Bağlam.* Platform yalnız müşteri uygulamasından oluşmaz; platform sahibi şirketin kendi operasyonu, müşteri ilişkileri, altyapısı ve ürün geliştirmesi için ayrı bir iç yönetim ve operasyon platformu gerekir (kullanıcı girdisi). Mevcut kaynak gereksinimleri:
- [SRC-248](sources/12-enterprise-guvenlik-ve-davranis.md): platform içi roller; platform yöneticilerinin müşteri verisine otomatik erişimi yoktur; görevler ayrılır, gerektiğinde çift onay;
- [SRC-250](sources/12-enterprise-guvenlik-ve-davranis.md): denetim, veri, zekâ, araştırma, yönetim ve deneyim düzlemleri;
- [D-034 K7](#adr-yetki-izolasyon): süreli ve kayıtlı operatör erişimi.

Bu bölüm sınırları belirler; modül kodu yazılmaz, servis kurulmaz.

*Yüzeyler.*

| Yüzey | Kapsam | Kimlik alanı |
|---|---|---|
| 1. Herkese açık web sitesi | Tanıtım sitesi, yardım merkezi, durum sayfası, e-posta tercih merkezi ve çıkma sayfası ([PUBLIC-SITE-READINESS](platform/PUBLIC-SITE-READINESS.md)) | Girişsiz; tercih sayfası imzalı bağlantıyla |
| 2. Müşteri uygulaması | Panel ve çalışma alanları; ajans ve muhasebeci erişimi burada üyelikle (D-006), ayrı portal değil | Müşteri kimlik alanı |
| 2a. Müşteri API'si ve istemcileri | Herkese açık API, giden web kancaları, ileride mobil ve Chrome uzantısı ([API sınırları](#api-ve-hesaplama-sinirlari)) | Müşteri kimlik alanı; servis anahtarları işletmeye bağlı |
| 3. İç yönetim ve operasyon platformu | Aşağıdaki yetenekler | **Ayrı personel kimlik alanı** |
| 4. İç araştırma çalışma alanı (D-036) | Bilimsel araştırma, model geliştirme ve doğrulama (SRC-250 araştırma düzlemi; D-010, D-012). Operasyon yönetiminden ayrı roller: araştırmacı, model inceleyici, yayın onaylayıcı | Personel kimlik alanı, ayrı rol kümesi |

Gerekçe: Araştırma ortamındaki modeller üretimdeki finansal sonuçları doğrudan değiştirmemeli (SRC-250). Destek personelinin model yayınlama, araştırmacının müşteri hesabı yönetme yetkisi olmamalı (görev ayrılığı, SRC-248).

*Veri alanları* (ayrı amaç, yetki ve yaşam döngüsü):

| Alan | İçerik | Kural |
|---|---|---|
| A. Müşteri işletme verisi | Entegrasyon, finans, analiz, araştırma kayıtları | D-006 ve D-034; yalnız o işletmeye hizmet amacıyla. Personel yalnız süreli destek erişimiyle görür |
| B. Platform hesap verisi | Kullanıcı, organizasyon, üyelik, abonelik ve paket, izin kayıtları, oturumlar | Kontrol sınıfı (D-034 karar sınırı 3); çalışan roller tanımlayıcı fonksiyonla erişir; operasyon platformu rol bazlı yönetir |
| C. Platform sahibi şirketin kendi ticari verisi | Müşteri ilişkileri, satış, pazarlama listeleri, destek talepleri, kendi gelirimiz | Ayrı depo veya hazır araç. B'den yalnız izin verilen alanlar akar (ör. paket, kayıt tarihi). A'dan hiçbir şey akmaz |
| D. Ürün kullanım analitiği | Takma adlı olaylar: hangi özellik ne zaman kullanıldı | Ayrı depo; işletmenin ticari değerleri (tutar, ürün, müşteri) olayda yer almaz; hukuki dayanak ve gerekirse rıza T20 ile birlikte belirlenir |
| E. Teknik telemetri, güvenlik ve denetim kaydı | Hata, iz, performans, erişim ve denetim kaydı | Denetim kaydı ürün analitiğinden ayrıdır ([BACKEND-AND-OPERATIONS](platform/foundation/BACKEND-AND-OPERATIONS.md)); veri azaltma, saklama, erişim ve bütünlük: [denetim kaydı ilkeleri](#denetim-kaydi); telemetride kişisel veri yalnız izinli alanlarla |

*Güvenlik sınırları.*
- **Personel kimlik alanı:** Personel ayrı kimlik alanında ve ayrı oturumla çalışır; ayrı kaynak (origin) veya alt alan adı kullanılır. Müşteri oturumu operasyon platformunda geçmez, personel oturumu müşteri uygulamasında geçmez.
- **Müşteri verisine erişim:** Personelin müşteri verisine kalıcı erişimi yoktur; erişim yalnız destek erişim izniyle olur (D-034 K7):
  - gerekçeli, süreli ve kapsamlı;
  - varsayılan olarak salt okunur ve maskeli;
  - hassas veriyi açmak ikinci onay ister;
  - müşterinin işletme denetim kaydında görünür;
  - müşterinin önceden izni veya sözleşmesel dayanağı ürün kararıdır.
- **Satır güvenliği:** Destek erişimi de satır güvenliğinden geçer. Doğrulanmış kapsam fonksiyonu destek iznini denetler; personel rolü `BYPASSRLS` taşımaz.
- **Operasyon platformunun yetki modeli:** Kendi işlem kataloğu ve rolleri olur (SRC-248 platform rolleri). Kritik işlemlerde çift onay vardır: rol değiştirme, toplu e-posta, işletme silme, özellik bayrağını herkese açma.
- **Bozulma davranışı:** Yönetim platformu bozulursa müşteri veri işleme durmaz, ama erişim kontrolleri gevşemez (SRC-250).

<a id="denetim-kaydi"></a>
*Denetim kaydı ilkeleri.* "Kişisel veri yok" ifadesi yerine şu kurallar geçerlidir:
- **Veri azaltma:** Kayıt yalnız gerekenleri içerir: özne kimliği (takma adlı kullanıcı veya personel kimliği), kapsam, işlem, sonuç, zaman, oturum kimliği özeti, gerekiyorsa IP adresi. Bunlar kişisel veridir; hukuki dayanağı (meşru menfaat veya hukuki yükümlülük) T20 kapsamında hukukçuyla netleşir. İçerik, parola, belirteç, sır, finansal değer ve serbest metin yazılmaz. Gerekçe gereken yerde (ör. destek izni) gerekçe kodu ve talep numarası yazılır; serbest açıklama ayrı ve erişimi kısıtlı bir kayıtta tutulur.
- **Saklama süresi:** Kayıt türü başına tanımlanır. Süre dolunca silinir veya anonimleştirilir. Silme talebinde denetim kaydı hukuki yükümlülük süresince tutulabilir; bu, aydınlatmada belirtilir.
- **Erişim:** Denetim kaydını okuma ayrı bir izindir (platform yöneticisinden ayrı; SRC-248 "Internal Auditor"). Müşteri, yetkili rolüyle, kendi işletmesinin kaydını görür (işletme kapsamı). Denetim kaydını okumak da denetim kaydına yazılır.
- **Bütünlük:** Kayıt yalnız eklenir; personel silemez ve değiştiremez. İleride zincirlenmiş özet veya değiştirilemez depolama (gelişim yolu).
- **Yeni açık oluşturmaz:** Denetim kaydı ürün analitiğiyle aynı depoda tutulmaz, analitik araçlarına aktarılmaz. Kayıtta geri çevrilebilir sır bulunmaz.

*Yetenekler ve aşamalar* (her modülün araştırması kendi aşamasında; hazır, açık kaynak ve kendi geliştirme birlikte değerlendirilir):

| Yetenek | Erken belirlenecek ortak sözleşme | Uygulama aşaması | Not |
|---|---|---|---|
| Organizasyon, işletme ve kullanıcı yönetimi (personel yalnız görüntüleme, askıya alma ve kilitleme yapar; müşterinin kimlik ve güvenlik ayarlarını değiştiremez, [platform kapsamı](#kapsam-turleri)) | Personel rolleri, destek erişim izni, denetim kaydı | Kimlik koduyla asgari işlemler (betik veya basit iç sayfa); arayüz İz C | D-006, D-034 |
| Abonelik, ödeme ve kendi gelirimiz | Paket ve özellik erişimi (D-011) | İz C | Faturalama sağlayıcısı ayrı karar |
| Panel içi duyuru, bildirim ve fırsatlar | İçerik varlığı (çok dilli, D-024), hedefleme kuralı (paket, rol, segment), uygun olma değerlendirmesi | İz B sonrası | E-posta değil; İYS kapsamı dışında, KVKK geçerli |
| Hedefli içerik yayınlama | Uygun olma değerlendirmesi: D-011 paketi, D-031 kullanılabilirlik ve bayrak tek noktada değerlendirilir | İz B ile | — |
| Merkezi iletişim ve e-posta | [İletişim ADR'si](#adr-iletisim) (D-035) | Kimlik koduyla (asgari) | — |
| Bülten, pazarlama izni, segment, kampanya | İzin kaydı (iletişim ADR'si) | Pazarlama yeteneğiyle | Hazır veya açık kaynak araç |
| Ürün kullanım analitiği, yolculuk, huni, benimseme, kayıp | Olay sözleşmesi: adlandırma, takma adlı kimlik (kişisel veridir), doğrudan tanımlayıcı yok, işletme verisi yok, izin listesi | İlk kullanıcıdan önce olay sözleşmesi; araç sonra | Araç listesi [§37.1](platform/tooling/MARKETING-AND-CUSTOMER-TOOLS.md) |
| Gözlem, sistem sağlığı, entegrasyon durumu | İşletme etiketi, kişisel verisiz günlük kaydı (OpenTelemetry) | Sunucuya geçişte | [Bileşen tablosu](#sistem-bilesenleri) |
| Destek talebi, canlı destek, e-posta | Destek aracı işletme verisi tutmaz; teşhis yalnız destek erişim izniyle | Açılışta | Hazır araç |
| Sınırlı müşteri teşhis erişimi | Destek erişim izni (yukarıda) | Kimlik ve yetki koduyla sözleşme; arayüz İz C | D-034 K7 |
| Geri bildirim ve özellik talepleri | — | Açılış sonrası | Hazır araç |
| Özellik bayrakları, kademeli yayın, deney | Bayrak, D-031'in "bizim onayımız / aşamalı açılış" girdisidir; paket (D-011) ve yetki ayrı kalır | Bayrak değerlendirme noktası İz B ile; deney sonra | Araç listesi [§37.5](platform/tooling/MARKETING-AND-CUSTOMER-TOOLS.md) |
| Güvenlik, yönetici rolleri, denetim kaydı | Denetim kaydı sözleşmesi, personel rolleri | Kimlik koduyla | — |

*Erken belirlenmesi gerekenler* (ürün kodundan önce, ilgili kod yazılmadan):
1. Personel ve müşteri kimlik alanlarının ayrımı. Bu, kimlik altyapısı seçimini etkiler (Faz 0).
2. Personel öznesi ve destek erişim izni. Bu, D-006'daki "operatör" öznesinin ayrıntısıdır.
3. Denetim kaydı sözleşmesi.
4. Veri alanlarının (A–E) modül ve veritabanı sahipliği; nesne sınıfları [kapsam türleri](#kapsam-turleri) maddesinde tanımlıdır.
5. İletişim talep sözleşmesi ve izin kaydının şeması.
6. Tek uygun olma değerlendirme noktası: paket, kullanılabilirlik ve bayrak.
7. Ürün analitiği olay sözleşmesi (ilk kullanıcı olayından önce).

*Netleştirmeler (13 Aralık 2026, kullanıcı onayıyla).*

**İlk yönetici, çift onay ve acil erişim:**
- **İlk platform yöneticisi:** Uygulama arayüzünden değil, tek seferlik bir kurulum işlemiyle oluşturulur. Bu işlem kurulum anahtarıyla ve yalnız yönetici yokken çalışır, sonra kendini kapatır. Yönetici cihaza bağlı passkey ile kaydolur ve işlem denetim kaydına yazılır.
- **Tek yöneticili başlangıç:** Çift onay gereken işlemler, en az iki uygun onaylayıcı olana kadar bekleme süresi ve bildirimle yapılır ([işlem güvenliği](#islem-guvenligi)). Yeni eklenen yönetici bekleme süresini (ör. 7 gün) doldurunca uygun onaylayıcı olur ve çift onay zorunlu hale gelir; eşik yapışkandır.
- **Acil durum erişimi:**
  - sürekli geniş yetki veya D-034'ü atlayan bir arka kapı değildir;
  - ayrı, normalde kullanılmayan, cihaza bağlı anahtarla korunan hesaplardır (Entra iki acil hesap öneriyor; Snowflake ayrı bir acil kullanıcı ve en az iki ACCOUNTADMIN öneriyor; arama özeti). Personelin cihaza bağlı anahtarı, kendi beyan ettiği yedekleme bayrağıyla değil, doğrulama belgesi (attestation) ve izinli cihaz modeli listesiyle (AAGUID) kanıtlanır;
  - kullanımı anında bütün yöneticilere bildirilir ve sonradan zorunlu olarak incelenir;
  - süreli bir yetki verir; yalnız platform kapsamında çalışır (personel ve platform yöneticisi kurtarma, özellik durdurma). Müşteri üyeliği oluşturamaz veya değiştiremez, müşteri hesabı kurtaramaz, destek erişim izni veremez; müşteri yöneticisi kurtarması yalnız erişim sürekliliği kurtarmasıyla yapılır.
- **Gelecekteki operasyon gereksinimleri:**
  - acil erişimin iptali;
  - özellik durdurma (kill switch);
  - bakım modu;
  - salt okunur çalışma;
  - yönetim paneli kullanılamadığında güvenli kurtarma (belgelenmiş, iki kişili, denetim kayıtlı komut satırı yolu).

**Destek erişim izninin yaşam döngüsü:**
- **Oluşturma:** Personel gerekçe ve talep numarasıyla ister.
- **Kapsam:** işletme, veri alanı ve işlem; varsayılan olarak salt okunur ve maskeli.
- **Süre:** Kısa ve uzatılamaz; yeni istek gerekir.
- **Onay:** Müşteri onayı ve ikinci personelin onayı. Müşteri tarafında onaylayan kişi o işletmede destek izni verme yetkisine sahip olmalı; salt okunur izin için taze G2, yazma kapsamlı izin için G3 doğrulamasından geçmelidir; kurtarma sonrası, yeni faktör veya yeni üye bekleme süresindeyken onaylayamaz; izin kapsamı onaylayanın kendi yetkisini aşamaz (yetki devri kuralı). **Sözleşmesel dayanak yolu:** Mimari olarak desteklenir (ikinci personel ve güvenlik rolünün onayı, müşteriye her durumda bildirim). Ama hukuki değerlendirme (T20) ve ürün onayı tamamlanana kadar **varsayılan olarak kapalıdır**; açılması ayrı kullanıcı kararıdır. Destek oturumunda yapılan her yazma, kullanıcı adına değil personel öznesi adına kaydedilir. Personel denetim kaydını silemez ve değiştiremez.
- **İptal:** Müşteri, personel veya süre dolumuyla; anında etkili.
- **Denetim:** Her erişim müşterinin işletme denetim kaydında ve personel denetim kaydında görünür.

**Destek talepleri:** Müşterinin destek mesajı veya dosyasıyla gönderdiği hassas bilgiler (parola, belirteç, kart bilgisi, kişisel veri, tarayıcı oturum kaydı) şu kurallarla korunur:
- otomatik maskeleme ve uyarı;
- dosyalarda tür ve zararlı içerik denetimi;
- saklama süresi ve silme.

Okta 2023 olayında desteğe yüklenen tarayıcı kayıtlarındaki oturum belirteçlerinin kullanıldığı, Cloudflare yazısında aktarılıyor. Bunlar destek aracının seçildiği aşamaya kaydedilir.

**Bayraklar, duyurular ve deneyler yalnız kısıtlar:** Hiçbir zaman yetkilendirme, paket, kota, güvenlik veya kullanılabilirlik kontrolünü geçersiz kılmaz. Değerlendirme sırası: önce yetki ve kullanılabilirlik (D-031), sonra bayrak.

**Ürün analitiği ve veri yönetimi:**
- **Takma ad ve anonim veri ayrıdır:** Takma adlı veri (anahtarla kişiye geri bağlanabilen) kişisel veridir. Anonim veri geri bağlanamaz, toplulaştırılmıştır.
- **Ayrı politikalar:** Ürün analitiği (D), teknik telemetri ve denetim kaydı (E) için erişim, saklama süresi, silme ve veri azaltma politikaları ayrı tanımlanır.
- **Olay sözleşmesi izin listesiyle çalışır:** İzinli alanlar tek tek tanımlanır. Varsayılan olarak yasaklananlar:
  - ham form içeriği;
  - sırlar ve belirteçler;
  - müşterinin finansal değerleri;
  - tüketici bilgileri;
  - serbest metin.
- **Ayrı gizlilik değerlendirmesi:** Isı haritası ve oturum kaydı ancak ayrı bir gizlilik değerlendirmesinden sonra açılır.
- **Akışlar ve silme etkisi:** Veri alanları (A–E) arasındaki izinli akışlar tek tek tanımlanır. Silme ve anonimleştirmenin türetilmiş depolara etkisi (analitik deposu, yedek, önbellek, araç kopyaları) her akış için yazılır (T17, T18).

*Ertelenebilecekler:* pazarlama, segment ve kampanya araçları; otomasyon; canlı destek; müşteri ilişkileri aracı; gelir yönetimi; ürün analitiği ve deney aracı seçimi; gözlem yığını; operasyon platformunun tam arayüzü. Bunlar ilgili aşamada araştırılır.

<a id="erisim-sinirlari"></a>
**Erişim sınırları, gözlemlenebilirlik zamanlaması ve iç mühendislik ortamı (15 Aralık 2026; D-023 ve D-036 korunur)**

*Onay durumu (kullanıcı, 15 Aralık 2026):*

| Bölüm | Durum |
|---|---|
| İç sistemler için müşteri alan adından ayrı ana alan adı yönü; varsayılan olarak genel internete kapalı; ayrı kimlik alanı, oturum, issuer ve audience; `noindex` ve gizli adres güvenlik sayılmaz | **Onaylandı** ([D-036 eki](DECISION-REGISTER.md#onaylı-kararlar)) |
| Gözlemlenebilirlik sözleşmeleri ürün kodunun ilk satırından; merkezi araç ve alarm sonraki aşamada; durum sayfası ana altyapıdan bağımsız | **Onaylandı** (aynı) |
| Gerçek alan adı, DNS, erişim sağlayıcısı, VPN veya ZTNA, ağ topolojisi, gözlem aracı | **Seçilmedi**; ilgili sunucu aşaması |
| Aşağıdaki tabloların ayrıntılı ilkeleri (ayrıcalıklı erişim, CI/CD, yedekleme, portal tetikleri) | Öneri; ilgili aşamada kesinleşir |

Bu bölüm yalnız mevcut kayıtlardaki eksikleri doldurur. Zaten tanımlı olanlar tekrar yazılmaz:
- yüzeyler ve personel kimlik alanı: [yukarıda](#yuzeyler-ve-operasyon);
- alan adı yapısı, çerez kapsamı ve `noindex`: [alan adı ilkeleri](#alan-adi-ve-url);
- denetim kaydı: [ilkeler](#denetim-kaydi).

Alan adı, ağ altyapısı, Zero Trust sağlayıcısı ve gözlem aracı seçilmez; kurulum yapılmaz.

*Kaynaklar ve kanıt sınıfı:*
- **Google:**
  - BeyondCorp Access Proxy (2016; Google'ın kendi iç uygulaması, tarihsel);
  - üretim servisleri koruması (2026) ve altyapı güvenlik tasarımı (2024): Google'ın kendi iç uygulamasının yayımlanmış özeti; iç sistemlerin tamamını anlatmaz;
  - SRE kitabı (2017): izleme ve sürüm mühendisliği.
- **Meta:**
  - SSH erişimi (2016) ve otonom test (2021): kendi iç uygulaması, tarihsel;
  - Instagram (2025): kendi iç uygulaması.
- **Vercel:** 20 Ekim 2025 kesinti yazısı (şirketin kendi olay raporu; nihai kök neden analizi değil); ortamlar ve dağıtım koruması (müşteriye sunulan ürünün belgesi).
- **NIST SP 800-207** (Ağustos 2020; NIST'in PDF'i okundu, tanıtım sayfası hâlâ 503 veriyor):
  - §2.1: ağ konumu tek başına güven vermez; erişim kaynak ve oturum başına, en az yetkiyle ve değişen duruma göre verilir;
  - §3.4.1: kaynaklara denetim noktasından geçmeden ulaşılamaz; kontrol düzlemi ile veri düzlemi mantıken ayrıdır;
  - §5.2: karar noktası çökerse işletme durabilir; çoğaltma riski azaltır, kaldırmaz.

Bu kurumların kendi kullandıkları sistemler ile müşteriye sattıkları ürünler ayrı tutuldu. Kamuya açıklanmamış iç alan adı, ağ yapısı veya araç seçimi varsayılmadı.

*1. Yüzey başına varsayılan erişim yönü:*

| Yüzey | Varsayılan | Not |
|---|---|---|
| Tanıtım sitesi, yardım, durum sayfası, tercih merkezi | Herkese açık | Durum sayfası aşağıdaki ilkelerle |
| Müşteri uygulaması, müşteri API'si, müşteri kimlik doğrulaması | Herkese açık uç; kimlikle korunur | Mevcut kurallar |
| İç operasyon platformu, teknik izleme, personel kimlik yönetimi, araştırma çalışma alanı | **Genel internete kapalı:** özel ağ, özel DNS ve kimlik temelli erişim | Erişim geçidi internetten ulaşılabilir olabilir; arkasındaki uygulama olamaz. İkisi karıştırılmaz. Seçenekler (ZTNA, VPN, cihaz doğrulaması) ilgili altyapı aşamasında karşılaştırılır |
| Önizleme ve test ortamları | Kimlikle korunur; dizine girmez | Vercel'in belgelediği bir tuzak: dala bağlanmış özel alan adlarında `noindex` kendiliğinden eklenmez |

**Güvenlik mekanizması sayılmayanlar:**
- alan adının bilinmemesi;
- `robots.txt`;
- `noindex`.

Herkese açık sertifikalar sertifika şeffaflık kayıtlarında yayımlanır; bu yüzden iç ad gizli kalmaz.

*2. Kimlik alanı ve alan adı sınırı (iki seçenek):*

| | Ana alan adı altında iç alt alan adı (ör. `ops.ornek.com`) | Personel için ayrı kayıtlı alan adı |
|---|---|---|
| Çerez | Herhangi bir kardeş alt alan adı ele geçirilirse ana alan adına çerez yazılabilir (çerez yerleştirme) | Müşteri tarafındaki bir zaafın personel çerezine etkisi yok |
| WebAuthn RP ID | Personel RP ID'si `ops.ornek.com` olmalıdır, ana alan adı olmamalıdır. Aksi halde başka bir alt alan adı personel passkey'ini isteyebilir | Ayrışma doğal |
| Issuer ve audience | Her iki seçenekte de ayrı kimlik alanı (ayrı realm, ayrı issuer) ve ayrı audience. Deneyde realm'ler ayrı issuer üretti; müşteri belirteci personel realm'inde etkisizdi | Aynı |
| DNS | İç kayıtlar ana bölgede görünür olabilir; bölünmüş DNS (split-horizon) gerekir | Tamamen özel DNS bölgesi kolaylaşır |
| Maliyet ve işletim | Tek alan adı | İkinci alan adı ve sertifika yönetimi |

**Yön (kullanıcı, 15 Aralık 2026):** İç sistemler için ayrı ana alan adı. Gerçek ad seçilmedi (D-014).

Müşteri ve personel için ayrı olanlar:

| Sınır | Müşteri | Personel |
|---|---|---|
| Kimlik alanı, issuer, audience | Müşteri realm'i | Ayrı realm. Belirteci müşteri API'sinde geçmez, tersi de geçmez |
| Oturum ve kira | [Oturum ve iptal](#oturum-ve-iptal) | Daha kısa; hassas her işlemde canlı denetim |
| Çerez | Yalnız kendi sunucu adına (`__Host-` öneki, `Domain` yok) | Ayrı ana alan adı; müşteri tarafından çerez yazılamaz |
| Origin | Çapraz kaynak izni yalnız kendi uygulaması | Müşteri yüzeyine çapraz izin yok |
| WebAuthn RP ID | Müşteri alan adı | Personel alan adı. Birinde kayıtlı passkey ötekinde çalışmaz (sınandı) |
| DNS ve sertifika | Herkese açık | Özel bölge. Herkese açık sertifika alınırsa ad şeffaflık kaydında görünür; gizlilik buna dayanmaz |
| Cihaz | Kısıt yok | Kayıtlı ve durumu denetlenen cihaz; eşik sunucu aşamasında |

*3. Durum sayfası:*
- **Bağımsız arıza alanı:** Ana ürünün barındırma sağlayıcısından, DNS yolundan, kimlik sisteminden ve veritabanından bağımsız çalışır.
- **Dış ölçüm:** Sağlık durumu dışarıdan, harici kontrolle ölçülür.
- **Yalnız özet:** Bileşen adı, durum ve kısa açıklama. Yayımlanmayanlar:
  - özel sistem bilgisi;
  - müşteri verisi;
  - günlük kaydı;
  - IP adresi;
  - altyapı ayrıntısı.

*4. Gözlemlenebilirlik zamanlaması.*

Mevcut kayıtlardaki durum:
- Var: denetim kaydı ilkeleri, veri alanı E'nin ayrımı, işletme etiketli ve kişisel verisiz günlük kaydı yönü.
- Eksik ortak sözleşmeler: korelasyon kimliğinin taşınması, sağlık kontrolü anlamı, günlük alanı izin listesi, metrik adlandırması.

| Aşama | Yapılacak |
|---|---|
| Faz 0 | Ortak sözleşmeler `contracts/` altında tanımlanır (sayfa ve tablo olarak değil, kodla birlikte): (a) korelasyon kimliği istekten işe, işçiye ve sağlayıcı çağrısına aynı değerle taşınır; (b) günlük kaydı yapılandırılmıştır, alanları izin listesiyle sınırlıdır; sırlar, belirteçler, kişisel veri ve ileti içeriği yazılmaz (hassas veri koruma); (c) sağlık kontrolü ikidir: canlılık (süreç ayakta) ve hazırlık (veritabanı ve kuyruk erişilebilir); (d) metrikler dört temel sinyale göre adlandırılır: gecikme, trafik, hata, doygunluk (Google SRE) |
| Faz 1 | Her bileşen ilk yazıldığı andan itibaren bu sözleşmelerle gözlemlenebilir olur. Yeni bileşen sözleşmeye uymadan birleştirilmez |
| Yerel pilot | Asgari takip: süreç ayakta mı, kuyruk derinliği, başarısız iş sayısı, her entegrasyonun son başarılı çalışması, disk ve yedek durumu. Ekranda veya günlükte; alarm aracı yok |
| Sunucuya geçiş | Merkezi gözlem aracı, alarm altyapısı, dış erişilebilirlik takibi ve gelişmiş operasyon paneli araştırılıp seçilir (D-023) |
| İlk gerçek müşteriden önce | Tam izleme ve operasyon paneli ilk müşterinin gerektirdiği kapsamla doğrulanır: alarm testi, nöbet ve olay akışı, belirti odaklı alarm (her alarm eyleme dönüşebilir olmalı; Google SRE), olay sonrası inceleme şablonu |

*5. İç mühendislik ve operasyon ortamının sınırları:*

| Sınır | İlke ve dayanak | Aşama |
|---|---|---|
| Kontrol düzlemi ve veri düzlemi | Müşteri trafiğini taşıyan yol, dağıtım, yönetim ve gözlem araçlarından bağımsız çalışır. Vercel 2025: özellik bayrağı sağlayıcısının arızası müşteri trafiğini etkilemedi, ama panel, API, derleme ve günlükleri durdurdu; müşteriler dağıtım ve geri alma yapamadı. Bizde bayrak değerlendirmesi (D-031) yerel önbellekle ve son bilinen değerle çalışır. Operasyon platformu çökerse müşteri işlemleri sürer (D-036 "bozulma davranışı") | Faz 1 sözleşmesi; sunucuya geçişte sınanır |
| Ortam izolasyonu | Geliştirme, önizleme, test ve üretim ayrıdır. Önizleme ve test üretim sırlarını ve verisini kullanmaz. Vercel'in belgesi, üretime hazırlık dağıtımının üretim verisine erişebileceğini açıkça uyarır. Meta 2021: izole edilmemiş test verisi izleme sistemine karışıp yanlış alarm üretmiş. Test ve deney verisi gözlem verisinden ayrı etiketlenir | Faz 1 |
| Güvenli CI/CD ve tedarik zinciri | Yalnız incelenmiş koddan derlenen yazılım dağıtılır (Google iç uygulaması: Binary Authorization for Borg). Bağımlılık sürümleri ve bütünlük özetleri kilitlidir (deneylerde uygulandı). Tekrarlanabilir derleme ve imzalı yapıt (SLSA düzeyleri) sunucuya geçişte | Faz 1: inceleme ve kilit. Sunucuya geçiş: imza |
| Ayrıcalıklı erişim | Üretime doğrudan kabuk erişimi yok; otomasyon, denetlenen vekil ve süreli erişim kullanılır (Google: iş gerekçesi, çoklu taraf onayı, genellikle bir günden kısa süre, komut izin listesi). Kısa ömürlü sertifika (Meta 2016: imzalı SSH sertifikası, bastion, 2FA). Personel kimliği oltalamaya dayanıklı yöntemle (G3/G4) | Sunucuya geçiş |
| Merkezi personel erişimi çökerse | Meta 2016, merkezi kimlik sisteminin tek arıza noktası olmasını ve kilitlenme riskini vurgular. Google'da tek istisna kilitlenme kurtarmasıdır: ayrı süreçle üretilen, çevrim dışı donanımda saklanan, kullanımı tamamen kayda alınan anahtarlar. Bizde: en fazla iki mühürlü acil erişim kimliği, çevrim dışı saklama, kullanımda zorunlu kayıt ve bildirim, düzenli tatbikat ([acil erişim](#yuzeyler-ve-operasyon)) | Sunucuya geçiş; ilk müşteriden önce tatbikat |
| İç geliştirici platformu ve portal | Ekip küçükken ayrı portal kurulmaz. Tetik: servis sayısı veya ekip, sahipliği izlemeyi elle yönetilemez kılarsa | Ölçeklenme |
| Yedekleme ve kurtarma | Yedek ayrı hesapta ve ayrı yetkiyle; anahtar yedeği veritabanı yedeğinden ayrı. Her geri yüklemeden sonra [sayaç onayı](research/secrets-and-key-management.md#sir-deney-sonuclari-3) çalıştırılır. Düzenli gerçek tatbikat (T7) | Gerçek veri sunucuya girmeden önce |
| İç bilimsel araştırma ortamı | Üretimden ayrı ortam; üretime yazamaz; veriye yalnız amaçlı ve denetlenen kopyayla erişir (D-036) | Araştırma çalışma alanı kurulunca |
| Olay yönetimi | Belirti odaklı alarm, nöbet, olay kaydı, olay sonrası inceleme. Kök neden tanımı: tekrarını önlemeye güven veren kusur; bir olayın birden çok kök nedeni olabilir (Google SRE) | İlk müşteriden önce |

<a id="kullanilabilirlik-sozlesmesi"></a>
**Yetenek kullanılabilirliği sözleşmesi (ADR; 5 Aralık 2026'da kullanıcı onayladı: [D-031](DECISION-REGISTER.md#onaylı-kararlar))**

*Bağlam.* Bir yeteneğin (metrik, formül, tablo sütunu, grafik, matris, filtre, segment, tarama, karşılaştırma, pano bileşeni, dışa/içe aktarma, terminal, bilimsel araç, model, tahmin, simülasyon, optimizasyon, erken uyarı, kullanıcı tanımlı çalışma alanı ve gelecekteki her yetenek) bir kullanıcı ve kapsam için kullanılıp kullanılamayacağına dair kurallar bugün beş belgede, üç ayrı terim setiyle yazılı: [özellik erişimi](#ozellik-erisimi) (açık / kilitli / gizli / yetkisiz), [çoklu kaynak §3](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#3-kurulumdan-sonraki-tarih-ve-veri-yeterliliği) (bağlandı / doğrulandı / metrikte kullanılabilir), [OY-03](CAPABILITY-MAP.md#oy-03) ve [OY-06](CAPABILITY-MAP.md#oy-06) (eksik / tahmini / mutabık); ayrıca [entegrasyon kapıları](INTEGRATION-STANDARD.md#aşamalı-açılış-ve-doğrulama-kapıları), [metrik uyumluluk kaydı](discovery/METRIC-MATRIX-EXPERIENCE.md), [CA-15](discovery/CUSTOM-ANALYTICS-AND-SIMULATION.md) ve [özellik etki kaydı](platform/foundation/CHANGE-CONTROL.md#135-özellik-etki-kaydı). Kurallar çelişmiyor; sıralı tek bir sözleşme yok. Bu bölüm onları **bağlar**, ayrıntıyı tekrar etmez.

*Karar — yedi ayrı kontrol, bu sırayla:*

| # | Soru | Kim/ne belirler | Ayrıntı |
|---|---|---|---|
| K1 | Sağlayıcı bunu teknik olarak sunuyor mu? | Sağlayıcı belgesi ve şeması | Entegrasyon belgesi (ör. [ikas](integrations/commerce-platforms/IKAS.md)) |
| K2 | Biz bunu araştırıp doğruladık ve onayladık mı? | A0–A4 kapıları; alan haritası | [Entegrasyon standardı](INTEGRATION-STANDARD.md#aşamalı-açılış-ve-doğrulama-kapıları) |
| K3 | Bu işletmenin bu bağlantısında fiilen erişilebiliyor mu? | Verilen izinler, bağlantı durumu | Bağlantı kaydı |
| K4 | Alınan veri yeterli ve güncel mi? | Taranan/doğrulanan aralık, boşluk, son başarılı aktarım | [Çoklu kaynak §3](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#3-kurulumdan-sonraki-tarih-ve-veri-yeterliliği) |
| K5 | Kullanıcının rolü ve işletmenin paketi kapsıyor mu? | Yetki ve özellik erişimi | [Özellik erişimi](#ozellik-erisimi), D-011 |
| K6 | Bu kapsamda hesaplanabilir mi? | Formül bağımlılıkları; tane, birim, para birimi, zaman, boyut uyumu; girdinin kaynağı (entegrasyon, manuel, dosya, türetilmiş) | [Metrik uyumluluk kaydı](discovery/METRIC-MATRIX-EXPERIENCE.md), [finansal sözlük](discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#finansal-terimler) |
| K7 | Bilimsel/istatistiksel olarak geçerli mi? | Örneklem, geçmiş derinliği, varsayımlar, nedensellik sınırı | [OY-34](CAPABILITY-MAP.md#oy-34) |

Kontroller birbirinin yerine geçmez: veri mevcut (K4) diye hesap geçerli (K7) sayılmaz; paket kapsıyor (K5) diye veri var sayılmaz. Bir yeteneğin hangi kontrollere tabi olduğu yetenek sınıfına göre belirlenir; her yetenek yedisini birden taşımak zorunda değildir.

*Kullanıcıya gösterilen tek durum sözlüğü* (mevcut terimleri bağlar, yenisini icat etmez):

| Gösterilen durum | Kaynak kontrol | Mevcut karşılığı |
|---|---|---|
| Gizli | K1–K3 bu kapsamda anlamsız (ör. bağlı olmayan sağlayıcının alanı) | özellik erişimi: *gizli* |
| Yetkisiz | K5 rol | özellik erişimi: *yetkisiz* |
| Kilitli | K5 paket | özellik erişimi: *kilitli* |
| Veri bekleniyor / eksik | K3–K4 (bağlantı kesik, izin kalktı, aralık okunamadı, veri eski) | çoklu kaynak: *bağlandı* ama *doğrulanmadı*; OY-03: *eksik* |
| Hesaplanamaz (gerekçeli) | K6 (ör. para birimi dönüşümü yok, bağımlılık eksik) | CA-15 *geçersiz/uyumsuz* |
| Geçerlilik sınırlı | K7 (ör. örneklem yetersiz) | OY-34 |
| Tahmini | Gerçek girdi yerine tahmin kullanıldı | OY-03: *tahmini* |
| Kullanılabilir | İlgili K1–K7 kontrolleri geçti | çoklu kaynak: *metrikte kullanılabilir* |
| Mutabık | Kullanılabilir **ve** bağımsız bir kaynakla karşılaştırılıp tuttu (ör. tahsilat ↔ ödeme kuruluşu dökümü) | OY-03: *mutabık* |

*Kurallar:*

1. **Keşfedilen alan kendiliğinden açılmaz.** Şema sorgusuyla bulunan yeni bir sağlayıcı alanı, A1 alan haritasına girip doğrulanmadan normalize edilmez; metrik, sütun, filtre veya bilimsel girdi oluşturmaz. Arayüz otomatik şema keşfiyle üretilmez.
2. **Kaydedilmiş çalışma korunur.** Bağlantı kesintisi, izin kaybı, entegrasyonun kaldırılması veya verinin eskimesi, kullanıcının panosunu, tablosunu, sütunlarını, formüllerini, matrislerini veya araştırmalarını silmez ya da kendiliğinden değiştirmez. Yapı korunur; etkilenen öğe yukarıdaki durumla ve gerekçesiyle gösterilir. Gerekli girdi yeniden sağlanınca öğe tanımı değişmeden yeniden hesaplanır.
3. **Desteklenmeyen değer sıfır değildir.** Çok kanallı/çok sağlayıcılı karşılaştırmada yalnız bazı kanallarda olan bir metrik gösterilebilir; olmayan kanalda değer "uygulanamaz/veri yok" olarak kalır, toplama ve ortalamaya girmez ([metrik matrisi](discovery/METRIC-MATRIX-EXPERIENCE.md)).
4. **Kaynaktan bağımsız kullanılabilirlik, anlamdan bağımsız değil.** Bir girdi başka bir doğrulanmış kaynaktan (başka entegrasyon, manuel giriş, onaylı dosya, türetilmiş hesap) gelebilir; ancak finansal ve semantik anlamı eşdeğer değilse yerine konmaz. Gerçek, tahmini, türetilmiş, sentetik ve varsayımsal veri sınıfları ayrı kalır.
5. **Gizleme güvenlik değildir.** Arayüzde gizlenen veya kilitlenen işlem sunucu ve hesaplama katmanında da aynı kontrolle reddedilir; bilimsel veya matematiksel olarak uygun olmayan yöntem (K6–K7) yalnız arayüzde gizlenmez, hesaplama katmanında da çalıştırılmaz.
   - **İç model tek değere indirgenmez (netleştirme, 5 Aralık 2026).** Her kontrolün sonucu (K1–K7), mutabakat durumu, güncellik ve veri sınıfı (gerçek/tahmini/türetilmiş/sentetik) ayrı saklanır. Yukarıdaki tablo yalnız kullanıcıya gösterilen *birincil* durumdur; ayrıntı ve diğer işaretler yanında görünür. "Kullanılabilir" ile "mutabık" aynı şey değildir.
   - **Kısmi sonuç kapsamını söyler.** Bir toplam, ortalama veya karşılaştırma bazı kaynakları/kanalları kapsamıyorsa hangi kaynakları, kaç kaydı ve hangi paydayı kapsadığı sonuçla birlikte gösterilir.
   - **Varlık bilgisi sızmaz.** Kullanıcının görmeye yetkili olmadığı veri için "veri var ama yetkiniz yok" ayrımı, yetki modeli bunu açıkça izin vermiyorsa gösterilmez; gizli öğe hiç yokmuş gibi davranır.
6. **Tek kontrol, çok tüketici.** Bütün ekranlar ve araçlar kullanılabilirliği aynı sözleşmeden sorar; ekran kendi kuralını yazmaz. Bu, tek bir servis veya tek bir motor zorunluluğu değildir: sözleşme ortaktır, her yetenek sınıfı kendi doğrulamasını (ör. bilimsel yöntem kontrolü) bu sözleşmeye takar.
7. **Kontrollü genişleme.** Yeni sağlayıcı, API sürümü, sağlayıcıya özel alan veya merkezi metrik eklemek mevcut yeteneklerin davranışını değiştirmez; [özellik etki kaydından](platform/foundation/CHANGE-CONTROL.md#135-özellik-etki-kaydı) geçer. İlk entegrasyon (ikas) ortak modelin şablonu değildir; ortak modele alan eklemek semantik doğrulama, sözleşme sürümü ve mevcut metriklere etki kontrolü ister.
8. **Kullanıcı tanımları aynı kurala tabidir.** Kullanıcı tanımlı metrik, formül, matris, filtre ve simülasyon aynı kontrollerden geçer; güvenli hesaplama ve veri sözleşmesi içinde kaldığı sürece geliştirici onayı gerekmez ([özel analiz](discovery/CUSTOM-ANALYTICS-AND-SIMULATION.md)).

*Ne değildir.* Yeni bir servis, ayrı bir kayıt veritabanı veya teknoloji kararı değildir; bugün hiçbir yetenek için uygulama yapılmaz. *Ne zaman:* sözleşme ve durum sözlüğü İz B kodundan önce sabitlenir (sonradan değiştirmesi pahalı); her yetenek kendi kontrollerini, o yetenek geliştirilirken ekler. *Alternatif:* her ekranın kendi kontrolünü yazması; reddedilme gerekçesi aynı metriğin ekranlar arasında farklı durum göstermesi. *Risk:* sözleşmenin aşırı genelleşip her yeteneğe gereksiz alan dayatması; azaltma: kontrol kümesi yetenek sınıfına göre seçilir. *Geri alınabilirlik:* durum sözlüğü kullanıcıya görünür olduğu için sonradan değiştirmek pahalıdır; iç uygulama değiştirilebilir. *Kaynak:* kullanıcı tarafından paylaşılan dış inceleme (5 Aralık 2026) ve yukarıdaki mevcut belgeler.

<a id="alan-adi-ve-url"></a>
**Alan adı ve URL yapısı ilkeleri (öneri)**

- **Marka bağımsızlığı ([D-014](DECISION-REGISTER.md#onaylı-kararlar)):** Alan adı kodda sabit yazılmaz, yapılandırmadan gelir. Ad seçilene kadar pilot geçici bir teknik alan adıyla çalışır.
- **Yüzeylerin ayrılması** (`ornek.com` yer tutucudur): `ornek.com` tanıtım sitesi (`www.` ana adrese kalıcı yönlenir); `app.` oturumlu uygulama; `help.` veya `docs.` yardım; `status.` durum sayfası; `api.` dışa açık API (ileride). Tanıtım sitesi ile uygulama ayrı yayınlanır; biri diğerinin yayınını beklemez.
- **Uygulama adresi için öneri: `app.ornek.com`.** Alternatif olarak ayrı bir alan adı (`ornek.app` gibi) değerlendirildi. `app.` alt alan adı tercih edilir: kullanıcı tek markayı ve tek alan adını görür (sahte giriş sayfalarına karşı daha anlaşılır), alınacak ve yenilenecek tek alan adı vardır, e-posta da aynı alan adından gider. Ayrı alan adının tek üstünlüğü tanıtım sitesiyle çerezlerin tamamen ayrılmasıdır; aynı ayrım oturum çerezini yalnız `app.` alanına bağlayarak sağlanır. Marka adı seçildiğinde `.app` ve benzeri uzantılar savunma amaçlı alınıp ana adrese yönlendirilebilir. Kesin karar [D-022](DECISION-REGISTER.md) ve D-015 ile verilir.
- **İşletme bağlamı yolda, alt alan adında değil:** `app.ornek.com/o/{isletme}/...`. Gerekçe: D-020 şirketler arası geçiş, tek oturum çerezi, sertifika ve DNS sadeliği. İşletmeye özel alan adı kurumsal talep doğarsa ayrıca değerlendirilir.
- **İşletme kimliği adda değil, kalıcı kimlikte:** `{isletme}` işletmenin değişmeyen kısa kimliğidir; işletme adı değişince paylaşılmış bağlantılar kırılmaz.
- **Hesap sayfaları ([D-025](DECISION-REGISTER.md#onaylı-kararlar)):** İngilizce ve dilden bağımsız: `/login`, `/signup`, `/forgot-password`, `/reset-password/{belirteç}`, `/invite/{belirteç}`, `/verify-email/{belirteç}`. Barındığı alt alan adı (`app.ornek.com` veya ayrı kimlik servisi için `accounts.ornek.com`) kimlik altyapısı seçimiyle [D-022](DECISION-REGISTER.md) kapsamında belirlenir. Belirteçler tek kullanımlık ve sürelidir; URL'de e-posta veya kişisel veri bulunmaz. Şifre sıfırlama, hesabın var olup olmadığını açığa vurmaz ("Bu e-posta kayıtlıysa bağlantı gönderildi").
- **Demo:** Ayrı bir kod tabanı değil, uygulamanın içinde salt okunur bir sentetik işletmedir. Tanıtım sitesindeki "Demoyu incele" bu işletmeye geçici oturumla girer. Demo verisi sentetik sınıfta tutulur ve gerçek finansal sonuçlara hiçbir zaman karışmaz ([veri sınıfları](discovery/HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md)). Bu yüzden veri modeli sentetik işletme işaretini baştan taşır.
- **Tanıtım sitesinde dil ([D-025](DECISION-REGISTER.md#onaylı-kararlar)):**
  - **Her dil önek alır, İngilizce dahil:** `ornek.com/en/...`, `ornek.com/tr/...`, `ornek.com/de/...`. Önekler yalnız dil kodudur (ISO 639-1); bölgeye göre içerik gerçekten farklılaşırsa (fiyat, para birimi, yasal metin) `en-gb` gibi bölgeli önek o zaman eklenir. Para birimi dilden ayrı bir seçimdir.
  - **Adresin geri kalanı o dilde:** `ornek.com/tr/fiyatlar`, `ornek.com/en/pricing`, `ornek.com/tr/araclar/kargo-gideri-hesaplama`. Küçük harf, kelimeler arası tire, parametresiz. Türkçe karakterler adrese ASCII karşılığıyla yazılır (ı→i, ş→s, ğ→g, ü→u, ö→o, ç→c); Google ASCII dışı karakterleri önermez ve sayfa metninde Türkçe kalır.
  - **Kök adres (`ornek.com/`) içerik taşımaz; yönlendirir ve `x-default` olur.** Sıra: (1) kullanıcının daha önce dil seçiciyle yaptığı seçim, (2) yoksa tarayıcı dili destekleniyorsa o dil, (3) yoksa `/en/`. IP veya konuma göre yönlendirme yapılmaz. Google bu tür yönlendiren ana sayfaları `x-default` kullanım alanı olarak anar.
  - **İç sayfalar asla yönlendirmez.** `ornek.com/tr/blog/...` adresine gelen herkes, tarayıcısı hangi dilde olursa olsun o sayfayı görür. Dil yalnız dil seçiciyle değişir; seçici aynı sayfanın diğer dildeki karşılığına götürür ve seçimi hatırlar.
  - **Her sayfada karşılıklı `hreflang` etiketleri, kendine işaret eden kanonik adres ve her dil için site haritası bulunur.** Sayfa karşılıkları ve adres çevirileri merkezi dil ve içerik sisteminden üretilir ([D-024](DECISION-REGISTER.md#onaylı-kararlar)); adres değişirse eski adres kalıcı (301) yönlendirilir.
- **Uygulamada dil:** Adresler İngilizce ve dilden bağımsızdır (`app.ornek.com/o/{isletme}/orders`); dil hesap ayarından gelir ve değişince adres değişmez. Paylaşılan bağlantı herkeste kendi dilinde açılır. Henüz oturum yokken giriş sayfası, ziyaretçinin geldiği site dilinde açılır.
- **Ülke alan adları:** Marka adı seçilince `ornek.com.tr` gibi ülke alan adları alınır ve ilgili dil önekine kalıcı (301) yönlendirilir; içerik tek sitede kalır.
- **Çok bölge ([D-021](DECISION-REGISTER.md#onaylı-kararlar)):** Kullanıcı tek `app.` adresine girer; işletmenin ev bölgesine yönlendirme arka planda yapılır. Bölgesel alt alan adı yalnız ölçüm gerektirirse kullanılır.
- **Güvenlik:** Oturum çerezi yalnız `app.` alanında geçerlidir; tanıtım sitesi oturum çerezini görmez.
- **Arama ve yapay zekâ görünürlüğü (SEO, AEO, GEO):** Google'ın güncel rehberine göre AI Overviews ve AI Mode için ayrı bir dosya, özel işaretleme veya içeriği yapay zekâ için yeniden yazmak gerekmez; aynı temel SEO geçerlidir. Bir sayfanın bu özelliklerde görünebilmesi için dizinde olması ve snippet ile gösterilebilir olması gerekir. Bu yüzden tanıtım sitesi sunucuda veya önceden üretilen, taranabilir HTML ile yayınlanır; yapılandırılmış veri zorunlu değildir ama zengin sonuçlar için uygun yerlerde kullanılır. Google Search `llms.txt` dosyasını kullanmaz. [Google: AI özellikleri ve siteniz](https://developers.google.com/search/docs/appearance/ai-features) · [URL yapısı](https://developers.google.com/search/docs/crawling-indexing/url-structure) · [Yerelleştirilmiş sürümler](https://developers.google.com/search/docs/specialty/international/localized-versions)
- **Tarayıcı (bot) politikası:** Uygulama (`app.`) ve hesap sayfaları dizine eklenmez. Bu `robots.txt` engeliyle değil, her yanıtta `X-Robots-Tag: noindex` başlığı ve oturum zorunluluğuyla sağlanır; Google'a göre `robots.txt` bir sayfayı dizinden uzak tutmaz ve tarama engellenirse `noindex` görülemez. Tanıtım sitesinde arama için kullanılan tarayıcılara izin verilir (Googlebot; ChatGPT aramasında görünmek için `OAI-SearchBot`). Model eğitimi için kullanılan tarayıcılar (`GPTBot`, `Google-Extended` ve sağlayıcıların resmî belgelerinde eğitim amaçlı tanımlanan diğerleri) engellenir ([D-026](DECISION-REGISTER.md#onaylı-kararlar)); `Google-Extended` engellense de Google Search'te görünürlük etkilenmez. AI Overviews/AI Mode katılımı Search Console'daki ayrı ayarla yönetilir. [OpenAI tarayıcıları](https://developers.openai.com/api/docs/bots) · [Google-Extended](https://developers.google.com/crawling/docs/google-extended)

<a id="tarama-ve-dizin"></a>
**Tarama, site haritası ve Search Console planı (öneri, 4 Aralık 2026 belge kontrolü)**

| Konu | Plan | Dayanak |
|---|---|---|
| `robots.txt` her alt alan adı için ayrı | `ornek.com/robots.txt` yalnız tanıtım sitesini kapsar; `app.`, `help.`, `status.` kendi dosyalarını taşır. | [robots.txt kapsamı](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec) |
| Tanıtım sitesi `robots.txt` | Arama tarayıcılarına izin; eğitim tarayıcıları kendi `User-agent` kurallarıyla engellenir (D-026); `Sitemap:` satırı kök site haritası dizinini gösterir. | [robots.txt girişi](https://developers.google.com/search/docs/crawling-indexing/robots/intro) |
| Uygulama `robots.txt` | Taramayı engellemez; dizinden uzak tutma `X-Robots-Tag: noindex` ve oturumla yapılır. Demo da dizine girmez; tanıtım sitesindeki demo tanıtım sayfası (ör. `ornek.com/tr/demo`) dizine girer. | [Dizine eklemeyi engelleme](https://developers.google.com/search/docs/crawling-indexing/block-indexing) |
| Site haritası yapısı | Kökte tek dizin dosyası: `ornek.com/sitemap.xml`. Her dilin haritası kendi klasöründe: `ornek.com/tr/sitemap.xml`, `ornek.com/en/sitemap.xml`; içerik büyüyünce dil içinde türe göre bölünür (`/tr/sitemap-blog.xml`). Dizin dosyası yalnız kendi klasöründeki veya daha derindeki haritaları gösterebildiği için kök dizin bütün dilleri kapsar. Bir harita en çok 50.000 adres veya 50 MB (sıkıştırılmamış) taşır; iç içe dizin dosyası desteklenmez. | [Site haritası oluşturma](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [Büyük site haritaları](https://developers.google.com/search/docs/crawling-indexing/sitemaps/large-sitemaps) |
| hreflang | Birincil yöntem sayfa başındaki `<link rel="alternate" hreflang>` etiketleri; her sayfa kendini ve bütün karşılıklarını listeler, `x-default` kök adresi gösterir. Site haritasına da eklenirse aynı merkezi kaynaktan üretilir; Google'a göre birden fazla yöntemin ek faydası yoktur, tutarsızlık ise etiketleri geçersiz kılar. | [Yerelleştirilmiş sürümler](https://developers.google.com/search/docs/specialty/international/localized-versions) |
| Search Console | Ana mülk: DNS ile doğrulanan **alan adı mülkü** `ornek.com`; bütün alt alan adlarını, protokolleri ve dilleri kapsar, kök site haritası dizini burada gönderilir. Ek olarak her dil için **URL öneki mülkü** (`https://ornek.com/tr/`, `https://ornek.com/en/` …): dil bazında rapor, o dilin site haritasının ayrıca gönderilmesi ve yalnız o dilden sorumlu kişiye erişim verilmesi için. AI Overviews/AI Mode katılım ayarı da Search Console'dadır. | [Mülk ekleme](https://support.google.com/webmasters/answer/34592) |
| Diğer arama motorları | Bing ve diğer motorların kayıt araçları ayrıca değerlendirilir; bu plan yalnız Google ve OpenAI belgeleriyle doğrulandı. | — |

**Başlangıçta kurulmayacaklar (gerekçe ölçümle ortaya çıkınca):** Kubernetes, Kafka, ikinci işlemsel veritabanı, GraphQL, CRDT/ortak düzenleme altyapısı, LLM.

<a id="poc-d008"></a>
**Mimari deneme (dil PoC'si yerine, öneri 4 Aralık 2026)**

Dil karşılaştırması artık yapılmaz; kanıt yeterli. Seçilen yığında, kısa ve süresi baştan belirlenmiş bir denemeyle **mimarinin zor kısımları** sınanır:

1. **Sahte ikas sunucusu:** Resmî v2 şemasına göre sentetik ürün, sipariş ve tahsilat verisi; 10 saniyede 50 istek sınırı ve 429 yanıtı; `updatedAt` filtresi ve sayfalama; aynı olayın tekrar ve sırasız gelmesi. Gerçek mağaza verisi kullanılmaz. (Uygulamada gerçek mağazanın salt okunur okuması 4 Aralık 2026'da kullanıcı isteğiyle bundan önce yapıldı; hata ve yük senaryoları yine yalnız bu sahte sunucuyla yapılır.)
2. **Veri çekme işçisi:** Ham yanıtı hash ve alınma zamanıyla saklama; idempotent normalize etme; iki zaman ekseni; sağlayıcının tanımladığı anahtar ve birimle hız sınırı ve adil zamanlama (T1); kaldığı yerden devam.
3. **Finans hesabı:** Kısmi iade, kupon, kargo geliri, komisyon yüzdesi ve yuvarlama için referans örneklerle; [para kuralı](#para-kurali) uygulanır.
4. **API:** `GET /o/{isletme}/orders` sayfalama ve filtreyle; başka işletmenin verisine erişimin reddedildiği negatif test.
5. **Python işçisi:** Sözleşmeden üretilen tiplerle bir iş alıp sonucunu kendi tablosuna yazan basit bir hesap; işlem kayıtlarına yazma yetkisi yoktur.
6. **Yük:** Hedef profil — çok sayıda sentetik mağaza, bir büyük ve çok sayıda küçük tenant, eşzamanlı API sorguları ([ölçüm planı](platform/PERFORMANCE_ENGINEERING_STANDARD.md#teknoloji-poc-olcum-plani)).

*Geçme koşulları:* finansal referans örneklerin hepsi kuruşu kuruşuna doğru; tekrar gelen olay kopya oluşturmuyor; izolasyon testlerinin hepsi geçiyor. *Ölçülenler:* aktarım hızı, API p95/p99, bellek ve CPU, büyük tenantın diğerlerine etkisi; ajanla geliştirmede düzeltme turu ve hata sayısı. Bir ölçüm Go/Rust tetiğini karşılarsa yalnız ilgili parça için ADR açılır.

*Sınırlar:* Deneme kodu ürün kodu değildir; öğrenilenlerle ürün kodu temiz yazılır. Süre sınırı ve kabul eşikleri başlamadan yazılır. Makinede (4 Aralık 2026) Node, Python, Docker ve git kurulu; ek SDK gerekmez.

<a id="deneme-kapanis"></a>
*Kapanış planı (T8; 5 Aralık 2026, kullanıcı kararı: odaklı kapanış, en fazla 3 çalışma günü).*

Durum (kanıt düzeyiyle, [AGENTS.md](../AGENTS.md#kod-dogrulama)):

| Parça | Durum | Kanıt |
|---|---|---|
| 1. Sahte ikas sunucusu | Kısmen: test içi sahte sunucular var, ayrı sunucu yok | Sentetik testler |
| 2. Veri çekme işçisi | Büyük ölçüde tamam: ham + gözlem, sürümleme, sıra koruması, yeniden kurulum, dayanıklılık. Eksik: (tenant, sağlayıcı) hız sınırı, adil zamanlama, iş yaşam döngüsü, artımlı aktarım | Gerçek veride ölçüldü; 38 sentetik test; [altın referans](../experiments/arch-spike/README.md#testler) |
| 3. Finans hesabı | Başlamadı | — |
| 4. API ve izolasyon | İP-3 ile yapıldı (yalnız okuma uç noktası) | *Sentetik testte geçti*, 19 test; [sonuçlar](../experiments/arch-spike/services/api/README.md) |
| 5. Python işçisi | İP-4 ile yapıldı (6 Aralık 2026) | *Sentetik testte geçti*, 8 test; SQL referansıyla birebir aynı; iki bağımsız inceleme ([sonuçlar](../experiments/arch-spike/workers/compute/README.md)) |
| 6. Yük | Başlamadı | — |
| Geçme koşulu: tekrar gelen olay kopya oluşturmaz | Geçti | Gerçek veride (iki kez yeniden kurulum) ve sentetik testte |
| Geçme koşulu: finansal referans örnekleri | Faz 2'ye taşındı (aşağıda) | — |
| Geçme koşulu: izolasyon testleri | Geçti (İP-3, 6 Aralık 2026) | *Sentetik testte geçti*: negatif testlerin hepsi geçti; iki bağımsız inceleme ([sonuçlar](../experiments/arch-spike/services/api/README.md)) |

**Kalan iş paketleri ve geçme eşikleri** (hepsi sentetik veriyle; gerçek ikas'a yük yok):

| İş paketi | Geçer sayılması için | Bağlı risk |
|---|---|---|
| **İP-1 Para sözleşmesi ve yuvarlama** | Referans kümesi (0, −0, 0,1+0,2, 1,005, 1495.1999999999998, çok büyük ve negatif tutar, JPY 0 basamak, KWD 3 basamak) TS → PostgreSQL → Python → TS zincirinde metin ve sayı olarak **%100 aynı**; geçersiz girdiler (NaN, Infinity, `1,5`, bilinmeyen para birimi, taşan değer) **her katmanda reddedilir**; tanımlanan yuvarlama modu(ları) için TS ve Python 10.000 rastgele durumda **birebir aynı** sonuç; sözleşme çalışma zamanında doğrulanır ve TS/Python tipleri tek kaynaktan üretilir. Hangi yuvarlama modunun kural olacağı finans kararıdır (D-004); deneme yalnız modların diller arası tutarlılığını kanıtlar. **Sonuç (5 Aralık 2026): geçti** — sentetik testlerle: 8 TS + 87 Python testi (o günkü sayı; güncel sayılar [README](../experiments/arch-spike/README.md#testler)); referans zinciri metin ve sayı olarak aynı, hata kodları iki dilde aynı, 10.000 rastgele yuvarlama durumu (≈%50 eşitlik, %30 negatif, %10 sınıra yakın) TS ve Python'da birebir, HALF_UP PostgreSQL `round()` ile aynı; tipler sözleşmeden üretiliyor ve güncelliği testle denetleniyor. ISO 4217 resmî listesine geçildi (D-032, T15 kapandı) | T3, T5 |
| **İP-2 İş kuyruğu adayları** | pg-boss, pgmq ve ince `SKIP LOCKED` katmanı için: (a) iş, veriyle aynı işlemde oluşur, işlem geri alınınca iş de yoktur; (b) Python işçisi işi alıp tamamlayabilir; (c) çöken işçinin işi süre dolunca yeniden alınır; (d) adil sıra: 1 büyük işletme (10.000 iş) + 50 küçük işletme (20'şer iş), 8 işçi → küçük işletmelerin işleri büyük kuyruk boşalmadan başlar, p95 beklemesi büyük kuyruğun boşalma süresinin **%10'unun altında**; (e) 100.000 iş sonrası tablo şişmesi ve temizlik ölçülür; (f) **gerçek eşzamanlılık:** iki ayrı veritabanı bağlantısı aynı kaydın farklı gözlemlerini aynı anda yazar (sırasız teslim dahil), güncel durum geri gitmez ve geçmiş sorgusu her an için doğru kalır; eşit zaman damgası ve işçiler arası saat farkı için sıralama kuralı yazılır ve sınanır (T16). (a)–(d)'yi en az kodla karşılayan seçilir; hiçbiri (d)'yi karşılamazsa seçilenin üstüne ince adalet katmanı. Ölçülen sayılar kaydedilir; kesin hizmet hedefleri D-005'te. **Sonuç (6 Aralık 2026, *sentetik testte geçti* + yerel ölçüm):** (a), (c) üç adayda; (b) ince katman ve pgmq'da geçti; pg-boss'ta sınanmadı (resmî Python istemcisi yok; iç tablolar üzerinden SQL veya ayrı HTTP proxy ile bağlanabilir, işle aynı veritabanı işleminde tamamlama yalnız Node'da); (d) sınanan adaylar içinde yalnız ince katmanda: kriter son kodla 13 koşunun 12'sinde karşılandı, 1 koşuda %19,6 ile kaldı; nedeni kanıtlanmadı (olası açıklama: yeni yüklenmiş tabloda istatistik eksikliği; ekleme sonrası `ANALYZE` ile 5 koşunun hepsi geçti); eşik, boşta işçi bırakmayan adil sıranın doğal oranına (%9,1) çok yakın; pgmq ve pg-boss FIFO (%109); pg-boss işletme sınırıyla geçiyor ama toplam süre 4,7 kat; pgmq + bizim adalet katmanımız ölçülmedi; (e) 100.000 işte üç adayda VACUUM 0,2 sn'nin altında; ince katman 243 iş/sn (pgmq 716, pg-boss 891); aynı tablo adaletsiz sırayla 1.376 iş/sn — fark adil alım sorgusundan, ölçekte işletme düzeyinde zamanlama tablosu gerekir; (f) eşit gözlem anında ham kayıt kimliği kuralı canlı yazım, yeniden kurulum ve mutabakatta tek; saat kaynağı kuralı öneri olarak yazıldı. BullMQ v6 (PostgreSQL) yalnız belge ve kaynak kod incelemesiyle değerlendirildi (aynı işlemde iş oluşturma belgede yok, işletmeler arası sıra ücretli sürümde). Karar: ince katman, Faz 1 için ([D-033](DECISION-REGISTER.md#onaylı-kararlar)). Ortak iş sözleşmesine eklenecek özellikler: T1. Ayrıntı: [kuyruk denemesi](../experiments/arch-spike/services/queue/README.md) | T1, D-028 |
| **İP-3 İzolasyon** | Küçük bir `GET /o/{işletme}/orders` uç noktası; işletme kimliği istemciden değil sunucu oturumundan gelir. Başka işletmenin kaydı **hiç dönmez**; başka işletmenin kayıt kimliğiyle istek "bulunamadı" döner, "yetkisiz" demez (varlık sızmaz, D-031); negatif testlerin **hepsi geçer** | T4, kriter 15 |
| **İP-4 Python işçisi** | İP-1 sözleşmesinden üretilmiş tiplerle İP-2'de seçilen kuyruktan iş alır, `Decimal` ile basit bir hesap (ör. işletme × gün net tahsilat) yapıp **kendi tablosuna** yazar; hesap **para birimine göre ayrıdır** (farklı para birimli tahsilatı olan sentetik veriyle sınanır, tek toplamda birleşmez); sonuç SQL/TS hesabıyla **birebir aynı**; işçinin veritabanı rolü finansal tablolara yazmaya çalışınca **reddedilir** | T5, D-008 |

Her iş paketinde mevcut test takımları ([güncel sayılar](../experiments/arch-spike/README.md#testler)) ve [altın referans](../experiments/arch-spike/README.md#testler) yeşil kalır; [kod doğrulama güvenceleri](../AGENTS.md#kod-dogrulama) uygulanır.

**Süre:** 5 Aralık sonrası en fazla 3 çalışma günü (en geç 9 Aralık 2026). Süre dolunca biten paketler kapanır; bitmeyen paket gerekçesiyle ilgili faza taşınır, denemeye yeni iş eklenmez. **Süre dolması geçme sayılmaz:** test edilmemiş bir paket "geçti" yazılmaz; gerçek durumu (yapılan/yapılmayan, kanıt düzeyi), taşındığı faz ve engellediği ürün kabul koşulu (ör. finansal doğruluk, işletme izolasyonu) kaydedilir ve o kabul koşulu ilgili faz kapanmadan geçmiş sayılmaz.

**Faz 1–2'ye taşınanlar (gerekçe):** finans hesabı ve referans örnekler → Faz 2 (kullanıcının maliyetli referans siparişleri gerekir, [PILOT-SLICE §4](PILOT-SLICE.md#faz-2-4)); ayrı sahte ikas sunucusu, artımlı aktarım (T2) ve temsilî büyük yük → Faz 1 ürün kodu testleri; tam iş yaşam döngüsü → Faz 1 (İP-2'nin seçtiği kuyrukla); kesin performans hedefleri → D-005.

**Faz 0'ın kapanması** ayrıca şunları ister: kimlik altyapısı kararı, arayüz yığını ve tasarım yönü, [faz geçişi listesi](wiki/01_Project/Current_Status.md#faz-gecisi).

<a id="cok-dilli-sozlesme"></a>
**Birden fazla dil ve servis kaos olmadan nasıl büyür (yapı sözleşmesi)**

| Kural | Uygulama |
|---|---|
| Tek depo | Bütün diller tek depoda (monorepo); ortak CI ve ortak kurallar. |
| Dil sınırı = süreç sınırı | Farklı diller kod veya tablo paylaşmaz; yalnız sözleşmeyle konuşur. |
| Tek sözleşme kaynağı | HTTP API'leri OpenAPI ile, iş ve olay yükleri JSON Schema ile `contracts/` klasöründe tanımlanır; TypeScript ve Python (ileride Go) tipleri buradan **üretilir**, elle yazılmaz. Para, para birimi, tarih, kimlik, işletme bağlamı ve hata kodu tipleri yalnız burada tanımlanır. |
| Veri sahipliği | Her modül kendi tablolarının sahibidir; başkası yalnız API, olay veya salt okunur görünüm üzerinden okur. Python işçisi sabitlenmiş veri kesitini okur, sonucu kendi tablosuna yazar; finansal kayıtlara yazamaz. |
| İşletme bağlamı | Her istek, iş, olay ve kuyruk iletisi açık bir kapsam taşır; türler ve kurallar yalnız [kapsam türleri](#kapsam-turleri) maddesinde tanımlıdır; yetki her serviste sunucu tarafında yeniden doğrulanır. |
| Ortak parametreler | Yapılandırma ve özellik bayrakları tek kaynaktan gelir; kodda sabit ortam değeri yoktur. Hata kodları ve kullanıcı metinleri [D-024](DECISION-REGISTER.md#onaylı-kararlar) kataloğundan gelir. |
| Gözlem | Bütün dillerde aynı log biçimi ve OpenTelemetry iz kimliği; bir isteğin bütün servislerdeki yolu izlenebilir. |
| Sürümleme | Sözleşmeler sürümlenir; geriye uyumsuz değişiklik yeni sürümle gelir; CI'da sözleşme testleri çalışır. |
| Arayüzün sınırı | Panel yalnız ürün API'siyle konuşur; Python veya ileride Go servisleriyle doğrudan konuşmaz. |
| Yeni dil kuralı | Yeni dil yalnız ölçülen tetik, ADR ve sahiplik kaydıyla eklenir; izinli diller listesi bu belgededir. |
| Ajan kuralları | Kod deposunda ayrı bir ajan rehberi: klasör yapısı, isimlendirme, para kuralı, test zorunluluğu; ajanın her değişikliği referans ve izolasyon testlerinden geçmeden kabul edilmez. |

<a id="api-ve-hesaplama-sinirlari"></a>
## API ve hesaplama sınırları

| Alan | Başlangıç yaklaşımı |
|---|---|
| Ürün API'si | Web, mobil ve eklenti için sürümlü veri, hata, sayfalama ve iş durumu sözleşmeleri. Her istek ve sonuç erişiminde işletme, kanal ve işlem yetkisi sunucuda doğrulanır. OpenAPI, HTTP sözleşmesini tanımlamak için bir adaydır. |
| İçe aktarım ve finans | Sağlayıcıya özgü kimlik, izin, hız sınırı ve tekrar davranışı bağlayıcıda ele alınır. Kanonik sipariş, iade ve maliyet kayıtları finansal hesapların kaynağıdır. Para birimi, hassasiyet, yuvarlama ve eksik maliyet davranışı referans örneklerle doğrulanır. |
| Formül ve simülasyon | Kullanıcı formülleri izinli ve tür denetimli ifadelerle hesaplanır. Uzun iş için API kabul ve durum bilgisi döndürür. Çalışan, yetkili ve sürümü sabitlenmiş veri kesitini kaynak kotasıyla işler. Senaryo sonucu kendi kaydına yazılır ve işlem kayıtları üzerinde yazma yetkisi bulunmaz. |
| Rapor sorguları | Temsilî filtre, sıralama ve kayıt dağılımında sorgu planı ve yazma yükü ölçülür. İndeks, önceden hesaplanan özet ve analitik motor seçenekleri bu ölçümle değerlendirilir. |

Modül sahipliği ve veri sözleşmesi başlangıçta tanımlanır. API ile çalışanların fiziksel ayrımı eşzamanlı yük, gecikme, güven sınırı ve işletim maliyetiyle değerlendirilir. İş kabulü, ilerleme, tekrar ve iptal durumu istemciden bağımsız izlenebilir. [OpenAPI](https://spec.openapis.org/oas/latest.html) · [Asenkron istek ve yanıt](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply) · [PostgreSQL sayısal türleri](https://www.postgresql.org/docs/current/datatype-numeric.html) · [PostgreSQL sorgu planı](https://www.postgresql.org/docs/current/sql-explain.html) · [Formül ve simülasyon sözleşmeleri](discovery/CUSTOM-ANALYTICS-AND-SIMULATION.md#4-semantik-ve-güvenli-hesaplama)

<a id="mobil-ve-chrome-hazirligi"></a>
## Mobil ve Chrome eklentisi hazırlığı

- Web ve ilerideki istemciler ortak ürün API'sini, kimlik ve erişim kurallarını kullanabilir. İstemciye gereken veri miktarı, sayfalama ve iş durumu olayları sözleşmede açık tutulur. Yoğun tablo ve senaryo düzenleme masaüstü için, özet, uyarı ve iş takibi mobil için örnek kapsamdır. Yerel mobil kapsamı ve çerçevesi kullanım kanıtıyla belirlenir. Yerel uygulamada OAuth seçilirse sistem tarayıcısı ve PKCE, giriş tasarımının referansıdır. [RFC 8252](https://www.rfc-editor.org/rfc/rfc8252.html)
- Chrome eklentisi seçilirse kullanıcı eylemine ve izin verilen sitelere göre dar yetki kapsamı tanımlanır. Sağlayıcı sırları sunucuda kalır. Sekme kapanması veya service worker'ın durması sonrasında iş durumu, yetki yeniden denetlenerek API'den okunabilir. Uygun siteler ve işlemler sağlayıcı izinlerine göre belirlenir. [Chrome izinleri](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions) · [Chrome service worker yaşam döngüsü](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle)
- Yerel mobil ve eklenti ayrı teslimat adaylarıdır. Mobil yüzey seçilirse yayın öncesi ilgili mağaza kuralları yeniden doğrulanır. [İstemci ölçüm profilleri](platform/PERFORMANCE_ENGINEERING_STANDARD.md#istemci-performans-profilleri) · [Apple App Review](https://developer.apple.com/app-store/review/guidelines/) · [Google Play politikaları](https://play.google/developer-content-policy/)

## Önemli sınırlar

- Çoklu matris = ortak boyut/metrikler + hesaplama sözleşmeleri; her matris ayrı tablo/servis değildir.
- Adapter, gerçek sağlayıcı sınırına konur; her kütüphane için gereksiz abstraction oluşturulmaz.
- Lisanslı ortak veri bir kez edinilebilir; özel tenant analizleri ve çıktılar paylaşılmaz.
- Kullanıcı rolü, abonelik yetkisi, veri ve bilimsel uygunluk ayrı kararlardır (SRC-161).
- Keşif belgelerindeki mimari öğeler adaydır ([belge durumu sözlüğü](INDEX.md#belge-durumu)); hiçbiri yeni fiziksel servis kararı değildir. Bir yetenek grubu ayrı servis gerektirmez; gruplama için [ortak yetenek haritası](CAPABILITY-MAP.md) kullanılır. Belgeye özgü ek sınırlar:

| Belge | Mimari aday | Ayrıca karar değildir |
|---|---|---|
| [Kurumsal ekosistem](discovery/ENTERPRISE-ECOSYSTEM-INTEGRATION.md) | Özel veri girişi/çıkışı, sektörel semantik uzantılar | Hazır sektör desteği |
| [Uyarlanabilir bilimsel ekosistem](discovery/ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md) | Model bağlama, kontrollü dinamikler, Ar-Ge yaşam döngüsü | Doğrulanmış bilimsel model |
| [Erken öngörü ve aksiyon](discovery/ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION.md) | Sinyal yaşam döngüsü, etki grafiği, uyarı sözleşmesi | Otonom işlem, ayrı uyarı servisi |
| [Bilimsel yetenek evrimi](discovery/SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md) | Model uygunluğu, karar bağımlılığı, yetenek bileşimi | 26 yeni servis, onaylı model |
| [Kültürel ve davranışsal yatkınlık](discovery/CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE.md) | Ortak bilimsel sözleşmelere bağlı bağlam, tercih ve müdahale modelleri | Ayrı servis, kişisel hassas profil |
| [Yaşayan bilimsel deneyim](discovery/LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md) | Nesne ve bağlam sürekliliği, bağlı görünümler (UX) | Frontend mimarisi, renderer seçimi |

## AI ve ajan sınırı (onaylı ürün kısıtı)

Çalışma zamanı AI/ajan yetenekleri arka plan görevleri ve yetkilendirilmiş yapılandırılmış sonuçlarla sınırlandırılır. Metrik ve bilimsel motorlar doğruluk kaynağıdır; LLM bunların yerine geçmez. Son kullanıcıya AI sohbet arayüzü sunulmaz. Ayrıntılar: [AI-AGENT-POLICY.md](AI-AGENT-POLICY.md).
