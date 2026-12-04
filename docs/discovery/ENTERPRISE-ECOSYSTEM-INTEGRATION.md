# Enterprise Ecosystem Integration & Cross-Sector Intelligence

> **Belge kartı** · Durum: keşif adayı (D-018) ([sözlük](../INDEX.md#belge-durumu)) · Okuma katmanı: U · Ortak yetenekler: [OY-41](../CAPABILITY-MAP.md#oy-41)
> E-ticaret dışı şirket ve holdinglerin kendi verileriyle ticari/finansal zekâ kullanımı için keşif yönü.

Sürüm: v0.1 | Durum: Kullanıcının ürün kapsamı yönü + doğrulanacak tasarım önerileri | Proje adı: belirlenmedi

[Merkez indeks](../INDEX.md) · [Ürün temeli](../PRODUCT-BASELINE.md) · [Mimari hipotezler](../ARCHITECTURE-HYPOTHESES.md) · [Karar kaydı](../DECISION-REGISTER.md) · [Kaynak indeksi](../SOURCE-INDEX.md) · [Özel analitik ve simülasyon](CUSTOM-ANALYTICS-AND-SIMULATION.md) · [Yetenek boşlukları](PRODUCT-CAPABILITY-GAP-ANALYSIS.md) · [AI politikası](../AI-AGENT-POLICY.md)

## 1. Ürün kapsamı ve statü

Kullanıcının yönlendirmesi: Platform yalnızca e-ticaret entegrasyonlarına bağlı olmamalı; şirketler, holdingler ve diğer işletmeler kendi iç sistemlerini, ticari dinamiklerini, veri ve olay akışlarını entegre ederek ortak finansal, matematiksel ve bilimsel zekâ ekosisteminden yararlanabilmelidir. E-ticaret entegrasyonu, ürün kataloğu, web trafiği veya sipariş verisi platforma giriş ön koşulu olmamalıdır.

Bu genişleme mevcut ürün sınırlarını kaldırmaz. Platform ERP, CRM, MES, muhasebe, ödeme işleme veya genel amaçlı iPaaS yerine geçmeyi hedeflemez. Kaynak sistemler kendi operasyonel kayıtlarının yetkili kaynağı olarak kalır. Platform güvenilir veri, ölçüm, analiz, simülasyon ve karar destek katmanıdır. Harici sistemlere operasyonel komut yazma ayrı ürün kararıdır.

Aşağıdaki yetenekler ve mimari mekanizmalar tasarım adaylarıdır; uygulanmış özellik, onaylanmış fiziksel mimari, desteklenen hazır entegrasyon veya bilimsel doğrulama olarak yorumlanmamalıdır. Önceki kapsam kararları, AI sohbet yasağı, IP koruması ve kaynak belge öncelikleri korunur.

## 2. Mevcut gereksinimlerle izlenebilirlik

| Kaynak | Mevcut temel | Bu belgeyle açıklanan genişleme |
|---|---|---|
| SRC-002–005, 030 | Veri entegrasyonu, kanonik kimlik, ürün sınırları | E-ticaret dışı kaynaklar ve kurumsal veri sözleşmeleri |
| SRC-068–075, 083–086 | Organizasyon, konsolidasyon, bütçe | Holding, bağlı ortaklık, maliyet merkezi, tesis, proje |
| SRC-088–118, 136 | Bilimsel çekirdek, matrisler, ontoloji, model yaşam döngüsü | Ortak kurumsal semantik ve sektörel uzantılar |
| SRC-149–161 | Adaptif orkestrasyon, uygunluk | Sektör ve veri kabiliyetine göre özellik etkinleştirme |
| SRC-187–202, 243–255, 275 | IP, güvenlik, izolasyon, erişim | Özel ağ bağlantıları ve türetilmiş sonuçların yönetişimi |
| SRC-269–273, 285–286, 288–292 | Metroloji, finans, iş modeli, FinOps, kalite | Kurumsal ölçüm sözleşmeleri, birimler, kaynak sahipliği |
| D-017 | Özel analitik keşif kapsamı | Kurumsal varlıklarda ve özel veri boyutlarında ortak kullanım adayı |
| GAP-021, GAP-022 | Veri değişimi, ajans/organizasyon çalışma alanı | Yönetilen veri giriş/çıkış ve organizasyonlar arası güven sınırları |

Paket içi kaynak kopyaları değişmez. E-ticaret dışı kurumsal kullanımın keşif kapsamına alınması [D-018](../DECISION-REGISTER.md) ile kaydedilmiştir; sağlayıcılar, pilot sektör, fiziksel mimari ve teslimat sırası henüz kararlaştırılmamıştır.

## 3. Enterprise Integration Gateway

Tek bir sağlayıcıya bağımlı olmadan aşağıdaki bağlantı sınıfları değerlendirilsin:

- ERP, CRM, MES, WMS, TMS, muhasebe, HCM/HRIS, EAM/CMMS, proje ve sözleşme yönetim sistemleri; veri erişim ve hakları sağlayıcı bazında doğrulanır.
- Şirketin kendi yazılımları: sürümlü inbound API, imzalı webhook, olay akışı, zamanlanmış pull/push, batch dosya/SFTP, yetkili veri ambarı veya read-only veri tabanı görünümü.
- Özel ağ: müşteri tarafından yönetilen outbound-only connector/relay, private link veya VPN gibi seçenekler; ağ erişimi, mTLS/servis kimliği, anahtar rotasyonu, yetki ve veri yerleşimi tehdit modeline göre seçilir. Kaynak DB'nin internete açılması veya tüm ağa erişim varsayılan çözüm değildir.
- Çıktı: yetkilendirilmiş metrik, rapor, sinyal ve simülasyon sonuçları API/webhook/dosya veya kontrollü veri ambarı paylaşımı ile müşteri sistemine dönebilir. Çıktının kaynak sürümü, kapsamı, birimi, belirsizliği ve yetki durumu açık olmalıdır. Özel algoritmalar, formüller, model ağırlıkları ve ham hassas veri varsayılan olarak aktarılmaz.

Her connector için kaynak sahibi, izin kapsamı, veri sınıfı, bağlantı yönü, şema/sürüm, veri hakları, güncellik, kota, backfill, idempotency, retry, hata izolasyonu, denetim ve iptal sözleşmesi oluşturulsun. Dışa aktarım yeniden yetkilendirilsin. Operasyonel write-back varsayılan olarak kapalıdır.

## 4. Enterprise Data Flow Designer

Müşteri veri yöneticisi, hazır bağlantılardan veya kendisine tanımlı özel giriş noktalarından kontrollü veri akışı kurabilmelidir. Önerilen iş akışı:

1. Kaynağı ve servis kimliğini tanımla; veri minimizasyonu ve izin kapsamını doğrula.
2. Veri sözleşmesini, şema sürümünü, örnek veri kümesini ve aktarım sıklığını tanımla.
3. Kaynak alanlarını kanonik alanlara eşleştir; birim, para birimi, saat dilimi, tarih anlamı, grain, kimlik ve boyutları tanımla.
4. Gerekli izinli dönüşümleri, kalite kurallarını, doğrulama ve eşleştirme politikalarını yapılandır; keyfi kod çalıştırma yok.
5. Sandbox/preview/dry-run ile örnek kaydı, reddedilen kayıtları ve finansal etkiyi incele; onayla, sürümle ve yayınla.
6. Veri akışını yetkili domain'e, metrik uygunluk kontrolüne ve bağımlılık grafiğine bağla.
7. Operasyon sırasında freshness, lineage, gecikme, kota, hata, mutabakat ve şema sapmasını izle; karantina ve kontrollü replay sağla.
8. Gerekirse yetkili sonuçları müşterinin BI/ERP/özel yazılımına güvenli şekilde gönder.

Bu yetenek kontrollü veri entegrasyonu içindir; sınırsız kullanıcı kodu, serbest SQL, keyfi HTTP hedefi, kontrolsüz ağ erişimi veya genel workflow otomasyon ürünü değildir. SSRF, prompt injection, zararlı dosya, şema değişimi, döngüsel akış ve kaynak tüketimi sınırlandırılmalıdır. Veri ve kontrol düzlemi ayrı güven politikalarıyla korunmalıdır.

### Örnek olay sözleşmesi (taslak)

```json
{
  "schema_version": "1.0",
  "source_system": "customer_mes",
  "source_event_id": "production_2026_001",
  "event_type": "production.completed",
  "occurred_at": "2026-11-25T08:00:00Z",
  "entity_ref": "plant_line_01",
  "payload": {"good_units": 480, "reject_units": 20, "unit": "piece"}
}
```

Bu örnek nihai API değildir. Tenant kimliği ve kaynak erişimi doğrulanmış servis kimliğinden sunucu tarafında belirlenir; payload içindeki tenant beyanına güvenilmez. Olay zamanı, alım zamanı, kaynak kaydı, revision/correction ve veri kapsamı korunur. Aynı kaynağın tekrar teslimi yeni ekonomik olay oluşturmaz; farklı kaynaklardan gelen aynı ekonomik olay otomatik olarak yalnızca benzerlik üzerinden birleştirilmez.

## 5. Enterprise Ontology & Semantic Model

Mevcut Canonical Commerce Model kavramı, ürün/siparişe zorlamadan genel kurumsal varlık ve olayları destekleyecek biçimde araştırılsın. Ortak çekirdek: organizasyon, tüzel kişi, ekonomik olay, karşı taraf, kaynak, varlık, hizmet, sözleşme, işlem, gelir, gider, tahsilat, borç/alacak, zaman, para/birim, konum, hedef, karar ve kanıt. Sektörel uzantılar: ürün/SKU, sipariş, tesis, makine, hat, iş emri, proje, iş paketi, hizmet sözleşmesi, abonelik, taşıma/sevkiyat gibi varlıklar. Kavramlar aynı anlama gelmedikleri sürece aynı tipe zorlanmaz.

- Tenant güven sınırı, holding grubu, tüzel kişilik, departman, maliyet/kâr merkezi, tesis, proje ve çalışma alanı farklı kavramlardır. Kurumsal ilişkiler geçerlilik zamanıyla ve gerektiğinde çoktan çoğa modellenir.
- Müşteriye özel dimension, varlık tipi, ilişki, veri alanı ve olay tipi için kontrollü extension schema yaklaşımı araştırılsın. Küresel tiplerin anlamı tenant tarafından değiştirilemez; özel tanımlar namespace, sürüm, sahibi, tip, birim, doğrulama ve erişim politikası taşır.
- Finansal kayıt, gözlem, tahmin, varsayım, hedef, deney ve simülasyon ayrı türlerdir. Yönetim konsolidasyonu resmî muhasebe konsolidasyonu değildir.
- Metadata registry, semantik model, dependency graph ve knowledge graph teknik adaylardır; grafik veritabanı veya EAV/JSON tabanlı tasarım peşinen seçilmez.

## 6. Ortak zekâ ve sektörel kabiliyet paketleri

| Sektör | Kaynak örnekleri | Metrik/model adayları | Karar örneği |
|---|---|---|---|
| E-ticaret | Mağaza, reklam, ödeme | Katkı payı, CAC, dönüşüm | Fiyat/reklam senaryosu |
| Üretim | ERP, MES, kalite, bakım, enerji | OEE, hurda, birim maliyet, duruş kaybı, kapasite | Hat kapasitesi ve maliyet senaryosu |
| Hizmet/proje | CRM, proje, süre, fatura | Proje marjı, kullanılabilir kapasite, tahsilat riski | Teklif fiyatı ve kaynak planı |
| Holding | Bağlı ortaklık ERP ve finans raporları | Yönetim konsolidasyonu, sermaye verimliliği, bütçe sapması, likidite | Kaynak dağıtım alternatifleri |
| B2B/distribütör | ERP, CRM, sözleşme, sevkiyat | Müşteri/sözleşme marjı, vade, stok sermayesi | Ticari koşul ve stok senaryosu |
| Lojistik | TMS, WMS, fatura | Sevkiyat maliyeti, zamanında teslim, doluluk | Rota/kapasite maliyet senaryosu |
| SaaS/abonelik | Billing, CRM, kullanım verisi | MRR, churn, payback, hizmet maliyeti | Fiyat ve kapasite senaryosu |

Bunlar bilimsel uygunluk ve kullanıcı ihtiyacı doğrulanacak adaylardır. Her sektör için ayrı uygulama, tenant'a özel kod fork'u veya ayrı hesaplama motoru zorunlu değildir. Ortak finansal ve bilimsel motorlara sektörel adapter, varlık tipi, metrik sözleşmesi, model, template ve görünüm eklenebilir. Sektörel paket kavramı ayrı fiyatlandırma planı anlamına gelmez.

Örneğin OEE için planlı üretim süresi, çalışma süresi, ideal çevrim ve kalite ölçümü uygun değilse sonuç hesaplanmaz. Üretimden gelen kapasite artışı otomatik olarak satış artışı veya nedensel kâr artışı kabul edilmez. Birden fazla sektörü bir araya getiren göstergeler ancak uyumlu tanım, dönem, birim, payda ve kapsam varsa karşılaştırılır.

## 7. Custom Analytics, simulation ve adaptif zekâ

[Özel analitik keşif taslağındaki](CUSTOM-ANALYTICS-AND-SIMULATION.md) metrik, filtre, şablon ve simülasyon adayları; ürün yerine proje, tesis, makine, maliyet merkezi, sözleşme, tüzel kişilik veya yetkili özel varlık üzerinde de değerlendirilebilir. Kullanıcının özel formülü için izinli operandlar, tip/birim uyumu, toplama semantiği, null politikası, sürüm, döngü ve hesaplama bütçesi kontrol edilir. Özel metrik platformun IP kapsamındaki formüllerine erişim vermez.

Model uygunluğu iş modeline, veri kapsamına, izinlere, bilimsel doğrulamaya, ekonomik öneme, kaynak bütçesine ve entitlement'a bağlıdır. Ürün/kampanya verisi olmayan şirkete ROAS, checkout, tüketici nörobilimi veya e-ticaret modelleri zorla sunulmaz. Kurumsal ve sektörel senaryo parametreleri, dış dünya olayları ve makro değişkenler uygunluk ölçüsünde ilişkilendirilebilir. Tahminlerin belirsizliği ve kısıtları sunulur; varsayımlar gerçekleşen finansal verileri değiştirmez.

## 8. Örnek production iş akışı (kurgusal)

Bir holdingin üretim, lojistik, danışmanlık ve e-ticaret şirketleri vardır. Üretim şirketi ERP/MES/bakım verisi; lojistik şirketi sevkiyat ve gider; danışmanlık şirketi sözleşme, proje ve süre; mağaza satış ve reklam verisi sağlar. Her kaynak kendi domain kurallarına göre doğrulanır. Yalnızca yetkili ve uygun kapsamlı kayıtlar grup yönetim raporunda konsolide edilir; grup içi gelir/gider eliminasyonu kuralları sürümlenir.

Üretim tesisinde enerji maliyeti artışı ve makine arızası gözlenir. Model, dış enerji fiyatı ve iç operasyon olaylarını ayrı kanıt olarak tutar; üretim adedi, hurda ve maliyet verisiyle uygun ilişkiyi değerlendirir. Kurumsal kârlılık etkisi finansal kayıtlarla mutabakat halinde sunulur. Nedensel etki doğrulanmadıysa hipotez olarak işaretlenir. Yetkili yönetici bakım, vardiya veya enerji senaryolarını simülasyonda karşılaştırır; onaylı karar harici sistemde insan tarafından uygulanır. Gerçek sonuçlar tekrar alınarak karar etkisi ölçülür. E-ticaret şirketinin reklam kayıtları bu analiz için gerekmedikçe kullanılmaz. Platform bu döngüde AI sohbeti sunmaz.

## 9. Güvenlik, veri egemenliği ve işletim

- Her erişim, veri akışı, sorgu, iş, cache, export, bildirim ve paylaşım tenant ve kaynak düzeyinde yetkilendirilir. Holding düzeyi görünürlük tüm çalışanlara veya tüm şirket verilerine sınırsız erişim anlamına gelmez.
- Müşteri verisi, ortak dış veri, platform IP'si ve araştırma ortamı ayrı yönetilir. Diğer tenant'larla model öğrenmesi veya kıyaslama varsayılan olarak yasak; hukuki hak, açık izin ve uygun gizlilik testi gerektirir.
- Hassas çalışan, kişisel, üretim sırrı ve müşteri bilgileri minimize edilir; izinsiz çalışan profilleme, biyometrik gözetim veya hassas kişisel çıkarım yapılmaz.
- Kaynakta ve hedefte erişim iptali, aktarım şifreleme, anahtar yönetimi, denetim, saklama/silme, geri yükleme ve veri yerleşimi politikaları belirlenir. Customer-managed connector veya özel deployment bir ürün/mimari adayıdır; self-hosted dağıtım kararı değildir.
- Compute budget ve backpressure, müşteri başına kaynak kotaları, gecikme görünürlüğü, dead-letter/quarantine, replay ve düzeltme geçmişi; entegrasyon veya LLM arızası finansal çekirdeği durdurmamalıdır.

## 10. Keşif ve kabul koşulları

- İki farklı pilot akış: (A) mevcut e-ticaret finansal doğruluk dilimi; (B) e-ticaretsiz işletmenin kendi ERP/özel veri akışıyla ölçülebilir bir iş sorusunu çözmesi. Pilot B keşifte doğrulanır; MVP'nin tamamına her sektör eklenmez.
- E-ticaret hesabı ve ürün kataloğu olmadan onboarding, bağlantı, veri doğrulama, özel metrik, rapor, filtre, şablon ve uygun simülasyonun çalıştığı test edilir.
- Farklı veri şemaları ve birimler, geç gelen/düzeltilen olay, yinelenen olay, schema drift, eksik veri, kaynak kesintisi, bağlantı iptali ve versiyon rollback testleri hazırlanır.
- En az iki farklı şirketin özel varlıklarının ve metriklerinin birbirine sızmadığı; grup içi izinli konsolidasyonun ayrı olduğu; izinsiz drill-down/export ve özel IP çıkarımının engellendiği negatif testler yapılır.
- İşlemsel doğruluk ve finansal mutabakat, bilimsel model geçerliliği, performans ve tenant maliyeti ayrı ölçülür. Veri aktarımında başarı, finansal veya bilimsel doğruluk kanıtı değildir.
- Açık kararlar: ilk sektör/pilot, canonical model sınırı, extension schema mekanizması, veri sözleşmesi ve connector SDK gereksinimi, inbound/outbound yetkileri, özel ağ yöntemi, deployment, veri lisansı ve mevzuat, kaynak başına SLA/SLO, finansal politikalar. Bunlar bağımsız keşif ve PoC'den sonra ADR ve gereksinim kayıtlarına dönüştürülür.

## 11. Bilgi tabanındaki konum

Bu belge [merkez indeksten](../INDEX.md) erişilen kurumsal ekosistem keşif taslağıdır. Ürün yönü [D-018](../DECISION-REGISTER.md) ile kaydedilmiştir; teknik ve sektörel öneriler onaylı ADR değildir. [Ürün başlangıç taslağı](../PRODUCT-BASELINE.md) ve [mimari hipotezler](../ARCHITECTURE-HYPOTHESES.md) bu yönü kısa bağlantılarla gösterir. Paket içi `sources/`, `SOURCE-INDEX.md`, `source-manifest.json` ve `source-sections.json` bu belge nedeniyle değiştirilmez.
