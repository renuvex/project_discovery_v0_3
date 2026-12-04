---
id: POL-AI-001
status: approved-product-constraint
version: 0.2.0
---
# AI ve ajan kullanım sınırları — sohbet içermeyen ticari zekâ

[Merkez indeks](INDEX.md) · [Ürün başlangıcı](PRODUCT-BASELINE.md) · [Mimari hipotezler](ARCHITECTURE-HYPOTHESES.md) · [Karar kaydı](DECISION-REGISTER.md)

## Kullanıcı kararı

Platform son kullanıcıya bir AI sohbet ürünü sunmaz. Chatbot, AI asistanı/copilot sohbet arayüzü, serbest metinle ajanla konuşma, konuşma geçmişi ve sohbet tabanlı analiz ürün kapsamı dışındadır. Bu karar SRC-198 içindeki kullanıcıya açık AI assistant/chatbot olasılığını geçersiz kılar. Kaynaklar tarihsel girdi olarak aynen korunur. SRC-174 sonrası arama adayları sohbet özelliği için gerekçe oluşturmaz; konuşma dışı doğal dilde arama ayrı, henüz onaylanmamış bir ürün kararıdır. İnsanlar arası kurumsal iş birliği ve yorumlar bu AI sohbet yasağı ile karıştırılmaz.

## Hesaplama ve görev sınırları

- Finansal doğruluk, merkezi Metric/Formula Registry, veri sözleşmeleri, Matrix/Indicator/Model Registry ve onaylı bilimsel yöntemlerden sağlanır. AI/LLM finansal tutar veya bilimsel model çıktısı için doğruluk kaynağı değildir.
- Gerektiğinde AI/ajanlar kaynak keşfi, sınıflandırma, kanıt değerlendirme, görev orkestrasyonu ve yetkilendirilmiş sonuçların açıklamasında kullanılabilir. Ajanlar onaylı motorları tanımlı sözleşmeler üzerinden çağırır; her görev için LLM kullanılması gerekmez.
- Yeni hipotez, formül veya model önerisi üretilebilir; öneri doğrudan üretim formüllerini, ağırlıkları veya finansal kayıtları değiştiremez. Araştırma, doğrulama, inceleme, sürümleme ve kontrollü yayın kapıları zorunludur.
- Son kullanıcıya sonuçlar dashboard, analiz terminali, metrik kartı, bağlamsal açıklama, risk/fırsat sinyali, bildirim veya yapılandırılmış rapor olarak sunulabilir. Standart açıklamalarda deterministik şablonlar tercih edilebilir; AI açıklaması varsa kaynak ve belirsizlik sınırları korunur.
- Harici LLM kullanımı zorunlu değildir. Harici veya yerel modeller yalnızca kanıtlanmış ihtiyaç, güvenlik, lisans ve maliyet koşullarına göre değerlendirilir; gerektiğinde model adapter'ı kullanılır. LLM kesintisi finansal çekirdeği veya LLM gerektirmeyen analizi durduramaz.
- Ajan bağlamı tenant ve görev bazında sınırlandırılır. Özel formüller, katsayılar, kod ve araştırma dokümanları yetkisiz ajanlara veya üçüncü taraf modellere aktarılmaz. Dış veri güvenilmez kabul edilir. Üretim değişikliği ve dış sisteme yazma ayrı yetki/onay gerektirir.
- Ürünü geliştiren yazılım ajanları ile ürünün çalışma zamanındaki ajanlar farklıdır; geliştirme ajanlarının varlığı müşteriye bir sohbet özelliği sunulmasını gerektirmez.

## Kabul kriterleri (taslak)

1. Müşteri arayüzünde AI sohbet sayfası, konuşma kutusu veya ajan sohbet API'si bulunmaz.
2. Referans finansal ve deterministik analitik sonuçlar LLM olmadan yeniden üretilebilir.
3. AI ile sunulan bulgular yetkilendirilmiş kaynak/hesaplama sonuçlarına dayanır; desteklenmeyen iddialar kesin bulgu olarak sunulmaz.
4. Ajan erişim ve model yayın sınırları negatif testlerle doğrulanır; tenant verisi ve özel bilimsel bilgi korunur.

Bu belge ürün kapsamı kararını kaydeder; ajan sayısını, runtime'ı, model sağlayıcısını, bilimsel yöntemleri veya fiziksel servis topolojisini kesinleştirmez.
