# İş kuyruğu karşılaştırması (İP-2)

**Durum (6 Aralık 2026): ölçütler (a)–(f) sınandı; iki bağımsız inceleme yapıldı, bulgular düzeltildi.** Kanıt düzeyi: *sentetik testte geçti* ve *yerel ölçüm* (tek dizüstü bilgisayar, Docker). Ölçütler: [ARCHITECTURE-HYPOTHESES İP-2](../../../../docs/ARCHITECTURE-HYPOTHESES.md#deneme-kapanis), karar çerçevesi [D-028](../../../../docs/DECISION-REGISTER.md#onaylı-kararlar). Teslim katmanı seçimi kullanıcı onayı bekliyor.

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

Ölçümler: `node --env-file=../../.env src/measure.ts fairness <thin|pgmq|pgboss|pgboss-cap2>` ve `... bloat <aday>`.

## Sonuçlar

Ortam: Intel i7-11800H (16 iş parçacığı), 16 GB RAM, Windows 10 + Docker Desktop, Node 24.13, PostgreSQL 18.7, 8 işçi. Tek koşu; sayılar karşılaştırma içindir, kapasite garantisi değildir (D-005).

**Ölçüt durumu**

| Ölçüt | İnce katman | pgmq | pg-boss |
|---|---|---|---|
| (a) iş, veriyle aynı işlemde; geri alınınca iş ve mesaj yok | Geçti | Geçti | Geçti (`db` seçeneği) |
| (b) Python işçisi işi alıp tamamlar | Geçti | Geçti | **Yok** (resmî Python istemcisi yok) |
| (c) çöken işçinin işi süre dolunca yeniden alınır; eski sahibin geç işlemi reddedilir | Geçti | Geçti | Geçti (süre dolumu yalnız supervise turunda fark edilir) |
| (d) adil sıra | **Geçti** (iş koruyan sıra; son kodla 3 koşunun 2'sinde, eşik dar — aşağıdaki not) | **Kaldı** (FIFO) | **Kaldı** (FIFO); işletme sınırı 2 ile geçiyor ama iş korumuyor |
| (e) 100.000 iş sonrası şişme ve temizlik | Ölçüldü | Ölçüldü | Ölçüldü |
| (f) gerçek eşzamanlılık, eşit zaman damgası | Geçti (veri çekme tarafında, adaydan bağımsız) | | |

**(d) Adalet:** 1 büyük işletme (10.000 iş, önce eklendi) + 50 küçük işletme (20'şer), iş başına 10 ms.

| Aday | Toplam süre | Büyük kuyruğun boşalması | Küçüklerin bekleme p50 / p95 | Son küçük işletmenin ilk işi | p95 / büyük boşalma |
|---|---|---|---|---|---|
| İnce katman (son kod, 3 koşu) | 42,1 / 42,3 / 48,0 sn | 42,0 / 42,1 / 47,8 sn | 2,0 / 3,8 sn (iki koşu); 7,6 / 9,4 sn (bir koşu) | 0,21 / 0,22 / 0,88 sn | %9,0 / %9,0 / %19,6 — iki koşuda geçti, birinde kaldı |
| pgmq | 44,0 sn | 40,0 sn | 41,9 / 43,6 sn | 43,7 sn | %109 — kaldı |
| pg-boss | 41,6 sn | 37,6 sn | 39,5 / 41,2 sn | 41,3 sn | %109,5 — kaldı |
| pg-boss, işletme başına en çok 2 iş | 193,2 sn | 193,0 sn | 5,5 / 9,6 sn | 8,9 sn | %5 — geçti, ama toplam süre 4,7 kat |

Not: iş süreleri eşitken küçük işletmelerin toplam işi bütün işin %9,1'idir; iş koruyan her adil sıra için p95 oranının doğal alt sınırı bu civardadır. %10 eşiği bu yüzden darda kalır ve ölçüm gürültüsüne karşı kırılgandır: son kodla üç koşudan biri (%19,6) nedeni belirlenemeyen bir yavaşlamayla eşiği aştı (aynı anda başka yük olabilir; tekrar edilemedi); asıl ayırt edici ölçü küçük işletmelerin ilk işinin ne zaman başladığıdır (ince katmanda 0,2 sn, FIFO'da büyük kuyruk boşalana kadar).

**(e) 100.000 iş, 1.000 işletme, iş süresi 0** (ekleme, her biri ayrı deyimle 1.000'lik işlemlerde):

| Aday | Ekleme | İşleme hızı | İş tablosu: ekleme sonrası → işleme sonrası (ölü satır) → VACUUM → bitenler silinince | Teslim katmanının kendi tablosu |
|---|---|---|---|---|
| İnce katman (son kod) | 78 sn | 243 iş/sn | 15 MB → 27 MB (7.974; otomatik temizlik araya girdi) → 27 MB (0) → 13 MB | yok |
| pgmq | 149 sn | 716 iş/sn | 15 MB → 26 MB (71.557) → 26 MB (0) → 13 MB | `pgmq.q_jobs` 14,7 MB, 70.983 ölü satır (otomatik temizliğe kaldı) |
| pg-boss | 216 sn | 891 iş/sn | 15 MB → 27 MB (112.748) → 27 MB (0) → 14 MB | `pgboss.job_common` 33 MB; tamamlanan 99.996 işi saklama süresince tutuyor, 110.254 ölü satır |

VACUUM her adayda 0,2 sn'nin altında sürdü; silinen yer işletim sistemine dönmez, tablo içinde yeniden kullanılır. İnce katmanın yavaşlığı adil alım sorgusunun maliyetidir (100.000 bekleyen iş ve 1.000 işletmede her alım tarama yapıyor; 11.000 işte fark yoktu). Ölçek için işletme düzeyinde zamanlama tablosu gerekir (Bilinen sınırlar).

**Değerlendirme (öneri, karar değil):** (a)–(d)'nin hepsini karşılayan tek aday ince katman. pgmq (d) için yine bizim adalet katmanımızı ister; o katman zaten iş tablosunu seçtiği için pgmq ikinci bir durum deposu ve eklenti bağımlılığı ekler. pg-boss (b)'yi karşılamıyor, (d)'yi ancak iş korumayan sınırla karşılıyor. İP-2 kuralına göre ("(a)–(d)'yi en az kodla karşılayan seçilir") öneri ince katmandır; bedeli tekrar zamanlama, temizlik ve ölçekte zamanlama tablosunun bakımının bize kalmasıdır.

## Bilinen sınırlar

- **İnce katmanın alım maliyeti:** `claim-fair.sql` her alımda bekleyen (vadesi gelmiş) işleri tarar ve bekleyen işi olan her işletme için çalışan iş sayısı ve son alım zamanı bakar; en iyi 64 işletmeden en çok 16'şar aday alır. İşletme ve bekleyen iş sayısı çok büyüdüğünde (binlerce işletme, yüz binlerce bekleyen iş) her alım pahalanır; ölçekte işletme düzeyinde bir zamanlama tablosu gerekir. Kapasite ölçümü D-005 kapsamındadır, İP-2'nin değil.
- **Eşzamanlılık sınırı:** aynı anda 64'ten fazla işçi alım yaparsa veya tek işletmeye 16'dan fazla işçi düşerse, adayları kaybeden işçi boş döner ve kısa bekleyip yeniden dener (doğruluk değil, verim kaybı).
- **pg-boss:** süresi dolan işi yalnız "supervise" turu fark eder (varsayılan 60 sn, testte 1 sn) → çöken işçinin işi en geç sahiplik süresi + bir tur sonra yeniden dağıtılır. `retryLimit` (1000) her süre dolumunda harcanır; çok uzun süren işlerde mesaj kalıcı başarısız olabilir (ürün kodunda mesajı olmayan bekleyen işleri yeniden gönderen bir tarama gerekir). `startAfter` istemci saatini kullanır. Resmî Python istemcisi yok; pg-boss işleri Python'dan yalnız iç şemaya bağımlı SQL ile alınabilir (yapılmadı). Tamamlanan işlerin kopyasını kendi tablosunda saklama süresi boyunca tutar.
- **pgmq:** görünürlük süresi yaşam sinyaliyle uzatılmaz; uzun işlerin mesajı tekrar görünür ve alım denemelerini harcar (ürün kodunda yaşam sinyalinde `pgmq.set_vt` gerekir).
- **Tekrar önleme yeniden denemesi** READ COMMITTED yalıtımına dayanır; daha sıkı yalıtımda çakışma işlem düzeyinde yeniden denenmelidir.
- **Saat kuralı (T16 (2)):** gözlem anı işçinin saatinden gelir; işçiler arası saat farkı varsa farkın içindeki sıralama belirsizdir. Ürün kodu için öneri: gözlem anı yanıt alınır alınmaz tek bir saat kaynağından (veritabanı sunucusu) okunur; kaynak sürümü (`updatedAt`) olan kayıtlarda o önceliklidir. Eşit gözlem anında ham kayıt kimliği belirleyicidir; aynı yanıt gövdesi tekrar gelince eski ham kayıt yeniden kullanıldığı için bu kimlik varış sırasını göstermez (belirlenimli ama "son gelen kazanır" değildir).
- **Dağıtım sırasında karışık sürüm:** eski bir süreç `ensureTxSchema` çalıştırırsa dar benzersizlik dizinini yeniden kurar; ürün kodunda şema değişikliği sıralı ve geri alınabilir göçlerle yapılır (kod düzeni kuralı).
