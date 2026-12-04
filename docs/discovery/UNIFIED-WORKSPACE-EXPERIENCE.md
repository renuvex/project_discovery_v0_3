# Unified Workspace Experience — Yaşayan kurumsal bilimsel çalışma ekosistemi

> **Belge kartı** · Durum: keşif adayı ([sözlük](../INDEX.md#belge-durumu)) · Okuma katmanı: P 9, Y 13, U 30 aday · Ortak yetenekler: [OY-08](../CAPABILITY-MAP.md#oy-08) [OY-09](../CAPABILITY-MAP.md#oy-09) [OY-10](../CAPABILITY-MAP.md#oy-10) [OY-11](../CAPABILITY-MAP.md#oy-11) [OY-12](../CAPABILITY-MAP.md#oy-12) [OY-14](../CAPABILITY-MAP.md#oy-14) [OY-16](../CAPABILITY-MAP.md#oy-16) [OY-17](../CAPABILITY-MAP.md#oy-17) [OY-21](../CAPABILITY-MAP.md#oy-21) [OY-26](../CAPABILITY-MAP.md#oy-26) [OY-27](../CAPABILITY-MAP.md#oy-27) [OY-28](../CAPABILITY-MAP.md#oy-28) [OY-29](../CAPABILITY-MAP.md#oy-29) [OY-30](../CAPABILITY-MAP.md#oy-30) [OY-41](../CAPABILITY-MAP.md#oy-41) [OY-42](../CAPABILITY-MAP.md#oy-42) [OY-43](../CAPABILITY-MAP.md#oy-43) [OY-45](../CAPABILITY-MAP.md#oy-45)
> Ortak çalışma, rol/yetki, canlı oturum ve güvenli paylaşım adayları (UWE).

**Sürüm:** v0.2 | **Tarih:** 2026-12-03 | **Durum:** Discovery / deneyim araştırması; uygulama veya ADR onayı değildir.

**Kanıt sınıfları:** A = yayımlanmış araştırma (bu çalışmada erişilebilen özet/araştırma açıklaması); B = resmî standart, üretici dokümanı veya geliştiricinin kendi teknik açıklaması; C = projeye özgü araştırma hipotezi/sözleşme adayı; D = proje içinde yürütülmüş deneyle doğrulama (henüz yok). Kaynakların varlığı önerilen hibrit deneyimin başarı kanıtı değildir. Bu dosyada örnekler sentetik, kabul testleri taslaktır. P0 keşifte vazgeçilmez sınır/kanıt, P1 yüksek değerli deneyim adayı, P2 ileri araştırma demektir; MVP taahhüdü değildir.

## 1. Amaç ve ürün sınırı

Ortak çalışma alanı klasik görev yöneticisi, mesajlaşma ürünü, dosya klasörü veya birbirinden bağımsız dashboard koleksiyonu değildir. Kullanıcıların bilimsel nesneleri, araştırmaları, deneyleri, simülasyon dünyalarını, Ar-Ge konseptlerini, göstergeleri ve kararları kendi yetki sınırları içerisinde geliştirebildiği ortak deneyim araştırmasıdır. Aynı problem finans, üretim, pazarlama, kalite, tedarik, bilimsel araştırma ve yönetime farklı ayrıntılarda yansıyabilir. Her uzman aynı problemin kendi kapsamındaki kanıtlarını araştırır; yetkili diğer uzmanlarla bağlamı paylaşır. Bu disiplinler bir kişinin kullandığı grafiğin kopyalarına indirgenmez.

Canlılık mevcut araştırma durumunu, hesaplamayı, kanıt değişimini ve insan katkısını görünür kılmak anlamına gelir. Sürekli animasyon, zorunlu gerçek zamanlı düzenleme, çalışan takibi veya otomatik aksiyon anlamına gelmez. Özel bilimsel motor LLM olmadan çalışır; müşteriye AI sohbeti veya ajan sohbeti eklenmez. İnsanlar arası bağlamsal tartışma araştırılır; bağımsız Slack/ERP/CRM/proje yönetimi ürünü oluşturulmaz. Harici iş sistemlerinde uygulama varsayılan olarak yetkili insan sorumluluğundadır; gelecekte write-back ayrı güvenlik ve ürün kararı ister.

Bu belge ekran, menü, teknoloji, fiziksel servis sayısı, renk, marka veya ticari paket dayatmaz. Ortak deneyim sözleşmesi ve araştırılabilir alternatifler tanımlar. Ajandan mevcut yöntemleri eleştirmesi, eksikleri bulması, alternatif üretmesi, kanıtla ilerlemesi beklenir.

## 2. Mevcut kaynaklara izlenebilirlik

Aşağıdaki kaynak bağlantıları PROJECT_DISCOVERY_V0_3 içindeki sabit `sources/` kopyalarına yönelir. `SRC-` numarası kaynak bölüm kimliğidir; sabit kaynaklar değiştirilmez.

| Kaynak | Korunan sözleşme |
|---|---|
| [04-uluslararasi-ticaret.md](../sources/04-uluslararasi-ticaret.md), SRC-068–075 | Çoktan çoğa ve zamansal organizasyon ilişkileri, ayrı coğrafi boyutlar, kontrollü konsolidasyon |
| [08-kullanici-deneyimi.md](../sources/08-kullanici-deneyimi.md), SRC-163–186 | Bağlam, bilgi düzeyi, açıklama, erişilebilirlik ve araştırmaya dayalı UX |
| [09-fikri-mulkiyet-korumasi.md](../sources/09-fikri-mulkiyet-korumasi.md), SRC-187–202 | Özel formül ve modelin güvenli sunumu, istemciye IP aktarılmaması |
| [10-analitik-deneyim.md](../sources/10-analitik-deneyim.md), SRC-203–222 | Rol bazlı analitik araştırma, kişiselleştirme, bağlam ve görsel tutarlılık |
| [12-enterprise-guvenlik-ve-davranis.md](../sources/12-enterprise-guvenlik-ve-davranis.md), SRC-243–255, 258 | Tenant sınırı, ortak/özel kaynak, sunucu yetkilendirmesi, iş birliği döngüsü, katılımcı hakları |
| [13-ekosistem-yonetisimi.md](../sources/13-ekosistem-yonetisimi.md), SRC-269–293 | Bilimsel bütünlük, türetilmiş veri sızıntısı, insan onayı, maliyet ve veri hakları |
| [ENTERPRISE-ECOSYSTEM-INTEGRATION.md](ENTERPRISE-ECOSYSTEM-INTEGRATION.md), §5–10 | Holding/tenant farkı, sektörel uzantı, harici veri akışı, erişim ve pilotlar |
| [CUSTOM-ANALYTICS-AND-SIMULATION.md](CUSTOM-ANALYTICS-AND-SIMULATION.md) | Güvenli özel analiz ve şablonlar; veri bağlama ve taşınabilirlik |
| [HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md](HOLISTIC-ECOSYSTEM-CAPABILITY-AUDIT.md) | 12 geri besleme döngüsü, kurumsal süreçler ve matris uzantıları |
| [LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md](LIVING-SCIENTIFIC-EXPERIENCE-ARCHITECTURE.md), LEX-02/09/16/19/24 | Ortak nesne, bağlam, canlı/sabit durum ve güvenli iş birliği |
| [SIMULATION-UNIVERSE-EXPERIENCE.md](SIMULATION-UNIVERSE-EXPERIENCE.md), SU-07/08/23/25/27/28 | Dal, karşılaştırma, bağlam aktarımı, araştırma kayıtları ve paylaşım |
| [INNOVATION-RD-LAB-EXPERIENCE.md](INNOVATION-RD-LAB-EXPERIENCE.md), RDL-09/10/22/24/26/28/29 | Konsept, değişiklik, prototip, izin, doğrulama ve geliştirme |
| [METRIC-MATRIX-EXPERIENCE.md](METRIC-MATRIX-EXPERIENCE.md), MMX-20/25/26/28/31 | Yetkili seçim, özel ölçü, sürüm ve güvenli sorgu |
| [SCIENTIFIC-RESEARCH-EXPERIENCE.md](SCIENTIFIC-RESEARCH-EXPERIENCE.md), SRE-23/24/27/28/29/30 | Araştırma replay, bağımsız inceleme, itiraz, IP ve paylaşım paketi |
| [ANTICIPATORY-DECISION-EXPERIENCE.md](ANTICIPATORY-DECISION-EXPERIENCE.md), ADX-10/23/24/25/26/29 | Uyarı yaşam döngüsü, karar sahibi, onay ve uygulama ayrımı |
| [PROFESSIONAL-TERMINAL-EXPERIENCE.md](PROFESSIONAL-TERMINAL-EXPERIENCE.md), PTE-22/24/30/31/34/35 | Watchlist, geçmiş araştırma, ortak not, yetki ve taşınabilirlik |
| [TEMPORAL-INTELLIGENCE-AND-PROSPECTIVE-VALIDATION.md](TEMPORAL-INTELLIGENCE-AND-PROSPECTIVE-VALIDATION.md), TVX-01–32 | Zaman kapsülü, planlı doğrulama, gerçekleşen sonuç, kontrollü öğrenme |

TVX envanteri 64 benzersiz ana matris, 4 ek aile, 12 kurumsal aday, 31 örnek çapraz ilişki ve 8 yönetişim matrisi için ayrı değerlendirme içerir. Bu belge o envanteri tekrar kopyalamaz veya yeni matematiksel doğrulama iddia etmez; ortak çalışma yeteneklerini tüm mevcut ve gelecekteki matrisler için uygunluk sözleşmesine bağlar.

## 3. Bilimsel ve teknik dayanaklar

| ID | Kaynak ve kanıt | Projeye çıkarım (C) ve sınır |
|---|---|---|
| UW-R01 | A — [Gutwin & Greenberg, A Descriptive Framework of Workspace Awareness, 2002](https://doi.org/10.1023/A:1021271517844) | Kim, nerede, ne üzerinde çalışıyor ve nasıl değişti? Bağlamsal farkındalık; küçük/orta çalışma grubu araştırması bütün holdinglere doğrudan genellenmemeli. |
| UW-R02 | A — [Olson & Olson, Distance Matters, 2000](https://doi.org/10.1207/S15327051HCI1523_4) | Ortak anlayış, işin bağımlılık derecesi ve ekip hazırlığı; teknolojinin tek başına koordinasyonu çözmediği sınırı. |
| UW-R03 | A — [Heer & Shneiderman, Interactive Dynamics for Visual Analysis, 2012](https://idl.uw.edu/papers/interactive-dynamics) | Ortak analiz, etkileşim ve köken; bilimsel nesne ve sürüm bağlamı ile genişlet. |
| UW-R04 | B — [Figma multiplayer engineering, 2019](https://www.figma.com/blog/how-figmas-multiplayer-technology-works/) | Doküman senkronizasyonu ile diğer kurumsal verinin ayrı tutarlılık ihtiyaçları; güncel iç mimarinin aynı kaldığı iddia edilmez. |
| UW-R05 | B — [Figma branching](https://help.figma.com/hc/en-us/articles/360063144053-Guide-to-branching) | Dal, değişiklik incelemesi, merge öncesi checkpoint; bilimsel model birleştirme eşdeğeri değildir. |
| UW-R06 | B — [Linear teams](https://linear.app/docs/teams) | Ekip kaynakları ve yerel çalışma tercihleri; işletme yapısını sabit takım ağacına zorlamama. |
| UW-R07 | B — [Linear members and roles](https://linear.app/docs/members-roles) | Misafir ve takım kapsamı; üçüncü taraf entegrasyonların ayrıca denetlenmesi. |
| UW-R08 | B — [Slack Connect invitation permissions](https://slack.com/help/articles/1500012572621-Manage-Slack-Connect-channel-invitation-settings-and-permissions) | Organizasyonlar arası davet ve paylaşım politikaları; bilimsel veri yetkisi yerine geçmez. |
| UW-R09 | B — [Slack Connect data management](https://slack.com/help/articles/115004152843-How-data-management-features-apply-to-Slack-Connect) | Ortak çalışmada saklama ve export etkileri; alıcı kopyası için silmenin sınırları. |
| UW-R10 | B — [Palantir cross-organization collaboration](https://www.palantir.com/docs/foundry/security/cross-organization-collaboration) | Ayrı özel alanlar ve açıkça yapılandırılmış ortak alan; ürün mimarisi kopyalanmaz. |
| UW-R11 | B — [Palantir ontology permissions](https://www.palantir.com/docs/foundry/object-permissioning/ontology-permissions) | Nesne tipi ile nesne/veri güvenliği ayrımı; bizim metrik ve hesaplama haklarımız ayrıca araştırılır. |
| UW-R12 | A — [Pang et al., Zanzibar, USENIX ATC 2019](https://research.google/pubs/zanzibar-googles-consistent-global-authorization-system/) | Yetki ilişkilerinin değişen içerikle tutarlı değerlendirilmesi; Google ölçek ve latency değerleri projeye vaat edilmez. |
| UW-R13 | B — [NIST SP 800-207, 2020](https://csrc.nist.gov/pubs/sp/800/207/final) | Kaynak düzeyinde güven, her istekte uygun politika; NIST sertifikası iddiası yok. |
| UW-R14 | B — [NIST SP 800-63-4, 2025](https://pages.nist.gov/800-63-4/sp800-63.html) | Kimlik doğrulama, federasyon ve güvence gereksinimleri; ticari risk ve mevzuat ayrıca araştırılacak. |
| UW-R15 | B — [IETF RFC 7644, SCIM](https://www.rfc-editor.org/info/rfc7644/) | Kullanıcı/üyelik yaşam döngüsü entegrasyonu adayı; SCIM erişim kararı veya kimlik doğrulama protokolü değildir. |
| UW-R16 | B — [W3C PROV Overview](https://www.w3.org/TR/prov-overview/) | Nesne, faaliyet ve sorumlu kökeni; tam PROV uyumluluğu iddia edilmez. |
| UW-R17 | B — [Yjs shared types](https://docs.yjs.dev/) | Birlikte düzenlenen uygun veri tipleri; CRDT convergence bilimsel geçerlilik değildir. |
| UW-R18 | B — [Yjs Awareness](https://docs.yjs.dev/api/about-awareness) | Geçici varlık/cursor sinyalleri; ayrı hak ve mahremiyet sözleşmesi gerekir. |
| UW-R19 | B — [GitHub protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) | Sürüm değişince eski inceleme onayının geçersizleşebilmesi; bilimsel review kapısı için analoji. |
| UW-R20 | B — [Microsoft Power BI RLS](https://learn.microsoft.com/power-bi/service-admin-rls) | Workspace rolü ile veri kapsamının ayrı denetlenmesinin önemi; bu ürünün rol davranışı bizim yetki modelimize aynen uygulanmaz. |
| UW-R21 | B — [W3C WCAG 2.2](https://www.w3.org/TR/2023/REC-WCAG22-20231005/) | Klavye, alternatif pointer işlemleri, odak ve canlı durum mesajları; gerçek erişilebilirlik testleri gerekli. |

| UW-R22 | B — [Figma Spotlight ve takip](https://help.figma.com/hc/en-us/articles/360040322673-Present-to-collaborators-using-spotlight) | Sunucu görünümünü izlemek ile dosyayı düzenlemek farklı davranışlar; bilimsel işlem izni değildir. |
| UW-R23 | B — [Google Drive paylaşım rolleri](https://support.google.com/drive/answer/7166529) | Viewer, Commenter ve Editor ayrımı; kendi nesne ve işlem bazlı rol sözleşmemiz ayrıca tanımlanır. |
| UW-R24 | B — [Microsoft Teams sunum ve kontrol](https://support.microsoft.com/en-us/teams/meetings/present-content-in-microsoft-teams-meetings) | Kontrol verme ve geri alma; bizim kapsamımız işletim sistemi veya uzak masaüstü değil. |
| UW-R25 | B — [Microsoft Teams kontrol yönetim politikaları](https://learn.microsoft.com/en-us/MicrosoftTeams/meeting-who-present-request-control) | Kurum politikasıyla kontrol talebi ve sunum yetkilerinin sınırlandırılması; ürün politikası aynen aktarılmaz. |
| UW-R26 | B — [Zoom remote control](https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0065790) | Talep, verme ve sonlandırma yaşam döngüsü; izinli semantik nesne etkileşimi için analoji, uzaktan cihaz erişimi önerisi değil. |

Kaynak kontrolü 26 Kasım 2026: yayınevi/kurum/üretici arama sonuçları ve erişilebilen doküman açıklamaları kullanıldı. Tam metin sistematik derleme, ücretli ürün testi, lisans denetimi veya akademik replikasyon yapılmadı. Ticari ürünlerin güncel planları/sınırları sözleşme seçilmeden yeniden doğrulanmalıdır. Kaynakların her biri belirli bir yaklaşımı destekler, tüm platform tasarımını kanıtlamaz.

## 4. Organizasyon, çalışma alanı ve bağlam

Tenant güven/işletim sınırı, organizasyon üyeliği, hukuki şirket, holding, bölge, marka, maliyet merkezi, ekip, çalışma alanı, proje, nesne, araştırma ve görünüm birbirinden ayrılır. Bir holding tek tenant olmak zorunda değildir; bir tenant içindeki şirketler de otomatik olarak birbirlerine görünür olmaz. Ekipler birden çok şirkete hizmet verebilir. Ekip ve sahiplik ilişkileri başlangıç/bitiş tarihi, rol ve kapsam ile modellenir. Organizasyon ağacı yalnızca olası sunum şeklidir; bağlantıların tek gerçek temsili değildir. Finansal konsolidasyon ve yetki grafiği bağımsızdır.

Kavramsal çalışma kapsamları: kişisel (kurumsal veri politikası geçerli), ekip, araştırma/proje, şirket, izinli grup, kontrollü dış ortaklık, platform içi korumalı araştırma, ortak lisanslı bilgi. Kapsamlar fiziksel veritabanı veya ayrı sayfa önerisi değildir. Kişisel taslak şirket verisini kişisel mülkiyete dönüştürmez. Kurumsal bir araştırma kullanıcı ayrıldığında sahiplik ve saklama politikasıyla korunur; kişisel bilgileri gereksiz tutma gerekçesi değildir.

Her bağlamın görünür kimliği: tenant, tüzel kişi/izinli grup, çalışma alanı, etkin nesne, veri kesiti ve zaman, epistemik statü, izinli kapsam, kullanılan filtre/ölçü sürümü, senaryo dalı ve kişisel/paylaşılan görünüm ayrımı. Kurumsal iş sorusu ile kişisel ekran düzeni ayrı. Aynı araştırma birden çok görünümde açıkken ortak bağlam yalnızca kullanıcının seçtiği bağlantılı görünümlere aktarılır. Farklı ülkelerde yerel zaman ve para birimi ile ortak referans karşılaştırılır; para çevrimi açıkça belirtilir. Tenant değişiminde önceki yetkisiz önbellek ve geçici presence taşınmaz. Kullanıcı gizli kaynağın varlığını dahi öğrenme yetkisine sahip değilse yönlendirme güvenli ve genel olur.

## 5. Bilimsel nesneler etrafında ortak çalışma

Bilimsel nesne referansı veri kopyası değildir. Metrik, matris hücresi, zaman kesiti, hipotez, araştırma, simülasyon, Ar-Ge konsepti, model, deney, karar, uyarı, kanıt, run, zaman kapsülü ve değerlendirme bir ortak araştırma bağlamında bağlantılı olabilir. İlişkiler tür ve izin taşır: references, derives-from, challenges, reviews, compares, applies-to, decision-on, validates, supersedes gibi. Aynı nesnenin yaşayan referansı ile belirli sürüme sabitlenmiş referansı kullanıcıya ayırt edilebilir. Otomatik güncellenen görünüm onaylı sonucu değiştirmez. Kaynağın silinmesi veya erişimin kaldırılması durumunda bağlantı hedefindeki veri ve önizleme sızdırılmaz.

Bağlamsal tartışma hedef nesnenin doğru sürümüne, ilgili hücre/seri/seçim ve veri kesitine tutunabilir. Bir not yalnızca yazarın yorumu, bir hipotez test edilebilir açıklama, bir kanıt ölçüm veya kaynak, bir karar ise yetkili onay nesnesidir. Bunlar birbirinin yerine kullanılmaz. Tartışma kapatmak bilimsel hipotezi doğrulamaz. Mesajdaki beğeni veya çoğunluk onayı güvenlik testinin yerine geçmez. Çelişki ve azınlık görüşü korunur; kişilere yönelik sıralama, duygu çıkarımı veya çalışan performans gözetimi yapılmaz. Alıntılanan özel veri, mention, arama, bildirim, yorum geçmişi ve ek dosya aynı erişim sınırlarına tabidir.

Araştırma handoff: gönderen amaç, soru, mevcut sonuç, dayanak, sürüm, veri olgunluğu, beklenen uzman katkısı ve son tarih (gerekiyorsa) belirtir. Alıcı açtığında yetkileri yeniden değerlendirilir. Handoff herhangi bir araştırmayı zorunlu olarak göreve dönüştürmez; dış görev aracı ile kontrollü bağlantı gelecekte adaydır. İş birliği aracı araştırmanın amacını destekler, ayrı sohbet uygulamasına dönüşmez.

## 6. Durumlar, birlikte çalışma ve bilimsel tutarlılık

| Durum sınıfı | Aday davranış | Güvenlik / bilimsel sınır |
|---|---|---|
| Personal view | Zoom, panel, geçici seçim, kişisel filtre | Başkasının araştırma girdisini değiştirmez |
| Shared view | İzinli kaydedilmiş görünüm, ortak seçim | Kaynak ve kapsam eşleşmesi kontrol edilir |
| Presence | Kim aktif, izinli nesne üzerinde eşzamanlı etkileşim | Geçici, minimum bilgi, kapatılabilir; çalışan izleme değil |
| Collaborative draft | Not, açıklama, taslak düzenleme | Uygun alanlarda otomatik birleşim araştırılır |
| Scientific draft | Parametre, model/metric ref, varsayım, kısıt | Sürüm koşulu ve semantik doğrulama; sessiz overwrite yok |
| Computation | Kuyruk, çalışan iş, kısmi/nihai çıktı | Run girdileri sabit; değişiklik yeni run veya izinli steering |
| Sealed research | TVX zaman kapsülü, protokol, orijinal tahmin | Geriye dönük değiştirme yok; düzeltme ayrı sürüm |
| Review / decision | İtiraz, onay, karar gerekçesi | Onay tam sürüme ve yetkiye bağlı; eski onay transfer edilmez |
| Actual observation | Gerçek finans, ölçüm, test, dış kaynak | Ortak taslak düzenlemesiyle değiştirilemez; kaynak düzeltme akışı |

Örnek bilimsel çakışma: finans uzmanı aynı maliyet varsayımını 248'den 252 TL'ye, tedarik uzmanı 248'den 245 TL'ye değiştiriyor. Her iki değişiklik ayrı gerekçe taşıyabilir. Otomatik son yazan kazanır veya ortalama 248,5 seçilmez. İzinli dallar ve karşılaştırma, uygun veri/kanıt, bilinçli çözüm veya ayrı senaryo; hangi değerin yeni referans olduğu izlenebilir. Bağımsız alanlardaki değişiklikler bile birleşince kısıtları bozabilir. Merge öncesi ortak ata, değişen girdi/ilişkiler, birim, uygulanabilirlik, bağımlılık, yeniden hesaplama ve onay etkisi araştırılır. Metin CRDT'si bilimsel çakışmayı çözmez.

Geçici presence kaybı veri kaybı değildir. Bir kullanıcı başka kullanıcının araştırmasını gönüllü takip edebilir, kendi görünümüne dönebilir. Sunum/senkron seçim bağlamı açık olmalı; zorunlu takip yok. Bir görüşün yayınlanması veya sesli iletişim zorunlu değildir. Asenkron katılımda yorum ve sürüm farkı yeterli bağlamı sağlamalı. Offline taslağa izin ancak cihaz, tenant ve veri sınıflandırması politikası uygunsa araştırılır. Yetki kaybı sonrası çevrimdışı değişiklikler sunucuda yeniden doğrulanmadan işlenmez; yetkisiz yerel kopyaların güvenli yönetimi ayrı tehdit modelidir. Zaten indirilmiş/verilmiş verilerin uzaktan mutlak silinebileceği iddia edilmez.

### 6.1. Canlı bilimsel oturum ve kontrol alanları

**C — araştırma sözleşmesi.** Bir oturum, bir veya birden çok yetkili çalışma yüzeyinde insanların eş zamanlı araştırma yapabilmesi için geçici bir bağlamdır. Kalıcı çalışma alanı, bilimsel nesne, araştırma sürümü ve zaman kapsülünden farklı kimlik taşır. Canlı oturum gerekli değildir: kişisel/asenkron çalışma aynı yetenekleri bağımsız kullanabilir. Oturum planlanabilir, anında başlatılabilir, davetle katılınabilir, izinli yeniden bağlantı ve geç katılım desteklenebilir. Oturumun görünür başlığı, amacı, sahibi, paylaşım kapsamı, açık/kapalı durumu, kayda alma statüsü, etkin kontrol sahipleri ve hangi çalışma nesnelerinin dahil olduğu anlaşılır olmalıdır. Sessiz katılım, çalışan izleme ve arka planda ekran ele geçirme yoktur.

Kontrol kapsamları ayrılır: (1) kişisel görünüm, (2) paylaşılan navigasyon/seçim/zaman imleci, (3) geçici işaretleme ve öneri, (4) izinli taslak alanı/girdi düzenleme, (5) izinli run yönetimi (başlatma, duraklatma, iptal, destekleniyorsa steering), (6) kalıcı bilimsel sürüm oluşturma. Onay, gerçek veri düzeltme, dış sistemde aksiyon, model release, export, güvenlik politikası değişikliği ve davet yetkisi bu listeden otomatik türemez. Paylaşılan görünümde oynatma imlecini sürmek, çalışan solver'ı yönlendirmek ve gerçek dünyada işlem yapmak üç ayrı eylemdir. Kullanıcının kendi görünümünden ayrılması hiçbir bilimsel girdiyi değiştirmemelidir.

| Oturum modu | Deneyim | Durum değişikliği |
|---|---|---|
| Independent | Aynı araştırmayı kendi görünümünde incele | Yalnız kişisel seçim |
| Observe / Follow | İzinli sunucu görünümünü takip et, istediğinde ayrıl | Paylaşılan bilimsel nesneye yazmaz |
| Guided Presentation | Sunucu ortak zaman/nesne seçimini yönlendirir, katılımcı takip etmeyi seçer | Navigasyon; girdi/run yetkisi değil |
| Suggest / Annotate | İşaretle, yorumla, değişiklik öner, soru sor | Ayrı öneri/yorum nesnesi; baseline değişmez |
| Delegated Control | İzinli kullanıcı belirli nesne/işlemi belirli süre yönetir | Yetkili komut; sürüm ve kapsam kontrolü |
| Shared Control | Birden çok kişinin ayrık veya çakışan kontrol alanları | Ayrık alanlarda eşzamanlılık; çatışmada kapı/dal/çözüm |
| Independent Branches | Aynı referanstan ayrı deney dalları | Ortak ata korunur; bilinçli merge ve yeniden doğrulama |
| Moderated Review | Söz/öneri, inceleme ve karar süreci | İnceleme kaydı, oylama ve resmî onay ayrı |
| Playback / Historical Session | Kayıtlı oturumu yetkili kapsamda yeniden deneyimle | Salt okunur; yeni run veya dış işlem tetiklemez |

### 6.2. Kontrol isteği, ortak kontrol ve yarışlar

Kontrol verme, talep etme, kabul/reddetme, vazgeçme, geri alma, süre sonu, oturumdan ayrılma, bağlantı kesintisi ve yeniden bağlanma için görünür durum geçişleri olmalıdır. Aday yaşam döngüsü: requested → granted/denied/cancelled → active → released/revoked/expired/ended; pending talebin yetki etkisi yoktur. Bir kontrol yetkisi (grant) kaynak, alan, işlem kümesi, alanın bilimsel sürümü veya bağlam epoch'u, veren, alan, oturum, amaç, süre, iptal ve yeniden delege etme sınırıyla ilişkilendirilir. Varsayılan yeniden delege etme yok; politika dış misafire kontrol vermeyi bütünüyle kapatabilmeli. Oturumu yöneten kişi, katılımcının mevcut kalıcı haklarını genişletemez. Etkin hak; tenant/organizasyon politikası, kaynak ve alan izinleri, veri kullanım hakkı, oturum üyeliği, geçerli kontrol kapsamı ve işlem koşullarının kesişimidir. Bilimsel eligibility ve compute bütçesi hesaplama işlemlerinde ayrıca zorunludur. İzleyicinin butonunu gizlemek sunucu denetimi değildir.

Shared control tek imleci iki kişinin rastgele sürmesi değildir. Navigasyon için tek sunucu, dönüşümlü kontrol veya katılımcı bazında bağımsız takip; bilimsel taslak için nesne/alan bölüşümü, optimistic version check, süreli alan kilidi, ayrı dal veya uzman önerisi adayları karşılaştırılır. Aynı parametreye eşzamanlı farklı değer gönderilirse ortalama veya son yazan kazanır uygulanmaz. Farklı parametreler de ortak kısıtları bozabilir; birleşik durum sunucuda semantik kontrol edilmelidir. Run yönetimi ayrı kontrol alanıdır: bir kişinin start, diğerinin stop komutu aynı run ve sürüm üzerinde yarıştığında otoritatif durum geçişi, tekrar deneme ve sonuç kaydı belirlenmelidir. İptal talebi tamamlanmış iptal değildir; hesaplama ve maliyet durumu görünür olmalıdır. Canlı steering yalnızca yöntemin desteklediği checkpoint ve parametrelerde, yeni kayıt/sürüm ve doğrulanmış koşullarla yapılır; diğer durumlarda yeni run gerekir.

Kontrol geri alındığında yeni komutlar sunucuda reddedilir. İptal sınırındaki uçuşta komutlar için atomik yetki/sürüm kontrolü ve kesin commit durumu araştırılır; daha önce yetkili biçimde tamamlanan değişiklik sessizce geri alınmaz. Komut ID, beklenen sürüm ve yetki bağlamı ile tekrarları ayırt edilir; geç gelen, çift gelen, eski sıradaki ve tekrar oynatılan mesajlar yeni yazma yetkisi oluşturmaz. Kontrol sahibinin bağlantısı kaybolursa geçici grant askıya alınır veya süresi dolarak sonlanır; yeniden bağlantıda tekrar yetkilendirme, son durum ve çakışma kontrolü gerekir. Moderatör ayrıldığında önceden yetkilendirilmiş ortak oturum sahibi devralabilir, aksi halde yazma kontrolü askıya alınır; kalıcı nesne ve bağımsız yetkili çalışmalar yok olmaz. Rol iptali, organizasyon geçişi veya oturum bitişi grant'leri geçersiz kılar; kritik bağlantı/cache/notification/replay yüzeyleri yeniden kontrol edilir.

### 6.3. Oturum kaydı, yeniden oynatma ve mahremiyet

TVX bilimsel kayıt sözleşmesine uygun olarak semantik olay kaydı (izinli nesne, seçim, komut, sonuç, sürüm, gerekçe, zaman, aktör ve onay) ile isteğe bağlı sunum/ekran/ses/video kaydı farklıdır. Bilimsel denetim izinin saklanması, kişilerin ekran veya sesinin kaydedildiği anlamına gelmez. Medya kaydı ayrı ürün hipotezi; açık bildirim, katılımcı ve mevzuat koşulları, amaç/saklama/silme/erişim politikası ve izinli alanlar olmadan etkinleşmez. Varsayılan araştırma semantik kayda odaklanır; özel sekmeler, şifreler, başka tenant ekranları, ham tuş vuruşları ve kişisel hareket geçmişi toplanmaz. Katılımcı kaydı durdurabilir/ayrılabilir; zorunlu güvenlik kaydının yasal saklama şartları ayrıca açıklanır. Kayıt simülasyonun bilimsel snapshot'ının yerine geçmez; her run kendi girdilerini taşır.

Replay, özgün zamandaki izinli kayıtlarla güncel erişim kontrolünün kesişiminde yürütülür. Erişim iptali sonrası eski video, thumbnail, ses dökümü, metrik önizleme veya komut argümanı üzerinden gizli veri açılamaz; güvenli redaksiyon ya da erişimi reddetme gerekebilir. İzleyici sonradan kaydı açtığında canlı işlem çağrıları çalışmaz; yeni araştırma ancak açık fork ile oluşturulur. Kaydı izleyen kişinin erişimi, gelecekteki planlı doğrulamayı çalıştırma izni değildir. Oturum içindeki bilimsel bulgular TVX kapsülüne ve zamanlanmış değerlendirmeye, izinli referans ve ayrı onayla aktarılır.

## 7. 52 ortak deneyim yeteneği (C)

| ID | Yetenek | Deneyim ve sınır | Öncelik |
|---|---|---|---|
| UWE-01 | Organization Context | Etkin tenant/şirket ve çalışma bağlamı ayırt edilir | P0 |
| UWE-02 | Personal Research Surface | Kişisel görünüm ve taslak, ortak nesneden ayrılır | P0 |
| UWE-03 | Team Research Surface | Ekipçe yetkili çalışma, rol ve amaçla düzenlenir | P1 |
| UWE-04 | Enterprise Relationship Lens | Zamansal şirket/marka/ekip ilişkileri keşfedilir | P0 |
| UWE-05 | Scoped Consolidation Experience | Konsolide ve şirket bazlı sonuç ile drill-down hakları ayrılır | P0 |
| UWE-06 | Shared Research Object | Nesneye yaşayan veya sabit sürüm referansı | P0 |
| UWE-07 | Contextual Discussion | Sürüm/hücre/hipoteze bağlı insan tartışması | P1 |
| UWE-08 | Scientific Handoff | Amaç, kanıt ve açık soru ile uzman devri | P1 |
| UWE-09 | Workspace Awareness | Minimum, izinli, geçici varlık ve bağlam | P1 |
| UWE-10 | Guided Co-exploration | İsteğe bağlı görünüm/araştırma takibi ve ayrılma | P2 |
| UWE-11 | Asynchronous Collaboration | Zaman dilimleri arasında sürüm ve görüş devamlılığı | P1 |
| UWE-12 | Collaborative Draft | Uygun taslaklarda eş zamanlı düzenleme ve kişisel undo | P1 |
| UWE-13 | Scientific Conflict Resolution | Girdi çatışması ve dal/merge semantiği | P0 |
| UWE-14 | Research Version & Diff | Değişiklik, kaynak, etki ve onay farkları | P0 |
| UWE-15 | Role & Resource Lens | Kullanıcı rolü, nesne/alan/işlem yetkileri ayrılır | P0 |
| UWE-16 | Access Request & Delegation | Sınırlı, süreli, amaçlı yetki isteği ve yetkilendirme | P0 |
| UWE-17 | External Collaboration Boundary | Misafir, danışman ve şirketler arası kontrollü alan | P0 |
| UWE-18 | Derived Disclosure Governance | Türetilmiş sonuç, küçük kohort ve IP sızıntısı kontrolü | P0 |
| UWE-19 | Review & Dissent | Bağımsız inceleme, gerekçeli itiraz, ayrı kanıt statüsü | P0 |
| UWE-20 | Decision Authority | Karar onayı, sorumluluk, uygulama ve iptal ayrımı | P0 |
| UWE-21 | Shared Temporal Memory | Kapsül, replay ve sürüm geçmişi ortak haklarla çalışır | P0 |
| UWE-22 | Evaluation Calendar | Planlanan run, aksiyon, olgunlaşma ve değerlendirme ayrı | P1 |
| UWE-23 | Schedule Ownership | Sahiplik, devir, iptal, kaynak bütçesi ve yeniden yetki | P0 |
| UWE-24 | Outcome & Learning Collaboration | TVX sapma ve öğrenme adaylarına uzman katkısı | P1 |
| UWE-25 | Attention & Notification Governance | İzinli, gruplanabilir, önem ve aciliyet ayrımlı olaylar | P1 |
| UWE-26 | Search & Contextual Discovery | Yetki filtreli arama, kaydedilen çalışma ve ilgili nesne | P0 |
| UWE-27 | Workspace Composition | Rol/işe göre sabitlenebilir kişisel ve ortak çalışma düzenleri | P1 |
| UWE-28 | Safe Template & Research Exchange | Şablon aktarımı, yeniden veri bağlama ve güvenlik | P0 |
| UWE-29 | Evidence & Capability Arrival | Yeni kanıt/yeteneğin uygun araştırmalara etkisi | P1 |
| UWE-30 | Ownership & Lifecycle | Üyelik iptali, arşiv, saklama, silme, sahiplik devri | P0 |
| UWE-31 | Secure Export & Audit | İzinli paket, köken, dış kopya sınırı ve denetim | P0 |
| UWE-32 | Recovery & Offline Boundary | Bağlantı hatası, taslak kurtarma, çakışma ve haklar | P0 |
| UWE-33 | Resource & Workload Experience | Hesaplama kotası, iş yükü, iptal, kaynak görünürlüğü | P0 |
| UWE-34 | Accessible Collaboration | Klavye, metinsel alternatif, odak, dil ve zaman | P0 |
| UWE-35 | Cross-workspace Portal | Sekiz araştırma katmanında bağlam ve dönüş bağlantısı | P0 |
| UWE-36 | Organizational Learning & Evolution | Doğrulanmış bilgi, başarısız deney ve kontrollü yeniden kullanım | P1 |

| UWE-37 | Live Scientific Session | Anlık/planlı oturum, katılım ve yaşam döngüsü; kalıcı araştırmadan ayrı | P1 |
| UWE-38 | Observer & Follow Mode | Salt okunur takip, isteğe bağlı ayrılma ve kendi bağlamına dönüş | P0 |
| UWE-39 | Presenter & Moderator Scope | Sunucu, moderatör ve ortak sunucu; veri haklarından ayrı | P0 |
| UWE-40 | Suggestion & Annotation Mode | Yorum, işaretleme ve öneri; bilimsel yazma yetkisinden ayrı | P1 |
| UWE-41 | Control Request & Consent | Talep, kabul, ret, vazgeçme, görünür kontrol durumu | P0 |
| UWE-42 | Scoped Control Grant | Nesne/alan/işlem/süre ile sınırlı geçici kontrol | P0 |
| UWE-43 | Control Transfer & Revocation | Devretme, geri alma ve süre sonu; sunucu kontrolü | P0 |
| UWE-44 | Shared Control Arbitration | Ayrık eşzamanlı alanlar ve bilimsel çakışma yönetimi | P0 |
| UWE-45 | Run Control & Steering Boundary | Run start/pause/cancel ve steering için ayrı yetki ve geçerli durum | P0 |
| UWE-46 | Control Command Integrity | Sürüm, komut ID, yetki epoch ve retry/ordering kontrolleri | P0 |
| UWE-47 | Session Recovery & Host Succession | Kesinti, yeniden bağlantı, yetkili devralma ve askı | P0 |
| UWE-48 | Session Recording & Consent | Semantik kayıt ve isteğe bağlı medya ayrımı; hak ve saklama | P0 |
| UWE-49 | Permission-aware Session Playback | Güncel haklarla izinli geçmişi oynat; ayrı fork | P0 |
| UWE-50 | Cross-workspace Control Boundary | Atölye değişiminde kontrol kapsamını yeniden değerlendir | P0 |
| UWE-51 | Session Attention & Accessibility | Takip, durum, erişilebilir kontrol isteği ve çıkış | P0 |
| UWE-52 | Session-to-Temporal Validation | Oturum bulgusunu kapsül, sorumlu ve planlı doğrulamaya bağla | P1 |

## 8. Özgün etkileşim mekanikleri (C)

Bunlar isimlendirilmiş hipotezlerdir, ayrı sayfa/servis veya hazır bilimsel standart değildir.

| Mekanik | Kullanıcının deneyimi ve sınırı |
|---|---|
| Organization Lens | Holding, şirket ve ekip bağlantılarını geçerli kapsamla keşfetme; görünmeyen şirketi ifşa etmez |
| Shared Inquiry | Ortak bilimsel probleme farklı disiplinlerden katkı; aynı ekranı paylaşmak zorunlu değil |
| Context Weave | Bağımsız ve bağlantılı kişisel/paylaşılan görünümler; bağlantı kapsamı açık |
| Scientific Handoff | Bir araştırma nesnesini açık soru ve kanıtla uzmana devretme |
| Contribution Thread | Bir hipotezin, yorumun, deneyin ve kararın kökenini takip etme |
| Parallel Research | Aynı baseline'dan farklı uzman dalları; otomatik bilimsel merge yok |
| Merge Lens | Girdi çakışması, değişiklik ve yeniden doğrulama ihtiyacını keşfetme |
| Permission Horizon | Hangi kapsamda hangi işlemin yapılabileceğini güvenli şekilde anlama |
| Safe Research Bridge | Dış ortakla minimum izinli bilimsel nesneler üzerinden iş birliği |
| Review Seal | Tam sürüme bağlı inceleme/onay ve karşı görüş |
| Shared Time Capsule | Ön kayıt ve tahminin sonradan değişmeden yeniden deneyimlenmesi |
| Evaluation Constellation | Bir araştırmanın farklı ekiplerce sahiplenilen değerlendirme aşamaları |
| Attention Envelope | Aynı kökten gelen gelişmeleri gruplayarak inceleme |
| Organizational Memory | Başarılı ve başarısız araştırmaları yetkili kapsamda bulma |
| Evidence Arrival | Yeni veri/kanıtın hangi ortak çalışmaları etkilediğini keşfetme |
| Responsibility Relay | Sahip değişiminde açık görev, izin ve kayıt devri |
| Research Portal | Seçilen nesneden diğer atölyeye bağlamla geçiş |
| Reality Review | Gerçekleşen sonuç, sapma ve karşı kanıtları ekip olarak değerlendirme |

| Observer Lens | Canlı görünümü izinli biçimde takip etme ve kişisel bağlama geri dönme |
| Control Baton | Talep, onay, süreli kontrol devri ve anında geri alma |
| Shared Control Surface | Ayrık yetkili nesne/alanlarda ortak etkileşim; çakışmayı görünür yapma |
| Scientific Steering Gate | Run komutunun uygunluğunu, kapsamını ve checkpoint'ini anlama |
| Session Replay Lens | İzinli oturum geçmişi, ayrı bilimsel snapshot ve güvenli replay |
| Session-to-Capsule | Ortak bulgunun zaman kapsülüne ve gelecekteki doğrulamaya dönüşümü |

## 9. Rol, yetki ve güvenli paylaşım

Kimlik doğrulama, organizasyon üyeliği, tenant, abonelik/yetenek hakkı, kaynak/alan/işlem izni, veri kullanım hakkı, bilimsel model uygunluğu ve kaynak bütçesi birbirinden bağımsız kapılardır. Kullanıcıya güvenli açıklama verilir, ancak izin bulunmayan nesne ve özel bilimsel modelin varlığı ifşa edilmez. Sunucu otoritatiftir. Kimlik sağlayıcının SSO kabulü tüm çalışma alanlarına erişim değildir. Kullanıcı adına arka planda çalışacak hesaplama için amaç, sahip, kapsam, süre, kaynak bütçesi ve yürütme anı yetkisi tanımlanır. Teknik servis kimliği bir kullanıcının eski izinlerini sınırsız miras almaz.

| İşlem örneği | Yetki kararı için bağlam |
|---|---|
| Görüntüle | Nesne, alan, şirket, grain, veri kaynağı ve zaman |
| Hesapla / yeniden hesapla | İzinli girdiler ve izinli türetilmiş sonuç, model eligibility, compute bütçesi |
| Taslak düzenle | Düzenleme alanı ve sürüm; gerçek veri veya onaylı kayıt ayrı |
| Dal oluştur | Kaynak referans, hedef kapsam, veri lisansı ve kopya hakkı |
| Paylaş / davet et | Gönderen ve alıcı hakları, veri sınıfı, dış paylaşım politikası, süre |
| İncele / onayla | Sürüm, rol, bağımsızlık, karar limiti, görev ayrılığı |
| Planla | Çalıştırma amacı, yetki, sahip, plan, kota ve süre |
| Dışa aktar | Ayrı export yetkisi, izinli alanlar, hedef ve sınıflandırma |
| Sil / arşivle | Sahiplik, hukuki saklama ve bağımlılıklar, izinli minimum iz |

Yetki grafiği RBAC/ABAC/ReBAC bileşimi aday olabilir. Bu dosya politika dili veya authorization engine seçmez. Rol ismi yetki garantisi değildir. Organizasyon yöneticisi, finans, pazarlama, araştırmacı, denetçi, dış uzman ve platform operatörü için kaynak bazlı en az ayrıcalık testleri yapılmalıdır. Platform yöneticisine müşteri verisi veya özel çekirdek otomatik açılmaz. Kritik destek erişimi, gerekirse süreli ve gerekçeli onayla ayrıca denetlenir. Müşteri rolü platforma ait formül kaynak kodu veya model ağırlığını açmaz.

Paylaşım şekilleri: izinli yaşayan referans, sabit sürüm, minimum sonuç paketi, template-only (tenant verisi içermeyen), kontrollü dış alan. Erişim linki kimlik doğrulama ve sunucu yetki kontrolünün yerine geçmez. Misafir üyeliği ile başka organizasyonun genel arama hakkı oluşmaz. Kopya ve türetilmiş veri, fark alma, küçük grup, sayım, hata mesajı, URL, autocomplete, tooltip, thumbnail, log, cache, presence, export ve zamanlanmış bildirimlerde ayrı saldırı yüzeyidir. Kaynağa erişim iptal edildiğinde bağlantılı tüm yüzeylerin uygun politikayla tekrar kontrolü gerekir. Güvenli toplulaştırma ayrı yetki ve ifşa incelemesi gerektirir; sırf toplu olduğu için güvenli kabul edilmez. Paylaşım önizlemesi alıcıya neyin izinli olacağını sunucuda hesaplayabilir; kendisi yetkisiz içeriği açığa çıkarmamalı.

Örneğin maliyetini görmeye yetkili olmayan kişinin gelir 500 TL ve katkı 150 TL ile maliyetin 350 TL olduğunu çıkarması, tanıma göre mümkün olabilir. Erişim politikası ölçülerin tek tek değil birlikte ifşasını değerlendirmelidir. Bu nedenle kullanıcıya hem tam bileşen hem tam sonucu açmak her durumda uygun değildir. Keyfi gürültü eklemek finansal doğruluğu bozabilir; reddetme, daha geniş izinli aggregate veya farklı kapsam araştırılmalıdır. Genel matematik ve kullanıcının kendi izinli hesapları korunur; özel IP ve üçüncü taraf verisinin çıkarılması engellenir.

### 9.1. Rol ve kontrol matrisi — iki bağımsız eksen

SRC-248/253'teki organizasyon rolleri ve salt okunur paylaşım korunur. Aşağıdaki adlar önerilen geçici oturum profilleri olup kalıcı RBAC rolü veya kesin UI etiketi değildir; bir katılımcı birden fazla profil taşıyabilir. Kurumsal iş rolü, veri erişimi, oturum rolü, kontrol grant'i ve karar/onay sorumluluğu birbirini otomatik miras almaz. Kurum kendi rol bileşimlerini araştırabilir; görev ayrılığı ve en az ayrıcalık bozulmaz. Sunucu ifadesi burada presenter/host anlamındadır, altyapı sunucusu değil.

| Profil | Yetkili oturum davranışı | Özellikle otomatik verilmeyen hak |
|---|---|---|
| İzleyici (Viewer/Observer) | İzinli canlı görünüm veya replay, kişisel inceleme, gönüllü takip | Yazma, yorum, export, run, kontrol |
| Yorumcu / önerici | İzinli yorum ve öneri nesnesi oluşturma | Bilimsel girdiyi kabul/uygulama |
| Katılımcı / araştırmacı | Kendi izinli çalışma dalı ve uzman katkısı | Başka kişinin dalı, özel model IP, onay |
| Sunucu (Presenter) | İzinli görünüm yayınlama, ortak navigasyon önerme | Veri ve hesaplama erişimini genişletme |
| Oturum sahibi (Host) | Oturumu başlatma/sonlandırma, izinli davet ve rol yönetimi | Kalıcı kaynak sahipliği veya tüm veri hakları |
| Ortak sunucu / moderatör | Sınırlı moderasyon, söz ve oturum sürekliliği | Bilimsel hakemlik, veri/karar onayı |
| Kontrolcü (Controller) | Onaylı geçici kapsamda semantik komut | Kapsam dışı nesne, delegasyon, export |
| Ortak kontrolcü (Co-controller) | Ayrık veya koordine edilen kontrol alanı | Çakışmayı zorla overwrite, başkasının yetkisi |
| Run operatörü | İzinli run başlatma/iptal/steering | Model değiştirme, gerçek iş sistemi aksiyonu |
| Bilimsel inceleyen | Sürüme bağlı inceleme/itiraz, izinli kanıt | Kendi kritik incelemesini bağımsız onay sayma |
| Karar onaylayıcısı | Ayrı yetkili karar onayı, sürüm ve limit dahilinde | Oturum kontrolü, gerçek uygulama yapıldı varsayımı |
| Denetçi | İzinli geçmiş, köken ve denetim kaydı | Canlı kontrol, araştırma düzenleme |
| Dış uzman / misafir | Yalnız izinli nesne ve profil; süreli erişim | Genel kurum araması, varsayılan kontrol, platform IP |
| Kayıt sorumlusu (isteğe bağlı) | Politikaya uygun kayıt başlatma/durdurma, kayıt kapsamı | Tüm katılımcıları veya özel ekranları kaydetme |

Bir izleyici ayrı izinle yorumcu olabilir; kontrol talebi yapabilme ayrı politika kapsamıdır. Kontrol verildiğinde temel hakları değiştirilmez, yalnızca izinli işlemler geçici olarak açılır. Host ve moderatörün grant verme hakkı ayrıca denetlenir. Destek personeli müşteri ekranını izinsiz takip edemez; cihaz/işletim sistemi uzaktan erişimi, clipboard aktarımı, keylogging veya keyfi kod yürütme kapsam dışıdır. İzinli nesne etkileşimleri sunucu tarafından yorumlanır; ham ekran koordinatı veya tuş komutu bilimsel yazma izni yerine kullanılmaz.

## 10. Bilimsel takvim, araştırma kaydı ve sahiplik

TVX ortak zaman semantiği yeniden kullanılmalı: gerçekleşen olay, kaynağın yayımlanması, bilginin erişilebilirliği, araştırma issue/seal, planlanan/gerçek run, planlanan/gerçek aksiyon, hedef dönem, etiket olgunlaşması, değerlendirme ve revizyon zamanları. Kullanıcının çalışma takvimi ile bilimsel doğrulama takvimi aynı veri alanına indirgenmez. Takvim arayüzü, liste, timeline veya başka görünümler araştırılabilir. Son tarih doldu diye bilimsel sonuç üretilmiş sayılmaz. İade, tahsilat, ürün kalite testleri gibi gecikmeli ölçümler olgunlaşmadan değerlendirme beklemede kalabilir.

Her programlanmış çalışma için iş sahibi, yetkili kapsam, kullanılan kapsül/senaryo/model sürümü, takvim ve timezone, olay/tekrar kuralı, compute limit, hata ve yeniden deneme politikası, bildirim kapsamı, değerlendirme protokolü ve devretme kuralı görünür olmalı. Tekrarlama, sistemde farklı bir iş yaratıyor mu yoksa aynı occurrence'ın yeniden denenmesi mi ayrılmalı. İdempotency bilimsel kaydın çoğaltılmasını önlemeli. Plan ve aksiyon aynı değildir: simülasyonu 31 Ocak'ta çalıştırmak başka, bugün tahmini kilitleyip 31 Ocak'ta gerçeklikle değerlendirmek başka, insanın o tarihte dış sistemde uygulama yapması başkadır.

Üye ayrıldığında programlanan çalışmanın kendi adına yürütülmesi varsayılan olarak durdurulur/askıya alınır; kurumsal sahipliğe önceden tanımlanmış izinli geçiş varsa yeni yetki bağlamı oluşturulur. Devir otomatik erişim genişlemesi değil; amaç, yeni sahibi, kapsam, bildirim alıcıları ve bütçe yeniden kontrol edilir. Kapsülün ilk kaydı, önceki karar ve tahmin korunur; hukuki silme yükümlülükleri üstün gelir. Başarısız/eksik run bildiriminde gerçek nedeni mümkün olan güvenli ayrıntıyla açıklanır. Değerlendirme tamamlanınca sonuç doğrudan production formülünü değiştirmez; uzman incelemesi ve SRE/TVX kontrollü öğrenme kapıları uygulanır.

## 11. Bütün bilimsel ekosistemler ile bağlantı

| Çalışma alanı | Ortak araştırma örneği | Değişmez bilimsel sınır |
|---|---|---|
| LEX | Ortak nesne, bağlam ve kişisel görünüm | Yetki her hedefte yeniden doğrulanır |
| SU | Finans ve tedarik aynı baseline'dan farklı senaryolar üretir | Dal/merge ve run sürümü; tahmin gerçek değil |
| RDL | Tasarım, kalite, maliyet, lojistik ve müşteri ekipleri alternatif konsept araştırır | Fiziksel test, IP, katılımcı izni ve release onayı ayrı |
| MMX | İzinli matris hücresi ekip araştırmasına referans olur | Grain, ölçü sürümü, payda, türetilmiş veri ve nedensellik korunur |
| SRE | Uzmanlar kanıtı ve karşı kanıtı ortak bağlamda tartışır | Kanıt bağımsızlığı, araştırma hakları, private research sınırı |
| ADX | Uyarıdan karar araştırması, yetkili onay ve aksiyon kaydı | Uyarı kapanışı kararı/aksiyonu iptal etmez |
| PTE | Kaydedilen tarama, chart seçimi, zaman kesiti ve uyarılar paylaşılır | Replay bilgi zamanı ve uygunluk korunur |
| TVX | Ön kayıt, planlı değerlendirme, sapma ve yeni hipotez | İlk tahmin korunur; olgunlaşma ve nedensellik ayrılır |
| Enterprise integration | Yetkili bağlantı sahibinden veri sorunu veya kaynak düzeltmesi | Gizli token paylaşılmaz, read-only varsayılan |
| Custom analytics | Kullanıcı şablonu başka yetkili veri şemasına uygulanır | Güvenli DSL, yeniden bağlama, eski veri/izin taşınmaz |

### 11.1. Matrisler ve ortak araştırma ilişkileri

TVX §10–13 içindeki tüm matris ve ilişki envanteri burada yeniden kullanılan referans kapsamıdır. Hiçbir matriste otomatik ortaklık veya toplu erişim varsayılmaz. Her matrisin görünüm/hesaplama/bağlama/paylaşım/planlama/çıktı/export izinleri, ilişki semantiği, veri hakkı, sürüm ve olgunlaşma koşulu aynı ortak sözleşmeye bağlanır. Kişi bir matris sonucunu görebilir ancak ara girdileri veya ilişki ağının tamamını göremeyebilir. Matrisler birbirini beslerken alıcının kapsamı genişlemez; çapraz etki sonucu bağımsız politika kapısından geçer. Araştırmacının başka bir alana geçmesi orada bilimsel uygunluk ve yetki anlamına gelmez.

| Matris grubu veya ilişki | Ortak çalışma örneği | Kontrol |
|---|---|---|
| Finans, maliyet, ödeme | Finans/muhasebe mutabakatı, lojistik maliyet sapması | Tüzel kişi, kaynak ve ayrıntı hakları; net/gross ayrımı |
| Sadakat, abonelik, müşteri | Müşteri ekibi yenileme ve ödül senaryosu | Kişisel veri minimize, yükümlülük ve gelir ayrı |
| Talep, reklam, dönüşüm | Pazarlama ve finans marj ayrışması | Gözlem, attribution ve nedensel uplift ayrımı |
| Kültürel, duyusal, nörobilim | Ar-Ge, araştırmacı, izinli laboratuvar | Katılımcı hakları, ölçüm yöntemi, stereotip üretmeme |
| Dış olay, makro, risk | Ortak dış olay, her şirket için ayrı maruziyet | Genel sinyal paylaşımı özel etki verisi paylaşımı değildir |
| Operasyon, tedarik, kapasite | Üretim ve finans etki incelemesi | İşletme sırrı, fiziksel ölçüm, birim/grain uyumu |
| Bilimsel model, simülasyon | Uygun sonuç ve izinli model açıklaması | IP, kalibrasyon, koşullu dünya ve model sürümü |
| Yönetişim, erişim, kaynak | Denetim, hata, compute ve sahiplik araştırması | Kullanıcıya gereksiz gizli politika ayrıntısı açılmaz |

12 mevcut geri besleme döngüsü ortak nesne/kapsül/karar/kanıt bağlantıları ile kullanılabilir. Öğrenme kurum içinde de amaç ve izin şartlarına bağlıdır; ortak şablon veya genel bilimsel yayın ile müşteriye ait model eğitimi farklıdır. Tenant'lar arası öğrenme/benchmark default kapalı. İleri federated learning veya differential privacy gibi tekniklerin varlığı izin ve güvenlik kanıtı değildir.

### 11.2. Canlı kontrolün atölye ve matrisler arası sözleşmesi

| Alan | Ortak oturum örneği | Korunan sınır |
|---|---|---|
| LEX | Sunucu bağlamı paylaşır, uzman kişisel görünümünde kalır | Takip zorunlu değil; seçili tenant ve kaynak hakları korunur |
| SU | Finans maliyeti, tedarik teslim süresini yetkili ayrı taslaklarda inceler | Run kontrolü ayrı; birleşik kısıt doğrulanır; sealed tahmin değişmez |
| RDL | Mühendis fiziksel özellik, pazarlama tercih hipotezi üzerinde çalışır | Attribute lock, güvenlik testi, prototip ve üretim onayı korunur |
| MMX | Uzman ortak hücreyi gösterir, diğeri izinli boyut değiştirir | Payda, grain, birim, özel formül ve türetilmiş ifşa kontrolü |
| SRE | Kaynak ve karşı kanıt birlikte incelenir; yorumcu itiraz ekler | Protocol Seal, özel araştırma ve bağımsız review korunur |
| ADX | Karar alternatifleri ortak değerlendirilir | Oturum kontrolü karar imzası veya harici uygulama değildir |
| PTE | Bilimsel zaman imleci, tarama ve grafik sunumu paylaşılır | Point-in-time, kaynak ve indikatör IP; izleyici gerçek sorgu yazma izni almaz |
| TVX | Kayıtlı oturum oynatılır, bulgu gelecek değerlendirmeye bağlanır | Orijinal kapsül ve tahmin değişmez; yeni plan ayrı yetki ve occurrence |
| Entegrasyon / özel analiz | İzinli veri eşlemesi ve şablon araştırması | Token, bağlantı gizlisi, raw veri, write-back ve DSL ayrı izin |
| Bütün matris aileleri | Ortak görünüm veya izinli hücre/girdi kontrolü | TVX §10–13'teki 64+4 matris, 12 aday, 31 çapraz ilişki, 8 yönetişim kaydı ve 12 döngü için aynı sözleşme; her düğüm/kenar ve türetilmiş sonuç yeniden yetkilendirilir |

İlişki ağını paylaşmak bütün düğümlerin içeriğini paylaşmak değildir. Örneğin finans yetkisi olmayan bir dış laboratuvar yalnızca kendi fiziksel test nesnesini kontrol eder; Ar-Ge ile finans arasındaki etki sonucu ona açılmaz. Yetkili Ar-Ge uzmanı yeni taslak veya ölçüm bağlar, finans uzmanı kendi kapsamındaki ekonomik sonucu inceleyebilir; her iki katkı sürümlü ve ayrı doğrulama durumları taşır. Oturumun bağlamı matrisler arasında geçerken izinler birleşim değil kesişim ve hedefte yeniden değerlendirme ile uygulanır. Eşzamanlılık ve erişim geçerliliği bilimsel nedensellik kanıtı değildir.

## 12. Bilimsel karar, inceleme, görüş ayrılığı ve hafıza

SRC-254 örnek döngüsü: bulgu → yetkili kullanıcı → paylaşım → uzman görüşü → alternatif → simülasyon → onay → sorumlu → uygulama kaydı → ölçüm → değerlendirme → doğrulanmış bilgi. Her aşama zorunlu olmayabilir; risk, bilimsel gereksinim ve görev bağımlılığı belirler. Yüksek riskli bilimsel değişiklikte yazar ile inceleyen ve onaylayan rolünün ayrılması değerlendirilmeli. Kritik kabul koşulları geçmeden çok oy almak yeterli değildir. Görüş ayrılığı çözülemiyorsa açık belirsizlik, gerekçe veya abstention korunur.

Onay; tam nesne sürümü, kanıt seti, hedef ve kısıt, izin kapsamı ve tarih ile ilişkilendirilir. Yeni girdi, formül sürümü, risk veya kritik veri düzeltmesi eski onayı otomatik olarak yeni sürüme taşımaz. Önceki onayın geçerlilik geçmişi korunur; tekrar inceleme kuralı ve kimin karar vereceği açık. Acil durum istisnası varsa önceden yetki ve denetim politikası ile tanımlanır, güvenlik kısıtı atlanmaz. Karar onayı dış dünyada aksiyon gerçekleşti anlamına gelmez; uygulama kaydı ve ölçülen sonuç ayrı. Uygulayıcı ekip veri eksikliği bildirirse sonuç uydurulmaz.

Organizasyonel hafıza yalnızca başarılı projelerden oluşmamalı. Başarısız hipotez, deney ve durdurulan kararların gerekçeleri izinli şekilde aranabilir olmalı. Araştırma sürüm farkı ile karar sürüm farkı, veri düzeltmesi ile bilimsel model revizyonu ayrı. Yeniden kullanılabilir şablon ve bilgi için sahibi, haklar, geçerlilik bağlamı, tarih, kalite ve yeniden doğrulama gereklilikleri gösterilir. Yeni kanıt eski araştırmayı etkilediğinde bağlantı kurulur; eski kapsülün içeriği değiştirilmez. Organizasyonun hafızası, çalışanların bireysel hareket geçmişinin sınırsız bir arşivi değildir.

## 13. Dikkat, arama ve kişiselleştirme

Kullanıcı aynı anda onlarca atölye, ekip ve değerlendirme ile çalışabilir. Ortak arama, ilgili nesne kimliği, sürüm, sahip, tarih, araştırma türü ve izinli bağlam üzerinden keşfe yardımcı olmalı. Sonuçların kendisi ve toplam sayısı yetkiye göre sınırlandırılır; ayrı tenant filtrelemesi yalnızca istemci tarafında yapılmaz. Gizli çalışmaya bağlantı açıldığında uygun erişim talebi veya genel hata, varlığın ifşasını önleyecek şekilde sunulur. Arama, komut bulucu, hızlı geçiş ve geçmişe dönüş kavramları araştırılabilir; sohbet veya LLM gerektirmez.

Bir olay birden çok matrisi etkileyebilir. Kullanıcıya her matris için aynı uyarının ayrı ayrı gelmesi yerine ADX attention yaklaşımıyla ilişki ve köken bazlı gruplama araştırılmalı. Uyarı ciddiyeti, aciliyet, bilimsel kesinlik, karar penceresi, sorumlu ve bildirim statüsü ayrı. Sessize alma veriyi/uyarıyı kapatmaz. Gecikmeli rapor ile acil güvenlik olayını aynı politika yönetmek zorunda değil. Yerel mesai, dil, saat dilimi ve erişilebilir kanallar; özet ve tekrar tercihleri. E-posta veya harici bildirim içeriği minimum bilgi taşımalı, tıklamada yeniden yetki kontrolü yapılmalı. Sırf uyarı tıklandı diye karar verilmiş sayılmaz.

Kişisel dashboard, favoriler, filtreler, çalışma düzeni ve kısayollar kullanıcı tarafından sabitlenebilir. Sistem yeni bir yeteneği uygun bağlamda önerebilir ancak alışılmış düzeni sessizce değiştirmemeli. Rol değişimi, kullanıcı tercihleri ile gerçek hakları birbirine karıştırmamalı. Mobilde karar inceleme, veri farkı ve doğrulama görevleri mümkün olduğunca erişilebilir; karmaşık uzman düzeni küçük ekrana zorla sığdırılmamalı. İşlevsel alternatifler test edilmeli. Bilimsel anlam renk, animasyon veya mekânsal işarete tek başına bağlı kalmamalıdır.

### 13.1. Pano, zaman çizelgesi ve editör araştırma adayları

3 Aralık 2026 ek araştırması. Linear'ın resmî ürün belgeleri B sınıfı referanstır. Aşağıdaki kullanım örnekleri C sınıfı proje adaylarıdır. Sayfa eşleştirmeleri, tasarım, kütüphane seçimi ve açılış fazları açıktır.

- **Pano adayı.** Örneğin maliyet tamamlama incelemesi veya araştırma taslakları gruplandırılmış kartlarla değerlendirilebilir. Linear sütun gruplama, ikinci gruplama katmanı, liste/pano sıralama ilişkisi ve klavye işlemleri sunuyor. Bizim kart taşıma işlemimiz ilgili nesnenin kişisel sırasını veya izinli durumunu değiştiriyorsa bunun kapsamı açıkça gösterilir. Gerçek kayıt, bilimsel onay ve dış sistem aksiyonu kendi işlem kapılarından geçer. [Linear Board layout](https://linear.app/docs/board-layout)
- **Zaman çizelgesi adayı.** Kampanya dönemleri, komisyon/maliyet kuralı değişiklikleri ve ileride planlanan deneyler yetkili zaman bağlamında birlikte incelenebilir. Linear'ın proje dönemleri, kilometre taşları ve bağımlılık görünümü bu yaklaşım için referanstır. Gerçekleşmiş, planlanmış ve varsayımsal kayıtlar kendi statülerini korur. Birlikte gerçekleşme nedensellik kanıtı olarak sunulmaz. §10'daki zaman, sahiplik ve değerlendirme ayrımları uygulanır. [Linear Timeline](https://linear.app/docs/timeline)
- **Editör adayı.** Rapor açıklaması, analiz notu veya araştırma kaydında metin seçimiyle açılan araçlar, Markdown girişi ve isteğe bağlı komut menüsü değerlendirilebilir. Not ilgili nesne/sürüme bağlanır. Paylaşılan taslakların undo, çakışma ve erişim kuralları §6'ya uyar. Maliyet tablosunun sayısal düzenlemesi ve formülün hesaplanması ilgili alan sözleşmelerine göre doğrulanır. [Linear Editor](https://linear.app/docs/editor)

UWE-26 kapsamındaki genel keşif, açık görünümde arama ve hızlı kayıt erişimi [Foundation arama kapsamlarıyla](../platform/foundation/LISTS-AND-FILE-WORKFLOWS.md#89-genel-arama-görünüm-içi-arama-ve-hızlı-erişim) ilişkilidir. Linear'ın yakın geçmiş, hızlı arama ve filtrelerle daraltma davranışları referanstır. Sonuç, öneri, özet, sayım ve geçmiş kayıtları güncel haklarla doğrulanır. [Linear Search](https://linear.app/docs/search)

Ortak görünüm ve düzenleme davranışları [Foundation §8.8–8.10](../platform/foundation/LISTS-AND-FILE-WORKFLOWS.md#88-görünüm-seçenekleri) üzerinden izlenir. İlgili yetenek geliştirildiğinde araştırma kabulü, görünüm değişiminde sorgu/nesne bağlamının korunmasını, kart taşımanın izinli etkisini, olayların zaman/statü anlamını ve editör taslağının kurtarılmasını kapsar. Bunlar gelecekte çalıştırılacak kabul örnekleridir.

## 14. Teknik araştırma alanları ve build-vs-adopt

| Alan | Karşılaştırılacak adaylar | Proje için kanıt gereği |
|---|---|---|
| Presence ve ortak taslak | Sunucu sıralı olay, OT, CRDT/Yjs; kısa ömürlü presence | İzole ve yeniden bağlanan istemciler; performans, silme, lisans |
| Bilimsel girdi ve sürüm | Optimistic version check, işlemsel kilit, explicit branch/merge | Semantik çakışma, birim, kısıt, bağlı hesap, onay |
| Erişim | RBAC/ABAC/ReBAC, ilişki grafiği, sürümlü politika | TOCTOU, revocation, cache ve çıktı ifşası; deny varsayılan |
| Araştırma hafızası | Snapshot + olay kaydı, versioned records, referanslar | Replay doğruluğu, saklama/silme, payload sınırlaması |
| Arama | Yetkiyle kesişen indeks/sorgu, güvenli özet | Autocomplete, count, highlight, cache ve rol değişimi |
| Takvim ve işler | Kalıcı scheduler/workflow, idempotent occurrence, queue | Missed run, timezone, bütçe, failover, sahiplik devri |
| Ortak çalışma render | Koordineli views, büyük graph/matrix, virtualization | LEX/SU/MMX/PTE fidelity, erişilebilirlik, performans |
| Audit/export | Sürüm ve köken paketi, kontrollü dışa aktarım | IP, amaç, izin, alıcı kopyası ve saklama sınırı |

| Oturum kontrolü | Sunucu otoritatif semantik komut, scoped grant/lease, sürümlü policy, ayrı ephemeral presence | Grant/iptal/expiry yarışları, disconnect/reconnect, idempotency, cross-tenant ve ortak kontrol |
| Oturum kaydı | Semantik event + checkpoint; medya yalnız ayrı izinli aday | Replay yan etkisiz, redaksiyon, güncel hak, saklama/silme; ses/ekran kaydı varsayılan değil |

Kendi özgün sistemlerimiz özellikle Scientific Context Resolution, Scientific Merge Semantics, Research Handoff, Shared Temporal Validation, Permission-aware Object Interaction, Decision Provenance ve Matrix Relationship Sharing alanlarında araştırılmalı. Standart doküman editörünü yeniden yazmak hedef değil. Kütüphane, protokol ve fiziksel deployment bağımsız değerlendirilir. Figma teknik yazısı bir ürün yaklaşımına örnektir, aynı WebSocket/CRDT mekanizmasının finansal gerçeklik için uygun olduğu sonucunu vermez. Teknik benchmark ile semantik güvenlik ayrı test edilir. Hesaplama ve kimlik altyapısı arızalarında güvenli degraded mode: izin doğrulanamıyorsa yeni hassas erişim/aksiyon verilmez; güvenli kayıtlı görünüm ve hesaplama durumları açık şekilde gösterilir. Hizmetin canlı görünmesi gerçek işlem başarısı değildir.

## 15. Sentetik kabul vakaları

### 15.1. Holding ve finansal kapsam

Kurgusal aynı para birimi ve dönemli iki şirket: A dış müşteriye 1.000.000 TL, B dış müşteriye 600.000 TL satış kaydeder. A ayrıca B'ye 200.000 TL grup içi satış yapar; B ilgili iç alımı gider olarak kaydeder. Şirket satış toplamı 1.800.000 TL, yönetim amaçlı dış gelir 1.600.000 TL. İç işlem 200.000 TL eliminasyonu ile satış toplamı 1.600.000 TL olur; eşleşen iç giderin eliminasyonu ve stokta kalma gibi koşullar ayrı kayıt/hesap gerektirir. Örnekte bütün iç alımın giderleştiği kabulü dışında kâr veya vergi hesaplanmaz; resmi konsolidasyon değildir. B çalışanının A ayrıntılarına, holding yöneticisinin tüm özel kaynak alanlarına otomatik erişimi yoktur. Yalnızca onaylı dış gelir toplamına izinli bir kullanıcı, başka izinli sonuçlarla gizli bileşeni çıkarabiliyorsa politika yeniden incelenir.

### 15.2. Ortak senaryo ve çakışma

Baseline G-100 birim maliyet 248 TL; finans dalı 252, tedarik dalı 245. Aynı input üzerinde çakışma vardır. İki ayrı run, veri ve kaynak kayıtları korunur. Yeni 248,5 TL değeri, yetkili yeni hipotez ve gerekçe olmadan üretilemez. İlgili iade/lojistik/finans ilişkileri TVX ve SU kurallarına göre yeni dallarda uygun olduğunda tekrar hesaplanır. Bir dal onaylandı diye diğerinin tahmin geçmişi yok edilmez.

### 15.3. Bilimsel takvim ve sorumluluk devri

26.11.2026'da kapsül oluşturuldu; 31.01.2027 değerlendirme planlandı. 15.01.2027'de araştırma sahibi ayrıldı, geçerli izinli devir yok. Çalıştırma askıya alınmalı; otomatik servis kimliği yetkiyi devam ettirmemeli. Yeni yetkili sorumlu atanırsa program ve bildirim politikası tekrar değerlendirilir. 31 Ocak verisi iade süresi tamamlanmadığı için olgunlaşmadıysa değerlendirme sonucu beklemede. 15 Şubat'ta olgunlaşmış veri elde edilirse önceden sabitlenen hedef dönem, tahmin ve değerlendirme kuralı korunarak yeni değerlendirme kaydı oluşturulur. 31 Ocak'ta çalıştırılan yeni tahmin ilk tahminin başarısı olarak kaydedilmez. Bu tarihler örnektir, gerçek görev veya otomasyon yaratılmamıştır.

### 15.4. Yetki ve ifşa

Bir dış laboratuvar yalnızca test numunesi ID'si, gerekli fiziksel tolerans ve izinli protokole erişir; müşteri listesi, finansal marj, ürün reçetesi ve özel model parametresi açılmaz. Ar-Ge ekibi sonuç paketi alır, fiziksel test geçti diye üretim onayı verilmez. Laboratuvar üyeliği iptal edilince yeni istek, arama, bildirim ve replay reddedilir; daha önce izinle indirilen kopya için sözleşme ve veri hakları uygulanır, uzaktan silindi iddiası yoktur.

### 15.5. Uzmanların katkısı ve farklı epistemik durumlar

Tedarik gecikmesi uyarısı finans, lojistik ve Ar-Ge için tek izinli araştırma bağlamı açabilir. Tedarikçi onayı yoksa rezervasyon yalnızca alternatif; karar onaylandıysa dahi gerçek alım yapılmış sayılmaz. Bir uzman hipotezle uyuşmayan test gönderdiğinde karar yeniden incelemeye gidebilir. Önceki kayıt ve karşı görüş saklanır; yönetici oyuyla fiziksel test sonucu değiştirilmez. Finansal metrikler, laboratuvar ve davranışsal kanıtlar her biri ayrı kalitede gösterilir.

### 15.6. Ortak kontrol ve bilimsel oturumun gelecekte doğrulanması

G-100 araştırmasında finans uzmanı üretim maliyeti 248 → 252 TL öneriyor, Ar-Ge uzmanı aynı baseline'dan 245 TL öneriyor. Bir izleyici sunumu takip ediyor. Host finans uzmanına yalnızca maliyet taslağında süreli kontrol veriyor; izleyicinin kendisine veya Ar-Ge alanına yetki çıkmıyor. İki adayın ayrı dal olarak korunması UWE §6'nın önceki vakasını tamamlar. Sunucu kontrolü geri alır; gecikmiş yeni komut reddedilir, daha önce tamamlanmış izinli komut kayıtlı kalır. Ar-Ge ve finans farklı alanlarda ortak kontrol kullansa bile birlikte ortaya çıkan sonuç kısıtları yeniden doğrulanır. Sonraki run, onay ve dış uygulama ayrı işlemlerdir. Yetkili kullanıcı 26 Kasım'da tahmini mühürleyip 31 Ocak'ta karşılaştırma planlarsa izleyici rolü kendiliğinden plan çalıştırma hakkı kazanmaz. Replay'de orijinal kayıt değişmez; iptal edilen alanlar redakte edilir veya kayıt erişimi reddedilir. Tarihler, değerler ve oturum senaryosu sentetik kabul vakasıdır; gerçek otomasyon veya çalıştırılmış güvenlik testi değildir.

## 16. Kabul testi taslakları

Aşağıdaki testler planlanmıştır; çalışan yazılım üzerinde yürütülmüş değildir. Test koşulları gerçek veri sözleşmesi ve ADR sonrası kesinleştirilir.

| Test | Senaryo | Beklenen sonuç |
|---|---|---|
| UWE-T01 / UWE-01 | A'dan B tenant'a geç | A seçimi, önbellek ve presence taşınmaz |
| UWE-T02 / UWE-02 | Kişisel filtre/zoom değiştir | Ekip baseline ve başka kişinin görünümü etkilenmez |
| UWE-T03 / UWE-03 | Ekipten üyelik kaldır | Ortak nesne erişimi sunucuda tekrar değerlendirilir |
| UWE-T04 / UWE-04 | Ortak marka iki şirkete tarihli bağlı | İlişkiler geçerli tarihe göre gösterilir; tek ebeveyn zorunlu değil |
| UWE-T05 / UWE-05 | §15.1 iç satış eliminasyonu | 1,8 milyon yerine 1,6 milyon dış gelir; izinsiz drill-down yok |
| UWE-T06 / UWE-06 | Yaşayan ve sabit bağlantı aç | Yeni sürüm sadece yaşayan referansı günceller |
| UWE-T07 / UWE-07 | Matris hücresine yorum | Hücre kapsamı, metrik sürümü ve hakları korunur |
| UWE-T08 / UWE-08 | Handoff alıcısının bazı hakları eksik | Eksik yetki güvenli belirtilir, özel alan taşınmaz |
| UWE-T09 / UWE-09 | Presence kapalı veya izin iptal | İmleç/aktif nesne görünmez; gerçek kayıt bozulmaz |
| UWE-T10 / UWE-10 | Başkasını takip et, sonra ayrıl | Kendi bağlamına dön; bilimsel girdi değişmez |
| UWE-T11 / UWE-11 | Gece farklı zaman diliminde katkı | Tarih ve sürüm anlaşılır, senkron katılım zorunlu değil |
| UWE-T12 / UWE-12 | İki not editörü; biri undo yapar | Başka kullanıcının bağımsız katkısı sessizce silinmez |
| UWE-T13 / UWE-13 | §15.2 aynı maliyet çatışması | İki aday korunur; 248,5 otomatik üretilmez |
| UWE-T14 / UWE-14 | Sürüm değişince bağımlı sonuç aç | Etki ve yeniden hesaplama gereği belirtilir |
| UWE-T15 / UWE-15 | Admin ama maliyet izni yok | Kaynak alanı okunamaz; UI gizleme tek kontrol değil |
| UWE-T16 / UWE-16 | Süreli erişim talebi onaylanıp sona erer | Yeni istek, cache ve replay yeniden yetkilendirilir |
| UWE-T17 / UWE-17 | §15.4 misafir ve başka tenant araması | Yalnızca izinli test nesneleri; diğer varlık sayıları gizli |
| UWE-T18 / UWE-18 | İki izinli sonuçtan gizli maliyet çıkarımı | Kombinasyon politika kontrolüyle engellenir veya izinli kapsam verilir |
| UWE-T19 / UWE-19 | Yazar kendi kritik incelemesini onaylamaya çalışır | Ayrılık kuralı uygulanır; itiraz ve test korunur |
| UWE-T20 / UWE-20 | Karar onaylandı, yeni kritik girdi geldi | Eski onay yeni sürüme taşınmaz; gerçek uygulama ayrı |
| UWE-T21 / UWE-21 | Kapsülü yeni veriyle tekrar aç | Orijinal tahmin değişmez; yeni karşılaştırma ayrı |
| UWE-T22 / UWE-22 | Değerlendirme günü veri olgun değil | Bekliyor; başarı oranı uydurulmaz |
| UWE-T23 / UWE-23 | §15.3 sahip ayrılır, retry yinelenir | Yetkisiz run yok; izinli devirde tek occurrence |
| UWE-T24 / UWE-24 | Sonuç tahminden sapar | Uzman hipotezi açılır; production model otomatik değişmez |
| UWE-T25 / UWE-25 | Aynı olay üç matrisi etkiler | İzinli gruplama; susturma uyarı/karar kaydını silmez |
| UWE-T26 / UWE-26 | Gizli projenin adını autocomplete ile ara | Ad, count ve önizleme sızıntısı yok |
| UWE-T27 / UWE-27 | Yeni yetenek geldi, düzen sabitlenmiş | Kullanıcı onayı olmadan yerleşim değişmez |
| UWE-T28 / UWE-28 | Şablonu başka organizasyona aktar | Veri ve özel IP çıkmaz; yeniden binding ve yetki gerekir |
| UWE-T29 / UWE-29 | Kanıt geri çekildi | İzinli etkilenen araştırmalar incelemeye gider; geçmiş korunur |
| UWE-T30 / UWE-30 | Üye ayrılır, kişisel/kurumsal taslaklar var | Sahiplik ve silme politikası; gerekçeli ayrı durumlar |
| UWE-T31 / UWE-31 | Export izni olmayan kullanıcı link açar | İndirme reddedilir; önceki dış kopya hakkında yanlış vaat yok |
| UWE-T32 / UWE-32 | Offline edit sonrası erişim iptal | Sunucu edit kabul etmez; güvenli hata ve politika |
| UWE-T33 / UWE-33 | Bir ekip çok sayıda run başlatır | Kota ve backpressure; diğer tenant bilimsel doğruluğu etkilenmez |
| UWE-T34 / UWE-34 | Klavye ve ekran okuyucuyla review/branch | Erişilebilir alternatif, durum ve odak korunur |
| UWE-T35 / UWE-35 | Metrikten SU, RDL, TVX ve geri dön | İzinli bağlam ve referans sürümü korunur |
| UWE-T36 / UWE-36 | Başarısız deney arşivden bulunur | İzinli negatif bilgi, geçerlilik ve ayrı yeni hipotez; tenant dışına sızmaz |

| UWE-T37 / UWE-37 | Live Scientific Session | Oturum kapanır; kalıcı araştırma ve bağımsız run korunur |
| UWE-T38 / UWE-38 | Observer & Follow Mode | İzleyici doğrudan API komutu ile girdi/run değiştiremez; takipten ayrılır |
| UWE-T39 / UWE-39 | Presenter & Moderator Scope | Moderatör özel maliyet alanını açmaya çalışır; reddedilir |
| UWE-T40 / UWE-40 | Suggestion & Annotation Mode | Yorumcu parametre değişikliği önerir; baseline aynı kalır |
| UWE-T41 / UWE-41 | Control Request & Consent | Bekleyen veya reddedilen talep hiçbir komuta yetki vermez |
| UWE-T42 / UWE-42 | Scoped Control Grant | A alanı kontrolü B alanı, export veya onay izni vermez |
| UWE-T43 / UWE-43 | Control Transfer & Revocation | İptal sonrası eski grant ile gelen komut reddedilir |
| UWE-T44 / UWE-44 | Shared Control Arbitration | İki farklı maliyet girdisi otomatik ortalanmaz; ayrık girdiler ortak kısıtla sınanır |
| UWE-T45 / UWE-45 | Run Control & Steering Boundary | Replay kontrolü çalışan solver veya dış aksiyon tetiklemez; izinli cancel yarışında tek otoritatif sonuç |
| UWE-T46 / UWE-46 | Control Command Integrity | Yinelenen ve eski epoch komutları yeni yazma veya run yaratmaz |
| UWE-T47 / UWE-47 | Session Recovery & Host Succession | Sunucu ayrılır; yetkisiz devralma yok; yeniden bağlantıda eski grant kullanılamaz |
| UWE-T48 / UWE-48 | Session Recording & Consent | Medya izni yokken semantik audit çalışabilir; özel alan kaydedilmez |
| UWE-T49 / UWE-49 | Permission-aware Session Playback | İptal edilmiş alan replay/thumbnail üzerinden açılmaz; replay yan etki üretmez |
| UWE-T50 / UWE-50 | Cross-workspace Control Boundary | SU kontrolü RDL, MMX veya private research üzerinde otomatik yetki oluşturmaz |
| UWE-T51 / UWE-51 | Session Attention & Accessibility | Klavye/tek pointer ile talep, ret, geri alma ve çıkış mümkün; renk tek gösterge değil |
| UWE-T52 / UWE-52 | Session-to-Temporal Validation | Kaydedilen tahmin sabit kalır; izinli yeni değerlendirme ayrı, izleyici planlı run başlatamaz |

## 17. UX doğrulama, ölçümler ve güvenlik kapıları

Üç deneyim adayı karşılaştırılsın: A klasik proje/ekip odaklı koordineli çalışma; B nesne ve araştırma ağı merkezli deneyim; C hibrit kişisel/ekip çalışma yüzeyi ve bilimsel zaman hafızası. Aynı semantik çekirdek, veri, haklar ve görevler kullanılır; karşılaştırmada backend performansı ve görünüm farkları mümkün olduğunca kontrol edilir. Senkron ve asenkron araştırma, mobil/masaüstü, farklı görev bağımlılığı ve deneyim düzeyleri ayrı ele alınır. Araştırmacı, finans uzmanı, yönetici, denetçi, dış misafir ve veri sorumlusu temsili katılımcı rolleri. Gerçek kullanıcı çalışması için örneklem, deney sırası, önceden tanımlı başarı ölçütü, erişilebilirlik ve katılımcı izni gerekir. Bu dosya keyfi hedef süre veya kullanıcı sayısı vaat etmez.

| Kalite | Ölçüm taslağı |
|---|---|
| Context continuity | Geçiş sonrası doğru tenant, grain, tarih, sürüm ve filtre; görev başına bağlam hatası |
| Scientific comprehension | Tahmin/gerçek/hipotez/karar ayrımını doğru yapan kullanıcı oranı |
| Coordination effort | Tamamlanan araştırma başına tekrar iş, çakışma çözme süresi, handoff eksikliği |
| Awareness usefulness | Kullanıcının doğru katkı sahibini ve sürümü bulması; rahatsızlık ve bilişsel yük ayrı |
| Scientific integrity | Yanlış merge, eski onay, replay ve data maturity hataları |
| Security | İzin sınırı ihlali, türetilmiş veri sızıntısı, iptal sonrası erişim; kritik negatif testte sızıntı kabul edilmez |
| Reliability | Acknowledged edit kaybı, duplicate occurrence, reconnect, recovery ve run-state tutarlılığı |
| Attention | Görevle ilgisiz uyarı, tekrar, kaçırılan kritik uyarı ve bildirim yükü |
| Performance | p50/p95/p99 senkronizasyon ve yanıt süresi, bellek, işlem maliyeti ve yük altında fairness |
| Accessibility | WCAG 2.2 hedeflerine göre klavye, odak, status, alternatif manipülasyon ve yardımcı teknoloji testi |

| Session control integrity | Yetkisiz komut, iptal sonrası komut, yanlış grant kapsamı; negatif testte sıfır ihlal hedefi |
| Shared control comprehension | Aktif kontrol sahibini, kendi rolünü, değişen alanı ve onay gereğini doğru anlama |
| Session recovery | Reconnect sonrası doğru bağlam, acknowledged commit kaybı, duplicate run ve eski grant reddi |
| Replay / consent integrity | Yan etkisiz oynatma, güncel erişim ve izin sınırı, medya kaydı bildirim ve hak kontrolleri |

Ek PoC: aynı iş üzerinde bağımsız takip, tek kontrolcü, dönüşümlü kontrol ve alan bazlı ortak kontrol karşılaştırılsın. Yetki iptali sırasında uçuşta komutlar, bağlantı kopması, iki tenant, dış uzman, yetkili/izinsiz kaynak kombinasyonu, yeniden oynatma ve schedule aktarımı test edilsin. Kontrol talebi kabul süresi, kontrolün yanlış kişiye geçmesi, ortak bağlam kaybı, tekrar iş, bilişsel yük ve erişilebilir alternatifler ölçülsün. p95 gibi hedefler gerçek PoC yükü ve görevle belirlenmeli; önceden sayı uydurulmaz.

Ölçüm, kullanıcıların her tıklamasını veya çalışma süresini kişi bazında performans sıralamasına dönüştürmez. Araştırma telemetrisi amaçla sınırlı, veri minimizasyonlu ve izinli olmalıdır. Teknik yük testleri gerçek kişisel veriler yerine sentetik test veri setiyle yürütülebilir. Güvenlikte iki veya daha fazla tenant, ortak grup ve ayrı grup, değişen rol, offline, yarış koşulu, eski link, query differencing, zamanlanmış iş ve dışa aktarma için negatif testler zorunlu keşif kapsamıdır. NIST veya WCAG referansı kullanılması uyumluluk sertifikası değildir.

## 18. Bilgi tabanı, açık kararlar ve sonraki adım

Bu dosya proje kökünde ortak çalışma deneyimi keşif girdisi olarak tutulur ve `INDEX.md` üzerinden erişilir:

```markdown
- [UNIFIED-WORKSPACE-EXPERIENCE.md](UNIFIED-WORKSPACE-EXPERIENCE.md) — Ortak bilimsel çalışma, çok boyutlu organizasyon, güvenli paylaşım, bilimsel çakışma ve karar onayı, zaman kapsülü ve kurumsal öğrenme deneyimi.
```

Açık kararlar: holding ve tenant topolojisi, organizasyon/üyelik modelleri, role/resource/field policy, sharing türleri, senkronizasyon yaklaşımı, offline cihaz politikası, review ve karar yetki sınırları, bildirim kanalları, kaynak kotaları, arşiv/silme ve dış ortak sözleşmeleri, çok dilli çalışma, takvim mekanizması, canlı oturum sahipliği, kontrol granülerliği, grant süresi, arbitration/lease, kayıt kapsamı ve ilk pilot görevleri. Hiçbiri kesin teknoloji veya ekran kararı değildir. D-013 (müşteri AI sohbeti yok), D-017 (özel analiz/şablon/simülasyon) ve önceki IP/izolasyon ilkeleri korunur. Platforma ait genel model ile müşteri verisinden türetilmiş öğrenme farklı hak ve doğrulama konusudur.

Sıradaki [SCIENTIFIC-INTERACTION-AND-RENDERING.md](SCIENTIFIC-INTERACTION-AND-RENDERING.md) araştırması bütün deneyimlerdeki görsel performans, semantik etkileşim, büyük graph/matrix/seri/alternatif dünya ve çoklu görünüm teknolojilerini karşılaştırmalı PoC ölçütleriyle ele almalı. `HOLISTIC-EXPERIENCE-AUDIT.md` daha sonra yeteneklerin tekrarı, kapsam boşluğu, ilişkiler, öncelik, doğrulama ve tüm atölyeler arası sürekliliği denetlemelidir. Sabit kaynaklar, kaynak indeksi ve manifest değiştirilmez; merkez INDEX bu belgeye bağlantı için güncellenir.

## 19. v0.2 kapsam denetimi ve değişiklik kaydı

26 Kasım 2026 — doğrudan v0.1 dosyası ve SRC-248/253–255, LEX-19, SU-27, TVX-03/29 kontrol edildi. v0.1 zaten gönüllü follow, ortak taslak, bilimsel çakışma, izin, delegasyon, kurumsal sahiplik ve replay içeriyordu. Canlı oturum kontrolü ve ayrıntılı oturum rolleri eksikti. Bu nedenle 36 mevcut yetenek ve test kimlikleri değiştirilmeden 16 yeni yetenek/test, 5 resmî ürün referansı, 6 mekanik ve yeni alt bölümler eklendi. §19 denetim kayıtları aşağıdadır. 'Kapsandı' belge düzeyindeki sözleşmedir, uygulama kanıtı değildir.

| Eski bölüm | Denetim sonucu ve revizyon etkisi |
|---|---|
| 1 Amaç | Korundu; bağımsız mesajlaşma/uzak masaüstü yok, AI sohbeti yok |
| 2 İzlenebilirlik | Korundu; §6/9/11/19 yeni sözleşmeleri mevcut SRC ve TVX'e bağlar |
| 3 Dayanaklar | 21 eski kaynak korunur; UW-R22–26 resmî referansları eklenir |
| 4 Organizasyon | Korundu; oturum üyeliği tenant/şirket üyeliğinden ayrı |
| 5 Nesneler | Korundu; oturumun kendi kimliği ve referansları §6.1 |
| 6 Durumlar | Genişletildi: dokuz mod, kontrol ve iptal/yarış semantiği, kayıt |
| 7 Yetenekler | 36 → 52; mevcut ID'ler korunur |
| 8 Mekanikler | 18 → 24; yeni oturum kontrol mekanikleri |
| 9 Roller | Genişletildi: 14 örnek profil, kalıcı hak/oturum/işlem ayrımı |
| 10 Takvim | Korundu; §6.3 ve §15.6 oturumdan TVX değerlendirmesine bağlar |
| 11 Ekosistem | Genişletildi: bütün atölyeler ve matris ailelerinde hedefte yeniden yetki |
| 12 Karar | Korundu; moderasyon, kontrol ve bilimsel onay ayrımı güçlendirildi |
| 13 Dikkat | Korundu; §6.1/17 görünür kontrol ve gönüllü takip eklenir |
| 14 Teknik | Genişletildi: semantik komut, lease/epoch, kayıt ve replay adayları |
| 15 Vakalar | §15.6 ortak kontrol, iptal ve ileri doğrulama vakası eklendi |
| 16 Testler | 36 → 52 eşleşen taslak; gerçek uygulamada çalıştırılmadı |
| 17 UX/güvenlik | Dört ölçüm ve ek kontrollü PoC koşulları |
| 18 Açık kararlar | Oturum/lease/arbitration/kayıt kararları eklenir; teknoloji seçilmez |

Kalan doğrulama: gerçek izin matrisi ve rol kombinasyonları, API/kanal tehdit modeli, eşzamanlı komut ve lease protokolü PoC, kapsam/iptal atomikliği, tenant ve türetilmiş ifşa negatif testleri, semantik replay ve kayıt silme, kullanıcı deneyi, erişilebilirlik, izin/mevzuat ve performans benchmark'ları. Dış uzman ve medya kayıt senaryoları ayrıca risk değerlendirmesi gerektirir. Tüm matrislerin fiziksel implementasyonu veya tüm rol × nesne × işlem kombinasyonları test edilmemiştir. Bu belge kapsam araştırmasını tamamlar; bilimsel veya güvenlik sertifikasyonu değildir. Özelliklerin tümünün MVP'ye alınması kararlaştırılmamıştır.

3 Aralık 2026 — §13.1 eklendi. Pano, zaman çizelgesi ve metin editörü araştırma adayları ile arama kapsamı Foundation kurallarına ve dört resmî Linear kaynağına bağlandı. Mevcut yetenek/test kimlikleri korundu. Sayfa eşleştirmeleri, açılış fazları ve kütüphane seçimi açık.
