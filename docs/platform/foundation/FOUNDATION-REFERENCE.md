# Açık kararlar, kaynaklar ve sürüm geçmişi

> Foundation v0.2 inceleme taslağı, §15–17

[Konu haritası](../PLATFORM_FOUNDATION.md#konu-haritasi) · [Göreve göre okuma](../../INDEX.md#goreve-gore-okuma)

## 15. Açık kararlar ve sonraki belge sürümüne bırakılanlar

Bu alanların boş bırakılması unutuldukları anlamına gelmez. İlgili ürün/teknik karar aşamasında karara bağlanmalıdır.

| Karar | Durum | Karara bağlanacağı aşama |
|---|---|---|
| Pilot rolleri ve atamaları: hangi rolün hangi işlem izinlerine ve kanal erişimine sahip olacağı | TBD | İlk kullanım akışı ve D-006 kapsamında yetki matrisi |
| Tenant, organizasyon, tüzel kişi ve ajans üyeliklerinin kesin ilişkileri | TBD | D-006 kapsamında kimlik ve erişim tasarımı |
| İlk sürümde desteklenecek diller | TBD | Ürün kapsamı / i18n altyapısı |
| Palet sayısı ve aileleri, kesin renk kodları/açık-koyu eşlemeleri, grafik renk eşlemeleri ve serbest renk düzenleyicisinin kapsamı | TBD | Tasarım sistemi / erişilebilirlik doğrulaması, kütüphane değerlendirmesi |
| Inter metin rollerinin kesin boyut/ağırlık/satır aralığı, Küçük/Standart/Büyük ölçekleri ve responsive geçişleri | TBD | Temsilî ekran tasarımı ve UX-010 erişilebilirlik kabulü |
| Onboarding'de zorunlu olacak kesin işletme alanları ve doğrulama kuralları | TBD | İlk kullanım akışı / alan bazında kabul örnekleri |
| İlk sürümde desteklenecek import/export formatları | TBD | Import/export modülü |
| Workspace paylaşım ve rol matrisi ile işletmeler arası şablon paylaşım politikası | TBD | Kimlik ve yetkilendirme tasarımı |
| Çok ölçütlü sıralama ve kullanıcı tanımlı kategori öncelikleri | TBD | Temsilî raporlarla kullanım ve veri sorgusu doğrulaması |
| Offline çalışma kapsamı | TBD | Senkronizasyon tasarımı |
| Taslak kayıt/kurtarma süreleri, yerel saklama politikası, işlem anahtarı kapsamı/süresi ve iş türüne göre devam/iptal desteği | TBD | UX-012 kapsamında veri/iş sözleşmesi ve NAV kabulü |
| Bildirimlerin kesin konumu, katman eşlemeleri, görünür mesaj sınırı, süre/öncelik politikası ve kütüphanesi | TBD | UX-013 kapsamında temsilî ekran ve NTF kabulü |
| Aynı artifact üzerinde gerçek zamanlı ortak düzenleme | TBD | Collaboration gereksinimleri |
| Revizyon saklama süresi ve geri yükleme politikası | TBD | Veri yaşam döngüsü / güvenlik |
| Sayısal performans hedefleri ve SLO'lar | TBD | Ayrı performans planı |
| UI framework, bileşen temeli ve arama/filtre bileşeni kütüphanesi | TBD | Design system teknik değerlendirmesi ve temsilî ekran denemesi |
| Genel arama kapsamı, pano/zaman çizelgesi/editörün sayfa eşleştirmeleri ve kütüphaneleri | TBD | Sayfa görevleri, veri sözleşmeleri ve temsilî etkileşim doğrulaması |
| UX-001–UX-013 için sayfa ve işlem kapsamı, tasarım, kütüphane ve sorumlu atamaları | TBD | Özellik iş kaydı ve ilgili alan kabulü |
| Kullanılacak i18n kütüphanesi | TBD | Frontend teknik tasarımı |
| Şema registry ve migration yaklaşımı | TBD | Backend teknik tasarımı |
| Dosya saklama, tarama ve retention politikası | TBD | Güvenlik ve veri yönetimi |

---

## 16. Kaynaklar ve dayanaklar

Aşağıdaki kaynaklar, belgedeki standart ve teknik dayanakların izlenebilmesi için eklenmiştir. Resmî standart veya spesifikasyon niteliğinde olmayan açıklayıcı dokümanlar ayrıca değerlendirilmelidir. Kaynaklara erişim tarihi: **2026-12-01**.

### Erişilebilirlik ve klavye

1. W3C — [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG/). Klavye erişimi, klavye tuzağı, odak, kontrast ve diğer başarı kriterleri.
2. W3C WAI — [ARIA Authoring Practices Guide: Developing a Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/). Özel widget'larda focus yönetimi ve klavye etkileşimi örüntüleri.

### Uluslararasılaştırma, tarih/sayı/para ve yön

3. Unicode Consortium — [Unicode Common Locale Data Repository (CLDR), UTS #35](https://www.unicode.org/reports/tr35/). Locale kimlikleri, tarih, saat, saat dilimi, sayı, para birimi, ölçü ve diğer yerel veri kuralları.
4. MDN — [Intl.DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat). JavaScript'te locale duyarlı tarih/saat biçimlendirme API'si.
5. MDN — [Intl.NumberFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat). JavaScript'te locale duyarlı sayı/para biçimlendirme API'si.
6. W3C — [Internationalization Best Practices for Spec Developers](https://www.w3.org/TR/international-specs/). Metin yönü, RTL ve bidirectional metin gereksinimleri.
7. IANA — [Time Zone Database](https://www.iana.org/time-zones). Dünya çapındaki saat dilimi kuralları ve değişiklikleri.
8. ISO — [ISO 4217 Currency Codes](https://www.iso.org/iso-4217-currency-codes.html). Para birimlerinin üç harfli ve sayısal kodları.
9. UCUM — [Unified Code for Units of Measure](https://ucum.org/ucum). Bilim, mühendislik ve iş alanlarında ölçü birimlerinin makine tarafından belirsizsiz ifade edilmesi.

### Dosya formatı ve şema

10. IETF — [RFC 4180: Common Format and MIME Type for CSV Files](https://www.rfc-editor.org/rfc/rfc4180.html). CSV için yaygın biçim ve MIME türü; RFC'nin bilgilendirici statüde olduğu unutulmamalıdır.
11. W3C — [Model for Tabular Data and Metadata on the Web](https://www.w3.org/TR/tabular-data-model/) ve [Metadata Vocabulary for Tabular Data](https://www.w3.org/TR/tabular-metadata/). Tablo verisi ve metadata'nın doğrulama/gösterim/dönüştürme için modellenmesi.
12. JSON Schema — [Specification](https://json-schema.org/specification). Bu belge hazırlanırken yayımlanmış güncel spesifikasyon sürümü 2020-12'dir; uygulama seçimi sırasında yeniden kontrol edilmelidir.

### Eşzamanlı güncelleme ve kayıp değişiklikleri önleme

13. IETF — [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html). `If-Match` koşullu isteğinin birden fazla istemcinin aynı kaynağı değiştirmesi halinde kayıp güncellemeyi önlemek için kullanılması.

### Özellik izlenebilirliği ve değişiklik kontrolleri

- NASA SWE-052, gereksinimden tasarım, kod ve teste çift yönlü izlenebilirliği ve değişiklik etkisini ele alır. [NASA Yazılım Mühendisliği El Kitabı](https://swehb.nasa.gov/spaces/SWEHBVD/pages/102695427/SWE-052%2B-%2BBidirectional%2BTraceability)
- Spotify, Backstage kataloğu üzerinden sahipliği ve bileşen bağlamını ekipler ve ajanlar için erişilebilir tutuyor. Soundcheck tanımlı kontrollerin durumunu görünür kılıyor. [Spotify Engineering](https://engineering.atspotify.com/2026/6/code-with-claude-coding-is-no-longer-the-constraint) · [Backstage katalog biçimi](https://backstage.io/docs/features/software-catalog/descriptor-format/)
- Google, hızlı birleştirme öncesi testlerden sonra daha geniş etkilenen testleri çalıştıran kendi yaklaşımını belgeliyor. [Software Engineering at Google](https://abseil.io/resources/swe-book/html/ch23.html)
- OpenAI Agents SDK ekibi, Codex ile tekrarlanabilir doğrulama ve inceleme için `AGENTS.md`, depo içi beceriler ve CI iş akışlarını kullanıyor. [OpenAI geliştirici yazısı](https://developers.openai.com/blog/skills-agents-sdk)

---

## 17. Sürüm geçmişi

| Sürüm | Tarih | Değişiklik |
|---|---|---|
| 0.1 | 2026-12-01 | İlk temel kapsam: çalışma alanları, kullanıcı tercihleri, i18n, erişilebilirlik, kaydetme/kurtarma, import/export, frontend/backend sınırları ve değişiklik kapısı. |
| 0.2 | 2026-12-02 | D-020 pilot sınırı, işletme ve çalışma alanı ayrımı, kişisel kayıt/taslak/finansal uygulama ayrımı ve aşamalı açılış. Sipariş ve rapor zamanı ile ihtiyaç halinde kur verisi kuralları eklendi. Pilot erişilebilirlik önceliği, düzenleme komutları, aşamalı kısayol ayarları ve sürükleme alternatifleri belirlendi. İlk kurulumda dil, temel işletme ayarları ve atlanabilir entegrasyon adımı tanımlandı. İşletme üyeliği, işlem izinleri ve kanal erişimi ayrıldı. Liste araması, filtre, boş durum ve dosya aktarım kapsamı tanımlandı. Adlandırılmış filtre ve sütun düzeni, görünüm paylaşımı, şablon aktarımı, sıralama, imleçli sayfalama, sayfa boyutu seçimi ve kaydırma sırasında gezinme kuralları eklendi. Özellik etki kaydı, gönderim yöntemi örneği ve belge sahipliği yönlendirmesi eklendi. Keşifte notları etki kaydına bağlama ve uygulama deposunda tek komut ile CI doğrulamasına geçme akışı tanımlandı. Pilot rolleri ve atamaları, finansal dönem kuralları, İkas alanının canlı doğrulaması, kur sağlayıcısı, tatil günü kuralı ve kütüphane seçimleri açık. |
| 0.2 (taslak güncellemesi) | 2026-12-03 | Ortak görünüm ayarları, sayfaya göre seçenek davranışı ve tasarım referansları eklendi. Çoklu tema, yüzey ve vurgu paleti mekanizması grafikler, bildirimler ve tüm bileşenler için tanımlandı. Resmî tema kaynakları bağlandı. Kesin paletler ve kütüphane seçimi açık. Arama kapsamları, pano, zaman çizelgesi ve zengin metin editörü yaklaşımları resmî kaynaklarla eklendi, çalışma alanı araştırmasına bağlandı. Sayfa ve kütüphane seçimleri açık. Sekiz analitik etkileşim önerisi mevcut notlarla eşleştirildi, eksik davranışlar ilgili bölümlere eklendi ve UX-001–UX-008 etki kayıtlarına bağlandı. Harita/tablo, dinamik ülke/şehir kaynağı ve eksik coğrafi veri kuralları UX-009'a bağlandı. Kullanıcı kararıyla Inter, varsayılan Standart olmak üzere kişisel Küçük/Standart/Büyük yazı boyutu ve mobil/tablet/masaüstü uyumu §8.4.2 ve UX-010’a eklendi; kesin tipografi ölçüleri tasarıma açık bırakıldı. Palet/mod ayrımı, her ailede açık/koyu karşılık, durum renklerinin anlamı ve grafik/harita katman kuralları UX-011 ile kaydedildi; palet sayısı ve kesin renk kodları açık bırakıldı. Yenileme/Geri/İleri, taslak kalıcılığı, bfcache/yetki kontrolü, iş devamlılığı ve bildirim/katman yönetimi resmî kaynaklar ve NAV/NTF kabul örnekleriyle UX-012/013’e bağlandı. Kesin bildirim konumu ve araç seçimi açık; uygulama testleri geliştirmeye bırakıldı. |
