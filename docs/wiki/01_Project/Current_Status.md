# Güncel proje durumu

**Son yerel kontrol:** 3 Aralık 2026. Bu kayıt dosya/kapsam durumunu anlatır; ürünün uygulandığı veya bilimsel yöntemlerin doğrulandığı anlamına gelmez.

<a id="mevcut-faz"></a>
## Mevcut faz

**Keşif fazı — uygulama öncesi hazırlık (Faz 0) bekleniyor.** G0 geçildi; G1 açık. Keşif belgeleri 3 Aralık 2026'da pilot için başvuru tabanı olarak düzenlendi ([ortak yetenek haritası](../../CAPABILITY-MAP.md)). Yeni oturum işe sıfırdan keşifle başlamaz. Kullanıcının 3 Aralık 2026 yönlendirmesi: ajanlar belge döngüsüne girmez; yeni keşif belgesi yalnız kullanıcı isterse açılır.

Faz 0'da kapanacak işler (proje başlamadığı için açık; sıra önerisi onaylı değildir):

- Pilot belgesi: [PILOT-SLICE.md](../../PILOT-SLICE.md). 3 Aralık 2026'da Faz 1 kapsamı ve 16 kabul kriteri yazıldı; **kullanıcı onayı bekliyor**. Faz 2 referans finansal örnekleri ve Faz 3 arayüz yönü kullanıcıdan bekleniyor.
- Teknoloji kararı: [D-008](../../DECISION-REGISTER.md). 4 Aralık 2026'da onaylandı: TypeScript (Node.js) + Python, Go/Rust yalnız ölçülen tetikle ([ADR](../../ARCHITECTURE-HYPOTHESES.md#adr-d008-taslak)). Faz 0'da kararlaşacak diğer bileşenler (arayüz, veritabanı, kuyruk, kimlik altyapısı, yerel sır yönetimi) [bileşen tablosunda](../../ARCHITECTURE-HYPOTHESES.md#sistem-bilesenleri). İş kuyruğu için 4 Aralık 2026 tarihli [ADR önerisi](../../ARCHITECTURE-HYPOTHESES.md#adr-is-kuyrugu) kullanıcı onayı bekliyor.
- 3 Aralık 2026 kullanıcı kararları: pilot önce yerelde çalışır; sunucu, alan adı, e-posta, tanıtım sitesi ve demo yerel pilot onaylandıktan sonra gelir ([D-023](../../DECISION-REGISTER.md#onaylı-kararlar)). Bütün yüzeylerde metinler ilk satırdan merkezi dil sisteminden ve tek terim sözlüğünden gelir ([D-024](../../DECISION-REGISTER.md#onaylı-kararlar)).
- 4 Aralık 2026: adres ve dil yapısı kararlaştı ([D-025](../../DECISION-REGISTER.md#onaylı-kararlar)): sitede her dil önekli ve adres o dilde; uygulamada adresler İngilizce ve dilden bağımsız. Arama tarayıcılarına izin verilir, model eğitimi tarayıcıları engellenir ([D-026](../../DECISION-REGISTER.md#onaylı-kararlar)). Hesap sayfalarının alt alan adı ve gerçek alan adı D-022/D-015 kapsamında açık.
- Tanıtım sitesi için arama, yapay zekâ görünürlüğü, reklam dönüşüm olayları, çerez onayı ve backlink kuralları tek planda toplandı ([PUBLIC-SITE-READINESS.md](../../platform/PUBLIC-SITE-READINESS.md)); İz C'de uygulanır, hiçbir parçası henüz yapılmadı.
- Backend dili (D-008): kodu ağırlıkla yapay zekâ ajanları yazıp bakacak (kullanıcı girdisi). 4 Aralık 2026'da rakip ve sektör kanıtıyla öneri TypeScript (Node.js) + Python olarak revize edildi; kullanıcı 4 Aralık 2026'da onayladı. Dil PoC'si yapılmayacak; yerine kısa bir [mimari deneme](../../ARCHITECTURE-HYPOTHESES.md#poc-d008) yapılır: 4 Aralık 2026'da gerçek mağaza bölümüyle başladı; parça durumu [deneme README'sinde](../../../experiments/arch-spike/README.md#durum). Para ve para birimi kuralları [para tipi sözleşmesinde](../../platform/foundation/LOCALIZATION-AND-ACCESSIBILITY.md#para-sozlesmesi).
- İş üç paralel izde planlandı: veri ve finans, uygulama kabuğu ve panel, açılış hazırlığı ([PILOT-SLICE §2.1](../../PILOT-SLICE.md#paralel-izler), onay bekliyor). Web sitesi, giriş/kayıt, şifre sıfırlama, demo ve alan adı [D-022](../../DECISION-REGISTER.md) olarak açık.
- Bu ürüne ait ikas özel uygulaması ve izinli mağaza erişimi ([D-019](../../DECISION-REGISTER.md)); kullanıcı eylemi gerektirir.
- Git deposu: 4 Aralık 2026'da proje kökünde kuruldu; belgeler ilk commit olarak kaydedildi ve `origin` (GitHub, `renuvex/project_discovery_v0_3`) deposuna gönderildi. Mimari deneme `experiments/arch-spike/` altında başladı. 4 Aralık 2026: kullanıcının kendi ikas mağazasından bu ürünün salt okunur uygulamasıyla 5.513 sipariş (Ekim 2024'ten bugüne) kişisel alanlar alınmadan okundu; ham yanıtlar ve sürümlü kayıtlar yerel PostgreSQL'e yazıldı; tekrar çalıştırmada kopya oluşmadı; sipariş toplam eşitliği bütün siparişlerde kuruşu kuruşuna doğrulandı ([canlı gözlem](../../integrations/commerce-platforms/IKAS.md#canli-gozlem-2026-12-04)). Bu ilk gözlemdir; Faz 1 kabul kriterlerinin çoğu (panel karşılaştırması, tahsilat, ürün) henüz sınanmadı. Aynı gün bir dış denetim listesine göre çift sürüm sayımı, atomik yazım, tekrar deneme/zaman aşımı, ham yanıt tekrarı, aynı `updatedAt` çakışması ve tahsilat checkpoint'i düzeltildi; sahte sunucu ve ayrı test veritabanıyla 16 test geçti ([deneme README](../../../experiments/arch-spike/README.md#testler)). Ürün öncesi kalanlar (yuvarlama politikası, artımlı aktarım, iş yaşam döngüsü, sözleşme doğrulaması) README'deki bilinen sınırlarda.

Pilot, [D-021](../../DECISION-REGISTER.md#onaylı-kararlar) uyarınca kullanıcıya açılmayan iç canlı test ortamıdır ve hedef mimarinin küçük ölçekte çalışan halidir. Önerilen fazlar bu ortamda ilerler: Faz 1 ikas'tan salt okunur veri ve ham/normalize kayıt → Faz 2 maliyet, iade, kargo ve mutabakat → Faz 3 denetlenebilir kârlılık paneli → Faz 4 panel, veri akışı ve UI/UX'in gerçek veriyle canlı ayarı. Her fazın çıkış koşulu pilot belgesindeki kabul örnekleridir. Çoklu entegrasyon, çok mağaza ve kullanıcıya açılış ayrı kararla gelir.

<a id="faz-gecisi"></a>
## Faz geçişi kontrol listesi

Uygulama fazına geçerken:

- [x] Git deposu kurulur; mevcut belge seti ilk commit olur. (4 Aralık 2026, mimari deneme için faz geçişinden önce yapıldı.)
- [ ] Bu sayfadaki "Mevcut faz" bölümü yeniden yazılır; [Hot_Context.md](../Hot_Context.md) kısaca güncellenir.
- [ ] [AGENTS.md](../../../AGENTS.md) içindeki *(Keşif fazı)* işaretli kurallar kullanıcıyla gözden geçirilir; dosyanın faz bağımsız ilk paragrafı korunur.
- [ ] Keşif belgeleri başvuru kütüphanesi olarak salt okunur sayılır; yeni fikir yeni belge yerine [Open_Questions.md](Open_Questions.md) içine tek satır olarak yazılır.
- [ ] [CHANGE-CONTROL §13.2–13.5](../../platform/foundation/CHANGE-CONTROL.md) kontrollerinin hangi değişikliklerde tam, hangilerinde orantılı uygulanacağı kullanıcıyla netleştirilir.
- [ ] Özellik ve test kayıtları yeni önek sistemi açmaz; [OY](../../CAPABILITY-MAP.md) ve SRC kimliklerine bağlanır ([kimlik sözlüğü](../../INDEX.md#kimlik-sozlugu)).
- [ ] Aşağıdaki "kod yok" gözlemi yeniden doğrulanır; `scripts/wiki-audit.py` kod klasörlerini kapsaması gerekiyorsa güncellenir.

## Doğrulanmış durum

- Proje kökünde [AGENTS.md](../../../AGENTS.md), `docs/` ve yerel belge denetimini içeren `scripts/` bulunur; [merkez indeks](../../INDEX.md), ürün özeti ve karar kaydı `docs/` kökündedir. [discovery/](../../discovery/) altında araştırma belgeleri yer alır; güncel sayıyı `python scripts/wiki-audit.py` çıktısındaki `discovery=` değeri verir. Ortak platform belgeleri [platform/](../../platform/) altında yer alır.
- [source-manifest.json](../../source-manifest.json) 14 sabit kaynak kopyasını; [source-sections.json](../../source-sections.json) 293 numaralı kaynak bölümünü listeler. Bu dosyalar belge navigasyonu ve bütünlüğü içindir.
- [DECISION-REGISTER.md](../../DECISION-REGISTER.md) G0–G5 keşif kapılarını, D-002 içindeki ilk ikas seçimini, geri kalan açık soruları ve onaylı D-008/013/014/016/017/018/019/020/021/023/024/025/026/027 sınırlarını içerir.
- 3 Aralık 2026 bakım düzenlemesi: [ortak yetenek haritası](../../CAPABILITY-MAP.md) keşif belgelerindeki 481 adayı 45 ortak yeteneğe ve pilot (P) / yakın genişleme (Y) / uzun vadeli araştırma (U) okuma katmanlarına yerleştirir; katmanlar onaylı kapsam değil, ikas pilotuna göre okuma önceliğidir. Uyarıların ortak anlamı [INDEX belge durumu sözlüğünde](../../INDEX.md#belge-durumu) tanımlıdır ve her keşif belgesinin başında kısa bir belge kartı vardır. Asıl metinler silinmedi. Yerel denetim artık keşif belgelerinin değişmesini hata saymaz, yalnız sabit kaynak hash'lerini zorunlu tutar ve her adayın haritada yer aldığını doğrular.
- 2 Aralık 2026: D-020 tek işletme pilotunu ve ileride yetkili şirketler arasında geçiş yönünü kaydeder. [Foundation v0.2](../../platform/PLATFORM_FOUNDATION.md) merkez indekste inceleme taslağı olarak bağlıdır. Pilot yetkileri ve D-006 kapsamındaki tenant/üyelik modeli açık.
- [Merkez entegrasyon kaydı](../../INDEX.md#api-entegrasyon-kaydi) ikas'ı ilk satış altyapısı olarak gösterir. [E-ticaret / satış altyapıları](../../integrations/commerce-platforms/INDEX.md) altında [ikas belgesi](../../integrations/commerce-platforms/IKAS.md) özel uygulama yolunu, resmî v2 kaynaklarını, veri/yetki matrisini ve açık finansal boşlukları kaydeder. Başka projedeki sınırlı salt okunur gözlem bu ürünün entegrasyon kabulü değildir.
- [Çoklu kaynak ve finansal veri yeterliliği](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md) belgesi tarih kapsamı, gider ve manuel düzeltme, rapor uyarıları, geçmiş maliyet, kanal kârlılığı, isteğe bağlı hedef ve [sipariş–fatura–gider yaşam döngüsü](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#13-kaynaklar-arası-sipariş-fatura-ve-gider-yaşam-döngüsü--inceleme-taslağı) için incelemeye açık ortak taslaktır. Ortak kimlik/kanıt ilkeleri, sağlayıcıya ve kullanılan kaynak çiftine özgü tetikleyici/istisnalardan ayrıldı; Paraşüt satış bağlantısı koşulu değildir. Panel editörü, tarihsel maliyet yöntemi, eşleşme/uyarı kabulü, dış emsal/model, sağlayıcıya geri yazma ve metrik kabulü henüz gerçek veriyle onaylanmadı.
- Yerel dosya incelemesinde bu klasörde `.git`, `src/`, `package.json` veya uygulama kodu görülmedi. Bu gözlem başka dizinlerde veya ileride kod bulunmadığını kanıtlamaz.

## Sıradaki çalışma kapısı

[G1](../../DECISION-REGISTER.md) için hedef kullanıcı, MVP iş akışı ve ikas'ın **bu ürüne ait izinli gerçek kayıtlarla** veri erişimi doğrulanmalıdır. İkas dışındaki ilk sağlayıcılar, teknoloji, pilot sektör ve kesin teslimat sırası hâlâ açıktır. Gerçek taşıyıcı gideri, ödeme komisyonu ve tarihsel maliyet kaynağı [ikas belgesinde](../../integrations/commerce-platforms/IKAS.md#7-aşama-doğrulaması-ve-açık-boşluklar); ortak gider dağıtımı ve metrik hazır olma [ortak taslakta](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#8-mvp-tasarım-kapıları-ve-doğrulanacak-örnekler), geçmiş aktarım/editör kararları [§10'da](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#10-geçmiş-aktarımı-ve-eksik-veri-tamamlama--ürün-akışı-taslağı), sağlayıcılar arası yaşam döngüsü ve olağan dışı olay kabulü [§13'te](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#13-kaynaklar-arası-sipariş-fatura-ve-gider-yaşam-döngüsü--inceleme-taslağı) açık tutulur. Ayrıntılı kararlar karar kaydındadır.

## Güncelleme kuralı

Anlamlı keşif, onaylı karar veya uygulama aşaması değişince bu sayfayı **mevcut duruma göre yeniden yaz**; tarihçeyi art arda buraya ekleme. Her durum iddiasına ilgili karar, kaynak, test veya çalışma zamanı kanıtı bağla. Kaynak kod ve Git oluşursa bu sayfadaki “kod yok” gözlemini yeniden doğrula.
