# İş kuyruğu karşılaştırması (İP-2)

**Durum (6 Aralık 2026): ölçütler (a)–(f) sınandı; üç bağımsız inceleme yapıldı, bulgular düzeltildi; (d) 13 koşunun 12'sinde karşılandı.** Kanıt düzeyi: *sentetik testte geçti* ve *yerel ölçüm* (tek dizüstü bilgisayar, Docker). Ölçütler: [ARCHITECTURE-HYPOTHESES İP-2](../../../../docs/ARCHITECTURE-HYPOTHESES.md#deneme-kapanis), karar çerçevesi [D-028](../../../../docs/DECISION-REGISTER.md#onaylı-kararlar). Teslim katmanı seçimi kullanıcı onayı bekliyor.

## Ortam

- Ayrı veritabanı kapsayıcısı: `docker compose --env-file .env up -d --wait queue-postgres` (port 5433, imaj `ghcr.io/pgmq/pg18-pgmq:v1.13.2`, PostgreSQL 18.7 + pgmq 1.13.2, PostgreSQL lisansı). Yalnız sentetik veri; gerçek mağaza verisinin olduğu 5432'ye bağlanmaz. Testler her seferinde `queue_test_*` adlı geçici veritabanını baştan kurar.
- pg-boss 12.41.0 (MIT), `pnpm install` ile.
- Python işçisi `workers/compute` içinde (`uv`); bağlantı adresi IPv4'e sabitlenir (Windows'ta libpq `localhost` için önce IPv6'yı deneyip zaman aşımına kadar bekliyordu).

## Yapı

| Dosya | İş |
|---|---|
| `migrations/001_job.*.sql` | Bizim iş tablomuz (D-028): kiracı, mağaza, iş türü, tekrar önleme anahtarı, durum, deneme sayısı/bütçesi, sahiplik süresi ve belirteci, yaşam sinyali, checkpoint, son alım zamanı |
| `sql/*.sql` | TS ve Python'un **aynen** kullandığı iş deyimleri: enqueue, start, claim-fair, heartbeat, complete, fail, reap |
| `src/job-store.ts`, `src/worker.ts` | İş sözleşmesi işlemleri ve ortak işçi adımı (alım → iş → sonuç ve teslim mesajı tek işlemde) |
| `src/delivery/` | Teslim katmanı arayüzü ve üç aday: `thin.ts` (ince katman, `SKIP LOCKED` + kiracı adaleti), `pgmq.ts`, `pgboss.ts` |
| `../../contracts/job.schema.json` | Başlatılmış iş kaydının sözleşmesi; TS (`src/generated/job.ts`) ve Python (`spike_compute/generated/job.py`) tipleri buradan üretilir |
| `src/measure.ts` | (d) adalet ve (e) tablo şişmesi ölçümleri |

Teslim katmanı yalnız "sıradaki iş kimliği"ni verir; iş durumu, deneme sayısı ve sahiplik iş tablosundadır. pgmq/pg-boss mesajı yalnız sahiplik hâlâ işçideyse, iş tablosundaki sonuçla aynı işlemde silinir/tamamlanır; böylece süresi dolup kuyruğa dönen iş mesajsız kalmaz. Sahiplik her alımda üretilen rastgele belirteçle korunur (aynı adlı iki işçi birbirinin işini tamamlayamaz).

## Testler

```
cd services/queue
node --env-file=../../.env --test test/job-contract.test.ts   # 21 test — 7 test × 3 aday: (a), tekrar önleme (eşzamanlı dahil), (c), sahiplik belirteci, deneme sınırı, yaşam sinyali
node --env-file=../../.env --test test/fairness.test.ts       # 4 test — ince katman: işletmeler arası sıra, 8 eşzamanlı alım, yeniden denemelerin hizmet sayılması, iş koruma
node --env-file=../../.env --test test/python-worker.test.ts  # 2 test — (b) TS'nin eklediği işi Python işçisi alıp tamamlar (ince katman ve pgmq)
cd ../ingest
node --env-file=../../.env --test test/tx-concurrency.test.ts # 3 test — (f) eşit zaman damgası kuralı, üçlü eşitlik, iki bağlantıyla eşzamanlı yazma
```

Ölçümler: `node --env-file=../../.env src/measure.ts fairness <thin|thin-fifo|pgmq|pgboss|pgboss-cap2>` ve `... bloat <aday>`; `MEASURE_ANALYZE=1` ekleme sonrasında `ANALYZE` çalıştırır. `thin-fifo` yalnız karşılaştırma tabanıdır (aynı tablo, adaletsiz sıra).

## Sonuçlar

Ortam: Intel i7-11800H (16 iş parçacığı), 16 GB RAM, Windows 10 + Docker Desktop, Node 24.13, PostgreSQL 18.7, 8 işçi. Sayılar karşılaştırma içindir, kapasite garantisi değildir (D-005). Kabul kriterleri değiştirilmedi.

**Ölçüt durumu**

| Ölçüt | İnce katman | pgmq | pg-boss |
|---|---|---|---|
| (a) iş, veriyle aynı işlemde; geri alınınca iş ve mesaj yok | Geçti | Geçti | Geçti (`db` seçeneği) |
| (b) Python işçisi işi alıp tamamlar | Geçti | Geçti | **Sınanmadı.** Resmî Python istemcisi yok; Python ancak ek bir erişim katmanıyla bağlanabilir (aşağıda) |
| (c) çöken işçinin işi süre dolunca yeniden alınır; eski sahibin geç işlemi reddedilir | Geçti | Geçti | Geçti (süre dolumu yalnız supervise turunda fark edilir) |
| (d) adil sıra, p95 < büyük kuyruğun boşalma süresinin %10'u | **13 koşunun 12'sinde geçti, 1'inde kaldı** (aşağıda) | **Kaldı** (FIFO) | **Kaldı** (FIFO); işletme sınırı 2 ile geçiyor ama boşta işçi bırakıyor |
| (e) 100.000 iş sonrası şişme ve temizlik | Ölçüldü | Ölçüldü | Ölçüldü |
| (f) gerçek eşzamanlılık, eşit zaman damgası | Geçti (veri çekme tarafında, adaydan bağımsız) | | |

**(d) Adalet:** 1 büyük işletme (10.000 iş, önce eklendi) + 50 küçük işletme (20'şer), iş başına 10 ms.

| Aday | Toplam süre | Küçüklerin bekleme p50 / p95 | Son küçük işletmenin ilk işi | p95 / büyük kuyruğun boşalması |
|---|---|---|---|---|
| İnce katman, son kod, ilk 3 koşu | 42,1 / 42,3 / 48,0 sn | 2,0 / 3,8 · 2,0 / 3,8 · 7,6 / 9,4 sn | 0,21 / 0,22 / 0,88 sn | %9,0 / %9,0 / **%19,6** |
| İnce katman, son kod, 5 tekrar | 41,1–42,6 sn | 1,9–2,5 / 3,7–4,2 sn | 0,21 / 0,21 / **0,93** / 0,21 / 0,22 sn | %9,2 / %9,1 / %9,9 / %8,8 / %9,1 |
| İnce katman, ekleme sonrası `ANALYZE`, 5 koşu | 39,9–42,5 sn | 1,7–2,0 / 3,2–3,9 sn | 0,21–0,24 sn | %9,3 / %8,9 / %8,9 / %9,4 / %8,2 |
| pgmq | 44,0 sn | 41,9 / 43,6 sn | 43,7 sn | %109 |
| pg-boss | 41,6 sn | 39,5 / 41,2 sn | 41,3 sn | %109,5 |
| pg-boss, işletme başına en çok 2 iş | 193,2 sn | 5,5 / 9,6 sn | 8,9 sn | %5 (toplam süre 4,7 kat) |
| Karşılaştırma tabanı: aynı tablo, adaletsiz sıra | 39,0 sn | 36,9 / 38,6 sn | 38,7 sn | %110 |

- **Kriter sonucu:** son kodla 13 koşunun 12'sinde %10'un altında, 1 koşuda %19,6 ile kaldı. "Bütün kriterler karşılandı" denemez.
- **Başarısız koşunun nedeni kanıtlanmadı.** Ortak iz: küçük işletmelerin ilk işi 0,2 yerine 0,9 sn'de başladı (`ANALYZE` olmadan 8 koşunun 2'sinde). Her koşuda tablo yeniden kuruluyor ve 11.000 iş toplu ekleniyor; PostgreSQL istatistiklerinin henüz toplanmamış olması olası bir açıklamadır. Ekleme sonrası `ANALYZE` ile yapılan 5 koşunun hepsi geçti ve hiçbirinde yavaş başlangıç olmadı. Bu bir ilişkidir; yavaş koşunun sorgu planı kaydedilmediği için neden kesinleşmedi. `ANALYZE` ölçüm yöntemine bir eklemedir (`MEASURE_ANALYZE=1`), kriter değişikliği değildir.
- **Eşiğin ölçüm yöntemiyle ilişkisi (kriter değiştirilmedi):** iş süreleri eşitken küçük işletmelerin işi bütün işin %9,1'idir; boşta işçi bırakmayan her adil sırada p95 oranı doğal olarak bu civarda çıkar. %10 eşiği yaklaşık 1 puanlık pay bırakır ve gürültüye karşı kırılgandır. Kriterin yeniden yazılıp yazılmayacağı (ör. ilk işin başlama süresi, N koşunun tamamı) kullanıcı kararıdır.

**(e) 100.000 iş, 1.000 işletme, iş süresi 0** (ekleme, her biri ayrı deyimle 1.000'lik işlemlerde):

| Aday | Ekleme | İşleme hızı | İş tablosu: ekleme sonrası → işleme sonrası (ölü satır) → VACUUM → bitenler silinince | Teslim katmanının kendi tablosu |
|---|---|---|---|---|
| İnce katman (son kod) | 78 sn | 243 iş/sn | 15 MB → 27 MB (7.974; otomatik temizlik araya girdi) → 27 MB (0) → 13 MB | yok |
| pgmq | 149 sn | 716 iş/sn | 15 MB → 26 MB (71.557) → 26 MB (0) → 13 MB | `pgmq.q_jobs` 14,7 MB, 70.983 ölü satır (otomatik temizliğe kaldı) |
| pg-boss | 216 sn | 891 iş/sn | 15 MB → 27 MB (112.748) → 27 MB (0) → 14 MB | `pgboss.job_common` 33 MB; tamamlanan 99.996 işi saklama süresince tutuyor, 110.254 ölü satır |
| Karşılaştırma tabanı: aynı tablo, adaletsiz sıra, yalnız bekleyen işler dizini | 77 sn | **1.376 iş/sn** | 15 MB → 27 MB | yok |

VACUUM her adayda 0,2 sn'nin altında sürdü; silinen yer işletim sistemine dönmez, tablo içinde yeniden kullanılır. **Hız farkının kaynağı adil alım sorgusudur, kuyruk mekanizması değil:** aynı tablo adaletsiz sırayla saniyede 1.376 iş işledi (pgmq ve pg-boss'tan hızlı); ilk denemede bu dizin olmadan 318 iş/sn çıktı, çünkü biten işler aynı tabloda kaldığı için sırayla alım onların üzerinden geçiyordu. Adil sorgu her alımda bekleyen işleri tarıyor; ölçekte işletme düzeyinde zamanlama tablosu gerekir (Bilinen sınırlar).

**Ölçülmeyenler ve kanıt düzeyleri**

- **pgmq + bizim adalet katmanımız:** ölçülmedi. Tasarım gerekçesi: pgmq mesajları geliş sırasıyla verir; adalet için ya işletme başına kuyruk (pgmq her kuyruk için iki tablo açar: `q_<ad>`, `a_<ad>` — denemede doğrulandı; 10.000 işletme 20.000 tablo demektir) ya da öndeki mesajları okuyup geri bırakan seçici okuma gerekir. Adaleti yapan katman işi zaten iş tablosundan seçeceği için pgmq'ya yalnız mesaj taşıma kalır. Hız avantajının korunup korunmayacağı bilinmiyor; yukarıdaki karşılaştırma tabanı, maliyetin adalet hesabında olduğunu gösteriyor.
- **pg-boss ve Python:** resmî Python istemcisi yok; bu "Python ile kullanılamaz" demek değildir. Belgede iki yol var, ikisi de sınanmadı: (1) iç tablolar üzerinden SQL — "işlevlerin çoğu" desteklenir, ama tablolar *iç tablo* olarak tanımlı, kararlılık güvencesi yazılı değil, iş alma (fetch) SQL ile tarif edilmemiş ([job table](https://pgboss.io/sql/job-table), [queue functions](https://pgboss.io/sql/queue-functions)); (2) ayrı paket olan HTTP proxy (`@pg-boss/proxy`, ayrı Node servisi; send/fetch/complete/fail; kimlik doğrulama isteğe bağlı; varsayılan modda iş denetimi kapalı) ([proxy](https://pgboss.io/proxy)). Belgede işin, Python işçisinin yazdığı veriyle aynı veritabanı işleminde tamamlanmasına dair bir yol yok; bu yalnız Node'da `db` seçeneğiyle var ([adapters](https://pgboss.io/api/adapters)).
- **BullMQ v6 (PostgreSQL):** kurulmadı, sınanmadı; değerlendirme resmî belge ve kaynak kod incelemesine dayanır (6 Aralık 2026). Python ve TypeScript desteği var; işin uygulamanın kendi işleminde oluşturulması belgede yok (kaynak kodda kısa aramada da görülmedi, kesin değil); işletmeler arası sıra (groups) yalnız ücretli BullMQ Pro'da ve PostgreSQL ile çalıştığı yazılı değil; PostgreSQL desteği Temmuz 2026'dan beri var ([rehber](https://docs.bullmq.io/guide/postgresql), [Python](https://docs.bullmq.io/python/introduction), [Pro groups](https://docs.bullmq.io/bullmq-pro/groups/)).

**Değerlendirme (öneri, karar değil; seçim kullanıcı onayı bekliyor):** (a)–(c)'yi ince katman ve pgmq karşıladı; pg-boss (a) ve (c)'yi karşıladı, (b) sınanmadı. (d)'yi sınanan adaylar içinde yalnız ince katman karşıladı (13 koşunun 12'sinde). İP-2 kuralına göre ("(a)–(d)'yi en az kodla karşılayan seçilir") öneri ince katmandır; bedeli tekrar zamanlama, temizlik, ölçekte zamanlama tablosu ve aşağıdaki ortak iş sözleşmesi özelliklerinin bakımının bize kalmasıdır. pg-boss bu özelliklerin bir kısmını (öncelik, zamanlama, iş bağımlılığı) hazır sunar; bu, bakım yükü karşılaştırmasında onun lehinedir.

**Ortak iş sözleşmesinde henüz olmayan özellikler** (İP-2 kriterlerinde yoktu; veri aktarımı, finansal hesap, raporlama, bilimsel model, simülasyon, optimizasyon ve Ar-Ge işlerinin hepsi için gereklidir; kayıt: [T1](../../../../docs/wiki/01_Project/Open_Questions.md#teknik-belirsizlikler)): iş türüne ve işçi yeteneğine göre alım (şu an Python işçisi bir veri aktarımı işini de alabilir), öncelik, işletme ve iş türü başına eşzamanlılık sınırı, çalışan işin iptali (durum tabloda var, işlem yok), çok adımlı işler (ADR'de iş akışı motoru tetiği), ölçeklenebilir zamanlama.

## Bilinen sınırlar

- **İnce katmanın alım maliyeti:** `claim-fair.sql` her alımda bekleyen (vadesi gelmiş) işleri tarar ve bekleyen işi olan her işletme için çalışan iş sayısı ve son alım zamanı bakar; en iyi 64 işletmeden en çok 16'şar aday alır. İşletme ve bekleyen iş sayısı çok büyüdüğünde (binlerce işletme, yüz binlerce bekleyen iş) her alım pahalanır; ölçekte işletme düzeyinde bir zamanlama tablosu gerekir. Kapasite ölçümü D-005 kapsamındadır, İP-2'nin değil.
- **Eşzamanlılık sınırı:** aynı anda 64'ten fazla işçi alım yaparsa veya tek işletmeye 16'dan fazla işçi düşerse, adayları kaybeden işçi boş döner ve kısa bekleyip yeniden dener (doğruluk değil, verim kaybı).
- **pg-boss:** süresi dolan işi yalnız "supervise" turu fark eder (varsayılan 60 sn, testte 1 sn) → çöken işçinin işi en geç sahiplik süresi + bir tur sonra yeniden dağıtılır. `retryLimit` (1000) her süre dolumunda harcanır; çok uzun süren işlerde mesaj kalıcı başarısız olabilir (ürün kodunda mesajı olmayan bekleyen işleri yeniden gönderen bir tarama gerekir). `startAfter` istemci saatini kullanır. Resmî Python istemcisi yok; Python iç tablolar üzerinden SQL veya ayrı HTTP proxy ile bağlanabilir (ikisi de sınanmadı; işle aynı veritabanı işleminde tamamlama yalnız Node'da). Tamamlanan işlerin kopyasını kendi tablosunda saklama süresi boyunca tutar.
- **pgmq:** görünürlük süresi yaşam sinyaliyle uzatılmaz; uzun işlerin mesajı tekrar görünür ve alım denemelerini harcar (ürün kodunda yaşam sinyalinde `pgmq.set_vt` gerekir).
- **Tekrar önleme yeniden denemesi** READ COMMITTED yalıtımına dayanır; daha sıkı yalıtımda çakışma işlem düzeyinde yeniden denenmelidir.
- **Saat kuralı (T16 (2)):** gözlem anı işçinin saatinden gelir; işçiler arası saat farkı varsa farkın içindeki sıralama belirsizdir. Ürün kodu için öneri: gözlem anı yanıt alınır alınmaz tek bir saat kaynağından (veritabanı sunucusu) okunur; kaynak sürümü (`updatedAt`) olan kayıtlarda o önceliklidir. Eşit gözlem anında ham kayıt kimliği belirleyicidir; aynı yanıt gövdesi tekrar gelince eski ham kayıt yeniden kullanıldığı için bu kimlik varış sırasını göstermez (belirlenimli ama "son gelen kazanır" değildir).
- **Dağıtım sırasında karışık sürüm:** eski bir süreç `ensureTxSchema` çalıştırırsa dar benzersizlik dizinini yeniden kurar; ürün kodunda şema değişikliği sıralı ve geri alınabilir göçlerle yapılır (kod düzeni kuralı).
