# Performance Engineering Standard

> **Belge türü:** Performans bütçesi, SLO ve doğrulama için başvuru belgesi  
> **Durum:** Bağlayıcı olmayan ölçüm ve hedef taslağı — v0.2  
> **Tarih:** 2026-12-03  
> **İlişkili belgeler:** [`PLATFORM_FOUNDATION.md`](./PLATFORM_FOUNDATION.md), [`PLATFORM_TOOLING_CATALOG.md`](./PLATFORM_TOOLING_CATALOG.md)  
> **Amaç:** Arayüz, büyük veri çalışma alanları, API'ler ve hesaplama işleri için temsilî yükte ölçülebilecek performans seçeneklerini göstermek.

---

## 0. Bu belgenin kullanım kuralı

Bu belge geliştirme sırasında kullanılabilecek ölçüm senaryoları, başlangıç hedefleri ve araç adayları sunar. Her hedef, ölçüm koşulu, veri profili, cihaz/ağ sınıfı, yüzdelik dilimi ve kabul yöntemiyle birlikte değerlendirilir. Ürün kapasitesi, sayısal SLO'lar, RTO/RPO ve maliyet tavanı [D-005](../DECISION-REGISTER.md) kapsamında açık kalır. Araç ve yayın eşiği seçimi ilgili geliştirme aşamasında ele alınır.

Üç tür ifade kullanılır:

- **Standart referans:** Dışarıdan yayımlanmış teknik eşik veya standart.
- **Proje başlangıç hedefi:** Prototipte denenebilecek sayısal hedef. Ölçüm sonucu hedefi korumak, değiştirmek veya bırakmak için girdi sağlar.
- **TBD:** Ölçüm veya kapasite verisiyle karara bağlanabilecek açık hedef.

Performans değerlendirmesi, temsilî cihaz, ağ, veri hacmi ve eşzamanlı yük koşullarında kullanıcı deneyiminin ne kadar tutarlı olduğunu ölçer.

**Büyük veri yaklaşımı.** İstemci görünümün ihtiyaç duyduğu sayfa, görünür aralık veya özet verisini alır. Tam veri üzerinde yapılacak hesaplama uygun sunucu veya hesaplama katmanında yürütülür. Desteklenebilecek hacim ölçümle belirlenir.

---

## 1. Resmî web UX referansları

Google Core Web Vitals için yayımlanmış “good” eşikleri, gerçek kullanıcı ölçümünde (field data), mobil ve masaüstü ayrı olmak üzere p75 seviyesinde şöyledir:

| Metrik | Resmî iyi eşik | Ne ölçer? |
|---|---:|---|
| LCP | ≤ 2.5 saniye | Ana içeriğin yüklenmesi |
| INP | ≤ 200 ms | Etkileşime yanıt verme |
| CLS | ≤ 0.1 | Görsel yerleşim kararlılığı |

Kaynak: [Google — Web Vitals](https://web.dev/articles/vitals) ve [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals).

Bu eşikler genel web UX için referanstır. Özellikle analist workspace'inde sorgu çalışma süresi veya büyük simülasyonun tamamlanma süresini tek başına tanımlamaz. Uzun hesaplamalarda kullanıcıya hızlı geri bildirim, ilerleme, iptal ve kısmi sonuç sağlanması; hesaplamanın kendisinin asenkron çalışması beklenir.

Lighthouse navigasyon testi laboratuvar verisi üretir ve etkileşim için TBT'yi yardımcı sinyal olarak ölçer. INP saha ölçümü ayrı değerlendirilir. CrUX sayfa verisi herkese açık keşfedilebilirlik ve yeterli trafik gerektirir. Bu nedenle oturumlu pilot paneli için birinci taraf gerçek kullanıcı ölçümü değerlendirilebilir. Uygulama içi filtre değişiklikleri ayrıca kullanıcının doğru sonucu görmesine kadar ölçülebilir. [Web Vitals ölçüm yöntemleri](https://web.dev/articles/vitals#measure-core-web-vitals) · [CrUX metodolojisi](https://developer.chrome.com/docs/crux/methodology)

---

## 2. Önerilen ilk ürün hedefleri

Aşağıdaki değerler **ilk benchmark için ölçüm hipotezleridir**. İlgili yetenek geliştirildiğinde temsilî veri, donanım, ağ ve eşzamanlılık koşullarında değerlendirilir. Otomatik yayın kapısı veya üretim SLO'su oluşturmak ayrı karardır.

### 2.1. Uygulama kabuğu ve workspace

| İşlem | İlk hedef önerisi | Ölçüm koşulu |
|---|---:|---|
| Oturum açmış kullanıcının ilk anlamlı workspace görünümü | p75 ≤ 2.5 sn | Temsilî orta seviye cihaz ve normal geniş bant; cold/warm cache ayrı |
| Workspace'in etkileşime hazır olması | p75 ≤ 3 sn | Ağ, JS hydration ve temel kullanıcı verisi dahil |
| Kaydedilmiş layout'u geri yükleme | p95 ≤ 1 sn | Panel/sekme state'i ve gerekli metadata; veri sorguları hariç |
| Tab değiştirme / hazır paneli etkinleştirme | p95 ≤ 100 ms | Panel verisi önceden hazırken yerel UI etkileşimi |
| Split panel resize feedback | p95 ≤ 100 ms | Ana etkileşim tepkisi; ağır içerik render'ı ayrıca ölçülür |
| Komut paletini açma ve arama yanıtı | p95 ≤ 100 ms | Yerel komut registry ve klavye etkileşimi |
| Ana sayfa etkileşim yanıtı | INP ≤ 200 ms | p75 gerçek kullanıcı ölçümü; cihaz kırılımıyla |

### 2.2. API ve kullanıcı çalışma işlemleri

| İşlem | İlk hedef önerisi | Not |
|---|---:|---|
| Workspace/user preference gibi hafif API okuması | p95 ≤ 300 ms | Analitik sorgu ve dosya transferi hariç |
| Hafif API okuma p99 | ≤ 800 ms | Bölgesel ağ ve cache profili ayrıca ölçülür |
| Save/autosave acknowledgement | p95 ≤ 1 sn | Normal ağ koşulu; kalıcılık onayı ile UI optimistic state ayrı raporlanır |
| Job submission acknowledgement | p95 ≤ 300 ms | Hesabın bitiş süresi değil, kuyruğa alındığının kabulü |
| Uzun job için ilk durum/ilerleme bildirimi | ≤ 1 sn hedefi | Kuyruk ve event transport koşuluyla; polling yerine push mümkünse tercih edilir |
| Cancel isteğinin kabulü | p95 ≤ 500 ms | Gerçek worker durdurma süresi ayrı ölçülür |

Bu API değerleri yalnızca hafif metadata ve uygulama operasyonları için başlangıç hedefidir. Genel bir “her API p95 300 ms” taahhüdü değildir.

### 2.3. Data grid ve tablolar

| İşlem | İlk hedef önerisi | Not |
|---|---:|---|
| İlk görünür satırların gösterilmesi | p95 ≤ 1 sn | İstekten ilk viewport'un kullanılabilir olmasına kadar; server latency ayrı kırılır |
| Yerel sort/filter state feedback | p95 ≤ 100 ms | Yerel UI feedback; uzak sorgu tamamlanma süresi hariç |
| Server-side filter/sort | Sorgu sınıfına göre iç SLO adayı | Veri hacmi, cardinality ve concurrency ayrı değerlendirilir |
| Kaydırma akıcılığı | Temsilî 60 Hz cihazda 55–60 FPS başlangıç adayı | Uzun kaydırma, boyutlandırma ve yoğun kolonda kare süresi ve kaçan kare de ölçülür |
| Bellek davranışı | TBD | Dataset boyutuna değil, ekranda/önbellekte tutulan pencereye göre ölçülür |

**Tablo yaklaşımı.** Pilot ölçümünde [Foundation'daki sunucu taraflı sayfalama akışı](foundation/LISTS-AND-FILE-WORKFLOWS.md#87-ürünler-ve-siparişlerde-sayfalama) klavye ve ekran okuyucuyla da sınanır. [Sayfalama ölçüm senaryoları](#42-sayfalama-ve-ölçek-doğrulaması) sayfa boyutu ve derin gezinme adaylarını kapsar. Satır veya sütun sanallaştırma ve görünür aralığa göre veri yükleme, ölçüm ihtiyacı gösterdiğinde karşılaştırılır. Odak, satır/sütun başlıkları ve ekran okuyucu davranışı her adayda aynı akışla sınanır.

### 2.4. Grafik ve görselleştirme

| İşlem | İlk hedef önerisi | Not |
|---|---:|---|
| Veri hazır olduktan sonra ilk görünür grafik | p95 ≤ 1.5 sn | Grafik türü, seri sayısı ve cihaz profiliyle ölçülür |
| Tooltip, hover ve basit yerel etkileşim | p95 ≤ 100 ms | Ana veri sorgusu tetiklemeyen etkileşimler |
| Zoom/pan | Temsilî 60 Hz cihazda 55–60 FPS başlangıç adayı | Kare süresi ve kaçan karelerle birlikte ölçülür. Çok katmanlı grafik ayrı profil. |
| Ağır grafik / milyonlarca nokta | Asenkron / progressive | Downsampling, aggregation, LOD, Canvas/WebGL gibi yollar benchmark ile seçilir |

**Veri doğruluğu notu:** Görsel downsampling sadece çizim için azaltılmış temsil üretir. Ortalama, toplam, risk, finansal metrik veya bilimsel hesaplamanın doğruluğu için gereken tam veri hesabı yerine geçmez. Görsel örnekleme ile istatistiksel sampling açıkça ayrılmalıdır.

### 2.5. Grafik dışı uzun işlemler

Import/export, veri hazırlama, model çalıştırma, simülasyon, eğitim ve büyük rapor üretimi için tek bir sabit tamamlanma süresi hedefi belirlenmemelidir. Dosya hacmi, model karmaşıklığı, CPU/GPU, kaynak kotası ve eşzamanlılık etkili olacaktır.

Bunun yerine:

- İşin kuyruğa kabul edilme süresi ölçülür.
- İlk kullanıcı geri bildirimi ve ilerleme güncelliği ölçülür.
- Toplam çalışma süresi iş sınıfına göre SLO'ya bağlanır.
- CPU, RAM, VRAM, disk ve ağ tüketimi izlenir.
- İptal, retry, timeout ve kısmi çıktı oranı izlenir.
- Eşzamanlılık ve kaynak kotası, iş sınıfına ve işletme başına yük ölçümüne göre değerlendirilebilir.

### 2.6. Pilot için ilk ölçüm senaryoları

| Akış | Önerilen ölçüm |
|---|---|
| Genel Bakış'ı açma | Ekranın açılmasından işletmenin yetkili ilk sonucu veya bağlantısız boş durumun kullanılabilir olmasına kadar geçen süre. Soğuk/sıcak önbellek ayrı ölçülür. |
| İkas ilk aktarımı | İşin kabulü, varsa ilk kullanılabilir veri, ilerleme ve son durum ayrı ölçülür. Başarılı, kısmi, hatalı ve yeniden denenen aktarım ayırt edilir. |
| Tarih ve kanal filtresi | Kullanıcı eyleminden, seçilen tarih ve yetkili kanal için doğru sonuç veya geçerli boş/kısmi durum görünene kadar geçen süre. Sorgu ve tarayıcı çizimi ayrı izlenir. |

Prototip veya çalışan ekran üzerinden elde edilen ölçümler, hedef ve yayın eşiği tartışmasına girdi sağlar. Tarih ve kanal filtresi için [filtre ve dosya aktarma ölçümleri](#41-filtre-ve-dosya-aktarma-ölçümleri) bu senaryoyu ayrıntılandırır.

---

## 3. Yüksek veri hacminde UX'i koruma yaklaşımları

1. Browser'a bütün tabloyu veya ham dataset'i indirme. Sadece viewport/page ve gerekli kolonları al.
2. Büyük veride filtre, sıralama, gruplama ve agregasyon sunucu/veri motoru tarafında yürütülmeli.
3. Sayfalama veya görünür aralığa göre veri yükleme, sorgu ve kullanıcı ihtiyacına göre karşılaştırılır. Ofset kullanılıyorsa derin sayfalardaki davranış ölçülür.
4. Filtre değiştiğinde arayüz yalnızca son isteğe ait sonucu uygular. Eski istemci isteğinin iptali, sunucu sorgusunun veya arka plan işinin gerçekten durmasından ayrı değerlendirilir. Uzun işlerde iptal kabulü, durdurma ve son durum ayrı ölçülebilir. [WHATWG Fetch iptal sözleşmesi](https://fetch.spec.whatwg.org/#fetch-method)
5. Tablo sanallaştırması seçilirse çizim alanı görünür satırlar ve gerekçeli bir ön yükleme aralığıyla sınırlandırılır.
6. Grafiklerde zaman aralığına/zoom seviyesine göre uygun veri çözünürlüğü (level of detail) seçilmelidir.
7. Downsampling algoritması outlier, peak, min/max ve kritik olayları kaybetmeyecek şekilde seçilmeli; grafik tooltip'inde ham veriye drill-down yolu olmalıdır.
8. Büyük dosya parse/transform işlemleri main thread'de çalışmamalı; streaming, Web Worker veya backend job kullanılmalıdır.
9. CPU/GPU yoğun hesaplama UI thread'inden ayrılmalıdır.
10. Kapalı tab/hidden panel gereksiz polling, animasyon veya sorgu çalıştırmamalıdır.
11. Cache key tenant, user permissions, filters, data version ve locale/unit semantics'i doğru temsil etmelidir. Önbelleğin bütün kuralları: [önbellek ilkeleri](../ARCHITECTURE-HYPOTHESES.md#onbellek-ilkeleri).
12. Çok kiracılı sistemde bir tenant'ın aşırı sorgu veya simülasyon yükü diğer tenant'ların performansını sınırsız biçimde düşürmemelidir.
13. WebGL/WebGPU/Canvas kullanımı gerçek performans karşılaştırmasıyla kararlaştırılmalıdır; desteklenmeyen cihazlar için fallback bulunmalıdır.
14. “Saniyede X milyon satır” gibi benchmark iddiaları, donanım, veri tipi, filtre, sorgu, cache ve concurrency belirtilmeden yayınlanmamalıdır.

---

## 4. Benchmark veri ve yük profilleri

Pilot benchmark profili, hedef işletmenin veri yapısına göre tanımlanır. Sipariş ve kalem sayıları, tipik ve uzun tarih aralıkları, etkin bağlantılar ve eşzamanlı rapor/aktarım işleri ayrı belirtilir. Aşağıdaki hacimler, daha yüksek yükü incelemek için kullanılabilecek örnek ölçek senaryolarıdır:

| Profil | Örnek veri büyüklüğü | Amaç |
|---|---:|---|
| Small | 100 bin – 1 milyon kayıt | Normal etkileşim ve temel regresyon |
| Medium | 1 – 10 milyon kayıt | Yaygın kurumsal veri senaryoları |
| Large | 10 – 100 milyon kayıt | Büyük müşteri ve karmaşık filtreleme |
| Very large | 100 milyon – 1 milyar+ kayıt | Derin gezinme, geniş sorgular, toplulaştırma ve eşzamanlı arka plan işleri |

Bu değerler test profili örnekleridir; ürünün gerçek müşteri sözleşmesi veya kapasite garantisi değildir. Sorgu motorunun hangi veri hacmini hangi SLO ile destekleyeceği ayrı data architecture/capacity planında kararlaştırılmalıdır.

Her profil için:

- Satır sayısına ek olarak satır genişliği, kolon tipi, cardinality, null oranı, skew, indeks/partition, veri yaşı ve sıkıştırma oranı tanımlanmalı.
- Query shape: point lookup, range scan, aggregation, join, group-by, distinct, window ve time-series gibi farklı iş yükleri bulunmalı.
- Eşzamanlı kullanıcı/tenant sayısı gerçek kullanım tahmininden türetilmeli.
- Average, peak, spike ve soak testleri ayrılmalı.
- Cold cache ve warm cache sonuçları ayrı raporlanmalı.
- Veri sentetikse üretim dağılımına benzer skew ve cardinality taşımalı; hassas üretim verisi kontrolsüz kullanılmamalı.

### 4.1. Filtre ve dosya aktarma ölçümleri

| Akış | Ayrı ölçülecek süreler ve durumlar |
|---|---|
| Arama ve filtre | Kullanıcı eyleminden ilk görsel geri bildirime kadar geçen süre. Son geçerli istekten doğru ve yetkili ilk sayfanın, geçerli boş durumun veya hata mesajının görünmesine kadar geçen süre. Sunucu sorgusu ve tarayıcı çizimi ayrı izlenir. |
| Tam sonuç sayısı | İstekten aynı kapsam için doğrulanmış sayının görünmesine kadar geçen süre. Sayım ayrı yürütülüyorsa ilk sayfa ve sayımın hazır olma süreleri ayrı raporlanır. |
| Dışa aktarım | İsteğin arka plan işine kabulü, kuyrukta bekleme, dosyanın hazırlanması ve indirmeye hazır olması ayrı ölçülür. |
| İçe aktarım | Örnek dosyada doğrulama ve önizlemenin hazır olma süreleri ayrı ölçülür. Onay sonrası arka plan işinin kabulü, kuyrukta beklemesi ve tamamlanması ayrıca izlenir. |

Az, çok ve sıfır eşleşme soğuk ve sıcak önbellekte ayrı denenir. Kullanıcı hızla koşul değiştirdiğinde sırası dışında gelen eski yanıt listeyi veya sayacı değiştirmemelidir. Eşzamanlı dosya işleri sırasında filtre süreleriyle birlikte sonuç doğruluğu ve yetki sınırları da kontrol edilir. Aynı filtre ve veri kesiti için liste, tam sayaç ve filtreli dosya aynı yetkili kayıt kümesini kullanır. Dışa aktarım ve indirme yetkileri ayrı sınanır. Yetki reddi ve sorgu hatasının ne zaman göründüğü ayrı kaydedilir. İlk doğru sonuç ölçümünde doğrulanmış sıfır eşleşme geçerli sonuçtur. Geçerli denemelerde hata ve zaman aşımı §9'a göre başarısız sayılır.

Bir milyon ve bir milyar kayıt, temsilî veri dağılımıyla kullanılabilecek stres profilleridir. §2.3'teki yerel geri bildirim ve ilk görünür satır süreleri ilk hedef önerileri olarak kalır. İş yüküne özgü eşikler, p95 süreleri, hata oranı ve eşzamanlılık ölçümleri üzerinden [D-005 kapsamında](../DECISION-REGISTER.md) değerlendirilir.

### 4.2. Sayfalama ve ölçek doğrulaması

**Pilot ölçümü.** Ürünler ve Siparişler için **sayfa başına 50 kayıt** ölçülecek başlangıç adayıdır. 20 ve 100 gibi daha küçük ve daha büyük adaylarla aynı sorgu, görünür sütunlar, cihaz ve ağ koşullarında karşılaştırılır. Varsayılan boyut, sunulacak seçenekler ve sunucu üst sınırı liste bazında ölçümlerden sonra belirlenir. Kullanıcının birkaç sayfa boyunca tamamladığı işin süresi, ilk görünür satırlar, sonraki sayfa, taşınan veri ve tarayıcı kaynak kullanımı birlikte değerlendirilir. [Shopify liste sayfası örneği](https://help.shopify.com/en/manual/shopify-admin/productivity-tools/searching-filtering-views)

| Senaryo | Doğrulanacak davranış ve ölçüm |
|---|---|
| İlk, sonraki, önceki ve derin sayfa | İlk sonuç ve sayfa geçişi süreleri ayrı ölçülür. Derin sayfa sorgusunda ölçüm hazır geçerli imleçle başlar. O konuma kadar gezinmenin toplam süresi ayrıca raporlanır. Aynı sorgu ve sıralamayla, doğrudan sayfa atlama ihtiyacı varsa, imleçli yöntem ve derin ofset karşılaştırılır. |
| Sayfa boyutu değişimi | Sonraki bir sayfada örneğin 20 → 50 → 100 kayıt seçilir. Her değişimde etkin arama, filtre ve sıralamayla yeni ilk sayfa açılması, eski imlecin ve geciken yanıtın etkisiz kalması, etkin boyutun gösterilmesi doğrulanır. Desteklenmeyen istek boyutu ve daha önce saklanmış, artık geçerli olmayan tercih ayrı denenir. Sorgu süresi, gönderilen bayt, çizim ve tarayıcı belleği karşılaştırılır. |
| Kaydırma ve sayfa denetimleri | Kısa ve kaydırmasız liste, dikey veya yatay kaydırılan tablo, tüm sayfanın kaydığı ekran ve dar görünüm denenir. İlk, son ve kısmi sayfada denetim durumları, hızlı tekrarlı geçiş, son satırın ve kaydırma çubuğunun erişimi, klavye odağının görünürlüğü ve ekran okuyucu duyurusu kontrol edilir. |
| Eşit değerler ve sayfa sınırları | Aynı zaman damgalı siparişler, eşit stok değerleri, eksik değerler ve ilk/son sayfa denenir. Sabit veri kesitinde beklenen sıralı kayıt kimlikleriyle karşılaştırılır. Atlanan ve tekrarlanan kayıtlar ile doğru sınır göstergeleri ayrı kontrol edilir. |
| Arama, filtre ve sıralama yarışı | Derin bir sayfadan iki sorgu art arda uygulanır. Yeni sorgunun ilk sayfası, kapsamı ve sayacı doğrulanır. Geciken, tekrar gelen veya hatalı eski sayfa yanıtının bu durumu değiştirmediği sınanır. |
| Canlı güncelleme ve geri dönüş | Gezinirken yeni sipariş gelmesi, stok veya sipariş durumu değişiminin kaydı sayfa sınırının ötesine taşıması ve son sayfadaki kayıtların silinmesi denenir. Canlı gezinme ve sabit kesitle yürütülen sorgular ayrı ölçülür. Detaydan dönüşte odak ve geçersiz imleçte yetkili ilk sayfaya dönüş doğrulanır. |
| Geniş filtre, sayaç ve dosya | Az, çok ve sıfır eşleşme denenir. İlk sayfa, tam sayım ve dosyanın hazır olması ayrı ölçülür. Kesin tutarlılık istenen işlemde aynı sorgu ve veri kesiti için liste, sayaç ve dosya kapsamı karşılaştırılır. Sayfa ve dosya işlemi sırasında kanal erişiminin kaldırılması ayrıca sınanır. |
| Milyar kayıt ölçeğinde eşzamanlı yük | Test profili toplam veri hacmini, işletme ve kayıt türü başına hacmi, yetkili eşleşme sayısını, tarih aralığını ve satır genişliğini kaydeder. Milyar kayıt ve üzeri profilde, yoğun bir işletme ile çok işletmeye dağılmış yük ayrı denenir. Soğuk ve sıcak önbellekte, veri aktarımı ve büyük dışa aktarımlar sürerken dar ve geniş sorguların süreleri, hata oranı ve işletmeler arası erişim sınırı ölçülür. |

**Ölçek büyüdükçe.** Kararlı indeksli sıralama ve imleçli ilerleme temel karşılaştırma adayıdır. Geniş tarih aralığı, düşük seçicilikte filtre veya hesaplanan alana göre sıralama hâlâ fazla kayıt tarayabilir. Bu sorgular için filtre ve sıralamaya uygun indeksleme, tarih/işletme bazlı veri bölümleme ve desteklenen analitik sorgularda önceden hesaplanan sonuçlar ölçümle değerlendirilir. Geniş sorgu senkron bütçesini aşıyorsa daha dar sorgu ya da ilgili rapor ve dışa aktarım için arka plan işi değerlendirilebilir. [PostgreSQL derin ofset davranışı](https://www.postgresql.org/docs/current/queries-limit.html) · [Microsoft anahtar kümesi ve bileşik indeksler](https://learn.microsoft.com/en-us/ef/core/querying/pagination) · [Elasticsearch imleç ve sabit veri kesiti örneği](https://www.elastic.co/docs/reference/elasticsearch/rest-apis/paginate-search-results)

Her ölçümde p50/p95/p99 ve hata oranıyla birlikte taranan kayıt veya bayt, sunucu sorgu süresi, CPU/bellek, aktarım hacmi ve tarayıcı çizimi kaydedilir. Ölçüm koşulları ve kullanıcı/iş yükü §4'e göre belgelenir. Milyar kayıt ve üzeri profil stres senaryosudur. Kapasite ve kabul eşikleri [D-005](../DECISION-REGISTER.md) kapsamında değerlendirilir.

---

<a id="teknoloji-poc-olcum-plani"></a>
### 4.3. Teknoloji PoC ölçüm planı

**3 Aralık 2026 — G3 için ölçüm önerisi.** İlk karşılaştırma sentetik sipariş, kısmi iade, yeniden gelen olay ve eksik maliyet örneğiyle yapılabilir. G1/G2 kapsamında doğrulanan, kullanım izni olan temsili veri oluştuğunda veri dağılımı ve değişkenlik yeniden sınanır. Adaylar aynı beklenen sonuç, erişim kapsamı, sorgu, eşzamanlılık, altyapı kaynağı ve ölçüm koşullarında karşılaştırılır. Araç ve sürüm, veri kesiti, sıcak/soğuk önbellek durumu ve koşu tekrarı kaydedilir. [Açık kararlar D-005/008/009/012](../DECISION-REGISTER.md) · [Teknoloji adayları ve çalışma sınırları](../ARCHITECTURE-HYPOTHESES.md#api-ve-hesaplama-sinirlari)

**Hedef yük profili ([D-021](../DECISION-REGISTER.md#onaylı-kararlar)).** Teknoloji karşılaştırması pilot ölçeğiyle değil, hedef durumu temsil eden yükle yapılır: çok sayıda sentetik mağaza/tenant, birden çok bölgeyi temsil eden tenant dağılımı, sağlayıcı limitlerini taklit eden sahte API'ler (ikas için [yayımlanan limit](../integrations/commerce-platforms/IKAS.md#6-senkronizasyon-ve-değişiklik-güvenliği)), yeniden gelen ve sırası bozulan webhook'lar, eşzamanlı panel sorguları ve arka planda süren hesaplama işleri. Veri hacmi §4'teki Large ve Very large profilleriyle denenir. 4 Aralık 2026 itibarıyla dil karşılaştırması yerine seçilen yığında (TypeScript/Node.js + Python) [mimari deneme](../ARCHITECTURE-HYPOTHESES.md#poc-d008) önerilir; bu ölçüm planı o denemede kullanılır. Ek ölçüm: (tenant, sağlayıcı) başına adil zamanlama, bir büyük tenantın diğerlerinin gecikmesine etkisi ve tenant başına işletim maliyeti.

| Ölçüm alanı | Test edilecek davranış | Kaydedilecek ölçüm |
|---|---|---|
| API ve bağlayıcı | İkas aktarımı, yeniden gelen olay ve aynı anda yürüyen yetkili panel sorgusu. İki işletmede yetkisiz sorgu ve sonuç erişimi ayrı sınanır. | Aktarım hızı, tekrar sonucu, API p95/p99, hata oranı, sunucu CPU/RAM ve maliyet. |
| Finans ve veri erişimi | Tekilleştirme, kısmi iade ve para yuvarlaması referans sonuçlarla doğrulanır. Eksik maliyet açık gösterilir. Dar ve geniş filtrelerle aynı sorgu karşılaştırılır. | Sonuç tutarlılığı, sorgu planı, taranan kayıt/bayt, sorgu gecikmesi ve indeksin yazma maliyeti. |
| Simülasyon ve karma yük | Sabit veri/formül sürümüyle referans senaryo çalıştırılır. Ağır işler açıkken rapor ve iş durumu okunur. İptal, yeniden deneme, kota ve araştırma çıktısının işlemsel kayda etkisi sınanır. | İş kabulü ile tamamlanma süreleri, kuyruk beklemesi, işlem başı maliyet, CPU/RAM ve kullanılıyorsa GPU/VRAM. Panel p95/p99 aynı sırada ölçülür. |

Finansal doğruluk ve yetki kontrollerinden geçen koşular performans açısından karşılaştırılır. Bilimsel modelin geçerliliği için D-009 kapsamındaki kalibrasyon ve backtest ayrıca değerlendirilir. Sayısal kabul eşikleri ve maliyet bütçesi D-005'te, teknoloji ve yerleşim D-008'de açık kalır. Bu senaryolar henüz çalıştırılmamıştır. [Go profil ölçümü](https://go.dev/doc/diagnostics) · [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/sql-explain.html)

---

## 5. Cihaz ve ağ test matrisi

Kritik bir arayüz akışı için şu test boyutlarından ürünün destek kapsamına ve ölçüm ihtiyacına uyanlar seçilebilir:

- **Cihaz:** Düşük seviye desteklenen cihaz, yaygın orta seviye cihaz, yüksek performanslı cihaz.
- **Tarayıcı:** Desteklenen Chromium, Firefox ve WebKit/Safari sürümleri; işletim sistemi farkları.
- **Ekran:** 1366×768, 1920×1080, yüksek DPI ve dar viewport/tablet senaryoları.
- **Ağ:** Normal broadband, yüksek RTT, sınırlı bant genişliği, paket kaybı ve kısa süreli kesinti.
- **Oturum:** Cold start, warm start, cache dolu/boş, uzun süre açık kalan workspace.
- **Yük:** Tek kullanıcı, eşzamanlı kullanıcı, tenant başına yoğunluk ve çok kiracılı karma yük.

Tam cihaz/tarayıcı destek matrisi ürün kararıyla belirlenmeli ve test runner/CI konfigürasyonunda sürümlenmelidir.

---

<a id="istemci-performans-profilleri"></a>
### 5.1. Web, mobil ve Chrome istemci ölçümleri

| Yüzey | Önerilen gerçek cihaz ölçümü |
|---|---|
| Web paneli | Düşük ve orta sınıf desteklenen masaüstü ve telefonlarda rapor açılışı, filtre ve büyük grafik etkileşimi. Sunucu gecikmesi, yanıt boyutu ve istemci çizimi ayrı kaydedilir. Tarayıcı belleği, ana iş parçacığı CPU yükü, grafik kare süresi ve kaçan kareler ölçülür. Araç desteklediğinde GPU çizim yükü de profillenir. |
| Yerel mobil uygulama | Bu yüzey seçilirse gerçek iOS ve Android cihazlarda özet, uyarı ve iş takibi gibi seçilen akışlar ölçülür. Soğuk/sıcak açılış, tepki süresi, uygulama belleği, ağ ve pil etkisi ile çökme veya yanıt vermeme değerlendirilir. |
| Chrome eklentisi | Bu yüzey seçilirse izinli sayfada açılış, yanıt boyutu, sekmeye eklenen CPU/bellek yükü ve service worker yeniden başladığında iş durumunun geri alınması ölçülür. |

Laboratuvar yavaşlatması erken karşılaştırmaya yardımcı olur. Cihaz desteği ve kabul eşikleri, gerçek cihazda ağ, ekran, uzun oturum ve zayıf donanım koşullarına göre D-005 kapsamında belirlenecektir. [Chrome gerçek cihaz ölçümü](https://developer.chrome.com/blog/devtools-grounded-real-world) · [Android vitals](https://developer.android.com/google/play/vitals) · [Apple MetricKit](https://developer.apple.com/documentation/metrickit) · [Chrome service worker yaşam döngüsü](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle)

---

## 6. Benchmark ve profiling araçları

Araçlar aşağıdaki işlevler için değerlendirilebilir. Pilot için gerekli olanlar, ölçüm senaryosu ve işletim maliyetine göre seçilir.

- **Grafana k6:** API ve protokol seviyesinde load, stress, spike, soak ve threshold testleri.
- **Playwright:** Gerçek tarayıcı akışlarının E2E ve performans kontrolü.
- **Lighthouse CI:** Sayfa performans ve kalite regresyonu.
- **web-vitals:** Gerçek kullanıcı Core Web Vitals toplama.
- **Chrome DevTools:** Main-thread, layout, paint, memory ve network profili.
- **React DevTools Profiler:** Gereksiz render ve React commit süresi analizi.
- **Sentry Performance:** Üretim issue, trace ve browser/backend performans incelemesi.
- **OpenTelemetry:** Trace/metric/log standardizasyonu.
- **Grafana Pyroscope:** Sürekli CPU profiling ve flame graph.
- **Node.js profiler / Clinic.js / 0x:** Node runtime darboğazları.
- **py-spy / Scalene / Memray:** Python compute worker profiling.
- **NVIDIA Nsight Systems / Compute:** GPU ve CUDA iş yükleri.
- **WebPageTest:** Farklı lokasyon, ağ ve cihaz koşullarında web ölçümü.
- **size-limit / bundle analyzer:** Bundle boyut bütçesi ve değişiklik kontrolü.

---

## 7. CI/CD ve yayın kontrolü adayları

### Pull request sırasında

- Uygulanan kritik akışlar için küçük tarayıcı testleri ve bundle boyut farkı.
- İlgili ekran için Lighthouse CI veya eşdeğer laboratuvar ölçümü. Saha sonuçları ayrı raporlanır.
- İlgili özellik açıldığında sanallaştırma, sorgu iptali ve eski yanıtların sırasıyla ilgili regresyon senaryoları.

### Zamanlanmış ölçüm adayları

- k6 veya eşdeğeriyle olağan yük, tepe, ani artış ve gerektiğinde uzun süreli yük testleri. Tarayıcı ölçümü ve protokol yükü ayrı ele alınır. İsteklerin belirli bir hızla gelmesi ile eşzamanlı oturum sayısının sabit kalması farklı profillerdir. [Grafana k6 yük modelleri](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/)
- Büyük veri fixture'larıyla grid/chart/filter/sort/query senaryoları.
- Uzun süreli workspace kullanımında memory leak kontrolü.
- Tenant fairness ve job queue saturation testleri.

### Yayın öncesi değerlendirme

- Sonuçlar son karşılaştırılabilir referans ölçümüyle kıyaslanır.
- İlgili kritik akışlarda ölçülmüş p75/p95 ve hata oranı, varsa onaylanmış hedefle birlikte değerlendirilir.
- Performans gerilemesi incelenir. Varsa önceden onaylanmış yayın ve istisna kuralı uygulanır.

**Regresyon inceleme eşiği adayı.** %10'dan fazla p95 kötüleşme, ölçülmüş bir baz değer ve eşdeğer ortam/yük koşullarında tekrarlanabilir sonuç varsa incelemeye alınabilir. Örnek sayısı ve normal ölçüm değişkenliği dikkate alınır. Otomatik engelleme ancak ilgili yayın kuralı onaylandığında kullanılır.

---

## 8. Üretim gözlemlenebilirliği

Üretimde hangi göstergelerin izleneceği seçilen kullanıcı akışı ve yük profiline bağlıdır. Ölçüm adayları şunlardır:

- p50/p75/p95/p99 latency.
- Error rate, timeout, cancellation ve retry rate.
- Queue depth ve oldest job age.
- Tenant/user/workspace başına CPU, RAM, GPU, storage ve egress maliyeti.
- Browser INP/LCP/CLS ve JavaScript exception oranları.
- Table/chart interaction latency ve dataset/query class etiketleri.
- Autosave success/failure, conflict ve recovery oranı.
- Import/export başarısızlığı, validation error ve peak memory.
- DB/cache/network saturation ve downstream dependency latency.

Telemetry'ye hassas veri, ham query içeriği veya kişisel bilgi yazılmamalıdır. Etiket cardinality'si kontrol edilmeli; tenant ID gibi yüksek cardinality alanları sınırsız metric label olarak kullanılmamalıdır.

---

## 9. SLO tanımlama şablonu

Bir işlem için SLO tanımlanırken aşağıdaki örnek şablon kullanılabilir:

| Alan | Tanım |
|---|---|
| Service / feature | Hangi modül veya kullanıcı akışı? |
| User journey | Kullanıcının baştan sona yaptığı işlem |
| Workload class | Dataset, query shape, device, network, concurrency |
| Ölçülen gösterge (SLI) | Örneğin belirlenen süre içinde doğru filtre sonucu gösteren denemelerin, ölçüme giren tüm geçerli filtre denemelerine oranı. İyi olay ve geçerli olay ayrı tanımlanır. |
| Hedef (SLO) | Belirlenen değerlendirme penceresinde hedeflenen iyi olay oranı. Gecikme hedefinde iyi olayın süre sınırı ayrıca belirtilir. p95 gibi yüzdelik dilimler ölçüm özeti olarak raporlanabilir. |
| Ölçüm koşulu | Araç, ölçüm kaynağı (laboratuvar/saha), örnekleme, ortam, sürüm, pencere ve asgari geçerli örnek sayısı. Yetersiz örnek ayrı raporlanır. |
| Dahil etme ve istisnalar | Hata, zaman aşımı, iptal, eksik telemetri ve kısmi sonucu nasıl saydığımız. Örneğin ölçülen akışta geçerli bir denemenin zaman aşımı başarısız sonuçtur. |
| Baseline | Mevcut ölçüm ve benchmark version |
| Hata bütçesi | Oran biçimindeki onaylı SLO için ölçüm penceresindeki izinli başarısızlık payı ve bu pay tükendiğinde uygulanacak karar. |
| Owner | Teknik sahip ve onaylayan |
| Remediation | Hedef aşılırsa uygulanacak aksiyon |

---

## 10. Güncelleme tetikleyicileri

Bu belge aşağıdaki durumlarda gözden geçirilebilir:

- Yeni grafik, grid, editör veya workspace motoru eklendiğinde.
- Yeni veri hacmi sınıfı, query engine veya büyük müşteri segmenti destekleneceğinde.
- Yeni GPU/HPC/simülasyon worker'ı veya tenant quota modeli eklendiğinde.
- UI bundle veya client-side rendering yaklaşımı değiştiğinde.
- Yeni browser/device support sözleşmesi yayımlandığında.
- Üretim telemetry'si hedeflerin gerçekçi olmadığını gösterdiğinde.
- Büyük performans regresyonu veya memory leak yaşandığında.

Yeni bir özellik geliştirilirken [Foundation değişiklik kontrolü](foundation/CHANGE-CONTROL.md#13-değişiklik-kontrol-kapısı-foundation-change-gate) ve bu belgedeki ilgili ölçüm senaryoları gözden geçirilebilir.

---

## 11. Kaynaklar

- [Google Web Vitals](https://web.dev/articles/vitals)
- [Google Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)
- [Chrome UX Report metodolojisi](https://developer.chrome.com/docs/crux/methodology)
- [Chrome DevTools kare analizi](https://developer.chrome.com/docs/devtools/performance/reference#frames)
- [Grafana k6](https://grafana.com/docs/k6/latest/)
- [Grafana k6 — Load testing websites](https://grafana.com/docs/k6/latest/testing-guides/load-testing-websites/)
- [Grafana k6 — Açık ve kapalı yük modelleri](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/)
- [Google SRE — SLO uygulama rehberi](https://sre.google/workbook/implementing-slos/)
- [OpenTelemetry](https://opentelemetry.io/docs/)
- [Grafana Pyroscope](https://grafana.com/docs/pyroscope/latest/)
- [Playwright](https://playwright.dev/docs/intro)
- [Lighthouse](https://developer.chrome.com/docs/lighthouse/)
- [Chrome DevTools Performance](https://developer.chrome.com/docs/devtools/performance/)
- [React Profiler](https://react.dev/reference/react/Profiler)

---

## 12. Sürüm geçmişi

| Sürüm | Tarih | Değişiklik |
|---|---|---|
| 0.1 | 2026-12-02 | İlk performans standardı taslağı; Core Web Vitals referansları, başlangıç UX hedefleri, büyük veri UX kuralları, benchmark profilleri, CI/release gate ve üretim telemetry kapsamı. Pilot sayfa boyutu adayları, kaydırma sırasında gezinme testleri ve milyar kayıt ölçeğinde sayfalama ölçümleri eklendi. |
| 0.2 | 2026-12-03 | G3 için API, finans ve simülasyon karşılaştırmaları ile web, mobil ve Chrome cihaz profilleri eklendi. Adaylar ve kabul eşikleri açık. |
