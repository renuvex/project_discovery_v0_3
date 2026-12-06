# Entegrasyon belgesi şablonu — sağlayıcı adı

[Entegrasyon kaydı](../INDEX.md) · [API entegrasyon standardı](../INTEGRATION-STANDARD.md)

> Bu bir şablondur; sağlayıcı yeteneği veya üretim desteği beyanı değildir. Bilinmeyen alanı "bilinmiyor" olarak bırakın.

## Kimlik ve durum

| Alan | Değer |
|---|---|
| Sağlayıcı / API / ürün | Bilinmiyor |
| Belge sahibi ve sürümü | Bilinmiyor |
| Aşama ve etkin tenant/ülke | A0 öncesi / yok |
| Resmî doküman ve erişim tarihi | Bilinmiyor |
| API sürümü, ortam ve destek dönemi | Bilinmiyor |
| Lisans, veri saklama ve kullanım hakkı | Bilinmiyor |
| Kaynak karar / ilgili SRC | Bilinmiyor |

## Yetenek ve işlem matrisi

| Varlık / olay / işlem | Okuma / yazma / webhook | Endpoint ve izin | Kapsam / granülerlik | Kanıt | Durum |
|---|---|---|---|---|---|
| Doldurulacak | Bilinmiyor | Bilinmiyor | Bilinmiyor | Resmî kaynak / örnek kayıt / test | Aday |

## Kaynak alanı → merkezi model

| Kaynak nesnesi ve alanı | Merkezi varlık/olay/alan | Kimlik, zaman, para birimi ve birim | Boş/eksik değer anlamı | Dönüşüm ve veri sahibi | Kanıt / güven düzeyi |
|---|---|---|---|---|---|
| Doldurulacak | Bilinmiyor | Bilinmiyor | Bilinmiyor | Bilinmiyor | Bilinmiyor |

### Para biçimi

[D-032](../DECISION-REGISTER.md#onaylı-kararlar) ve [para tipi sözleşmesi](../platform/foundation/LOCALIZATION-AND-ACCESSIBILITY.md#para-sozlesmesi).

- Tutarın biçimi (metin ondalık / kayan noktalı sayı / en küçük birim tam sayı) ve para birimi alanı: bilinmiyor.
- En küçük birimde sağlayıcının belgelediği basamak; ISO 4217'den farklı para birimleri ve resmî kaynağı (fark varsa `contracts/provider-minor-units.json` karşılığına eklenir): bilinmiyor.
- Sağlayıcıya yazılıyorsa kabul ettiği hassasiyet sınırı (ölçek, en büyük tutar) ve sınırda kullanılacak yuvarlama politikası: bilinmiyor / yazma yok.

## Olay yaşam döngüsü ve diğer kaynaklarla ilişki

Bu bölümde yalnız **bu sağlayıcıda** doğrulanan olay/durumları ve işletmede gerçekten birlikte kullanılan kaynak ilişkilerini doldurun. [Ortak yaşam döngüsü taslağı](../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#13-kaynaklar-arası-sipariş-fatura-ve-gider-yaşam-döngüsü--inceleme-taslağı) kimlik/kanıt sınırını verir; başka sağlayıcının tetikleyicisini buraya kopyalamayın. Bağlı ikinci kaynak yoksa “yok” veya “bilinmiyor” yazın; onu kurulum koşulu saymayın.

| Sağlayıcı olayı veya özel durum | Manuel/otomatik köken ve gerçek anlamı | Kimlik, durum, olay ve güncelleme zamanı | Kapsam/tetikleyici/geçerlilik | Eşleşme veya çatışma kuralı | Resmî kaynak / izinli örnek / bilinmeyen |
|---|---|---|---|---|---|
| Doldurulacak | Bilinmiyor | Bilinmiyor | Bilinmiyor | Bilinmiyor | Bilinmiyor |

- İşletmenin kullandığı satış kanalı ↔ fatura/ödeme/lojistik/gider kaynakları, kanal/mağaza/işlem türü kapsamı ve geçerlilik dönemi: bilinmiyor.
- Kaynak API'sinden doğrulanmış ayar, kullanıcı tarafından belirtilmiş ayar ve yalnız gözlenen davranış: ayrı; okuma yeteneği bilinmiyorsa doğrulanmış gibi yazılmaz.
- Tetikleyici öncesi/sonrası bekleme, elle girilen kayıt, iptal/kısmi iade/yeniden düzenleme, dönem sınırı, birden çok belge, kaçan/tekrarlanan bildirim ve yeni durum değeri: sağlayıcıya uygun örnek/istisna; bilinmiyor.
- Aynı gerçek satış/gider başka kaynaktan da gelirse güçlü kimlik, aday eşleşme, kullanıcı incelemesi ve yeniden hesaplama etkisi: bilinmiyor. Benzer tutar/tarih tek başına kesin bağ değildir.
- Bu kaynak/ilişki ilgili metrikte **kullanılamazsa** görünür neden, uyarı kapsamı ve güvenli sınıflandırılmamış durum: bilinmiyor.

## Senkronizasyon ve mutabakat

- İlk geçmiş aktarımı, artımlı güncelleme, webhook ve sayfalama: bilinmiyor.
- Tekrar gelen olay, idempotency anahtarı, retry, rate limit ve geç gelen düzeltme: bilinmiyor.
- Diğer sağlayıcılarla aynı gerçek olayın eşleşmesi, kaynak önceliği ve finansal mutabakat: bilinmiyor.
- Kaynak verisinin saklanması, denetim izi, silme talebi ve erişim iptali: bilinmiyor.

## Güvenlik ve operasyon

- Kimlik doğrulama, en az yetki, secret yönetimi, tenant izolasyonu ve webhook doğrulaması: bilinmiyor.
- Veri kalitesi uyarıları, başarısız işleme kuyruğu, yeniden işleme ve kapatma/geri alma: bilinmiyor.
- API sürümü veya şema değişikliği, izleme, sahiplik ve destek süreci: bilinmiyor.

## Aşama kanıtı ve kabul

| Aşama | Kanıt / test | Sonuç | Açık risk | Karar tarihi ve sahibi |
|---|---|---|---|---|
| A0–A4 | Doldurulacak | Bekliyor | Bilinmiyor | Bilinmiyor |

Belge tamamlanmadan ve ilgili aşama kanıtı doğrulanmadan veri alanı, metrik veya API yeteneği destekleniyor diye işaretlenmez.
