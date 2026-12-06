# İşletme izolasyonu ve yetkilendirme

[Bilgi kütüphanesi](../INDEX.md#bilgi-kutuphanesi) · [Araştırma ve karar standardı](../RESEARCH-AND-DECISION-STANDARD.md) · [Yetkilendirme ve izolasyon ADR'si](../ARCHITECTURE-HYPOTHESES.md#adr-yetki-izolasyon) · [T4](../wiki/01_Project/Open_Questions.md#teknik-belirsizlikler)

> **Belge kartı** · Durum: araştırma notu ([sözlük](../INDEX.md#belge-durumu)); karar değildir · Son güncelleme: 7 Aralık 2026 · Araştırma derinliği: tam

## 1. Problem ve kullanım alanları

Problem: bir işletmenin verisinin, işlemlerinin ve kaynaklarının hiçbir yoldan başka bir işletmeye görünmemesi, değiştirilememesi veya varlığının öğrenilememesi (izolasyon). Ayrıca aynı işletme içinde kimin hangi işlemi hangi kaynak üzerinde yapabileceğinin her yolda aynı kurala göre doğrulanması (yetkilendirme). İkisi ayrı sorunlardır: izolasyon "hangi işletmenin verisi" sorusuna, yetkilendirme "bu kişi veya süreç bu işlemi yapabilir mi" sorusuna cevap verir. Aynı mekanizmayla çözülmeleri gerekmez, ama ikisi de her erişim yolunda çalışmalıdır.

Kullanım alanları; pilotta kullanılmayanlar dahil, çünkü mimari bunlara göre kurulur ([D-021](../DECISION-REGISTER.md#onaylı-kararlar)):

| Yol | Örnek | İlgili kayıt |
|---|---|---|
| API okuma ve yazma | Panel, rapor, maliyet taslağı, düzeltme | [WORKSPACE-AND-ACCESS §2.1](../platform/foundation/WORKSPACE-AND-ACCESS.md), [D-031](../DECISION-REGISTER.md#onaylı-kararlar) |
| Entegrasyon bağlantıları | ikas, ileride muhasebe, pazar yeri, reklam, ödeme; webhook | [T14](../wiki/01_Project/Open_Questions.md#teknik-belirsizlikler), [ikas](../integrations/commerce-platforms/IKAS.md) |
| İş kuyruğu ve işçiler | Veri aktarımı, yeniden hesaplama, dışa aktarım, bilimsel iş | [D-028](../DECISION-REGISTER.md#onaylı-kararlar), [D-033](../DECISION-REGISTER.md#onaylı-kararlar) |
| Hesaplama işçileri | Python finans ve bilimsel hesap; sabitlenmiş veri kesiti | [yapı sözleşmesi](../ARCHITECTURE-HYPOTHESES.md#cok-dilli-sozlesme) |
| Analitik ve raporlama | Özet tablolar, matris, terminal, özel analiz, ileride ayrı analitik depo | [özel analiz](../discovery/CUSTOM-ANALYTICS-AND-SIMULATION.md), [terminal](../discovery/PROFESSIONAL-TERMINAL-EXPERIENCE.md) |
| Önbellek | Hesaplama sonucu, sorgu sonucu | [önbellek ilkeleri](../ARCHITECTURE-HYPOTHESES.md#onbellek-ilkeleri) |
| Dosyalar | Dışa aktarım, içe aktarım, ekler, rapor arşivi | [WORKSPACE-AND-ACCESS §2.1](../platform/foundation/WORKSPACE-AND-ACCESS.md) |
| Bilimsel araştırma ve modeller | Model, katsayı, simülasyon, araştırma kaydı | [D-010](../DECISION-REGISTER.md), [D-012](../DECISION-REGISTER.md) |
| Paylaşım ve çalışma alanları | Kayıtlı görünüm, paylaşılan rapor, ekip çalışma alanı | [WORKSPACE-AND-ACCESS §2.2](../platform/foundation/WORKSPACE-AND-ACCESS.md) |
| Çok şirket ve dış erişim | Aynı kullanıcının birden çok işletmesi, ajans/muhasebeci erişimi, konsolide rapor | [D-020](../DECISION-REGISTER.md#onaylı-kararlar), [D-006](../DECISION-REGISTER.md) |
| İç AI ajanları | Ajan bağlamı ve araç çağrıları | [AI-AGENT-POLICY](../AI-AGENT-POLICY.md) |
| Operatör ve destek | Destek erişimi, veri düzeltme, geri yükleme | [G kapıları](../DECISION-REGISTER.md) |
| Loglar ve izleme | Hata kaydı, iz, denetim kaydı | [PILOT-SLICE §3.8](../PILOT-SLICE.md#gercek-veri) |
| Silme ve ayrılma | İşletmenin, bağlantının, kişisel verinin silinmesi | [T17, T18](../wiki/01_Project/Open_Questions.md#teknik-belirsizlikler) |

Kabul kriterleri: [PILOT-SLICE kriter 15](../PILOT-SLICE.md#faz-1-kabul), [İP-3](../ARCHITECTURE-HYPOTHESES.md#deneme-kapanis).

## 2. Teorik temel

| Kavram | Özü | Bizim için anlamı | Kaynak (okundu mu) |
|---|---|---|---|
| Başvuru denetleyicisi (reference monitor) | Erişim kuralını uygulayan mekanizma her erişimde çağrılır, dışarıdan değiştirilemez, incelenip sınanabilecek kadar küçüktür | Yetki kararı tek bir modülde toplanmalı ve bütün yollar onu çağırmalı; yollardan birinin atlaması (ör. işçi, dışa aktarım) bütün yapıyı geçersiz kılar | NIST sözlüğü (okundu) |
| Saltzer–Schroeder tasarım ilkeleri (1975) | Sekiz ilke: mekanizma ekonomisi, **güvenli varsayılan** (izin yoksa erişim yok), **tam aracılık** (her erişim her seferinde denetlenir; önbelleğe alınmış yetki, yetki değişince güncellenmeli), açık tasarım, ayrık yetki, **en az yetki**, en az ortak mekanizma, kullanılabilirlik | Varsayılan ret; her yolda yeniden denetim; önbellekteki yetkinin geçersizleşmesi ([önbellek ilkesi 4](../ARCHITECTURE-HYPOTHESES.md#onbellek-ilkeleri)); işçi ve servis rollerinde en az yetki; ortak mekanizma (paylaşımlı veritabanı) en az ortak mekanizma ilkesiyle gerilim içindedir, bu yüzden ek savunma hattı gerekir | Makale, UVA kopyası (ilkeler bölümü okundu, metnin tamamı değil) |
| Karışık vekil (confused deputy, Hardy 1988) | İki kaynaktan yetki taşıyan program, birinin isteğini ötekinin yetkisiyle yerine getirir. Kural tabanlı yamalar karmaşıklaşır (yazarın örneğinde 14 mantıksal işleç); çözüm, isteğin kendisinin yetkiyi taşıması (yetenek, capability) | İşçi ve servisler en tipik karışık vekildir: geniş veritabanı yetkisiyle çalışıp işi oluşturan kişinin verdiği işletme veya dosya adıyla iş yapar. İş, kendi işletmesini ve işlemini taşıyan değiştirilemez bir "yetki" gibi ele alınmalı; işçi başka işletmeyi seçememeli | Hardy (okundu, Chrome eklentisiyle); AWS IAM confused deputy (okundu) |
| Gizli kanal (covert channel) | Erişim denetiminin korumadığı dolaylı yollardan bilgi sızması | PostgreSQL belgesi, yabancı anahtar ve benzersizlik kontrollerinin satır güvenliğini atladığını ve bunun gizli kanal açabileceğini yazıyor; bizim testimiz planlayıcı tahminlerinde de kanal buldu (§6) | Lampson 1973 (okunamadı: TLS hatası); PostgreSQL 18 belgesi (okundu) |
| Rol tabanlı erişim (RBAC) | Kullanıcıya rol, role izin atanır; NIST modeli ANSI/INCITS 359-2004, 2012'de yenilendi | Pilot ve ilk yıllar için yeterli ve anlaşılır; ama rol sayısı patlaması ve çok kiracılı kapsamı ifade zorluğu (OWASP) yüzünden tek başına yetmez | NIST RBAC sayfası (okundu) |
| Nitelik tabanlı erişim (ABAC) | Karar, özne, nesne, işlem ve ortam niteliklerinin politikaya göre değerlendirilmesiyle verilir; karar noktası (PDP) ile uygulama noktası (PEP) ayrımı | Kanal erişimi, veri sınıfı, paket ve ileride bölge/saat koşulu nitelik gerektirir; karar ve uygulama noktası ayrımı mimarinin iskeleti | NIST SP 800-162 (yalnız özet sayfası okundu; PDF okunmadı) |
| İlişki tabanlı erişim (ReBAC, Zanzibar) | Yetki, nesneler arası ilişkilerden türetilir; Google'da trilyonlarca erişim kaydı, saniyede milyonlarca istek, p95 10 ms altı; kullanıcı eylemlerinin nedensel sırasını korur (dış tutarlılık) | Paylaşılan çalışma alanı, rapor paylaşımı, ajans erişimi ve ekip hiyerarşisi geldiğinde gerekir; pilotta gerekmez ama veri modeli ilişkiyi ifade edebilmeli. "Yetkisi kaldırılan kişi kaldırılmadan önceki içeriği görmesin" sorunu (yetki değişikliği ile içerik değişikliğinin sırası) burada doğar | Zanzibar (yalnız özet sayfası; makale gövdesi okunamadı) |
| Analiz edilebilir politika dili (Cedar) | Politika dili mantıksal olarak çözümlenebilir tasarlanmış; "yeniden düzenleme verilen izinleri değiştirdi mi" sorusu otomatik cevaplanabilir; Lean ile kanıtlanmış özellikler | Politika kodla yazılsa bile değişikliklerin izin kümesini değiştirip değiştirmediği test edilebilir olmalı (izin farkı testi) | Cedar makalesi (özet okundu) |

Sonuç: Sorunun teorik çekirdeği yeni değildir: tam aracılık, güvenli varsayılan, en az yetki, karışık vekil ve gizli kanal. Çok kiracılı SaaS'ta zorluk, bu ilkelerin tek bir sunucuda değil, API, işçi, önbellek, dosya, analitik ve ajan gibi çok sayıda yolda aynı anda tutulmasıdır.

## 3. Endüstri deneyimi

| Kurum ve kaynak | Yaklaşım | Bizim için anlamı |
|---|---|---|
| Microsoft Azure Architecture Center: kiracılık modelleri | İzolasyon ikili değil bir yelpaze; katman başına seçilir (arayüz, orta katman, veri); paylaşımlı dağıtımda kiracılar arası sızıntı riski; büyük kiracı için yatay bölme; kiracılar arası sızıntı ve gürültülü komşu testleri | Bugün paylaşımlı havuz (pool), büyük kiracı için ayrı veritabanı/şema yolu açık kalmalı |
| Azure: kimlik | Kimlik doğrulamayı dış kimlik sağlayıcıya bırakmak önerilir; **yetki (entitlement) uygulamada veya ayrı sistemde**, kimlik sağlayıcıda değil; çok kiracılı kullanıcı için açık kiracı değiştirme; iş yükü kimlikleri kiracıya bağlanmalı | Kimlik altyapısı seçimi (Faz 0) yetki modelini taşımamalı; üyelik ve izinler bizim veritabanımızda kalmalı |
| Citus (Microsoft) çok kiracılı uygulamalar | Her tabloda kiracı sütunu; birincil ve yabancı anahtarlar kiracı sütunuyla bileşik; tek makinede de satır güvenliği ve dizine yardım eder; kiracı büyüklükleri dengesiz (Zipf), büyük kiracı ayrı parçaya | Bizim bulgumuzla aynı yön: bileşik anahtar hem güvenlik (§6) hem ileride parçalama için |
| OWASP Top 10 2021 ve 2025 | Kırık erişim denetimi 2021'de 1. sıraya çıktı (uygulamaların %94'ünde bir biçimi sınandı), 2025'te de 1.; önleme: varsayılan ret, tek yerde uygulanan ve yeniden kullanılan erişim denetimi, kayıt sahipliğinin modelde zorlanması, testlerde erişim denetimi | En sık görülen ve en yüksek etkili hata sınıfı; yetki tek modülde, testler otomatik |
| OWASP API Security Top 10 2023 | API1 nesne düzeyi (BOLA), API3 özellik düzeyi (fazla veri gösterimi ve toplu atama), API5 işlev düzeyi (BFLA) yetki hataları | Üç düzey ayrı denetlenir: işlem, nesne, alan. Toplu atama (istemcinin `business_id` göndermesi) ayrıca engellenir |
| OWASP Authorization ve IDOR Cheat Sheet | Her istekte denetim; ABAC/ReBAC tercih; aranan kimlikler tahmin edilse bile korunmalı; olmayan ve yasak aynı 404 | D-031 ve İP-3 ile uyumlu |
| OWASP Multi-Tenant Security Cheat Sheet | İstemcinin gönderdiği kiracı kimliği yalnız seçicidir, üyelikle doğrulanır; satır güvenliğini atlayan rol kullanılmaz; kiracı bağlamı işleme yereldir (havuzda sızmaz); ORM filtresi yalnız ek savunma; önbellek anahtarında kiracı; kiracıya duyarlı kuyruk ve sınırlar; dosya yolunda kiracı öneki; işe alma ve ayrılma; denetim kaydı | İP-3'ün kalıpları burada bire bir var; eksik kalanlar (kuyruk, dosya, ayrılma, denetim) ADR'ye taşındı |
| OWASP ASVS 5.0 V8 | 13 gereksinim: işlev/veri/alan düzeyi kuralların belgelenmesi; yetki değişikliğinin **anında** uygulanması (8.3.2); kararın aracı servisin değil **asıl öznenin** yetkisiyle verilmesi (8.3.3); kiracılar arası denetim (8.4.1); yönetim arayüzünde çok katmanlı güvenlik (8.4.2) | 8.3.3 karışık vekil ilkesinin standart karşılığı: işçi, işi oluşturanın yetkisiyle sınırlı olmalı |
| Supabase belgesi | Açık şemadaki her tabloda satır güvenliği; politika eklemek varsayılan yetkileri kaldırmaz; görünümler genellikle `postgres` kullanıcısıyla oluşturulduğu için satır güvenliğini atlar, `security_invoker` önerilir; servis rolü `bypassrls` taşır; tanımlayıcı fonksiyonlarda sabit `search_path` | Bizim §6 bulgularımızla aynı; migration'ı süper kullanıcıyla çalıştırmamak gerekir |
| Salesforce Apex paylaşım anahtar sözcükleri | Kod, paylaşım kurallarını uygulayan (`with sharing`) veya atlayan (`without sharing`) kipte çalışır; API 67.0 ile varsayılan `with sharing` oldu (önceki sürümlerde bildirimsiz sınıf çoğu durumda kuralları atlıyordu); tetikleyiciler kuralları atlar | Güvenli varsayılan zamanla değişti: varsayılanı baştan "uygula" yapmak, sonradan değiştirmekten ucuzdur; ayrıcalıklı kod açıkça işaretlenmeli |
| Figma izin DSL'i (2024) | Tek büyük izin fonksiyonu korkulan bir koda dönüşmüş, veritabanı yükünün yaklaşık %20'si izin denetimiydi; bir hatanın "Figma'daki her dosyaya erişimi sızdırabileceği" yazılı; JSON ifade dili, TypeScript, Ruby ve Go değerlendiricileri aynı test takımıyla sınanıyor; veri yükleme politikadan ayrı | Biz de iki dilde (TS, Python) yetki uygulayacağız: tek politika tanımı ve iki dilde aynı test takımı gerekir |
| AWS IAM | Karışık vekil için müşteri başına sağlayıcının denetlediği dış kimlik (external ID) ve kaynak koşulları | Sağlayıcı webhook'u ve entegrasyon geri çağrılarında bağlantı kimliğinin bizim tarafımızdan doğrulanması |
| Stripe Organizations, Shopify organization | Ayrı işletme hesapları/mağazalar bir organizasyon altında gruplanır; konsolide pano ve rapor organizasyon düzeyinde | İzolasyon birimi işletme, organizasyon üstte gruplama katmanı (D-006 önerisi) |

**Gerçek olaylar** (her biri başka bir yolun atlanmasından):

| Olay | Ne oldu | Ders |
|---|---|---|
| ChaosDB, Azure Cosmos DB (Wiz, Ağustos 2021) | Varsayılan açık bir not defteri özelliğinden yetki yükseltme; uzun ömürlü ana anahtarlar; müşterilerin %30'undan fazlasına anahtar değiştirme bildirimi | Varsayılan açık özellik ve uzun ömürlü paylaşılan anahtar; denetim düzlemine kullanıcı kodundan erişim |
| ExtraReplica, Azure PostgreSQL (Wiz, Nisan 2022) | Yetki yükseltme + kiracıların paylaştığı ağ + sertifika adını kullanıcıya eşleyen düzenli ifadenin sonunda sabitlenmemiş `(.*)` | Kimlik eşlemesindeki küçük bir desen hatası kiracılar arası erişime dönüştü; kimlik eşleme kesin eşitlikle yapılmalı |
| Power Apps portalları (UpGuard, Ağustos 2021) | Liste akışları, tablo izinleri ayrıca açılmadıkça anonim okunabiliyordu; yaklaşık 38 milyon kayıt, 47 kuruluş; üretici önce "tasarım gereği" dedi, sonra varsayılanı değiştirdi | Güvenli olmayan varsayılan; müşterinin sızıntıyı denetleyecek erişim kaydı yoktu |
| CVE-2025-48757 (Lovable, Mayıs 2025; CVSS 9,3, üretici itiraz ediyor) | Üretilen uygulamalarda yetersiz satır güvenliği politikası; kimliği doğrulanmamış saldırgan tablolara okuma/yazma | Satır güvenliği yalnız her tabloda doğru kurulursa korur; otomatik denetim gerekir |

## 4. Başarısız veya terk edilen yöntemler

- **Yalnız uygulama filtresi:** OWASP çok kiracılı rehberi ORM filtresini yalnız ek savunma sayar; İP-3'te satır güvenliği ikinci hat olarak eklendi.
- **Güvenli olmayan varsayılan:** Power Apps ve Salesforce'un eski varsayılanı; ikisi de sonradan değiştirildi.
- **Uzun ömürlü, geniş kapsamlı anahtar:** ChaosDB.
- **Gevşek kimlik eşlemesi:** ExtraReplica'daki sabitlenmemiş düzenli ifade.
- **Tek büyük izin fonksiyonu:** Figma; değiştirilemez ve yavaş hale geldi.
- **Süper kullanıcıyla kurulan görünüm ve migration:** Supabase belgesinin uyarısı; bizim testimiz bu görünümün bütün işletmeleri döndürdüğünü gösterdi.
- **Tek sütunlu yabancı anahtar:** Bizim testimizde başka işletmenin kaydına bağlanmaya izin verdi (§6).

## 5. Seçenekler ve karşılaştırma

**Veri katmanında izolasyon** (Azure ve Citus sınıflandırmasıyla):

| Seçenek | Güç | Zayıflık | Bizimle uyum |
|---|---|---|---|
| Paylaşımlı tablo + kiracı sütunu + satır güvenliği (pool) | Tek şema, ucuz, işletme sayısıyla büyür; İP-3'te sınandı | Gizli kanallar (§6); yanlış işletme seçilirse korumaz; her tabloda doğru kurulum gerekir | Şu anki yapı; ek önlemlerle önerilen |
| İşletme başına şema | Daha güçlü ayrım; yedek ve silme kolay | Binlerce işletmede migration ve bağlantı yönetimi ağırlaşır; şemalar arası rapor zor | Büyük kiracı için gelişim yolu |
| İşletme başına veritabanı/küme (silo) | En güçlü ayrım; bölge ve anahtar ayrı | Maliyet ve işletim yükü; çapraz analiz zor | Kurumsal paket ve veri yerleşimi için gelişim yolu |
| Karma (bridge) | Çoğu işletme havuzda, büyükler silo | İki yolun da bakımı | Hedef: başlangıçta havuz, `business_id` her yerde olduğu için sonradan taşınabilir |

**Yetki kararı:**

| Seçenek | Güç | Zayıflık | Bizimle uyum |
|---|---|---|---|
| Kendi modülümüz: işlem kataloğu + roller + kaynak kapsamı (RBAC + nitelik) | Basit, hızlı, yerel; iki dilde aynı test takımıyla doğrulanabilir | İlişki ve paylaşım büyüyünce karmaşıklaşır | Faz 1 için önerilen |
| Gömülü politika motoru (Cedar, OPA/Rego) | Analiz edilebilir politika, ayrı yaşam döngüsü | Yeni teknoloji; TS ve Python bağları ayrıca incelenmeli | Tetikle değerlendirilir (§7) |
| İlişki tabanlı yetki servisi (Zanzibar türevleri: OpenFGA, SpiceDB) | Paylaşım, hiyerarşi, ajans erişimi doğal | Ayrı servis, tutarlılık yönetimi, işletim yükü | Paylaşım ve ajans erişimi geldiğinde değerlendirilir |
| Kimlik sağlayıcıda yetki | Tek yer | Azure rehberine göre önerilmez; işletme ve kanal kapsamını taşımaz | Önerilmez |

Teknoloji seçimi bu araştırmada yapılmadı; gömülü motor ve ayrı servis yalnız gelişim yolu olarak yazıldı.

## 6. Kendi deneylerimiz (7 Aralık 2026)

Ham sonuçlar ve test listesi: [services/api/README.md](../../experiments/arch-spike/services/api/README.md). Ortam: PostgreSQL 18.7, ayrı kapsayıcı, yalnız sentetik veri, İP-3 şeması. Kanıt düzeyi: *sentetik testte geçti* (11 test, 3 tekrarda aynı sonuç; iki tur bağımsız incelemenin bulguları düzeltildikten sonra; yeni denetim kuralları mutasyonla sınandı).

| # | Sınanan | Sonuç | Sonuç için anlamı |
|---|---|---|---|
| 1 | Yazma: İP-3 politikası (yalnız `USING`) yeni satırı da denetliyor mu | Evet: başka işletmeye satır eklemek ve satırı başka işletmeye taşımak reddedildi; başka işletmenin satırını silme ve güncelleme 0 satır etkiledi | Okuma politikası yazmayı da kapsıyor; ürün kodunda yazma politikaları ayrıca yazılabilir (`WITH CHECK`), ama boşluk yok |
| 2 | Tek sütunlu yabancı anahtar | A işletmesi B'nin göremediği bir kayda bağlı satır ekleyebildi | Satır güvenliği çapraz işletme bağını engellemez |
| 3 | Bileşik yabancı anahtar `(business_id, kayıt)` | Aynı deneme reddedildi | İşletme kimliğini taşıyan anahtar zorunlu |
| 4 | Varlık sızıntısı | Tek sütunlu anahtarda B'nin kaydı "kabul", olmayan kayıt "hata": A, B'de hangi kimliklerin var olduğunu öğrenir. Bileşik anahtarda ikisi aynı hata. Küresel benzersiz değer B'de varsa A'ya "zaten var" hatası; işletme kapsamlı benzersizlikte yok | Benzersizlik işletme kapsamlı olmalı; gerçekten küresel olması gerekenler (ör. aynı mağazanın iki işletmeye bağlanması) ayrıca tasarlanır |
| 5 | Görünüm | Süper kullanıcının oluşturduğu görünüm iki işletmenin de toplamını döndürdü; `security_invoker` ile yalnız A | Görünümler `security_invoker` ile; migration süper kullanıcıyla çalışmaz |
| 6 | Özet (materialized) görünüm | Satır güvenliği açılamıyor (hata 42809); verilen okuma yetkisiyle bütün işletmeler okunuyor | İşletme verisi üzerine özet görünüm yerine satır güvenlikli özet tablo |
| 7 | Sızdıran fonksiyon | Satır güvenliği, çağıranın fonksiyonundan önce uygulandı; fonksiyon B'nin hiçbir değerini görmedi. API rolü `public` şemasında fonksiyon oluşturamıyor, ama varsayılan `TEMP` yetkisiyle geçici şemada oluşturabiliyor; o fonksiyon da B'yi görmedi | Güvenlik bariyeri beklendiği gibi çalışıyor; ürün rollerinde `TEMP` yetkisi kaldırılır (en az yetki) |
| 7a | Tanımlayıcı fonksiyonda arama yolu | `search_path` sonunda `pg_temp` olmayan `SECURITY DEFINER` fonksiyon, çağıranın oluşturduğu geçici `session` tablosunu okudu ve sahte kullanıcı kimliği döndürdü (bağımsız inceleme ikinci turda buldu). İP-3'ün `resolve_session` fonksiyonu `pg_catalog, pg_temp` ve şema adıyla yazıldığı için etkilenmiyor | Tanımlayıcı fonksiyonlarda `pg_temp` en sonda ve tablo adları şemalı; ürün rollerinde `TEMP` yetkisi yok |
| 7b | `TRUNCATE` | Yetkisi verilen rol, A bağlamındayken tabloyu boşalttı; B'nin satırları da gitti | `TRUNCATE` satır güvenliğine tabi değil; işletme tablolarında sahip dışında hiçbir role verilmez (`TRIGGER`, `REFERENCES` de) |
| 8 | İstatistik | `pg_stats` korunan tabloyu gizliyor; ama `pg_class.reltuples` ve `pg_stat_user_tables.n_live_tup` bütün işletmelerin toplam satır sayısını veriyor ve `EXPLAIN` tahmini B'nin sipariş sayısını (950) ve B'nin bir değeri ne sıklıkta kullandığını ortaya çıkarıyor. Yalnız kendi SQL'ini çalıştırabilen bir rol için geçerli; sabit sorgulu HTTP yolundan erişilemez | Kullanıcının yazdığı SQL (ileride özel analiz, terminal) paylaşımlı veritabanında işletme rolüyle **çalıştırılamaz**; ayrı yürütme ortamı gerekir. Toplam hacim sızıntısı düşük önemde, kayıtlı risk |
| 9 | Üyelik tablosu | İP-3 API rolü bütün işletmelerin üyeliklerini okuyabiliyor | Bilinen İP-3 sınırının ölçülmesi; ürün kodunda üyelik, oturum gibi tanımlayıcı fonksiyonla çözülür |
| 10 | Şema denetimi | Katalogdan okuyan denetim bütün kullanıcı şemalarında şunları buldu: satır güvenliği zorlanmamış tablo, politikasız tablo, işletmeye bağlanmamış veya ikinci izin veren politika (`using (true)` gibi), süper kullanıcı sahipli işletme tablosu, sahip rolüne doğrudan veya grup üzerinden üye giriş rolü, satır güvenliğini atlayan yetki, işletmeyi eşlemeyen yabancı anahtar (çapraz eşleme dahil), işletmesiz benzersizlik (`INCLUDE` sütunu sayılmaz), sahip yetkisiyle çalışan görünüm, görünüm zinciri üzerinden de özet görünüm, `search_path` sonunda `pg_temp` olmayan veya süper kullanıcı sahipli tanımlayıcı fonksiyon. Politika denetimi yalnız onaylı biçimleri kabul eder (işletme eşitliği, ters sıra, alt sorgu; ek koşul kısıtlayıcı politikayla). Düzeltilince raporlamadı. İP-3 şeması süper kullanıcı olmayan sahiple kurulunca tek boşluk `membership` (bilinen sınır); İP-3'ün kendi testinde migration süper kullanıcıyla çalıştığı için ayrıca sahip uyarısı çıkar | Ürün kodunda CI'da çalışacak bir denetimin örneği. Yapısal boşlukları bulur; politikanın anlamca doğru olduğunu kanıtlamaz |

Sınanmayanlar: işçi ve kuyruk yolunda izolasyon (İP-4'te iş yükündeki işletme ile işin işletmesinin eşitliği sınandı), önbellek, dosya, kişiler arası paylaşım, zamanlama yan kanalları, yük altında davranış.

## 7. Kararlar ve açık konular

- Mimari, alternatifler, karar sınırları ve gelişim yolları: [ADR](../ARCHITECTURE-HYPOTHESES.md#adr-yetki-izolasyon).
- Kararlar: [D-006 ve D-034](../DECISION-REGISTER.md#onaylı-kararlar) (7 Aralık 2026 kullanıcı onayı).
- Açık kayıt: [T4](../wiki/01_Project/Open_Questions.md#teknik-belirsizlikler).

## 8. Kaynak kaydı

Erişim tarihi: 6–7 Aralık 2026. Yol: doğrudan (web-fetch), aksi yazılmışsa Chrome eklentisi.

| Kaynak | Yayıncı, tarih, sürüm | Erişim | Kanıt sınıfı | Ne gösterir | Sınırı |
|---|---|---|---|---|---|
| [PostgreSQL 18: Row Security Policies](https://www.postgresql.org/docs/18/ddl-rowsecurity.html) | PostgreSQL, 18 | Doğrudan | Resmî teknik belge | Bütünlük kontrolleri satır güvenliğini atlar; gizli kanal uyarısı; süper kullanıcı ve `BYPASSRLS` atlar; sahip `FORCE` ile tabi olur | Görünümlerden söz etmiyor |
| [PostgreSQL 18: CREATE VIEW](https://www.postgresql.org/docs/18/sql-createview.html) | PostgreSQL, 18 | Doğrudan | Resmî teknik belge | Görünüm varsayılan olarak sahibin yetkisi ve politikalarıyla çalışır; `security_invoker` çağıranınkini uygular | Özet görünümleri kapsamıyor |
| [PostgreSQL 18: CREATE MATERIALIZED VIEW](https://www.postgresql.org/docs/18/sql-creatematerializedview.html), ALTER TABLE | PostgreSQL, 18 | Doğrudan | Resmî teknik belge | Özet görünümde satır güvenliği hakkında bir şey yazmıyor | Davranış bizim testimizle (42809) gösterildi |
| [NIST glossary: reference monitor](https://csrc.nist.gov/glossary/term/reference_monitor) | NIST (SP 800-53 Rev. 5'e dayanır) | Doğrudan | Resmî standart | Her zaman çağrılır, değiştirilemez, sınanabilir | — |
| [Saltzer & Schroeder, The Protection of Information in Computer Systems](https://www.cs.virginia.edu/~evans/cs551/saltzer/) | IEEE / CACM 1974–75 (UVA kopyası) | Doğrudan | Bilimsel yayın | Sekiz tasarım ilkesi | Metnin yaklaşık beşte biri okundu (ilkeler dahil) |
| [Hardy, The Confused Deputy](http://cap-lore.com/CapTheory/ConfusedDeputy.html) | Operating Systems Review 22(4), 1988 | Chrome eklentisi (doğrudan erişim 403) | Bilimsel yayın | Karışık vekil sorunu ve yetenek çözümü | Tam okundu |
| Lampson, A Note on the Confinement Problem (ACM 1973) | ACM | **Okunamadı** (TLS hatası) | — | — | Kanıt olarak kullanılmadı |
| [NIST RBAC projesi](https://csrc.nist.gov/projects/role-based-access-control) | NIST, arşiv, güncelleme Mart 2026 | Doğrudan | Resmî standart | ANSI/INCITS 359-2004 ve 2012 | Rol hiyerarşisi ayrıntıları sayfada yok |
| [NIST SP 800-162 ABAC](https://csrc.nist.gov/pubs/sp/800/162/upd2/final) | NIST, Ocak 2014 (2019 güncellemesi) | Doğrudan | Resmî standart | ABAC tanımı | Yalnız özet sayfası; PDP/PEP tanımları PDF'te, okunmadı |
| [Zanzibar](https://www.usenix.org/conference/atc19/presentation/pang) | Google, USENIX ATC 2019 | Doğrudan (özet) | Bilimsel yayın | Ölçek, gecikme, dış tutarlılık | Makale gövdesi okunamadı (PDF metni çıkmadı); "yeni düşman" ayrıntısı doğrulanmadı |
| [Cedar](https://arxiv.org/abs/2403.04651) | arXiv 2403.04651 v2, Mart 2024 | Doğrudan | Bilimsel yayın | Analiz edilebilir politika, Lean kanıtları | Yalnız özet |
| [Azure: Tenancy models](https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/tenancy-models) | Microsoft, güncelleme Kasım 2026 | Doğrudan | Resmî teknik belge | İzolasyon yelpazesi, testler | — |
| [Azure: Identity in multitenant solutions](https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/identity) | Microsoft, güncelleme Kasım 2026 | Doğrudan | Resmî teknik belge | Yetki uygulamada, kiracı değiştirme, iş yükü kimliği | — |
| [Citus: Multi-tenant applications](https://docs.citusdata.com/en/stable/use_cases/multi_tenant.html) | Citus 13.0.1 | Doğrudan | Resmî teknik belge | Kiracı sütunu ve bileşik anahtarlar | Ölçek iddiaları üretici belgesi |
| [AWS IAM: confused deputy](https://docs.aws.amazon.com/IAM/latest/UserGuide/confused-deputy.html) | AWS | Doğrudan | Resmî teknik belge | Dış kimlik, kaynak koşulları | — |
| AWS SaaS Tenant Isolation Strategies; AWS SaaS Lens güvenlik bölümü; AWS RLS blog yazısı | AWS | **Okunamadı** (doğrudan erişimde yalnız giriş ve gezinme metni; iki tarayıcıda site güvenlik kısıtıyla engelli) | — | — | Kanıt olarak kullanılmadı |
| [OWASP Top 10 2021 A01](https://owasp.org/Top10/A01_2021-Broken_Access_Control/), [2025](https://owasp.org/Top10/2025/) | OWASP | Doğrudan | Bağımsız inceleme (veri tabanlı sıralama) | 1. sıra, önleme listesi | — |
| [OWASP API Security Top 10 2023](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/) (API1, API3, API5) | OWASP 2023 | Doğrudan | Bağımsız inceleme | Nesne, özellik, işlev düzeyi hatalar | — |
| [OWASP Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [Multi-Tenant Security](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html), [IDOR Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html) | OWASP, tarihsiz | Doğrudan | Bağımsız rehber | Kalıplar ve test önerileri | Tarih yok |
| [OWASP ASVS 5.0 V8](https://github.com/OWASP/ASVS/blob/master/5.0/en/0x17-V8-Authorization.md) | OWASP ASVS 5.0 | Doğrudan | Resmî standart (topluluk) | 13 yetki gereksinimi | — |
| [Supabase: Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) | Supabase, tarihsiz | Doğrudan | Resmî teknik belge | Görünüm ve servis rolü atlaması, varsayılan yetkiler | — |
| [Salesforce Apex sharing keywords](https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_classes_keywords_sharing.htm) | Salesforce, API 67.0 | Chrome eklentisi (doğrudan 403) | Resmî teknik belge | Varsayılan paylaşım kipi ve değişimi | — |
| [Figma permissions DSL](https://www.figma.com/blog/how-we-rolled-out-our-own-permissions-dsl-at-figma/) | Figma, Mart 2024 | Doğrudan | Resmî mühendislik yazısı | Tek fonksiyondan DSL'e geçiş, üç dilde aynı test takımı | Kısmi; yaygınlaştırma doğrulaması okunmadı |
| Airbnb Himeji | Airbnb | **Okunamadı** (403) | — | — | — |
| [Wiz ChaosDB](https://www.wiz.io/blog/chaosdb-how-we-hacked-thousands-of-azure-customers-databases), [ExtraReplica](https://www.wiz.io/blog/wiz-research-discovers-extrareplica-cross-account-database-vulnerability-in-azure-postgresql) | Wiz, Ağustos 2021, Nisan 2022 | Doğrudan | Bağımsız inceleme | Olayın kök nedeni | Araştırmacının anlatımı |
| [UpGuard Power Apps](https://www.upguard.com/breaches/power-apps) | UpGuard, Ağustos 2021 | Doğrudan | Bağımsız inceleme | Güvensiz varsayılan | — |
| [CVE-2025-48757](https://cveawg.mitre.org/api/cve/CVE-2025-48757) | MITRE CVE kaydı, Mayıs 2025 | Chrome eklentisi (NVD sayfası boş döndü) | Resmî kayıt | Yetersiz satır güvenliği, CVSS 9,3, üretici itirazı | Kayıt metni |
| [Stripe Organizations](https://docs.stripe.com/get-started/account/orgs), [Shopify organization](https://help.shopify.com/en/manual/organization-settings) | Stripe, Shopify; tarihsiz | Doğrudan | Resmî teknik belge | Organizasyonun ayrı hesapları gruplaması | Danışman erişimi ayrıntısı okunmadı; Xero okunamadı (boş sayfa) |

## Güncelleme geçmişi

| Tarih | Değişiklik |
|---|---|
| 7 Aralık 2026 | Not açıldı: teori, endüstri, olaylar, seçenekler, 11 sentetik testle deney sonuçları. Aynı gün D-006 ve D-034 onaylandı |
