# Python hesaplama işçisi (İP-1 Python tarafı, İP-4)

**Durum (6 Aralık 2026): İP-4 kabul kriteri sınandı; bağımsız inceleme yapıldı, iki önemli bulgu önce testle gösterilip düzeltildi.** Kanıt düzeyi: *sentetik testte geçti*. Kriter: [ARCHITECTURE-HYPOTHESES İP-4](../../../../docs/ARCHITECTURE-HYPOTHESES.md#deneme-kapanis) — İP-1 sözleşmesinden üretilmiş tiplerle İP-2'de seçilen kuyruktan iş alır, `Decimal` ile basit bir hesap (işletme × gün net tahsilat) yapıp kendi tablosuna yazar; hesap para birimine göre ayrıdır; sonuç SQL hesabıyla birebir aynıdır; işçinin rolü finansal tablolara yazmaya çalışınca reddedilir.

## Dosyalar

| Dosya | İş |
|---|---|
| `spike_compute/money.py` | Para sözleşmesi (İP-1, D-032): kanonik tutar, 64 basamaklı `Decimal`, para birimi ve basamak ISO 4217 anlık görüntüsünden |
| `spike_compute/queue_worker.py` | TS ile aynı SQL deyimlerini kullanan işçi adımı (İP-2 (b)); sahiplik belirteci her alımda yeni |
| `spike_compute/net_collection.py` | İP-4 hesabı ve işçi rolünün yetkileri |
| `spike_compute/generated/` | Sözleşmeden üretilen tipler (`job.py`, `currency.py`); elle düzenlenmez |
| `migrations/001_net_collection.*.sql` | Sentetik finansal tablolar (`business`, `fin_transaction`) ve işçinin kendi sonuç tablosu (`daily_net_collection`) |
| `sql/net_collection_reference.sql` | Aynı hesabın SQL referansı (karşılaştırma için) |

## Çalıştırma

```
cd workers/compute
uv run pytest -q tests_money.py                                   # 138 test — para sözleşmesi (İP-1)
uv run --env-file ../../.env pytest -q tests_net_collection.py    # 8 test — İP-4 (ayrı queue-postgres kapsayıcısı, 5433, yalnız sentetik veri)
```

## Hesap ve kurallar

- İş, `net_collection` türünde ve işletme (tenant) kimliğiyle ortak `enqueue.sql` ile oluşturulur; Python işçisi onu ince katmandan (`claim-fair.sql`, [D-033](../../../../docs/DECISION-REGISTER.md#onaylı-kararlar)) alır. İş yükündeki işletme, işin işletmesiyle aynı olmak zorundadır.
- [D-029](../../../../docs/DECISION-REGISTER.md#onaylı-kararlar) kuralları: yalnız başarılı (`SUCCESS`) ve kaynakta silinmemiş işlemler sayılır; net = brüt − iade − iptal; tutarı olmayan başarılı işlem o grubun bütün toplamlarını "bilinmiyor" (NULL) yapar, sıfır yazılmaz; para birimleri hiçbir toplamda birleşmez (satır anahtarı: işletme × yerel gün × para birimi).
- Yerel gün, işletmenin IANA saat dilimiyle veritabanında hesaplanır; Python ve SQL referansı aynı saat dilimi veritabanını kullanır.
- Okuma ve yazma tek işlemde, işletme başına kilitle yapılır: aynı işletme için iki çalışma sıraya girer, sonra çalışan her zaman öncekinin işlediği veriden sonra okur; eski veriyi okumuş bir çalışma yeni sonucun üstüne yazamaz. Sahiplik aynı işlem içinde doğrulanır; sahipliğini kaybeden işçi hiçbir şey yazmaz.
- İşçi rolü: finansal tablolar ve işletme tablosunda yalnız okuma; kendi sonuç tablosunda okuma/yazma; iş tablosunda okuma ve yalnız yaşam döngüsü sütunlarında güncelleme (iş oluşturamaz; işin işletmesini, türünü, yükünü, tekrar önleme anahtarını ve deneme bütçesini değiştiremez); geçici tablo yok.

## Sınanan durumlar (8 test)

Para birimine göre ayrı hesap ve SQL ile birebir aynı sonuç (0,1 + 0,2 = 0,3; 28+18 basamaklı tutar; Istanbul gece yarısı sınırı); tutarı olmayan başarılı işlemde "bilinmiyor" (sıfır değil); yeniden çalıştırmanın kopya üretmemesi ve başka işletmeye dokunmaması; işçi rolünün finansal tablolara ve iş tanımına yazamaması; 25 rastgele veri kümesinde SQL ile aynı sonuç (farklı saat dilimleri); eski veriyi okumuş çalışmanın yeni sonucu ezememesi (iki iş parçacığıyla; kilit kaldırılınca test kalıyor); el ile hesaplanmış örnekler (America/New_York kış saatine geçiş günü, negatif tutar, sözleşme sınırındaki tutarlar, yalnız başarısız/silinmiş işlem içeren grup); sahipliğini kaybetmiş işçinin hiçbir şey yazmaması (sahiplik kontrolü kaldırılınca test kalıyor).

## Bağımsız inceleme

İlk inceleme iki önemli bulgu buldu ve ikisi de önce testle gösterilip düzeltildi: (1) okuma yazma işleminin dışındaydı, eski veriyi okumuş bir çalışma yeni sonucu ezebiliyordu (inceleme bunu 7 yerine 3 bırakan bir denemeyle gösterdi); (2) işçi rolü iş tablosunda her sütunu, başka işletmenin işinin sahibini bile değiştirebiliyordu. İkinci inceleme iki düzeltmeyi doğru buldu (kilitlenme yok, sahipliğini kaybeden işçi yazmıyor, yeni yetkiler bütün iş deyimlerine yetiyor, el ile hesaplanan değerler doğru) ve bir yan etki buldu: hesap işlemi iş satırını kilitli tuttuğu için süresi dolan işleri geri alan ortak temizlik deyimi (`services/queue/sql/reap.sql`) bütün işletmeler için bekliyordu. Önce testle gösterildi (3 aday × 1 test), sonra temizlik kilitli satırları atlayacak şekilde düzeltildi.

## Bilinen sınırlar

- Karşılaştırma SQL referansıyladır; ayrı bir TypeScript hesabı yazılmadı (kriter "SQL/TS hesabı"). SQL referansı Python ile aynı gün ifadesini kullandığı için gün sınırı ayrıca el ile hesaplanmış örneklerle sınandı.
- İşçi rolü hâlâ herhangi bir işin yaşam döngüsü sütunlarını değiştirebilir; ürün sınırı için alım/tamamlama/başarısızlık işlemleri `SECURITY DEFINER` fonksiyonlar olarak açılmalıdır. Hesap tablolarında işletme izolasyonu (İP-3'teki satır güvenliği) yok: rol bütün işletmelerin işlemlerini okuyabilir ve başka işletmenin sonuçlarını silebilir. Ürün kodunda [T4](../../../../docs/wiki/01_Project/Open_Questions.md#teknik-belirsizlikler) kapsamında ele alınır.
- Sözleşme dışı tutar (NaN, sonsuz, 18'den fazla ondalık, 28 basamağı aşan toplam) işi başarısız yapar (güvenli taraf) ama hata belirlenimli olduğu halde iş yeniden denenir; o aralığın önceki sonuçları "eski" diye işaretlenmez. Kalıcı ve geçici hata ayrımı [iş sözleşmesi gereksinimlerine](../../../../docs/ARCHITECTURE-HYPOTHESES.md#is-zamanlama-gereksinimleri) bağlıdır.
- Aynı işletme için ikinci iş, birinci işin kilidini süre sınırı olmadan bekler ve beklerken yaşam sinyali göndermez; uzun bir hesap, aynı işletmenin sıradaki işlerinin süresinin dolmasına ve deneme bütçesini harcamasına yol açabilir. Ürün kodunda kilit beklemesine süre sınırı ve deneme sayılmadan yeniden kuyruğa alma gerekir. İşçi rolü herhangi bir anahtarla danışma kilidi (advisory lock) alabilir; ele geçirilmiş bir işçi bir işletmenin hesaplarını bekletebilir.
- İş türüne göre alım yok (ADR gereksinim 1): bu işçi başka türde bir işi alırsa reddeder ve iş deneme bütçesini tüketir.
- İşlemi olmayan gün için satır yazılmaz; "hesaplandı, işlem yok" ile "hiç hesaplanmadı" ayrımı sonuç tablosunda yoktur.
