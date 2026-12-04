# Konsolide ürün başlangıç taslağı

[Merkez indeks](INDEX.md) · [Kaynak indeksi](SOURCE-INDEX.md) · [Mimari hipotezler](ARCHITECTURE-HYPOTHESES.md)

Ürün tanımı: global, multi-tenant, enterprise scientific commerce intelligence platform. İlk ürün kimliği mevcut ticaret sistemlerinden veri toplayan, doğrulayan ve karar desteği sağlayan bağımsız zekâ katmanıdır; ERP/CRM/muhasebe/ödeme işleme sisteminin yerini almak başlangıç hedefi değildir (SRC-005, 008, 030, 046, 285).

| Önerilen yetenek grubu | Kaynak bölümleri | Temel sorumluluk |
|---|---|---|
| Organization & Identity | 68–70, 243–252 | Tenant, organizasyon, roller, çalışma bağlamı |
| Integration & Commerce Facts | 2–5, 11–14, 31–47 | Kaynak verisi, merkezi kimlik, senkronizasyon, mutabakat |
| Financial Truth | 6–11, 13–14, 48–67, 74–75, 285 | Zamansal maliyet, ödeme, gelir, gider, kur, iade, konsolidasyon |
| Semantic Analytics | 15–21, 72, 94–95, 270–273 | Ortak metrik/dimension sözleşmeleri, sorgu ve toplama doğruluğu |
| Scientific Research & Computation | 88–118, 234–242, 269–282 | Formüller, modeller, deneyler, tahmin, güvenilirlik |
| External & Adaptive Intelligence | 119–162 | Olay, ekonomi, uygunluk, seçici hesaplama |
| Product Experience | 163–186, 203–242 | Rehberli panel, terminal, screener, Strategy Lab |
| Security, IP & Governance | 187–202, 243–268, 269–293 | İzolasyon, paylaşım, IP, maliyet, kalite kapıları |

## Önerilen ilk uçtan uca ürün dilimi (onay bekliyor)

Tenant/üyelik → seçilmiş satış kanalı → ham ve normalize kayıt → ürün eşleştirme → maliyet/vergi/ödeme/iade → mutabakat → kârlılık metriği → denetlenebilir dashboard. Veri eksikliği sıfır sayılmaz. Aynı olayın birden fazla kaynaktan gelmesi yeni gelir yaratmaz. Global veri modeli ilk dilimden önce tasarlanır; bütün ülkeler ve sağlayıcılar ilk sürümde uygulanmaz (SRC-029). Fazlara bölünmüş kapsam ve ölçülebilir kabul kriterleri: [PILOT-SLICE.md](PILOT-SLICE.md).

## Değişmez kaynak ilkelerinin önerilen öncelik sırası

1. Yetkilendirme, tenant izolasyonu, veri gizliliği ve finansal doğruluk.
2. SRC-187–202: özel bilimsel yöntemlerin korunması; kullanıcı kendi finansal kayıtlarını denetleyebilir, standart formülleri anlayabilir. Bu bölümler önceki açıklanabilirlik önerilerindeki özel formül açıklamalarına üstün gelir.
3. Bilimsel geçerlilik; tahmin/hipotez ile gözlem ayrımı, karar vermeme hakkı.
4. Ürün değeri, performans ve ekonomik sürdürülebilirlik.

Bu belge bir sentez taslağıdır; her atomik iş kuralı ve kabul testi henüz çıkartılmadı.

## Sektörler arası keşif yönü

E-ticaret verisi olmayan şirket ve holdinglerin kendi izinli sistemlerini bağlayarak ortak ölçüm, finansal analiz ve bilimsel karar desteğinden yararlanması [D-018](DECISION-REGISTER.md) kapsamında araştırılır. [Kurumsal ekosistem taslağı](discovery/ENTERPRISE-ECOSYSTEM-INTEGRATION.md) veri sözleşmesi, sektörel semantik ve güven sınırlarının adaylarını açıklar; ilk pilot sektör, yetenekler ve MVP sırası henüz onaylanmamıştır.

### Keşif belgeleri ve özel sınırları

Aşağıdaki belgelerin tümü keşif adayıdır ([belge durumu sözlüğü](INDEX.md#belge-durumu)); onaylı teslimat kapsamı değildir. Adayların ortak yeteneklere ve pilot/yakın/uzun vadeli katmanlara yerleşimi [ortak yetenek haritasındadır](CAPABILITY-MAP.md). "Ayrıca değildir" sütunu yalnız o belgeye özgü sınırı korur.

| Belge | Önek | Topladığı adaylar | Ayrıca değildir |
|---|---|---|---|
| [Uyarlanabilir bilimsel ekosistem](discovery/ADAPTIVE-SCIENTIFIC-ECOSYSTEM-AND-INNOVATION.md) | ASI | Açık bilimden metrik geliştirme, dinamik ekonomik etkiler, inovasyon yaşam döngüsü | — |
| [Erken öngörü ve aksiyon](discovery/ANTICIPATORY-INTELLIGENCE-AND-EARLY-ACTION.md) | AIE | Kaynaklı sinyal, işletmeye özgü maruziyet, tahmin doğrulaması, karar penceresi | — |
| [Bilimsel yetenek evrimi](discovery/SCIENTIFIC-CAPABILITY-EVOLUTION-AND-DECISION-INTELLIGENCE.md) | SCE | Model geçerliliği, deney, karar etkisi, yeteneklerin kontrollü yeniden kullanımı | — |
| [Kültürel ve davranışsal yatkınlık](discovery/CULTURAL-AND-BEHAVIORAL-PROPENSITY-INTELLIGENCE.md) | CBP | Bölgesel bağlam, gözlenen tercih ile nedensel etki ayrımı, ödeme/indirim araştırması | Doğrulanmış ürün yeteneği |
| [Yaşayan bilimsel deneyim](discovery/LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md) | LEX | Analiz, simülasyon ve Ar-Ge arasında bağlamı koruyan deneyim | Onaylı ekran veya renderer kararı |
| [Simulation Universe](discovery/SIMULATION-UNIVERSE-EXPERIENCE.md) | SU | Senaryo dalları, bilimsel çalışma durumları, Ar-Ge'ye aktarım | Kesin arayüz tasarımı, ilk sürüm taahhüdü |
| [Innovation & R&D Lab](discovery/INNOVATION-RD-LAB-EXPERIENCE.md) | RDL | Konsept dalları, prototip kanıtları, fiziksel güvenlik kapıları, üretime hazırlık | Onaylı ekran, geliştirme emri |
| [Metric & Matrix](discovery/METRIC-MATRIX-EXPERIENCE.md) | MMX | Metrik tanımı, payda, granülerlik, matris hücresi, özel ölçüm etkileşimleri | Onaylı arayüz, ayrı servis kararı |
| [Scientific Research](discovery/SCIENTIFIC-RESEARCH-EXPERIENCE.md) | SRE | Hipotez, karşı kanıt, deney, bilimsel yöntemlerin deneyimi | Doğrulanmış araştırma arayüzü, teknik seçim |
| [Anticipatory & Decision](discovery/ANTICIPATORY-DECISION-EXPERIENCE.md) | ADX | Uyarı, olasılık, karar penceresi, insan onayı, sonuç incelemesi | Otonom işlem, onaylı arayüz kararı |
| [Professional Terminal](discovery/PROFESSIONAL-TERMINAL-EXPERIENCE.md) | PTE | Özel grafik, indikatör, tarama, geçmişi yeniden inceleme | Onaylı terminal tasarımı, işlem (trading) arayüzü |
| [Zamansal zekâ ve ileriye dönük doğrulama](discovery/TEMPORAL-INTELLIGENCE-AND-PROSPECTIVE-VALIDATION.md) | TVX | Kaydedilmiş araştırma, geçmişi yeniden oynatma, gerçekleşen sonuçla karşılaştırma | Doğrulanmış tahmin sistemi, üretim taahhüdü |
| [Unified Workspace](discovery/UNIFIED-WORKSPACE-EXPERIENCE.md) | UWE | Ekip çalışması, sahiplik, izinler, canlı oturum, güvenli paylaşım | Onaylı ürün akışı, uygulanmış yetki modeli |
| [Scientific Interaction & Rendering](discovery/SCIENTIFIC-INTERACTION-AND-RENDERING.md) | SIR | Bilimsel görsel sözleşme, etkileşim, erişilebilirlik, render seçenekleri | Teknoloji seçimi, doğrulanmış performans taahhüdü |
| [Holistic Experience Audit](discovery/HOLISTIC-EXPERIENCE-AUDIT.md) | HEA/HX | Kaynak, deneyim ve matris kayıtlarının karşılaştırması; açıklar, gerilimler ve testler | Tamamlanmış ürün, çalıştırılmış UX testi |

## Onaylı ürün kapsamı kararı

Proje ve marka adı henüz belirlenmedi. Adlandırma kararı ve uygulama sınırları: [D-014 / D-015](DECISION-REGISTER.md).

Kullanıcıya açık AI chatbot, sohbet asistanı veya ajanla konuşma özelliği kapsam dışıdır. Arka plan ajanları ve yapılandırılmış içgörüler [AI ve ajan kullanım sınırlarına](AI-AGENT-POLICY.md) tabidir.

Her seçilen API entegrasyonu için ayrı belge, doğrulanmış veri alanı ve yetenek haritası ile aşamalı açılış zorunludur. İlk satış altyapısı ikas seçilmiştir; diğer sağlayıcılar ve sıraları [D-002](DECISION-REGISTER.md) kapsamında açıktır. Belge ve yayın kuralları [API entegrasyon standardında](INTEGRATION-STANDARD.md) tanımlanır.
