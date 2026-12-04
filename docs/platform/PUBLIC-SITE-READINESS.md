---
id: PUBLIC-SITE-READINESS
status: inceleme taslağı
date: 2026-12-04
---
# Tanıtım sitesi hazırlığı — arama, yapay zekâ, reklam ölçümü ve onay

[Merkez indeks](../INDEX.md) · [Karar kaydı](../DECISION-REGISTER.md) · [URL ilkeleri](../ARCHITECTURE-HYPOTHESES.md#alan-adi-ve-url) · [Tarama ve dizin planı](../ARCHITECTURE-HYPOTHESES.md#tarama-ve-dizin) · [Paralel izler](../PILOT-SLICE.md#paralel-izler)

**Ne işe yarar:** Tanıtım sitesi yapılırken (İz C, yerel pilot onaylandıktan sonra — [D-023](../DECISION-REGISTER.md#onaylı-kararlar)) parçaların sonradan yamanmaması için bütün katmanları tek listede toplar. Amaç, sitenin her sayfasının ve her düğmesinin ne olduğunu **insanlara, arama ve yapay zekâ tarayıcılarına ve reklam platformlarına aynı açıklıkla** anlatmasıdır.

**Durum:** Plan ve kural taslağıdır; hiçbir parçası uygulanmadı. Dayanaklar 4 Aralık 2026'da resmî belgelerden kontrol edildi; platform belgeleri değişebileceği için uygulamaya geçerken yeniden doğrulanır. Hukuki konular (KVKK, GDPR, yurt dışı aktarım) hukuk incelemesi gerektirir; bu belge hukuki görüş değildir.

**Temel ilke — tek kaynak:** Metinler ve sayfa karşılıkları merkezi dil ve içerik sisteminden ([D-024](../DECISION-REGISTER.md#onaylı-kararlar)), ölçüm olayları tek bir **olay sözlüğünden** (§6) gelir. Hiçbir piksel, olay adı veya etiket sayfa koduna elle gömülmez.

## 1. Katman haritası

| # | Katman | Neyi çözer | Bölüm |
|---|---|---|---|
| 1 | İçerik ve güven | Google'ın "insan için yararlı içerik" ve güven beklentisi | §2 |
| 2 | Teknik SEO ve tarama | Dil yapısı, site haritası, `robots.txt`, Search Console | [D-025](../DECISION-REGISTER.md#onaylı-kararlar), [D-026](../DECISION-REGISTER.md#onaylı-kararlar), [tarama planı](../ARCHITECTURE-HYPOTHESES.md#tarama-ve-dizin) |
| 3 | Yapılandırılmış veri | Arama motorunun kurumu, ürünü ve yazıları doğru tanıması | §3 |
| 4 | Anlamlı HTML ve sabit işaretler | Düğme ve bağlantıların makine tarafından ayırt edilmesi | §4 |
| 5 | Onay yönetimi | Çerez ve izleme için yasal onay; Google onay modu | §5 |
| 6 | Olay sözlüğü | Kayıt, bülten, demo gibi eylemlerin tüm platformlarda aynı anlamı taşıması | §6 |
| 7 | Tarayıcı + sunucu gönderimi | Engelleyicilere ve çerez kaybına dayanıklı, tekrar saymayan ölçüm | §7 |
| 8 | Etiket yönetimi ve kampanya adları | Etiketlerin tek yerden yönetimi; UTM düzeni | §8 |
| 9 | Bağlantılar ve bilinirlik | Backlink ve dış görünürlüğün kurallara uygun kazanılması | §9 |
| 10 | Yayın öncesi doğrulama | Her katmanın test aracıyla kontrolü | §10 |

## 2. İçerik ve güven

Google'a göre içerik, sıralamayı etkilemek için değil insanlara yardım etmek için üretilmelidir; güven, değerlendirme ölçütleri içinde en önemlisidir. [Yararlı içerik oluşturma](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)

- **Kim:** Blog ve rehberlerde gerçek yazar adı ve kısa yazar sayfası. Uydurma yazar, yapay görsel veya sahte unvan kullanılmaz; Google bunu aldatıcı sayar.
- **Nasıl:** İçerik üretiminde yapay zekâ veya otomasyon kullanıldıysa bu açıkça belirtilir.
- **Neden:** Her sayfanın amacı ziyaretçiye yardım etmektir; başkalarının yazdığını özetleyen içerik yerine özgün bilgi, araç ve örnek verilir.
- **Kurum bilgisi:** Hakkımızda, iletişim, gizlilik, çerez politikası, kullanım koşulları ve şirket bilgileri her dilde erişilebilir.
- **Tarih dürüstlüğü:** Yazı tarihi yalnız içerik gerçekten güncellendiğinde değişir.

## 3. Yapılandırılmış veri

Google'ın desteklediği türler arasında bu site için uygun olanlar: `Organization`, `BreadcrumbList`, `Article`, `SoftwareApplication`, `Video`; ilerleyen dönemde `Review snippet` ve `Event`. [Desteklenen türler](https://developers.google.com/search/docs/appearance/structured-data/search-gallery)

- JSON-LD olarak, içerik sisteminden otomatik üretilir; sayfada görünen içerikle birebir aynıdır.
- `Organization`: logo, resmî ad (D-015 sonrası), iletişim ve resmî sosyal hesaplar (`sameAs`).
- `Article`: yazar, yayın ve güncelleme tarihi, dil.
- `SoftwareApplication`: ürün sayfasında uygulama kategorisi ve fiyat bilgisi (D-011 netleşince).
- SSS içerikleri kullanıcı ve yapay zekâ cevapları için yararlıdır; ancak Google'ın güncel desteklenen türler listesinde SSS zengin sonucu bulunmadığından buna dayanan bir görünürlük beklenmez.
- Yapay zekâ özellikleri için ayrı işaretleme gerekmez ([Google AI özellikleri](https://developers.google.com/search/docs/appearance/ai-features)); yapılandırılmış veri zengin sonuçlar için kullanılır.

## 4. Anlamlı HTML ve sabit işaretler

- Gerçek `<button>`, `<a href>`, `<form>` ve `<label>` kullanılır; başlık sırası (`h1` → `h2` → `h3`) anlama göre kurulur; bağlantı metni ne yaptığını söyler ("Ücretsiz hesap oluştur", "buraya tıklayın" değil); görsellerde açıklayıcı alternatif metin bulunur. Bu, ekran okuyucuya, arama ve yapay zekâ tarayıcılarına ve reklam platformlarının otomatik olay algılamasına aynı bilgiyi verir.
- Her önemli düğme ve form, görünür metinden bağımsız **sabit bir işaret** taşır: örneğin `data-cta="signup"`, `data-cta-location="hero"`, `data-form="newsletter"`. Metin her dilde değişir, işaret değişmez; etiket yöneticisi yalnız bu işaretleri dinler.
- İşaret değerleri olay sözlüğündeki (§6) adlarla aynı listeden gelir; tasarım değişse de ölçüm kırılmaz.

## 5. Onay yönetimi

- **İlke:** Kesinlikle gerekli çerezler dışında hiçbir analiz veya pazarlama etiketi kullanıcının onayından önce çalışmaz. Siteye girişi onaya bağlayan "çerez duvarı" kullanılmaz. Çerez politikası her çerezin amacını ve süresini açık ve anlaşılır biçimde anlatır.
- **Türkiye:** KVK Kurumu'nun çerez rehberi ([Çerez Uygulamaları Hakkında Rehber](https://kvkk.gov.tr/Icerik/7353/Cerez-Uygulamalari-Hakkinda-Rehber)) esas alınır; rehberin güncel metni ve zorunlu çerez istisnasının kriterleri uygulamadan önce hukukçuyla doğrulanır. Reklam platformlarına veri gönderimi yurt dışı aktarım kurallarıyla birlikte incelenir.
- **Avrupa:** Google'ın AB kullanıcı onayı politikası AEA, Birleşik Krallık ve İsviçre'deki kullanıcılar için geçerlidir ve Google'a doğrulanabilir onay sinyali gönderilmesini ister ([Google AEA onay modu güncellemesi](https://support.google.com/google-ads/answer/13695607)). Onay yönetim platformu Google sertifikalı olanlar arasından seçilir.
- **Google onay modu:** Dört sinyal yönetilir: `ad_storage`, `analytics_storage`, `ad_user_data`, `ad_personalization`; bölgeye göre varsayılan değer verilebilir ([Google onay modu](https://developers.google.com/tag-platform/security/guides/consent)). Temel ve gelişmiş kurulum arasındaki seçim hukuk incelemesiyle yapılır.
- **Onay kategorileri:** zorunlu, işlevsel, analiz, pazarlama. Her etiket bir kategoriye bağlanır; kategori reddedilirse o etiket ne tarayıcıdan ne sunucudan veri gönderir.
- **Kayıt:** Onay kararı, sürümüyle birlikte saklanır; politika değişince yeniden onay istenir.

<a id="bolgesel-onay"></a>
### 5.1. Bölgeye göre onay kuralları (öneri, hukuk incelemesi gerekir)

Evrensel tek bir çerez kuralı yoktur; ülkeler farklı modeller uygular. Bu yüzden **tek onay sistemi, bölgeye göre kural seti** kurulur. Bölge, ziyaretçinin bulunduğu yerdir; site dili değildir. Konum bilgisi yalnız hangi onay kuralının uygulanacağını seçmek için kullanılır; içeriği veya dili değiştirmez ([D-025](../DECISION-REGISTER.md#onaylı-kararlar)). Onay penceresinin dili sayfanın dilidir.

| Bölge | Başlangıç modeli | Dayanak (doğrulanacak) |
|---|---|---|
| Türkiye | Zorunlu olmayan her çerez ve izleme için önceden onay | [KVKK çerez rehberi](https://kvkk.gov.tr/Icerik/7353/Cerez-Uygulamalari-Hakkinda-Rehber) |
| AEA ve İsviçre | Önceden onay; Google onay modu sinyalleri | GDPR/ePrivacy; [Google AB onay politikası](https://support.google.com/google-ads/answer/13695607) |
| Birleşik Krallık | Önceden onay; analiz için dar bir istisnanın uygulanıp uygulanamayacağı hukukla netleşir | [ICO depolama ve erişim teknolojileri rehberi](https://ico.org.uk/for-organisations/guide-to-pecr/cookies-and-similar-technologies/) |
| ABD (Kaliforniya ve benzer eyalet yasaları) | Varsayılan açık, kolay erişilen "kişisel bilgilerimin satışı/paylaşımı yapılmasın" seçeneği; tarayıcının Global Privacy Control (GPC) sinyaline otomatik uyum | CCPA düzenlemelerindeki tercih sinyali kuralı; [GPC](https://www.w3.org/TR/2025/WD-gpc-20250116/) |
| Diğer bölgeler | Önceden onay (en sıkı ortak model); yeni pazar açılmadan önce yerel hukuk incelenir | — |

- Kural seti mimarisi ilk günden kurulur; yeni ülke yalnız yeni kural satırı demektir, kod değişikliği değil.
- Google onay modunda bölgeye özel varsayılan değerler bu tabloya göre ayarlanır.
- Kurallar hukukçu onayı olmadan yayınlanmaz; tablo hukuki görüş değil, uygulanacak yapının taslağıdır.

<a id="olay-sozlugu"></a>
## 6. Olay sözlüğü

Bir düğmeye tıklanması ile işlemin gerçekten tamamlanması aynı şey değildir. **Reklam dönüşümü, işlem başarıyla tamamlandığında** (sunucu kaydı oluşturduğunda) gönderilir; düğme tıklaması yalnız ayrı bir analiz olayı (`cta_click`) olarak tutulur. Aksi halde yarım kalan veya hatalı kayıtlar dönüşüm sayılır ve reklam platformları yanlış kitleye optimize olur.

İç olay adı tek kaynaktır; her platformdaki karşılığı bu tablodan eşlenir. "Doğrulanacak" işaretli eşlemeler uygulamadan önce platformun güncel belgesiyle kontrol edilir.

| İç olay | Ne zaman | GA4 | Meta | TikTok | LinkedIn |
|---|---|---|---|---|---|
| `cta_click` | Önemli düğmeye tıklama (yalnız analiz) | özel olay | — | — | — |
| `newsletter_subscribed` | E-bülten aboneliği onaylandığında | `generate_lead` (`lead_source`) | `Lead` | doğrulanacak | dönüşüm kuralı, doğrulanacak |
| `demo_requested` | Demo/iletişim formu başarıyla gönderildiğinde | `generate_lead` | `Lead` veya `Contact` | doğrulanacak | dönüşüm kuralı, doğrulanacak |
| `sign_up_completed` | Hesap oluşturulduğunda | `sign_up` (`method`) | `CompleteRegistration` | `CompleteRegistration` (doğrulanacak) | dönüşüm kuralı, doğrulanacak |
| `trial_started` | Deneme süresi başladığında | özel olay | `StartTrial` | doğrulanacak | dönüşüm kuralı, doğrulanacak |
| `subscription_started` | Ücretli abonelik başladığında (D-011) | doğrulanacak | `Subscribe` | doğrulanacak | dönüşüm kuralı, doğrulanacak |
| `login` | Giriş (dönüşüm değil) | `login` | — | — | — |

Kaynaklar: [GA4 önerilen olaylar](https://developers.google.com/analytics/devguides/collection/ga4/reference/events) · [Meta standart olaylar](https://developers.facebook.com/docs/meta-pixel/reference). Meta'da `Subscribe` ücretli aboneliği anlatır; e-bülten aboneliği bu yüzden `Lead` ile eşlenir.

Her olay şu ortak alanları taşır: olay kimliği (`event_id`), zaman, sayfa dili, sayfa ve işaret (`data-cta-location`), onay durumu, kampanya parametreleri (§8). Kişisel veri yalnız platformun izin verdiği biçimde (ör. özetlenmiş/hash'lenmiş e-posta) ve onay varsa gönderilir.

## 7. Tarayıcı + sunucu gönderimi ve tekilleştirme

Tarayıcı pikselleri reklam engelleyici ve çerez kısıtlarından etkilenir; platformlar bu yüzden sunucudan da olay gönderilmesini destekler. Aynı olay iki yoldan gelince **aynı olay kimliğiyle** gönderilir ve platform bir kez sayar.

| Platform | Sunucu yolu | Tekilleştirme kuralı |
|---|---|---|
| Meta | Conversions API | Piksel `eventID` = sunucu `event_id` ve aynı olay adı; ilk olaydan sonraki 48 saat içinde. [Belge](https://developers.facebook.com/docs/marketing-api/conversions-api/deduplicate-pixel-and-server-events) |
| TikTok | Events API | Aynı olay adı ve `event_id`; 48 saatlik pencere. [Belge](https://ads.tiktok.com/help/article/event-deduplication) |
| LinkedIn | Conversions API | Insight Tag ve sunucu olayında aynı `eventId`; LinkedIn tarayıcı olayını sayar. Her kaynak için ayrı dönüşüm kuralı gerekir. [Belge](https://learn.microsoft.com/en-us/linkedin/marketing/integrations/conversions/deduplication) |
| Google | Sunucu tarafı etiketleme ve gelişmiş dönüşümler | Uygulamadan önce güncel Google belgesiyle doğrulanır. |

- Olay kimliği eylem anında bir kez üretilir ve hem tarayıcıya hem sunucuya aynı değer verilir.
- Sunucu olayı da onay kararına uyar; onay yoksa gönderilmez.
- Kayıt ve abonelik gibi olaylar uygulamada (`app.` veya hesap alt alan adı) tamamlandığı için sunucu olayı uygulamanın arka ucundan gönderilir; olay sözlüğü site ve uygulama için ortaktır.

<a id="cok-ulkeli-reklam"></a>
### 7.1. Çok ülkeli reklam hesapları ve tek ölçüm kaynağı (öneri)

**İlke: reklam hesabı ülkeye göre çoğalabilir, ölçüm kaynağı çoğalmaz.** Türkiye, ABD ve Birleşik Krallık için ayrı reklam hesapları (para birimi, fatura, bütçe ve ekip erişimi için) açılabilir; ama site üzerinde her platform için **tek** piksel/veri kümesi çalışır ve bu kaynak bütün ülke hesaplarıyla paylaşılır.

| Platform | Tek kaynak | Ülke hesaplarıyla paylaşım |
|---|---|---|
| Meta | Tek veri kümesi (piksel) | İşletme ayarlarından veya API ile reklam hesaplarına bağlanır. [Piksel paylaşımı](https://developers.facebook.com/docs/business-management-apis/business-asset-management/guides/business-pixel-sharing) |
| Google Ads | Tek Google etiketi; yönetici hesapta (MCC) hesaplar arası dönüşüm eylemleri | Alt hesaplar bu dönüşümleri kullanır, değiştiremez. Bir hesap hem kendine özel hem hesaplar arası dönüşümü aynı anda kullanamaz. [Hesaplar arası dönüşüm](https://support.google.com/google-ads/answer/3030657) |
| Google Analytics | Tek mülk, site için tek web akışı | Ülke ve dil kırılımı rapor boyutudur. |
| TikTok | Tek piksel | Business Center üzerinden paylaşılır. [Piksel paylaşımı](https://ads.tiktok.com/help/article/pixel-sharing-business-center) |
| LinkedIn | Tek Insight Tag | Hesaplar arası paylaşım biçimi uygulamadan önce doğrulanır. |

**Neden dil veya ülke başına ayrı piksel kurulmaz:** Türkiye reklamından `ornek.com/tr/...` sayfasına gelen ziyaretçi dili İngilizceye çevirip orada kayıt olursa, İngilizce sayfalarda başka bir piksel çalışıyorsa dönüşüm Türkiye hesabına hiç ulaşmaz; iki piksel birden çalışıyorsa da iki kez sayılır. Tek kaynakta bu sorun oluşmaz: aynı piksel bütün dillerde çalışır ve dönüşüm, reklam tıklamasını getiren hesaba tıklama kimliği üzerinden atanır; sayfa adresinden değil.

**Tıklama kimliğinin korunması:**
- Reklamdan gelen tıklama kimlikleri (Google `gclid`, Meta `fbclid`, TikTok `ttclid`, LinkedIn `li_fat_id`) ve UTM değerleri, onay varsa, ilk açılan sayfada birinci taraf depolamaya yazılır. Dil değiştirmek aynı alan adı içinde kaldığı için bu bilgileri kaybettirmez.
- Kayıt `app.` veya hesap alt alan adında tamamlandığı için bu ölçüm bilgisi üst alan adında (`ornek.com`) yalnız pazarlama ölçümü amacıyla paylaşılır; oturum çerezi yine yalnız `app.` alanında kalır.
- Sunucu olayları bu kimlikleri ve aynı `event_id`'yi taşır (§7).
- Onay reddedilirse kimlik saklanmaz ve olay gönderilmez; bu bölgelerde dönüşüm sayısı eksik görünür. Bu beklenen ve kabul edilen bir sonuçtur.

**Dil ile pazar ayrıdır:** Reklam pazarı (Türkiye) hedefler, açılış sayfası o pazarın dilindedir; ziyaretçi dili değiştirebilir. Fiyat, para birimi ve yasal metin gibi pazara özgü içerik dil seçicisine değil, ayrı bir pazar/para birimi seçimine bağlanır; içerik gerçekten farklılaşırsa [D-025](../DECISION-REGISTER.md#onaylı-kararlar) gereği bölgeli önek (`/en-gb/`) eklenir. ikas ve Shopify gibi altyapıların ziyaretçiyi doğrudan pazara göre yönlendirmesi büyük olasılıkla ödeme, vergi ve fiyatın ülkeye göre değişmesindendir; bu, bizim için doğrulanmış bir gerekçe değildir.

**Örnek akış:** Ayşe Türkiye hesabındaki Meta reklamına tıklar → `ornek.com/tr/fiyatlar?utm_source=meta&utm_campaign=tr-...&fbclid=...` → onay verir, tıklama kimliği saklanır → dili İngilizceye çevirir (`/en/pricing`) → kayıt olur → uygulama sunucusu `CompleteRegistration` olayını aynı `event_id` ile tarayıcıdan ve sunucudan tek veri kümesine gönderir → Meta olayı bir kez sayar ve Türkiye hesabındaki kampanyaya atar; analiz raporunda olay `page_language=en`, kaynak `meta`, kampanya `tr-...` olarak görünür.

## 8. Etiket yönetimi ve kampanya adları

- **Tek etiket yöneticisi kapsayıcısı:** Bütün pikseller oradan yönetilir; sayfa kodunda doğrudan piksel bulunmaz. Etiket yöneticisi yalnız olay sözlüğündeki olayları ve §4'teki sabit işaretleri dinler. Sunucu tarafı etiketleme aday olarak değerlendirilir.
- **Performans ve güvenlik:** Etiketler sayfa yüklenmesini engellemez; içerik güvenliği politikası (CSP) izin verilen alan adlarını sınırlar.
- **UTM düzeni:** Küçük harf ve sabit sözlük: `utm_source` (`google`, `meta`, `tiktok`, `linkedin`, `newsletter` …), `utm_medium` (`cpc`, `paid_social`, `email`, `referral` …), `utm_campaign` (belirlenmiş adlandırma kalıbı). Kampanya parametreleri kanonik adrese girmez.
- **Siteden uygulamaya iz:** Ziyaretçinin ilk geldiği kaynak, kayıt tamamlandığında hesaba bir kez yazılır; böylece hangi kanalın gerçek müşteri getirdiği ölçülebilir. Bu, reklam platformu raporundan bağımsız iç kayıttır.

## 9. Bağlantılar ve bilinirlik

**Yapılmayacaklar (Google spam politikaları):** sıralama için bağlantı satın almak veya satmak, aşırı bağlantı değişimi, otomatik bağlantı üretimi, sıralama değeri taşıyan tanıtım yazısı veya konuk yazı bağlantıları, düşük kaliteli dizin ve yer imi siteleri, sözleşme veya kullanım koşuluyla bağlantı şartı. [Spam politikaları](https://developers.google.com/search/docs/essentials/spam-policies)

**Bağlantı işaretleri:** Ücretli veya sponsorlu bağlantılar `rel="sponsored"`, kullanıcı içeriği (yorum, forum) `rel="ugc"`, diğer güvenmediğimiz bağlantılar `rel="nofollow"` ile işaretlenir. [Bağlantı nitelendirme](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links)

**Kurallara uygun kazanım yolları (öneri):**
- Gerçekten işe yarayan ücretsiz araçlar (kargo gideri, kâr marjı, KDV hesaplama gibi) — doğal bağlantı ve arama trafiği getirir.
- Özgün veri ve araştırma yazıları. Müşteri verisinden türetilen her şey anonim, toplulaştırılmış ve izinli olmalıdır ([D-010](../DECISION-REGISTER.md)).
- Entegrasyon ortaklarının uygulama mağazası ve ortak sayfalarında yer almak (ikas ve sonraki sağlayıcılar).
- Resmî sosyal hesaplar ve işletme profillerinde tutarlı kurum bilgisi; yapılandırılmış verideki `sameAs` ile bağlanır.
- Basın, etkinlik, podcast ve sektör yayınlarında gerçek uzmanlıkla yer almak.

Yapay zekâ cevaplarında markanın anılması da aynı temele dayanır: dizinde olan, yararlı ve güvenilir içerik ile başka güvenilir kaynaklarda doğal olarak anılmak. Bunun için ayrı bir dosya veya teknik hile yoktur ([Google AI özellikleri](https://developers.google.com/search/docs/appearance/ai-features)).

## 10. Yayın öncesi doğrulama listesi

- [ ] Her dil sürümünde hreflang karşılıklı, `x-default` kökü gösteriyor; site haritası dizini ve dil haritaları Search Console'da hatasız.
- [ ] Yapılandırılmış veri Google'ın zengin sonuç testinden geçiyor ve görünen içerikle aynı.
- [ ] Onay verilmeden hiçbir analiz/pazarlama etiketi çalışmıyor ve hiçbir sunucu olayı gitmiyor; reddedilen kategori tarayıcı ağ kaydında doğrulanıyor.
- [ ] Google onay modu sinyalleri her onay durumunda doğru değerleri taşıyor.
- [ ] Olay sözlüğündeki her olay yalnız işlem başarıyla tamamlandığında bir kez tetikleniyor; hatalı form dönüşüm üretmiyor.
- [ ] Meta, TikTok ve LinkedIn test araçlarında tarayıcı ve sunucu olayları aynı olay kimliğiyle görünüyor ve tekilleştiriliyor.
- [ ] Uygulama ve hesap sayfaları `noindex`; tanıtım sitesi `robots.txt` arama tarayıcılarına açık, eğitim tarayıcılarına kapalı (D-026).
- [ ] Bütün metinler merkezi dil sisteminden geliyor; sayfa kodunda sabit metin veya piksel yok.

## 11. Açık kararlar

| Karar | Ne zaman | Bağlı karar |
|---|---|---|
| Onay yönetim platformu (Google sertifikalı aday) ve KVKK/GDPR hukuk incelemesi | İz C başlangıcı | D-022 |
| Etiket yöneticisi ve sunucu tarafı etiketleme | İz C başlangıcı | D-022 |
| Analiz aracı (GA4 veya gizlilik odaklı alternatif) | İz C başlangıcı | D-022 |
| Hangi reklam platformlarının ilk açılacağı | Açılış planı | D-022 |
| Bölgeye göre onay kural setleri ve ilk pazarlar (§5.1) | Hukuk incelemesi, açılış planı | D-022, D-001 |
| Ülke reklam hesapları ve dönüşüm değerlerinin para birimi (§7.1) | Açılış planı | D-022 |
| Reklam platformlarına veri aktarımının hukuki dayanağı | Hukuk incelemesi | D-022 |
| Olay sözlüğünün sahibi ve değişiklik süreci | İz C başlangıcı | — |
