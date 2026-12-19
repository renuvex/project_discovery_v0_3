# Kimlik, oturum ve erişim yaşam döngüsü

[Bilgi kütüphanesi](../INDEX.md#bilgi-kutuphanesi) · [Araştırma ve karar standardı](../RESEARCH-AND-DECISION-STANDARD.md) · [Kimlik gereksinimleri ve mimari](../ARCHITECTURE-HYPOTHESES.md#kimlik-gereksinimleri) · [Yetkilendirme ADR'si](../ARCHITECTURE-HYPOTHESES.md#adr-yetki-izolasyon)

> **Belge kartı** · Durum: araştırma notu ([sözlük](../INDEX.md#belge-durumu)); karar değildir · Son güncelleme: 13 Aralık 2026 · Araştırma derinliği: tam (güvenlik, geri dönüşü pahalı)

## 1. Problem ve kullanım alanları

**Problem:** Bir kişinin veya makinenin kim olduğunu doğrulamak, oturumunu güvenle sürdürmek ve hassas işlemlerde yeniden doğrulamak. Bu sırada şunlar da güvenle yönetilmeli: kişinin hesaba hangi giriş yöntemleriyle bağlandığı, hangi organizasyon ve işletmelere nasıl katıldığı, yetkisini nasıl devrettiği ve kaybettiği, ve hesabını nasıl kurtardığı.

**Kullanım alanları:**
- **Müşteri kimliği:** müşteri uygulaması, API, mobil ve Chrome istemcileri.
- **Personel kimliği:** iç operasyon platformu ve iç araştırma çalışma alanı ([yüzeyler](../ARCHITECTURE-HYPOTHESES.md#yuzeyler-ve-operasyon)).
- **Makine kimliği:** işçi, entegrasyon bağlantısı, servis anahtarı.

**Bağlı kararlar ve gereksinimler:**
- Kararlar: [D-006](../DECISION-REGISTER.md#onaylı-kararlar), [D-020](../DECISION-REGISTER.md#onaylı-kararlar), [D-022](../DECISION-REGISTER.md), [D-023](../DECISION-REGISTER.md#onaylı-kararlar), [D-034](../DECISION-REGISTER.md#onaylı-kararlar).
- Kaynak gereksinimleri: [SRC-247 ve SRC-248](../sources/12-enterprise-guvenlik-ve-davranis.md).
- Kullanıcı gereksinimleri (13 Aralık 2026): [kimlik gereksinimleri](../ARCHITECTURE-HYPOTHESES.md#kimlik-gereksinimleri).

## 2. Teorik ve standart temeli

| Konu | Öz | Kaynak |
|---|---|---|
| **Güvence düzeyleri (AAL)** | AAL1 tek faktörlüdür. AAL2 iki faktör ister ve en az bir oltalamaya dayanıklı seçenek **sunmak zorundadır**. AAL3, dışa aktarılamayan anahtarlı, oltalamaya dayanıklı kriptografik doğrulayıcı ister. Parola, kurtarma kodu, OTP ve e-posta veya SMS kodu oltalamaya dayanıklı değildir | NIST SP 800-63B-4 §2, §3 |
| **Yeniden doğrulama süresi** | AAL2: toplam süre en fazla 24 saat, hareketsizlik en fazla 1 saat önerilir. AAL3: toplam en fazla 12 saat (zorunlu), hareketsizlik en fazla 15 dakika önerilir. Oturumun güvence düzeyi, onu başlatan doğrulamanınkinden yüksek olamaz | NIST 800-63B-4 §2, §5 |
| **Eşitlenen (synced) passkey** | En fazla AAL2'ye ulaşır; AAL3'te kullanılamaz, çünkü anahtar dışa aktarılabilir. Eşitleme hizmetine erişim AAL2 düzeyinde MFA ister. Kullanıcı doğrulaması (UV) denetlenmelidir; UV yoksa doğrulayıcı tek faktör sayılır. Herkese açık uygulamalarda passkey'in başkalarıyla paylaşılmış olabileceği varsayılır | NIST 800-63B-4 Ek B; WebAuthn L3 (BE/BS bayrakları) |
| **Hesap kurtarma** | Kurtarma, istenen güvence düzeyi için gereken bütün doğrulayıcıların kaybıdır. Desteklenen yollar: saklanan kurtarma kodu, gönderilen kod, kurtarma kişisi, kimliğin yeniden kanıtlanması. Saklanan kod en az 64 bit, özetlenmiş ve tek kullanımlıktır. E-postayla gönderilen kod 24 saat geçerlidir. AAL2 kurtarması için iki ayrı yoldan kod veya bir kod + kalan bir doğrulayıcı gerekir. **Her kurtarma bildirim üretir.** Yeni doğrulayıcı eklemek, en az mevcut en yüksek güvence düzeyiyle doğrulama ister ve bağımsız bir kanaldan bildirilir; en az iki bildirim adresi desteklenir | NIST 800-63B-4 §4 |
| **Parola** | Parola tek faktörse en az 15, MFA içindeyse en az 8 karakter; en az 64 karakter kabul edilir; karakter kuralı ve düzenli değiştirme zorunluluğu yoktur; sızmış parola listesiyle karşılaştırılır; hesap başına deneme sınırı vardır. Saklama: Argon2id (OWASP: m=19 MiB, t=2, p=1) | NIST Ek A, §3.1.1; OWASP Password Storage |
| **Oturum** | Gizli değer en az 64 bit (ASVS: 128 bit). Çerez `Secure`, `HttpOnly`, `__Host-` öneki ve `SameSite` ile kullanılır. Yetki değişince oturum kimliği yenilenir. Hareketsizlik ve toplam süre sunucuda uygulanır. Hesap kapatılınca bütün oturumlar biter. Faktör değişince diğer oturumları kapatma seçeneği sunulur. E-posta, telefon, MFA ve kurtarma bilgisi değişmeden önce tam yeniden doğrulama istenir | NIST §5; OWASP Session Management; ASVS 5.0 V7 |
| **İşlem onayı** | "Ne görüyorsan onu onaylarsın": önemli işlem verisi gösterilir ve onaylanır. Doğrulama verisi sunucuda üretilir; işlem verisi değişirse onay geçersizdir. Onay tek kullanımlık (atomik denetle-ve-işaretle), kısa süreli ve adım sırası zorunludur. Son yürütmeden hemen önce yeniden denetlenir (denetim anı ile kullanım anı arasındaki açığa karşı) | OWASP Transaction Authorization |
| **Parola sıfırlama** | Hesap var da olsa yok da olsa aynı yanıt ve süre. Belirteç tek kullanımlık ve süreli. Sıfırlamadan sonra otomatik giriş yapılmaz, bildirim gider, diğer oturumlar kapatılır. Sıfırlama, etkin MFA'yı **atlatamaz**. Yönetici kullanıcının parolasını belirleyemez | OWASP Forgot Password; ASVS 6.4.3, 6.4.6 |
| **Federasyon** | Hesap kimliği `iss + sub` çiftidir; `sub` asla yeniden atanmaz. E-posta, değişebilir ve benzersiz olmayabilir olduğu için kimlik ve yetki kararında kullanılmaz (Microsoft açıkça yazıyor). `auth_time`, `acr`, `amr` ve `max_age` gerekli güç ve güncellik için denetlenir. Ancak `amr` sağlayıcıya güvene dayanır ve "kırılgandır". Google `amr` değerini yalnız istenirse ve etkinse verir. Kimliği e-postaya göre birleştirmek hesap ele geçirmeye yol açtı (nOAuth) | OIDC Core §2, §3.1.2.1; RFC 8176; Microsoft claims validation; Google OIDC; ASVS 6.8, 10.5 |
| **OAuth güvenliği** | PKCE, yönlendirme adresinde tam eşleşme, örtük akış yok, yenileme belirtecinde döndürme veya göndericiye bağlama, karışma (mix-up) saldırısına karşı `iss` denetimi | RFC 9700 (Ocak 2025) |
| **Kademeli yükseltme (step-up)** | Kaynak sunucusu `insufficient_user_authentication` hatasıyla gerekli `acr_values` veya `max_age` değerini ister. Kimlik sağlayıcı bunu karşılayamıyorsa döngüye girmeden hata verir | RFC 9470 |
| **Passkey alan bağı (RP ID)** | Kimlik bilgisi kayıt anındaki alan adına (RP ID) bağlıdır. Alan adı değişirse eski passkey'ler çalışmaz; bunun için ilişkili kaynaklar (related origins) mekanizması vardır | WebAuthn L3 §5.11 (özet okundu) |

## 3. Endüstri uygulamaları

Üreticilerin **belgelenmiş davranışları**; iç mimarileri hakkında çıkarım yapılmadı.

| Kurum | Belgelenmiş davranış | Bizim için anlamı |
|---|---|---|
| Google Ads | **Çok taraflı onay:** Kullanıcı ekleme, çıkarma ve rol değiştirme gibi hassas işlemler ikinci bir yöneticinin onayını ister. Yalnız üçten fazla yöneticisi olan hesaplarda geçerlidir. İstek 20 günde düşer. Onaylayan kişi önce "Confirm it's you" doğrulamasından geçer. Google Destek onayı atlatamaz. Ayrıca hassas işlemler ücretsiz e-posta alan adıyla yapılamaz | İkinci onay ayrı bir izin değil, işlem politikasıdır. Tek yöneticili başlangıçta kilitlenmeyi önlemek için eşik koşullu. Destek ekibi onayı atlatamaz |
| Meta Business | 90 gün ve daha eski işletme portföylerinde 2FA zorunlu; bazı işlemler (ör. iş ortağına erişim verme) tam yetkili başka bir yöneticinin onayını isteyebilir; reklam veren hesaplar için Advanced Protection (2FA veya passkey) gerekebilir | Varlık (sayfa, reklam hesabı) bazlı yetki; işletme düzeyinde MFA politikası; ikinci yönetici onayı |
| Microsoft Entra ID | Koşullu erişim politikaları ilk faktörden sonra uygulanır; MFA, kimlik doğrulama gücü ve cihaz şartı koşulabilir. PIM: yetki tam zamanında etkinleştirilir (1–24 saat; yüksek etkili roller için 1–4 saat önerisi), onaylayıcıya 24 saat süre verilir, en az iki onaylayıcı önerilir. Acil erişim için oltalamaya dayanıklı doğrulamalı, kalıcı iki ayrı hesap önerilir; onay zorunlu olup onaylayıcı tanımlı değilse kilitlenme uyarısı var | Geçici yetki ve onay akışı; acil erişimin kilitlenmeyi önleyen ama denetimli bir yol olması |
| Stripe | Ön tanımlı ve sorumluluk alanına göre ayrılmış roller (yönetici, geliştirici, ödeme analisti, iade analisti, destek, vergi, salt görüntüleme vb.); bir kullanıcının birden çok rolü olabilir ve izinleri birleşir. Super Administrator rolünü yalnız bir Super Administrator verebilir; sahipliği yalnız hesap sahibi değiştirebilir; IAM yöneticisi en yüksek yönetici rollerini veremez. Davetler 10 günde düşer; ekip etkinliği 180 gün kaydedilir. Davet yetkisi olanın ele geçirilmesi riski belgede yazılı | Rol hiyerarşisi doğrusal değil; devredilemeyen izinler; davet süresi |
| Snowflake | Kimlik doğrulama politikası MFA kaydını zorunlu kılabilir; yeni hesaplarda varsayılan zorunlu. Kurumsal SSO kullanıcıları için Snowflake kendi MFA adımını ekleyebilir (kimlik sağlayıcının MFA'sına güvenmek varsayılan). En az iki ACCOUNTADMIN, MFA zorunlu, bu rol kimsenin varsayılan rolü değil. Hassas değişikliklerde çok taraflı onay. Acil durum için şifreli kasada saklanan parola ve tek kullanımlık kodlu ayrı bir kullanıcı. Servis hesapları anahtar çiftiyle MFA'sız | Kurumsal SSO MFA'sına körü körüne güvenmemek; iki yönetici; ayrı acil durum kullanıcısı; makine kimliği ayrı |
| GitHub | Sudo modu: hassas işlemler (hesap silme, e-posta değişimi, SSH anahtarı ve erişim belirteci ekleme, üyelik değişikliği) yeniden doğrulama ister; süre 2 saattir ve her hassas işlemde yeniden başlar; passkey ile yapılabilir | İşlem bazlı güncellik penceresi |

**Gerçek olaylar ve dersleri:**

| Olay | Kök neden | Ders |
|---|---|---|
| Snowflake müşteri verisi hırsızlığı (Mandiant, Haziran 2024) | MFA'sız hesaplar; 4 yıla kadar değiştirilmemiş, kötü amaçlı yazılımla çalınmış parolalar (kullanılanların en az %79,7'si daha önce sızmıştı); ağ kısıtı yok | Veri platformunda MFA zorunlu; sızmış kimlik bilgisi denetimi |
| Cloudflare (Kasım 2023) | Okta ihlalinden sonra bir belirteç ve üç servis hesabı değiştirilmedi ("kullanılmıyor" sanılmıştı) | İhlalden sonra bütün sırlar, kullanılmadığı sanılanlar dahil, değiştirilir; servis hesabında yönetici yetkisi riski |
| Retool (Ağustos 2023) | SMS ile oltalama, sahte ses ile ikinci kod; Google Authenticator kodlarının buluta eşitlenmesi MFA'yı tek faktöre indirdi | Eşitlenen TOTP ortak kader taşır; oltalamaya dayanıklı yöntem; destek ve ses yoluyla sosyal mühendislik |
| Uber (Eylül 2022) | Çalınan parola + tekrarlanan push bildirimiyle "MFA yorgunluğu" | Push onayı tek başına zayıf; deneme sınırı ve numara eşleştirme |
| Scattered Spider (CISA AA23-320A, 2023–2025) | Yardım masasını arayıp parola ve MFA sıfırlatma veya MFA'yı saldırganın cihazına taşıtma; kiracıya sahte kimlik sağlayıcı ekleyip otomatik hesap eşleme | Destekle kurtarma en zayıf halka; kimlik sağlayıcı eklemek ve otomatik eşleme kritik işlemdir |
| nOAuth (Descope, Haziran 2023) | Microsoft'un değiştirilebilir, doğrulanmamış e-posta değeriyle hesap birleştirme | Eşleme yalnız `iss + sub` ile |

Okunamayanlar: Okta 2023 kök neden yazısı, Microsoft Midnight Blizzard yazısı, Coinbase 2025 açıklaması (adres yönlendirmesi veya erişim hatası). Meta ve Google Ads'in bazı ayrıntıları arama özetinden alındı (kaynak kaydında belirtildi).

## 4. Başarısız veya terk edilen yöntemler

- **Kimliği e-postaya göre birleştirmek:** nOAuth.
- **Eşitlenen TOTP ve tek başına push onayı:** Retool, Uber.
- **Yardım masasının doğrulamasız sıfırlaması:** Scattered Spider.
- **Kullanılmadığı sanılan servis hesapları:** Cloudflare.
- **MFA'yı isteğe bağlı bırakmak:** Snowflake müşterileri.
- **Güvenlik sorularıyla kurtarma:** ASVS 6.4.2 ve NIST yasaklıyor.
- **Kurtarmanın ikinci faktörü atlatması:** ASVS 6.4.3.
- **Bakımı bırakılan kütüphaneler:** Lucia Mart 2025'te kullanımdan kaldırıldı. Auth.js artık Better Auth'un parçası; yeni projelere Better Auth öneriliyor.

## 5. Adaylar ve karşılaştırma

Ön sınırlama yapılmadı. Aşağıdakiler belge ve depo sayfalarından toplanan bilgilerdir. Boş hücre "okunan sayfada yazmıyor" demektir, "desteklemiyor" değil.

**Kendi barındırılan kimlik sağlayıcılar ve kütüphaneler:**

| Aday | Lisans | Son sürüm (Aralık 2026) | Öne çıkan | Dikkat |
|---|---|---|---|---|
| Keycloak | Apache-2.0 | 26.8.2 | Olgun; realm'ler (personel ve müşteri ayrımı için); organizasyonlar; `acr` ile kademeli yükseltme; oturum listesi ve kapatma | Java/Quarkus, işletim yükü; son sürümde 33 güvenlik düzeltmesi; Node adaptörü kullanımdan kaldırıldı |
| ZITADEL | AGPL-3.0 (bazı parçalar Apache veya MIT) | v4.22.0 | Instance → organizasyon → proje; FIDO2; SAML, OIDC; SCIM 2.0 sunucusu; PostgreSQL | AGPL ağ maddesi: değiştirilirse kaynak paylaşımı; hukuki değerlendirme |
| Logto | MPL-2.0 | v1.47.0 | TypeScript; passkey, TOTP, yedek kodlar; Google ve Azure AD; kurumsal SAML ve OIDC; organizasyonlar; kademeli yükseltme ve oturum belgesi; PostgreSQL | Bulut paketiyle özellik ayrımı ayrıca okunmalı |
| Ory Kratos (+ Hydra) | Apache-2.0; SCIM, SAML ve organizasyon SSO kurumsal lisansta | v26.2.0 | API öncelikli; passkey; TOTP | Kurumsal SSO ve SCIM ücretli lisansta; organizasyon API'leri kullanımdan kalkıyor |
| Authentik | MIT; kurumsal klasör ayrı lisans | 2026.11.0 | WebAuthn; SAML, OIDC, SCIM | Daha çok kimlik sağlayıcı ve portal |
| Casdoor | Apache-2.0; kurumsal klasör ayrı | v4.37.0 | WebAuthn, TOTP; SAML IdP ve SP; SCIM; kademeli MFA belgesi | Go + React; topluluk ve olgunluk ayrıca incelenmeli |
| SuperTokens | Apache-2.0 (ee hariç) | v12.5.2 | Node SDK; oturum yönetimi | Kurumsal SSO paketi ve özellik ayrıntısı okunmadı |
| Better Auth (kütüphane) | MIT | v1.7.30 | TypeScript, kendi veritabanımız; passkey, iki faktör, organizasyon ve çoklu oturum eklentileri | SSO ve SCIM'in ücretli panel katmanında olduğu görülüyor (doğrulanmalı); "Vercel'e katılıyor" duyurusu, yönetişim riski |
| Kendimiz (yapı taşlarıyla: SimpleWebAuthn, OTP kütüphanesi, Argon2id) | MIT bileşenler | SimpleWebAuthn v14.2.0 | Tam denetim, aynı veritabanı, D-034 ile doğal uyum | Güvenlik ve bakım yükü bizde; SAML/SCIM'i kendimiz yazmak yüksek risk |

**Yönetilen hizmetler (fiyat sayfalarından; özellik belgeleri okunmadı):**

| Aday | Fiyat örneği | Not |
|---|---|---|
| Auth0 | Ücretsiz 25.000 MAU; B2B Essentials 150 $/ay'dan; ek kurumsal SSO bağlantısı 100 $/ay | Passkey bütün paketlerde; SCIM gelen; organizasyonlar |
| Clerk | Elde tutulan kullanıcıya göre; Pro 25 $/ay; SSO bağlantısı 75 $/ay | Yedek kodlar, cihaz takibi ve kapatma; B2B eklentisi |
| WorkOS | AuthKit 1 milyon MAU'ya kadar ücretsiz; SSO ve dizin bağlantısı 125 $'dan | Kurumsal SSO ve SCIM odaklı |
| Stytch, Descope | Ücretsiz katmanlar, SSO ve SCIM bağlantıları ücretli | Descope bütün paketlerde kademeli yükseltme yazıyor |
| AWS Cognito | 10.000 MAU ücretsiz; sonra MAU başına 0,015 $ | SAML ve OIDC federasyonu |
| Entra External ID, Supabase Auth, FusionAuth | Ücretsiz katmanlar var | FusionAuth Community kendi barındırılır (lisans koşulu ayrıca okunmalı) |

**Yönetilen hizmetlerin ortak sınırları:** Yerelde internetsiz çalışmaz (D-023). Okunan fiyat sayfalarında veri yeri belirtilmiyor; bazılarının AB bölgesi olabilir (doğrulanmadı). Türkiye'deki kullanıcı verisinin aktarımı KVKK md. 9 kapsamındadır (T20). Parola özetinin dışa aktarımı (çıkış yolu) ayrıca doğrulanmalı.

**Karşılaştırma ölçütleri** (seçim yapılmadan önce her aday için doldurulur):
- lisans ve yönetişim;
- bakım ve güvenlik duyurusu geçmişi;
- yerelde çalışma;
- iki kimlik alanı (müşteri ve personel);
- organizasyon başına SSO ve SCIM;
- passkey (UV denetimi, birden çok passkey), TOTP, kurtarma kodu;
- `acr`/`max_age` ile kademeli yükseltme ve işlem bazlı yeniden doğrulama;
- sunucu tarafı oturum, liste ve anında kapatma;
- hesap eşlemenin `iss + sub` ile yapılması;
- yetkiyi bizim veritabanımıza bırakması;
- kendi e-posta gönderiminin kapatılıp iletişim altyapımıza bağlanabilmesi;
- parola özeti içe ve dışa aktarımı;
- PostgreSQL ve satır güvenliğiyle birlikte çalışma;
- işletim yükü, ölçek ve maliyet;
- veri yeri.

## 6. Kendi deneylerimiz

İlk tur 14 Aralık 2026'da yapıldı (sonuçlar aşağıda). Deney 13 Aralık 2026'da onaylandı ([D-037](../DECISION-REGISTER.md#onaylı-kararlar)); bu, teknoloji seçimi değildir. Protokol ve kabul kriterleri deneyden önce sabitlendi (araştırma standardı adım 7). Kriter deneyden sonra değiştirilmez; sonuç kritere uymazsa sonuç raporlanır.

<a id="kimlik-deney-protokolu"></a>
**Protokol (üç aday için aynı):**
- **Ortam:** Yerel Docker; deneme klasörü `experiments/identity-spike/`, mevcut deneylerden ayrı. Ayrı PostgreSQL 18 kapsayıcısı. Mevcut kapsayıcılara ve veritabanlarına dokunulmaz.
- **Veri:** Yalnız sentetik kullanıcılar. Gerçek e-posta gönderilmez (yerel yakalayıcı). Google, Microsoft ve kurumsal SSO dış hesap gerektirir; bu senaryolar için yerelde çalışan bir test kimlik sağlayıcı kullanılır (ör. ikinci bir Keycloak realm'i). Gerçek Google veya Microsoft uygulama kaydı ayrıca onay ister; o zamana kadar bu satırlar *BLOCKED* kalır.
- **Aday rolleri:** Keycloak ve Logto kimlik doğrulamayı yapar. Better Auth uygulama içinde çalışır. Üçünde de üyelik, rol, işlem güvenlik profili ve kapsam **bizim** küçük bir test servisimizde kalır (D-006, D-034). Aday bunların yerine geçmez.
- **Senaryolar:** [ADR senaryo listesi](../ARCHITECTURE-HYPOTHESES.md#kimlik-senaryolari) 1–22. Otomatikleştirilebilen her senaryo bir veya daha çok otomatik testtir; adayın geçebilmesi için test değiştirilmez. Senaryo 1–2 (alan adı ve sağlayıcı geçişi), 15 (destek kurtarmasında kimlik kanıtlama, tanımlanmadı) ve 16'nın sosyal mühendislik kısmı yerel deneyde otomatikleştirilemez; şimdiden **NOT TESTED** olarak bildirilir veya belge ve deneme üzerinde ayrı işaretlenir.

**Aday yeteneği ve bütünleşik sistem ayrı değerlendirilir** (14 Aralık 2026 düzeltmesi, deneyden önce): K10, K11, K12, K19 ve K20 büyük ölçüde **bizim** servisimizin sorumluluğundadır. Adaydan yalnız gereken entegrasyon noktası istenir (kademeli yükseltme, oturum ve olay bilgisi, iptal bildirimi). Karşılaştırma tablosunda iki ayrı sütun vardır: *aday yeteneği* ve *bütünleşik sistem* (aday + bizim servis). **Bütünleşik sistem sütunundaki FAIL, hangi aday olursa olsun güvenlik kabulünü engeller.** K11 bütünleşik sistemin zorunlu güvenlik kriteridir.

**Sonuçların seçime etkisi** (deneyden önce sabit). Kritik kriterler: K1, K2, K3, K5, K7a (yerel test kimlik sağlayıcıyla federasyon), K8, K11, K13, K15c (hesap sürekliliği). K7b (gerçek Google ve Microsoft) kritik değildir; BLOCKED kalması seçimi engellemez, ama ilk gerçek entegrasyonda sınanır. Aynı tablo *bütünleşik sistem* sütununa da uygulanır.

| Sonuç (kritik kriterde) | Seçime etkisi |
|---|---|
| PASS | Seçilebilir |
| FAIL, deney içinde düzeltilemedi | Aday elenir |
| FAIL, deney içinde yapılandırma veya özel kodla düzeltildi ve yeniden sınanınca geçti | "PASS (yapılandırma)" veya "PASS (özel kod, N satır)" olarak yazılır; özel kod bizim entegrasyon katmanımızda kalır ve bakım yükü olarak sayılır. Adayın kendi kodunu değiştirmek "düzeltme" sayılmaz |
| PARTIAL | Kalan risk yazılır; adayın seçilmesi açık kullanıcı kabulü ister |
| BLOCKED (dış hesap, lisans veya onay eksik) | Engel kalkıp sınanana kadar nihai seçim yapılamaz; ya da kullanıcı riski açıkça kabul eder |
| NOT TESTED | Nihai seçim yapılamaz; sınanması gerekir |

Kritik olmayan kriterlerdeki FAIL, BLOCKED ve NOT TESTED karşılaştırma tablosunda gösterilir; tek başına eleme sebebi değildir.

**Sağlayıcı değişimi ile K15 ilişkisi:** K15 dört parçaya ayrılır (aşağıdaki tablo). Gerçek bir sağlayıcıdan sağlayıcıya geçiş (K16) yerelde tam sınanamayabilir; bu NOT TESTED olarak kalır. Ama K15c'nin sonucu ayrımı yapar:
- **Güvenli geçiş yolu olmayan aday** (kimlik verisi dışa aktarılamıyor, kullanıcılar ancak yeniden kayıtla devam edebiliyor): K15c FAIL → elenir.
- **Geçişte kontrollü yeniden MFA kaydı gerektiren aday** (parola ve hesap taşınıyor, passkey veya TOTP yeniden kaydediliyor): K15c PARTIAL → kullanıcı etkisi yazılır, seçilebilir (kullanıcı kabulüyle).
- **Parola özeti dışa aktarılamayan aday** (kimlik ve üyelik taşınıyor, herkese zorunlu parola sıfırlama gerekiyor): K15c PARTIAL (zorunlu sıfırlama) → kullanıcı etkisi ve sıfırlama sırasında ele geçirme riski yazılır, seçilebilir (kullanıcı kabulüyle).

Bu iki durum aynı değerlendirilmez.

**Gerçek ve yerel federasyon ayrıdır:** K7'nin sonuçları iki ayrı satırdır.
- *Yerel test kimlik sağlayıcı* (ör. ikinci bir Keycloak realm'i, OIDC): yerel deney sonucu.
- *Gerçek Google ve Microsoft:* dış uygulama kaydı gerektirdiği için BLOCKED.

Biri ötekinin sonucu olarak yazılmaz.

**Her özellik için destek sınıfı:** doğal destek; yapılandırmayla destek; özel kod gerekir; ticari lisans gerekir; desteklenmiyor; doğrulanamadı.

**Her test için sonuç:**
- *PASS:* yerel deneyde geçti.
- *FAIL:* yerel deneyde kaldı.
- *PARTIAL:* bir kısmı geçti; geçmeyen kısım yazılır.
- *NOT TESTED:* denenmedi.
- *BLOCKED:* dış hesap, lisans veya onay eksik.

**Belgede yazan bir özellik yerel deney olmadan PASS sayılmaz.**

**Kanıt düzeyi:** resmî standart; resmî teknik belge; kaynak kod doğrulaması; yerel deney sonucu; mimari çıkarım; doğrulanmamış iddia. Arama özetinden gelen bilgi en fazla "doğrulanmamış iddia"dır.

**Değerlendirilecek konular ve kabul kriterleri:**

| # | Konu | Geçme kriteri |
|---|---|---|
| K1 | Müşteri ve personel kimlik alanlarının ayrılması | Bir alanın oturumu veya belirteci öteki alanda kabul edilmez; ayrı politika (personelde sosyal giriş kapalı) |
| K2 | Parola, passkey (UV denetimi), TOTP | Parola kuralları: en az 15 karakter (tek faktörse) veya 8 (MFA içinde), en az 64 karakter kabul, karakter kuralı yok, sızmış parola listesi denetimi, hesap başına deneme sınırı (NIST 800-63B-4 §3.1.1); UV bayrağı sunucuda denetlenir; TOTP tekrar kullanımı reddedilir |
| K3 | İlk MFA kaydı | MFA kaydı olmadan korunan kaynağa erişim yok; ilk kayıtta bildirim; senaryo 18 |
| K4 | Birden çok doğrulayıcı | En az iki passkey ve bir TOTP; son yöntem kaldırılamaz |
| K5 | Hesap kurtarma | Kurtarma MFA'yı atlatmaz; kurtarma sonrası oturumlar düşer; bildirim |
| K6 | Davet ve üyelik yaşam döngüsü | Senaryo 5–7: GET kabul etmez; atomik kabul; kabulde yetki ve politika yeniden denetlenir |
| K7 | Federasyon: (a) yerel test kimlik sağlayıcı, (b) gerçek Google ve Microsoft | Eşleme `iss + sub` ile; e-posta eşleşmesi birleştirmez; sosyal giriş MFA sayılmaz. (a) ve (b) ayrı satır; (b) BLOCKED (dış uygulama kaydı onaylı değil) |
| K8 | Güvenli hesap eşleme | Bağlama yalnız oturum açmış ve yeniden doğrulanmış kullanıcıyla; kaldırma ve bildirim |
| K9 | Kurumsal SSO ve SCIM | Organizasyon başına OIDC ve SAML; SCIM ile kapatma yalnız o organizasyonu etkiler (senaryo 8) |
| K10 | Hassas işlem doğrulaması | Adayın kademeli yükseltme (`acr`/`max_age` veya eşdeğer) yeteneği; onay kaydı bizim serviste; senaryo 9, 21 |
| K11 | Oturum iptali ve yetki değişikliği (**zorunlu, bütünleşik sistem**) | Oturum veya üyelik iptali ve yetki değişikliği **bir sonraki istekte** etkili (iptal edilen oturumun belirteci reddedilir, yenileme belirteci çalışmaz); yetki değişince bekleyen onaylar düşer |
| K12 | Son yönetici ve ikinci onay | Senaryo 4 ve 17; eşik düşürülemez |
| K13 | D-034 ve satır güvenliği | Adayın oturumu bizim doğrulanmış kapsam fonksiyonumuza bağlanır; İP-3 ve T4 testleri değişmeden geçer |
| K14 | İletişim altyapısı | Adayın kendi e-postası kapatılabilir; kimlik e-postaları bizim talep sözleşmemizden (D-035) geçer |
| K15a | Kimlik verisinin dışa aktarımı | Parola özeti ve algoritması, TOTP tohumu, passkey kimlik bilgisi (açık anahtar, kimlik, sayaç), `iss + sub` bağlantıları, kullanıcı ve doğrulanmış e-posta dışa aktarılabilir (kanıt: dışa aktarım dosyası, sırlar maskelenerek incelenir) |
| K15b | Başka sağlayıcıya içe aktarım | K15a çıktısı başka bir adaya veya bizim modelimize aktarılır; parola yeniden belirlenmeden giriş çalışır |
| K15c | Hesap sürekliliği (**kritik**) | Geçişten sonra kullanıcı yeniden kayıt olmadan, aynı kullanıcı kimliğiyle devam eder; üyelikler ve roller (bizim veritabanımızda) korunur |
| K15d | Güvenli yeniden doğrulayıcı kaydı | Taşınamayan doğrulayıcı (ör. farklı alan bağlı passkey) için kontrollü yeniden kayıt: önce kalan güçlü yöntemle giriş, sonra yeni kayıt, bildirim. Güçlü yöntem kalmamışsa kurtarma kuralları uygulanır (bekleme süresi, bildirim, hassas işlem yok); yalnız e-postayla yeniden kayıt kabul edilmez |
| K16 | Sağlayıcı değiştirme ve çıkış | Passkey alan bağı (RP ID) bizim alan adımız; adayın çıkış yolu belgelenir. Gerçek sağlayıcıdan sağlayıcıya geçiş yerelde tam sınanamazsa NOT TESTED; K15c ve K15d bu satırın kanıtıdır |
| K17 | İşletim, bakım, kaynak, maliyet | Bellek ve disk ölçülür, eşik konmaz; sürüm yükseltme adımları ve güvenlik duyurusu sıklığı kaydedilir |
| K18 | Lisans ve ticari kullanım | Kullanılan her özelliğin lisansı; ücretli veya bulut sürüme bağlı olanlar ayrıca işaretlenir |
| K19 | Kanal atlatma ve kapsam | Senaryo 19–20 |
| K20 | API anahtarı ve servis kimliği | Senaryo 22 (adayın makine kimliği yeteneği veya bizim servisimiz) |

**Resmî kaynaktan doğrulanan aday bilgileri** (13 Aralık 2026; kayıt defteri ve imaj bildirimi sorgusu, indirme yapılmadan):

| Aday | Sürüm | Lisans | Dağıtım ve boyut | Gereksinim ve etki |
|---|---|---|---|---|
| Keycloak | 26.8.2 (GitHub latest) | Apache-2.0 | `quay.io/keycloak/keycloak:26.8.2`, linux/amd64 sıkıştırılmış yaklaşık 265 MB | PostgreSQL 18 resmî olarak destekleniyor. Bellek sınırı en az 750 MB önerilir. Port 8080/8443 (9000 sağlık). Geliştirme kipi üretimde kullanılmaz |
| Logto | v1.47.0 | MPL-2.0 | `ghcr.io/logto-io/logto:1.47.0` (veya `svhd/logto`), sıkıştırılmış yaklaşık 172 MB | Belge PostgreSQL `^14` diyor; 18 "garanti değil" (deneyde ayrıca kaydedilir). npm ile kurulum Node `^26` istiyor (bizde 24); bu yüzden yalnız Docker imajı kullanılır. Port 3001/3002. Belgedeki asgari donanım 2 vCPU, 8 GiB bellek. Yalnız bulut sürümde olanlar: çok kiracı, konsol MFA zorunluluğu, IdP başlatmalı SSO; açık kaynakta en fazla 3 SAML uygulaması |
| Better Auth | 1.7.30 | MIT (npm) | `better-auth` yaklaşık 2,1 MB; `@better-auth/passkey` (MIT, SimpleWebAuthn'e dayanır); `@better-auth/sso` (MIT, OIDC ve SAML) | Kysely'ye bağımlı. `@better-auth/telemetry` bağımlılığı var: varsayılan davranışı doğrulanıp deneyde kapatılır. SSO'nun self-servis kurulumu ücretli altyapıda; paket MIT |

<a id="kimlik-deney-sonuclari"></a>
**Sonuçlar (14 Aralık 2026; yerel deney, sentetik kullanıcılar; kod ve sürümler: [foundation-spikes](../../experiments/foundation-spikes/README.md)).** Bütünleşik sistem (bizim servis) sütunu bu turda kurulmadı; K10–K12, K19 ve K20 için *NOT TESTED*.

| Kriter | Keycloak 26.8.2 | Logto 1.47.0 | Better Auth 1.7.30 |
|---|---|---|---|
| K1 kimlik alanı ayrımı | PASS (yapılandırma: iki realm; müşteri belirteci personel realm'inde etkisiz) | BLOCKED | PASS (yapılandırma: iki örnek, ayrı şema ve sır; müşteri çerezi personel çerez adıyla yeniden gönderildi, reddedildi) |
| K2 parola politikası | PASS (yapılandırma: 15+ karakter, kullanıcı adı yasak). Sızmış parola listesi: NOT TESTED | BLOCKED | PASS (yapılandırma: 15+). Sızmış parola eklentisi dış hizmete gidiyor: NOT TESTED |
| K2 TOTP tekrar kullanımı | **PASS** (doğal: aynı kod ikinci kez reddedildi) | BLOCKED | **FAIL** (doğal: aynı kod 30 saniyelik pencerede ikinci kez kabul edildi ve geçerli oturum açtı; düzeltme denemesi yapılmadı) |
| K2 passkey (UV denetimi) | NOT TESTED (sanal doğrulayıcı aracı onaylı değil) | NOT TESTED | NOT TESTED |
| K3 MFA'dan önce erişim yok | PASS (TOTP kurulumu zorunluyken belirteç yok; kurulu TOTP olmadan giriş yok) | BLOCKED | PASS (2FA etkinken parolayla oturum yok; e-posta doğrulaması zorunlu). Hiç MFA kurmamış kullanıcıyı durdurmak bizim servisin işi: NOT TESTED |
| K4 birden çok doğrulayıcı / yedek kod | NOT TESTED | BLOCKED | PASS (yedek kod tek kullanımlık) |
| K5 hesap kurtarma | NOT TESTED | BLOCKED | NOT TESTED |
| K7a yerel IdP ile federasyon / K7b gerçek Google, Microsoft | NOT TESTED (tarayıcı akışı) / BLOCKED | NOT TESTED / BLOCKED | NOT TESTED / BLOCKED |
| K11 oturum iptali (aday yeteneği) | PASS (çıkış yaptırılınca denetimde etkisiz, yenileme başarısız; devre dışı kullanıcıya yeni belirteç yok). Not: imzalı erişim belirteci süresi dolana kadar imza olarak geçerli; anında iptal için her istekte denetim gerekir | BLOCKED | PASS (iptal edilen oturum bir sonraki istekte geçersiz) |
| K13 satır güvenliğiyle uyum | NOT TESTED (bütünleşik servis kurulmadı) | NOT TESTED | NOT TESTED |
| K14 iletişim altyapısı | NOT TESTED | NOT TESTED | PASS (yapılandırma: e-posta bizim geri çağırma fonksiyonumuza gidiyor) |
| K15a dışa aktarım | PASS (argon2 parola özeti ve TOTP sırrı dışa aktarımda; dosya hassastır) | BLOCKED | PASS (kendi tablolarımızda; parola `salt:hash`, TOTP sırrı şifreli/kodlanmış saklanıyor) |
| K15b–d, K16 | NOT TESTED | NOT TESTED | NOT TESTED |
| K17 kaynak | Bellek 425–660 MiB (1 GiB sınırda), imaj 750 MB | Bellek yaklaşık 247 MiB, imaj 992 MB | Uygulama sürecinin içinde; ayrı servis yok |
| K18 lisans ve dış ağ | Apache-2.0 | MPL-2.0; bazı özellikler yalnız bulut veya lisansla | MIT; telemetri kaynak kodda varsayılan kapalı (kaynak kod doğrulaması); çalışırken yalnız 127.0.0.1:5434'e bağlantı (yerel deney) |
| PostgreSQL 18 | PASS (çalıştı) | PASS (seed ve çalışma), ama veritabanı rolünde `CREATEROLE` istedi. **Bulgu:** başarısız seed, oluşturduğu rolün parolasını sunucu günlüğüne yazdırdı | PASS |

**Seçime etkisi (sonuçların seçime etkisi tablosuna göre):**
- **Keycloak:** Kritik kriterlerde FAIL yok. K5, K7a, K8, K13 ve K15c NOT TESTED olduğu için nihai seçim henüz yapılamaz.
- **Better Auth:** Kritik K2'de FAIL var (TOTP tekrar kullanımı). Kural gereği, düzeltilip yeniden sınanmadıkça elenir. Düzeltme özel kod gerektirir: kod tekrarını kullanıcı başına kaydeden kontrol.
- **Logto:** İşlevsel kriterler BLOCKED; yönetim konsolu kurulumu gerektiriyor. Nihai seçim yapılamaz.

<a id="kimlik-deney-sonuclari-2"></a>
**İkinci tur (15 Aralık 2026; yerel deney, sentetik kullanıcılar).** Kod: [foundation-spikes/identity](../../experiments/foundation-spikes/README.md).

Kullanıcı kararları (15 Aralık 2026):
- **Better Auth 1.7.30 kısa listeden çıkarıldı.** Neden: aynı TOTP kodunun tekrar kabul edilmesi. Özel yama veya fork yapılmıyor; resmî düzeltme çıkarsa aynı negatif testle yeniden bakılır.
- **Keycloak öncelikli aday.** Bu nihai seçim değildir.
- **Logto:** yerel yönetim konsolu ve M2M uygulaması kurulumu onaylandı.
- **Tarayıcı otomasyonu ve sanal WebAuthn doğrulayıcısı onaylandı.**

Kurulum: `playwright-core` 1.66.0 (Apache-2.0, 14 MB); tarayıcı olarak makinede kurulu Chrome, geçici profille. Ayrı tarayıcı indirilmedi.

Sınama yöntemi:
- Akışlar ürünün kullanacağı biçimde sınandı: tarayıcıda Authorization Code + PKCE. Parola grant'i yalnız ilk turun test düzeneğiydi.
- Passkey sonuçları **yalnız sanal doğrulayıcıyla** alındı. Bunlar protokol davranışını gösterir; gerçek cihaz güvenliği veya G4 kanıtı değildir.

*Keycloak 26.8.2* (tarayıcı takımı: 15 testin hepsi PASS; bulgu niteliğindeki FAIL'ler aşağıda ayrıca yazıldı):

| Kriter | Sonuç |
|---|---|
| Kod akışı | PASS. PKCE S256 zorunlu (yapılandırma). `state` geri dönüyor, yanıtta `iss` var (RFC 9207). Kimlik belirteci imzası, `nonce`, `aud` ve `iss` doğrulandı. Kod tek kullanımlık. Yanlış doğrulayıcı (verifier), `plain` yöntem ve kayıtsız yönlendirme adresi reddedildi |
| K2 parola | PASS (yapılandırma). En az 15, en fazla 64 karakter; karakter türü kuralı yok; Unicode ve boşluk kabul; kullanıcı adı ve e-posta yasak; sızmış parola listesi; 5 hatalı denemeden sonra geçici kilit. **Not:** Liste denetimi Bloom filtresiyle çalışıyor; küçük sentetik listede listede olmayan iki parola reddedildi (güvenli yönde yanlış pozitif) |
| K2 TOTP | PASS. Tekrar kullanım reddedildi. Aynı kod iki tarayıcıdan aynı anda gönderilince yalnız biri kabul edildi |
| K3 ilk MFA kaydı | PASS. Tarayıcıdan TOTP kaydı tamamlanmadan kod verilmedi; sonrasında yalnız parola yetmedi |
| K4 birden çok doğrulayıcı | PASS: iki passkey bir hesapta, ikisiyle de giriş; kurtarma kodu tek kullanımlık. **FAIL (varsayılan):** Kullanıcı kendi hesap API'siyle son passkey'ini de silebildi. Son güçlü yöntemi korumak bizim servisin işi |
| Passkey (sanal) | PASS. Tarayıcıdan kayıt; parolasız giriş (koşullu UI ile otomatik veya düğmeyle); UV yoksa kayıt ve giriş reddedildi. AAGUID izin listesi ve attestation tercihi alanları var (G4 için gerekli yetenek mevcut, sınanmadı). Passkey girişinde `acr=1`, `amr` yok: varsayılanda parola girişinden ayırt edilemiyor |
| K5 kurtarma | **FAIL (varsayılan akış):** E-postadaki sıfırlama bağlantısını açan kişi mevcut TOTP'yi girmeden **ikinci bir TOTP cihazı ekledi**, yeni parola koydu ve oturum açtı (MFA atlatma). **PARTIAL (yapılandırma):** Akış kopyalanıp "Reset OTP" adımı kapatıldı ve mevcut OTP'yi soran adım parola formunun önüne alındı. Bu akışta OTP olmadan parola değişmiyor; bildirimler gidiyor; bağlantı tek kullanımlık. **Eksik kalan:** Öteki oturumlar yalnız "Diğer cihazlardan çıkış yap" kutusu işaretlenince kapandı ve kutu varsayılan olarak işaretsiz. Protokol oturumların her durumda düşmesini ister; parola değişim olayında oturumları bizim servisin kapatması gerekir (sınanmadı) |
| K7a federasyon | PASS (yapılandırma). Yerel test sağlayıcısıyla PKCE ve imza doğrulaması; hesap `sağlayıcı + sub` ile bağlanıyor. Yanlış beklenen `iss` girişi reddetti |
| K7 "sosyal giriş MFA sayılmaz" | **FAIL (varsayılan):** OTP'li kullanıcı, kimlik sağlayıcıyla OTP sorulmadan girdi. **PASS (yapılandırma):** giriş sonrası koşullu OTP akışıyla OTP soruldu |
| K8 güvenli eşleme | PARTIAL. Aynı e-postalı mevcut hesap otomatik birleşmedi; bağlama onayı sayfası çıktı. Bağlamanın yeniden doğrulamayla tamamlanması, bağlantı kaldırma ve bildirimi NOT TESTED |
| K10 güncellik | PASS. `max_age=0` yeniden doğrulama istedi ve `auth_time` ilerledi; SSO'da `auth_time` değişmedi. Düzey tabanlı (LoA) yükseltme NOT TESTED |
| K11 yenileme | PASS. Belirteç dönüyor; eski belirteç yeniden kullanılınca oturumun tamamı kapandı; yönetici çıkışı yenilemeyi ve introspection'ı durdurdu |
| K14 iletişim | PASS (yapılandırma). Kimlik e-postaları yerel SMTP alıcımıza (D-035 rölesinin yerine) gitti; kullanıcının `locale` özniteliğine göre Türkçe geldi. Örnek konular: "Şifreyi sıfırla", "Şifreyi güncelle" |
| K15a dışa aktarım (veri türü başına) | PASS. Parola: argon2 özeti. TOTP: tohum ve parametreler. Passkey: kimlik, açık anahtar, sayaç, AAGUID, taşıma bilgisi. Kurtarma kodları: özet ve kalan sayı. Federasyon: sağlayıcı + kullanıcı kimliği. Kullanıcı: kimlik, e-posta, doğrulama durumu. Dosya hassastır |
| K15b/c | PARTIAL, yalnız aynı örnekte silme ve geri yükleme ile. Aynı `sub`, parola ve TOTP çalıştı, passkey aynı RP ID ile çalıştı. Ayrı bir Keycloak örneğine ve başka bir sağlayıcıya taşıma NOT TESTED. Not: Keycloak kullanıcı kimliklerini aynı veritabanındaki bütün realm'lerde tekil tutuyor |
| K15d | PASS. Taşınmayan passkey için kalan yöntemle giriş, ardından zorunlu yeniden kayıt |
| K7b gerçek Google/Microsoft | BLOCKED (dış uygulama kaydı onaylı değil) |

*Logto 1.47.0* (zaman sınırlı; 5 test PASS; bulgular):
- **PostgreSQL ve kurulum:**
  - `CREATEROLE` yalnız ilk kurulumda gerekiyor; kaldırıldıktan sonra da çalışıyor.
  - Kiracı veritabanı rolleri parolayla bağlanıyor ve bu parolalar `tenants.db_user_password` sütununda **düz metin** duruyor. Döndürme için rol parolası ve bu sütun birlikte değişmeli; yalnız rolü değiştirmek Logto'yu kırdı (`auth_failed`).
  - **Günlük olayı:**
    - Nedeni: İlk kurulum `CREATEROLE` olmadan başarısız oldu. PostgreSQL de hatalı `CREATE ROLE` komutunu, parola sabitiyle birlikte, varsayılan `log_min_error_statement=error` ayarı gereği kaydetti.
    - Sınırı: Kayıt yalnız yerel deney kapsayıcısının günlüğündeydi. Parola, giriş yetkisi olmayan bir role aitti.
    - Yapılanlar: Parola silindi, kapsayıcı yeniden oluşturularak günlük temizlendi. Depoda ilgili dosya yok (kontrol edildi).
  - Veritabanı bağlantısı koptuğunda Logto kapandı ve elle yeniden başlatılması gerekti.
- **Kod akışı:** PASS. Yanıtta `iss` var. Kimlik belirteci ES384 imzalı; `acr` ve `amr` taşıyor (`urn:logto:acr:1fa`, `["pwd"]`). Kod tek kullanımlık; yanlış doğrulayıcı reddedildi. **Bulgu:** Gizli istemcide PKCE zorunlu değil (PKCE'siz istekte kod verildi).
- **K2:** Son kullanıcı kaydında PASS: 15 karakter alt sınırı, tekrarlı karakter reddi, karakter türü kuralı yok. **Bulgu:** Yönetim API'si politikayı atlıyor (5 karakterlik parola kabul edildi). Sızmış parola denetimi dış servise gidiyor; açılmadı.
- **K3:** PASS. Zorunlu MFA'da TOTP bağlanmadan kod verilmedi; yalnız parola yetmedi; TOTP tekrar kullanımı reddedildi; 10 yedek kod tek kullanımlık.
- **K11:** Askıya alınan kullanıcı yenileme yapamıyor. **PARTIAL:** Yenileme belirteci varsayılanda dönmüyor. Rotasyon açılınca dönüyor ama eski belirteç yeniden kullanılınca yine kabul edildi; yeniden kullanım tespiti gözlenmedi.
- **K15a:** Kendi veritabanımızda Argon2i parola özeti; TOTP anahtarı **düz base32**; yedek kodlar.
- **NOT TESTED (zaman sınırı; talimat gereği açık uçlu döngüye girilmedi):** passkey, K5 kurtarma (e-posta bağlayıcısı gerekiyor), K7a, K8, K15b–d.

*Bütünleşik sistem* (küçük sentetik servis; Keycloak + bizim sunucu oturumumuz + PostgreSQL 18 doğrulanmış kapsam; 8 testin hepsi PASS; [kod](../../experiments/foundation-spikes/identity/integrated/service.ts)):

| Kriter | Sonuç |
|---|---|
| K13 / K19 doğrulanmış kapsam (D-034) | PASS. Satır güvenliği kapsamı yalnız doğrulayıcı fonksiyonun yazabildiği, işleme ve bağlantıya bağlı bir kayıttan okuyor. İP-3'teki serbest `set_config` kullanılmıyor. Sınanan davranışlar: kendi işletmesi görünüyor; başka işletme ve uydurma işletme 403; oturumsuz istek 401. Çalışma rolü kapsamı yazamıyor, oturum uyduramıyor, `set_config` ile atlatamıyor |
| K11 sunucu oturumu | PASS. Bir sonraki istekte etkili olanlar: kendi iptalimiz, Keycloak arka kanal çıkışı (back-channel logout), üyelik kaldırma, rol değişikliği |
| K11 taşıyıcı belirteç (bearer) | Yalnız yerel JWT denetimi Keycloak çıkışından sonra belirteci **kabul etti** (beklenen zaaf). Her istekte introspection reddetti. Kimlik sağlayıcı kesintisinde introspection güvenli tarafta durdu (503); kurulmuş sunucu oturumları sürdü. Ortalama istek süresi (yerel, 30 istek): introspection yaklaşık 9 ms, sunucu oturumu yaklaşık 4 ms. Bu tek makinede, tek kullanıcıyla alınmış bir ölçümdür; yük testi değildir |
| K10 hassas işlem | PASS. Güncel doğrulama (`auth_time`) olmadan `step_up_required`. `max_age=0` ile yeniden doğrulamada yeni oturum kimliği (oturum sabitleme savunması). `auth_time` taşımayan belirteç hiç doğrulanmamış sayılıyor. Giriş dönüşü, girişi başlatan tarayıcıya bağlı (giriş CSRF savunması) |
| K12 | PASS. Son sahip çıkarılamıyor, rütbesi düşürülemiyor ve başka işletmeye taşınamıyor; iki sahip eşzamanlı düşürülünce biri kalıyor (READ COMMITTED ve REPEATABLE READ). Çift onay açıldıktan sonra kapatılamıyor, silinip yeniden eklenemiyor (veritabanı tetikleyicisi). Onay yaşam döngüsü (K21) NOT TESTED |
| K20 | PASS. Kişisel API anahtarı, sahibi işletmeden ayrılınca reddediliyor; servis kimliği sürüyor; iki anahtarla kesintisiz döndürme |

**Değerlendirme (iptal yöntemi):**
- Ürün için önerilen yol tarayıcıda sunucu oturumudur. Keycloak arka kanal çıkışı ve kendi iptalimiz sunucu oturumunu kapatır; erişim belirteci istemciye verilmez.
- API, mobil ve uzantı belirteçleri için her istekte introspection veya kısa ömürlü belirteç ile sunucu tarafı oturum denetimi gerekir.
- Yalnız yerel imza denetimi K11'i karşılamaz.
- Sunucu oturumu, kimlik sağlayıcı kesintisinde kurulu oturumları sürdürür. Bu sırada sağlayıcıdan gelen iptal ulaşmaz; kendi iptalimiz çalışır. (Üçüncü turda kira süresiyle sınırlandı: [sonuçlar](#kimlik-deney-sonuclari-3).)

<a id="kimlik-deney-sonuclari-3"></a>
**Üçüncü ve sonuçlandırıcı tur (15 Aralık 2026; yerel deney, sentetik kullanıcılar).** Kullanıcı kararları (15 Aralık 2026): Logto kısa listeden çıktı; Better Auth kararı korunuyor; Keycloak öncelikli aday, kritik kriterler tamamlanmadan seçim yok. Protokol değişmedi.

*Sınanan bütün:* Keycloak 26.8.2 + zorunlu yapılandırma ([hardening.ts](../../experiments/foundation-spikes/identity/integrated/hardening.ts)) + bizim servis ve eşitleyici ([service.ts](../../experiments/foundation-spikes/identity/integrated/service.ts), [idp-sync.ts](../../experiments/foundation-spikes/identity/integrated/idp-sync.ts)) + PostgreSQL 18 ([schema.sql](../../experiments/foundation-spikes/identity/integrated/schema.sql)). Keycloak'ın kaynak koduna dokunulmadı, sunucu eklentisi yazılmadı; yalnız belgelenmiş yönetim API'si kullanıldı.

*Yapılandırma neyi kapatıyor (her biri bir saldırı denemesiyle sınandı):*

| Yol | Varsayılan davranış | Yapılandırma |
|---|---|---|
| Parolayla yeni ikinci faktör ekleme | Keycloak, kayıtlı faktör varsa onu soruyor; hiç yoksa yalnız parolayla ekletiyor | Akış düzeylere ayrıldı (g1 parola, g2 TOTP veya passkey, g3 passkey). Ürün istemcilerinde asgari düzey g2. Keycloak'ın kendi istemcilerinde giriş kapalı. Faktörü olmayan kişi yalnız bizim gönderdiğimiz tek kullanımlık e-posta bağlantısıyla kayıt yapıyor |
| Kurtarma | Mevcut TOTP sorulmadan yeni cihaz eklenebiliyor; kurtarma kendiliğinden oturum açıyor | Mevcut kod parola formundan önce soruluyor; "Reset OTP" kapalı; kurtarma sonrası yeniden giriş zorunlu |
| Sosyal giriş | İkinci faktör sorulmuyor; sorulduğunda bile `acr` g1 kalıyor | Giriş sonrası akışta düzey koşulu: OTP'den sonra `acr` g2 |
| E-posta eşleşmesiyle bağlama | E-posta bağlantısıyla bağlama sunuluyor | "Mevcut hesabı işle" akışı kapalı; bağlama yalnız oturum açmış kişiyle |
| Son doğrulayıcıyı silme | Hesap API'si ve `kc_action=delete_credential` siliyor | `manage-account` rolü ve silme eylemi kapalı; silme yalnız bizim serviste |

**Önemli:** Asgari düzey ayarı sosyal giriş yolunda uygulanmadı (g2 istenirken g1 belirteç verildi). Bu yüzden düzeyin son denetimi bizim servistedir: g2 altındaki belirteç oturum açamaz.

*Bağımsız incelemenin bulduğu açıklar (15 Aralık 2026).* Aşağıdaki sonuçlar bunlar giderildikten **sonraki** durumdur. İlk sürüm testlerini geçmişti; açıkları testler değil, ayrı inceleme ajanları buldu. Hepsi Keycloak'ta değil, bizim servis ve eşitleyici kodumuzdaydı. Her birine regresyon testi yazıldı ([lifecycle.test.ts](../../experiments/foundation-spikes/identity/test/lifecycle.test.ts)).

| Önem | Açık | Düzeltme |
|---|---|---|
| Kritik | İkinci faktörü kalmamış kişide, e-posta kutusunu ele geçiren tek başına hesaba girebiliyordu: parolayı yeniden kayıttan **önce** sıfırlarsa veya o sırada süren eski bir eşitlemeye denk gelirse | Parola değişikliğinin mevcut bir ikinci faktörle yapılıp yapılmadığı tutulur. Yapılmadıysa bağlantı gönderilmez, hesap incelemeye alınır. Giriş, kendisinden sonra başlayan yeni bir eşitlemeyi bekler |
| Kritik | Bir kişinin aynı anda gönderdiği çok sayıda silme isteği veritabanı bağlantılarını tüketip **bütün kullanıcıları** kilitliyordu | Hesap kilitleri ayrı bağlantı havuzunda, süre sınırıyla; 30 eşzamanlı istekte başka kişinin okuması 39 ms |
| Önemli | Yöneticinin koyduğu parola olay üretmediği için eski oturumlar açık kalıyordu; servisin saati kayarsa olay kaçabiliyordu; iki Keycloak örneği aynı imleci paylaşıyordu | Canlı durum, en son uygulanan durumla karşılaştırılır; saat Keycloak'tan alınır; imleç ve kira örnek başına |
| Önemli | Yanıtı kaybolan silme isteğinin etkileri hiç uygulanmıyordu | Aynı karşılaştırma bulur |
| Önemli | Açık oturumu olmayan kişi kapatılınca kişisel API anahtarı ve verdiği onay çalışmayı sürdürüyordu | Bu kişiler de eşitlenir; onaylı işlemden hemen önce iki kişinin canlı durumu sorulur |
| Önemli | Silinmiş bir kullanıcının olayı eşitlemeyi, sonunda herkesi durduruyordu | Hata yalnız o kişiyi bekletir |
| Önemli | İkinci kilit nedeni kayboluyor, birincisi kalkınca hesap açılıyordu | Nedenler küme olarak tutulur |
| Küçük | Passkey şartı olan hesap TOTP ile oturum açabiliyordu; çevrimdışı belirteç varsayılan olarak veriliyordu | Girişte ve her istekte düzey denetimi; rol varsayılanlardan çıkarıldı |

*İkinci bağımsız inceleme (15 Aralık 2026; düzeltmelerin kendisi incelendi).* İlk turun senaryoları kapanmıştı, ama iki kritik açık başka yollardan sürüyordu. İnceleyen ajan bunları gerçek Keycloak'a karşı yeniden üretti. Hepsi düzeltildi ve her senaryo regresyon testi oldu.

| Önem | Açık | Düzeltme |
|---|---|---|
| Kritik | Yeniden kayıt e-postası iki kez istenince eski bağlantı geçerli kalıyordu. E-posta kutusunu ele geçiren, bu bağlantıyla **kalıcı bir ikinci faktör** ekleyip sonra parolayı sıfırlayabiliyordu | Aynı anda tek bağlantı yaşar (15 dakika). Kayıt sırasında birden çok faktör belirirse, kayıt bittikten sonra bağlantının etkili olabileceği sürede yeni faktör eklenirse veya eklenen faktör eski parolayla hiç kullanılmadan yeniden istenirse hesap incelemeye alınır |
| Kritik | Yeniden kayıtta eski parola yerine bağlı dış hesapla girilebiliyordu. Dış hesap aynı posta kutusuna aitse iki kanıt tek kanıta iniyordu | Kayıt yalnız **gerçekten girilmiş yerel parola** ile tamamlanır; bunu Keycloak'ın `amr` bilgisi gösterir. Tamamlanmadan oturumu veritabanı da açmaz |
| Önemli | Onay kimliği büyük harfle yazılınca iki kişinin canlı denetimi atlanıyordu | Yalnız veritabanında bulunan, onaylanmış kayıt kabul edilir; kimliklerin teyit süresini veritabanı fonksiyonu ayrıca denetler |
| Önemli | Bir kişi ilk kez görüldüğünde, az önce yapılmış parola değişikliği "eski durum" sanılıyordu | İlk görüşte her doğrulayıcının yaşı uygulanır: eskiyse etkisiz, yeniyse bekleme süresi ve bildirim |
| Önemli | Eşzamanlı iki karşılaştırmadan yavaş olanı eski bilgiyle kayıt yazabiliyordu | Kişi başına kilit; kayıt, canlı durumdan önce okunur |
| Önemli | Sağlayıcı geçişinde bir örneğin onayı öteki örnek için de geçerli sayılıyordu | Teyit, yeniden kayıt ve "faktör yok" nedeni örnek başına tutulur; kişisel API anahtarı için kişi bütün örneklerde teyitli olmalıdır |
| Önemli | Bir kişinin yanıt vermeyen Keycloak çağrısı herkesi durduruyordu; her giriş bütün kişilerin eşitlenmesini bekliyordu | Yalnız o kişi bekletilir (Keycloak başkasına yanıt veriyorsa). Giriş yalnız kendi kişisini eşitler; tam tur kişileri dörder dörder işler |
| Küçük | Tek kişi silme istekleriyle ortak bağlantıları doldurabiliyordu | Kişi başına bir çalışan, bir bekleyen istek |

*Üçüncü, dar inceleme (15 Aralık 2026; yalnız bu düzeltmelere bakıldı).* Yukarıdaki yedi önemli ve kritik bulgudan altısının kapandığı görüldü. Dış hesap açığı başka bir yoldan sürüyordu:

| Önem | Açık | Düzeltme |
|---|---|---|
| Kritik | Keycloak `amr` bilgisini kişi başına değil **tarayıcıdaki giriş akışı başına** tutar. Saldırgan önce kendi hesabının parolasını girip aynı akışta kurbanın bağlı dış hesabına geçince "yerel parola girildi" görünüyordu | Parola bilgisi yalnız girişte dış sağlayıcı **kullanılmadıysa** sayılır (`identity_provider` belirtece eklendi). Ayrıca bağlı dış hesabı olan kişi e-postayla yeniden kayıt alamaz, incelemeye gider |
| Önemli | Tek kişinin yüzlerce paralel hassas isteği ortak bağlantıları doldurup eşitlemeyi ve herkesi durdurabiliyordu | Kişi başına tek bağlantı; aynı kişinin bekleyen istekleri tek canlı denetimi paylaşır; eşitleyicinin ayrı bağlantıları var (400 paralel istekle sınandı) |
| Küçük | Faktör yokken açılmış bir parola sıfırlama sayfası kayıttan sonra gönderilirse parola "kanıtlanmış" sayılıyordu | Bu sürede değişen parola kanıtlanmamış sayılır ve hesap incelemeye alınır |

*Son dar kontrol (aynı gün).* İki açığın kapandığı görüldü; 600 paralel istekte başka kişinin okuması yaklaşık 1 saniyede yanıt aldı. Yeni kritik bulgu çıkmadı. Önemli bir **ayar tuzağı** bulundu: Keycloak'ta "parola ekranında passkey" ayarı açılırsa, parola girilmeden yapılan giriş de "parola girildi" diye bildirilir ve posta kutusu yeniden kaydı tek başına tamamlar. Ayar bugün kapalıdır. Artık yapılandırma onu kapalı yazar, geri okur ve `configurationProblems()` değişikliği bulur. **Ürün kuralı:** güvenliğin dayandığı Keycloak ayarları her dağıtımda ve düzenli aralıkla denetlenir. Bu iki son düzeltme test ve bozma denemesiyle sınandı, ayrıca incelenmedi.

Bu tablo, kendi yazdığımız hesap kurtarma mantığının üç turda da kritik açık verdiğini gösterir. Deney kodu ürüne kopyalanmaz. Üründe bu parça küçük tutulur ve ürün öncesi dış güvenlik testinin kapsamına alınır. Testlerin ve incelemelerin temiz olması açık kalmadığını kanıtlamaz.

*Bilinen sınırlar ve ürün kuralları:*
- **Dış hesabı bağlı kişi** doğrulayıcısını kaybederse kendi başına kurtaramaz; hesabı bir insan inceler.
- **İstek sınırı:** Tek oturumun dakikadaki istek sayısı sınırlanmalıdır (**kurulmadı, NOT TESTED**).
- **Sağlayıcı emekliye ayrılınca** o örneğin kimlik bağlantıları kaldırılır; yoksa kişisel anahtarlar ve onaylar reddedilmeye devam eder.
- **İlk davet:** Deneyde ilk kayıt e-postası doğrudan Keycloak'tan istenir ve orada posta kutusu tek kanıttır. Üründe davet de aynı "tek bağlantı, kayıt sonrası yeni faktör incelemeye gider" kaydını kullanmalıdır (**kurulmadı, NOT TESTED**).
- **Yanlış alarm:** Yeniden kaydı bitiren kişi yaklaşık 45 dakika içinde ikinci bir faktör eklerse hesabı incelemeye alınır. Ekran bunu önceden söylemelidir.
- **Yeni üyeler:** İlk girişte parolası yeni olan üye, hassas işlemler için bekleme süresinden geçer.
- **Oturum kimliği** deney tablosunda açık durur; üründe özeti saklanır (yalnız okuma sızıntısına karşı).
- **Ölçek:** Kişi sayısı büyüyünce tam tur kira süresine sığmalıdır; eşik Faz 1'de ölçülür.

*Sonuçlar:*

| Kriter | Sonuç |
|---|---|
| K2 | PASS (yapılandırma): 15 alt sınır, 64 karakter kabul, karakter kuralı yok; yanlış parola **ve** yanlış TOTP denemeleri 5'ten sonra geçici kilit; liste denetimi yönetim yolunda ve tarayıcı formunda; passkey'de UV (sanal doğrulayıcı); TOTP tekrar kullanımı ve eşzamanlı kullanımı reddediliyor. **NOT TESTED:** gerçek bir sızmış parola listesi (deneyde iki kayıtlık sentetik liste) |
| K3 | PASS (yapılandırma): kayıt bitmeden erişim yok; beş ayrı istek biçimi ve Keycloak'ın üç kendi istemcisiyle atlatılamadı; kayıt bağlantısı tek kullanımlık; iki bildirim (Keycloak e-postası ve bizim ileti talebimiz); üyeliği olan kişide yeni faktörden sonra hassas işlem bekleme süresinde. **Kalan risk:** parola ve e-posta kayıttan önce birlikte ele geçerse hesap saldırgana geçer ([ADR](../ARCHITECTURE-HYPOTHESES.md#ilk-mfa-kaydi)) |
| K4 | PASS (bütünleşik): son güçlü doğrulayıcı silinemiyor; iki ve otuz eşzamanlı silmede biri kalıyor (ara konulan gecikmeyle sınandı); hesap API'si 403, yönetim API'si 401, silme eylemi etkisiz. **Sınır:** Keycloak yöneticisi yine silebilir. Önlenemez ama saniyeler içinde fark edilir ve hesap durur (`no_strong_authenticator`, örnek başına) |
| K5 | PASS (yapılandırma + bizim servis): kutu işaretlenmese de bütün eski oturumlar düşüyor (sunucu oturumu, yenileme belirteci, sessiz giriş); ölçülen gecikme 0,4–0,8 sn (eşitleyici 1 sn'de bir). Kurtarma sürerken eski cihazdan yenileme ve sessiz giriş yapıldı, sonunda kullanılabilir eski oturum kalmadı. Yarıda bırakılan kurtarma hiçbir şeyi değiştirmedi. Keycloak oturum kapatırken hata verince iş yeniden denendi, iptal kaybolmadı. Bağlantıya tıklamadan parola formuna ulaşılamadı (CVE-2026-18963 sınıfı). Yalnız passkey'i olan hesapta e-posta sahibi parola koyabiliyor ama giremiyor. **Küçük bulgu:** Bağlantıyı ve mevcut kodu geçmiş açık bir sayfa, başka bir kurtarmadan sonra da parola belirleyebiliyor (ikisini de bilen kişi için; yeni bildirim ve iptal üretir) |
| K8 | PASS (yapılandırma + bizim servis): bağlama yalnız oturum açmış ve yakın zamanda doğrulanmış kişiyle; kimlik `sağlayıcı + sub` ile; başkasına ait kimlik, saldırganın hazırladığı yanıt, aynı e-postalı yabancı kimlik ve başka kullanıcıyla dönen akış reddedildi; kaldırma, son giriş yönteminin korunması, bildirimler; üyelik, rol ve kapsam değişmiyor. **Bulgu:** İki kişi aynı dış kimliği aynı anda bağlayınca Keycloak 8 denemenin 8'inde ikisine de yazdı. Bizim veritabanındaki tekil kısıt yalnız birini bırakıyor, ötekini Keycloak'tan siliyor |
| K10 | PASS: `auth_time` güncelliği; `acr` ile düzey; passkey ile g3'e yükseltme; passkey'i olmayan g3 alamıyor; bekleme süresinde hassas işlem yok |
| K11 | Aşağıdaki alt tabloda |
| K12 | PASS: son sahip korunuyor; çift onay geri alınamıyor; ikinci kişi şart, isteyen onaylayamıyor; onay parametrelere bağlı ve tek kullanımlık; rol, üyelik, doğrulayıcı veya bekleme değişince açık onaylar düşüyor ve geri gelmiyor; işlemden hemen önce iki kişinin canlı durumu soruluyor; çıkarılmakta olan onaylayıcıda işlem kaldırmanın bitmesini bekleyip reddediliyor; yeni onaylayıcı bekliyor. **NOT TESTED (ürün aşaması):** tek yöneticide bekleme süresi, erişim sürekliliği kurtarması, SSO dışı acil sahip |
| K13 | PASS: satır güvenliği yalnız doğrulanmış kapsamdan okuyor. Seçilen erişim yolu (Kysely + `pg`, psycopg) bu kapsamla ayrıca sınandı ([veritabanı notu](database-access-and-migrations.md#veritabani-deney-sonuclari-3)). İP-3/T4 takımlarının geçmesi ayrı bir regresyon kanıtıdır, bunun yerine geçmez |
| K15 | Aşağıdaki alt tabloda |
| K19 | PASS: aynı işlem oturum, API anahtarı ve arka plan işi yoluyla denendi; hepsinde aynı onay şartı. Mobil ve Chrome istemcisi henüz yok |
| K20 | PASS: önceki turdaki sonuçlar; ayrıca kilitlenen kişinin anahtarı reddediliyor, servis kimliği kimlik sağlayıcı kesintisinden etkilenmiyor |

*K11 alt kriterleri:*

| Değişiklik | Etkili olduğu an | Sonuç |
|---|---|---|
| Bizim servisten yapılan iptal, hesap kilidi, üyelik kaldırma, rol değişikliği | Bir sonraki istek; kimlik sağlayıcı kesintisinde de | PASS |
| Bekleyen onayların düşmesi | Aynı veritabanı işleminde | PASS |
| Eski yenileme belirteci | Keycloak reddediyor; yeniden kullanım oturumu kapatıyor | PASS |
| Eski erişim belirteci (API) | Introspection ile bir sonraki istek. Yalnız yerel imza denetimi kabul etmeyi sürdürüyor, bu yüzden kullanılmaz | PASS (introspection) |
| Doğrudan Keycloak'ta yapılan çıkış | Arka kanal bildirimiyle hemen; bildirim kaybolursa eşitleyiciyle (ölçülen 0,2–0,6 sn) | PASS, kayıp bildirimde **PARTIAL** (bir eşitleme aralığı kadar) |
| Doğrudan Keycloak'ta kullanıcıyı kapatma veya silme, parola koyma, faktör kaldırma | Bildirim yok; eşitleyiciyle (ölçülen 0,4–0,9 sn); hassas işlemde hemen | **PARTIAL** (bir eşitleme aralığı kadar) |
| Kimlik sağlayıcıya ulaşılamazken orada yapılan iptal | Okuma en fazla "kira" süresi kadar sürer, sonra durur (503); hassas işlem ve onaylı işlem hemen durur; kişisel API anahtarı da kira sonunda durur; bağlantı dönünce iptal, erişim açılmadan önce uygulanır | **PARTIAL** (kira süresiyle sınırlı) |

PARTIAL satırlar bir hata değil, dağıtık sistemin sınırıdır. Bunları küçültmenin yolu işletim kuralıdır: hesap kilitleme ve oturum iptali her zaman **bizim servisten** yapılır, Keycloak konsolu yalnız acil durum yoludur ([oturum ve iptal mimarisi](../ARCHITECTURE-HYPOTHESES.md#oturum-ve-iptal)).

*K15 alt kriterleri* (ayrı veritabanlı ikinci bir Keycloak örneği, başka realm adı ve başka issuer; ayrıca kimlik ürünü olmadan Node ile doğrulama; ayrıca Logto'nun yönetim API'si):

| Veri | Ayrı Keycloak örneği | Başka ürün veya kendi modelimiz |
|---|---|---|
| Kullanıcı ve doğrulanmış e-posta | PASS | PASS (dışa aktarımda) |
| Parola | PASS, sıfırlama yok | PASS: argon2id özeti (m=7168 KiB, t=5, p=1) Node ile ve Logto'da doğrulandı; yanlış parola reddedildi |
| TOTP | PASS | Tohum düz metin dışa aktarılıyor; Logto kabul etti, girişte denenmedi |
| Passkey | Keycloak kullanıcı kimliği (user handle) **korunursa** PASS; yeni kimlikle reddedildi | İmza, dışa aktarılan açık anahtarla Node'da doğrulandı. Başka üründe uçtan uca giriş NOT TESTED. Başka RP ID'de çalışmıyor (sınandı) |
| Federasyon bağlantısı | PASS (ikinci faktör yine soruluyor) | Veri var; uçtan uca NOT TESTED |
| Uygulamadaki kişi, üyelik, rol, onay geçmişi | Hiç değişmedi: kişiyi kendi kimliğimizle tutuyoruz, sağlayıcının `iss + sub` değeri yalnız bağlantıdır | Aynı |
| Taşınamayan doğrulayıcı (K15d) | PASS: parola tek başına erişim vermiyor; e-posta bağlantısı + eski parola + yeni faktör ile erişim, bekleme süresiyle. Bağlı dış hesap eski parolanın yerine geçmiyor. Yalnız e-posta kutusunu ele geçiren, parolayı kayıttan önce veya kayıt sırasında sıfırlayınca hesap incelemeye alınıyor (`recovery_review`). Bunun için eski örnekteki son durum (parola tarihi, doğrulayıcılar) yeni örneğe taşınır; kaydı olmayan kişi de incelemeye gider | Aynı kural |

**K15c sınıfı: PARTIAL.** Ayrı Keycloak kurulumuna geçiş yeniden kayıtsız çalışıyor. Başka bir ürüne geçişte passkey'lerin yeniden kaydı gerekebilir; protokole göre bu durum kullanıcı kabulüyle seçilebilir. Gerçek ürün geçişinin tamamı (K16) NOT TESTED.

**Kullanıcı etkisi:** Başka ürüne geçişte passkey kullanan kişi bir kez parola + TOTP ile girip yeni passkey ekler. Yalnız passkey'i olan kişi geçişten önce ikinci bir faktör eklemelidir; eklemezse e-posta + parola + bekleme süresi yolundan geçer.

**Dışa aktarım dosyası** parola özetlerini ve TOTP tohumlarını içerir; parola listesi gibi korunur ve işten sonra silinir.

<a id="kimlik-kabul-matrisi"></a>
*Keycloak'un güncel kritik kabul matrisi (15 Aralık 2026, son tur). Logto ve Better Auth kısa listede değil; önceki sonuçları yukarıda duruyor.*

| Kritik kriter | Sonuç | Kalan |
|---|---|---|
| K1 | PASS (yapılandırma) | — |
| K2 | PASS (yapılandırma) | Gerçek sızmış parola listesi üründe seçilir |
| K3 | PASS (yapılandırma) | Kayıttan önce parola + e-posta ele geçmesi (kabul edilmiş risk) |
| K5 | PASS (yapılandırma + bizim servis) | Eşitleme aralığı (öneri 1–2 sn) |
| K7a | PASS (yapılandırma) | K7b gerçek Google/Microsoft: BLOCKED |
| K8 | PASS (yapılandırma + bizim servis) | — |
| K11 (bütünleşik) | PASS; doğrudan Keycloak'ta yapılan iptal için **PARTIAL** | Kira süresi ve işletim kuralı kullanıcı kabulü ister |
| K13 (bütünleşik) | PASS | Ürün şemasında yeniden koşulur |
| K15c | **PARTIAL** (ayrı Keycloak örneği geçti; başka ürün kısmi) | Kullanıcı kabulü ister |

Kritik kriterlerde FAIL, BLOCKED veya NOT TESTED yok. İki PARTIAL protokole göre açık kullanıcı kabulü ister.

**Bakım yükü (bizim kodumuz, deney boyutu):** yapılandırma 199, eşitleyici 448, veritabanı kuralları 332, servis 294 satır. Eşitleyici güvenlik açısından en hassas parçadır: incelemelerin bulduğu açıkların çoğu oradaydı. Üründe her değişikliği bağımsız inceleme ister. Yapılandırma ürünün zorunlu parçasıdır; Keycloak her yükseltildiğinde bu testler yeniden koşulur.

**Sürüm ve güvenlik duyuruları:** Deneyin sürümü 26.8.2 (5 Kasım 2026). 19 Kasım 2026'da duyurulan kritik CVE-2026-18963 (e-posta bağlantısı olmadan parola sıfırlama, CVSS 9.1) 26.7.2'de kapatılmıştı; 26.8.2 etkilenen aralıkta değil. Depoda toplam 84 yayımlanmış duyuru var. Sonuç: güvenlik yamaları için düzenli ve hızlı yükseltme süreci şarttır.

**Logto sonuçlarının sınırı:** Bulgular yalnız 1.47.0 sürümü, yerel kurulum, gizli (confidential) web istemcisi ve varsayılan ayarlar (yenileme rotasyonu testte ayrıca açıldı) içindir. Kullanılmış yenileme belirtecinin kabulü bir tolerans penceresinden kaynaklanabilir; pencere dışı davranış sınanmadı. TOTP tohumunun ve veritabanı rol parolalarının düz saklanması veritabanına erişen kişi için geçerlidir. Veritabanı kopunca kapanma tek kapsayıcılı kurulumda gözlendi. Bunlardan Logto'nun bütününün güvensiz olduğu sonucu çıkmaz. Kısa listeden çıkma nedeni: bizim gereksinimlerimiz için yeterli olumlu kanıt oluşmadı ve Keycloak daha güçlü aday.

<a id="kimlik-uretim-kullanimi"></a>
*Üretim kullanımı ve sürdürülebilirlik ([standart](../RESEARCH-AND-DECISION-STANDARD.md#uretim-kullanimi)). Erişim 15 Aralık 2026; aksi yazılmadıkça sayfa doğrudan okundu.*

| Kanıt | Ne gösteriyor | Sınıfı ve sınırı |
|---|---|---|
| **CERN** [kimlik belgeleri](https://auth.docs.cern.ch/), [26 geçişi](https://auth.docs.cern.ch/migrations/keycloak26), [HEPiX 2025](https://indico.cern.ch/event/1477299/contributions/6371232) | Kurum girişi Keycloak üzerinde; 20→24→26 yükseltmeleri; uygulamaları etkileyen değişiklikler listelenmiş; yapılandırma GitLab'da tutuluyor; geri dönüş yolu planlanmış | Kurumun kendi yayını. Ölçek (300 bin kullanıcı, 13 bin istemci) yalnız [Keycloak'ın vaka sayfasında](https://www.keycloak.org/case-studies). Geçiş sonrası sonuç yazısı okunmadı |
| **BRZ (Avusturya)** [vaka, Ağustos 2025](https://www.cncf.io/case-studies/brz-migrated-the-austrian-business-service-portal-with-2m-users-to-keycloak/) | Yaklaşık 2 milyon kullanıcı, 650 bin kuruluş, günde 50 bin giriş, 130'dan fazla servis; Kubernetes | CNCF'de yayımlanan vaka; sürüm, düğüm sayısı ve olay bilgisi yok |
| **Hitachi** [vaka, Nisan 2025](https://www.cncf.io/case-studies/hitachi-ltd) | Finansal API (FAPI) uyumu katkısı | Vaka; ölçek yok |
| Bağımsız inceleme: [CNCF TAG Security değerlendirmesi](https://github.com/cncf/toc/tree/main/projects/keycloak/security-assessment) | Ekim 2020, sürüm 10.0.2 | Eski sürüm; kod denetimi değil. Güncel bir bağımsız kod denetimi bulunamadı (OSTIF listesinde yok) |
| [Güvenlik politikası](https://github.com/keycloak/keycloak/security/policy) | Düzeltme yalnız güncel sürüme gelir; yanıt 7 iş günü; ödül programı yok; uzun destek için ticari Red Hat derlemesi | Resmî belge. **Sonuç: sürekli güncel kalmak zorundayız** |
| [Duyurular](https://github.com/keycloak/keycloak/security/advisories) | 84 yayımlanmış duyuru; Haziran–Kasım 2026'da 1 kritik ve çok sayıda yüksek | Doğrudan GitHub kaydı. Kritik açık yamadan üç ay sonra duyuruldu |
| [CNCF](https://www.cncf.io/projects/keycloak/) | Incubating (Nisan 2023); katkıcı sayısı yıllık %5, katkı veren kuruluş sayısı %19 azalmış | Bağımsız kuruluş; izlenecek sinyal |
| [Üretim belgesi](https://www.keycloak.org/server/configuration-production), [boyutlandırma](https://www.keycloak.org/high-availability/single-cluster/concepts-memory-and-cpu-sizing) | Üretimde iki veya daha çok örnek; örnek başına yaklaşık 1.250 MB bellek; saniyede 15 parola girişi için 1 işlemci; ayrı yönetim adresi ve HTTPS | Resmî belge. Sonraki ana sürüm (27) Mart 2027'de uyumsuz değişikliklerle planlanıyor |

Önceki turda adı geçen Cisco, Accenture ve Bosch, CNCF'nin ve projenin listelerinde kullanıcı olarak yazılıyor; kurumların kendi yayını bulunamadı, bu yüzden kanıt sayılmadı. Verizon Connect, Deriv ve Aircall için Keycloak kullanımı bulunamadı. Kurumsal referans eksikliği tek başına FAIL değildir.

Better Auth, Temmuz 2026'da Vercel tarafından satın alındı (önceki turun arama özeti, sayfa açılmadı); kısa liste kararını etkilemiyor.

## 7. Kararlar ve açık konular

- Gereksinimler, ortak işlem güvenliği politikası, rol modeli ve senaryolar: [ADR](../ARCHITECTURE-HYPOTHESES.md#kimlik-gereksinimleri).
- Kararlar (18 Aralık 2026): Keycloak D-041, süreç ayrımı D-042, iki yöntem ve kurtarma D-043, oturum, kilit, bot koruması ve pepper D-044, güvenlik kuralları D-045 ([kayıt](../DECISION-REGISTER.md#onaylı-kararlar)).
- Oturum ve iptal mimarisi: [ADR](../ARCHITECTURE-HYPOTHESES.md#oturum-ve-iptal).
- Açık kayıtlar: [T21 ve T23](../wiki/01_Project/Open_Questions.md#teknik-belirsizlikler).

## 8. Kaynak kaydı

Erişim: 13 Aralık 2026; doğrudan okuma (web-fetch). "Arama özeti" ile işaretlenenler, resmî sayfanın arama motorundaki özetidir; sayfa ayrıca açılmadı.

| Kaynak | Yayıncı, sürüm | Kanıt sınıfı | Sınırı |
|---|---|---|---|
| [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b/aal/): AAL, [doğrulayıcılar](https://pages.nist.gov/800-63-4/sp800-63b/authenticators/), [parolalar](https://pages.nist.gov/800-63-4/sp800-63b/passwords/), [olaylar ve kurtarma](https://pages.nist.gov/800-63-4/sp800-63b/events/), [oturum](https://pages.nist.gov/800-63-4/sp800-63b/session/), [eşitlenebilen doğrulayıcılar](https://pages.nist.gov/800-63-4/sp800-63b/syncable/) | NIST, Temmuz 2025 | Resmî standart | Doğrulayıcılar sayfası kısmi; 63A-4 ve 63C-4 okunmadı |
| OWASP Cheat Sheets: [Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), [Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [MFA](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html), [Forgot Password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html), [Transaction Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html), [Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) | OWASP, tarihsiz | Bağımsız rehber | İlk üçü kısmi |
| OWASP ASVS 5.0 [V6](https://github.com/OWASP/ASVS/blob/master/5.0/en/0x15-V6-Authentication.md), [V7](https://github.com/OWASP/ASVS/blob/master/5.0/en/0x16-V7-Session-Management.md), [V9](https://github.com/OWASP/ASVS/blob/master/5.0/en/0x18-V9-Self-contained-Tokens.md), [V10](https://github.com/OWASP/ASVS/blob/master/5.0/en/0x19-V10-OAuth-and-OIDC.md) | OWASP ASVS 5.0 | Resmî standart (topluluk) | — |
| [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html) | OpenID Foundation, errata 2023 | Resmî standart | §3 ve sonrası özet |
| [RFC 8176](https://www.rfc-editor.org/rfc/rfc8176), [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700), [RFC 9470](https://www.rfc-editor.org/rfc/rfc9470) | IETF | Resmî standart | RFC 9700'ün son bölümü okunmadı |
| Keycloak [26.8.2 yönetim belgesi](https://www.keycloak.org/docs/26.8.2/server_admin/) (15 Aralık 2026) | Keycloak | Resmî teknik belge | Sınanan sürümün belgesi. Olay günlüğü ve kaba kuvvet bölümleri açılmadı; davranış deneyle ve 26.8.2 kaynak koduyla doğrulandı |
| [OIDC Back-Channel Logout 1.0](https://openid.net/specs/openid-connect-backchannel-1_0.html), [RFC 7662](https://www.rfc-editor.org/rfc/rfc7662.html), [RFC 7009](https://www.rfc-editor.org/rfc/rfc7009.html), [RFC 10017 / BCP 212](https://datatracker.ietf.org/doc/draft-ietf-oauth-browser-based-apps/) (tarayıcı uygulamaları, Ağustos 2026) | OpenID Foundation, IETF | Resmî standart | RFC 10017'nin sonu okunmadı |
| [WebAuthn Level 3](https://www.w3.org/TR/webauthn-3/), [FIDO passkeys](https://fidoalliance.org/passkeys/) | W3C Recommendation, Ağustos 2026; FIDO | Resmî standart | Kurallar özetten; bölüm metni doğrulanmadı |
| [Microsoft claims validation](https://learn.microsoft.com/en-us/entra/identity-platform/claims-validation), [Google OIDC](https://developers.google.com/identity/openid-connect/openid-connect) | Microsoft, Google | Resmî teknik belge | — |
| [Google Ads çok taraflı onay](https://support.google.com/google-ads/answer/16891189?hl=en), [e-posta alan adı şartı](https://support.google.com/google-ads/answer/17423445?hl=en) | Google | Resmî teknik belge | Arama özeti |
| [Meta Security Center](https://www.facebook.com/business/help/216940652189296), [iş ortağı erişimi](https://www.facebook.com/business/help/1717412048538897), [Advanced Protection](https://www.meta.com/help/meta-account/1791497342067051/) | Meta | Resmî teknik belge | Arama özeti; sayfa sürümleri çelişkili |
| [Entra Conditional Access](https://learn.microsoft.com/en-us/entra/identity/conditional-access/overview), [PIM ayarları](https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-how-to-change-default-settings), [PIM planı](https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-deployment-plan), [PIM onayı](https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-approval-workflow) | Microsoft | Resmî teknik belge | PIM ve acil erişim kısmı arama özeti |
| [Stripe teams](https://docs.stripe.com/get-started/account/teams), [roles](https://docs.stripe.com/get-started/account/teams/roles) | Stripe | Resmî teknik belge | Sahiplik devri sayfası okunmadı |
| [Snowflake MFA](https://docs.snowflake.com/en/user-guide/security-mfa), [CREATE AUTHENTICATION POLICY](https://docs.snowflake.com/en/sql-reference/sql/create-authentication-policy), [Multi-party approval](https://docs.snowflake.com/en/user-guide/multi-party-approval), [Access control best practices](https://docs.snowflake.com/user-guide/security-access-control-considerations) | Snowflake | Resmî teknik belge | Arama özeti |
| [GitHub sudo mode](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/sudo-mode) | GitHub | Resmî teknik belge | Arama özeti |
| [Mandiant UNC5537](https://cloud.google.com/blog/topics/threat-intelligence/unc5537-snowflake-data-theft-extortion), [Cloudflare](https://blog.cloudflare.com/thanksgiving-2023-security-incident), [Retool](https://retool.com/blog/mfa-isnt-mfa), [Uber](https://www.uber.com/newsroom/security-update/), [CISA AA23-320A](https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-320a), [Descope nOAuth](https://www.descope.com/blog/post/noauth) | İlgili kurumlar, 2022–2025 | Resmî mühendislik yazısı / bağımsız inceleme / resmî kurum | CISA kısmi |
| Aday depoları ve siteleri: [Keycloak](https://github.com/keycloak/keycloak), [ZITADEL](https://github.com/zitadel/zitadel/blob/main/LICENSING.md), [Ory Kratos](https://github.com/ory/kratos), [Authentik](https://github.com/goauthentik/authentik), [SuperTokens](https://github.com/supertokens/supertokens-core), [Logto](https://github.com/logto-io/logto), [Casdoor](https://github.com/casdoor/casdoor), [Better Auth](https://github.com/better-auth/better-auth), [Auth.js](https://github.com/nextauthjs/next-auth), [Lucia](https://github.com/lucia-auth/lucia), [SimpleWebAuthn](https://github.com/MasterKale/SimpleWebAuthn) | Projeler, Aralık 2026 | Kaynak kod / resmî belge | Özellik ayrıntıları çoğunlukla okunmadı |
| Fiyat sayfaları: [Auth0](https://auth0.com/pricing), [Clerk](https://clerk.com/pricing), [WorkOS](https://workos.com/pricing), [Stytch](https://stytch.com/pricing), [Descope](https://www.descope.com/pricing), [Cognito](https://aws.amazon.com/cognito/pricing/), [FusionAuth](https://www.fusionauth.io/pricing), [Supabase](https://supabase.com/pricing), [Entra External ID](https://www.microsoft.com/en-us/security/pricing/microsoft-entra-external-id) | Üreticiler, Aralık 2026 | Üretici iddiası | Google Identity Platform okunamadı |

## Güncelleme geçmişi

| Tarih | Değişiklik |
|---|---|
| 14 Aralık 2026 | Deney öncesi düzeltme: K11 zorunlu; aday yeteneği ve bütünleşik sistem ayrı; K15 dörde ayrıldı; sonuçların seçime etkisi tablosu; yerel ve gerçek federasyon ayrımı (gerekçe: kullanıcı talimatı ve bağımsız inceleme) |
| 13 Aralık 2026 | Deney protokolü (§6) sabitlendi; aday sürüm, lisans ve boyutları kayıt defterinden doğrulandı. Not açıldı; bağımsız incelemenin bulguları ADR'ye işlendi (MFA tabanı, çift onay eşiğinin korunması, acil ve destek erişiminin sınırı, davet, SSO kapsamı, oturum ve OAuth temelleri, API anahtarı, ilk MFA kaydı yarışı; kaynağı arama özeti olan iddiaların etiketlenmesi) |
| 15 Aralık 2026 | Bağımsız incelemenin bulduğu 2 kritik, 6 önemli ve küçük açıklar; düzeltmeleri ve regresyon testleri. İkinci ve üçüncü tur sonuçları; güncel kabul matrisi; K15 ayrı Keycloak örneğiyle; üretim kullanımı tablosu doğrudan okunan sayfalarla yenilendi |
| 15 Aralık 2026 | İkinci bağımsız inceleme: 2 kritik, 5 önemli açık; üçüncü, dar inceleme: 1 kritik, 1 önemli açık; düzeltmeleri, regresyon testleri ve kalan sınırlar |
| 18 Aralık 2026 | Kimlik altyapısı ve giriş güvenliği kararları (D-041–D-045) bağlandı |
