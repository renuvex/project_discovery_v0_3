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
