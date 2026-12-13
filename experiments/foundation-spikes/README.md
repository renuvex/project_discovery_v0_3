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
cd crypto   && node --env-file=../.env --test test/envelope.test.ts            # 13 test
cd crypto/py && uv run pytest -q                                              # 12 test
cd db-tools && node --env-file=../.env --test --test-concurrency=1 test/*.test.ts   # 22 test
cd identity && node --env-file=../.env --test test/keycloak.test.ts           # 7 test
cd identity && node --env-file=../.env --test test/better-auth.test.ts        # 8 test (1 FAIL, bilinçli)
```

## Sabitlenmiş sürümler ve bütünlük

| Bileşen | Sürüm | Bütünlük |
|---|---|---|
| Keycloak imajı | `quay.io/keycloak/keycloak:26.8.2` | `sha256:b12c63c23040beff917078db3d32acfefae21383dc96362cd4b47dd7a9e3ec43` (yerelde 750 MB) |
| Logto imajı | `ghcr.io/logto-io/logto:1.47.0` | `sha256:178f43826ac7fca253e1bb730ad6b18a969bec17894fd462ad655f8de4cd8bbf` (yerelde 992 MB) |
| npm paketleri | `pg` 8.23.1, `postgres` 4.3.0, `kysely` 0.29.9, `kysely-postgres-js` 5.1.0, `dbmate` 2.39.0, `better-auth` ve `@better-auth/passkey` 1.7.30 | `pnpm-lock.yaml` (bütünlük özetleriyle) |
| Python | `cryptography` 51.0.1 (Apache-2.0 veya BSD-3-Clause; bağımlılık `cffi` 2.1.1, MIT-0), `psycopg[binary]` 3.3.9 | `crypto/py/uv.lock`, `db-tools/py/uv.lock` |

**Sisteme etkisi:**
- Docker'da yeni kapsayıcılar ve `spike_pg_data` birimi.
- Portlar (yalnız 127.0.0.1): 5434, 8180, 3101, 3102.
- Ölçülen bellek: Keycloak 425–660 MiB (1 GiB sınır), Logto yaklaşık 247 MiB, spike-pg yaklaşık 142 MiB.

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
