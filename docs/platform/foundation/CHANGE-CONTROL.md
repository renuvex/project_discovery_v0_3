# Değişiklik kontrolü ve özellik etki kaydı

> Foundation v0.2 inceleme taslağı, §13–13.6

[Konu haritası](../PLATFORM_FOUNDATION.md#konu-haritasi) · [Göreve göre okuma](../../INDEX.md#goreve-gore-okuma)

## 13. Değişiklik kontrol kapısı (Foundation Change Gate)

Bu bölüm, belgenin gelecekte de canlı kalmasını sağlar. Yeni özellikler yalnızca ürün backlog'una eklenip doğrudan kodlanmamalıdır.

### 13.1. Ne zaman bu belgeyi yeniden değerlendirmeliyiz?

Aşağıdaki değişikliklerden biri olduğunda bu belgeye etkisi kontrol edilmelidir:

- Yeni workspace, tab, panel, saved view veya layout davranışı.
- Yeni kullanıcı tercihi, profil ayarı, tema veya klavye kısayolu.
- Yeni dil, locale, RTL dili veya tarih/sayı/para/birim davranışı.
- Yeni tablo, grafik, modal, form, menü veya özel etkileşimli bileşen.
- Yeni erişilebilirlik ihtiyacı veya yardımcı teknoloji etkileşimi.
- Yeni artifact türü, kalıcı kullanıcı verisi veya revizyon davranışı.
- Yeni import/export formatı, şablon veya şema değişikliği.
- Otomatik kaydetme, undo/redo, çakışma çözümü veya offline davranış değişikliği.
- Yeni kullanıcı rolü, workspace paylaşımı, organizasyon politikası veya yetki kapsamı.
- Yeni entegrasyon, arka plan işi veya bildirim akışı.
- Yeni özellikte performans, bellek, ağ veya tarayıcı kaynak tüketimi riski.

### 13.2. Geliştirme öncesi zorunlu değerlendirme

Her özellik için aşağıdaki sorular cevaplanmalıdır. Uygulanmayan maddeler `N/A` ve gerekçesiyle işaretlenmelidir.

- [ ] Hangi kullanıcı/organizasyon/workspace kapsamını etkiliyor?
- [ ] Yeni veri saklıyor mu? Saklama sahibi, scope ve yaşam döngüsü belli mi?
- [ ] Kullanıcıya gösterilen yeni metinler merkezi i18n kataloğuna eklenecek mi?
- [ ] Tarih, saat, sayı, para birimi veya ölçü birimi kullanıyor mu?
- [ ] RTL ve farklı locale davranışı etkileniyor mu?
- [ ] Tam klavye kullanımı değerlendirildi mi? Özel kısayol varsa görünür denetim, etkin bağlam, yetki ve tuş çakışmaları kontrol edildi mi?
- [ ] Sürükleme veya boyutlandırma varsa aynı sonuç tıklama/dokunma ve klavyeyle elde edilebiliyor mu?
- [ ] Ekran okuyucu, focus, etiket ve dinamik durum duyuruları değerlendirildi mi?
- [ ] Dark/light/system ve responsive yerleşim davranışı tanımlandı mı?
- [ ] Loading, empty, error, offline, conflict ve success durumları tanımlandı mı?
- [ ] Otomatik kaydetme, revizyon, kurtarma veya undo/redo gerekiyor mu?
- [ ] Yenileme/Geri/İleri, liste konumu, korunmamış taslak ve dönüşte veri/yetki doğrulaması [§6.4](PREFERENCES-AND-RECOVERY.md#64-oturum-devamı-ve-kurtarma) kapsamında tanımlandı mı?
- [ ] Varsa devam eden iş, sonucu belirsiz istek, tekilleştirme ve iptal desteği için kabul örneği var mı?
- [ ] Mesaj türü, sahip bağlam, kalıcılık/eylem, duyuru ve diğer katmanlarla çakışma [§11.2](BACKEND-AND-OPERATIONS.md#112-bildirim-türleri-ve-ortak-katman-yönetimi) kapsamında tanımlandı mı?
- [ ] İçe/dışa aktarma veya sürümlü şema gerekiyor mu?
- [ ] Yetkilendirme, tenant izolasyonu ve audit etkisi incelendi mi?
- [ ] Performans etkisi ve ölçülecek göstergeler tanımlandı mı? Sayısal hedef gerekiyorsa hangi dokümanda belirlenecek?
- [ ] Gözlemlenebilirlik ve hata teşhisi için gerekli kayıtlar tanımlandı mı?
- [ ] Veri/API/şema değişikliği için migration ve geriye dönük uyumluluk planı var mı?
- [ ] Test ve kabul kriterleri belirli mi?
- [ ] Değişikliğin etki kaydında sorumlu, karar ve sözleşme referansları, beklenen bağlantılar ve kabul kanıtı tanımlandı mı? [Özellik etki kaydı](#135-özellik-etki-kaydı)

### 13.3. Geliştirme bitişi / merge öncesi kontrol

- [ ] Bu belgedeki ilgili gereksinimlerin uygulandığı doğrulandı.
- [ ] Otomatik testler ve gerekli manuel testler tamamlandı.
- [ ] İlgili çeviri katalogları ve bütün desteklenen diller güncellendi.
- [ ] Klavye ve ekran okuyucu kontrolleri yapıldı.
- [ ] Yetki ve veri izolasyonu test edildi.
- [ ] Şema migration/uyumluluk testleri yapıldı.
- [ ] Import/export varsa şablon, validation, hata raporu ve round-trip testleri yapıldı.
- [ ] Performans etkisi ölçüldü veya ölçümün neden sonraki aşamaya bırakıldığı kaydedildi.
- [ ] Belge, karar veya ilgili ADR güncellendi.
- [ ] Uygulanabilir NAV/NTF kabul örnekleri incelenen revizyonda sınandı; uygulanmayanların gerekçesi kayda bağlı. Bu kontrol uygulama deposu kurulduğunda yürütülür.
- [ ] Etki kaydındaki zorunlu bağlantılar ve kabul sonuçları incelenen revizyon için doğrulandı. Açık veya ertelenmiş ilişkilerin gerekçesi ve durumu görülebiliyor.

### 13.4. Belge güncelleme kuralı

Yeni gereksinim bu belgede yoksa:

1. Önce eksik gereksinim ve etkilenen bölümler belirlenir.
2. Önerilen kural, gerekçesi, kapsamı ve olası etkileri yazılır.
3. Gerekliyse bir Architecture Decision Record (ADR) açılır.
4. Bu belge güncellenir ve sürümü/tarihi artırılır.
5. Ardından özellik uygulamasına geçilir.

Güvenlik açığı veya üretim kesintisi gibi acil durumlar istisna olabilir; ancak istisnanın gerekçesi ve geriye dönük dokümantasyon işi kayda alınmalıdır.

### 13.5. Özellik etki kaydı

Özellik veya ortak sözleşme değişikliği için kayıt, bir ihtiyacın hangi kodu, kullanım yerlerini ve testleri etkilediğini iki yönde izlemeyi sağlar. Örneğin bir filtre gereksiniminden alan sözleşmesine ve kabul testine gidilebilir. Aynı alan değiştiğinde onu kullanan filtreler, metrikler ve dosya işlemleri bulunabilir. [Test izlenebilirliği taslağı](../../discovery/HOLISTIC-EXPERIENCE-AUDIT.md)

**Yeniden kullanılabilir şablon**

| Kayıt alanı | Yazılacak bilgi |
|---|---|
| Kimlik ve sürüm | Kararlı özellik kimliği, kayıt şeması sürümü, iş kaydı ve varsa PR bağlantısı. Testin doğruladığı kod veya derleme revizyonu kanıtta belirtilir. |
| Amaç, kapsam ve sorumlu | Kullanıcının yapacağı iş, onaylı karar veya açık araştırma durumu, sorumlu alan/ekip ve doğrulayan kişi veya ekip. |
| Bağlantılar | Her ilişki için kaynak kimliği, ilişki türü, hedef kimliği, beklenen kapsam ve varsa gerçek uygulama referansı. İlişki türü örnekleri bağımlıdır, sunar, kullanır ve doğrular. Ekran, alan, metrik, şema, yetki, aktarım veya arka plan işi ihtiyaca göre bağlanır. |
| Kapsam kararı | Her ilişkinin bu değişiklikte gerekli, gerekçeli kapsam dışı veya ertelenmiş olduğu yazılır. Ertelemede sorumlu ve takip kaydı belirtilir. Onaylı kapsamda zorunlu olan ilişkinin ertelenmesi, kapsam kararı güncellenene kadar o değişikliğin doğrulamasını kapatmaz. |
| Kabul ve kanıt | Her zorunlu ilişki için gözlenebilir beklenen sonuç, ilgili test veya inceleme ve yürütme sonucu. Girdi, izin, veri kesiti ve sürüm gibi kabulü etkileyen koşullar gerektiğinde belirtilir. |
| Gezinme, kurtarma ve bildirim ilişkileri | UX-012/013 kapsamında korunan durumun sahibi ve kalıcılık düzeyi; yenileme/geri/ileri, taslak/çakışma, iş/işlem kimliği, mesaj yüzeyi ve katman ilişkileri. Uygulanabilir NAV/NTF testleri bağlanır; uygulanmayanlar N/A ve gerekçesiyle işaretlenir. Kesin araç ve yerleşim henüz seçilmemiş olabilir. |
| Değişiklik etkisi | Var olan tüketiciler, saklanan görünümler veya şablonlar üzerindeki etki ve gerekiyorsa uyumluluk, geçiş ve geri alma bağlantıları. |

**Eksik bağlantıyı bulma.** Beklenen ilişkiler, uygulamadaki alan ve tüketici kayıtları ile test referanslarına karşı doğrulanır. Örneğin bir ekranın CSV'de sunması gereken alan dışa aktarım sözleşmesinde yoksa kontrol, özellik kimliğiyle birlikte eksik ilişkiyi gösterir. Kod bağımlılıklarından bilinen tüketiciler bulunabilir. Hangi yüzeyin iş gereği zorunlu olduğu, kapsam ve sözleşme sorumlusunun değerlendirmesiyle belirlenir. Üretime aday bir alan için amaç ve en az bir geçerli kullanıcı yüzeyi veya iç tüketici kaydı aranır. Bu koşul karşılanmadığında alanın amacı ve sahipliği incelemeye açılır.

| Doğrulama durumu | Anlamı |
|---|---|
| Eksik veya başarısız | Zorunlu bağlantı yok ya da çözümlenemiyor, gerekli test tanımı eksik veya kabul kontrolü başarısız. Çıktı hangi bağlantının veya testin sorunlu olduğunu gösterir. |
| Beklemede | Bağlantının testi henüz çalışmadı, atlandı, gereken inceleme tamamlanmadı veya kanıt farklı bir revizyona ait. |
| Doğrulandı (yeşil) | Bütün zorunlu bağlantılar çözümleniyor. İlgili otomatik testler incelenen revizyonda başarıyla çalıştı ve gereken manuel kabul kanıtı kayda bağlı. Kapsam kararları gerekçeleriyle görülebiliyor. |

Doğrulama durumu, yayın veya kullanıcıya açılma durumundan ayrı kaydedilir. İnsanlar ve geliştirme ajanları aynı kapsam kaydını ve doğrulama sonuçlarını kullanır.

**Keşif aşamasında.** Yeni özellik veya ortak sözleşme değişikliği için ilgili karar, alan sözleşmesi ve açık notlar ilgili özelliğin etki kaydına bölüm bağlantılarıyla eklenir. Ayrıntı kendi belgesinde tutulur. Etki kaydında hangi kullanım yerlerinin beklendiği ve hangi kabul örneğiyle doğrulanacağı belirtilir. Kesinleşmemiş bağlantılar gerekçeleriyle inceleme adayı olarak kaydedilir.

**Uygulama deposu kurulduğunda.** Etki kontrolü yerelde tek komutla çalışacak ve aynı doğrulama mantığı birleştirme öncesi CI'da kullanılacak. Çıktı bilinen doğrudan ve dolaylı tüketicileri, eksik zorunlu bağlantıları ve incelenen kod revizyonuna ait test kanıtını gösterir. İnsan ve ajan aynı kısa rapordan ilgili sözleşmelere ve testlere gider.

Başlangıçta kayıtlar okunabilir bir tablo halinde tutulabilir. Kararlı kimlikler, sürümlü kayıt şeması ve türü belli çoktan çoğa ilişkiler, aynı kayıtlardan ileride otomatik kontroller, ters bağımlılık listeleri ve grafik görünümleri üretmeye elverişli olmalıdır. Yeni ilişki türleri ve alanlar eklenirken mevcut kimlikler korunur. Fiziksel kayıt biçimi, CI, katalog ve görselleştirme araçları açık seçimlerdir. [Test ve etki analizi kaynakları](FOUNDATION-REFERENCE.md#özellik-izlenebilirliği-ve-değişiklik-kontrolleri)

### 13.6. Gönderim yöntemi örneği

Bu tablo, kayıt şeması sürümü 1 kabul edilerek hazırlanmış sentetik bir etki kaydı örneğidir. `ORNEK-SIPARIS-001` özellik kimliğini ve `orders.shipping_method` ortak alan kimliğini örnek amacıyla kullanır. Sorumlu rol **Siparişler alan sorumlusu**. Amaç, kullanıcının Siparişler'de gönderim yöntemini görmesi, bu alana göre filtre uygulaması, filtreyi tekrar açabilmesi ve yetkili sonucu CSV'de alabilmesi. Test verisi tek gönderili siparişlerle sınırlandırılmıştır.

| Beklenen bağlantı | Kapsam | Kabul kanıtı örneği |
|---|---|---|
| Kaynak alanı → ortak alan | Gerekli. İlke için [entegrasyon standardı](../../INTEGRATION-STANDARD.md). | Örnek gönderim değeri ortak alana eşlenir. Eksik değer açık durumla temsil edilir. |
| Ortak alan → Siparişler sütunu, filtre ve kaydedilmiş görünüm | Gerekli. [Ortak alan sözleşmesi](LISTS-AND-FILE-WORKFLOWS.md#86-sütun-görünürlüğü-ve-kayıt-sıralaması) · [Sayfalama](LISTS-AND-FILE-WORKFLOWS.md#87-ürünler-ve-siparişlerde-sayfalama) · [Kaydedilmiş görünüm](LISTS-AND-FILE-WORKFLOWS.md#65-kaydedilmiş-filtre-sütun-düzeni-ve-görünüm). | Kullanıcı yetkili siparişte değeri görür. Sayfalama testi için en az iki sayfa yetkili kayıt hazırlanır. Sonraki bir sayfadan `Gönderim yöntemi = Kurye` seçince ilk sayfaya döner. Kaydedilmiş filtre alan kimliği üzerinden aynı koşulu uygular. |
| Ortak alan → filtreli CSV | Gerekli. [Dışa aktarım kapsamı](LISTS-AND-FILE-WORKFLOWS.md#75-dışa-aktarma). | A kanalında bir Kurye ve bir Mağazadan teslim siparişi, B kanalında bir Kurye siparişi bulunur. Yalnız A kanalına erişen kullanıcının Kurye filtresi bir yetkili sipariş gösterir. Gönderim yöntemi sütunu seçilince CSV aynı siparişi ve Kurye değerini içerir. |
| Gönderim yöntemi → analitik metrik | Ertelenmiş. Siparişler alan sorumlusu ayrı kapsam kararıyla takip eder. | Birden çok gönderili siparişte sayım ve çift sayım davranışı tanımlandıktan sonra metrik bağlantısı için kabul örneği açılır. |

**Eksik bağlantı örneği.** Hayalî bir değişiklikte sütun ve filtre alanı kayıtlı, CSV ise alanı desteklenen sütunlarına almamış olsun. Beklenen CSV ilişkisinin gerçek alan kaydında karşılığı bulunmadığında kontrol `ORNEK-SIPARIS-001 · orders.shipping_method → Siparişler CSV · Eksik` sonucunu verir. CSV kaydı eklendiğinde durum **Beklemede** olur. CSV testi de ilgili revizyonda çalışır, seçilen alanı ve yetkili satırı doğrular ve diğer zorunlu kontroller geçerse örnek **Doğrulandı (yeşil)** olur. Bu senaryo bir uygulama, canlı sağlayıcı doğrulaması veya çalıştırılmış ürün testi kaydı içermez.

