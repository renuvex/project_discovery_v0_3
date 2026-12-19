# Veritabanı erişimi ve şema değişiklikleri (migration)

[Bilgi kütüphanesi](../INDEX.md#bilgi-kutuphanesi) · [Araştırma ve karar standardı](../RESEARCH-AND-DECISION-STANDARD.md) · [Kod düzeni](../../AGENTS.md#kod-duzeni)

> **Belge kartı** · Durum: araştırma notu ([sözlük](../INDEX.md#belge-durumu)); karar değildir · Son güncelleme: 13 Aralık 2026 · Araştırma derinliği: standart (değiştirilebilir bileşen; güvenlik kuralları D-034'te sabit)

## 1. Problem ve gereksinimler

Problem: TypeScript ve Python servislerinin PostgreSQL'e, D-034 güvenlik kurallarını bozmadan, kesin ondalıkla ve modül sınırlarına uyarak erişmesi. Şema değişikliklerinin sıralı, geri alınabilir ve tek sahipli yönetilmesi.

Gereksinimlerin kaynağı mimari deneme ve onaylı kararlardır:
- **Ham SQL rahatça yazılabilmeli:** SKIP LOCKED, danışma kilidi, `at time zone`, `SECURITY DEFINER`, sütun düzeyi yetki, satır güvenliği politikaları (İP-2, İP-3, İP-4).
- **İşlem ve bağlantı denetimi:** Doğrulanmış kapsam işlem içinde kurulur ve sorgular aynı bağlantıda çalışır ([D-034 karar sınırı 1](../ARCHITECTURE-HYPOTHESES.md#adr-yetki-izolasyon)).
- **Kesin ondalık:** `numeric` değer kayan noktalı sayıya çevrilmez ([para kuralı](../ARCHITECTURE-HYPOTHESES.md#para-kurali)).
- **Migration kuralları:**
  - SQL olarak, sıralı ve geri alınabilir; ayrı klasörde;
  - TypeScript ve Python için tek sahip;
  - süper kullanıcı olmayan sahip rolüyle çalışır;
  - roller, yetkiler, politikalar ve tanımlayıcı fonksiyonlar migration'da yer alır.
- **Modüller:** Modül başına şema ve sahiplik; her nesnenin kapsam sınıfı tanımlı ([kapsam türleri](../ARCHITECTURE-HYPOTHESES.md#kapsam-turleri)). Yeni modüller: kimlik, iletişim, denetim, platform hesap verisi.
- **Tipler `contracts/`'tan üretilir;** araç tip üretimiyle sözleşmeyle yarışmaz.
- **Şema denetimi:** Migration'dan sonra CI'da çalışır.

## 2. Temel

- **Satır güvenliği ve havuz:** İşlem içindeki ayar (`set_config(..., true)`) yalnız o işlemde geçerlidir; havuzdaki bağlantı başka isteğe sızmaz (İP-3). Bu, aracın işlemi ayrılmış bir bağlantıda yürütmesini gerektirir.
- **Şema farkından üretilen migration'lar** (ORM'in "şemayı oku, farkı yaz" yaklaşımı) satır güvenliği politikası, yetki ve tanımlayıcı fonksiyon gibi nesneleri her zaman kapsamayabilir. SQL öncelikli araçlarda bunlar düz SQL'dir. Atlas bunları bildirimli biçimde yönetebiliyor, ama bu özellikler (satır güvenliği, fonksiyon, görünüm, geri alma) Community sürümünde yok; ticari sözleşmeli ikili ve hesap gerektiriyor (§5).

## 3. Bulgular (depo ve belge sayfaları, 13 Aralık 2026)

**Sorgu katmanı:**

| Aday | Lisans | Öne çıkan | Dikkat |
|---|---|---|---|
| node-postgres (`pg`) | MIT | Referans sürücü; deneme bunu kullanıyor; havuz | Ondalık davranışı okunmadı (denemede metin olarak alındı ve sınandı) |
| postgres.js | Unlicense | `sql.begin()` ayrılmış bağlantıda işlem; `sql.reserve()`; `numeric` varsayılan olarak metin; dosyadan SQL | Kendi sürücüsü; PgBouncer notu okunmadı |
| Kysely | MIT | Tipli sorgu kurucu + ham `sql`; ayrı kod üretici | İşlem ve ondalık belgesi okunmadı |
| Drizzle ORM | Apache-2.0 | Satır güvenliği sayfası var (okunmadı); drizzle-kit fark üretir | Şema TypeScript'te tanımlanır; `contracts/` kaynağıyla çakışma riski |
| Prisma | Apache-2.0 | Yaygın; çoklu şema | Kendi motoru; Prisma 8 henüz sürüm adayı; satır güvenliği eklentiyle |
| PgTyped | MIT | SQL'den tip üretir (çalışan veritabanından) | API değişebilir uyarısı |
| Knex, TypeORM, MikroORM, Slonik | MIT ve diğerleri | Olgun | ORM yaklaşımı ham SQL ağırlıklı kodumuza ve sözleşmeden tip üretimine daha az uygun |

**Migration aracı:**

| Aday | Lisans | Öne çıkan | Dikkat |
|---|---|---|---|
| dbmate | MIT | Düz SQL, `migrate:up` / `migrate:down` zorunlu; işlem içinde; şema `search_path` ile | Kilit PgBouncer işlem kipinde çalışmaz; Go ikilisi |
| Atlas | Apache-2.0 (depo); ticari katman var | Roller, yetkiler ve satır güvenliği politikaları için bildirimli yönetim; 50'den fazla denetim kuralı | Dış katkı kabul etmiyor; ihtiyacımız olan özellikler Community sürümünde yok (§5) |
| Sqitch | Okunmadı | Değişiklik bağımlılığı, geri alma | Okunacak |
| Flyway | Apache-2.0 (açık kaynak çekirdek) | Yaygın | Geri alma (undo) ücretli sürümde (doğrulanmadı) |
| graphile-migrate | MIT | Düz SQL | **Yalnız ileri**: geri alma yok → "geri alınabilir" kuralına uymaz |
| Liquibase | FSL (OSI açık kaynak değil) | Olgun | Lisans |
| node-pg-migrate | Okunamadı (adres 404) | — | — |

## 4. Başarısız veya sorunlu yöntemler

- Yalnız ileri giden migration aracı (graphile-migrate) kod düzeni kuralına uymaz.
- Şema farkından üretilen migration'a güvenip güvenlik nesnelerini atlamak (T4 araştırmasının denetim bulguları bunun nasıl sessizce bozulabileceğini gösterdi).

## 5. Öneri (deney ve onay öncesi)

Deney 13 Aralık 2026'da onaylandı ([D-037](../DECISION-REGISTER.md#onaylı-kararlar)); bu, teknoloji seçimi değildir.

<a id="veritabani-deney-protokolu"></a>
**Protokol** (deneyden önce sabitlendi; sonuç ve kanıt düzeyi sınıfları [kimlik protokolündeki](identity-session-and-access.md#kimlik-deney-protokolu) gibi PASS / FAIL / PARTIAL / NOT TESTED / BLOCKED):

- **Referans uygulama:** Mevcut `pg` + elle yazılmış SQL yaklaşımı (İP-1–İP-4) referanstır; değiştirilmez.
- **Ortam:** Deneme klasörü `experiments/db-tools-spike/`; ayrı veritabanları (`dbtool_test*`), `queue-postgres` kapsayıcısında; yalnız sentetik veri. Mevcut deneyler değiştirilmez.
- **Karşılaştırma katmanları:**
  - **Sürücü:** `pg` 8.23.1 (referans) ve postgres.js 4.3.0.
  - **Sorgu kurucu:** Kysely 0.29.9. Önce resmî `PostgresDialect` ile (`pg` sürücüsü), sonra `kysely-postgres-js` 5.1.0 ile (postgres.js). Hangi sürücüyle sınandığı her sonuçta yazılır.
  - **Migration:** dbmate 2.39.0 ve Atlas. Atlas'ın lisans durumu aşağıda.
- **Testler:** Mevcut para, izolasyon (İP-3 ve T4), işlem ve şema denetimi testleri **zayıflatılmadan ve değiştirilmeden** aday araçla çalıştırılır. Aday geçemiyorsa test değil sonuç raporlanır.

**Kabul kriterleri:**

| # | Kriter |
|---|---|
| V1 | İP-3 ve T4 izolasyon testleri ile şema denetimi aynen geçer |
| V2 | Para testleri geçer; `numeric` hiçbir yolda JavaScript sayısına çevrilmez (her sürücü ve sorgu kurucu yolu ayrı ayrı sınanır). Python yolu: psycopg ile `numeric` → `Decimal` aynı migration'larla kurulan şemada sınanır |
| V3 | İşlem içi kapsam ayarı ve sorgular aynı bağlantıda; havuzda başka isteğe sızmaz (İP-3 kalıbı); TypeScript yollarında ve Python (psycopg) yolunda |
| V4 | Modül başına iki şema; roller, yetkiler, satır güvenliği politikaları ve tanımlayıcı fonksiyonlar migration'da; migration süper kullanıcı olmayan sahip rolüyle çalışır; güvenlik nesneleri ileri-geri-ileri sonrasında aynen korunur (şema denetimiyle karşılaştırılır) |
| V5 | **Dolu veritabanında:** her migration ileri, geri, ileri çalışır; veri kaybı riski olan değişiklik (sütun silme) **aracın kendisi** tarafından uyarı veya engelle tespit edilir. Bunu yalnız bizim ön kontrolümüz yakalarsa PARTIAL sayılır |
| V6 | **Yarım kalan migration:** süreç ortada öldürülür; veritabanı tutarlı kalır (işlem içinde) ve yeniden çalıştırma doğru devam eder |
| V7 | **Eşzamanlı migration:** iki süreç aynı anda çalıştırılır; biri bekler veya reddedilir, ikisi birden uygulamaz. Aracın kilidinin PgBouncer işlem kipinde çalışmadığı (dbmate belgesi) kayda geçer |
| V8 | *(Politika denetimi; aracı ayırt etmez)* **Kilitlenme:** büyük tabloda kilit alan değişiklik ölçülür, sınırlandırma (`lock_timeout`) desteklenir |
| V9 | **Sürüm uyumluluğu:** PostgreSQL 18 ile çalışır; aracın kendi sürüm geçmiş tablosu kaydedilir |
| V10 | *(Politika denetimi; aracı ayırt etmez)* **Ortak migration otoritesi:** Python servisleri aynı migration'ları kullanır, kendi migration'ı yoktur |

**Ayrı tutulan operasyonlar:**
- **Migration geri alma (down):** Şemayı bir önceki sürüme döndürür; veriyi geri getirmez.
- **İleri yönlü düzeltme:** Hatalı migration'ı yeni bir migration'la düzeltmek; üretimde tercih edilen yol.
- **Yedekten geri yükleme:** Veriyi geri getirir (T7).
- **Felaket kurtarma:** Bölge veya disk kaybı (D-005, T7).

Deney yalnız ilk ikisini sınar; diğer ikisi sunucuya geçişte yapılır.

**Resmî kaynaktan doğrulanan bilgiler** (13 Aralık 2026; npm kayıt defteri ve GitHub sürüm sayfaları; indirme yapılmadan):

| Araç | Sürüm | Lisans | Boyut ve bağımlılık |
|---|---|---|---|
| `pg` | 8.23.1 | MIT | Yaklaşık 100 KB; zaten kurulu (deneme) |
| postgres.js (`postgres`) | 4.3.0 | Unlicense | Yaklaşık 335 KB; bağımlılık yok |
| Kysely | 0.29.9 | MIT | Yaklaşık 1,75 MB |
| kysely-postgres-js | 5.1.0 | MIT | Yaklaşık 20 KB |
| dbmate | 2.39.0 | MIT | npm paketi yaklaşık 50 KB ve platforma özgü ikili. 2.39.0'da aynı sürüm numaralı iki migration dosyası artık hata veriyor |
| Atlas | v1.4.0 | **Kaynak kod Apache-2.0. Varsayılan ikili Ariga'nın ticari sözleşmesi (MSA) altında; yalnız "community" ikilisi Apache-2.0.** | İkili boyutu gösterilmiyor |

**Atlas bulgusu** (resmî belge: atlasgo.io community edition sayfası ve sürüm notları):
- **Community sürümünde olmayanlar:** `migrate down`; `migrate lint`; görünüm, tetikleyici, fonksiyon ve satır güvenliği nesneleri. Bunlar tam da bizim gereksinimlerimiz (V4, V5).
- **Varsayılan ikili:** Ticari sözleşmelidir. Pro özellikleri `atlas login` (hesap açma) ve 30 günlük denemeden sonra lisans ister.
- **Sonuç:** Atlas'ı ihtiyacımız olan özelliklerle denemek, ticari sözleşmeli ikili ve hesap açmayı gerektirir. Hesap açma açık kullanıcı onayı istediği için Atlas'ın V4 ve V5 sonucu şimdiden **BLOCKED** olarak bildirilir (FAIL değil); Community ikilisiyle yalnız düz SQL migration kısmı denenebilir. Bu, kurulum onayından ayrı bir karardır ([benden beklenen kararlar](../wiki/01_Project/Open_Questions.md#teknik-belirsizlikler), T21).

## 6. Kendi deneylerimiz

<a id="veritabani-deney-sonuclari"></a>
**Sonuçlar (14 Aralık 2026; yerel deney, sentetik veri, PostgreSQL 18; kod: [foundation-spikes/db-tools](../../experiments/foundation-spikes/README.md)).** Mevcut İP-1–İP-4 ve T4 test takımları değiştirilmeden yeniden çalıştırıldı (referans).

| Kriter | `pg` (referans) | postgres.js | Kysely + `pg` | Kysely + postgres.js | Python (psycopg) | dbmate |
|---|---|---|---|---|---|---|
| V1 izolasyon (satır güvenliği, kapsam yoksa hata, başka işletmeye yazma reddi) | PASS | PASS | PASS | PASS | PASS (yalnız kendi işletmesi, kapsam yoksa hata) | Şema denetimi boşluk bulmadı |
| V2 kesin ondalık | PASS (metin) | PASS (metin, varsayılan) | PASS (metin) | PASS (metin) | PASS (`Decimal`) | — |
| V3 aynı bağlantı, havuzda sızıntı yok | PASS | PASS | PASS | PASS | PASS | — |
| V4 güvenlik nesneleri ileri-geri-ileri | — | — | — | — | — | PASS |
| V5 dolu veritabanında veri korunması | — | — | — | — | — | PASS (eklemeli değişiklik) |
| V5 yıkıcı değişikliğin araç tarafından tespiti | — | — | — | — | — | **FAIL** (uyarı yok) |
| V6 yarım kalan migration | — | — | — | — | — | PASS (dbmate süreci öldürüldü: açık işlem geri alındı, sürüm kaydı yok). **Kontrol:** `transaction:false` migration'da gövde işlendi, sürüm kaydı yazılmadı, yeniden çalıştırma hata verdi |
| V7 eşzamanlı migration | — | — | — | — | — | PASS (`--migration-lock` ile tek uygulama). Kilitsiz kontrolde ikinci çalıştırmayı yalnız tablo çakışması durdurdu; kilit zorunlu kalmalı |
| V8 kilit zaman aşımı (politika) | — | — | — | — | — | PASS |
| V9 PostgreSQL 18 | PASS | PASS | PASS | PASS | PASS | PASS |
| V10 tek migration otoritesi (politika) | — | — | — | — | PASS (aynı migration'lar) | PASS |

Bulgular:
- Dört TypeScript yolu da gereksinimleri karşıladı; yollar arasında güvenlik veya doğruluk farkı ölçülmedi.
- Seçim ölçütü bu yüzden ergonomi, tip güvenliği ve bakım yükü olur.
- dbmate'te yıkıcı değişiklik tespiti yok. Bunu CI'da bizim migration denetimimizin yapması gerekir (FAIL, araç sınırı).
- `transaction:false` yarıda kalırsa kısmi değişiklik kalıyor. Bu işaret yalnız tekrar çalıştırılabilir migration'larda kullanılmalı (örneğin `create index concurrently if not exists`) ve CI'da denetlenmeli.

<a id="veritabani-deney-sonuclari-2"></a>
**İkinci tur (15 Aralık 2026; yerel deney, sentetik veri).** Kullanıcı yönü:
- `pg` sürücüsü korunur.
- Kysely + `pg` tip güvenliği ve ergonomi açısından son kez doğrulanır.
- dbmate, kendi CI güvenlik denetimlerimizle birlikte **koşullu** kabul edildi. Nihai kabul, denetimlerin negatif testlerle doğrulanmasına bağlıdır.
- Atlas yalnız belge düzeyinde kalır.

*Kayıtlı sınırlar (sonuçları okumadan önce):*
- **Kapsam mekanizması:** Birinci turdaki erişim yolu testlerinde ve bu turdaki Kysely testinde işletme kapsamı İP-3'teki serbest `set_config` ile kuruldu. Bu D-034'ün nihai doğrulanmış kapsam mekanizması değildir. Doğrulanmış kapsam ayrıca, bütünleşik kimlik deneyinde sınandı ([sonuç](identity-session-and-access.md#kimlik-deney-sonuclari-2)).
- **V1 ayrımı:** İki şey ayrıdır:
  - İP-3 ve T4 takımlarının regresyon olarak `pg` yoluyla değişmeden geçmesi;
  - her yeni erişim yolunun bu takımları ayrı ayrı karşılaması.

  Yeni yollar yalnız V1–V3'ün küçük senaryolarını geçti. Tam İP-3/T4 takımı her yol için ayrı çalıştırılmadı (NOT TESTED).

*Kysely 0.29.9 + `pg` tip güvenliği* (TypeScript 7.0.2, `--strict`; `Kysely<any>`, `as any` ve `: any` yok; 5 testin hepsi PASS):
- **Derleme aşamasında reddedilen 10 vaka:**
  - var olmayan sütun;
  - var olmayan tablo;
  - parayı `number` olarak yazmak;
  - zorunlu alanı eksik bırakmak;
  - metin sütununu sayıyla karşılaştırmak;
  - okunan parayı `number` değişkenine atamak;
  - var olmayan sütunu güncellemek;
  - başka tablonun sütununu `where`'de kullanmak;
  - NOT NULL sütuna `null` yazmak;
  - var olmayan operatör.
- **Kanıtın biçimi:** İşaretler kaldırılınca her vaka kendi satırında ayrı hata verdi.
- **Kontrol denemesi:** Para tipi `number` kabul edecek biçimde gevşetilince denetim kaldı.
- **Çalışma zamanı:** Kesin ondalık metin olarak korundu (`12345678901234567890.123456789012345679`). Satır güvenliği ve kapsamsız sorguda hata çalıştı. Havuzlanmış tek bağlantıda kapsam sızıntısı olmadı. Ham SQL tipli `sql` şablonuyla kullanılabiliyor.
- **postgres.js'e geçiş:** Ölçülmüş bir avantaj bulunmadı; geçilmez.

*dbmate + kendi CI güvenlik denetimimiz (prototip; 21 testin hepsi PASS):*
- **dbmate'in kendi yıkıcı değişiklik tespiti (V5) FAIL olarak kalır.** Kendi denetimimizin geçmesi bunu değiştirmez.
- **Statik denetim:**
  - SQL'in yalnız dar bir alt kümesini kabul eder ve bunu PostgreSQL ile aynı okur. Alt kümenin dışı **onayla bile geçmez**: ASCII dışı karakter, yalnız CR, ters bölü, önekli metin (`E''`, `U&''`), art arda metin sabitleri, alışılmadık dolar etiketi, standart dışı `migrate:` satırı, standart dışı dosya adı.
  - Varsayılan ret kuralı: onaysız geçenler yalnız birkaç tam kalıptır (düz `CREATE TABLE`, sütun indeksi, tek işlemli `ALTER TABLE`, yeni sütunda sabit varsayılan değer). Her `INSERT` ve her fonksiyon oluşturma onay ister.
  - **Geçmişi:** İlk sürüm genel bir SQL tarayıcıydı. Bağımsız inceleme iki turda gizli `DROP TABLE` geçiren yollar buldu (ör. `$é$` etiketi, yalnız CR, `E''` devamı). Tek tek yamamak yerine dar alt kümeye geçildi.
  - **Üründe kullanılmaz:** Üçüncü turda PostgreSQL'in kendi ayrıştırıcısıyla sınandı ([sonuç](#veritabani-deney-sonuclari-3)). Bu tarayıcı geçici kanıt olarak korunur.
  - Yakalanan sınıflar:
    - yıkıcı: DROP, TRUNCATE, sütun ve kısıt silme, tür değişikliği, yeniden adlandırma;
    - veri: DELETE, UPDATE, INSERT, `setval`;
    - güvenlik: RLS açma/kapama, politika, GRANT/REVOKE, rol, `SECURITY DEFINER`, varsayılan yetkiler, sahiplik, `search_path`, `sec` şemasındaki fonksiyonlar, tetikleyici, kural, görünüm, eklenti;
    - dinamik: `DO` bloğu, `EXECUTE`, `CALL`, fonksiyon gövdeleri.
  - Gizleme denemeleri yakalandı: araya konan yorumlar, büyük/küçük harf, iç içe yorum, satır yorumu, tırnaklı adlar. Metin ve yorum içindeki anahtar kelimeler yanlış alarm üretmedi.
- **Onay:** Dosyanın sha256 özetine bağlı; dosya sonradan değişirse onay geçersiz olur. Onaylayan ve gerekçe zorunlu. Onaya beklenen değişikliğin özeti eklenebilir; o zaman aynı türden başka bir değişiklik de engellenir.
- **`transaction:false`:**
  - Varsayılan olarak reddedilir. Onay için kurtarma sözleşmesi zorunludur.
  - Yalnız tekrar çalıştırılabilir ifadeler kabul edilir (`CREATE INDEX CONCURRENTLY IF NOT EXISTS` gibi), dosya başına tek ifade.
  - **Ölçülen bulgu:** dbmate dosyayı tek sorgu olarak gönderiyor; PostgreSQL de çok ifadeli sorguyu örtük bir işlem bloğunda çalıştırıyor. Bu yüzden iki `CONCURRENTLY` ifadesi aynı dosyada çalışamıyor.
- **Dinamik denetim:**
  - Bekleyen migration'lar dolu bir gölge veritabanında birer birer uygulanır.
  - Her birinden önce ve sonra katalog ve veri anlık görüntüsü alınır: tablolar, sütun ACL'leri, politikalar, fonksiyon gövde özeti, varsayılan yetkiler, kısıtlar, indeksler, varsayılan değerler, görünüm tanımları, tetikleyiciler ve kurallar, olay tetikleyicileri, roller ve üyelikler, veritabanı ayarları, satır özetleri ve eklenen satırlar.
  - `DO … EXECUTE` içine gizlenmiş iki değişiklik, statik onay yalnız "dinamik" türünü kapsadığı için engellendi: sütun silme ve `NO FORCE ROW LEVEL SECURITY`.
  - Yeni tablo güvenlik değişikliği sayılır ve inceleme ister.
  - PostgreSQL 18 `NOT NULL`'ı katalogda kısıt olarak tuttuğu için kısıt kaybı ayrı izlenir.
- **Kesinti sonrası:**
  - Yarıda kesilen eşzamanlı indeks GEÇERSİZ indeks bırakıyor. Denetim, bu onarılmadan ilerlemeyi reddeder (onaylanamaz). Sözleşmedeki adımla (geçersiz indeksi kaldır, yeniden çalıştır) tamamlandı.
  - Başarısız işlemli migration iz bırakmadı; düzeltilmiş dosya yeniden çalıştırılabildi.
- **Kilit:** CI çalıştırıcısı kilidi her zaman ekler. Yalnız `up` komutuna izin verir.
- **Dolu veritabanı:** Ekleyici migration veriyi ve güvenlik nesnelerini değiştirmedi. Onaylı yıkıcı migration'da kayıp raporlandı; satır sayısı ve para toplamı korundu.
- **Kapsamadığı yollar (açıkça kayıtlı):**
  - başka yerde tanımlı fonksiyonun çağrısının etkisi (statikte yalnız "bilinmeyen", dinamikte yalnız gölge veritabanındaki nesneler için görülür);
  - gölge veritabanında olmayan veri veya nesneye etki;
  - eklenti betikleri;
  - fonksiyon gövdesinin ileride çalıştırılınca yapacağı iş;
  - kilit süresi ve kesinti riski (bu denetimin konusu değil, V8 politikası ayrı);
  - üretimde elle yapılmış değişiklik (şema sürüklenmesi; aşağıda).

<a id="veritabani-deney-sonuclari-3"></a>
**Üçüncü ve sonuçlandırıcı tur (15 Aralık 2026; yerel deney, sentetik veri).** Kullanıcı kararları: Kysely + `pg` ve psycopg kabul edildi ([D-038](../DECISION-REGISTER.md#onaylı-kararlar)); dbmate + denetim koşullu; libpg_query deney adayı.

*Seçilen erişim yolu, D-034'ün doğrulanmış kapsamıyla* ([test](../../experiments/foundation-spikes/db-tools/test/verified-scope.test.ts); 6 testin hepsi PASS):
- Tek ve dört bağlantılı havuzda 600 rastgele karışık istek (başka işletme, hata, kapsamsız sorgu dahil): her istek yalnız kendi satırlarını, kesin ondalıkla gördü.
- Kapsam commit, rollback ve geri alınan savepoint ile bitiyor. Aynı bağlantının eski kaydı sonradan işe yaramıyor.
- Çalışma rolü kapsamı yazamadı, satır güvenliğini kapatamadı, geçici tabloyla veya `set_config` ile yanıltamadı.
- İptal, kilit, düşük düzey ve süresi geçmiş kira Kysely yolunda aynı işlem içinde reddediliyor.
- psycopg aynı sözleşmeyi kullanıyor (`Decimal`).

Önceki turdaki 10 derleme zamanı tip testi korunuyor.

*libpg_query ile statik denetim* ([ast-guard.ts](../../experiments/foundation-spikes/db-tools/src/ast-guard.ts), [test](../../experiments/foundation-spikes/db-tools/test/ast-guard.test.ts)):
- **Paket:** `libpg-query` 18.3.0 (npm, MIT, 1,8 MB, WASM). Derleyici ve Windows ikilisi gerekmiyor; tek bağımlılığı tip paketi. İçindeki dilbilgisi PostgreSQL 18.6, sunucumuz 18.7 (aynı ana sürüm).
- **Önceki atlatmalar:** Elle yazılmış tarayıcıyı yanıltan 14 yöntemin hepsi görüldü: ya gizli `DROP` raporlandı ya da dosya kalıcı olarak reddedildi. Eski tarayıcı bunların çoğunda yalnız dosyayı reddedebiliyordu.
- **Sunucuyla karşılaştırma:** 1.500 rastgele bileşim ve bilinen hileler gerçek PostgreSQL 18'e gönderildi. Tabloyu gerçekten silen 911 girdinin hepsi raporlandı. (İlk sürümde yalnız yaklaşık 30 girdi tabloyu siliyordu; inceleme bunu zayıf buldu, üreteç güçlendirildi.) Rastgele sınamadır; bütün girdileri kapsamaz.
- **Varsayılan ret:** Yalnız tam tanınan ağaç biçimleri onaysız geçer. Denetimin bilmediği bir alan veya ifade türü rapor edilir; böylece yeni dilbilgisi sessizce geçemez.
- **Fonksiyon gövdeleri:** PL/pgSQL ve SQL gövdeleri de ayrıştırılıyor; koşul içindeki `DROP` ve `EXECUTE` bulunuyor.
- **Yetmediği yer sınandı:** `DO` bloğunda metin birleştirerek satır güvenliğini kapatan migration ağaçta yalnız "dinamik" görünüyor; onu yine gölge veritabanı karşılaştırması yakaladı. Ayrıştırıcı adları, tipleri, bağımlılıkları ve CASCADE etkisini bilmez ([PostgreSQL: parser stage](https://www.postgresql.org/docs/current/parser-stage.html)).
- **Kalan elle yazılmış kısım:** dbmate'in `-- migrate:up` işaretleri. Yalnız tek standart biçim kabul ediliyor.

*Denetlenen dosya = dağıtılan dosya* ([release.ts](../../experiments/foundation-spikes/db-tools/src/release.ts); PASS, incelemeler sonrası dördüncü sürüm):
- **Denetim:** Bütün migration geçmişi bir deneme veritabanında kapıdan geçirilir. Üretimde henüz bulunmayan her dosyadan önce **bütün tablolar doldurulur**; her yeni dosya satırların üzerinde sınanır. Boş kalan tablo varsa imza verilmez. Kapıdan geçen metnin özetleri, sunucu ana sürümü ve **her dosyadan sonraki** şema özeti Ed25519 ile imzalanır.
- **Dağıtım:** Dosyalar tek tek, her biri kendi dbmate sürecinde uygulanır. Her dosyadan sonra hem uygulanmış sürüm kaydı hem şema özeti bildirimle karşılaştırılır. Uygulanan her dosyanın içerik özeti, migration rolünün yazamadığı ayrı bir şemada tutulur.
- **Reddedilenler:** değişen, eklenen veya eksik dosya; değiştirilmiş veya başka anahtarla imzalanmış bildirim; başka sunucu sürümü; elle yapılmış 10 tür şema ve güvenlik değişikliği (sürüklenme); gerçeğe uymayan sürüm kaydı. Doğrulamadan sonra değiştirilen dizin etkisiz kaldı. Uygulamanın çalışma rolü şemayı değiştiremedi.
- **Yarıda kalma:** Ortadaki bir dosya hata verince öncekiler kalır; aynı imzalı sürüm neden giderilince oradan sürer.

*Bağımsız incelemenin bulduğu ve kapatılan açıklar (15 Aralık 2026; her birine regresyon testi yazıldı):*

| Bulgu | Düzeltme |
|---|---|
| Yalnız veri değiştiren migration şemayı değiştirmediği için "zaten uygulanmış" sayılıp atlanabiliyordu | Konum sürüm kaydından okunur, şema özeti yalnız doğrular |
| Bir dosyada değiştirilen oturum ayarı sonraki dosyaya taşınabiliyordu; denetim bunu görmüyordu | Dağıtım da denetim gibi dosya başına ayrı süreç çalıştırır |
| Migration rolünün adını taşıyan bir şema, dbmate'in sürüm kaydını kendine çekebiliyordu; migration bu kaydı kendisi değiştirebiliyordu | Kayıt tablosunun adı sabit; her dosyadan sonra kayıt denetlenir |
| Adı çalışma anında hesaplanan `set_config` onaylanabiliyordu | Hiçbir onayla geçmez |
| Karşılaştırma bazı nesneleri görmüyordu (çoğaltma kimliği, depolama yöntemi, tablo alanı, kalıtım ve bölüm sınırları) | Anlık görüntüye eklendi |

*İkinci bağımsız inceleme (15 Aralık 2026; kritik bulgu yok):*

| Bulgu | Düzeltme |
|---|---|
| **Önemli:** İmzalı denetim yalnız boş veritabanında çalışıyordu; dinamik SQL içine gizli satır kaybı görülmeden imzalanabiliyordu (incelemede üretim benzeri veritabanında 50 satır silindi) | Yeni dosyalar doldurulmuş tablolarla denetlenir; üretim bu noktadan gerideyse dağıtım reddedilir |
| **Önemli:** Uygulanmış ve yalnız veri değiştiren bir dosya sonradan düzenlenirse fark edilmiyordu | Uygulanan içeriğin özeti saklanır ve karşılaştırılır |
| `set_config` atama veya koşul içinde, ya da `pg_settings` güncellemesiyle onaylanabiliyordu | Hiçbir onayla geçmez |
| Sunucunun 0 okuduğu zaman aşımları (`'0.4ms'`, `'0x0'`) güvenli sayılıyordu | Yalnız pozitif tam sayı ve düz birim |
| Rol parolası değişikliği ve satırlar arasında yer değiştiren değerler görülmüyordu | Parola özetinin özeti ve tam satır karşılaştırması eklendi |
| Kümedeki ilgisiz roller dağıtımı durduruyordu | Yalnız bu veritabanını etkileyen veya küme genelinde gücü olan roller sayılır |

Bu düzeltmeler yazılırken test bir açık daha buldu: veritabanının sahibi olan migration rolü, `public` şemasındaki kayıt tablosunu silebiliyordu. Kayıt bu yüzden ayrı şemaya taşındı.

*Üçüncü, dar inceleme (15 Aralık 2026; kritik bulgu yok):*

| Bulgu | Düzeltme |
|---|---|
| **Önemli:** Doldurma adımı atlanır veya yeni bir dosyanın kurduğu tablo boş kalırsa satır silen dosya yine imzalanabiliyordu | Doldurma ve boş tablo denetimi her yeni dosyadan önce yinelenir; atlanamaz |
| **Önemli:** Veritabanının sahibi olan migration rolü, veritabanının varsayılan arama yolunu değiştirip dağıtım adımına kendi fonksiyonunu **tam yetkiyle** çalıştırtabiliyordu | Yönetici bağlantıları arama yolunu sabitler |
| **Önemli:** Kümenin ilk yöneticisine üye yapılan rol şema özetinde görünmüyordu | Üyelik ve parametre izinleri özete girdi |
| Okunamayan atamalar onayla geçebiliyordu; bozuk kayıtların bazı türleri yeniden şifrelemeyi durduruyordu | İkisi de kapatıldı |

*Son dar kontrol (aynı gün):* Satır kaybı ve rol bulguları kapandı. Arama yolu bulgusunun ise dört başka yolu çıktı: yönetici bağlantısı, migration rolüne ait nesneleri okuyunca o rolün kodu tam yetkiyle çalışabiliyordu. Üretimi etkileyen üçü kapatıldı: dbmate'in sürüm kaydı artık migration rolünün kendi bağlantısıyla okunur ve `deployment` şeması yöneticiye ait değilse dağıtım durur. Dördüncüsü (özel veri türü) yalnız denetim veritabanını ilgilendirir. **Ürün kuralı:** denetim, üretimden ayrı ve tek kullanımlık bir PostgreSQL sunucusunda yapılır (deneyde aynı yerel sunucudaydı; **NOT TESTED**). Bu son düzeltmeler test ve bozma denemesiyle sınandı, ayrıca incelenmedi.

Ürün kuralı: veritabanının sahibi migration rolü olmamalı; migration rolüne yalnız gereken haklar verilmelidir (deneyde sahip odur, bu yüzden yukarıdaki yol vardı; **NOT TESTED**).

Bilinen davranış: `transaction:false` bir dosya yarıda kesilirse dağıtım "şema sürüklenmesi" diyerek durur. Yarım kalan etki elle kaldırılır (ör. geçersiz indeks), sonra aynı sürüm yeniden çalıştırılır.

**dbmate'in kendi yıkıcı değişiklik tespiti (V5) FAIL olarak kalır.**

<a id="migration-araclari"></a>
*Migration araçları (15 Aralık 2026; resmî sayfalar doğrudan açıldı; "belirtilmiyor" = okunan sayfada yok):*

| Konu | dbmate 2.39.0 | Atlas 1.4 | Flyway 13 | Liquibase 5.0 |
|---|---|---|---|---|
| Lisans | MIT; ücretli sürüm yok | Community derlemesi Apache-2.0. Standart ikili ticari sözleşmeyle; Pro koltuk başı 9 $/ay | Depo Apache-2.0; Redgate Community ücretsiz ("bireysel geliştirici ve eğitim" diye tanıtılıyor; ticari koşul okunan sayfada yok), Enterprise ücretli | 5.0'dan itibaren FSL: rakip ürün dışında serbest, iki yıl sonra Apache-2.0. Secure ücretli |
| PostgreSQL 18 | Belirtilmiyor; bizde çalıştı | Belirtilmiyor | Resmî listede | Okunan sayfalarda sürüm yok |
| Yıkıcı değişiklik tespiti | Yok (deneyde FAIL) | `migrate lint`; Pro veya hesap girişi gerekiyor, Community'de yok | Enterprise (policy-as-code) | Secure (policy checks) |
| Sürüklenme tespiti | Yok | Pro | Enterprise ("advanced") | Secure |
| RLS, rol, GRANT, SECURITY DEFINER | Düz SQL: PostgreSQL ne destekliyorsa | Düz SQL migration'da çalışır; şema modelinde RLS ve roller Pro | Düz SQL | Düz SQL |
| İşlem dışı migration | `transaction:false` (dosya başına tek ifade; ölçüldü) | `atlas:txmode none` | Otomatik algılar; `executeInTransaction`, `mixed` | Öznitelik var (sayfası açılmadı) |
| Kilit | `--migration-lock`, oturum kilidi; işlem kipli PgBouncer'da tutulmaz | Danışma kilidi, 10 sn | Sayfası açılmadı | Kilit tablosu; temiz kapanmazsa `release-locks` gerekir |
| Başarısızlıktan sonra | İşlem geri alınır; işlem dışında elle onarım | `migrate down` Pro | `repair`; `undo` Enterprise | Geri alma komutları (sayfası açılmadı) |
| Kesintisiz geçiş | İddia yok | Pazarlama ifadesi; sınır yazılmıyor | Belirtilmiyor | Belirtilmiyor |
| Çalışma ortamı, hesap | Go ikilisi; hesap yok | Go; Pro için hesap | Java | Java |

**Sonuç:** Ücretsiz sürümlerin hiçbiri bize gereken üç şeyi (yıkıcı değişiklik, sürüklenme, güvenlik nesnesi denetimi) vermiyor; hepsi ücretli katmanda. Flyway ve Liquibase ayrıca Java çalışma ortamı getiriyor. dbmate'e göre somut teknik avantaj bulunmadığı için kurulmadılar. dbmate küçük bir çalıştırıcıdır ve dosyalar düz SQL'dir: araç değişirse yalnız işaret satırları ve sürüm tablosu dönüştürülür.

**Kendi denetimimizin maliyeti:** ağaç denetimi 229, anlık görüntü ve onay yaklaşık 165, çalıştırıcı 100, dağıtım adımı 130 satır. PostgreSQL ana sürüm yükseltmesinde ayrıştırıcı paketi ve testler birlikte yükseltilir.

<a id="migration-guvenlik-modeli"></a>
*Kalıcı migration güvenlik modeli (18 Aralık 2026'da [D-046](../DECISION-REGISTER.md#onaylı-kararlar) ile kararlaştı; araçtan bağımsız):*

| # | Katman | Deneydeki durumu | Ürün aşaması |
|---|---|---|---|
| 1 | Sözdizimi: PostgreSQL'in kendi ayrıştırıcısı | PASS | İlk migration'dan önce |
| 2 | Bilinmeyeni varsayılan ret | PASS | İlk migration'dan önce |
| 3 | Riskli işlemi türüne göre, dosya özetine bağlı onay | PASS | İlk migration'dan önce |
| 4 | Dolu gölge veritabanında önceden uygulama; imzanın ön koşulu | PASS (sentetik veri) | İlk migration'dan önce |
| 5 | Önce ve sonra katalog ve veri karşılaştırması | PASS | İlk migration'dan önce |
| 6 | Finansal değişmezler (altın referans) | Altın referans mimari denemede; migration kapısına bağlanmadı (NOT TESTED) | Faz 1 |
| 7 | RLS, rol, yetki ve fonksiyonların korunması | PASS | İlk migration'dan önce |
| 8 | Tek uygulayan (kilit) ve `lock_timeout` | PASS | İlk migration'dan önce |
| 9 | Bağımsız inceleme | Süreç kuralı ([AGENTS](../../AGENTS.md#kod-dogrulama)) | Sürekli |
| 10 | İmzalı bildirimle dağıtım, her dosyadan sonra kayıt ve şema denetimi, uygulanan içeriğin kaydı, sürüklenme denetimi, ayrı migration rolü | PASS (yerel) | CI kurulunca. Yerel pilotta aynı betik; üretimde imza anahtarı ve migration parolası yalnız dağıtım işinde |

Sınırlar: Gölge veritabanı üretim verisinin her durumunu kapsamaz. Migration rolünün parolasını ele geçiren kişi denetimi atlayabilir; buna karşı önlem parolanın yalnız dağıtım işinde bulunması ve düzenli sürüklenme denetimidir. Onaylı bir migration'ın kilit süresi ve yavaşlığı bu modelde yalnız zaman aşımıyla sınırlanır.

**Aşamalı geçiş yöntemleri** (kurumların kendi yazıları okundu):

| Yöntem | Kaynağın anlattığı | Bizde ne zaman |
|---|---|---|
| Genişlet–taşı–daralt | [Fowler/Sato, 2014](https://martinfowler.com/bliki/ParallelChange.html): daraltma atlanırsa durum eskisinden kötü olur | Baştan |
| Sütun silmeyi aşamaya bölme | [GitLab](https://docs.gitlab.com/development/database/avoiding_downtime_in_migrations/): üç sürüm (yok say, sil, kuralı kaldır) | Baştan iki adım: önce kodun kullanımı biter, sonra silinir |
| Kısıtı `NOT VALID` ekleyip sonra doğrulama | [PostgreSQL 18](https://www.postgresql.org/docs/18/sql-altertable.html): FK, CHECK ve NOT NULL için; doğrulama daha zayıf kilit alır | Dolu tabloda baştan |
| `CREATE INDEX CONCURRENTLY` | [PostgreSQL 18](https://www.postgresql.org/docs/18/sql-createindex.html): işlem içinde çalışmaz; yarıda kalırsa geçersiz indeks silinip yeniden kurulur | Dolu tabloda baştan (denetim geçersiz indeksi reddediyor) |
| Yönetişim | [GitLab](https://docs.gitlab.com/development/database_review/): yazar etiketler, inceleyen ve bakımcı ayrı; ileri ve geri çıktısı, sorgu planı istenir | Baştan küçük hali: katman 3 ve 9 |
| Toplu arka plan doldurma | [GitLab](https://docs.gitlab.com/development/database/batched_background_migrations/): partiler, otomatik boyut, duraklatma | Ölçülen hacimle; öncesinde iş kuyruğunda küçük parti |
| Çift yazma ve okuma karşılaştırma | [Stripe, 2017](https://stripe.com/blog/online-migrations): yüz milyonlarca kayıtta dört aşama | Depo veya büyük tablo değişiminde |
| Çevrimiçi şema aracı | [gh-ost](https://github.blog/news-insights/company-news/gh-ost-github-s-online-migration-tool-for-mysql/) MySQL içindir; [pgroll](https://github.com/xataio/pgroll) PostgreSQL 14+ | Yalnız ölçülen ihtiyaçla |
| Sürüklenme denetimi | [GitLab](https://docs.gitlab.com/administration/raketasks/maintenance/): şema denetleyici var, otomatik onarım yok | Her dağıtımda (katman 10) |
| İleri yönlü düzeltme, yedekten kurtarma | `down` veriyi geri getirmez | Baştan; gerçek kurtarma tatbikatı T7 |

<a id="veritabani-uretim-kullanimi"></a>
*Üretim kullanımı, lisans ve sürdürülebilirlik* ([standart](../RESEARCH-AND-DECISION-STANDARD.md#uretim-kullanimi)). Erişim 15 Aralık 2026. Aksi yazılmadıkça sayfa veya kamuya açık GitHub kaydı doğrudan okundu; arama özeti kullanılmadı.

| Araç | Bakım ve sürüm | Güvenlik duyuruları | Üretim kullanımı kanıtı ve sınırı |
|---|---|---|---|
| `pg` 8.23.1 | Fiilen tek ana geliştirici (1.855 commit; ikinci kişi 79). MIT | Depoda yayımlanmış duyuru yok. 2017'de [kod çalıştırma açığı](https://node-postgres.com/announcements) duyurulup düzeltildi | Kendi vaka çalışması bulunamadı (kanıt eksikliği). **Risk:** tek kişiye bağımlılık; Kysely sayesinde sürücü değiştirilebilir |
| Kysely 0.29.9 | İki ana geliştirici (741 ve 733 commit); 12 Kasım 2026; 0.30 beta aşamasında. MIT, çalışma zamanı bağımlılığı yok | 5 duyuru (4 yüksek, 1 orta); ikisi MySQL'e, biri MSSQL'e özgü, kalanları JSON yolu kurarken. 0.29.9 hepsinin düzeltildiği sürümlerden sonra. Mart 2026 açığı `Kysely<any>` veya susturulmuş tip hatasıyla ortaya çıkıyor: `any` yasağımızın somut gerekçesi | [Proje sitesi](https://kysely.dev) kullanan projeleri kod bağlantısıyla (ör. Cal.com, Immich) ve açıklamayla (Maersk, 2024) listeliyor. Beyandır; ölçek yok |
| psycopg 3 | Bir ana geliştirici (3.598 commit) ve bir düzenli katkıcı; sponsorlar arasında AWS ve Sentry. **LGPL-3.0** | Depoda duyuru yok | [Resmî site](https://www.psycopg.org/) PostgreSQL 10–18 destekliyor. Ölçekli vaka okunmadı. LGPL: kütüphaneyi değiştirmeden kullanıyoruz; dağıtılan bir ürün olursa yeniden bakılır |
| dbmate 2.39.0 | Son üç sürüm Kasım–Aralık 2026; iki etkin geliştirici. MIT | Yayımlanmış duyuru yok | Kurumsal vaka bulunamadı (kanıt eksikliği) |
| Atlas | Ariga (şirket) | Okunmadı | Üretici vakası: [EliseAI, Haziran 2026](https://atlasgo.io/blog/2026/06/25/case-study-eliseai), 50–60 mühendis, yaklaşık 50 veritabanı |
| Flyway | Redgate (şirket) | Okunmadı | Üretici vakaları yalnız liste sayfasında okundu (Verizon Connect dahil); bağımsız doğrulama yok |
| Liquibase | Şirket; 5.0'da lisans değişikliği ([duyuru, Eylül 2025](https://www.liquibase.com/blog/liquibase-community-for-the-future-fsl)) | Okunmadı | Üretici vakası: [i360](https://www.liquibase.com/case-studies/i360), PostgreSQL uyumlu Aurora'da binlerce veritabanı |
| libpg_query ve `libpg-query` | pganalyze (şirket); 18.1.0, 30 Eylül 2026; BSD-3. Node bağlayıcısında tek ana geliştirici; MIT. Yalnız en yeni PostgreSQL sürümü etkin bakımda | Yüksek: `pg_query_normalize`'da bellek taşması, 18.1.0'da kapandı (Cure53'ten bir araştırmacı bildirdi). Bu işlevi kullanmıyoruz; paketimiz düzeltmeyi içeren 18.6 tabanında | pganalyze'ın kendi ürünü. [Supabase'in dil sunucusu](https://github.com/supabase-community/postgres-language-server) aynı ayrıştırıcıyı kullanıyor. GitLab, sqlc ve Squawk kullanımı okunan sayfalarda doğrulanamadı. Python bağlayıcısı `pglast` GPL-3.0: kullanılmaz, denetim Node'da çalışır |

Bağımsız güvenlik incelemesi bu araçların hiçbiri için bulunamadı. Üretim olayı ve yükseltme deneyimi okunan sayfalarda yok.

## 7. Kaynak kaydı

Erişim: 13 Aralık 2026, GitHub depo sayfaları. Resmî belge sitelerinin çoğu okunmadı; özellik iddiaları seçimden önce belgeden doğrulanır.

| Kaynak | Kanıt sınıfı |
|---|---|
| [node-postgres](https://github.com/brianc/node-postgres), [postgres.js](https://github.com/porsager/postgres), [Kysely](https://github.com/kysely-org/kysely), [Drizzle](https://github.com/drizzle-team/drizzle-orm), [Prisma](https://github.com/prisma/prisma), [PgTyped](https://github.com/adelsz/pgtyped), [Knex](https://github.com/knex/knex), [TypeORM](https://github.com/typeorm/typeorm), [MikroORM](https://github.com/mikro-orm/mikro-orm), [Slonik](https://github.com/gajus/slonik) | Kaynak kod / proje belgesi |
| npm kayıt defteri (`npm view`, 13 Aralık 2026): `pg`, `postgres`, `kysely`, `kysely-postgres-js`, `dbmate` sürüm ve lisansları | Resmî kayıt (paket meta verisi) |
| [Atlas community edition](https://atlasgo.io/community-edition), [Atlas sürüm notları](https://github.com/ariga/atlas/releases/latest), [dbmate sürümü](https://github.com/amacneil/dbmate/releases/latest) | Resmî teknik belge |
| [dbmate](https://github.com/amacneil/dbmate), [Atlas](https://github.com/ariga/atlas), [Flyway](https://github.com/flyway/flyway), [graphile-migrate](https://github.com/graphile/migrate), [Liquibase](https://github.com/liquibase/liquibase) | Kaynak kod / proje belgesi |

## Güncelleme geçmişi

| Tarih | Değişiklik |
|---|---|
| 13 Aralık 2026 | Not açıldı; deney protokolü sabitlendi; sürüm ve lisanslar kayıt defterinden doğrulandı; Atlas lisans bulgusu |
| 15 Aralık 2026 | İkinci ve üçüncü tur; Kysely + `pg` kabulü (D-038); libpg_query deneyi; araç karşılaştırması resmî sayfalardan; kalıcı güvenlik modeli önerisi |
| 15 Aralık 2026 | İkinci bağımsız inceleme: 2 önemli, 6 küçük bulgu kapatıldı; üçüncü, dar inceleme: 3 önemli bulgu kapatıldı; doldurulmuş tablolarla denetim imzanın ön koşulu oldu |
| 18 Aralık 2026 | Migration aracı, denetim ve imzalı dağıtım kararı (D-046) bağlandı |
