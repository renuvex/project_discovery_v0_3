# Mağaza sitesi davranış ölçümü

[Bilgi kütüphanesi](../INDEX.md#bilgi-kutuphanesi) · [Araştırma ve karar standardı](../RESEARCH-AND-DECISION-STANDARD.md) · [Açık soru T22](../wiki/01_Project/Open_Questions.md#teknik-belirsizlikler)

> **Belge kartı** · Durum: araştırma notu ([sözlük](../INDEX.md#belge-durumu)); karar değildir · Son güncelleme: 18 Aralık 2026 · Araştırma derinliği: hafif (ön değerlendirme)

Bu not, kullanıcının 18 Aralık 2026'da gündeme getirdiği fikri kaydeder: müşterinin mağaza sitesine Google Tag Manager ile veya doğrudan eklenen **kendi izleme kodumuz**. Geliştirme, kapsam veya teslim tarihi onayı değildir. Kendi web sitemizin ölçümü ayrı konudur ([PUBLIC-SITE-READINESS](../platform/PUBLIC-SITE-READINESS.md#olay-sozlugu)).

## 1. Problem ve kullanım alanları

Sipariş verisi **ne satıldığını** gösterir; ziyaretçinin siteye nereden geldiğini, neye baktığını ve nerede vazgeçtiğini göstermez. Bu bilgi şu alanlarda işe yarar:

- reklam kaynağından siparişe ve kâra giden yolun incelenmesi;
- dönüşüm hunisi ve sepeti terk etme;
- simülasyonlara gerçek davranış girdisi ([simülasyon yaşam döngüsü](../discovery/CUSTOM-ANALYTICS-AND-SIMULATION.md#5-simülasyon-yaşam-döngüsü));
- sürtünme sinyalleri ([yetenek boşluğu analizi](../discovery/PRODUCT-CAPABILITY-GAP-ANALYSIS.md): "Kendi takip SDK'sı ayrı karar" sınırı geçerlidir).

Fikri doğuran sorun, hazır araçların veri çıkışındaki sınırlardır:

| Araç | Veri çıkışı | Sınır |
|---|---|---|
| Microsoft Clarity, Data Export API | Pano özeti; en fazla 3 kırılım | Proje başına günde 10 istek; yalnız son 1–3 gün; yanıt en fazla 1.000 satır, sayfalama yok. API belgesinde oturum kaydı veya tek tek ziyaret dışa aktarımı yok |
| Google Analytics, Data API | Rapor | Standart mülkte günde 200.000, saatte 40.000 jeton; proje başına saatte 14.000 jeton; aynı anda 10 istek |
| Google Analytics, BigQuery aktarımı | Ham olaylar | Standart mülkte günlük aktarım 1 milyon olay; akış aktarımında hacim sınırı yok ama eksik veri olabilir ve ücretlidir. Bağlantıdan sonraki veriyi verir; BigQuery hesabı ve maliyeti müşteride veya bizde olur (açık konu) |

## 2. Teorik temel

Bu bölüm henüz kaynak okunarak yazılmadı. Geliştirme gündeme gelirse okunacak konular: oturum tanımı, bot ayıklama, en az bir kez teslimde tekilleştirme, eksik veri yanlılığı, atıf yöntemleri ve nedensel çıkarım.

Şimdiden geçerli ilke: gözlenen davranış verisi tek başına neden-sonuç kanıtlamaz. Simülasyona girdi olur; etkinin doğrulanması kontrollü deney ister.

## 3. Endüstri deneyimi (18 Aralık 2026)

- **PostHog** (üretici belgesi, yalnız arama özeti): oturum kayıtlarını nesne depolamada, özetlerini ClickHouse'ta tutar. Kendi sunucusunda çalışan sürümü düşük hacim için önerir.
- **rrweb** (kaynak deposu, lisans dosyası okundu): oturum kaydı için MIT lisanslı kütüphane. Isı haritası veya oturum kaydı gerekirse sıfırdan yazmak gerekmeyebilir.

Üretim ölçeği ve maliyeti için doğrudan okunmuş bir kaynak henüz yok: **kanıt eksikliği**.

## 4. Bilinen sınırlar ve riskler

- **Veri her zaman eksiktir.** Rıza vermeyen, engelleyici kullanan veya JavaScript çalıştırmayan ziyaretçi görünmez. Safari, JavaScript ile yazılan çerezleri ve diğer tarayıcı depolarını siteyle 7 gün etkileşim olmazsa siler; alan adı yönlendirmesiyle (CNAME) üçüncü tarafa bağlanan çerezleri de 7 günle sınırlar.
- **Finansal doğruluk:** Gelir, sipariş ve kâr yalnız satış altyapısından gelir. İzleme verisi bunların yerine geçmez; eksik ölçüm sıfır sayılmaz.
- **Olay sayımı:** Aynı satın alma, Google Analytics ve kendi kodumuzdan iki kez gelebilir; ayrı gelir veya sipariş sayılmaz. Ortak olay kimliği gerekir ([pazarlama entegrasyon ilkeleri](../platform/tooling/MARKETING-AND-CUSTOMER-TOOLS.md#3712-pazarlama-entegrasyon-ilkeleri)).
- **Müşterinin sitesinde kod çalıştırma:** Hatalı veya ele geçirilmiş kod bütün müşteri mağazalarını etkiler. Sürüm sabitleme, aşamalı yayın, anında kapatma ve site hızı bütçesi ilk sürümden önce tasarlanır.
- **Herkese açık uç nokta:** Koddaki mağaza kimliği gizli değildir; sahte olay gönderilebilir. Hız sınırı, alan adı denetimi ve bot ayıklama gerekir. Gelen olay hiçbir zaman yetki veya finansal kayıt kanıtı sayılmaz.

<a id="riza"></a>
### Kişisel veri ve rıza (hukukçu doğrulaması gerekir)

KVKK *Çerez Uygulamaları Hakkında Rehber* (Temmuz 2025) bölümlerinden okunanlar:

| Konu | Rehberde yazan | Bizim için anlamı |
|---|---|---|
| Birinci taraf analitik çerez (§5.9) | Açık rıza dışındaki şartlarla kullanılabilecek senaryolar arasında sayılıyor. Koşullar: yalnız anonim istatistik, siteler arası takip yok, ölçülü veri (ör. IP maskeleme), makul çerez ömrü, verinin üçüncü taraflara iletilmemesi | Basit ziyaret sayımı için rızasız bir yol **olabilir** |
| Davranışsal reklam çerezi (§6.2) | Açık rıza gerekir; pazar analizi ve ürün geliştirme gibi reklamla ilgili amaçlar da dahil | Reklam takibi rızasız yapılamaz |
| Üçüncü taraf çerez (§7.4) | Site sahibi ve üçüncü taraf, bilgilendirme ve rızadan birlikte yükümlü | Müşteri sözleşmesinde görev paylaşımı yazılmalı |
| Yurt dışına aktarım (§8) | Yeterlilik kararı veya uygun güvence arar | Sunucu yeri seçimini etkiler |
| Piksel, parmak izi, local storage (§1.2) | Rehber bu teknolojiler için yönlendirme **yapmıyor** | Çerez yerine local storage kullanmak "izin gerekmez" demek değildir |

**Önemli sonuç (çıkarım):** Asıl istediğimiz değer, ziyareti siparişe ve müşteriye bağlamaktır. Bu artık anonim istatistik değildir; §5.9'daki yol büyük olasılıkla uygulanmaz. Bu yüzden çalışma varsayımı: **rıza verilmeden ziyaret ve sipariş eşleştirmesi yapılmaz.** Bizim üçüncü taraf mı, veri işleyen mi sayılacağımız da açıktır.

Ayrıca: Clarity'nin kendi belgesi, 18 yaş altını hedefleyen sitelerde kullanılmamasını ve Avrupa Ekonomik Alanı, Birleşik Krallık ve İsviçre'de çerezden önce açık rıza alınmasını ister.

## 5. Adaylar ve ön değerlendirme

| Seçenek | Güçlü yanı | Zayıf yanı |
|---|---|---|
| A. Yalnız Google Analytics bağlantısı | Müşteri zaten kullanıyor olabilir; site koduna dokunulmaz | Kota, modelleme, siparişle zayıf eşleşme |
| B. Google Analytics ham olayları (BigQuery) | Olay düzeyinde veri; kendi izleme kodumuz gerekmez | Kurulum ve maliyet; günlük sınır |
| C. Kendi küçük olay kodumuz | Siparişle eşleşme ve alan tanımı bizde | Bakım, rıza, güvenlik ve veri hacmi sorumluluğu bizde |
| D. Hazır açık kaynak aracı çalıştırmak (ör. PostHog, Matomo, Snowplow) | Hızlı başlangıç | İşletim yükü, lisans ve işletme izolasyonu incelenmedi |
| E. Clarity'nin tam benzerini yapmak | Tam denetim | En yüksek maliyet ve gizlilik riski; ayırt edici değeri düşük |

**Öneri (karar değil):** E yapılmaz. Sıra: önce ikas kârlılık pilotu, sonra A (gerekirse B), ardından tek mağazada C'nin 6–8 olaylık küçük denemesi. Isı haritası ve oturum kaydı isteyen müşteride Clarity yanında çalışmaya devam eder. Isı haritası ve oturum kaydı ancak [ayrı gizlilik değerlendirmesinden](../ARCHITECTURE-HYPOTHESES.md#yuzeyler-ve-operasyon) sonra ele alınır.

**Denemede aday olaylar:** sayfa görüntüleme, ürün görüntüleme, sepete ekleme, sepetten çıkarma, ödemeye başlama, satın alma, site içi arama, kampanya kaynağı. Alan adları ve tanımları yazılmadı.

**Mimari etkisi:** Temel mimari değişmez. Yüksek hacimli site olaylarının iş kuyruğundan geçmeyip ayrı bir alım hattına gitmesi zaten tasarımda var ([ADR ayrım tablosu](../ARCHITECTURE-HYPOTHESES.md#adr-is-kuyrugu)). Eklenecekler: olay alım uç noktası, ham olay deposu, özet tablolar, rıza durumu ve silme akışı. Özel bir analitik veritabanına ancak ölçülen hacim gerektirirse geçilir.

**Kurulum yolu:** ikas, Tag Manager kapsayıcı kimliğini panelden kabul ediyor (Satış Kanalı → Eklentiler). Bu, kodumuzun Tag Manager ile eklenebileceğini gösterir; denenmedi.

## 6. Kendi deneylerimiz

Yok. Hiçbir kod yazılmadı, hiçbir mağazaya izleme kodu eklenmedi. **Test edilmedi.**

## 7. Kararlar ve açık konular

Bağlı kararlar: [D-016, D-017](../DECISION-REGISTER.md#onaylı-kararlar) (keşif kapsamı; bu yeteneğin onayı değildir).

Açık konular ([T22](../wiki/01_Project/Open_Questions.md#teknik-belirsizlikler)):

1. ikas uygulaması kodu siteye kendisi ekleyebilir mi; kod ödeme ve teşekkür sayfasında çalışır mı?
2. Satın alma olayı ikas siparişiyle hangi alan üzerinden güvenle eşleşir?
3. ikas'ın rıza penceresi, rıza durumunu kodumuza iletir mi?
4. Veri işleyen veya üçüncü taraf rolümüz, saklama süresi, sunucu yeri ve silme yükümlülüğü (hukukçu).
5. Pilot mağazada günlük olay hacmi ve depolama maliyeti.
6. Müşterilerin kaçı Google Analytics kullanıyor; A seçeneği ihtiyacın ne kadarını karşılıyor?

**Yeniden değerlendirme tetiği:** pilotun kârlılık sonucu doğrulandığında ve en az bir pilot müşteri, A seçeneğiyle yanıtlanamayan somut bir davranış sorusu getirdiğinde.

## 8. Kaynak kaydı

| Kaynak | Yayıncı, tarih, sürüm | Erişim (tarih, yol) | Kanıt sınıfı | Ne gösterir | Sınırı |
|---|---|---|---|---|---|
| [Clarity Data Export API](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-data-export-api) | Microsoft | 18 Aralık 2026, okundu | Resmî teknik belge | İstek, gün ve satır sınırları | Bizim hesabımızla denenmedi |
| [Clarity sık sorulanlar](https://learn.microsoft.com/en-us/clarity/faq) | Microsoft | 18 Aralık 2026, ilk bölümü okundu | Resmî teknik belge | Yaş ve rıza koşulları | Sayfanın tamamı okunmadı |
| [Analytics Data API kotaları](https://developers.google.com/analytics/devguides/reporting/data/v1/quotas) | Google | 18 Aralık 2026, ilk bölümü okundu (Türkçe makine çevirisi) | Resmî teknik belge | Jeton ve eşzamanlılık sınırları | Bir isteğin kaç jeton tuttuğu ölçülmedi |
| [BigQuery aktarımı](https://support.google.com/analytics/answer/9358801?hl=en) | Google | 18 Aralık 2026, ilk bölümü okundu | Resmî teknik belge | Ham olay aktarımı ve günlük sınır | Maliyet hesaplanmadı |
| [ikas ve Tag Manager](https://support.ikas.com/what-is-google-tag-manager-and-how-is-it-connected-to-ikas) | ikas | 18 Aralık 2026, okundu | Resmî teknik belge | Tag Manager'ın panelden bağlandığı | Ödeme sayfasını anlatmıyor; mağazada denenmedi |
| [Çerez Uygulamaları Hakkında Rehber](https://kvkk.gov.tr/Icerik/7353/Cerez-Uygulamalari-Hakkinda-Rehber) | KVKK, Yayın No 69, Temmuz 2025 | 18 Aralık 2026; §1, §2.2.3, §5.8–5.10, §6.2, §7.4 ve §7 ile §8'in başı okundu | Resmî kurum rehberi (yol gösterici) | Rıza gereken ve gerekmeyen senaryolar | Tamamı okunmadı; hukuk görüşü değildir |
| [WebKit izleme önleme](https://webkit.org/tracking-prevention/) | WebKit (Apple) | 18 Aralık 2026, ilgili bölümler okundu | Resmî teknik belge | 7 günlük depolama sınırları | Yalnız Safari/WebKit |
| [rrweb lisansı](https://raw.githubusercontent.com/rrweb-io/rrweb/HEAD/LICENSE) | rrweb | 18 Aralık 2026, okundu | Kaynak kod | MIT lisansı | Bakım durumu ve güvenliği incelenmedi |
| [PostHog oturum kaydı mimarisi](https://posthog.com/handbook/engineering/session-replay/session-replay-architecture) | PostHog | 18 Aralık 2026, **yalnız arama özeti** | Üretici belgesi | Kayıtların nesne depolamada tutulduğu | Sayfa açılıp okunmadı; karar dayanağı olamaz |

## Güncelleme geçmişi

| Tarih | Değişiklik |
|---|---|
| 18 Aralık 2026 | Not açıldı: kullanıcının kendi izleme kodu fikri, ön değerlendirme ve açık konular |
