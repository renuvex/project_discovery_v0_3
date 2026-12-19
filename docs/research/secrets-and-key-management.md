# Sır ve anahtar yönetimi

[Bilgi kütüphanesi](../INDEX.md#bilgi-kutuphanesi) · [Araştırma ve karar standardı](../RESEARCH-AND-DECISION-STANDARD.md) · [Sistem bileşenleri](../ARCHITECTURE-HYPOTHESES.md#sistem-bilesenleri)

> **Belge kartı** · Durum: araştırma notu ([sözlük](../INDEX.md#belge-durumu)); karar değildir · Son güncelleme: 13 Aralık 2026 · Araştırma derinliği: standart (yerel); sunucudaki yönetilen anahtar servisi D-023 ile sunucuya geçişte

## 1. Problem ve kullanım alanları

Problem: Uygulamanın kullandığı sırları ve işletmelere ait kimlik bilgilerini (ör. ikas istemci sırrı) koda, depoya, günlük kayıtlarına ve yetkisiz kişilere sızdırmadan saklamak, döndürmek ve iptal etmek.

Bileşen satırı: zarf şifreleme; yerelde yerel anahtar, sunucuda yönetilen anahtar servisi ([D-007](../DECISION-REGISTER.md)).

Kabul kriterleri: [Faz 1 kriter 2 ve 3](../PILOT-SLICE.md#faz-1-kabul) (sır hiçbir log, dosya, adres veya raporda görünmez).

**Sır envanteri:**

| Sınıf | Örnek | Saklama biçimi (öneri) |
|---|---|---|
| Altyapı sırları | Veritabanı rol parolaları (sahip, API, veri çekme, hesaplama ve her servis rolü ayrı); oturum ve çerez imza anahtarları; çıkma bağlantısı imza anahtarı | Yerelde depo dışı ortam dosyası; sunucuda yönetilen sır servisi |
| İşletmeye ait kimlik bilgileri | ikas istemci sırrı ve erişim belirteci; ileride diğer bağlantılar | Veritabanında zarf şifreli: işletme veya bağlantı başına veri anahtarı, onu şifreleyen ana anahtar veritabanı dışında |
| Kimlik sırları | Google ve Microsoft istemci sırları; SAML imza anahtarımız; TOTP tohumları | İstemci sırları altyapı sırrı gibi; TOTP tohumları zarf şifreli |
| Özetlenen değerler (sır değil, geri çevrilemez) | Kullanıcı parolası (Argon2id), kurtarma kodları, davet ve sıfırlama belirteçleri, oturum belirteci özeti | Veritabanında özet; parola için OWASP parametreleri |
| Dış hizmet kimlik bilgileri | E-posta sağlayıcısı (sunucuda kısa ömürlü rol tercih edilir), İYS API | Altyapı sırrı gibi |
| Personel alanı | Personel kimlik alanının anahtarları | Müşteri alanından ayrı ana anahtar |

## 2. Teorik ve standart temeli

- **NIST SP 800-57 Bölüm 1 Rev. 5:** anahtar türleri, her türün gerektirdiği koruma, kullanım süreleri, anahtar envanteri. Yalnız özet okundu; kullanım süresi tabloları okunmadı.
- **Zarf şifreleme:** Veri, veri anahtarıyla şifrelenir; veri anahtarı da ana anahtarla şifrelenip yanında saklanır. Ana anahtar döndürülünce yalnız veri anahtarları yeniden şifrelenir. AWS KMS belgesi, anahtarların sürümlü olduğunu ve yalnız etkin sürümün yeni veriyi koruduğunu yazıyor.
- **Parola saklama (OWASP):** Argon2id, m=19 MiB, t=2, p=1. Biber (pepper) kullanılırsa veritabanından ayrı saklanır. NIST, en az 32 bit tuz ve ayrı tutulan bir anahtarla özetlemeyi önerir.
- **Kimlik doğrulayıcı sırları:** TOTP tohumu şifreli saklanır; açığa çıkarsa yeniden kaydedilir (OWASP MFA). Keycloak bunu kendisi yapmaz; seçilen yol ve şartları: [D-040](../DECISION-REGISTER.md#onaylı-kararlar), [deneme notu](../../experiments/foundation-spikes/identity/keycloak-otp-encryption/README.md).

## 3. Endüstri deneyimi

- **Cloudflare, Kasım 2023:** Okta ihlalinden sonra bir belirteç ve üç servis hesabı döndürülmedi; saldırgan bunlarla içeri girdi. Ders: Bir tedarikçi veya kimlik sağlayıcı ihlalinde dokunabileceği bütün sırlar, kullanılmadığı sanılanlar dahil, döndürülür.
- **Snowflake 2024:** Yıllarca değiştirilmemiş parolalar kullanıldı. Ders: Döndürme ve iptal süreci baştan tasarlanır.

## 4. Başarısız veya sorunlu yöntemler

- **Sırrı SQL üzerinden şifrelemek** (`pgcrypto` ile anahtarı sorguya koymak): PostgreSQL belgesi, verinin ve parolaların istemciyle düz metin taşındığını yazıyor. Anahtarın deyim günlüklerine düşme riski bizim çıkarımımızdır. Şifreleme uygulamada yapılır.
- **Açık depoda şifreli dosya tutmak** (SOPS veya age ile): Mümkün, ama dosya adları, yapı ve değişiklik geçmişi açığa çıkar. Depo herkese açık olduğu için (T9) önerilmez.
- **Kullanılmayan sırları envanter dışında bırakmak:** Cloudflare olayı.

## 5. Adaylar ve karşılaştırma

| Seçenek | Lisans ve durum | Yerel kullanım | Değerlendirme |
|---|---|---|---|
| Depo dışı ortam dosyası + `.gitignore` (bugünkü) | — | Var | Altyapı sırları için yerelde yeterli; işletmeye ait kimlik bilgisi için yetersiz |
| Uygulamada zarf şifreleme: Node `crypto` AES-256-GCM, ana anahtar depo dışında dosyada veya işletim sisteminin korumalı deposunda | Node yerleşik | Var | **Önerilen** işletme kimlik bilgisi yolu; Python tarafı aynı biçimi okur (sözleşmeyle) |
| Windows DPAPI | Microsoft yerleşik | Yalnız Windows, kullanıcı ve makine bağlamı | Yerelde ana anahtarı korumak için seçenek; okunan sayfa DPAPI-NG'yi anlatıyordu, temel sınırlar doğrulanmadı |
| SOPS + age | MPL-2.0, BSD-3 | Var | Şifreli yapılandırma dosyası; açık depo nedeniyle şimdilik gerekmez |
| OpenBao (Vault çatalı, Linux Vakfı) / HashiCorp Vault (2023'ten beri BSL) | OpenBao lisansı doğrulanmadı / BSL | Geliştirme kipi var ("üretimde asla" uyarısı) | Ek servis; yerel pilotta gereksiz karmaşıklık. Sunucuda yönetilen servis alternatifi olarak değerlendirilir |
| Infisical (MIT, kurumsal kısım ayrı), Doppler, 1Password CLI | Karışık | CLI ile yerel enjeksiyon | Ekip büyüyünce sır dağıtımı için; şimdi gerekmez |
| Yönetilen anahtar servisi (AWS KMS vb.) | Ücretli | Yerelde yok | Sunucuya geçişte (D-023) |
| Sır tarama: GitHub kullanıcı düzeyi gönderim koruması (açık depolarda varsayılan açık); gitleaks (MIT, "özellikleri tamam", yalnız güvenlik yaması); trufflehog (AGPL-3.0, sırrı doğrulayabiliyor) | — | Ön-commit kancası | **Önerilen:** kullanıcı düzeyi korumanın açık olduğunu doğrulamak + ön-commit tarayıcı. Depo düzeyi koruma GitHub Secret Protection gerektiriyor |

## 6. Kendi deneylerimiz

<a id="sir-deney-sonuclari"></a>
**Sonuçlar (14 Aralık 2026; yerel deney, sentetik sırlar; kod: [foundation-spikes/crypto](../../experiments/foundation-spikes/README.md)).** TypeScript'te 13, Python'da 12 test; hepsi PASS. Bağımsız inceleme bir kritik hata buldu: Aynı şifreleyicide eşzamanlı çağrılar kullanım sınırını aşabiliyordu (sınır 10 iken 53 şifreleme). Hata düzeltildi; onu yakalayan test eklendi ve mutasyonla sınandı.

| Davranış | Sonuç |
|---|---|
| TypeScript şifreler, Python çözer; tersi | PASS (20 + 20 değer) |
| Yanlış işletme, bağlantı (boş dahil), kayıt, amaç veya veri türüyle çözme | PASS (reddedildi; iki dilde) |
| Değiştirilmiş IV, şifreli metin, etiket; kısaltılmış IV veya etiket | PASS (reddedildi; iki dilde) |
| Planlı KEK rotasyonu (eşzamanlı okuma ve yazma altında) | PASS |
| Planlı DEK rotasyonu (eski sürüm yalnız okunur, sonra iptal) | PASS |
| Kullanım sınırı: 3 TypeScript + 2 Python süreci aynı anda blok ayırıyor | PASS (her süreç, Python dahil, bloklarını aldı; bloklar çakışmadı) |
| Kullanım sınırı dolunca | PASS (şifreleme durdu; kullanılmayan kalan iade edilmedi) |
| Tek nesnede 50 eşzamanlı şifreleme | PASS (düzeltmeden sonra; tam 8 kullanım ayrıldı, tam 8 şifreleme yapıldı) |
| 1'den küçük blok boyutu | PASS (reddedildi; ikinci incelemenin bulgusu düzeltildi) |
| Anahtarın işletmeye bağlı olması | PASS (başka işletmenin verisi için kullanım reddedildi; iki dilde) |
| Anahtar kaybı | PASS (anahtar yoksa güvenli tarafta duruyor; yedekle kurtarılıyor; yedek de yoksa kurtarılamıyor; belgelenmiş sınır) |
| KEK ihlali: yeni KEK, yeni DEK, yeniden şifreleme, iptal | PASS (eski DEK'e bağlı veri kalmadı) |
| Sırların günlük kayıtlarına, hata mesajlarına ve depoya girmemesi | PASS (yakalanan çıktı ve deney klasörü tarandı) |

Mutasyon denemeleri: AAD'den amaç alanı iki dilde birden çıkarılınca AAD bağlama testi kaldı. Kullanım hakkı alma işlemi bir beklemeden sonraya taşınınca (eski hata) eşzamanlılık testi kaldı.

Deneyde çıkan işletim kuralı: Planlı DEK rotasyonunda eski sürüm yalnız okunur yapıldıktan sonra, sürmekte olan yazmaların bitmesi için bir bekleme süresi tanınır. Yeniden şifreleme taraması ve iptal ondan sonra yapılır; yoksa son anda eski sürümle yazılan bir kayıt iptalle okunamaz hale gelebilir (ikinci incelemenin bulgusu; yalnız kod okuması, test edilmedi).

Sınananlar dışında kalanlar:
- Yönetilen anahtar servisine geçiş.
- Yedekten geri yüklemenin sayacı geri alması.
- Gerçek ikas kimlik bilgisiyle çalışma.

<a id="sir-deney-sonuclari-2"></a>
**İkinci tur (15 Aralık 2026; yerel deney, sentetik sırlar).** Kullanıcı kararı: Node `crypto` ve Python `cryptography` ile standart zarf şifreleme yaklaşımı kabul edilebilir; kalan sınırlar tamamlanır. Algoritma tasarlanmadı.

Testler: TypeScript'te 20, Python'da 13; hepsi PASS. İlk turun 25 testi ve mutasyon sonuçları korundu.

*Kullanım politikası (KEK ve DEK ayrı):*

| Anahtar | Ne yapar | Kullanım sınırı | Yaşam döngüsü |
|---|---|---|---|
| DEK (işletme ve veri türü başına) | Veriyi AES-256-GCM ile şifreler | 2^28 şifreleme (NIST SP 800-38D §8.3'teki 2^32 sınırının altında, 16 kat pay) | Eşiğe yaklaşınca veya zaman eşiğinde yeni sürüm. Eski sürüm yalnız okunur. Taramadan sonra iptal |
| KEK | Yalnız DEK sarar (AES-256-GCM) | Her sarma bir kullanım sayılır; sınır KEK kaydında tutulur. Sarma sayısı DEK sürümü sayısı kadardır, yani sınırın çok altındadır | Planlı döndürmede eski KEK'le sarılı DEK'ler yeniden sarılır. Kriptodönem (cryptoperiod) üst sınırı ürün kararıdır; NIST SP 800-57 değerleriyle doğrulanacak (bu turda doğrulanmadı) |

*Kapatılan açıklar:*

| Açık | Çözüm | Test |
|---|---|---|
| KEK kullanımları sınıra bağlı değildi | Her sarma, KEK kullanılmadan önce ayrı ve kalıcı bir rezervasyonla sayılıyor. Kayıtsız veya dolmuş KEK sarma yapamıyor | PASS. Mutasyonla sınandı: rezervasyon kaldırılınca test kaldı |
| Rezervasyon çağıranın işlemiyle geri alınabiliyordu | Rezervasyon yalnız bağlantı havuzu üzerinden, otomatik onaylı (autocommit) ayrı sorguyla yapılıyor; çağıranın istemcisi kabul edilmiyor. Python'da açık işlem içindeki bağlantı reddediliyor | PASS: Çağıranın geri alması rezervasyonu silmedi |
| Eski yedekten geri yüklemede sayaç geriye gidebiliyordu | Sayaç için veritabanı dışında, anahtar deposunun yanında bir üst sınır işareti tutuluyor. Rezervasyonun başlangıcı işaretin altındaysa sayaç geri gitmiştir: o DEK sürümü yeni şifrelemeye kapatılıyor (`DEK_USAGE_UNTRUSTED`), döndürme yeni sürüm açıyor. İşaret, güncellemeden önce okunuyor; böylece eşzamanlı kullanım yanlış alarm üretmiyor. İşaret DEK ile birlikte oluşturuluyor; kaybolmuş, boş veya bozuk işaret de o sürümü yeni şifrelemeye kapatıyor | PASS: iki dilde, çapraz yönde. Mutasyonla sınandı |
| Döndürme sırasında yazması süren veri okunamaz hale gelebiliyordu | Yazma, zarfı DEK satırını paylaşımlı kilitle okuyan işlemde saklıyor. İptal satırı kilitliyor ve o sürümü kullanan kayıt varsa iptali reddediyor (`DEK_IN_USE`). İptalden sonra gelen yazma reddediliyor ve yeni sürümle yeniden şifreleniyor | PASS: Yazma sürerken başlayan iptal bekledi ve reddedildi; tarama sonrasında iptal geçti. Mutasyonla sınandı |
| Anahtar dosyasının üzerine yazılabilirdi | Tekil oluşturma (`wx`). Altı eşzamanlı süreçten tam biri kazandı | PASS |
| Windows dosya izinleri | **Bulgu:** Windows'ta dosya kipi (`0o600`) etkisiz; dosya klasörün izinlerini devralıyor. Geçici klasörde başka bir yazılımın grubu ve birkaç uygulama kimliği dahil 8 erişim kaydı vardı. Anahtar klasöründe miras kaldırılıp yalnız mevcut kullanıcıya izin veriliyor | PASS: Kısıtlamadan sonra tek kayıt (mevcut kullanıcı) |

*Sınırlar:*
- **Yerel ve üretim aynı değildir:** Yerel anahtar dosyaları ve üst sınır işareti, üretimdeki yönetilen sır sağlayıcısının güvencelerine (donanım koruması, erişim politikası, denetim kaydı, bağımsız yedek) eşit değildir. Üretimde işaret, veritabanı yedeğinden bağımsız yedeklenen bir depoda tutulmalıdır.
- **Eşzamanlı işaret yazımı:** İşaret en fazla "uçuşta olan blok" kadar geride kalabilir; tespit gücü bu kadar zayıflar. 2^28 ile 2^32 arasındaki pay bu sapmayı karşılar.
- **Sınanmayanlar:** yönetilen anahtar servisine geçiş; NIST SP 800-57 kriptodönem değerlerinin doğrulanması; gerçek bir yedekten geri yükleme (bu turda sayaç elle geri alınarak benzetildi; [üçüncü turda](#sir-deney-sonuclari-3) gerçek yedekle sınandı).


<a id="sir-deney-sonuclari-3"></a>
**Üçüncü ve sonuçlandırıcı tur (15 Aralık 2026; yerel deney, sentetik sırlar).** Kullanıcı kararı: standart zarf şifreleme mimarisi kabul edildi ([D-039](../DECISION-REGISTER.md#onaylı-kararlar)); yerel sağlayıcı üretimdeki anahtar servisine eşdeğer sayılmaz. Testler: TypeScript 20 + 18, Python 13; hepsi PASS.

*Gerçek yedekle geri yükleme* ([test](../../experiments/foundation-spikes/crypto/test/restore.test.ts)); önceki turdaki elle geri alma benzetiminin yerini alır:

| Durum | Davranış | Sonuç |
|---|---|---|
| Veritabanı eski yedekten (`pg_dump`/`pg_restore`), anahtar klasörü güncel | Yeni şifreleme ve sarma iki dilde de durur (`DATABASE_NOT_CONFIRMED`); eski veri okunur; kaynak veritabanı etkilenmez | PASS |
| Operatör geri yüklemeyi onaylar | Geri yüklenen veritabanındaki bütün etkin DEK sürümleri yalnız okunur olur, bütün KEK sürümleri sarmayı bırakır. Yeni KEK ve DEK sürümüyle devam edilir | PASS |
| Veritabanı **ve** anahtar klasörü aynı eski yedekten | Sayaç ile üst sınır işareti birbirini tutar, yani işaret tek başına bunu göremez. Örnek denetimi yine durdurur | PASS |
| Yalnız anahtar klasörü eski | Veritabanı sayacı ileridedir; hak iki kez kullanılmaz, işaret kendini düzeltir | PASS |
| Geri yüklenen veritabanının bilmediği DEK sürümü | Sürüm numarası yeniden verilmez | PASS |
| Fiziksel yedek (`pg_basebackup`), kurtarma kipiyle | Yeni zaman çizgisi (timeline) açılır, örnek denetimi durdurur | PASS (kimlik ölçüldü) |
| Onaylanmış bir kurtarmadan sonra aynı yedekten ikinci kurtarma | Zaman çizgisi numarası aynı olur, ama onayda yenilenen rastgele işaret eskidir; durdurur | PASS (ikinci kurtarma benzetildi: eski işaret elle geri yazıldı) |
| Yalnız anahtar tabloları eski haline getirilirse (veritabanı aynı) | DEK ve KEK kullanım işaretleri ikisini de görür | PASS |
| KEK sarma sayacı geri alınır, işareti kaybolur veya aynı sürüm yeniden kaydedilmek istenir | Yeni hak verilmez | PASS |
| Geri yüklemeden önce ayrılmış, kullanılmamış haklar | İki dilde de geçersiz | PASS |
| Veritabanı **ve** anahtar klasörü aynı disk görüntüsünden, kurtarma kipi olmadan açılırsa | Her şey asıl örnekle aynı görünür; **anlaşılamaz** | **Bilinen sınır** |
| Eski döküm **aynı veritabanının üzerine** (`pg_restore --clean`) ve anahtar klasörü de aynı andan geri yüklenirse | Veritabanı kimliği değişmediği için **anlaşılamaz**; aynı haklar ikinci kez verilir. İşletim kuralı uygulanınca durur | **Bilinen sınır** (sınandı ve belgelendi; ikinci incelemenin bulgusu) |
| Anahtarları olan bir veritabanı, yeniymiş gibi boş bir anahtar klasörüne bağlanmak istenir | Reddedilir (`DATABASE_HAS_KEYS`); geri yükleme onayı gerekir | PASS |

**Nasıl çalışıyor:** Anahtar klasörü, sayaçların hangi veritabanı örneğine ait olduğunu da tutar: küme kimliği, WAL zaman çizgisi, veritabanı kimliği ve her onaylanan geri yüklemede yenilenen rastgele işaret. Her kullanım hakkı ayırma ve her şifreleme bunu sunucudan alıp karşılaştırır. Yedek sunucuya geçiş de yeni zaman çizgisi açar ve onay ister; eşzamansız yedekte bu gereklidir, çünkü son sayaç artışları kaybolmuş olabilir.

**Kalan risk ve kapısı:** Disk görüntüsüyle veya aynı veritabanının üzerine yapılan, anahtar klasörünü de kapsayan geri dönüşte kullanım geçmişi bilinemez. İşletim kuralı: her geri yüklemeden sonra, nasıl yapıldığına bakılmadan, geri yükleme onayı adımı çalıştırılır. Gerçek kurtarma tatbikatı [T7](../wiki/01_Project/Open_Questions.md#teknik-belirsizlikler) kapsamında, gerçek veri sunucuya girmeden önce zorunludur.

*Yaşam döngüsü:*
- **Çökme:** Süreç 100'lük ayırmanın 3'ünü kullanıp öldürüldü; kalan 97 hak bir daha verilmedi.
- **Yarıda kesilen yeniden şifreleme:** Ortasında öldürüldü; veriler arada okunabildi, eski sürüm iptal edilemedi, yeniden başlatınca kaldığı yerden bitti.
- **Bozuk kayıt ötekileri durdurmuyor:** Çözülemeyen kayıt olduğu gibi bırakılır; iş sonunda kimliğiyle raporlanır ve eski anahtar iptal edilemez.
- **Uygulamanın yazdığı yeni değer ezilmiyor** (ara konulan yazmayla sınandı; mutasyonla doğrulandı).
- **Yeniden şifreleme sürerken anahtar yeniden döndürülürse** (inceleme bulgusu): yazma, anahtar satırı kilitliyken yapılır; iptal edilmiş sürümle hiçbir kayıt yazılmaz, iş yeni sürümle sürüp biter. İlerleme olmazsa sonsuza kadar dönmez, hata verir.
- **Anahtar kimlikleri dosya adına dönüşür** (inceleme bulgusu): yalnız küçük harf, rakam, nokta, tire, alt çizgi. Büyük/küçük harf ayrımı ve `:` Windows dosya sisteminde iki kimliği tek dosyaya düşürebilirdi.
- **Planlı döndürme ve ihlal ayrıdır:** Planlı KEK döndürmede yalnız DEK'ler yeniden sarılır. İhlalde veri yeni DEK'lerle yeniden şifrelenir, eski anahtarlar iptal edilir, dış kimlik bilgileri sağlayıcıda döndürülür (§7, satır 8–10).

*Yerel dosyaların sınırları:*
- Anahtar klasörü yalnız mevcut Windows kullanıcısına açıktır. **Aynı kullanıcıyla çalışan her program anahtarları okuyabilir;** dosya izni bunu engellemez. Yerel pilotta kabul edilen risktir; üretim anahtarı bu makinede bulunmaz.
- Anahtar klasörü kaybolursa şifreli sırlar kurtarılamaz; bağlantılar yeniden kurulur. Klasörün yedeği veritabanı yedeğinden ayrı yerde tutulur.
- Üretimde yönetilen anahtar servisi kullanılır (NOT TESTED; sunucuya geçişte).

**Hâlâ NOT TESTED:** yönetilen anahtar servisine geçiş; NIST SP 800-57 kriptodönem değerleri; disk görüntüsüyle geri dönüşün otomatik tespiti (yapılamıyor).

## 7. Öneri ve açık konular

**İlke:** Kriptografik algoritma veya ilkel bileşen tasarlamayız. Standart algoritmaları (AES-256-GCM, Argon2id, HKDF, HMAC-SHA-256) güvenilir kütüphanelerle kullanırız: Node yerleşik `crypto`, Python `cryptography` paketi (henüz kurulmadı; kurulum onay ister). Kanıt düzeyi: aşağıdakiler *mimari çıkarım ve resmî belge*; *test edilmedi*.

| # | Konu | Tasarım (öneri) | Durum |
|---|---|---|---|
| 1 | Anahtar ve sır envanteri | §1 tablosu. Her kayıt: sahip modül, kapsam (platform, işletme, personel), saklama yeri, döndürme süresi, iptal yolu. Kullanılmadığı sanılanlar dahil (Cloudflare dersi) | Taslak |
| 2 | Ana anahtar ve veri anahtarı | Ana anahtar yalnız veri anahtarlarını şifreler, veriyi asla. Veri anahtarı işletme ve veri türü başına; şifreli halde verinin yanında, anahtar kimliğiyle saklanır | Tasarım |
| 3 | Müşteri ve personel anahtarlarının ayrılması | Ayrı ana anahtarlar; personel alanının anahtarı müşteri verisini çözemez | Tasarım |
| 4 | AES-GCM nonce ve anahtar başına kullanım sınırı | **Doğrulandı (resmî standart, NIST SP 800-38D, Kasım 2007, yürürlükte; 2024'teki revizyon notu bir plan, yürürlükteki değişiklik değil):** IV 96 bit önerilir (§5.2.1.1). Rastgele (RBG tabanlı) IV kullanıldığında bir anahtarla yapılan toplam şifreleme sayısı, bütün süreçler dahil **2^32'yi aşamaz** (§8.3); bu küresel şart yerel sınırlarla sağlanır. **Tasarım:** Her şifrelemede 96 bit rastgele IV. Veri anahtarı başına kullanım sayacı veritabanında tutulur; her süreç blok halinde (ör. 2^16) kullanım hakkı ayırır. Yeniden başlatmada veya hatada kullanılmamış hak geri alınmaz, harcanmış sayılır (ihtiyatlı). Anahtar 2^28'e ulaşmadan yenilenir. Ayırma, şifrelemeden önce ayrı bir işlemde kesinleşir; sayaç deposuna ulaşılamazsa şifreleme durur (güvenli tarafta). Yedekten geri yükleme sayacı geri alabilir; 2^28 ile 2^32 arasındaki 16 katlık pay bunu karşılar. Pratikte işletme ve veri türü başına anahtarla bu sınıra yaklaşılmaz | Tasarım; sayaç deneyde *sınanmadı* |
| 5 | AAD ile bağlama | AAD sabit sırayla şunları içerir: biçim sürümü, işletme kimliği, bağlantı kimliği (varsa), **değişmez kayıt kimliği**, **alanın amacı** (ör. `ikas.client_secret`), veri türü. Böylece şifreli değer başka satıra, başka alana, başka işletmeye veya başka amaca kopyalanınca çözülmez. Kodlama kanoniktir: sabit sıralı JSON dizisi, boş bağlantı için açık `null`, kimlikler sınırlı karakter kümesiyle denetlenir (JSON tırnaklaması alan sınırlarını belirsiz bırakmaz). Kayıt kimliği hiç değişmeyen birincil anahtardır ve şifrelemeden önce var olmalıdır | Deneyde sınanır |
| 6 | Biçim sürümlemesi | Zarf: biçim sürümü, algoritma, anahtar kimliği ve sürümü, nonce, şifreli metin, etiket. Eski sürümler okunabilir kalır, yazma yalnız güncel sürümle yapılır | Tasarım |
| 7 | TypeScript ve Python birlikte çalışması | Zarf biçimi `contracts/` altında JSON şeması olarak tanımlanır. İki dilde aynı test vektörleri (İP-1 kalıbı) | Açık (deney) |
| 8 | Planlı KEK (ana anahtar) rotasyonu | Yeni KEK sürümü oluşturulur; DEK'ler yeni KEK ile yeniden sarılır, veri yeniden şifrelenmez. İş kuyrukta, satır başına, tekrar zararsız. Rotasyon sırasında eski ve yeni KEK ile sarılmış DEK'ler birlikte **okunabilir**; yeni sarmalar yalnız yeni KEK ile yapılır. Eski KEK, ona bağlı DEK kalmayınca emekliye ayrılır | Deneyde sınanır |
| 8b | Planlı DEK rotasyonu | Kullanım sınırına (2^28) yaklaşınca veya süre dolunca yeni DEK sürümü "etkin" olur; eski sürüm **yalnız okunur** (yeni yazma yok, satır 6). Veri, iş kuyruğunda yeni DEK ile yeniden şifrelenir; eski sürüm ona bağlı veri kalmayınca kaldırılır | Deneyde sınanır |
| 9 | Anahtar kaybı ve felaket kurtarma | Ana anahtarın en az iki ayrı yerde yedeği; yedekten geri yükleme düzenli denenir (T7). Ana anahtar kaybı, işletme kimlik bilgilerinin kaybıdır; işletmeler yeniden bağlanır (veri kaybolmaz, yalnız sırlar). Sunucuda yönetilen servisin silme koruması | Açık |
| 10 | DEK ihlali ve KEK ihlali (planlı rotasyondan ayrı) | **DEK ihlali:** O DEK ile şifrelenmiş veri yeni bir DEK ile **yeniden şifrelenir**; eski DEK iptal edilir; o veride saklanan dış kimlik bilgileri (ör. ikas sırrı) sağlayıcıda döndürülür. Eski şifreli kopyalar ve yedekler açığa çıkmış sayılır. Etki o DEK'in işletmesi ve veri türüyle sınırlıdır. **KEK ihlali:** O KEK'in sardığı bütün DEK'lerin de açığa çıkmış olabileceği varsayılır; etki **o KEK'in sardığı bütün işletmelerdir**. Yalnız yeniden sarmak **yetmez**: yeni KEK oluşturulur, etkilenen her veri yeni DEK'lerle yeniden şifrelenir, eski DEK'ler ve KEK iptal edilir, bütün dış kimlik bilgileri döndürülür; yedeklerdeki eski şifreli kopyalar açığa çıkmış sayılır | Tasarım; ihlal akışı deneyde kısmen sınanır |
| 11 | Yedek, kayıt ve kuyruktaki sırlar | Kuyruk yükünde, günlük ve hata kayıtlarında, iz verisinde düz sır yok (D-035 netleştirmesi); yalnız kimlik veya şifreli değer. Yedekler şifreli değerleri içerir; ana anahtar yedekle aynı yerde tutulmaz. Kayıt filtresi bilinen sır biçimlerini maskeler | Tasarım |
| 12 | Yerelden yönetilen servise geçiş | Uygulama "ana anahtar sağlayıcısı" arayüzünü kullanır (yerel dosya veya yönetilen servis). Geçişte yalnız veri anahtarları yeni ana anahtarla yeniden şifrelenir; veri yeniden şifrelenmez | Tasarım |
| 13 | Anahtar silerek veri silmenin sınırları | İşletme anahtarını silmek o işletmenin şifreli alanlarını okunamaz yapar. Ama şifrelenmemiş kopyaları (analitik, önbellek, dışa aktarılmış dosya, sağlayıcıdaki kayıt, yedeğin anahtarlı eski hali) silmez. Bu yüzden T18 silme akışının yerine geçmez, tamamlayıcıdır | Açık (T18) |
| 14 | Ön-commit ve CI sır taraması | GitHub kullanıcı düzeyi gönderim korumasının açık olduğu doğrulanır. Ön-commit ve CI'da tarayıcı (gitleaks bakım kipinde, trufflehog AGPL; seçim kurulum onayıyla). Bulgu varsa commit ve CI durur | Açık (kurulum onayı) |

**Sunucuya geçiş:** Ana anahtar yönetilen anahtar servisine taşınır; uygulama arayüzü değişmez. İşletme başına anahtar, anahtar silerek veri silmenin (T18) temelidir.

## 8. Kaynak kaydı

Erişim: 13 Aralık 2026, doğrudan okuma.

| Kaynak | Kanıt sınıfı | Sınırı |
|---|---|---|
| [NIST SP 800-38D](https://csrc.nist.gov/pubs/sp/800/38/d/final) (Kasım 2007; PDF metni okundu: §5.2.1.1, §8.2, §8.3) | Resmî standart | 2024 revizyon notu bir plan, yürürlükteki metin değil |
| [NIST SP 800-57 Pt 1 Rev 5](https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final) | Resmî standart | Yalnız özet |
| [AWS KMS concepts](https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html) | Resmî teknik belge | "Zarf şifreleme" adı sayfada geçmiyor |
| [Windows DPAPI-NG](https://learn.microsoft.com/en-us/windows/win32/seccng/cng-dpapi) | Resmî teknik belge | Temel DPAPI sınırları okunmadı |
| [SOPS](https://github.com/getsops/sops), [age](https://github.com/FiloSottile/age), [OpenBao](https://openbao.org/), [Vault BSL duyurusu](https://www.hashicorp.com/en/blog/hashicorp-adopts-business-source-license), [Vault dev server](https://developer.hashicorp.com/vault/docs/concepts/dev-server), [Infisical](https://github.com/Infisical/infisical), [Doppler pricing](https://www.doppler.com/pricing), [1Password CLI](https://www.1password.dev/cli/) | Resmî teknik belge / üretici | Sürüm bilgileri eksik |
| [Node.js crypto](https://nodejs.org/api/crypto.html) | Resmî teknik belge | `createCipheriv` bölümü tam okunmadı |
| [PostgreSQL pgcrypto](https://www.postgresql.org/docs/18/pgcrypto.html) | Resmî teknik belge | — |
| [GitHub push protection](https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection), [gitleaks](https://github.com/gitleaks/gitleaks), [trufflehog](https://github.com/trufflesecurity/trufflehog) | Resmî teknik belge | Fiyat sayfası okunmadı |
| [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) | Bağımsız rehber | — |
| [Cloudflare Thanksgiving 2023](https://blog.cloudflare.com/thanksgiving-2023-security-incident) | Resmî mühendislik yazısı | — |

## Güncelleme geçmişi

| Tarih | Değişiklik |
|---|---|
| 14 Aralık 2026 | Deney öncesi düzeltme: AAD'ye kayıt kimliği ve alan amacı; planlı KEK rotasyonu, DEK ihlali ve KEK ihlali ayrı; NIST SP 800-38D'den doğrulanmış nonce ve kullanım sınırı |
| 13 Aralık 2026 | Not açıldı; 14 maddelik tasarım ve açık konular tablosu eklendi |
| 15 Aralık 2026 | İkinci tur düzeltmeleri; üçüncü turda gerçek yedekle geri yükleme, veritabanı örneği denetimi, yarıda kesilen döndürme; D-039 |
| 15 Aralık 2026 | İkinci bağımsız inceleme: aynı veritabanının üzerine geri yükleme sınırı belgelendi; bağlama denetimi ve bozuk kayıt davranışı düzeltildi |
| 18 Aralık 2026 | TOTP sırrını şifreleyen Keycloak eklentisi denemesi; D-040 |
