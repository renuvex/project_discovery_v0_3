# Proje ajan çalışma rehberi

Bu dosya `PROJECT_DISCOVERY_V0_3` içindeki her çalışma için geçerlidir ve **fazdan bağımsız** çalışma kurallarını içerir. Projenin hangi fazda olduğu, nelerin tamamlandığı ve sıradaki kapı [Current_Status.md → Mevcut faz](docs/wiki/01_Project/Current_Status.md#mevcut-faz) içinden okunur; fazı bu dosyadaki bir cümleden çıkarma ve işi sıfırdan başlıyormuş gibi ele alma. *(Keşif fazı)* işaretli kurallar faz değişince [faz geçişi listesine](docs/wiki/01_Project/Current_Status.md#faz-gecisi) göre gözden geçirilir.

Keşif belgeleri ürünün geniş kapsamlı araştırma tabanıdır; çalışan ürün, onaylı mimari veya bütün özelliklerin ilk sürümde teslimi değildir. Belgelere [merkez indeksten](docs/INDEX.md) erişilir. SRC, D, G, A, OY ve aday öneklerinin anlamı [kimlik sözlüğündedir](docs/INDEX.md#kimlik-sozlugu).

## İlk giriş: bir kez yön bul

Yeni bir çalışma bağlamında, işe başlamadan önce şu sırayı izle:

1. [Merkez indeksteki görev tablosundan](docs/INDEX.md#goreve-gore-okuma) göreve uygun belgeyi veya bölüm bağlantısını bul. Önce o bölümü oku.
2. [Kısa çalışma bağlamı](docs/wiki/Hot_Context.md) ve [güncel durum](docs/wiki/01_Project/Current_Status.md) üzerinden mevcut fazı, açık kapıyı ve son yerel kontrol tarihini gör. Uygulama kanıtı için ilgili kaynak veya test kaydına git.
3. Görevi ilgilendiren ürün tanımı, ilk dilim ve veri/finans sınırlarını [PRODUCT-BASELINE.md](docs/PRODUCT-BASELINE.md) içinden kontrol et.
4. Görevi etkileyen kararları [DECISION-REGISTER.md](docs/DECISION-REGISTER.md) içinden doğrula. Onaylı D-006/008/013/014/016/017/018/019/020/021/023/024/025/026/027/028/029/030/031/032/033/034/035/036/037/038/039/040/041/042/043/044/045/046 ile açık kararları ve D-002'nin yalnız ilk satış altyapısı için çözülmüş kısmını ayır.
5. AI ile ilgili görevlerde kullanıcıya açık sohbet sınırını ve AI/hesaplama ayrımını [AI-AGENT-POLICY.md](docs/AI-AGENT-POLICY.md) içinden kontrol et.
6. Mimari görevlerde [ARCHITECTURE-HYPOTHESES.md](docs/ARCHITECTURE-HYPOTHESES.md) içindeki ilgili mantıksal alanları incele. Teknoloji ve fiziksel servis seçimini onaylı kararlardan doğrula.

Aynı çalışma bağlamında bu dosyalar değişmediyse her görevde yeniden tam okuma yapma; ilgili bölüme dön. Yeni ve bağımsız bir ajan oturumu önceki okumanın sürdüğünü varsayamaz ve bu kısa yön bulma adımını yeniden yapar. Bağlam özeti varsa değişebilen kararları ve dosyaları yerinde doğrula.

## Göreve göre derinleş

**Okuma bütçesi:** Keşif belgeleri uzundur (çoğu 45–135 KB). Bir yetenek üzerinde çalışmadan önce [ortak yetenek haritasında](docs/CAPABILITY-MAP.md) ilgili OY grubunu bul; aynı ihtiyacı tanımlayan adayları ve belgelerini oradan gör. Pilot (ikas → kârlılık) görevlerinde P katmanını ve haritada adı geçen pilot belgelerini kullan; Y ve U katmanındaki belgeleri görev doğrudan istemedikçe açma. Belgeyi baştan sona değil, ilgili başlığı arayarak oku.

İndeks doğrudan bir bölüme yönlendirmiyorsa belge içinde ilgili başlığı veya karar kimliğini ara ve o bölümü oku. Görev başka bir kurala, karara, kaynağa veya kabul örneğine dayanıyorsa ilgili bağlantıyı takip et ve okuma kapsamını gerektiği kadar genişlet. Birden çok alanı etkileyen görevlerde tablodaki ilgili satırları birlikte kullan. MVP kapsamını ve geliştirme sırasını karar kaydından doğrula.

| Görev / faz | İlgili bölümler için başvuru belgeleri |
|---|---|
| Ürün kapsamı, rakipler ve yetenek boşluğu | [Competitive Intelligence](docs/discovery/COMPETITIVE-INTELLIGENCE.md), [Product Capability Gap Analysis](docs/discovery/PRODUCT-CAPABILITY-GAP-ANALYSIS.md), [Holistic Ecosystem Capability Audit](docs/discovery/HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md) |
| Kurumsal ve sektörel veri bağlamı | [Enterprise Ecosystem Integration](docs/discovery/ENTERPRISE-ECOSYSTEM-INTEGRATION.md), [Cultural and Behavioral Propensity Intelligence](docs/discovery/CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE.md) |
| API entegrasyonu, veri alanı ve aşamalı açılış | [Integration Standard](docs/INTEGRATION-STANDARD.md), [çoklu kaynak ve finansal veri yeterliliği taslağı](docs/discovery/MULTI-SOURCE-FINANCIAL-READINESS.md), [merkez indeksteki entegrasyon kaydı](docs/INDEX.md#api-entegrasyon-kaydi), [belge şablonu](docs/integrations/TEMPLATE.md); varsa seçilen sağlayıcının kendi belgesi |
| Metrik, özel analiz ve simülasyon | [Custom Analytics and Simulation](docs/discovery/CUSTOM-ANALYTICS-AND-SIMULATION.md), [Metric Matrix Experience](docs/discovery/METRIC-MATRIX-EXPERIENCE.md), [Simulation Universe Experience](docs/discovery/SIMULATION-UNIVERSE-EXPERIENCE.md) |
| Bilimsel yöntem, Ar-Ge ve yetenek evrimi | [Adaptive Scientific Ecosystem and Innovation](docs/discovery/ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md), [Scientific Capability Evolution](docs/discovery/SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md), [Scientific Research Experience](docs/discovery/SCIENTIFIC-RESEARCH-EXPERIENCE.md), [Innovation R&D Lab Experience](docs/discovery/INNOVATION-RD-LAB-EXPERIENCE.md) |
| Erken sinyal, karar ve zamansal doğrulama | [Anticipatory Intelligence](docs/discovery/ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION.md), [Anticipatory Decision Experience](docs/discovery/ANTICIPATORY-DECISION-EXPERIENCE.md), [Temporal Intelligence](docs/discovery/TEMPORAL-INTELLIGENCE-AND-PROSPECTIVE-VALIDATION.md) |
| Kullanıcı deneyimi, terminal, iş birliği ve görselleştirme | [Living Scientific Experience Architecture](docs/discovery/LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md), [Professional Terminal Experience](docs/discovery/PROFESSIONAL-TERMINAL-EXPERIENCE.md), [Unified Workspace Experience](docs/discovery/UNIFIED-WORKSPACE-EXPERIENCE.md), [Scientific Interaction and Rendering](docs/discovery/SCIENTIFIC-INTERACTION-AND-RENDERING.md) |
| Çapraz kapsam ve tekrar denetimi | [Holistic Ecosystem Capability Audit](docs/discovery/HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md), [Holistic Experience Audit](docs/discovery/HOLISTIC-EXPERIENCE-AUDIT.md); ilgili özgün ve alan belgeleriyle iddiaları doğrula |

Bir iş kuralı, sayı veya atıf gerektiğinde [SOURCE-INDEX.md](docs/SOURCE-INDEX.md) üzerinden ilgili `SRC` bölümünü aç ve [sources/](docs/sources) içindeki özgün metni kontrol et. `SOURCE-INDEX.md` ve `source-sections.json` bölüm bulma araçlarıdır; atomik gereksinim veya test listesi değildir.

## Kanıt ve karar disiplini

- Kullanıcının güncel talimatlarını ve [karar kaydındaki](docs/DECISION-REGISTER.md) onaylı kararları uygula. Kaynak gereksinimi, araştırma adayı, hipotez, öneri, onaylı karar, test edilmiş uygulama ve üretim davranışını ayrı tut. Çelişkiyi kanıtıyla görünür kıl; sessizce yeni bir yetkili iş kuralı uydurma.
- `docs/sources/` içindeki 14 kopya sabittir. [source-manifest.json](docs/source-manifest.json), [source-sections.json](docs/source-sections.json) ve [SOURCE-INDEX.md](docs/SOURCE-INDEX.md) yalnız bu kopyalara bağlıdır. Dışarıdaki `rapor.md`, `rapor-parcalari` ve yeni araştırma belgelerini bu kaynak indeksine veya manifestine kendiliğinden ekleme. Yeni araştırma belgesini merkez INDEX'e ve ilgili alan belgelerine bağla.
- Ürün/marka adı seçme. Kullanıcıya açık AI sohbeti tasarlama. D-016 entegrasyon belgeleri ve aşamalı açılış, D-017 özel analiz/simülasyon keşfi, D-018 e-ticaret dışı kurumsal keşif kapsamıdır; tekil yetenek veya teslim tarihi onayı değildir.
- Finansal sonuç, tekilleştirme, attribution, bilimsel iddia veya sağlayıcı API alanı için gerçek veri/sözleşme olmadan destek veya doğruluk iddiası kurma. Hesaplanmayanı sıfır sayma; aynı olay birden çok kaynaktan gelse bile ayrı gelir/kişi/sipariş olarak sayma. Kaynak, tane, zaman, kimlik ve yetki kapsamını açık belirt.
- Teknoloji, fiziksel servis sınırı, sağlayıcı, lisans, performans veya mevzuat uygunluğu için güncel birincil kanıt ve gerekirse PoC/test ara. Örnek teknolojiyi seçilmiş mimari sayma. Yapılmamış araştırmayı, kullanıcı testini veya üretim doğrulamasını yapılmış gibi yazma.
- Özel bilimsel bilgi, müşteri verisi ve sırları istemciye veya yetkisiz AI sağlayıcılarına gönderme. Üretim değişikliği ve dış sisteme yazma için ilgili yetki ve karar sınırlarını uygula.
- *(Keşif fazı)* Geliştirme başlamadan önce ilgili [G0–G5 keşif kapılarına](docs/DECISION-REGISTER.md) göre ürün kapsamını, veri erişimini, tehditleri, referans doğruluk örneklerini ve kabul kriterlerini netleştir. Önemli yeni kararın kaynağını, gerekçesini, alternatifini, riskini, maliyetini, geri alınabilirliğini ve doğrulama kanıtını kaydet.
- *(Keşif fazı)* Yeni özellik veya ortak sözleşme değişikliğinde [Foundation özellik etki kaydını](docs/platform/foundation/CHANGE-CONTROL.md#135-özellik-etki-kaydı) kullan. Keşif notlarını, ilgili kararları ve alan kurallarını bu kayda bölüm bağlantılarıyla bağla.

<a id="arastirma-standardi"></a>
## Araştırma ve karar standardı

Önemli mimari bileşen, teknoloji, bilimsel yöntem, veri, güvenlik, finansal hesap, performans ve deneyim kararlarında [araştırma ve karar standardı](docs/RESEARCH-AND-DECISION-STANDARD.md) uygulanır (kullanıcı kararı, 6 Aralık 2026). Kısaca: araştırma derinliği kararın önemi, riski ve geri dönüş maliyetiyle orantılıdır (hafif / standart / tam); her bulgu kanıt sınıfıyla yazılır; teori, endüstri deneyimi ve başarısız yöntemler [bilgi kütüphanesinde](docs/INDEX.md#bilgi-kutuphanesi) problem alanı başına tek notta tutulur; **araştırma geliştirme onayı değildir**, kurulum ve kapsam genişletmesi kullanıcı onayı ister. Araştırma, kararı gündeme gelen bileşen için yapılır; bütün alanlar önceden araştırılmaz.

<a id="kod-dogrulama"></a>
## Kod doğrulama güvenceleri

Kod (mimari deneme ve ürün kodu) yazılırken ve değiştirilirken şu dört güvence uygulanır (kullanıcı kararı, 5 Aralık 2026):

1. **Önce kabul testi, sonra kod.** Bir özellik veya düzeltme yazılmadan önce korunması gereken değişmezler teste dönüştürülür; örneğin aynı veri iki kez işlenince toplam değişmez, eksik değer sıfır sayılmaz, farklı para birimi aynı toplamda birleşmez, eski gözlem güncel durumu geriye döndürmez. Finansal ve veri bütünlüğü kurallarında örnek tabanlı testlere ek olarak rastgele üretilmiş girdilerle özellik tabanlı (property-based) testler kullanılır. Testler boş veritabanının yanında dolu/var olan veritabanında da (geçiş ve tekrar çalıştırma) sınanır.
2. **Altın referans kontrolü.** Gerçek veriyle doğrulanmış toplamlar yalnız sayı olarak (kişisel veri ve ham yanıt olmadan) referans dosyasında tutulur; her değişiklikten sonra otomatik karşılaştırılır. Fark çıkarsa değişiklik kabul edilmez; fark bilinçli bir kural değişikliğinden geliyorsa gerekçesi ve kullanıcı onayı kaydedilir.
3. **Commit öncesi bağımsız inceleme.** Kodu yazan ajan dışında bir inceleme (ayrı inceleme ajanı veya kod incelemesi aracı) değişikliği doğruluk, kenar durum ve yeni açık açısından inceler. Düzeltmenin kendisinin yeni bir hata açıp açmadığı ayrıca kontrol edilir; bulgu varsa commit'ten önce giderilir veya risk kaydına bağlanır.
4. **İddia kanıt düzeyiyle söylenir.** "Doğrulandı" tek başına kullanılmaz; kanıt türü belirtilir: *gerçek veride ölçüldü*, *kullanıcı panelle karşılaştırdı*, *sentetik testte geçti*, *yalnız tasarım/kod okuması*, *test edilmedi*. Testin kapsamadığı koşul (ör. boş tabloda geçti, dolu tabloda denenmedi) açıkça yazılır.

Bu güvenceler test ve incelemenin bütün hataları bulacağı anlamına gelmez; amaç hatayı erken, gerçek veriye ve kullanıcıya ulaşmadan yakalamaktır.

<a id="kod-dili"></a>
## Kod dili

Kod evrenseldir ve İngilizce yazılır (kullanıcı kararı, 6 Aralık 2026). Kapsam: kod içi açıklamalar, değişken/fonksiyon/tablo/sütun adları, sözleşme (JSON şema) alan adları, test adları, log ve geliştiriciye dönük hata ayrıntısı metinleri, commit mesajları (6 Aralık 2026 kullanıcı kararı; önceki Türkçe commit mesajları değiştirilmez).

- Belgeler (`docs/`, README'ler) ve kullanıcıyla yazışma Türkçe kalır.
- Kullanıcıya görünen metin koda yazılmaz; merkezi dil sisteminden gelir ([D-024](docs/DECISION-REGISTER.md#onaylı-kararlar)).
- Mimari denemenin mevcut Türkçe açıklamaları ve adları toplu olarak çevrilmez: deneme kodu ürüne kopyalanmaz, ürün kodu ilk satırdan İngilizce yazılır. Denemeye bundan sonra eklenen kod İngilizce olur.
- Kod yalnız İngilizce terim kullanırken anlam kaymasın diye finansal terimlerin Türkçe–İngilizce karşılığı [finansal sözlükte](docs/discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#finansal-terimler) tutulur.

<a id="kod-duzeni"></a>
## Kod düzeni

Kod özelliğe/modüle göre gruplanır; birlikte değişen kod birlikte durur, birbirinden bağımsız kod ayrı durur (kullanıcı kararı, 6 Aralık 2026).

- **Uzunluk tek başına bölme gerekçesi değildir.** Bir dosya, içinde birden fazla bağımsız iş birleştiyse bölünür. Yalnız kısalsın diye bölmek mantığı dağıtır, bir değişiklik için çok sayıda dosya açmayı gerektirir ve okuyanın (insan veya ajan) hata yapma olasılığını artırır. Aynı konunun çok örnekli testi, tek modülün tabloları veya referans veri tablosu uzun olabilir.
- Dosyanın adı ne yaptığını söyler; dosyalar arası bağlantı açıktır (gizli, döngüsel bağımlılık yok).
- Veritabanı şeması modül başına ayrı dosyadadır; her modül kendi tablolarının sahibidir ([yapı sözleşmesi](docs/ARCHITECTURE-HYPOTHESES.md#cok-dilli-sozlesme)). Tablo değişiklikleri (migration) kodun içine gömülmez; ayrı klasörde, sıralı ve geri alınabilir tutulur. Seçilecek veritabanı erişim aracı şemayı modüllere bölmeyi desteklemelidir.
- Sağlayıcıya özel kod (ör. ikas bağlayıcısı) ile ortak altyapı ayrı klasörlerdedir ([ayrım tablosu](experiments/arch-spike/README.md#urun-koduna-gecis)).
- Sözleşmeler `contracts/` altında konu başına ayrı dosyadadır; testler konuya göre ayrı dosyalardadır.
- Üretilmiş dosyalar (sözleşmeden üretilen tipler) ve kilit dosyaları bu kuralın dışındadır; elle düzenlenmez.
- Mimari denemenin mevcut dosyaları bu kural için yeniden düzenlenmez (deneme kodu ürüne kopyalanmaz); ürün kodu ilk satırdan bu düzenle yazılır.

## Belge değiştirme kuralı

Alan belgelerini ait oldukları klasörde tut. Ortak platform belgeleri [docs/platform/](docs/platform/) altında yer alır. Kalıcı ayrıntıyı ilgili alan belgesinde güncelle ve diğer belgelerden o bölüme bağlantı ver.

Mevcut içeriği koruyarak en dar değişikliği yap. *(Keşif fazı)* Yeni araştırma/deneyim belgesini `docs/discovery/` altında, seçilen sağlayıcı belgesini `docs/integrations/` altında, yeni scriptleri proje kökündeki `scripts/` altında tut. `docs/sources/` yalnız sabit özgün kaynaklar içindir. Yeni veya taşınan belge için merkez INDEX bağlantısını, ilgili alan bağlantılarını, yerel dosya yollarını ve sabit kaynak hash'lerini kontrol et. Araştırma adayını onaylı karar gibi kaydetme; uygulama ve test sonucunu yalnız gerçekten yapıldıysa bildir.

`docs/wiki/` kısa proje hafızasıdır. Güncel durumu, açık soruları ve sonraki oturumlarda gerekli çalışma bilgisini özetle. Ayrıntı için ilgili alan belgesine veya karar kaydına bölüm bağlantısı ver. [Merkez indeksteki hafıza yönlendirmesi](docs/INDEX.md#gelistirme-hafizasi) bu notlara erişim sağlar.

Anlamlı faz, karar veya uygulama durumu değişince [Current_Status.md](docs/wiki/01_Project/Current_Status.md) ve gerekiyorsa kısa [Hot_Context.md](docs/wiki/Hot_Context.md) güncellenir. Küçük yazım/görsel düzeltmeleri için hafıza kaydı açma; yeni kod, test, entegrasyon veya hata sayfasını ancak gerçek kanıt oluştuğunda ekle.

Anlamlı belge taşıma veya wiki güncellemesinden sonra kökten `python scripts/wiki-audit.py` çalıştır. Bu yerel, salt okunur kontrol bağlantıları, kaynak hash'lerini ve belge yönlendirmesini sınar; içerik doğruluğunu veya uygulama testini kanıtlamaz. Küçük metin düzeltmeleri için zorunlu commit/push kapısı değildir.
