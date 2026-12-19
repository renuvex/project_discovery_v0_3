# TOTP sırrını şifreleyen Keycloak eklentisi (K2 denemesi)

> Yerel ve sentetik deneme; ürün kodu değildir ve Keycloak seçimini kesinleştirmez. Deneme onayı: 18 Aralık 2026. Yol, canlıya çıkış şartlarıyla seçildi: [D-040](../../../../docs/DECISION-REGISTER.md#onaylı-kararlar). Aşağıdaki ölçütler koddan **önce** yazıldı ve sonuca göre değiştirilmez.

## Başarı ölçütleri

| # | Ölçüt |
|---|---|
| E1 | Veritabanında ve dışa aktarımda TOTP sırrı açık görünmez |
| E2 | Kayıt, giriş ve kullanılmış kodun reddi bugünkü gibi çalışır |
| E3 | Anahtar yoksa veya yanlışsa giriş reddedilir; sır açığa çıkmaz |
| E4 | Eski açık kayıtlar şifreliye taşınabilir; anahtar değiştirilebilir |
| E5 | İmza anahtarları veritabanında kalmaz |
| E6 | Mevcut kimlik testlerinde yeni bir hata çıkmaz |

## Tasarım

- Kendi algoritmamız yok: JDK'nın AES-256-GCM'i, kayıt başına rastgele 96 bit nonce. Anahtar, veritabanı dışındaki bir dosyadan okunur.
- Kayıt biçimi: `otpenc.v1.<anahtar adı>.<nonce>.<şifreli metin + etiket>` (base64url). Realm, kullanıcı kimliği ve kod ayarları (hane, süre, algoritma) ek doğrulanan veridir (AAD): şifreli kayıt başka kişiye kopyalanırsa veya ayarı değiştirilirse açılmaz.
- Şifreli kayıt ayrıca Keycloak'ın tanımadığı bir kodlama adı taşır (`otpenc:`). Eklenti yüklenmezse Keycloak'ın kendi sağlayıcısı kaydı kullanamaz, hata verir.
- Kod doğrulama mantığı yeniden yazılmadı. Eklenti, Keycloak'ın kendi `OTPCredentialProvider` sınıfına yalnız bellekte açılmış bir kopya verir.
- Açık kayıt kabul edilmez. Geçiş, Keycloak kapalıyken `OtpSecretTool` ile yapılır.
- [D-039](../../../../docs/DECISION-REGISTER.md#onaylı-kararlar) ile fark: denemede veri anahtarı doğrudan dosyadadır; üretimde bu dosya yönetilen anahtar servisinden sarılı gelmelidir.

## Sonuçlar (18 Aralık 2026, Keycloak 26.8.3, sentetik)

`test/otp-encryption.test.ts`: ayrı Keycloak kapsayıcısı ve ayrı, yeni veritabanı.

| # | Sonuç | Kanıt ve sınır |
|---|---|---|
| E1 | PASS | Yeni sır; veritabanı dökümünde, dışa aktarımda, yönetim API'sinde ve günlüklerde ham, base32, base64 ve hex biçimleriyle arandı, bulunmadı. Aynı arama eklentisiz kurulumda döküm ve dışa aktarımda sırları buldu |
| E2 | PASS | Tarayıcıda kayıt ve giriş; aynı kodun ikinci kullanımı ve yanlış kod reddedildi |
| E3 | PASS, koşullu | Yanlış anahtarla giriş hata verir, yanlış kod sayılmaz ve kayıt değişmez. Anahtar dosyası yoksa veya bozuksa Keycloak açılmaz. Koşul: eklenti sunucu görüntüsüne gömülmeli (bulgu 5) |
| E4 | PASS | Eski kayıtlar taşındı, kişiler aynı doğrulayıcıyla girdi; ikinci anahtara geçildi, ilk anahtar kaldırıldı |
| E5 | PASS, koşullu | `master` ve deneme realm'inde veritabanında anahtar kalmadı. Koşul: anahtar üreticileri kapalı olmalı (aşağıda) |
| E6 | PARTIAL | Eklentinin ilk sürümü, dokuz test dosyası değiştirilmeden ve dosyadaki imza anahtarlarıyla koşuldu (ortak `kc-lib.ts` yardımcısı anahtarları kuracak biçimde değişti; anahtar üreticileri açıktı): 98 testin 93'ü PASS, 4'ü FAIL, 1'i atlandı (Logto). Eklentisiz koşu 96 PASS, 1 FAIL, 1 atlandı idi. Yeni üç FAIL aşağıda; dördüncüsü önceden bilinen yaşam döngüsü hatası |

**E6'daki üç yeni FAIL**

- `store-and-lockout` K1: sırrın açık durduğunu kaydeden bulgu testi. E1 ile aynı anda geçemez. Test, eklentili kurulumda tersini bekleyecek biçimde tamamlandı; yeniden koşuda 8/8 PASS.
- `portability` (iki test): şifreli sır, anahtarı olmayan başka bir Keycloak'a taşınınca açılmaz. `decrypt-export` adımıyla aynı dosya geçti (4 PASS, 1 atlandı).

Düzeltilmiş son sürümle dokuz dosya yeniden koşuldu: 96 PASS, 1 FAIL (aynı bilinen yaşam döngüsü hatası), 1 atlandı. Bu koşuda iki uyarlama vardı: K1 testinin ters beklentisi ve taşımada `decrypt-export` adımı. Ölçüt "değiştirilmemiş testlerde yeni hata çıkmaz" olduğu için E6 PARTIAL kalır.

Sıra hakkında: ölçütler koddan önce yazıldı; deneme testi ise eklentinin ilk sürümünden sonra yazıldı.

**Bulgular**

1. **Keycloak, dosyada bulamadığı imza anahtarını sessizce üretip veritabanına açık yazar.** Üç durumda olur: dosya eksikse (3 anahtar ölçüldü), bütün dosyalar yerindeyken bir istemci dosyada olmayan bir algoritma isterse (`ES256` ile ölçüldü) ve realm adı değişirse (yalnız kod okuması; dosya yolu realm adını kullanır).
   - Çözüm, anahtar üreticilerini kapatmaktır: `rsa-generated`, `rsa-enc-generated`, `hmac-generated`, `aes-generated`, `ecdsa-generated`, `ecdh-generated`, `eddsa-generated`. O zaman giriş reddedilir ve veritabanına anahtar yazılmaz.
   - Dosya geri gelse de üretilmiş `fallback-*` anahtarları geçerli kalır; ayrıca silinmelidir.
   - Kurulum sırası: boş veritabanında ilk açılış üreticiler açıkken yapılır, anahtarlar dosyaya alınır, sonra üreticiler kapatılır (üreticiler kapalı ilk açılış kod okumasına göre başarısız olur; sınanmadı). Kapalıyken yeni realm yalnız dosya anahtarları istekte verilirse açılır (ölçüldü: düz istek 500, anahtarlı istek 201).
2. **Taşıma, eski açık kopyaları silmez.** Sır, taşımadan sonra tablo dosyasında ve PostgreSQL'in günlük dosyalarında (WAL) kaldı. `VACUUM FULL` tablo dosyasını temizledi; WAL ve eski yedekler ayrıca temizlenmeli. Gerçek kullanıcıyla başlamadan önce kurulursa bu sorun hiç oluşmaz.
3. **Başka kişiye ait şifreli kayıt açılmaz;** kopyalanan kayıtla giriş ve içe aktarma reddedildi.
4. **Başka ürüne taşıma ek bir adım ister:** dışa aktarım, anahtarla ve bilerek `decrypt-export` ile açılır.
5. **Eklenti dosyası yoksa Keycloak `start-dev` ile yine açılır.** İlk sürümde bu bir güvenlik açığıydı: Keycloak şifreli metni sır sanıyordu ve veritabanını okuyan biri ondan geçerli kod hesaplayabiliyordu. Bağımsız inceleme buldu, kodlama adıyla kapatıldı. Kalan sınır: dosya yokken yeni kayıtlar açık yazılır; `verify` bunu bulur. Önlemi, eklentinin gömüldüğü görüntüdür (`Dockerfile`, `server` hedefi): `start --optimized` dosya olmadan açılmaz (ölçüldü). Aynı görüntüde anahtar üreticileri kapalıdır; deneme kişileri bu görüntüyle giriş yaptı ve yeni kayıt açıldı.

**Çalıştırma**

```powershell
docker build --output identity/keycloak-otp-encryption/dist identity/keycloak-otp-encryption
cd identity; node --env-file=../.env --test --test-force-exit --test-concurrency=1 test/otp-encryption.test.ts
```

Mevcut testlerin eklentili kurulumu: `compose.yml` (ayrı veritabanı `keycloak_otp_e6`), `KC_FILE_KEYS` ve `OTP_DECRYPT_EXPORT`.

## Bağımsız inceleme (18 Aralık 2026)

Kodu yazmayan ayrı bir ajan yaptı: 1 yüksek, 5 orta, 6 düşük bulgu; kritik bulgu yok. Yüksek bulgu ve araçtaki hatalar önce testle gösterilerek veya teste eklenerek düzeltildi. Eski kodda yeni test kaldı, düzeltilmiş kodda geçti. Aynı ajan düzeltmeleri ikinci kez inceledi: yeni kritik, yüksek veya orta bulgu yok; altı düşük bulgu da giderildi (son küçük düzeltmeler ayrıca incelenmedi). Son durumda deneme testi 14/14 PASS. İncelemede açık kalmamış olması, açık bulunmasının imkânsız olduğu anlamına gelmez.

## Sınırlar

**Çözmedikleri:** çalışan Keycloak'ın belleğini veya anahtar dosyasını okuyan saldırgan; Keycloak yöneticisi; parola özetleri; veritabanındaki istemci sırrı (K4 bulgusu) ve kullanılırsa kimlik sağlayıcı, LDAP ve SMTP sırları. Veritabanına yazabilen biri, kişinin silinmiş eski kaydını yedekten geri koyabilir; bunu önlemek veritabanı dışında kayıt ister. Dış kullanıcı deposu (kullanıcıların Keycloak dışında tutulması) desteklenmez: kayıt reddedilir, ama realm içe aktarması bu kişilerin sırlarını açık yazar; içe aktarmadan sonra `verify` çalıştırılmalıdır. Keycloak'ın varsayılan olarak kapalı `stateless` özelliği açılırsa sır, kayıt sırasında veritabanına açık yazılır (yalnız kod okuması). Sayaç tabanlı kod (HOTP) desteklenmez, reddedilir. Taşıma ve anahtar değişimi Keycloak kapalıyken yapılır; araç açık Keycloak bağlantısı görürse durur. Bu bir yardımdır, kanıt değildir (bağlantısı o an kapalı bir Keycloak görülmez); her `migrate` sonrasında `verify` çalıştırılmalıdır. Anahtar kullanım sınırı (D-039) uygulanmadı. Gerçek anahtar servisi, birden çok Keycloak kopyası ve yük altında davranış sınanmadı.

**Bakım:** eklenti, Keycloak'ın önceden haber vermeden değişebilen iç arayüzüne bağlıdır. Her Keycloak güncellemesinde yeniden derlenip bu testlerle sınanmalıdır.
