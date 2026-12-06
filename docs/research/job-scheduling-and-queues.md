# İş zamanlama ve kuyruklar

[Bilgi kütüphanesi](../INDEX.md#bilgi-kutuphanesi) · [Araştırma ve karar standardı](../RESEARCH-AND-DECISION-STANDARD.md) · [İş kuyruğu ADR'si](../ARCHITECTURE-HYPOTHESES.md#adr-is-kuyrugu)

> **Belge kartı** · Durum: araştırma notu ([sözlük](../INDEX.md#belge-durumu)); karar değildir · Son güncelleme: 6 Aralık 2026 · Araştırma derinliği: tam

## 1. Problem ve kullanım alanları

Uzun süren, kesilebilen ve tekrar edilebilen arka plan işlerini güvenilir ve işletmeler arasında adil biçimde işçilere dağıtmak. Kullanım alanları: sağlayıcı veri aktarımı, finansal yeniden hesaplama, raporlama, bilimsel model, simülasyon, optimizasyon, Ar-Ge ve dışa aktarım. Yüksek hacimli olay akışı bu problemin dışındadır ([ADR ayrım tablosu](../ARCHITECTURE-HYPOTHESES.md#adr-is-kuyrugu)).

Bağlı kararlar: [D-028](../DECISION-REGISTER.md#onaylı-kararlar) (iş durumu PostgreSQL'de bizim sözleşmemiz), [D-033](../DECISION-REGISTER.md#onaylı-kararlar) (Faz 1 teslim katmanı ince `SKIP LOCKED`). Kabul kriterleri: [İP-2](../ARCHITECTURE-HYPOTHESES.md#deneme-kapanis).

## 2. Teorik temel

Bu bölüm henüz kaynak okunarak yazılmadı. İlgili olduğu bilinen konular ve okunacak aday kaynaklar (hepsi **okunmadı**; kanıt olarak kullanılmadı):

- Adil kuyruklama ve ağırlıklı adil paylaşım (ağ trafiği için geliştirilen "fair queuing" yöntemleri): iş sayısına göre sıra ile işlem süresine göre pay arasındaki farkın kuramsal temeli.
- Çok kaynaklı adil paylaşım (CPU, bellek, GPU birlikte; ör. "dominant resource fairness"): kaynak isteğine göre zamanlamanın temeli.
- Toplu iş zamanlamada yer ayırma ve boşluk doldurma (backfilling): büyük işlerin aç kalmaması ile küçük işlerin boş kaynağı kullanması.
- Kilit çekişmesi ve "en az bir kez" teslim altında tekrar zararsız işleme (idempotency): kuyruk motorundan bağımsız doğruluk koşulları.

Bu konular, ilgili gereksinim ([ADR gereksinim tablosu](../ARCHITECTURE-HYPOTHESES.md#is-zamanlama-gereksinimleri), madde 5 ve 6) geliştirme aşamasına geldiğinde birincil kaynaklardan okunup buraya işlenir.

## 3. Endüstri deneyimi (6 Aralık 2026'da okunan kaynaklar)

| Kurum ve sistem | Yaklaşım | Bizim için anlamı |
|---|---|---|
| Amazon SQS fair queues | Adaleti iki ölçüyle izler: işletmenin o an işlenen mesaj payı ve son dönem işlem süresi payı; gürültülü işletmenin mesajı atılmaz veya yavaşlatılmaz, sessiz işletmeler öne alınır | İnce katmanın "boşta işçi bırakmadan yeniden sıralama" yaklaşımıyla aynı; işlem süresi payı bizde yok |
| Pinterest Pinlater → Pacer | Eski sistemde her iş alma isteği bütün parçaları tarıyor, aynı tabloya giden iş parçacıkları kilit çekişmesi yaratıyor, isteklerin yarısından fazlası boş dönüyordu; farklı iş türleri aynı işçi makinelerinde çalıştığı için bir kuyruk bütün kümeyi düşürebiliyordu. Pacer: kuyruk bölümleri tek bir dağıtıcıya atanır (Helix, ZooKeeper), dağıtıcı işleri belleğe önceden alır, her kuyruğa ayrı işçi grubu; kilit çekişmesi "tamamen ortadan kalktı", iş verme 1 ms'nin altında. Veri MySQL'de kaldı | Bizim adil alım sorgusunun tarama maliyeti aynı sınıftan bir sorun; çözüm kütüphane değiştirmek değil dağıtım katmanını geliştirmek; iş türüne göre işçi havuzu |
| Meta Async (FOQS) | Gönderme, depolama, zamanlayıcı ve hesaplama ayrı; zamanlayıcı hız sınırı ve kota yönetir; öncelik sıralaması ek dizin maliyeti getirir; yüksek trafikli kısa işler için akış, uzun işler ve tek tek yeniden deneme için kuyruk | Olay akışının kuyruktan ayrılması kararımızla uyumlu; öncelik ve kotanın bedeli var |
| NASA HECC PBS | Kuruluşlara işlemci payı ve sınırlı ödünç alma; bekleyen işin önceliği zamanla artar; ilk birkaç büyük iş için yer ayrılır, küçük işler boşlukları doldurur | Kaynak isteğine göre zamanlama ve büyük işlerin aç kalmaması için örnek |
| Google Borg | Kabul denetimi, işleri makinelere sığdırma, fazla tahsis ve süreç düzeyinde yalıtımla yüksek kullanım | Yalnız özet okundu; kabul denetimi gereksiniminin kaynağı |

Ortak ders: bu kurumlar iş durumunu kendilerine ait kalıcı bir depoda tutup dağıtımı üst katmanda geliştiriyor; adalet ve yalıtım baştan ele alınıyor. Ölçekleri ve iş yükleri bizimkinden çok büyük; sayıları bize uyarlanmaz.

## 4. Başarısız veya terk edilen yöntemler

- **Geliş sırasıyla (FIFO) dağıtım** (pgmq, pg-boss varsayılanı): küçük işletmeler büyük işletmenin işi bitene kadar bekledi (İP-2, p95 oranı %109).
- **İşletme başına sabit üst sınır** (pg-boss `groupConcurrency`): adil ama boşta işçi bırakıyor; toplam süre 4,7 kat uzadı.
- **İşletme başına tek aday** (ince katmanın ilk sürümü): eşzamanlı alımda işçilerin çoğu boş döndü (8 alımdan 1'i).
- **Son hizmet anını ilk başlama zamanından okumak:** yeniden denenen işler adaleti bozdu; her alımda güncellenen ayrı alanla düzeltildi.
- **Bütün bekleyen işleri her alımda taramak:** 100.000 bekleyen işte 243 iş/sn; Pinterest'in eski sisteminin yaşadığı sorunun küçük ölçekli karşılığı.

## 5. Adaylar ve karşılaştırma

Ayrıntılı karşılaştırma: [İP-2 sonuçları](../../experiments/arch-spike/services/queue/README.md#sonuçlar). Özet: ince `SKIP LOCKED` katmanı (seçildi), pgmq, pg-boss (ölçüldü); BullMQ v6 PostgreSQL (yalnız belge ve kaynak kod incelemesi); Graphile Worker, Procrastinate ([ADR aday tablosu](../ARCHITECTURE-HYPOTHESES.md#adr-is-kuyrugu), belge incelemesi).

## 6. Kendi deneylerimiz

İP-2 (6 Aralık 2026): kabul kriterleri deneyden önce yazıldı; adil sıra kriteri son kodla 13 koşunun 12'sinde karşılandı, başarısız koşunun nedeni kanıtlanmadı; aynı tablo adaletsiz sırayla 1.376 iş/sn (hız farkı adalet hesabından); üç bağımsız inceleme. Ham sonuçlar ve sınırlar: [kuyruk denemesi](../../experiments/arch-spike/services/queue/README.md).

## 7. Kararlar ve açık konular

- Kararlar: [D-028](../DECISION-REGISTER.md#onaylı-kararlar), [D-033](../DECISION-REGISTER.md#onaylı-kararlar).
- Açık gereksinimler ve ölçek yolu (tek kayıt): [ADR](../ARCHITECTURE-HYPOTHESES.md#is-zamanlama-gereksinimleri), [ölçek yolu](../ARCHITECTURE-HYPOTHESES.md#kuyruk-olcek-yolu).
- Takip: [T1](../wiki/01_Project/Open_Questions.md#teknik-belirsizlikler).

## 8. Kaynak kaydı

| Kaynak | Yayıncı, tarih, sürüm | Erişim (6 Aralık 2026) | Kanıt sınıfı | Ne gösterir | Sınırı |
|---|---|---|---|---|---|
| [SQS fair queues](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-fair-queues-detailed.html) | AWS, güncel belge | Doğrudan | Resmî teknik belge | Adalet ölçüleri ve davranışı | Kotalar sayfada yok |
| [Pacer](https://medium.com/pinterest-engineering/pacer-pinterests-new-generation-of-asynchronous-computing-platform-5c338a15d2a0) | Pinterest Engineering, 23 Mayıs 2023 | Tarayıcı eklentisiyle (otomatik okuma 403 verdi) | Resmî mühendislik yazısı | Tarama ve kilit çekişmesi sorunu ve çözümü | Pacer için sayısal verim yok (yalnız <1 ms iş verme) |
| [InfoQ: Pacer](https://www.infoq.com/news/2023/08/pinterest-pacer-kubernetes/) | InfoQ, Ağustos 2023 | Doğrudan | İkincil kaynak | Pacer özeti | Birincil kaynağın yerine geçmez |
| [Meta Async](https://engineering.fb.com/2023/01/31/production-engineering/meta-asynchronous-computing/) | Meta Engineering, 31 Ocak 2023 | Doğrudan | Resmî mühendislik yazısı | Mimari katmanlar, akış–kuyruk ayrımı | İş türü yalıtımı ve son tarih yazılmamış |
| [NASA PBS](https://www.nas.nasa.gov/hecc/support/kb/PBS-Scheduling-Policy_179.html) | NASA HECC, son güncelleme 31 Aralık 2025 | Doğrudan | Resmî teknik belge | Pay, öncelik, yer ayırma | Sayfa kendini "basitleştirilmiş açıklama" olarak tanımlıyor |
| [Borg](https://research.google/pubs/large-scale-cluster-management-at-google-with-borg/) | Google, EuroSys 2015 | Doğrudan, yalnız özet | Bilimsel yayın (özet) | Kabul denetimi, sığdırma, yalıtım | Makalenin tam metni okunmadı |
| [pg-boss](https://pgboss.io/), [SQL](https://pgboss.io/sql/job-table), [proxy](https://pgboss.io/proxy) | pg-boss 12.41.0 | Doğrudan | Resmî teknik belge | Python erişim yolları, `db` seçeneği | İç tablolar kararlı arayüz değil |
| [BullMQ PostgreSQL](https://docs.bullmq.io/guide/postgresql) | BullMQ v6 | Doğrudan + kaynak kod araması | Resmî teknik belge, kaynak kod | Python desteği, gruplar ücretli sürümde | Aynı işlemde iş oluşturma belgede yok; kurulmadı |

## Güncelleme geçmişi

| Tarih | Değişiklik |
|---|---|
| 6 Aralık 2026 | İlk not: İP-2 deneyleri ve endüstri kaynakları; teorik temel henüz okunmadı |
