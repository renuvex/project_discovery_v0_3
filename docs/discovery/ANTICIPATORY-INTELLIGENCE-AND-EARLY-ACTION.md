# Anticipatory Intelligence, Predictive Early Warning & Early Action

> **Belge kartı** · Durum: keşif adayı ([sözlük](../INDEX.md#belge-durumu)) · Okuma katmanı: Y 1, U 15 aday · Ortak yetenekler: [OY-16](../CAPABILITY-MAP.md#oy-16) [OY-23](../CAPABILITY-MAP.md#oy-23) [OY-30](../CAPABILITY-MAP.md#oy-30) [OY-31](../CAPABILITY-MAP.md#oy-31) [OY-32](../CAPABILITY-MAP.md#oy-32)
> Erken sinyal, öngörü, etki, karar penceresi ve yetkili uyarıların bilimsel adayları (AIE).

**Sürüm:** v0.1 | **Tarih:** 26 Kasım 2026 | **Statü:** Ürün kapsamı önerisi ve bağımsız bilimsel keşif sözleşmesi; doğrulanmış model, teknik ADR veya otonom işlem yetkisi değildir. | **Proje adı:** Belirlenmedi.

## 1. Amaç ve temel prensip

Platform, yalnızca geçmişi açıklamamalı veya kullanıcı sorgusuna cevap vermemelidir. İç ve dış dünyada henüz yaygın biçimde fark edilmemiş değişimleri araştırmalı, gerçekleşmiş fakat etkisi işletmeye ulaşmamış olayları tespit etmeli, gelecekteki olası durumları öngörmeli, işletmeye özgü etkilerini hesaplamalı ve karar alınabilecek zaman aralığında uygun kişilere kanıtlı risk/fırsat sinyalleri sunmalıdır. Hedef mümkün olduğunca erken, güvenilir ve ekonomik olarak yararlı öngörüdür; geleceği kesin bilme veya herkesten önce öğrenme garantisi değildir. Öngörü, tespit, senaryo, gerçek kayıt, söylenti ve planlanan olay farklı epistemik sınıflardır.

Deprem erken uyarısı benzetmesi metodolojik bir ilhamdır: USGS ShakeAlert, deprem başladıktan sonra sarsıntı ulaşmadan önce bildirim üretebilir; günler öncesinden kesin deprem tahmini değildir. Bu proje deprem tahmin sistemi veya can güvenliği alarm sistemi değildir. Resmî afet bildirimleri dış bağlam olarak kullanılabilir; kritik güvenlik kararlarında yetkili kurumların ve ilgili mühendislik sistemlerinin yerini almaz.

Yetenek e-ticaret, üretim, hizmet, B2B, lojistik, abonelik, yatırım, holding ve özel kurumsal varlıklar için ortak yatay mekanizma olmalıdır. Entegrasyon zorunlu değildir; izinli dosya veya özel dataset de kullanılabilir. Ancak sürekli canlı uyarı için güncel yeterli veri gerekir; statik dosya kendiliğinden canlı veri oluşturmaz.

## 2. Mevcut ekosistemle ilişki

- [Adaptive Scientific Ecosystem](ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md): model bağlama, dinamik ekonomik maruziyet, Ar-Ge ve kontrollü evrim.
- [Holistic Audit](HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md): HCA-14/16/17/18/23/26 ve ekosistem döngüleri.
- [Custom Analytics & Simulation](CUSTOM-ANALYTICS-AND-SIMULATION.md): kullanıcı koşulları, senaryo, özel şablon ve bildirimler.
- [Enterprise Ecosystem](ENTERPRISE-ECOSYSTEM-INTEGRATION.md): sektör bağımsız model ve yetkili çıkışlar.
- [Competitive Intelligence](COMPETITIVE-INTELLIGENCE.md), [Gap Analysis](PRODUCT-CAPABILITY-GAP-ANALYSIS.md): rakip ve yetenek referansları.
- [AI Agent Policy](../AI-AGENT-POLICY.md), [Decision Register](../DECISION-REGISTER.md), [Product Baseline](../PRODUCT-BASELINE.md), [Architecture Hypotheses](../ARCHITECTURE-HYPOTHESES.md), [Source Index](../SOURCE-INDEX.md).

| Kaynak | Mevcut temel | Bu belgede somutlaştırılan |
|---|---|---|
| SRC-094–096, 100, 102 | Matris, ortak durum, optimizasyon, nedensellik | Bağlama göre risk/fırsat etki grafiği ve karar seçenekleri |
| SRC-105–113 | Model sürümü, backtest, belirsizlik, karar ve sinyal | Uyarı ömrü, erkenlik ölçümü, kalibrasyon ve karar faydası |
| SRC-119–141 | Global olay, söylenti/duyuru ayrımı, etki ve ortak dış veri | Zayıf sinyal, olay öncesi/sonrası, işletmeye ulaşma zamanı |
| SRC-148–162 | Rejim, adaptif uygunluk, bütçe ve orkestrasyon | Zamansal eşikler, olay tetiklemeli yeniden hesaplama |
| SRC-230–233 | Screener, simülasyon, timeline, alert | Karar penceresi, kişiye/role göre uyarı ve izleme |
| SRC-269–293 | Ölçüm, zamansal gerçek, belirsizlik, güvenlik, deney, karar | Önceden kayıtlı tahmin, sonuç takibi, falsifikasyon, yanlış alarm |
| ASI-03/04/05/06/10/12/14/17/19/20 | Model bağlama, ekonomik maruziyet, Ar-Ge | Erken fırsattan araştırma ve hedefe yönelik iyileştirmeye geçiş |

Bu birleştirici belge mevcut kaynakların yerine geçmez. Her yeni yetenek ayrı servis, matris veya veri tabanı gerektirmez. Atomik gereksinimlerde tekrarlar birleştirilir.

## 3. Bilimsel ayrımlar

| Sınıf | Örnek | Çıktı |
|---|---|---|
| Observed event | Tedarikçinin yayımladığı yeni tarife | Kaynaklı gerçek; etki henüz belirsiz olabilir |
| Scheduled event | Duyurulmuş vergi değişikliği tarihi | Plan ve gerçekleşme durumu, olası değişiklik |
| Early detection | Talep veya kusur oranında başlangıç değişimi | Tespit zamanı, karşılaştırma tabanı, hata olasılığı |
| Nowcast | Son dönem talebinin tamamlanmamış kayıtlarla tahmini | Güncel durum tahmini ve revizyon riski |
| Forecast | Önümüzdeki 30 günde stok açığı | Olasılık, tahmin aralığı ve ufuk |
| Horizon scan | Yeni malzeme, trend veya patent sinyali | Araştırma hipotezi; gerekçesiz yüzde yok |
| Conditional scenario | Kur %10 artarsa maliyet | Varsayıma bağlı sonuç; olay olasılığı değildir |
| Decision recommendation | İkinci tedarikçi teklifini değerlendir | Hedef, maliyet, risk, yetki ve seçenekler |

Bir olayın meydana gelme olasılığı, işletmeye etkisinin olasılığı, modelin geçmiş becerisi, veri kalitesi ve aksiyonun başarı olasılığı birbirinden ayrılır. Birleşik belirsizlik hesaplanacaksa bağımlılıklar modellenir; skorlar rastgele çarpılmaz. Doğruluk tek bir evrensel yüzdeyle ifade edilmez. Tek nokta tahmini, karar için gerekli olduğunda uygun özet olarak gösterilebilir; aralık ve varsayımlar kaybolmaz. En olası olay ile en iyi aksiyon aynı şey değildir.

## 4. Birleşik yetenek kayıtları

P0 tasarım ilkesi ve doğrulama gereksinimi; P1 ilgili alan teslimatı; P2 ileri bilimsel fizibilite. Tümü ilk sürümde zorunlu değildir.

| ID | Yetenek | Somut işlev | Öncelik |
|---|---|---|---|
| AIE-01 | Horizon Scanning & Weak Signals | İzinli iç/dış veri, akademik ve pazar sinyalleri | P1 |
| AIE-02 | Signal Quality & Corroboration | Kaynak bağımsızlığı, dedup, güven, stale ve çelişki | P0 |
| AIE-03 | Leading Indicator Discovery | Önden gelen göstergeler, lag, artımlı beceri, çoklu test | P1 |
| AIE-04 | Nowcasting & Regime Detection | Güncel durum, change point, drift, anomali ayrımı | P1 |
| AIE-05 | Probabilistic Forecasting | Olay/zaman/büyüklük dağılımları ve uygun tahminler | P1 |
| AIE-06 | Exposure & Impact Propagation | Varlık/şirket/rota/sektör bazında doğrudan ve dolaylı etki | P0 |
| AIE-07 | Forecast Verification & Calibration | Point-in-time backtest, calibration, skill, aralık kapsaması | P0 |
| AIE-08 | Action Window Intelligence | Tahmini etki zamanı, hazırlık süresi, karar son tarihi | P0 |
| AIE-09 | Opportunity & Risk Radar | Pozitif/negatif etki, önem, fırsat ömrü, portföy | P1 |
| AIE-10 | Decision under Uncertainty | Çok amaçlı, risk duyarlı maliyet-fayda ve robust alternatifler | P0/P1 |
| AIE-11 | Early Action Policy | Yetkili uyarı, eskalasyon, onay, aksiyon planı ve süre | P0 |
| AIE-12 | Event & Alert Lifecycle | Yeni, izleniyor, aktif, revize, geri çekildi, süresi doldu, kapandı | P0 |
| AIE-13 | Dynamic Research & Value of Information | Eksik veriyi araştır, maliyeti ve zaman değerini sınırla | P1 |
| AIE-14 | Forward/Inverse Scenario Link | Uyarıdan Strategy Lab ve hedefe yönelik Ar-Ge'ye geçiş | P1 |
| AIE-15 | Decision Outcome & Policy Learning | Tahmin, aksiyon, sonuç, karşıolgusal etki ve model denetimi | P0 |
| AIE-16 | Novel Pattern & Tail Risk Research | Rejim, nadir olay, bilinmeyen koşul, stres senaryosu | P2 |

## 5. Algılama ve yöntem adayları

İç kaynaklar: satış ve sipariş, iade, yorum, destek, ödeme, stok, BOM, üretim, kalite, arıza, sözleşme, tedarik, nakit, kullanıcı tanımlı varlıklar. Dış kaynaklar: izinli pazar ve rakip verileri, arama eğilimleri, açık ekonomik istatistikler, resmi açıklama ve mevzuat, bölge/rota/lojistik, emtia, kur, enerji, araştırma, patent ve lisanslı veri. Psikoloji, renk, nörobilim ve duyusal ölçümler yalnızca geçerli bilimsel bağlam ve yeterli veriyle; davranışsal proxy nörolojik ölçüm değildir. Ortak izinli dış veri tekrar tekrar toplanmaz; lisans, coğrafya ve erişim koşulları ayrı denetlenir. Firma etkileri tenant özeldir. Dış belgeler güvenilmeyen içeriktir, sistem talimatı değildir.

| Problem | Yöntem adayları | Sınır |
|---|---|---|
| Zayıf sinyal | Trend decomposition, burst detection, karşılaştırmalı oranlar | Düşük örneklem, bot, reklam etkisi, mevsimsellik |
| Rejim değişimi | CUSUM, Bayesian change point, state-space | Sinyal ≠ neden; yanlış alarm ve gecikme dengesi |
| Talep ve fiyat | Hiyerarşik zaman serisi, dinamik regresyon, ensemble | Naif/mevsimsel baseline, yeni ürün belirsizliği |
| Olay zamanı | Survival/hazard modelleri | Sansürleme, competing risks, uygun hazard tanımı |
| Nadir risk | Senaryo/stres testi, uygun extreme value yöntemleri | Yetersiz örneklemde kesin olasılık yok |
| Etki ağı | Causal graph, system dynamics, network ve coupled models | Nedensellik varsayımları, ortak şok, çift sayım |
| Karar | Beklenen fayda, stochastic/robust optimization, Pareto, regret | Kısıt, insan onayı, geri alınabilirlik |
| Ek veri | Value of Information, sequential design | Maliyet, karar son tarihi, araştırma sınırı |

Bunlar teknoloji veya yöntem seçimi değil; ASI açık bilim ve araştırma-to-metric sözleşmesi kapsamında bağımsız karşılaştırılacak adaylardır. Patent/makale/kod/veri kullanım hakları ayrı doğrulanır. Özellikle arama hacmi, yorum hızı, sosyal trend ve rakip görünürlüğü gerçek satış değildir. Popülerlik, nedensellik veya kalıcı fırsat anlamına gelmez.

## 6. Uçtan uca çalışma sözleşmesi

1. Gözlem: olayın gerçekleşme, kaynak yayın, edinim ve modelin kullanabildiği zamanları ayrı sakla.
2. Doğrulama: tekrar eden aynı kaynakları tekilleştir; yanlış, bayat veya izin dışı veriyi karantinaya al.
3. Bağlam: tenant, şirket, varlık, bölge, sektör, dönem, kontrat ve gerçek maruziyeti çöz.
4. Keşif: önden gelen göstergeleri, alternatif açıklamaları ve eksik veri alanlarını bul.
5. Uygunluk: veri, yöntem, bilimsel geçerlilik, bütçe, yetki ve kullanım hakkı kapıları.
6. Öngörü: uygun hedef ve ufuk için olasılık dağılımı/aralık; değilse hipotez veya abstention.
7. Etki: ilgili matrislerde doğrudan/dolaylı etkileri ve ortak belirsizliği yay; ilgisiz modelleri çalıştırma.
8. Zaman: etki ufkunu, işlem hazırlık süresini, güncelleme aralığını ve karar penceresini belirle.
9. Karar: bekle, izle, araştır, küçük pilot, alternatif eylem ve uygun ana öneriyi karşılaştır.
10. Uyarı: yetkili kullanıcıya önem, kanıt, zaman, seçenek ve sınırlama ile ilet.
11. Aksiyon: onay, görev/senaryo bağlantısı; varsayılan olarak harici sistemlerde yazma yok.
12. Öğrenme: tahminin orijinal kaydı ve gerçekleşen sonucu, varsa aksiyon etkisiyle ayrı ölç; model değişikliği yalnızca kontrollü yayın süreciyle.

Yeni bilgi gelirse aynı uyarı revize edilir; önceki tahmin silinmez. Sinyal geri çekilmesi de bildirilir. Uyarıların birleşmesi, cooldown, eşik histerezisi, eskalasyon ve kota ile alarm yorgunluğu önlenir. Acil ve yüksek etkili olaylarda gereksiz geciktirme önlenmeli; eşikler model ve müşteri politikasıyla doğrulanmalıdır. Aynı olayı aynı kişiye defalarca göndermek başarı değildir.

## 7. Tahmin ve karar matematiği

Standart araştırma referansları; özgün IP iddiası değildir:

- Olay tahmini: `p = P(E gerçekleşir | t anında erişilebilir bilgi, H ufku)`. E açıkça tanımlanır; örn. 30 gün içinde belirli ürünün stok açığına girmesi.
- Tahmin zamanı aralığı, büyüklük dağılımı ve koşullu/koşulsuz tahmin ayrımı. Olay olasılığı P(E), şok büyüklüğü ve etki dağılımı farklı çıktılardır.
- Brier skoru: `BS = mean((p_i - y_i)^2)`; y 0/1, düşük daha iyi. Referans beceri `BSS = 1 - BS/BS_ref` (referans pozitifse). Kalibrasyon grafiği, örneklem büyüklüğü ve belirsizlikle beraber kullanılır. Tekil bir tahminin %70 çıkması modelin %70 doğru olduğu anlamına gelmez.
- Çok olasılıklı senaryolarda toplama yalnızca birbirini dışlayan ve tam kapsamlı olaylar için; ortak bağımlılıklar korunur.
- Tahmin aralığı için kapsama ve genişlik birlikte; sayısal tahmin için MAE/RMSE ve uygun probabilistic score (CRPS/pinball); MAPE sıfıra yakın sonuçlarda sakıncalıdır. Ufuk ve segment bazında raporla.
- Uyarı becerisi: precision, recall, false-alarm rate ve missed-event rate; nadir olaylarda PR-AUC, taban oranı, olay bazlı eşleştirme. Tek bir accuracy skoru yeterli değildir.
- Gerçekleşen olay için gözlenen ön süre `t_event - t_alert`; karar için tahmini kalan süre `t_impact_est - now - t_preparation`, tümü zaman belirsizliğiyle. Başarısız uyarılar ve hiç uyarı verilmeyen olaylar da değerlendirilir.
- Basit maliyet/kayıp modeli: risk-nötr ve tek ikili olayda, aksiyonun kesin maliyeti C, olay olursa önlenebilir kayıp L > 0 ise beklenen net fayda `p*L-C`. Eşik `p>C/L`; eşitlikte ilgisizlik. Kısmi etki, başarısız aksiyon, birden çok durum, nakit kısıtı ve risk toleransı varsa daha kapsamlı fayda modeli gerekir.
- Çok durumlu seçenek: `a* = argmax_a sum_s P(s|I_t)*U(a,s)`; geçerli kısıtlar, downside, risk toleransı, geri alınabilirlik ve no-action dahil. Olasılıklar yoksa stres/robust karar yaklaşımı araştırılır; rastgele ağırlık verilmez.
- Value of Information: yeni araştırmanın beklenen karar faydası eksi araştırma maliyeti ve gecikme kaybı. Araştırmayı uzatmak her durumda faydalı değildir.

## 8. Örnek — erken risk sinyali (tamamen kurgusal)

Bir üretici ambalaj girdisinde 30 gün içinde önemli maliyet artışı olabileceğine ilişkin sinyal alıyor. Tedarikçi teklifleri, ilgili emtia, lojistik ve sözleşme maruziyeti birlikte inceleniyor. Varsayımsal, kalibre edilmiş olduğu farz edilen olasılık %65; önlenebilir kayıp 400.000 TL; alternatif tedarik rezervasyonunun maliyeti 100.000 TL. Basit varsayımlar altında beklenen net fayda 160.000 TL. Eşik %25. Bu sayı gerçek tahmin veya garanti değildir. Daha çok stok tutmanın finansman/depolama etkileri ve alternatif tedarikçinin kalite, teslimat, mevzuat ve diğer maliyetleri ayrıca değerlendirilir. Etki 21 gün sonra bekleniyor ve hazırlık 12 gün sürüyorsa yaklaşık 9 günlük karar penceresi vardır; zaman belirsizliği ayrıca gösterilir. Kullanıcı alternatif teklif isteyebilir, Strategy Lab'de senaryo açabilir veya izlemeye alabilir. Satın alma otomatik yapılmaz.

Fırsat örneği: kategoride izinli arama verileri, bağımsız talep sinyalleri, müşteri yorumları ve rakip boşluğu yeni ürün konseptini işaret edebilir. Sistem mevcut ürün portföyü, maliyet, üretim, bölgesel dağıtım, davranış, ödeme, nörobilim/algı (yalnızca geçerli kanıt), küresel olay ve finans koşullarıyla araştırır. Yeni ürün geliştirme süresi fırsatın tahmini ömrünü aşıyorsa bunu gösterir; doğrudan ürün üretimi önermeyebilir. Küçük pilot, mevcut ürünün seçici iyileştirilmesi veya hiç yatırım yapmama daha iyi olabilir.

## 9. Uyarı kaydı ve deneyim

Uyarı kartı: olay/varlık ve hedef, sınıf, önem, olay olasılığı (mevcutsa), tahmin ufku/aralığı, veri güncelliği ve kapsama, etki aralığı, hangi işletme/varlık/segment etkilenebilir, alternatif nedenler, güven sınırlamaları, tahmini karar son tarihi, eylemsizlik ve önerilen seçenek, hazırlık maliyeti, sahip/onaycı, kaynak bağlantıları (izinli), senaryo bağlantısı, model/metric sürüm ID, yayın ve revizyon zamanı, son geçerlilik, geri çekilme ve gerçekleşme durumu. Özel formüller/weights/IP açığa çıkmaz; yetkili kullanıcıya gözlenen kaynaklar, model sınırları, standart finansal hesaplar ve karar gerekçesi gösterilir. Olay olasılığına ilişkin kanıt eksikse yüzde yerine izleme/araştırma durumu gösterilir.

Örnek durumlar: `watch → qualifying → active → updated → expired/withdrawn/resolved`. İş kararı ayrı yaşam döngüsüdür: `proposed → reviewed → approved/rejected → executed → measured`. Onaylanmış karar tahmini gerçek yapmaz. Uyarı bildirimi ile harici işlem yetkisi aynı değildir. İnsan onayı gerektiren ticari işlemler varsayılan olarak manuel veya harici sistemde uygulanır. Kullanıcıya açık AI chatbot yok. Model çekirdeği LLM'den bağımsızdır.

## 10. Matrislerle ortak çalışma

| Aile | Örnek erken sinyal | Karar bağlantısı |
|---|---|---|
| Finans/maliyet/nakit | Marj sıkışması, tahsilat gecikmesi | Nakit rezervi, fiyat/maliyet senaryosu |
| Ürün/pazar/rekabet | Karşılanmamış ihtiyaç, talep doygunluğu | Yeni konsept, ürün kurtarma, portföy |
| Reklam/organik | Doygunluk, talep kayması | Kontrollü bütçe/kreatif deneyi |
| Müşteri/ödeme/sadakat | Yenileme riski, ödeme tercihi değişimi | Hizmet ve teklif senaryosu |
| İade/kalite/lojistik | Parti anomali, rota ve hasar riski | Kalite testi, ambalaj ve dağıtım Ar-Ge |
| Makro/global | Kur, enerji, tarife, bölgesel olay | Şirkete özgü exposure, stress-test |
| Üretim/tedarik | Kapasite, stok, teslimat, bakım riski | İnsan onaylı plan, tedarik alternatifi |
| Algı/davranış | Doğrulanabilir tüketici tercihi değişimi | Kontrollü araştırma ve ürün testi |
| Holding | Birden çok şirketin ortak şoka maruziyeti | Konsolidasyon, sermaye/risk senaryosu |
| Özel kurumsal matris | Müşteri tanımlı metrik eşiği | İzinli şablon ve aksiyon akışı |

Yeni bilimsel metrik adayları: Signal Novelty, Leading Indicator Skill, Signal Persistence, Exposure Coverage, Warning Lead Time, Decision Window Remaining, Opportunity Lifetime, Expected Avoidable Loss, Expected Incremental Benefit, Forecast Calibration Error, Alert Fatigue, Decision Regret. Bunlar yeni formüller olarak onaylanmış değildir. Mevcut standart metriklerden ayrım, birim, hedef, örneklem, bilimsel dayanak, genellenebilirlik ve ekonomik artımlı değer araştırılır. Tümüne tek bileşik puan vermek zorunlu değildir.

## 11. Bilimsel doğrulama ve güvenlik kapıları

- Point-in-time ve as-of dataset; yayın, edinim, revizyon ve sonuç zamanları korunur. Geriye dönük bilgi sızıntısı yasak.
- Rolling-origin test, zamansal ve varlık bazlı holdout, kalibrasyon ayrımı, basit baseline, out-of-sample ve uygun canlı shadow test. Nadir olayların örneklem sınırlaması gösterilir.
- Çoklu hipotez testleri, seçilim/survivorship bias, farklı sağlayıcıların aynı haberden türemesi, feedback ve model drift kontrol edilir.
- Tahmin becerisi ile karar değeri ayrı izlenir. Başarılı aksiyon sonucu risk gerçekleşmemiş olabilir; tek başına yanlış alarm sayılmaz. Karşıolgusal fayda deney veya uygun nedensel varsayım yoksa kanıtlanmış gibi gösterilmez.
- Her tahmin yayınlandığı anda immutable veya denetlenebilir sürümlü kaydedilir. Model ve karar kriterleri sonradan değişse de orijinal kaydı koru.
- Tenant, model, kaynak lisansı, IP, alıcı yetkisi, kaynak kullanımı ve güvenlik politikaları her çalıştırmada denetlenir. Kurumsal uyarılar diğer tenant'lara sızmaz. Dış veri güvenilmeyen girdi.
- Sistem yetersiz veri, drift, çözümsüzlük, bayat feed veya aşırı belirsizlikte abstain eder; önceki sonucu güncelmiş gibi göstermez. Gerçek kritik güvenlik uyarıları için yetkili resmî kaynaklara yönlendirir.
- Otomatik otonom ticari işlem yok: varsayılan read-only. Bildirim, görev ve senaryo açma ayrı izinli işlemlerdir; para transferi, satın alma, reklam/fiyat değiştirme kapsam genişletmesi ve açık onay gerektirir.

## 12. Kabul testleri (taslak)

| ID | Test | Geçiş koşulu |
|---|---|---|
| AIE-T01 | Tekrarlanan dış haber | Ortak kaynak bağımsız kanıt gibi sayılmaz |
| AIE-T02 | Sonradan yayımlanan veri | Geçmiş tahmine giremez |
| AIE-T03 | Eksik/bayat feed | Canlı kesin tahmin yok; durum açık |
| AIE-T04 | İki tenant aynı olay | Ayrı maruziyet ve izin; veri sızıntısı yok |
| AIE-T05 | Nadir olay | Taban oranı, precision/recall ve yanlış alarm gösterilir |
| AIE-T06 | Kalibrasyon | Referansla, ayrılmış testle ve ufka göre raporlanır |
| AIE-T07 | Erken ama uygulanamaz uyarı | Hazırlık süresi karar penceresini aşarsa işaretlenir |
| AIE-T08 | %65 olay, 100K maliyet, 400K kayıp | Basit varsayımlarda 160K beklenen net fayda; gerçek sonuç değildir |
| AIE-T09 | Geri çekilen sinyal | Revizyon ve önceki kayıt görünür; ilgili kullanıcı bilgilendirilir |
| AIE-T10 | Alarm fırtınası | Dedup, cooldown/eskalasyon ile politikaya uygun |
| AIE-T11 | İlgisiz model | Aktivasyon reddedilir; gerekçe tutulur |
| AIE-T12 | No-action daha uygun | Sistem öneri üretmeye zorlanmaz |
| AIE-T13 | Harici işlem | Onaysız fiyat/reklam/satın alma değişmez |
| AIE-T14 | Statik dosya | Güncellik ve canlı uyarı sınırlaması görünür |
| AIE-T15 | Aksiyon sonrası risk gerçekleşmez | Tahmin, aksiyon ve karşıolgusal fayda birbirine karıştırılmaz |
| AIE-T16 | Özgün model yükseltmesi | Test ve onay olmadan üretimde formül değişmez |

PoC: Bir e-ticaret stok/marj sinyali ile e-ticaret dışı tedarik/kalite sinyalini aynı yatay sözleşmede doğrula. Önce geçmiş as-of replay ve shadow çalışma, sonra yetkili sınırlı pilot. Başarı kriterleri gerçek müşteri hedefi, olay taban oranı, hazırlık süresi ve yanlış alarm maliyeti ile belirlenir. Evrensel %90 gibi hedef uydurulmaz. Karşılaştırma; naif eşik, mevsimsel baseline ve uygun bilimsel yöntem. Başarısız model durdurulur veya araştırma düzeyinde kalır.

## 13. Referanslar

Aşağıdaki resmi veya araştırma kaynakları hedefli web aramasında incelenen referanslardır. Ürün veya veri API lisansları ayrıca doğrulanacaktır; rakiplerin özel modelleri hakkında çıkarım yoktur.

1. [USGS — Earthquake early warning, forecasts, probabilities and prediction](https://www.usgs.gov/faqs/what-difference-between-earthquake-early-warning-earthquake-forecasts-earthquake-probabilities?field_release_date_value=&items_per_page=6&page=1&qt-news_science_products=0&type=All) — erken tespit ve tahmin ayrımı.
2. [USGS — Earthquake Early Warning Overview](https://www.usgs.gov/programs/earthquake-hazards/science/earthquake-early-warning-overview) — algılama, iletim, erken uyarı ve teknik sınırlar.
3. [OECD — Strategic Foresight](https://www.oecd.org/en/about/programmes/strategic-foresight.html) — horizon scanning ve gelecek koşulları.
4. [OECD — Using foresight to anticipate emerging critical risks](https://www.oecd.org/en/publications/using-foresight-to-anticipate-emerging-critical-risks_84820cd8-en.html) — zayıf sinyal ve kritik risk keşfi.
5. [OECD — Futures & Foresight](https://oecd-opsi.org/guide/futures-and-foresight/) — foresight ile olasılıksal tahmin ayrımı.
6. [WMO — Early Warnings for All](https://wmo.int/all-activities/build-resilience/early-warnings-all) — risk bilgisi, gözlem/tahmin, iletim ve hazırlık/yanıt.
7. [WMO — Monitoring Progress](https://wmo.int/resources/meteoworld/meteoworld-march-2024/early-warnings-all-monitoring-progress) — dört uçtan uca bileşenin izlenmesi.
8. [ECMWF — Probabilistic Data / Forecast User Guide](https://confluence.ecmwf.int/spaces/FUG/pages/673551875/Section%2B12.B%2BStatistical%2BConcepts%2B-%2BProbabilistic%2BData) — kalibrasyon, Brier ve cost-loss karar modeli.
9. [ECMWF — Deterministic Data / Forecast User Guide](https://confluence.ecmwf.int/spaces/FUG/pages/673551834/Section%2B12.A%2BStatistical%2BConcepts%2B-%2BDeterministic%2BData) — tahmin becerisi ve karar değeri ayrımı.
10. [Impact Forecasting to Support Emergency Management of Natural Hazards](https://doi.org/10.1029/2020RG000704) — olay yerine maruziyet ve etki temelli tahmin; bilimsel yöntem aktarımı için, afet tahmin ürünü iddiası değil.
11. [PredictHQ — Real-world context for forecasting](https://www.predicthq.com/use-cases/visualizations-insights) — ticari olay verilerinin talep planlamasında kullanımı; sağlayıcı beyanı, bağımsız benchmark değil.

## 14. Entegrasyon ve karar politikası

Bu belge proje kökünde tutulur ve [merkez indeksten](../INDEX.md) keşif girdisi olarak erişilir.

Bu yerleştirme AIE adaylarını onaylı ürün kapsamına dönüştürmez. Kapsam kararı gerektiğinde kullanıcı onayı ve doğrulama kanıtıyla karar kaydına sıradaki uygun kimlikle alınır. Ürün temeli ve mimari hipotezler bu belgeye kısa referans verir; sabit kaynaklar ve manifest değiştirilmez. AIE kayıtları ASI/HCA/GAP/SRC ile ilişkilendirilir. Yeni alert motoru, broker, ML modeli, global tarayıcı veya özel metrik otomatik teknik seçim değildir. Önce mevcut çekirdekten yeniden kullanım değerlendirilir.

**Sınırlar:** Bu belge ilgili orijinal kaynak bölümleri ve önceki ek belge, hedefli web araştırması ve bu konuşmanın sentezidir. Tam atomik gereksinim denetimi, özel formül geliştirme, deney, model kalibrasyonu, ticari API/lisans testi veya rakip ürün benchmark yapılmamıştır. Sayılar kurgusaldır. Hedef erken ve yararlı karar desteği; kesin gelecek tahmini veya garanti edilmiş ticari fayda değildir.
