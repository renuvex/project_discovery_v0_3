# Platform Tooling Catalog

> **Belge türü:** Ürün arayüzü, kullanıcı çalışma alanı ve uygulama katmanı için teknoloji/kütüphane kataloğu  
> **Durum:** Bağlayıcı olmayan araştırma ve seçenek kataloğu — v0.2  
> **Tarih:** 2026-12-02  
> **İlişkili belgeler:** [`PLATFORM_FOUNDATION.md`](./PLATFORM_FOUNDATION.md), [`PERFORMANCE_ENGINEERING_STANDARD.md`](./PERFORMANCE_ENGINEERING_STANDARD.md)  
> **Kapsam:** Frontend, UI/design system, workspace UX, grafikler ve büyük veri görselleştirme, bilimsel hesaplama ve simülasyon adayları, AR-GE araç zinciri, pazarlama/growth sistemleri, güvenlik ve yazılım tedarik zinciri, performans mühendisliği, test, gözlemlenebilirlik ve uygulama backend araçları.
> **Kapsam dışı:** Milyarlarca kayıt için nihai OLAP/veri ambarı, dağıtık veri depolama, sorgu motoru ve kapsamlı data engineering mimarisinin kesin tasarımı. Bunlar ayrı mimari dokümanda ele alınmalıdır.

---

## 0. Bu katalog nasıl kullanılmalı?

Bu başvuru belgesi projenin ihtiyaçlarını, olası araçları ve mimari seçenekleri anlamaya yardımcı olur. Araç ve sağlayıcı seçimleri açıktır. Başlangıç önerileri, projenin güncel ihtiyacı veya yeni kanıt değiştiğinde yeniden değerlendirilebilir.

Etiketler:

- **Aday:** İlgili ihtiyacı karşılayabilecek ve araştırmaya değer araç; projeye alınacağı anlamına gelmez.
- **İlk prototip adayı:** Mevcut ürün hedefleri için önce küçük bir prototipte denenmesi mantıklı görülen seçenek.
- **Alternatif:** Aynı veya yakın ihtiyacı karşılayabilecek diğer araç.
- **Uzmanlık aracı:** Belirli bilimsel/teknik alan, ileri seviye analiz veya özel iş yükünde değerlendirilecek araç.
- **Koşullu / kısıtlı:** Lisans, ülke, ihracat kontrolü, donanım, veri erişimi veya ticari kullanım koşulları ayrıca incelenmeden kullanılamaz.
- **Ticari servis / ücret:** SaaS, koltuk, işlem, veri hacmi veya enterprise özellikleri için maliyet doğurabilir.
- **Kendimiz geliştirebiliriz:** Standart/özgün ihtiyaçta küçük bir adaptör veya UI bileşeni yazmak, ağır/kapalı bir pakete bağlanmaktan daha doğru olabilir.

**Alternatifler açık.** Proje olgunlaştıkça ekip veya geliştirme ajanı, katalogda yer almayan bir kütüphaneyi, servisi, mimari yaklaşımı veya proje içi çözümü güncel kanıt ve gerekçesiyle önerebilir. Seçenekler doğrudan değerlendirilebilir. Kataloğa kayıt, değerlendirme için ön koşul değildir.

**Değerlendirme önerisi.** Kullanıcı senaryosuna ve kabul ölçütlerine bakılır. Araç iddiaları güncel resmî doküman, lisans ve bakım bilgisiyle doğrulanır. Bir kararın etkisine göre uygun alternatifler karşılaştırılabilir veya prototipte sınanabilir. Kullanım senaryosu açısından ilgili olan erişilebilirlik, güvenlik, performans, entegrasyon, veri taşınabilirliği ve sahip olma maliyeti gibi koşullar dikkate alınır.

**Önemli sınıflandırma:**

1. **Core runtime:** Ana uygulamanın sürekli ihtiyaç duyduğu ve istemci/sunucu çalışma zamanına giren bileşenler.
2. **Optional module:** Gerektiğinde açılan grafik, editör, pazarlama, AR-GE veya bilimsel analiz modülü.
3. **External compute tool:** İzole worker/HPC ortamında çalışan uzman yazılım; ana web uygulamasına API/adaptörle bağlanır.
4. **Managed service:** Dış sağlayıcı üzerinden sunulan CRM, email, analytics, experimentation vb. servis.
5. **Internal build:** Ürüne özgü UX/orkestrasyon/iş kuralı; hazır araçların üzerine kendi adaptörümüz veya kendi bileşenimiz olarak geliştirilebilir.

---

<a id="konu-haritasi"></a>
## Konu haritası

Ayrıntıların bölüm numaraları konu belgelerinde korunur. Göreve göre doğrudan bölüm bağlantılarını [merkez indekste](../INDEX.md#goreve-gore-okuma) bulabilirsin.

| Konu belgesi | Bölümler |
|---|---|
| [Arayüz, çalışma alanı ve etkileşim araçları](tooling/UI-AND-INTERACTION.md) | §1–7, §12–13, §17–19 |
| [Veri görünümleri, editörler ve dosya araçları](tooling/DATA-VIEWS-AND-EDITORS.md) | §8–11, §16, §35–36 |
| [Backend, entegrasyon ve iş akışı araçları](tooling/BACKEND-AND-INTEGRATION.md) | §14–15, §23–24, §40 |
| [Kalite, performans ve güvenlik araçları](tooling/QUALITY-AND-PERFORMANCE.md) | §20–22, §38–39 |
| [Bilimsel hesaplama, araştırma ve simülasyon araçları](tooling/SCIENTIFIC-COMPUTING-AND-SIMULATION.md) | §30–34 |
| [Pazarlama ve müşteri yaşam döngüsü araçları](tooling/MARKETING-AND-CUSTOMER-TOOLS.md) | §37 |
| [Prototipler ve araç değerlendirmesi](tooling/TOOL-SELECTION-AND-PROTOTYPES.md) | §25–27, §41–42 |
| [Resmî bağlantılar, araştırma kaynakları ve sürüm geçmişi](tooling/TOOLING-REFERENCES.md) | §29, §43–44 |

# 28. Foundation ve diğer karar belgeleriyle ilişki

Belgelerin güncel giriş noktası [merkez indekstir](../INDEX.md). [Foundation](PLATFORM_FOUNDATION.md) ortak ürün davranışlarını ve gereksinim taslağını içerir. Bu katalog seçenekleri gösterir. [Performans standardı](PERFORMANCE_ENGINEERING_STANDARD.md) ölçüm yöntemlerini ve başlangıç hedefi önerilerini tutar. Onaylanmış kararların ve açık doğrulama kapılarının yeri [karar kaydıdır](../DECISION-REGISTER.md).

Bir araç araştırılırken ilgili ürün ihtiyacı ve o günkü kanıt kullanılır. Listelenmeyen seçenekler de aynı ihtiyaç üzerinden önerilebilir. Önemli bir karar alındığında onaylı kayda bağlantı verilebilir. Katalog, yeni bilgi ortaya çıktıkça başvuru değeri taşıyan bulgularla güncellenebilir.

---

## Bölüm bağlantıları

Önceden bu belgeye bağlanan bölümlerin güncel konumları.

- <a id="22-tasarım-tokenları-ve-tema-yönetimi"></a>[2.2. Tasarım token'ları ve tema yönetimi](tooling/UI-AND-INTERACTION.md#22-tasarım-tokenları-ve-tema-yönetimi)
- <a id="26-teknoloji-seçerken-özellikle-karşılaştırılacak-konular"></a>[26. Teknoloji seçerken özellikle karşılaştırılacak konular](tooling/TOOL-SELECTION-AND-PROTOTYPES.md#26-teknoloji-seçerken-özellikle-karşılaştırılacak-konular)
- <a id="42-araç-değerlendirmesi-için-örnek-karar-kartı"></a>[42. Araç değerlendirmesi için örnek karar kartı](tooling/TOOL-SELECTION-AND-PROTOTYPES.md#42-araç-değerlendirmesi-için-örnek-karar-kartı)

