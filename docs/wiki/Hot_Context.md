# Kısa çalışma bağlamı

## Şu an

Bu klasör keşif/dokümantasyon paketidir; ürün kodu yoktur. 4 Aralık 2026'dan beri Git deposu (`origin`: GitHub) ve `experiments/arch-spike/` altında kısa ömürlü bir mimari deneme vardır. İlk satış altyapısı ikas ve ilk kurulum yolu mağazaya özel uygulama olarak seçildi; mimari deneme kullanıcının kendi mağazasından salt okunur sipariş, ürün ve tahsilat verisi okudu ([canlı gözlem](../integrations/commerce-platforms/IKAS.md#canli-gozlem-2026-12-04)). Bu deneme ürün kodu veya üretim bağlantısı değildir. Ayrıntı: [Current_Status.md](01_Project/Current_Status.md).

Faz, Faz 0 işleri ve faz geçişi listesi: [Current_Status → Mevcut faz](01_Project/Current_Status.md#mevcut-faz).

## Bilinmesi gereken sınırlar

- Mimari denemenin açık teknik belirsizlikleri ve riskleri, kapanış yöntemi ve kapısıyla [Open_Questions → Teknik belirsizlikler](01_Project/Open_Questions.md#teknik-belirsizlikler) tablosunda izlenir; kapısı gelen satır kapanmadan o faza geçilmez.
- Yeni görev önce [AGENTS.md](../../AGENTS.md) ve [merkez indeks](../INDEX.md) üzerinden yönlendirilir; bütün uzun belgeler her oturumda yeniden okunmaz.
- [D-006/008/013/014/016/017/018/019/020/021/023/024/025/026/027/028/029/030/031/032/033/034/035/036/037/038/039/040/041/042/043/044/045/046](../DECISION-REGISTER.md) onaylı kapsam/entegrasyon/pilot kararlarıdır. D-002'nin ilk satış altyapısı kısmı ikas olarak belirlendi; diğer sağlayıcılar ve D-001–012/015'in geri kalanı açıktır. Araştırma belgelerindeki adaylar teslimat onayı değildir.
- Bir yetenek üzerinde çalışmadan önce [ortak yetenek haritasından](../CAPABILITY-MAP.md) ilgili OY grubunu ve katmanını bul; pilot görevlerinde Y/U katmanı belgelerini açma.
- Önemli mimari, teknoloji, bilimsel yöntem ve altyapı kararlarında [araştırma ve karar standardı](../RESEARCH-AND-DECISION-STANDARD.md) uygulanır; bulgular problem alanı başına [bilgi kütüphanesi](../INDEX.md#bilgi-kutuphanesi) notunda tutulur. Araştırma geliştirme onayı değildir.
- [sources/](../sources) içindeki 14 kopya sabittir. Dışarıdaki `rapor.md` ve `rapor-parcalari` kaynak indeksine eklenmez.
- [Entegrasyon kaydında](../INDEX.md#api-entegrasyon-kaydi) ilk satış sağlayıcısı ikas'tır. [İkas sözleşmesi](../integrations/commerce-platforms/IKAS.md) resmî v2 şemayı ve sınırlı başka proje gözlemini ayırır; bu ürün için canlı veri akışı veya finansal kabul varsayılmaz. OAuth kurulum yalnız ürün sahibi ayrıca isterse ele alınır.
- [Çoklu kaynak ve finansal veri yeterliliği](../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md) bağlantı sırası, tarih kapsamı, gider eşlemesi, manuel düzeltme, rapor uyarıları ve sağlayıcıya özgü sipariş–fatura yaşam döngüsü için inceleme taslağıdır; Paraşüt zorunlu bağlantı değildir, kesin finansal kural veya uygulanmış ekran yoktur.

## Sonraki okuma

[Güncel durum ve kapılar](01_Project/Current_Status.md) · [Açık sorular](01_Project/Open_Questions.md) · [Göreve göre belge yolları](../../AGENTS.md)

Bu sayfa yalnız kalıcı olarak önemli bağlam değişirse kısaca güncellenir; iş günlüğü olarak kullanılmaz.
