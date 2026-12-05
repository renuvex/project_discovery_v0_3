# Açık sorular

Kararların asıl kaydı [DECISION-REGISTER.md](../../DECISION-REGISTER.md) dosyasındadır. Bu sayfa kararları çoğaltmaz; araştırma sırasında henüz kanıtı bulunmayan veya yönlendirme gerektiren sorular için kısa giriş noktasıdır.

<a id="teknik-belirsizlikler"></a>
## Teknik belirsizlikler ve riskler (mimari deneme, 4 Aralık 2026)

Her satır kapanış yöntemi ve kapısıyla izlenir; kapısı gelmeden kapanmamış sayılmaz. Kapanınca sonuç ilgili belgeye işlenir ve satır "kapandı" olur.

| # | Belirsizlik / risk | Nasıl kapanır | Kapı | Durum |
|---|---|---|---|---|
| T1 | İş kuyruğu teslim katmanı (pg-boss / pgmq / ince katman), tablo şişmesi, eşzamanlı işçi sınırı | Sahte sunucu ve sentetik çok mağazalı yükle ölçüm; [ADR ölçütleri](../../ARCHITECTURE-HYPOTHESES.md#adr-is-kuyrugu) | Ürün kodundan önce | Açık |
| T2 | Artımlı sipariş aktarımında sayfa kayması ve atlanan kayıt | `updatedAt` penceresi + pencere başına sayı mutabakatı; sahte sunucuda aktarım sırasında güncelleme senaryosu ([ikas şema gözlemi](../../integrations/commerce-platforms/IKAS.md#canli-gozlem-2026-12-04)) | Faz 1 kabulü | Açık (şema doğrulandı). Ham yanıt sipariş başına hash'le saklanacak; sayfa düzeyi tekrar önleme `count` değişince işlemiyor (gerçek çalıştırmada görüldü). İlk tam aktarım (backfill) ile sürekli artımlı eşitleme ayrı işlerdir: tam aktarım başladığı andaki kümeyi işler; kesinti sırasında gelen sipariş ve işlenmiş siparişe sonradan eklenen iade artımlı eşitlemeyle yakalanır. Ürünlerde `updatedAt` filtresi henüz doğrulanmadı. |
| T3 | Yuvarlama politikası; decimal.js / PostgreSQL / Python varsayılan yuvarlama farkı; ikas Float artefaktı | Kaynak değer + ISO 4217 küçük birimine kanonik tutar kuralı; diller arası referans testi. İP-1 (5 Aralık 2026): HALF_UP ve HALF_EVEN modlarının TS/Python/PostgreSQL tutarlılığı kanıtlandı; hangi modun kural olacağı D-004 kararı. | Faz 2 başlamadan | Açık |
| T4 | Tenant kimliğinin sunucu bağlamından gelmesi, izolasyon | [PILOT-SLICE kriter 15](../../PILOT-SLICE.md#faz-1-kabul) negatif testi | Ürün kodundan önce | Açık |
| T5 | Para sözleşmesinin çalışma zamanında doğrulanması, TS/Python tiplerinin tek kaynaktan üretimi | Mimari denemenin sözleşme parçası. İP-1 (5 Aralık 2026): çalışma anında doğrulama (ajv / jsonschema) ve sözleşmeden üretilen TS/Python tipleri uygulandı ve testli; ürün kodunda aynı kalıp. | Ürün kodundan önce | Açık |
| T6 | Gece yarısı gün sınırı, PayTR ekstresiyle mutabakat, test siparişi kuralı | Faz 1/2 kabul örnekleri ([test siparişleri](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#test-siparisleri)) | Faz 1–2 kabulü | Açık |
| T7 | Yedekten gerçek geri yükleme, belirli ana dönüş, gözlem | [Bileşen tablosu](../../ARCHITECTURE-HYPOTHESES.md#sistem-bilesenleri) | Gerçek veri sunucuya girmeden önce | Açık |
| T8 | Mimari denemenin süre sınırı ve kabul eşikleri | 5 Aralık 2026 kullanıcı kararı: odaklı kapanış (İP-1 para sözleşmesi ve yuvarlama, İP-2 kuyruk adayları, İP-3 izolasyon, İP-4 Python işçisi), en fazla 3 çalışma günü, en geç 9 Aralık 2026 ([kapanış planı](../../ARCHITECTURE-HYPOTHESES.md#deneme-kapanis)) | — | Kararlaştı |
| T9 | GitHub deposu herkese açık; belgelerde mağazanın gerçek ticari toplamları var | 4 Aralık 2026 kullanıcı kararı: depo olduğu gibi açık kalır, gerçek toplamlar belgelere yazılmaya devam eder; risk bilerek kabul edildi. Sır, kişisel veri ve ham döküm depoya girmez (kural değişmedi; gönderilmiş geçmişte sır olmadığı kontrol edildi). | — | Kararlaştı |
| T11 | Tahsilat `VOID` türünün anlamı (satış iptali mi, provizyon iptali mi) ve net tahsilattan düşülmesinin doğruluğu | Mağazada `VOID` örneği yok; ikas belgesi ve gerçek örnekle doğrulanır | Faz 2 başlamadan | Açık |
| T12 | Banka adı 63 farklı yazımla geliyor, %21,5 boş | Eşleme sözlüğü; boş banka "bilinmiyor" ([ikas](../../integrations/commerce-platforms/IKAS.md#tam-tahsilat-2026-12-04)) | Banka metriği geliştirilirken | Açık |
| T13 | Sorguya sonradan alan eklenince geçmişte "değişiklik" gibi görünen sürümler oluşur (gerçek mağazada ilk örneklemde kart ailesi/banka yoktu: 5.676 işlem için 6.169 sürüm). Sorgu projeksiyonu değişimi ile gerçek ticari değişim ayrılmalı. Sipariş tarafında da sorgu değiştiği anda aynı `updatedAt` ile gelen gerçek değişiklik gözden kaçabilir (dar pencere) | Sürüm satırında sorgu özeti var; ürün kodunda alan bazlı karşılaştırma (yalnız iki projeksiyonda da bulunan alanlar) ve sipariş başına ham kayıt (T2) | Ürün kodundan önce | Açık |
| T14 | Kimlik katmanları: deneme tablolarında yalnız işletme, sağlayıcı ve mağaza var; **bağlantı** ve **satış kanalı** (ikas `salesChannelId`) alanları yok. Hiyerarşi belgede var ([WORKSPACE-AND-ACCESS](../../platform/foundation/WORKSPACE-AND-ACCESS.md): organizasyon → işletme/tüzel kişi → kanal ve bağlı hesaplar); sağlayıcı adı kanal değildir, aynı SKU aynı ürün değildir ([çoklu kaynak K-07](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md)) | Faz 1 kanonik modelinde bağlantı ve satış kanalı kimliği baştan yer alır; merkezi ürün eşlemesi yalnız doğrulanmış ilişkiyle | Faz 1 ürün kodundan önce | Açık |
| T15 | Para birimi listesi ve küçük birim basamakları şimdilik CLDR'den (Node ICU) üretiliyor. 5 Aralık 2026'da resmî ISO 4217 listesiyle (SIX, yayın 17 Eylül 2026) karşılaştırıldı: 15 para biriminde basamak farklı, CLDR'de ISO'dan çıkmış 6 kod var; pilotun 5 para birimi aynı ([karşılaştırma](../../platform/foundation/LOCALIZATION-AND-ACCESSIBILITY.md#para-resmi-kaynaklar)) | Resmî ISO listesine geçiş (öneri a, onay bekliyor). O zamana kadar yuvarlama yalnız TRY, USD, EUR, JPY, KWD'de | Ürün kodunda çok para birimi açılmadan önce | Açık (fark kanıtlandı) |
| T10 | Hash sütunundan önceki sipariş sürümlerinin önceki içeriği bilinemez | Kabul edilen sınır; yeni kayıtlarda çakışma tablosu var ([README](../../../experiments/arch-spike/README.md#testler)) | — | Kabul edildi |

Kapananlar (4 Aralık 2026): pg-boss güncel sürümü (12.41.0, MIT) ve PostgreSQL `SKIP LOCKED` uyarısının resmî metni doğrulandı ([ADR](../../ARCHITECTURE-HYPOTHESES.md#adr-is-kuyrugu)); ikas `listOrder` için `updatedAt` aralık filtresi var, imleç yok ([ikas](../../integrations/commerce-platforms/IKAS.md#canli-gozlem-2026-12-04)).

## Mevcut karar kapıları

- ~~Yetenek kullanılabilirliği sözleşmesi~~: 5 Aralık 2026'da onaylandı ([D-031](../../DECISION-REGISTER.md#onaylı-kararlar)); uygulaması İz B kodundan önce.

- İlk müşteri/ülke ve MVP iş akışı: D-001 ve [G1](../../DECISION-REGISTER.md).
- İlk satış sağlayıcısı ikas seçildi; gerçek izin/alan doğrulaması ve diğer sağlayıcılar açık: D-002, [ikas belgesi](../../integrations/commerce-platforms/IKAS.md), [entegrasyon standardı](../../INTEGRATION-STANDARD.md) ve [sağlayıcı kaydı](../../INDEX.md#api-entegrasyon-kaydi).
- Yetki, finansal doğruluk, kapasite, bilimsel model ve teknoloji kararları: D-003–012.
- Web sitesi, giriş/kayıt, şifre sıfırlama, demo, alan adı ve URL yapısı; kimlik altyapısı: [D-022](../../DECISION-REGISTER.md), [URL ilkeleri](../../ARCHITECTURE-HYPOTHESES.md#alan-adi-ve-url).
- Proje/marka adı: D-015; [D-014](../../DECISION-REGISTER.md) uyarınca şimdilik seçilmez.

Yeni soruya burada cevap uydurma. Kanıt ve karar sahibi netleşince kararı ilgili yetkili belgeye işle; bu sayfadaki yönlendirmeyi güncelle.
