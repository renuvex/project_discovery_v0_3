# Araştırma, doğrulama ve karar standardı

[Merkez indeks](INDEX.md) · [Karar kaydı](DECISION-REGISTER.md) · [Mimari hipotezler ve ADR'ler](ARCHITECTURE-HYPOTHESES.md) · [Bilgi kütüphanesi](INDEX.md#bilgi-kutuphanesi) · [AGENTS.md](../AGENTS.md)

> **Belge kartı** · Durum: onaylı çalışma standardı (6 Aralık 2026 kullanıcı kararı) · Kapsam: önemli mimari bileşen, teknoloji, bilimsel yöntem, veri, güvenlik, finansal hesap, performans, kullanıcı deneyimi ve altyapı kararları

Bu belge, bir karar için **ne kadar** ve **nasıl** araştırma yapılacağını, kanıtın nasıl sınıflandırılacağını ve sonucun nereye yazılacağını tek yerde tanımlar. Kuralları kopyalamaz: mevcut araçlara bağlanır. Sağlayıcı entegrasyonları için ayrıntılı kural [INTEGRATION-STANDARD.md](INTEGRATION-STANDARD.md)'dir; kod için doğrulama güvenceleri [AGENTS.md](../AGENTS.md#kod-dogrulama)'dir.

**Temel ilkeler**

- Amaç hazır teknolojileri karşılaştırmak değil, çözülecek problemin teorik, matematiksel, bilimsel, algoritmik ve endüstriyel temelini anlayıp ona uygun çözümü seçmektir.
- **Araştırma geliştirme onayı değildir.** Araştırma sonucu yeni teknoloji kurulmaz, mevcut kapsam kendiliğinden genişlemez; karar ve kapsam yalnız kullanıcı onayıyla [karar kaydına](DECISION-REGISTER.md) girer.
- Büyük bir kurumun bir teknolojiyi kullanması, onun bizim için doğru seçenek olduğu anlamına gelmez; ölçek, iş yükü ve kısıtlar ayrıca karşılaştırılır.
- Araştırma, kararı gündeme gelen bileşen için yapılır; bütün alanlar önceden araştırılmaz ("ajanlar belge döngüsüne girmez", [Current_Status](wiki/01_Project/Current_Status.md#mevcut-faz)).

<a id="derinlik"></a>
## 1. Araştırmanın derinliği

Derinlik, kararın önemi, riski ve geri dönüş maliyetiyle orantılıdır.

| Düzey | Ne zaman | Gerekenler |
|---|---|---|
| **Hafif** | Küçük, kolay değiştirilen bağımlılık; tek modülü etkileyen yardımcı kütüphane | Lisans, bakım durumu, güvenlik duyuruları ve sürüm kontrolü; karar notu tek satır (commit mesajı veya ilgili README) |
| **Standart** | Bileşen veya kütüphane seçimi; bir alanın çalışma biçimini belirleyen ama değiştirilebilir seçim | Aşağıdaki süreçte 1, 3, 5, 6 ve 11. adımlar; [araç karar kartı](platform/tooling/TOOL-SELECTION-AND-PROTOTYPES.md#42-araç-değerlendirmesi-için-örnek-karar-kartı); resmî belge ve lisans kanıtı |
| **Tam** | Mimari karar; geri dönüşü pahalı seçim; finansal doğruluk, bilimsel yöntem, güvenlik, işletme izolasyonu, veri modeli veya çok kiracılı kaynak paylaşımı | 12 adımın tamamı, kabul kriteri deneyden önce, bağımsız inceleme, bilgi kütüphanesinde not, değişim tetikleri |

Düzey kararın başında yazılır. Sonradan risk büyürse düzey yükseltilir; düşürmek gerekçe ister.

<a id="surec"></a>
## 2. Süreç (12 adım)

| # | Adım | Nasıl, hangi araçla |
|---|---|---|
| 1 | Problemi, kullanım alanlarını ve gereksinimleri tanımla | Bütün kullanım alanları sayılır (ör. yalnız veri aktarımı değil; finansal hesap, rapor, bilimsel model, simülasyon, Ar-Ge). İlgili onaylı kararlar ve kabul kriterleri bağlanır. |
| 2 | Teorik, matematiksel, bilimsel ve algoritmik temeli öğren | Problemin bilinen modelleri, karmaşıklığı, doğruluk koşulları ve bilinen imkânsızlık/ödünleşim sonuçları (ör. tutarlılık–erişilebilirlik, adalet ölçüleri, sayısal kararlılık). Kaynak: bilimsel yayın, ders kitabı, resmî standart. |
| 3 | Endüstrideki gerçek uygulamaları araştır | Problemin niteliğine göre seçilen kurumlar, araştırma merkezleri ve açık kaynak projeler. Örnek alanlar ve kurumlar kapalı bir liste değildir: iş zamanlama (Pinterest, Meta, Amazon, Netflix), dağıtık sistemler (Google, AWS, Microsoft), önbellek ve tutarlılık (Meta, Cloudflare, Redis, Valkey), finansal doğruluk (Stripe, Adyen, bankalar), analitik (Google, ClickHouse, Databricks, Snowflake), bilimsel hesaplama (NASA, CERN), optimizasyon (Gurobi, IBM, OR-Tools), simülasyon (Ansys, MATLAB, Siemens), gerçek zamanlı akış (borsalar, büyük veri platformları), görselleştirme ve deneyim (Bloomberg, TradingView, Figma). |
| 4 | Karşılaşılan problemleri, başarısız yöntemleri ve geliştirilen çözümleri incele | Yalnız "ne kullanıyorlar" değil: neyi neden bıraktılar, hangi sınıra çarptılar, ölçek ve iş yükleri bizimkine ne kadar benziyor. |
| 5 | Adayları belirle | Hazır ürün, açık kaynak, yönetilen servis ve "kendimiz yazarız" seçenekleri birlikte; [katman ayrımı](platform/tooling/TOOL-SELECTION-AND-PROTOTYPES.md#41-mimari-katmanlara-göre-kullanım-modeli). |
| 6 | Karşılaştır | Doğruluk, güvenlik, veri bütünlüğü, performans, ölçeklenebilirlik, lisans, olgunluk, maliyet, bağımlılık, bakım ve çıkış planı; ölçüt listesi [TOOL-SELECTION §26](platform/tooling/TOOL-SELECTION-AND-PROTOTYPES.md#26-teknoloji-seçerken-özellikle-karşılaştırılacak-konular). |
| 7 | Deney gerekiyorsa kabul kriterini deneyden önce yaz | Kriter onaylandıktan sonra değiştirilmez; sonuç kritere uymazsa kriter değil sonuç raporlanır, kriter değişikliği ayrı kullanıcı kararıdır. |
| 8 | Uygun gerçek ve sentetik veriyle doğrula | Gerçek veri yalnız izinli ve gizlilik kurallarıyla ([PILOT-SLICE §3.8](PILOT-SLICE.md#gercek-veri)); ölçüm koşulları [performans standardına](platform/PERFORMANCE_ENGINEERING_STANDARD.md#teknoloji-poc-olcum-plani) göre (donanım, veri profili, tekrar sayısı). |
| 9 | Sınır durumlarını, hata senaryolarını ve eşzamanlılığı sına | Önce test, özellik tabanlı test, dolu veritabanı, tekrar ve kesinti ([kod doğrulama güvenceleri](../AGENTS.md#kod-dogrulama)). Tek koşu yetmez: sonuç değişkense tekrar sayısı ve dağılım yazılır. |
| 10 | Kritik kararı bağımsız incelemeden geçir | Kodu veya araştırmayı yapan dışında bir inceleme; düzeltmenin kendisi de yeniden incelenir. |
| 11 | Kararı, alternatifleri, kanıtı ve sınırları belgele | Karar satırı [karar kaydına](DECISION-REGISTER.md), ayrıntı ADR'ye (aşağıdaki şablon), kanıt ve öğrenilenler [bilgi kütüphanesine](INDEX.md#bilgi-kutuphanesi). |
| 12 | Gelişim yollarını ve ölçülebilir değişim tetiklerini yaz | "Şu ölçü şu eşiği aşarsa şu seçenek yeniden değerlendirilir"; eşikler kapasite kararlarında [D-005](DECISION-REGISTER.md)'e bağlanır. |

<a id="kanit"></a>
## 3. Kanıt sınıfları ve kaynak kaydı

Her bulgu bir kanıt sınıfıyla yazılır. Sınıflar birbirinin yerine geçmez.

| Sınıf | Örnek | Neyi gösterir | Neyi göstermez |
|---|---|---|---|
| Bilimsel yayın | Hakemli makale, tez, kabul görmüş ders kitabı | Yöntemin teorik doğruluğu, koşulları, sınırları | Bizim iş yükümüzde ve sürümümüzde aynı sonucu |
| Resmî standart veya mevzuat | ISO, RFC, IEEE, resmî gazete | Uyulması gereken kural | Uygulamanın doğruluğunu |
| Resmî teknik belge | Sürümlü ürün/proje belgesi | Belgelenen davranış (o sürüm için) | Belgelenmemiş davranışı; üretimde ölçeği |
| Kaynak kod | Belirli sürüm veya commit | Kodun gerçekte ne yaptığını | Gelecek sürümleri; desteklenen arayüz olduğunu |
| Resmî mühendislik yazısı | Şirketin kendi mühendislik blogu, konferans konuşması | O şirketin, o ölçekteki deneyimini | Bizim ölçek ve kısıtlarımıza uyduğunu |
| Bağımsız ölçüm veya inceleme | Üçüncü taraf benchmark, güvenlik denetimi | Ölçülen koşulda sonucu | Başka koşulu |
| Üretici iddiası | Pazarlama sayfası, üreticinin kendi benchmark'ı | Üreticinin iddiasını | Doğruluğunu |
| İkincil kaynak | Haber özeti, derleme blog | Birincil kaynağa yönlendirme | Birincil kaynağın yerine geçmez |
| Kendi testimiz | [AGENTS kanıt düzeyleri](../AGENTS.md#kod-dogrulama): *gerçek veride ölçüldü*, *kullanıcı panelle karşılaştırdı*, *sentetik testte geçti* | Bizim koşulumuzda sonucu | Sınanmamış koşulu (yazılır) |
| Kod veya tasarım okuması | Kodu çalıştırmadan inceleme | Olası davranışı | Çalışma anındaki davranışı |
| Hipotez | Henüz sınanmamış görüş | Araştırılacak soruyu | Hiçbir şeyi |

Eşleme: [LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE](discovery/LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md) içindeki kanıt türü A = bilimsel yayın, B = resmî standart veya teknik belge, C = hipotez. Keşif belgelerindeki `-RNN` araştırma referansları kendi belgelerinde kalır; yeni kayıtlar bu tabloyu kullanır.

**Kaynak kaydı alanları** (bilgi kütüphanesi notlarında her kaynak için): başlık ve adres; yayıncı; yayın tarihi ve ilgili sürüm; erişim tarihi ve yolu (doğrudan, tarayıcı eklentisiyle, ikincil kaynak üzerinden); kanıt sınıfı; kullanım bağlamı (ölçek, donanım, iş yükü); ne gösterdiği; sınırı (okunmayan kısım, özet olması, eski sürüm). Erişilemeyen kaynak uydurulmaz; "okunamadı" diye yazılır ve gerekirse başka erişim yolu denenir. Telif: kaynaktan uzun alıntı yapılmaz; kısa alıntı ve kendi özetimiz kullanılır.

<a id="uretim-kullanimi"></a>
**Üretim kullanımı ve kurumsal benimsenme (15 Aralık 2026 kullanıcı kararı).** Önemli teknoloji seçimlerinde deney sonuçlarına ek olarak gerçek üretim kullanımı ve sürdürülebilirlik incelenir. Bu inceleme deneyin yerine geçmez.

Bakılanlar:
- kullanan kurum;
- kullanımın kapsamı, tarihi ve sürümü;
- ölçek (kullanıcı, işlem, veri);
- kurumun kendi mühendislik yayını ve konferans sunumu;
- üreticinin vaka çalışması;
- üretimde yaşanan güvenlik, performans, yükseltme ve işletim sorunları;
- bağımsız güvenlik incelemesi ve açıklara müdahale geçmişi;
- bakım ekibi ve kurumsal destek;
- lisans değişikliği geçmişi;
- ücretsiz, açık kaynak, ticari ve yönetilen sürümler arasındaki gerçek yetenek farkı;
- çıkış yolu ve sağlayıcı bağımlılığını azaltma.

Kanıt kuralları:
- Her kullanım ilişkisi kaynakla doğrulanır. Listede adı geçen bir kurum, o teknolojiyi kullandığına dair ön kabul değildir.
- Kanıt sınıfları ayrı tutulur: kurumun kendi teknik yayını (resmî mühendislik yazısı), bağımsız kaynak, üreticinin vaka çalışması, açık kaynak kodu, pazarlama iddiası.
- Aşağıdakiler tek başına kapsamlı üretim kullanımı sayılmaz: üreticinin sitesindeki logo, satın alma veya yatırım ilişkisi, GitHub fork'u, indirme sayısı.
- Kurumsal referans bizim güvenlik kabul kriterlerimizi gevşetmez. Kritik deneyde başarısız olan aday, büyük kurumlarca kullanıldığı için başarılı sayılmaz.

Uygulama kuralları (15 Aralık 2026 eki):
- **Orantı:** Tam inceleme yalnız karar verilecek adaya yapılır; elenen aday için sürdürülmez.
- **Asgari set:** kurumun kendi yayını veya bağımsız kuruluşun vakası; güvenlik duyuruları ve **seçilen sürümün etkilenip etkilenmediği**; ana geliştirici sayısı; lisans geçmişi; bağımsız güvenlik incelemesi.
- **Doğrudan okuma:** Karar yalnız açılıp okunan sayfaya dayanır. Arama özeti sadece sayfa bulmaya yarar. Açılamayan sayfa "erişilemedi" diye yazılır.
- **Her kayıtta:** tarih, sürüm, kapsam, kanıt sınıfı ve sınır.
- **Eksiklik:** Referans bulunamaması FAIL değildir; "kanıt eksikliği" olarak yazılır.

Nihai öneride beş girdi birlikte değerlendirilir: deney sonucu, güvenlik gereksinimi, üretim referansı, işletim maliyeti ve sürdürülebilirlik.

<a id="kayit-yerleri"></a>
## 4. Nereye ne yazılır (tek kayıt ilkesi)

| İçerik | Tek yeri | Diğer belgeler |
|---|---|---|
| Kararın kendisi, onay tarihi, alternatifler, risk, geri alınabilirlik | [DECISION-REGISTER](DECISION-REGISTER.md) satırı | Bağlantı verir |
| Mimari bağlam, seçenekler, değişim tetikleri, açık gereksinimler | ADR (şimdilik [ARCHITECTURE-HYPOTHESES](ARCHITECTURE-HYPOTHESES.md) içinde) | Özet ve bağlantı |
| Teori, endüstri deneyimi, başarısız yöntemler, kaynak kayıtları, deney sonuçlarının yorumu | [Bilgi kütüphanesi](INDEX.md#bilgi-kutuphanesi) notu (`research/`) | Bağlantı verir |
| Deney kodu, ham ölçüm, test sayıları | Deneme klasörü README'si (ör. `experiments/arch-spike/services/queue/README.md`) | Bağlantı verir |
| Açık soru ve risk takibi | [Open_Questions](wiki/01_Project/Open_Questions.md) | Bağlantı verir |
| Sağlayıcı API davranışı | `integrations/` belgesi ([standart](INTEGRATION-STANDARD.md)) | Bağlantı verir |

Aynı kural iki belgede bağımsız cümlelerle yazılmaz; ikinci belge birinciye bağlantı verir.

<a id="adr-sablonu"></a>
## 5. ADR şablonu

Yeni ADR'ler bu başlıklarla yazılır; mevcut ADR'ler yerinde kalır ve ancak değiştiklerinde şablona taşınır.

1. **Bağlam:** problem, kullanım alanları, ilgili kararlar ve kabul kriterleri; araştırma derinliği (hafif/standart/tam).
2. **Seçenekler:** adaylar ve "kendimiz yazarız" dahil.
3. **Kanıt:** bilgi kütüphanesi notuna bağlantı; kendi deneyimizin sonucu kanıt düzeyiyle.
4. **Karar:** karar kaydı satırı (D-xxx) ve kapsamı (hangi faz, hangi bileşen).
5. **Bilinen sınırlar:** kararın kanıtlamadığı şeyler, başarısız veya eksik kalan ölçütler.
6. **Açık gereksinimler:** karardan bağımsız olarak ileride gerekenler ve aşaması.
7. **Gelişim yolları ve değişim tetikleri:** ölçülebilir eşik ve yeniden değerlendirilecek seçenekler.

<a id="uygulama"></a>
## 6. Uygulama

- Bir bileşenin kararı gündeme geldiğinde ilk iş araştırma derinliğini belirlemek ve [bilgi kütüphanesinde](INDEX.md#bilgi-kutuphanesi) ilgili notun var olup olmadığına bakmaktır; varsa güncellenir, yeni not açılmaz.
- Araştırma sırasında kurulum, indirme veya kapsam değişikliği gerekiyorsa önce kullanıcıya sorulur.
- Bu standarda uyum, belge denetimi (`python scripts/wiki-audit.py`) ile değil inceleme sırasında kontrol edilir; denetim yalnız bağlantıları sınar.
