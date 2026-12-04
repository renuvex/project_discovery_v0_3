# Tercihler, kaydetme ve kurtarma

> Foundation v0.2 inceleme taslağı, §3, §6–6.4

[Konu haritası](../PLATFORM_FOUNDATION.md#konu-haritasi) · [Göreve göre okuma](../../INDEX.md#goreve-gore-okuma)

## 3. Kişiselleştirme ve kullanıcı tercihleri

Kişiselleştirme yalnızca renk/tema seçimi değildir. Tercihler açık kapsam ve öncelik kurallarıyla yönetilmelidir.

### 3.1. Açılış sırası belirlenecek tercihler

Tercihlerin kapsamı ve sahipliği baştan düşünülür. Pilot için gerekli tercih kontrolleri kullanıcı akışına göre seçilir. Bu liste olası ürün yeteneklerini gösterir.

- Dil/locale.
- Saat dilimi.
- Tarih, saat, sayı ve para birimi gösterim tercihleri.
- Ölçü birimi sistemi veya ilgili birim tercihleri.
- Tema görünüm modu, yüzey paleti ve vurgu rengi için [çoklu tema mekanizması](APPLICATION-SHELL-AND-DESIGN.md#841-çoklu-tema-ve-renk-paleti-mekanizması).
- Arayüz yoğunluğu: rahat/standart/sıkı gibi seçenekler.
- Tablo satır yüksekliği, varsayılan kolon yoğunluğu ve desteklenen listelerde [sayfa başına kayıt tercihi](LISTS-AND-FILE-WORKFLOWS.md#87-ürünler-ve-siparişlerde-sayfalama).
- Varsayılan açılış workspace'i.
- Kısayol haritası ve sonraki fazda değerlendirilecek kişisel tuş eşlemeleri.
- Hareket azaltma tercihi (`prefers-reduced-motion` ile uyumlu).
- Bildirim tercihleri.
- Erişilebilirlik için gerekli görünüm/odak tercihleri.

### 3.2. Tercih kapsamı ve öncelik

- Organizasyon yöneticisi güvenlik veya uyumluluk nedeniyle bazı ayarları zorunlu kılabilir.
- Kullanıcı kişisel tercihlerini yönetebilir.
- Workspace, yalnızca anlamlı olduğunda çalışma bağlamına özgü görünüm ayarları taşıyabilir.
- Cihaza özgü ayarlar (örneğin dar ekran panel yerleşimi) kullanıcı profilindeki genel tercihlerden ayrılabilir.

**MUST:** Bir tercihin hangi kapsamda olduğu (organization, user, workspace, device) açıkça tanımlanmalıdır. Birbirine zıt ayarlar için öncelik sırası dokümante edilmelidir.

**ÖNERİLEN öncelik:** Zorunlu organizasyon politikası → kullanıcının kişisel tercihi → workspace'e özgü görünüm tercihi → cihaz/oturum varsayılanı. Bu sıra her ayar türü için ayrıca doğrulanmalıdır; her ayarda workspace override anlamlı değildir.

---

## 6. Otomatik kaydetme, sürümleme ve çalışma kurtarma

Analiz, formül ve rapor gibi kullanıcı emeği içeren nesnelerde kayıt durumu ve çalışma kurtarma davranışı, işlemin etkisine göre tasarlanır.

| Kayıt türü | Önerilen davranış |
|---|---|
| Kişisel filtre, sütun sırası veya panel düzeni | İlgili tercih destekleniyorsa kişisel kapsamda otomatik kaydedilebilir. Ekip görünümü kendi sürümünde kalır. |
| Maliyet veya dosya aktarımı taslağı | İzin verilen kapsamda kurtarılabilir. Arayüz taslak, bekleme, çakışma ve hata durumlarını gösterir. Raporlar son uygulanmış veriyi kullanır. |
| Raporlara etki eden finansal düzeltme | Etkilenen işletme, kanal, dönem ve rapor sonucu önizlenir. Yetkili uygulama işlemi, gerekçesi ve etkisiyle izlenir. Ekranda uygulama durumu taslak durumundan ayrı gösterilir. |

Rapor veya çalışma alanı revizyonu geri yüklendiğinde finansal kayıtlar kendi revizyon akışını izler. Dış sağlayıcıya yazma ve finansal kabul sınırları D-003 ve D-004 kapsamında açıktır. [Manuel girdi ve düzeltme](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#6-otomatik-veri-manuel-girdi-ve-düzeltme) · [Karar kaydı](../../DECISION-REGISTER.md)

### 6.1. Otomatik kaydetme

- **MUST:** Kullanıcıya kaydetme durumu görünür olmalıdır: değişiklik var, kaydediliyor, kaydedildi, çevrimdışı, hata veya çakışma.
- **MUST:** Otomatik kaydetme başarısız olduğunda kullanıcıya sessizce başarılıymış gibi gösterilmemelidir.
- **MUST:** Tekrar gönderilebilen kaydetme işlemlerinde ağ hatası sonrası güvenli yeniden deneme ve tutarlı sonuç sağlanmalıdır. Çevrimdışı işlem kuyruğunun kapsamı açıktır.
- **MUST:** Aynı kaydetme isteğinin tekrar gönderilmesi çift kayıt veya yinelenen yan etki üretmemelidir; uygun işlemlerde idempotency mekanizması kullanılmalıdır.
- **MUST:** Birden fazla sekme/cihaz aynı nesneyi düzenlediğinde son yazanın sessizce diğer değişikliği ezmesi engellenmelidir.
- **SHOULD:** Sunucu revizyonu veya ETag gibi sürüm belirteci üzerinden optimistic concurrency control uygulanmalıdır. Çakışmada kullanıcıya iki sürüm ve birleştirme/yeniden yükleme seçeneği sunulmalıdır.
- **SHOULD:** Kaydetme gecikmesi/debounce uygulanabilir; fakat debounce süresi veri kaybı riskine karşı değerlendirilmelidir.
- **MUST:** Kritik içerik için sekme kapanması, tarayıcı çökmesi veya bağlantı kopması sonrası kurtarma akışı test edilmelidir.

### 6.2. Revizyon ve geçmiş

- Artifact'lerin değişiklik geçmişi ve revizyon kimliği olmalıdır.
- Revizyonların kim tarafından, ne zaman ve hangi değişiklikle oluştuğu izlenebilmelidir.
- Kullanıcı önceki sürümü görüntüleyebilmeli; gerekli yetkilerle geri yükleyebilmelidir.
- Geri yükleme, geçmişi silip üzerine yazmak yerine yeni bir revizyon oluşturmalıdır.
- Saklama süresi, hassas içerik ve organizasyon politikalarına göre belirlenmelidir.
- Geri yüklenen veya içe aktarılan nesnenin bağlı olduğu veri kaynakları/şema sürümleri artık mevcut değilse durum açıkça belirtilmelidir.

### 6.3. Undo / Redo

- **MUST:** Geri al/ileri al davranışı işlem türüne göre tanımlanmalıdır.
- **SHOULD:** Düzenleme geçmişi komut/işlem tabanlı modellenmeli; yalnızca tüm nesnenin kopyalarını her tuş vuruşunda saklamak varsayılan yöntem olmamalıdır.
- **MUST:** Undo/Redo kapsamı görünür olmalıdır: aktif editör, aktif artifact veya workspace içi işlem gibi.
- **MUST:** Geri alınamayacak dış yan etkiler (ör. harici sisteme gönderilmiş işlem) normal metin düzenlemesi gibi sunulmamalıdır.
- **MUST:** İşlem sonrası undo/redo yapılabiliyor mu, hangi koşullarda sona eriyor ve başka kullanıcı değişikliğiyle nasıl etkileşiyor tanımlanmalıdır.
- **MUST:** Aktif editörde geri alma, kişisel değişikliğin kapsamıyla sınırlı olmalı ve başka sekme veya kullanıcının güncel revizyonunu sessizce ezmemelidir. Çakışmada mevcut sürüm korunur ve çözüm kullanıcıya gösterilir.
- **MUST:** Raporlara uygulanmış finansal değişiklikler yetkili, önizlemeli ve izlenebilir düzeltme akışıyla ele alınmalıdır.
- **SHOULD:** Klavye kısayolları `Ctrl/Cmd + Z` ve uygun platform karşılığı Redo kısayoluyla uyumlu olmalıdır.

### 6.4. Oturum devamı ve kurtarma

- Oturum devamı özelliği açıldığında kullanıcı yetkili çalışma bağlamına ve uygun açık sekmelerine dönebilmelidir.
- Kaydedilmemiş değişiklik bulunuyorsa açık sekme/çıkış durumunda koruma uyarısı veya otomatik kurtarma mekanizması olmalıdır.
- Çevrimdışı çalışma destekleniyorsa hangi işlemlerin çevrimdışı yapılabildiği ve senkronizasyon çatışmasının nasıl çözüldüğü açık olmalıdır.
- Yerel kurtarma verisi hassas bilgi içerebilir; cihazda saklama, şifreleme, temizleme ve oturum kapatma davranışı güvenlik incelemesinden geçmelidir.

#### 6.4.1. Yenileme, tarayıcı geçmişi ve güvenli dönüş

**Kullanıcı kararı — 3 Aralık 2026.** Yenileme ve tarayıcının Geri/İleri davranışı entegrasyondan bağımsız ortak sözleşmedir. Kullanıcı emeği, gezinme bağlamı ve sunucuda devam eden işler ayrı yönetilir. Aşağıdaki kabul örnekleri geliştirme aşamasında çalıştırılacaktır; mevcut bir uygulamanın doğrulandığı anlamına gelmez. İzlenebilirlik: [UX-012](FEATURE-IMPACT-RECORDS.md#137-uiux-mekanizmalarının-etki-kayıtları).

- **Korunacak bağlam.** Desteklenen ekranda çalışma alanı, işletme, kanal, dönem, uygulanmış arama/filtre, sıralama, sütun düzeni ve sayfa boyutu doğru sahiplik kapsamında geri yüklenir. Adlandırılmış görünümü değiştirmek ayrı işlemdir; geçici gezinme kaydı ekip görünümünü otomatik güncellemez. URL, sunucu kaydı ve yerel önbelleğin sorumlulukları [§2.3](WORKSPACE-AND-ACCESS.md#23-yerleşim-ve-durumun-saklanması) ve [§8.2](APPLICATION-SHELL-AND-DESIGN.md#82-durum-yönetimi-sınırları) ile birlikte tanımlanır. Sırlar ve hassas içerik URL veya geçmiş nesnesine yazılmaz.
- **Geçmiş ve liste konumu.** Sayfa/kayıt açma gibi anlamlı geçişler tarayıcı geçmişiyle uyumlu olur; arama kutusundaki her harf, hover veya tooltip ayrı geçmiş adımı oluşturmaz. Her ekran yeni geçmiş adımı ile mevcut adımı güncelleme sınırını belirler. Geri/İleri, editörün Undo/Redo işlemi değildir; uygulanmış finansal kaydı geri almaz. Aynı sorguda detaydan dönüşte geçerli sayfa, mümkün olan liste/satır konumu ve odak korunur. Kayıt kaldırılmışsa veya imleç geçersizse [§8.7](LISTS-AND-FILE-WORKFLOWS.md#87-ürünler-ve-siparişlerde-sayfalama) uyarınca filtre/sıra korunarak geçerli konuma dönülür ve neden açıklanır. Her koşulda aynı piksel veya eski kayıt penceresi vaat edilmez.
- **Uygulama içi çıkış koruması.** Uygulamanın yönettiği geçişte korunmamış değişiklik varsa uygun erişilebilir diyalog sunulur. Ekranın desteklediği durumda seçenekler Taslağı kaydedip ayrıl / Değişiklikleri bırak / Düzenlemeye devam et olabilir. Kaydedip ayrıl, tanımlanan kalıcılık düzeyinin onayı gelmeden başarılı sayılmaz; hatada düzenleme korunur. Taslak güvenle korunmuşsa sıradan geçiş gereksiz onay istemez. Geçiş iptali tarayıcı geçmişinde döngü oluşturmaz veya kullanıcıyı sayfaya hapsetmez.
- **Tarayıcıdan ayrılma sınırı.** Yenileme, sekme kapatma veya uygulama dışına geçiş için yalnız korunmamış çalışma gerektiğinde tarayıcının standart `beforeunload` uyarısı kullanılabilir. Metin ve görünüm tarayıcıya aittir; kendi diyalog tasarımımızla değiştirilmesi veya her durumda gösterilmesi garanti edilmez. Uygulama içi Geri/İleri ile yeni belgeye/başka siteye geçiş aynı mekanizma sayılmaz. Kayıt yalnız kapanış olayına bırakılmaz; çalışma sırasında ve uygun yaşam döngüsü sinyallerinde ele alınır. Mobilde zorla kapatma, çökme ve sekmenin bellekten kaldırılması için son bir kodun çalışacağı varsayılmaz.
- **Dönüşte güncellik ve yetki.** bfcache, tarayıcının sayfayı bellekte tutup Geri/İleri sırasında geri getirmesidir; güncel sunucu verisi veya yetki kanıtı değildir. Dönüşte ilgili oturum, işletme/kanal erişimi, kayıt revizyonu ve iş durumu doğrulanır. Eski hassas içerik için temizleme/gizleme ve yeniden doğrulama akışı tanımlanır; yalnız bir önbellek başlığına güvenilmez. Oturum süresi dolmuşsa güvenli taslak, aynı yetkili kimliğin yeniden girişinden sonra ele alınır. Açık çıkış veya kullanıcı/işletme değişimi başka kimliğe taslak aktaramaz.

#### 6.4.2. Taslak kalıcılığı ve devam eden işlemler

- **Kayıt güvencesi.** Değişti / kaydediliyor / yalnız bu cihazda korunuyor / sunucuda taslak kaydedildi / raporlara uygulandı / hata / çakışma anlamları ayrılır. Sunucu onayı gelmeyen kopyaya sunucuda kaydedildi denmez. Son doğrulanmış kayıt noktası ile korunmamış değişiklik anlaşılır olmalıdır. Yerel depolama kota, temizlenme veya kullanım engeliyle başarısız olabilir; kurtarma kopyası tek güvence sayılmaz. Saklama süresi, kabul edilecek kayıt gecikmesi ve olası kayıp aralığı ilgili özellikte belirlenir; bu aşamada sıfır kayıp garantisi veya sayısal hedef konmaz.
- **Sürümlü ve kapsamlı kurtarma.** Taslak kullanıcı/işletme/çalışma alanı/nesne kimliği, şema ve temel kayıt revizyonuyla ilişkilendirilir. Güncel sunucu kaydı veya başka sekmeyle çakışan taslak otomatik üstüne yazılmaz; çözüm akışı gösterilir. Uygulama güncellemesinden sonra uyumsuz taslak doğrulanır, desteklenen geçiş veya güvenli kurtarma açıklanır. Kurtarma finansal onay, toplu uygulama veya dış sağlayıcı işlemini kendiliğinden tetiklemez. Secret/token alanları ortak taslak kurtarmanın varsayılan içeriği değildir.
- **İş devamlılığı.** Sunucuda kabul edilmiş aktarım/hesaplama yeniden açılışta iş kimliği ve güncel yetki üzerinden bulunur. Sayfanın yenilenmesi, sonuç ekranının açılması veya bildirim kapatma aynı işi başlatmaz. Yerel dosya seçimi, yüklemenin tamamlanması ve sunucuda kabul edilmiş iş ayrı aşamalardır; ham dosyanın yeniden seçilmesi veya yüklemenin kaldığı yerden sürmesi ilgili yeteneğe göre açıklanır. Her iş için yeniden bağlanma, tekrar deneme, kaldığı yerden sürdürme, iptal ve varsa telafi desteği ayrı belirtilir.
- **Sonucu belirsiz istek.** Yanıt gelmemesi sunucunun işlemi yapmadığını kanıtlamaz. Uygun yazma/iş başlatma işlemleri kararlı işlem anahtarıyla tekilleştirilir; tekrar denemede yeni iş üretmek yerine mevcut sonuç/durum bulunur. Anahtarın kullanıcı/işletme ve işlem kapsamı, içerik eşlemesi, saklama süresi ve süre dolduğundaki davranış uygulama sözleşmesine yazılır. Farklı içerik aynı işlem olarak uygulanmaz. Başlamamış, kabul edilmiş, kısmi, tamamlanmış ve sonucu henüz doğrulanamayan durumlar ayrılır. İptal istendi ile iptal doğrulandı aynı değildir; istemci isteğini durdurmak sunucudaki işi geri almış sayılmaz. Polling/stream/kuyruk ve depolama araçları açıktır.

#### 6.4.3. Gezinme ve kurtarma kabul örnekleri

Bu örnekler **henüz çalıştırılmadı**. Desteklenecek tarayıcı/cihazlar, uygulama revizyonu, veri kesiti, kayıt onayı ve yetki durumu test kanıtında belirtilir. Kesinti anı kayıt onayından önce/sonra ayrı sınanır; kurtarılamayan bölüm sessizce başarılı gösterilmez.

| Kimlik | Senaryo ve beklenen sonuç |
|---|---|
| NAV-T01 | Filtreli/sıralı Siparişler'den detaya gir, Geri ve İleri kullan, sonra yenile. Bağlam ve geçerli liste konumu korunur; mali işlem yeniden yürütülmez. |
| NAV-T02 | Maliyet/formül taslağını sunucu onayından sonra yenile. Aynı kapsamın taslağı kurtarılır; raporlar son uygulanmış veriyi kullanır. |
| NAV-T03 | Kaydetme sürerken ağ kes, sayfa değiştir veya yenile. Son onay ve belirsiz değişiklik ayrılır; uygulama içi koruma hatalı başarıyla geçiş yapmaz. |
| NAV-T04 | Kaydetme sunucuda tamamlansın, yanıt kaybolsun, tekrar dene. Aynı işlem ikinci mali değişiklik/iş üretmez; farklı içerik ve süresi dolmuş anahtar ayrıca sınanır. |
| NAV-T05 | Mobilde uygulamayı kapat, sekmeyi dondur/bellekten kaldır ve yeniden aç. Çıkış uyarısına bağlı olmadan tanımlanan son kayıt noktası kurtarılır veya sınırı açıklanır. |
| NAV-T06 | Yerel depolamayı kullanılamaz/dolu yap. Başarısız kopyaya kaydedildi denmez; sunucu kaydı ve mümkün kurtarma yolu doğru gösterilir. |
| NAV-T07 | İki sekmede aynı nesneyi düzenle; ayrıca eski şemalı taslakla yeni uygulamayı aç. Güncel sürüm sessizce ezilmez; çatışma/uyumluluk akışı çalışır. |
| NAV-T08 | İşlem sürerken yenile veya ayrılıp dön. Mevcut işe bağlanılır; kısmi sonuç, iptal isteği ve doğrulanmış iptal ayrılır. Dosya yükleme öncesi/sonrası ayrıca denenir. |
| NAV-T09 | Oturum süresini doldur, başka sekmede çıkış yap veya yetkiyi kaldır; bfcache ile dön. Eski ekran yetki kanıtı sayılmaz; yanlış kullanıcıya taslak/veri gösterilmez. |
| NAV-T10 | Geçmişteki kaydı sil veya imleci geçersiz kıl. Etkin sorgu korunur; geçerli listeye neden açıklanarak dönülür, odak erişilebilir kalır. |

**Kaynaklar ve sınır — 3 Aralık 2026’da kontrol edildi.** [MDN History API](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API) geçmiş adımı ve geri dönüş mekanizmasını; [MDN beforeunload](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event), [Chrome Page Lifecycle](https://developer.chrome.com/docs/web-platform/page-lifecycle-api) ve [Google bfcache rehberi](https://web.dev/articles/bfcache) çıkış, dondurma ve eski/hassas veri sınırlarını açıklar. [MDN depolama kotaları](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) yerel kalıcılığın sınırlarını; [RFC 9110 §13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1) `If-Match` ile kayıp güncellemeyi önleme mekanizmasını belgeler. [Microsoft asenkron istek/yanıt örüntüsü](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply) durum kaynağı ve tekrarlı iş başlatmayı önlemeye örnektir; Azure veya belirli kuyruk seçimi değildir. [W3C yeniden kimlik doğrulama](https://www.w3.org/WAI/WCAG22/Understanding/re-authenticating.html) veri kaybetmeden devam için AAA düzeyinde bir referanstır; projenin AA hedefiyle karıştırılmaz. Yukarıdaki kapsam, mesaj ve kabul örnekleri bu dayanaklardan geliştirilen proje kurallarıdır; sağlayıcıların projemizi test ettiği veya bütün arızalarda veri kaybının imkânsız olduğu iddiası değildir.

