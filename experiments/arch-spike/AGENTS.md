# Mimari deneme — ajan kuralları

Bu klasörde kod yazan her ajan için geçerlidir. Proje genelindeki [AGENTS.md](../../AGENTS.md) de geçerlidir; çelişkide daha sıkı kural uygulanır.

## Değişmez kurallar

1. **Sırlar:** `.env` dosyasını okuma, yazdırma, loglama veya içeriğini çıktıya koyma. Sırlar yalnız ortam değişkeninden okunur. Token ve `client_secret` hiçbir log, hata mesajı, test kaydı veya ham kayıt dosyasına girmez.
2. **Gerçek müşteri verisi:** Gerçek mağazadan gelen kayıtları okumak, örneklemek veya çıktıya yazdırmak için kullanıcıdan açık izin alınmadıkça yapma. Hata ayıklamada sentetik veri veya maskelenmiş örnek kullan. Kişisel alanlar (ad, adres, telefon, e-posta) normalize kayıtlara alınmaz ve loglanmaz ([PILOT-SLICE §3.8](../../docs/PILOT-SLICE.md#gercek-veri)).
3. **Yalnız okuma:** ikas'a hiçbir yazma isteği (mutation, webhook kaydı dahil) gönderilmez. Gerçek ikas API'sine yük testi yapılmaz.
4. **Para:** Tutarlar hiçbir zaman JavaScript `number` veya Python `float` ile hesaplanmaz. JSON'dan kayıpsız okunur, tam ondalık tiple taşınır, veritabanında `NUMERIC` tutulur; her tutar para birimi koduyla birlikte gider ([para kuralı](../../docs/ARCHITECTURE-HYPOTHESES.md#para-kurali), [para tipi sözleşmesi](../../docs/platform/foundation/LOCALIZATION-AND-ACCESSIBILITY.md#para-sozlesmesi), [contracts/money.schema.json](contracts/money.schema.json)).
5. **Eksik veri sıfır değildir:** Okunamayan aralık, boş alan veya eksik maliyet sıfır olarak yazılmaz; durumu açıkça kaydedilir.
6. **Kimlik ve tekrar:** Kaynak kimliği = sağlayıcı + mağaza + kaynak kayıt kimliği. Aynı olayın tekrar işlenmesi yeni kayıt üretmez.
7. **İşletme bağlamı:** Her sorgu ve iş işletme kimliğiyle sınırlıdır; işletme kimliği istemciden gelen değere güvenilerek değil, sunucu bağlamından alınır.
8. **Tipler sözleşmeden gelir:** Ortak tipler `contracts/` altında tanımlanır; TypeScript ve Python tipleri oradan üretilir, elle kopyalanmaz.
9. **Test önce:** Finans hesabı referans örnekleri ve izolasyon testleri geçmeden bir değişiklik tamamlanmış sayılmaz.
10. **Kullanıcı metni yok:** Bu deneme kullanıcı arayüzü içermez; ileride eklenirse metinler merkezi katalogdan gelir ([D-024](../../docs/DECISION-REGISTER.md#onaylı-kararlar)).
11. **Araç ve sürüm:** Kütüphane eklemeden önce güncel resmî belgesi ve lisansı kontrol edilir; README'deki araç listesi dışına çıkılırsa gerekçe yazılır.

12. **Kod dili:** Bundan sonra eklenen kod (açıklamalar, adlar, test adları, log metni) İngilizcedir; mevcut Türkçe açıklamalar toplu çevrilmez ([kod dili](../../AGENTS.md#kod-dili)).

## Kapsam dışı

Kullanıcı arayüzü, kimlik doğrulama, bulut barındırma, gerçek ikas API'sine yük testi, ürün kodu olarak yeniden kullanım.
