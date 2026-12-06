# Backend, performans, operasyon ve güvenlik

> Foundation v0.2 inceleme taslağı, §9–12

[Konu haritası](../PLATFORM_FOUNDATION.md#konu-haritasi) · [Göreve göre okuma](../../INDEX.md#goreve-gore-okuma)

## 9. Backend temel mimari gereksinimleri

Bu bölüm veri ambarı veya milyarlarca kayıt mimarisi değildir. Kullanıcı, workspace ve çalışma nesnelerinin güvenli ve tutarlı yaşam döngüsünü tanımlar.

### 9.1. Temel domain modülleri

Backend'de aşağıdaki sorumluluklar açık modül sınırlarına sahip olmalıdır. Başlangıçta modüler monolit veya servis mimarisi seçilebilir; önemli olan sınırların korunmasıdır.

1. **Identity & Membership:** Kullanıcı kimliği, organizasyon üyeliği, rol ve oturum ilişkileri.
2. **Authorization / Policy:** Kaynak bazlı erişim kararı ve yetki kontrolü.
3. **Workspace Management:** Workspace oluşturma, listeleme, paylaşım, arşivleme ve silme.
4. **Workspace Layout & Preferences:** Kişisel/ortak yerleşim ve tercihlerin saklanması.
5. **Artifact Management:** Rapor, sorgu, formül, simülasyon ve diğer iş nesnelerinin sahipliği/sürümü.
6. **Revision & Recovery:** Revizyonlar, kurtarma noktaları ve değişiklik geçmişi.
7. **Import/Export Jobs:** Şema, şablon, yükleme, doğrulama, aktarım ve dışa aktarma işleri.
8. **Localization Metadata:** Desteklenen locale, format ve kullanıcı/organizasyon tercihleri.
9. **Audit & Activity:** Güvenlik ve önemli kullanıcı/işlem olaylarının denetim izi.
10. **Notifications & Job Status:** Uzun süren işler ve kullanıcıya durum bildirimleri.

### 9.2. API ve kalıcılık ilkeleri

- **MUST:** İstemciden gelen `organizationId`, `workspaceId`, `ownerId` gibi alanlar tek başına yetki kanıtı kabul edilmemelidir. Sunucu oturumdaki kimlikle ilişkiyi doğrulamalıdır.
- **MUST:** Her API uç noktası hangi kaynak kapsamına eriştiğini ve hangi politika kontrolünü yaptığını tanımlamalıdır.
- **MUST:** Kalıcı şemalar sürümlenmeli; değişiklikler migration ve geriye dönük uyumluluk planı içermelidir.
- **MUST:** Kaydetme/güncelleme işlemleri eşzamanlı düzenlemelerde kayıp güncellemeyi önlemelidir.
- **SHOULD:** HTTP API'lerinde kaynak sürümünü kontrol etmek için ETag/If-Match benzeri koşullu istek yaklaşımı değerlendirilmelidir.
- **MUST:** Uzun süren import/export ve benzeri operasyonlar job kaydı, durum, ilerleme, hata ve iptal politikasına sahip olmalıdır.
- **MUST:** Arka plan işleri de kullanıcı isteğiyle aynı tenant/workspace yetki kapsamını korumalıdır.
- **MUST:** Audit kayıtları kullanıcı, organizasyon, kaynak, eylem, zaman ve sonuç bilgisini içermeli; hassas sırları veya gereksiz kişisel veriyi loglamamalıdır.

### 9.3. Asgari kavramsal veri nesneleri

İlk veri modeli tasarımında aşağıdaki nesneler düşünülmelidir (isimler uygulama sırasında değişebilir):

- `Organization`
- `User`
- `OrganizationMembership`
- `Workspace`
- `WorkspaceMembership` veya workspace policy bağlantısı
- `WorkspaceLayout`
- `UserPreference`
- `WorkspaceView`
- `Artifact`
- `ArtifactRevision`
- `ImportTemplate`
- `ImportSchema`
- `ImportJob`
- `ExportJob`
- `AuditEvent`
- `UserShortcutPreference`

Bunların tamamının ilk sürümde ayrı tablo/servis olması şart değildir. Ancak sahiplik, scope, sürüm ve ilişki davranışları başlangıçta kararlaştırılmalıdır.

---

## 10. Performans mühendisliği — sayısal hedefler TBD

Ölçüm yöntemleri, yük profilleri ve başlangıç hedefi önerileri [Performans Mühendisliği Standardı taslağında](../PERFORMANCE_ENGINEERING_STANDARD.md) tutulur. Onaylı sayısal hedefler, kapasite ve maliyet sınırları, temsilî senaryolar ölçüldükten sonra [D-005](../../DECISION-REGISTER.md) kapsamında değerlendirilecektir.

Ancak performans gereksinimi sonradan düşünülecek bir konu değildir:

- **MUST:** Her yeni özellik için kullanıcı tarafından algılanan gecikme ve kaynak tüketimi etkisi tasarım aşamasında değerlendirilmelidir.
- **MUST:** Her kritik kullanıcı akışının ölçülecek performans göstergeleri tanımlanmalıdır.
- **MUST:** Ölçüm yöntemi, test verisi/ortamı, eşzamanlılık koşulu ve kabul eşiği belirlenmeden sayısal performans iddiası yazılmamalıdır.
- **SHOULD:** Kontrollü laboratuvar ölçümleri ile gerçek kullanıcı ölçümleri ayrı yorumlanmalı ve hedefler temsilî cihaz, ağ ve kullanıcı senaryolarıyla değerlendirilmelidir.
- **SHOULD:** Özellik bazında başlangıç ölçümü (baseline), regresyon testi ve üretim gözlemi bulunmalıdır.

Ölçülebilecek alanlar (değerler henüz TBD):

| Alan | Sonradan tanımlanacak ölçüt örnekleri |
|---|---|
| Uygulama başlangıcı | İlk anlamlı içerik ve etkileşime hazır olma süresi |
| Workspace geçişi | Workspace'in kullanılabilir hale gelme süresi |
| Panel/sekme etkileşimi | Etkileşim gecikmesi ve render maliyeti |
| Otomatik kaydetme | Değişiklikten sunucu onayına kadar süre; başarısızlık oranı |
| Import/export | Dosya boyutuna göre süre, bellek kullanımı ve hata oranı |
| Büyük tablolar/grafikler | Kaydırma/etkileşim akıcılığı, bellek ve render yükü |
| API ve iş akışları | p50/p95/p99 gecikme, hata oranı ve kuyruk bekleme süresi |

---

## 11. Gözlemlenebilirlik, hata ve kullanıcıya geri bildirim

- Her uzun işlem kullanıcıya durum ve ilerleme sağlamalıdır.
- Başarılı, başarısız, iptal edilmiş ve kısmi tamamlanmış işler birbirinden ayırt edilmelidir.
- Kullanıcıya gösterilen hata mesajı ne olduğunu ve mümkünse bir sonraki adımı açıklamalıdır.
- İç hata detayları, stack trace veya hassas veri doğrudan kullanıcıya gösterilmemelidir.
- Log, metric ve trace korelasyonu için request/job correlation ID kullanılmalıdır.
- Kullanıcı davranışı analitiği toplanıyorsa amaç, kapsam, saklama ve erişim politikası tanımlanmalıdır.
- Audit trail ile ürün analitiği aynı kayıt türü olarak kullanılmamalıdır: audit güvenlik/hesap verebilirlik, ürün analitiği kullanım/iyileştirme amacı taşır.

### 11.1. Bildirim ve uzun işlem takibi yaklaşımı

İçe aktarım, geçmiş veri yükleme, dışa aktarım ve yeniden hesaplama gibi işler için kullanıcı işin kapsamına ve sonucuna yeniden ulaşabilmelidir. Sayfadan ayrılmak ile işi iptal etmek ayrı eylemlerdir. İş kimliği, işletme/kanal ve dönem, bekleyen/çalışan/tamamlanan/kısmi/hatalı/iptal durumu ile doğrulanabilir ilerleme gösterilir. Toplamı bilinmeyen iş için kesin yüzde üretilmez. Sonuca ve hatalı kayıtlara geçiş güncel yetkiyle doğrulanır.

Bildirim okundu veya kapatıldı işlemleri işin sonucunu değiştirmez. İptal ve yeniden deneme seçenekleri yalnız ilgili iş türü desteklediğinde ve kullanıcı yetkili olduğunda sunulur. Kısmi tamamlanmış kayıtlar korunur, tekrar işleme çift finansal etki oluşturmaz. [Geçmiş aktarım akışı](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#101-i̇ki-ayrı-başlangıç-ve-isteğe-bağlı-geçmiş-işi)

PatternFly'ın sayfadan ayrılmadan bildirim yönetimi bir referanstır. İş takip alanının yerleşimi, tasarımı ve araç seçimi açıktır. [PatternFly Notification drawer](https://www.patternfly.org/components/notification-drawer/design-guidelines/) · [UX-008 etki kaydı](FEATURE-IMPACT-RECORDS.md#137-uiux-mekanizmalarının-etki-kayıtları)

### 11.2. Bildirim türleri ve ortak katman yönetimi

**Kullanıcı kararı — 3 Aralık 2026.** Bildirimler ve açılır katmanlar, özellik sayısı büyürken birbirlerini ve kullanıcının çalıştığı kontrolleri kapatmayacak ortak bir sözleşmeyle yönetilir. Kesin konum, tasarım, görünür mesaj sayısı, süreler ve kütüphane seçimi açıktır; sağ alt veya üst orta zorunlu varsayılmaz. Bu kurallar yeni ve özel bileşenlere de uygulanır. İzlenebilirlik: [UX-013](FEATURE-IMPACT-RECORDS.md#137-uiux-mekanizmalarının-etki-kayıtları).

| Mesaj / ihtiyaç | Kullanılacak yüzey ve davranış |
|---|---|
| Kısa işlem sonucu | Toast/snackbar uygun olabilir; odağı almaz. Başarı yalnız ilgili işlem doğrulandığında gösterilir. |
| Otomatik taslak kaydı | Editör/kaydetme alanında durum; her tuş veya arka plan kaydı genel toast üretmez. Yerel koruma, sunucu taslağı ve finansal uygulama ayrılır. |
| Giriş doğrulama hatası | İlgili alan yanında açıklama, gerektiğinde form hata özeti; yalnız geçici toast'a bırakılmaz. |
| Kaydedilemeyen çalışma, bağlantı veya rapor yeterliliği sorunu | İlgili bölümde görünür kalan durum ve mümkün çözüm. Uyarıyı kapatmak alttaki sorunu çözmüş sayılmaz. |
| Kullanıcının kararını gerektiren veri kaybı/işlem onayı | Uygun dialog/alertdialog; açık seçenekler ve klavye/odak yönetimi. Yenileme/sekme kapatma için tarayıcı sınırları §6.4.1'e tabidir. |
| Uzun işlem ve kısmi sonuç | §11.1 iş takip alanında kalıcı ulaşılabilir durum; gerekli sonuç bildirimi oraya bağlantı verir. Her ilerleme olayı toast oluşturmaz. |

- **Yerleşim ve katman sözleşmesi.** Uygulama kabuğu bildirim bölgelerini; üst bar, yapışkan tablo başlığı/altlığı, menü/popover, tooltip, yan panel, modal ve ekran klavyesiyle ilişkilerini tanımlar. Katman sırası, sahip yüzey, kapatma ve odak kapsamı merkezi yönetilir; her bileşenin bağımsız z-index artırması çözüm sayılmaz. Tarayıcının top-layer/modal davranışı ve portal yerleşimi seçilen araçta doğrulanır. Kendi bileşenlerimizin etkileşimli kontrolleri ve odak göstergesi örtülmemeli; gereken yerde ayrılmış alan, yerel mesaj veya erişilebilir alternatif kullanılmalıdır. Bütün içeriğin hiçbir koşulda örtüşmeyeceği varsayımı yerine somut yüzeyler ve kabul senaryoları tanımlanır.
- **Aktif bağlam.** Diyalog içindeki hata ve durum o bağlamda okunur ve duyurulur. Modal dışı içerik etkileşime kapalıyken gerekli mesaj/eylem yalnız dışarıdaki erişilemez toast'a konmaz. Modal gerekmeyen mesaj odağı çalmaz. Gerçek karar diyaloğunda başlangıç odağı, Tab/Shift+Tab, Esc ve kapatınca mantıklı dönüş tanımlanır; veri bırakma gibi yıkıcı seçenek kendiliğinden çalışmaz. Tema, yazı boyutu ve dil portal katmanlarında da korunur.
- **Yoğunluk ve öncelik.** Tekrarlanan aynı olaylar uygun kapsamda birleştirilir; rutin başarılı eşitleme sessiz durum alanına yansıyabilir. Öncelik, görünür sınır, bekleme ve birleştirme politikası mesaj türüne göre belirlenir. Farklı iş/işletme veya başarı/hata kayıtları anlamını kaybedecek biçimde birleştirilmez. Görünür yığının dolması çözülmemiş kritik durumu sessizce düşürmez; ilgili alandan/iş kaydından erişim sürer. Gecikmiş bildirim, işletme/kanal değişiminde yanlış bağlama ait başarı izlenimi vermez ve yetkisiz ayrıntı açmaz.
- **Süre ve erişilebilirlik.** Mesaj türüne uygun durum rolü ve duyuru önceliği kullanılır; her mesaj acil `alert` değildir. Kritik hata, veri kaybı veya gereken eylem yalnız hızla kaybolan toast'ta tutulmaz. Otomatik kapanan mesajın okunma ve eyleme erişim davranışı, odak/hover sırasında süre yönetimi, klavyeyle kapatma ve sonuca yeniden ulaşma yolu tasarımda doğrulanır. Mobil/tablet/masaüstü, ekran klavyesi, güvenli kenar alanları, RTL, zoom ve Küçük/Standart/Büyük yazı boyutu birlikte değerlendirilir. Hareket azaltma tercihi ve [ortak durum renkleri](APPLICATION-SHELL-AND-DESIGN.md#841-çoklu-tema-ve-renk-paleti-mekanizması) korunur.

**Kabul örnekleri — geliştirmede çalıştırılacak, henüz çalıştırılmadı.**

| Kimlik | Senaryo ve beklenen sonuç |
|---|---|
| NTF-T01 | Maliyet editörü ve modal açıkken arka planda birden çok entegrasyon sonucu gelsin. Kayıt düğmesi, alan hatası ve odak örtülmez; gerekli mesaj aktif bağlamda erişilebilirdir. |
| NTF-T02 | Aynı iş tekrarlı ilerleme/sonuç olayı göndersin. Uygun mesajlar birleştirilir; farklı işin hatası veya kısmi sonuç kaybolmaz. |
| NTF-T03 | Mobil ekran klavyesi, büyük yazı/zoom ve RTL ile menü/yan panel aç. Bildirim kapatma ve gereken işlemler erişilebilir kalır; açılır katmanlar tema bağlamını korur. |
| NTF-T04 | Kaydetme başarısızlığı ve eksik rapor girdisi üret. Hata ilgili yerde kalır ve çözüm gösterilir; toast kapatma sorunu başarılıya çevirmez. |
| NTF-T05 | Ekran okuyucu ve yalnız klavyeyle işlem yap. Sıradan durum odağı almaz; karar diyaloğunun odağı, gezinmesi ve dönüşü doğrudur. |
| NTF-T06 | İşletme/kanal değiştirirken eski işin sonucu gelsin. Yanlış bağlam başarı mesajı gösterilmez; kayda geçiş güncel yetkiyle kontrol edilir. |

**Resmî dayanaklar — 3 Aralık 2026’da kontrol edildi.** [W3C durum mesajları](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) odağı almadan duyuruyu; [W3C Alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) önemli uyarının gereksiz kesinti yaratmamasını açıklar. [W3C modal diyalog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) odak ve etkileşime kapalı arka plan davranışına rehberdir. [WCAG 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) odaktaki bileşenin tamamen örtülmemesini AA düzeyinde ister; yukarıdaki kontrol/odak örtmeme hedefi projenin daha güçlü yerleşim kuralıdır. [Sonner konum ve görünür yığın ayarları](https://sonner.emilkowal.ski/toaster) bir uygulama olanağı örneğidir; konum veya kütüphane onayı değildir. W3C örüntüleri tek başına uygulanmış erişilebilirlik kanıtı sayılmaz; kullanıcı görevleri gerçek bileşenlerle doğrulanacaktır.

---

## 12. Güvenlik ve gizlilik temel gereksinimleri

- **MUST:** Organizasyon ve workspace erişim kontrolleri backend'de uygulanmalıdır.
- **MUST:** Kullanıcıdan gelen dosyalar güvenilmeyen girdi kabul edilmelidir.
- **MUST:** Dosya yüklemede uzantı, MIME türü, içerik, boyut ve arşiv açma kaynak sınırları kontrol edilmelidir.
- **MUST:** Kullanıcı dosyalarındaki makro veya gömülü kod otomatik çalıştırılmamalıdır.
- **MUST:** Export bağlantıları ve geçici dosyalar yetki kontrollü olmalı; mümkünse süreli erişim kullanılmalıdır.
- **MUST:** Hassas veriler loglara, URL'lere veya hata mesajlarına gereksiz yere yazılmamalıdır.
- **MUST:** Oturum kapatma, kullanıcı silme, organizasyondan ayrılma ve workspace silme durumlarında dosya/önbellek/yerel kurtarma verisinin yaşam döngüsü tanımlanmalıdır.
- **SHOULD:** Veri saklama, yedekleme, silme ve yasal saklama politikaları ayrı bir veri yönetimi standardında tanımlanmalıdır. Standart yazılırken kapsanacak, şu an açık noktalar (6 Aralık 2026): hesap, işletme, mağaza ve entegrasyon düzeyinde silme; ham yanıt, normalize kayıt, yedek ve analitik kopyalara etkisi ([T17, T18](../../wiki/01_Project/Open_Questions.md#teknik-belirsizlikler)); bağlantı yaşam döngüsü, veri sahipliği ve kaynaklar arası ilişkiler ([T14](../../wiki/01_Project/Open_Questions.md#teknik-belirsizlikler) madde 1–3).

---

