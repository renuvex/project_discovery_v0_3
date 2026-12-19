# Faz 0 deneyleri: sır yönetimi, veritabanı araçları, kimlik altyapısı

**Ürün kodu değildir.** Deneyler [D-037](../../docs/DECISION-REGISTER.md#onaylı-kararlar) ile onaylandı. Onay teknoloji seçimi değildir. Protokoller ve kabul kriterleri deneyden önce sabitlendi:
- [kimlik](../../docs/research/identity-session-and-access.md#kimlik-deney-protokolu);
- [veritabanı](../../docs/research/database-access-and-migrations.md#veritabani-deney-protokolu);
- [sır](../../docs/research/secrets-and-key-management.md).

**Ortam:**
- Mevcut `arch-spike` kapsayıcı ve veritabanlarından ayrı bir Docker Compose projesi (`foundation-spikes`).
- Ayrı bir PostgreSQL 18 (127.0.0.1:5434).
- Yalnız sentetik veri.
- Rastgele yerel kimlik bilgileri `.env` içinde (`node init-env.mjs`; git'e girmez, değerler yazdırılmaz).

```
node init-env.mjs                                   # bir kez
docker compose --env-file .env up -d --wait         # spike-pg
docker compose --env-file .env --profile identity up -d keycloak logto
node --env-file=.env identity/setup-db.mjs
node --env-file=.env identity/logto-setup.mjs        # bir kez: Logto konsol yöneticisi + M2M uygulaması (yerel)
cd crypto   && node --env-file=../.env --test test/envelope.test.ts            # 20 test
cd crypto   && node --env-file=../.env --test --test-concurrency=1 test/restore.test.ts   # 18 test (gerçek yedekle geri yükleme)
cd crypto/py && uv run pytest -q                                              # 13 test
cd db-tools && node --env-file=../.env --test --test-force-exit --test-concurrency=1 test/*.test.ts   # 72 test
cd identity && node --env-file=../.env --test test/keycloak.test.ts           # 7 test (1. tur)
cd identity && node --env-file=../.env --test --test-force-exit --test-concurrency=1 test/<dosya>
#   keycloak-browser 15 · integrated 8 · recovery 10 · lifecycle 34 (Keycloak 26.8.3'te 1 FAIL: Keycloak kişi değişimini artık kendisi reddettiği için eski test kendi denetimlerine ulaşamıyor; dört yeni test bunları ayrıca ölçer) · linking 6 · revocation 5 · portability 5 (ikinci bir geçici Keycloak açar ve siler) · store-and-lockout 8 (5'i bulgu kaydıdır, kabul ölçütü değildir; Keycloak başka bir veritabanındaysa adı KEYCLOAK_DB_NAME ile verilir)
#   logto 5 ve better-auth 8 (1 FAIL, bilinçli): kısa listeden çıktılar; sonuçları tarihsel kanıttır
```

Kimlik takımları ve `db-tools` takımı aynı veritabanı rollerini kurar; aynı anda çalıştırılmaz (denendi: iki takım birbirinin rollerini siler).

## Sabitlenmiş sürümler ve bütünlük

| Bileşen | Sürüm | Bütünlük |
|---|---|---|
| Keycloak imajı (17 Aralık 2026'dan beri) | `quay.io/keycloak/keycloak:26.8.3` | `sha256:d4b6ba7b426d96b94d4b47d631d6eaa435c86a4857785491522aec92c51bc222`. Etiketler yeniden derlenebildiği için compose ve testler özete sabitlidir |
| Keycloak imajı (önceki turlar ve geri dönüş) | `quay.io/keycloak/keycloak:26.8.2` | `sha256:b12c63c23040beff917078db3d32acfefae21383dc96362cd4b47dd7a9e3ec43` (yerelde 750 MB) |
| Logto imajı | `ghcr.io/logto-io/logto:1.47.0` | `sha256:178f43826ac7fca253e1bb730ad6b18a969bec17894fd462ad655f8de4cd8bbf` (yerelde 992 MB) |
| npm paketleri | `pg` 8.23.1, `postgres` 4.3.0, `kysely` 0.29.9, `kysely-postgres-js` 5.1.0, `dbmate` 2.39.0, `better-auth` ve `@better-auth/passkey` 1.7.30 | `pnpm-lock.yaml` (bütünlük özetleriyle) |
| İkinci tur npm paketleri (15 Aralık 2026) | `typescript` 7.0.2 (Apache-2.0; yaklaşık 2,5 MB + Windows derleyici ikilisi 28 MB), `@types/pg` 8.23.1 (MIT; `@types/node` ile), `playwright-core` 1.66.0 (Apache-2.0, 14 MB, bağımlılıksız). Tarayıcı indirilmedi: makinede kurulu Chrome geçici profille kullanıldı | `pnpm-lock.yaml` |
| Üçüncü tur npm paketi (15 Aralık 2026) | `libpg-query` 18.3.0 (MIT, 1,8 MB, WASM; tek bağımlılığı `@pgsql/types`). Kurulum betiği çalıştırmaz, derleyici gerektirmez | `pnpm-lock.yaml` |
| Python | `cryptography` 51.0.1 (Apache-2.0 veya BSD-3-Clause; bağımlılık `cffi` 2.1.1, MIT-0), `psycopg[binary]` 3.3.9 | `crypto/py/uv.lock`, `db-tools/py/uv.lock` |

**Sisteme etkisi:**
- Docker'da yeni kapsayıcılar ve `spike_pg_data` birimi.
- Portlar (yalnız 127.0.0.1): 5434, 8180, 3101, 3102.
- Ölçülen bellek: Keycloak 425–660 MiB (1 GiB sınır), Logto 247–410 MiB, spike-pg yaklaşık 135 MiB. Geçici ikinci Keycloak 650–780 MiB (yalnız taşınabilirlik testi sırasında).
- İkinci turun etkisi (15 Aralık 2026):
  - **Logto:**
    - Uç adresleri `localhost` oldu (WebAuthn IP adresini RP ID olarak kabul etmiyor).
    - Yerel konsolda bir yönetici hesabı ve bir M2M uygulaması oluşturuldu; kimlik bilgileri yalnız `.env`'de.
    - Logto veritabanı rolünden `CREATEROLE` kaldırıldı; kiracı rol parolaları döndürüldü.
  - **spike-pg:** Kapsayıcı yeniden oluşturuldu (veri birimi korundu). Amaç, sızan rol parolasının bulunduğu günlüğü silmekti.
  - **Geçici yerel dinleyiciler** (yalnız 127.0.0.1, testlerin süresince): 2525 (SMTP alıcısı), 3997 (bütünleşik servis), 3998 (OIDC dönüş adresi).
  - **Test realm'leri ve veritabanları:** İkinci tur testleri realm oluşturup sonunda siler. Birinci turun `keycloak.test.ts` dosyası realm'lerini (`customer-*`, `staff-*`) bırakır; önceki koşulardan kalan 20 realm elle silindi. Test veritabanları her çalıştırmada yeniden kurulur: `crypto_test`, `dbtool_test`, `ba_test`, `idint_test`.
  - **Keycloak kapsayıcısına eklenen dosya:** sentetik sızmış parola listesi `/opt/keycloak/data/password-blacklists/spike-leaked.txt`. Dosya yalnız kapsayıcının içindeyken kapsayıcı yenilenince Keycloak hiç açılmadı (17 Aralık 2026). Artık depodaki `identity/keycloak-files/password-blacklists/` klasöründen salt okunur bağlanır; testler dosyaya yazmaz.

## İkinci tur (15 Aralık 2026)

Ayrıntılı sonuçlar araştırma notlarında:
- [kimlik, kabul matrisi ve bütünleşik sistem](../../docs/research/identity-session-and-access.md#kimlik-deney-sonuclari-2);
- [Kysely tip güvenliği ve dbmate güvenlik denetimi](../../docs/research/database-access-and-migrations.md#veritabani-deney-sonuclari-2);
- [sır yönetimi düzeltmeleri](../../docs/research/secrets-and-key-management.md#sir-deney-sonuclari-2).

Yeni kod:
- `identity/test/keycloak-browser.test.ts`: tarayıcıda kod akışı, MFA, passkey, kurtarma, federasyon, taşınabilirlik.
- `identity/test/logto.test.ts`, `identity/logto-setup.mjs`.
- `identity/integrated/`: sentetik servis ve doğrulanmış kapsam şeması.
- `identity/test/integrated.test.ts`.
- `db-tools/src/migration-guard.ts`, `db-tools/src/guarded-migrate.ts`, `db-tools/test/guard.test.ts`.
- `db-tools/typed/`, `db-tools/test/typesafety.test.ts`.
- `crypto/` (KEK sınırı, kalıcı rezervasyon, sayaç geri dönüşü tespiti, döndürme sırasında yazma, anahtar dosyası güvenliği).

## Üçüncü ve sonuçlandırıcı tur (15 Aralık 2026)

Sonuçlar araştırma notlarında: [kimlik](../../docs/research/identity-session-and-access.md#kimlik-deney-sonuclari-3), [veritabanı ve migration](../../docs/research/database-access-and-migrations.md#veritabani-deney-sonuclari-3), [sır](../../docs/research/secrets-and-key-management.md#sir-deney-sonuclari-3).

| Dosya | Ne yapar |
|---|---|
| `identity/integrated/hardening.ts` | Keycloak'ın zorunlu yapılandırması, kod olarak |
| `identity/integrated/idp-sync.ts` | Keycloak olaylarını ve canlı durumu bizim hesap ve oturum kaydımızla eşitler |
| `identity/integrated/service.ts`, `schema.sql` | Oturum, kira, onay, bağlama ve doğrulayıcı kaldırma; doğrulanmış kapsam |
| `identity/test/{recovery,linking,revocation,portability}.test.ts` | K2–K5, K8, K10–K12, K15 |
| `identity/test/lifecycle.test.ts` | Bağımsız incelemenin bulduğu kimlik açıklarının regresyon testleri |
| [`identity/keycloak-otp-encryption/`](identity/keycloak-otp-encryption/README.md), `identity/test/otp-encryption.test.ts` | TOTP sırrını şifreleyen Keycloak eklentisi ve dosyadaki imza anahtarları: yerel deneme (D-040) |
| `db-tools/src/ast-guard.ts` | PostgreSQL ayrıştırıcısıyla statik migration politikası |
| `db-tools/src/release.ts` | Denetlenen dosyanın aynısını dağıtan imzalı bildirim ve sürüklenme denetimi |
| `db-tools/test/verified-scope.test.ts` | Kysely + `pg` ve psycopg, D-034'ün doğrulanmış kapsamıyla |
| `crypto/test/restore.test.ts` | Gerçek `pg_dump` ve `pg_basebackup` ile geri yükleme, çökme, yarıda kesilen döndürme |

**Bağımsız inceleme:** İki ayrı inceleme ajanı testleri geçen ilk sürümde 2 kritik ve çok sayıda önemli açık buldu (kimlik, migration dağıtımı, anahtar sayaçları). Açıklar düzeltildi ve her birine regresyon testi yazıldı. İkinci inceleme düzeltmelere baktı: kimlikte 2 kritik ve 5 önemli, migration ve anahtar tarafında 3 önemli bulgu daha çıktı; onlar da düzeltilip teste bağlandı (anahtar tarafındaki biri belgelenmiş sınırdır). Üçüncü, dar inceleme 1 kritik ve 4 önemli bulgu daha verdi; onlar da düzeltilip teste bağlandı. Ayrıntı araştırma notlarında.

**Mutasyon denemeleri:** Korumalar tek tek kaldırıldı ve ilgili testin kalıp kalmadığına bakıldı: ilk sürümde 15, birinci inceleme düzeltmelerinden sonra 29, ikincisinden sonra 32, üçüncüsünden ve son dar kontrolden sonra 15. İkinci grupta 6 bozma ilk denemede yakalanmadı. Beşi için eksik testler eklendi; bunlardan biri gerçek bir hata buldu (eşitleyici, bir olayı kısa süre önce eklenmiş başka bir doğrulayıcının olayı sanabiliyordu). Altıncısında (çoğaltma kimliğinin katalog karşılaştırması) aynı değişikliği şema dökümü karşılaştırması da yakalıyor; koruma çift katmanlıdır.

## Sonuçlar (14 Aralık 2026; kanıt düzeyi: yerel deney sonucu, sentetik veri)

**Sır yönetimi** (`crypto/`; Node `crypto` + Python `cryptography`): TypeScript'te 13 testin hepsi, Python'da 12 testin hepsi geçti.

Bağımsız incelemenin bulduğu **kritik hata** düzeltildi. Hata: Aynı şifreleyici nesnesinde eşzamanlı çağrılar sayacı eksiye düşürüyor ve kullanım sınırını aşabiliyordu (incelemede sınır 10 iken 53 şifreleme yapıldı). Artık kullanım hakkı, beklemeden önce eşzamanlı olmayan biçimde alınıyor ve yenileme tek seferde yapılıyor. Bunu yakalayan test eklendi.

Sınananlar:
- Diller arası şifreleme ve çözme (iki yönde).
- Yanlış işletme, bağlantı, kayıt, amaç veya veri türüyle çözmenin reddi (iki dilde).
- IV, şifreli metin veya etiket değiştirilince ret.
- Eşzamanlı trafik altında planlı KEK rotasyonu.
- Planlı DEK rotasyonu (eski sürüm yalnız okunur, sonra iptal).
- Kullanım sınırı:
  - Beş eşzamanlı süreç (3 TypeScript, 2 Python) blok ayırdı; her süreç, Python dahil, kendi bloklarını aldı ve bloklar çakışmadı.
  - Sınır dolunca şifreleme durdu; kullanılmayan kalan iade edilmedi.
  - Tek nesnede 50 eşzamanlı şifreleme yapıldı: tam 8 kullanım ayrıldı (sınır 10, blok 4) ve tam 8 şifreleme yapıldı.
  - Blok boyutu 1'den küçükse reddediliyor (ikinci incelemenin bulgusu; önceden sıfır blok Python'da sınırı atlatıyordu).
  - Python şifreleyicisi de sınır dolunca ve işletme uyuşmazlığında duruyor.
- İşletme bağı: Bir işletmenin anahtarı başka bir işletmenin verisini şifreleyemedi ve çözemedi (iki dilde).
- Anahtar kaybı: anahtar yoksa güvenli tarafta durur; yedekle kurtarılır; yedek de yoksa veri kurtarılamaz.
- KEK ihlali akışı: yeni DEK'lerle yeniden şifreleme.
- Sırların günlük kaydına, hata mesajına ve depoya girmemesi.

Mutasyon denemeleri (kod bilerek bozuldu, test kaldı, kod geri alındı):
- AAD'den amaç alanı iki dilde birden çıkarıldı: AAD bağlama testi kaldı.
- Kullanım hakkı alma işlemi bir beklemeden sonraya taşındı (eski hata): eşzamanlılık testi kaldı.

**Veritabanı araçları** (`db-tools/`):
- Erişim yolları (14 test): dört TypeScript yolu da V1–V3'ü geçti (`pg`, postgres.js, Kysely + `pg`, Kysely + postgres.js). Python (psycopg) yolu da aynı migration'larla V2, V3 ve V10'u geçti. Şema denetimi (`isolation-lint`) boşluk bulmadı.
- Migration (7 test, dbmate 2.39.0):
  - V4: güvenlik nesneleri ileri-geri-ileri sonrasında aynı.
  - V9: PostgreSQL 18.
  - V5 (dolu veritabanı): veri korunuyor.
  - V6: dbmate süreci migration ortasında öldürüldü (Windows'ta doğrudan `dbmate.exe`). Kısmi değişiklik ve sürüm kaydı kalmadı; yeniden çalıştırma tamamlandı.
  - **V6 kontrolü:** `transaction:false` işaretli migration'da süreç öldürülünce gövde yine de işlendi ama sürüm kaydı yazılmadı; yeniden çalıştırma hata verdi (çıkış 2). Sonuç: bu işaret yalnız tekrar çalıştırılabilir (idempotent) migration'larda kullanılmalı; CI denetimi gerekir.
  - V7: `--migration-lock` ile tek uygulama. Kilitsiz kontrolde ikinci çalıştırma yalnız tablo çakışması ve sürüm tablosunun birincil anahtarı yüzünden durdu. Bu, kilidin gereksiz olduğunu göstermez: `transaction:false` migration iki kez uygulanabilir.
  - V8: `lock_timeout` ile hızlı hata.
  - **V5 kriteri FAIL:** dbmate yıkıcı değişikliği (sütun silme) hiç uyarmadan uyguladı; test bu davranışı belgeler.

**Kimlik:**
- **Keycloak 26.8.2** (7 testin hepsi geçti):
  - müşteri ve personel realm'lerinin ayrılması;
  - parola politikası;
  - TOTP kurulumu zorunluyken belirteç verilmemesi; kurulu TOTP olmadan girişin reddi; aynı kodun ikinci kez reddi;
  - yönetici çıkış yaptırınca belirtecin denetimde etkisiz olması ve yenilemenin başarısız olması; kullanıcı devre dışı bırakılınca yeni belirteç verilmemesi;
  - dışa aktarımda argon2 parola özeti ve TOTP sırrı;
  - bellek ölçümü.
  
  Not: Belirteç denetimi (introspection) için istemcinin hedef kitle eşleyicisi gerekti. Testlerde olumlu kontroller var: 15 karakterlik parola kabul ediliyor; kullanıcı devre dışı bırakılmadan önce belirteç alabiliyor; aynı TOTP kodu reddedildikten sonra bir sonraki adımın kodu kabul ediliyor. Hata kodları da denetleniyor.
- **Better Auth 1.7.30** (8 testten 7'si geçti):
  - Geçenler: parola uzunluğu; e-posta doğrulaması olmadan giriş yok; e-postanın bizim yakalayıcımızdan geçmesi; TOTP etkinken parolayla oturum açılmaması; yedek kodların tek kullanımlık olması; oturum iptali; iki örneğin ayrılması; kimlik verisinin kendi tablolarımızda olması; dışarıya ağ bağlantısı olmaması (yalnız 127.0.0.1:5434).
  - **FAIL: aynı TOTP kodu 30 saniyelik penceresi içinde ikinci kez kabul edildi ve geçerli bir oturum açtı** (oturum ayrıca sorgulanarak doğrulandı).
  - K1 testi düzeltildi: Müşteri çerezi personel çerez adıyla yeniden gönderildi; personel örneği yine reddetti. İlk sürüm yalnız çerez adı farkı yüzünden geçiyordu.
- **Logto 1.47.0:**
  - PostgreSQL 18 üzerinde ilk kurulum (seed) ve çalışma doğrulandı (durum ucu 204).
  - Seed, veritabanı rolünde `CREATEROLE` yetkisi istedi; olmadan başarısız oldu (`identity/setup-db.mjs` bu yetkiyi verir).
  - **Bulgu:** Başarısız seed, kendi oluşturduğu bir veritabanı rolünün parolasını içeren komutu PostgreSQL sunucu günlüğüne yazdırdı. Bu deney sunucusunun yerel günlüğüdür; depoya girmedi. Bizim betiklerimiz rol oluştururken komut günlüğünü kapatıyor.
  - **İşlevsel testler BLOCKED:** Yönetim API'si (401) için yönetim konsolunda makineden makineye uygulama oluşturmak gerekiyor; bu adım bu deneyde yapılmadı.

**Bütün kimlik adaylarında NOT TESTED:**
- Passkey (WebAuthn): sanal doğrulayıcı aracı onaylı değil.
- Tarayıcı akışları: yerel test kimlik sağlayıcıyla federasyon (K7a), kademeli yükseltme (K10).
- K15b, K15c ve K16.
- Gerçek Google ve Microsoft (K7b): BLOCKED, dış uygulama kaydı gerekiyor.

**Bilinen sınırlar (deney kodu):**
- `identity/setup-db.mjs` var olan rolün parolasını yenilemez. `.env` yeniden üretilirse veritabanı birimi de silinmelidir.
- Better Auth K1 testi dağıtılmış ayrımı gösterir; ayrımın hangi katmanda (imza sırrı veya şema) durduğunu ayırmaz.
- Dış ağ denetimi TCP bağlantılarını izler; DNS ve UDP izlenmedi.

Ayrıntılı matris: [kimlik notu §6](../../docs/research/identity-session-and-access.md#6-kendi-deneylerimiz).
