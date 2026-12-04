# Mimari deneme (arch-spike)

**Bu klasör ürün kodu değildir.** Seçilen yığında (TypeScript/Node.js + Python, [D-008](../../docs/DECISION-REGISTER.md#onaylı-kararlar)) mimarinin zor kısımlarını sınamak için kısa ömürlü denemedir. Öğrenilenler [ADR'ye](../../docs/ARCHITECTURE-HYPOTHESES.md#adr-d008-taslak) yazılır; ürün kodu ayrı ve temiz yazılır.

Kapsam ve geçme koşulları: [Mimari deneme](../../docs/ARCHITECTURE-HYPOTHESES.md#poc-d008) · Gerçek veri kuralları: [PILOT-SLICE §3.8](../../docs/PILOT-SLICE.md#gercek-veri) · Para: [para tipi sözleşmesi](../../docs/platform/foundation/LOCALIZATION-AND-ACCESSIBILITY.md#para-sozlesmesi) · Ajan kuralları: [AGENTS.md](AGENTS.md)

## Durum

| Parça | Durum |
|---|---|
| Klasör iskeleti, ortam şablonu, ajan kuralları | Hazır (4 Aralık 2026) |
| Sahte ikas sunucusu | Başlamadı |
| Veri çekme işçisi — gerçek mağaza, siparişler | İlk sürüm çalıştı (4 Aralık 2026): 5.513 sipariş, ham + sürümlü kayıt, tekrar çalıştırmada kopya yok. Bulgular: [ikas canlı gözlem](../../docs/integrations/commerce-platforms/IKAS.md#canli-gozlem-2026-12-04). Ürün fiyat gözlemleri (635 ürün, 1.960 varyant) ve 509 siparişin tahsilat işlemleri de okundu. |
| Veri çekme işçisi — sahte sunucuyla hata ve yük senaryoları | Başlamadı |
| Finans hesabı ve referans örnekler | Başlamadı |
| API ve izolasyon testleri | Başlamadı |
| Python işçisi | Başlamadı |
| Yük testi (yalnız sahte sunucuyla) | Başlamadı |

## İki veri kaynağı

| Kaynak | Ne için | Not |
|---|---|---|
| **Gerçek ikas mağazası** (kullanıcının kendi mağazası, 4 Aralık 2026 onayı) | Gerçek alan biçimleri, tutar doğruluğu, sayfalama ve sürüm davranışı | Bu ürün için ayrı, **salt okunur** özel uygulama. Gerçek ikas API'sine **yük testi yapılmaz**; mağazanın istek sınırı tüketilmez. |
| **Sahte ikas sunucusu** | 429, tekrar ve sırasız olay, kesinti, çok sayıda mağaza ve yük senaryoları | Resmî v2 şemasına göre sentetik veri; gerçek veri içermez. |

## Klasörler

| Klasör | İçerik |
|---|---|
| `contracts/` | Ortak tipler (para, kimlik, işletme bağlamı, hata kodu) ve API/iş sözleşmeleri; TypeScript ve Python tipleri buradan üretilir |
| `services/mock-ikas/` | Sahte ikas GraphQL sunucusu (TypeScript) |
| `services/ingest/` | Veri çekme işçisi (TypeScript) |
| `services/api/` | Ürün API'si ve finans hesabı (TypeScript) |
| `workers/compute/` | Python hesaplama işçisi |
| `load/` | Yük senaryoları ve ölçüm çıktıları |

## Çalıştırma ön koşulları

- Node.js (kurulu: 24), pnpm (kurulu), Python ve uv (kurulu), Docker (kurulu).
- **Docker Desktop açık olmalı** — 4 Aralık 2026 kontrolünde Docker motoru çalışmıyordu.
- `.env.example` dosyasını `.env` adıyla kopyalayıp **kendiniz** doldurun. `.env` git'e girmez; içeriği sohbete, belgeye veya loga yazılmaz.

```
cp .env.example .env
docker compose up -d
```

## Kaynak adresler (sır değildir)

- Token: `https://api.myikas.com/api/admin/oauth/token` (`client_credentials`)
- GraphQL v2: `https://api.myikas.com/api/v2/admin/graphql`
- Ayrıntı: [ikas entegrasyon sözleşmesi](../../docs/integrations/commerce-platforms/IKAS.md#2-resmî-kaynak-ve-sürüm-kaydı)
