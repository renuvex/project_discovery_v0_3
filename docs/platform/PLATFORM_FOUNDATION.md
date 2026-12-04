# Platform Foundation

> **Belge türü:** Ürün ve mimari temel gereksinimleri / çapraz-kesit geliştirme standardı  
> **Durum:** İnceleme taslağı — v0.2  
> **Tarih:** 2026-12-03  
> **Kapsam:** İlk kurulum, kullanıcı çalışma alanları, kişiselleştirme, uluslararasılaştırma, erişilebilirlik, çalışma verisinin yaşam döngüsü, içe/dışa aktarma, güvenlik ve platform genelindeki ortak frontend/backend sorumlulukları.

---

<a id="konu-haritasi"></a>
## Konu haritası

Ayrıntıların bölüm numaraları konu belgelerinde korunur. Göreve göre doğrudan bölüm bağlantılarını [merkez indekste](../INDEX.md#goreve-gore-okuma) bulabilirsin.

| Konu belgesi | Bölümler |
|---|---|
| [İşletme, çalışma alanı ve erişim](foundation/WORKSPACE-AND-ACCESS.md) | §2 |
| [Yerelleştirme ve erişilebilirlik](foundation/LOCALIZATION-AND-ACCESSIBILITY.md) | §4–5 |
| [Tercihler, kaydetme ve kurtarma](foundation/PREFERENCES-AND-RECOVERY.md) | §3, §6–6.4 |
| [Uygulama kabuğu ve tasarım sistemi](foundation/APPLICATION-SHELL-AND-DESIGN.md) | §8–8.4 |
| [Listeler, görünümler ve dosya işlemleri](foundation/LISTS-AND-FILE-WORKFLOWS.md) | §6.5, §7, §8.5–8.11 |
| [Backend, performans, operasyon ve güvenlik](foundation/BACKEND-AND-OPERATIONS.md) | §9–12 |
| [Değişiklik kontrolü ve özellik etki kaydı](foundation/CHANGE-CONTROL.md) | §13–13.6 |
| [UI/UX ve senaryo etki kayıtları](foundation/FEATURE-IMPACT-RECORDS.md) | §13.7–13.8 |
| [Açık kararlar, kaynaklar ve sürüm geçmişi](foundation/FOUNDATION-REFERENCE.md) | §15–17 |

## 0. Bu belgenin amacı ve kullanım kuralı

Bu belge, kullanıcı deneyimi, kalıcı veri, API sözleşmeleri, yetkilendirme ve operasyonlar için ortak çalışma kurallarını taslak olarak tarif eder. Platform genelinde ilk günden korunması önerilen ilkeler ile bu ilkelere bağlı ürün özelliklerinin açılış sırası ayrı değerlendirilir. Görsel tasarım ve teknoloji seçimi ayrı çalışmalarda ele alınır.

Bu alanlardan birini etkileyen özellik için tasarım sırasında ilgili kural ve kabul örneği değerlendirilir. Ürün sahibi tarafından onaylanan kararlar [karar kaydında](../DECISION-REGISTER.md) tutulur. Bu sürümdeki MUST, SHOULD ve MAY ifadeleri, ilgili yetenek ele alındığında önerilen kuralın gücünü belirtir. Pilot teslimatı ve uygulama kabulü ilgili karar ve kanıtlarla belirlenir.

### 0.1. Normatif ifadeler

- **MUST / ZORUNLU:** Uygulanması gereken gereksinim.
- **SHOULD / ÖNERİLİR:** Güçlü gerekçe olmadan sapılmaması gereken gereksinim.
- **MAY / İSTEĞE BAĞLI:** İhtiyaç ve ürün kararıyla uygulanabilecek gereksinim.
- **TBD:** Karar veya sayısal değer henüz belirlenmedi. Geliştirme öncesinde sahibi ve karara bağlanacağı aşama atanmalıdır.

Bu belgede resmî standartlardan gelen gereksinimler, ürün için önerilen mimari kararlar ve henüz kararlaştırılmamış konular birbirinden ayrılır. Bir öneri, standart tarafından zorunlu kılınıyormuş gibi sunulmaz.

### 0.2. Kapsam dışı olanlar

Bu sürüm aşağıdakileri tanımlamaz:

- Milyarlarca kayıt için OLAP/veri ambarı, dağıtık depolama veya sorgu motoru mimarisi.
- Nihai teknoloji/framework seçimi veya belirli bir bulut sağlayıcısına bağımlılık.
- Nihai görsel kimlik, renk paleti, ekran tasarımları ve kesin tipografi ölçüleri. Inter ailesi ile kişisel yazı boyutu seçenekleri [§8.4.2’de](foundation/APPLICATION-SHELL-AND-DESIGN.md#842-inter-ve-kişisel-yazı-boyutu) kaydedilen kullanıcı kararıdır.
- Sayısal performans/SLO hedefleri.

Bununla birlikte, performans gereksinimlerinin her özellik için tanımlanması ve sonradan ölçülebilmesi bu belgenin kapsamındadır. Sayısal hedefler ayrı bir performans planında belirlenecektir.

---

## 1. Temel ürün ilkeleri

Platformun tüm modülleri aşağıdaki ilkelere uymalıdır:

1. **Analist odaklılık:** Kullanıcılar araştırma, veri inceleme, hesaplama, raporlama ve modelleme işlerini verimli biçimde yürütebilmelidir.
2. **Kullanıcı çalışma alanı özgürlüğü:** Kullanıcı çalışma ortamını düzenleyebilmeli, kaydedebilmeli, tekrar açabilmeli ve uygun izinlerle paylaşabilmelidir.
3. **Tutarlılık:** Aynı işlem türü ve aynı veri kavramı platformun farklı alanlarında öngörülebilir davranmalıdır.
4. **Modülerlik:** Özellikler açık sınırları, sözleşmeleri ve sahiplikleri olan modüller halinde geliştirilebilmelidir.
5. **Genişletilebilirlik:** Yeni dil, veri formatı, çalışma alanı paneli, araç veya entegrasyon eklemek mevcut özellikleri yeniden yazmayı gerektirmemelidir.
6. **Güvenli varsayılanlar:** Yetki kontrolü, veri izolasyonu, güvenli dosya işleme ve denetim kaydı sonradan eklenen katmanlar olmamalıdır.
7. **Erişilebilirlik:** Fare kullanımı tek erişim yolu olmamalı; klavye ve yardımcı teknolojiler temel kullanım senaryolarında desteklenmelidir.
8. **Uluslararasılaştırma:** Dil, bölge, saat dilimi, para birimi ve ölçü birimi birbirine karıştırılmamalıdır.
9. **Kurtarılabilirlik:** Kullanıcı çalışması ağ kesintisi, sekme kapanması veya uygulama hatası nedeniyle sessizce kaybolmamalıdır.
10. **Ölçülebilirlik:** Özelliklerin hata, kullanım, gecikme ve kaynak etkileri gözlemlenebilir olmalıdır.
11. **Taşınabilirlik:** Kullanıcı verisi, çalışma tanımları ve şablonlar belgelenmiş ve sürümlenmiş formatlarla dışa/içe aktarılabilmelidir.
12. **Aşamalı karmaşıklık:** Basit kullanım kolay kalmalı; gelişmiş kullanıcılar kısayollar, çoklu paneller, özel formüller ve gelişmiş ayarlarla derinleşebilmelidir.

---

## 14. Belge konumu ve karar sahipliği

Bu inceleme taslağı `docs/platform/` altında tutulur ve [merkez indeksten](../INDEX.md) açılır. Onaylı kararlar ve açık doğrulama kapıları [karar kaydında](../DECISION-REGISTER.md) tutulur. Ajanların bağlayıcı çalışma rehberi [AGENTS.md](../../AGENTS.md) dosyasıdır. Bu taslağa bağlayıcı referans verilmesi, ilgili maddelerin onayıyla ayrıca değerlendirilebilir.

Foundation geliştirme sürecinde ortak kuralların ve değişiklik kontrolünün omurgasıdır. Bir özellik için işe [merkez indeksten](../INDEX.md) başlanır. Etki kaydı ilgili kuralları ve alan sözleşmelerini kullanıldığı yerden bağlar.

| Soru | Başvurulacak yer |
|---|---|
| Nereden başlamalıyım ve ilgili belge nerede? | [Ajan çalışma rehberi](../../AGENTS.md) ve [merkez indeks](../INDEX.md). [Geliştirme hafızası](../INDEX.md#gelistirme-hafizasi) güncel aşamaya ve kanıtlara yönlendirir. |
| Ürün kapsamı ve onaylı kararlar neler? | [Ürün başlangıç taslağı](../PRODUCT-BASELINE.md) kapsam görünümünü, [karar kaydı](../DECISION-REGISTER.md) onayları ve açık kararları tutar. |
| Hangi ortak kurallar ve değişiklik kontrolleri uygulanıyor? | Foundation ve [özellik etki kaydı](foundation/CHANGE-CONTROL.md#135-özellik-etki-kaydı). Performans yöntemi ve hedef adayları [performans taslağında](PERFORMANCE_ENGINEERING_STANDARD.md) tutulur. |
| Verinin veya davranışın ayrıntılı sözleşmesi nerede? | İlgili alan belgesi. Örneğin [entegrasyon standardı ve sağlayıcı belgeleri](../INTEGRATION-STANDARD.md) bağlantıyı, [çoklu kaynak finansal taslağı](../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md) eşleşmeyi, gider dağıtımı ve rapor yeterliliğini ele alır. Araştırma durumu ve kanıt düzeyi kendi belgesinde korunur. |
| İlk kaynak ve gerekçesi nerede? | [Kaynak indeksi](../SOURCE-INDEX.md), sabit özgün kaynak bölümlerine yönlendirir. |

Uygulama başladığında özellik etki kayıtları, sahibi olan alanın çalışma kaydına veya uygulama deposundaki ilgili bölüme bağlanabilir. İş kaydı, karar, uygulama, test ve yayın kanıtı birbirini kararlı kimliklerle referans alır. Ayrıntı, sahibi olan belgede güncellenir. İndeks ve çalışma kayıtları bu ayrıntıya bağlantı verir.

---

## Bölüm bağlantıları

Önceden bu belgeye bağlanan bölümlerin güncel konumları.

- <a id="21-çalışma-alanı-sahipliği-ve-izolasyonu"></a>[2.1. Çalışma alanı sahipliği ve izolasyonu](foundation/WORKSPACE-AND-ACCESS.md#21-çalışma-alanı-sahipliği-ve-izolasyonu)
- <a id="24-onboarding-ve-ilk-kurulum"></a>[2.4. Onboarding ve ilk kurulum](foundation/WORKSPACE-AND-ACCESS.md#24-onboarding-ve-ilk-kurulum)
- <a id="43-locale-saat-dilimi-tarih-sayı-ve-para-birimi-birbirinden-ayrılmalı"></a>[4.3. Locale, saat dilimi, tarih, sayı ve para birimi birbirinden ayrılmalı](foundation/LOCALIZATION-AND-ACCESSIBILITY.md#43-locale-saat-dilimi-tarih-sayı-ve-para-birimi-birbirinden-ayrılmalı)
- <a id="5-erişilebilirlik-ve-klavye-odaklı-kullanım"></a>[5. Erişilebilirlik ve klavye odaklı kullanım](foundation/LOCALIZATION-AND-ACCESSIBILITY.md#5-erişilebilirlik-ve-klavye-odaklı-kullanım)
- <a id="55-sürükle-bırak-ve-alternatif-denetimler"></a>[5.5. Sürükle-bırak ve alternatif denetimler](foundation/LOCALIZATION-AND-ACCESSIBILITY.md#55-sürükle-bırak-ve-alternatif-denetimler)
- <a id="64-oturum-devamı-ve-kurtarma"></a>[6.4. Oturum devamı ve kurtarma](foundation/PREFERENCES-AND-RECOVERY.md#64-oturum-devamı-ve-kurtarma)
- <a id="65-kaydedilmiş-filtre-sütun-düzeni-ve-görünüm"></a>[6.5. Kaydedilmiş filtre, sütun düzeni ve görünüm](foundation/LISTS-AND-FILE-WORKFLOWS.md#65-kaydedilmiş-filtre-sütun-düzeni-ve-görünüm)
- <a id="7-veri-içe-aktarma-dışa-aktarma-ve-şablon-sözleşmeleri"></a>[7. Veri içe aktarma, dışa aktarma ve şablon sözleşmeleri](foundation/LISTS-AND-FILE-WORKFLOWS.md#7-veri-içe-aktarma-dışa-aktarma-ve-şablon-sözleşmeleri)
- <a id="84-tasarım-sistemi"></a>[8.4. Tasarım sistemi](foundation/APPLICATION-SHELL-AND-DESIGN.md#84-tasarım-sistemi)
- <a id="841-çoklu-tema-ve-renk-paleti-mekanizması"></a>[8.4.1. Çoklu tema ve renk paleti mekanizması](foundation/APPLICATION-SHELL-AND-DESIGN.md#841-çoklu-tema-ve-renk-paleti-mekanizması)
- <a id="85-liste-araması-filtre-ve-sonuç-durumları"></a>[8.5. Liste araması, filtre ve sonuç durumları](foundation/LISTS-AND-FILE-WORKFLOWS.md#85-liste-araması-filtre-ve-sonuç-durumları)
- <a id="86-sütun-görünürlüğü-ve-kayıt-sıralaması"></a>[8.6. Sütun görünürlüğü ve kayıt sıralaması](foundation/LISTS-AND-FILE-WORKFLOWS.md#86-sütun-görünürlüğü-ve-kayıt-sıralaması)
- <a id="87-ürünler-ve-siparişlerde-sayfalama"></a>[8.7. Ürünler ve Siparişler'de sayfalama](foundation/LISTS-AND-FILE-WORKFLOWS.md#87-ürünler-ve-siparişlerde-sayfalama)
- <a id="88-görünüm-seçenekleri"></a>[8.8. Görünüm seçenekleri](foundation/LISTS-AND-FILE-WORKFLOWS.md#88-görünüm-seçenekleri)
- <a id="89-genel-arama-görünüm-içi-arama-ve-hızlı-erişim"></a>[8.9. Genel arama, görünüm içi arama ve hızlı erişim](foundation/LISTS-AND-FILE-WORKFLOWS.md#89-genel-arama-görünüm-içi-arama-ve-hızlı-erişim)
- <a id="811-bağlamı-koruyan-detay-ve-toplu-işlem-yaklaşımları"></a>[8.11. Bağlamı koruyan detay ve toplu işlem yaklaşımları](foundation/LISTS-AND-FILE-WORKFLOWS.md#811-bağlamı-koruyan-detay-ve-toplu-işlem-yaklaşımları)
- <a id="111-bildirim-ve-uzun-işlem-takibi-yaklaşımı"></a>[11.1. Bildirim ve uzun işlem takibi yaklaşımı](foundation/BACKEND-AND-OPERATIONS.md#111-bildirim-ve-uzun-işlem-takibi-yaklaşımı)
- <a id="112-bildirim-türleri-ve-ortak-katman-yönetimi"></a>[11.2. Bildirim türleri ve ortak katman yönetimi](foundation/BACKEND-AND-OPERATIONS.md#112-bildirim-türleri-ve-ortak-katman-yönetimi)
- <a id="133-geliştirme-bitişi--merge-öncesi-kontrol"></a>[13.3. Geliştirme bitişi / merge öncesi kontrol](foundation/CHANGE-CONTROL.md#133-geliştirme-bitişi--merge-öncesi-kontrol)
- <a id="135-özellik-etki-kaydı"></a>[13.5. Özellik etki kaydı](foundation/CHANGE-CONTROL.md#135-özellik-etki-kaydı)
- <a id="137-uiux-mekanizmalarının-etki-kayıtları"></a>[13.7. UI/UX mekanizmalarının etki kayıtları](foundation/FEATURE-IMPACT-RECORDS.md#137-uiux-mekanizmalarının-etki-kayıtları)
- <a id="138-kampanya-portföy-ve-senaryo-araştırmasının-etki-eşlemesi"></a>[13.8. Kampanya, portföy ve senaryo araştırmasının etki eşlemesi](foundation/FEATURE-IMPACT-RECORDS.md#138-kampanya-portföy-ve-senaryo-araştırmasının-etki-eşlemesi)

