# Prototipler ve araç değerlendirmesi

> Tooling Catalog v0.2 araştırma ve seçenek taslağı, §25–27, §41–42

[Konu haritası](../PLATFORM_TOOLING_CATALOG.md#konu-haritasi) · [Göreve göre okuma](../../INDEX.md#goreve-gore-okuma)

# 25. Prototipler için örnek araç adayları

İlk pilot prototipi için uygulama kabuğu, atlanabilir ilk kurulum, İkas bağlantı formu ve tarih/kanal filtreli sipariş raporu bir karşılaştırma zemini sunar. Ortak form, filtre, boş durum, hata, odak ve erişilebilirlik davranışları bu ekranlarda denenebilir. İkas'a özgü izin akışı ve finansal veri yeterliliği kendi modüllerinde kalır. Docking, formül editörü, canlı ortak çalışma, görsel iş akışı ve uzman hesaplama kendi kullanım ihtiyaçları oluştuğunda değerlendirilebilir.

Aşağıdaki örnekler farklı prototiplerde işe yarayabilecek seçenekleri gösterir. Teknik seçimler açıktır. Her prototip, sınadığı işi karşılayacak kadar araç kullanabilir.

| Katman | Örnek aday | Değerlendirme nedeni |
|---|---|---|
| Dil | TypeScript | Tip güvenliği ve ortak frontend/backend dili |
| UI framework | React | Geniş ekosistem ve component seçenekleri |
| App framework | Next.js veya Vite + React | SSR ihtiyacı ve workspace uygulama modeli test edilerek seçilmeli |
| CSS | Tailwind CSS + CSS Variables | Tasarım token'ları ve özgün arayüz |
| Component kaynağı | shadcn/ui | Kod sahipliği ve derin özelleştirme |
| Primitive katmanı | Radix UI veya Base UI veya React Aria | Erişilebilir davranış; tek ana aile seçilmeli |
| İkon | Lucide | Sade ve tutarlı ikon sistemi |
| Workspace docking | Dockview | Multi-tab, tab group, panel drag/drop ve layout serialization |
| Split panel | Allotment | Resizable nested split pane |
| Drag/drop | dnd-kit | Özel sıralama ve drag/drop etkileşimleri |
| Command palette | cmdk | Komut paleti |
| Global state | Zustand | Workspace UI state için sade store adayı |
| Server state | TanStack Query | API cache, refetch, mutation ve query lifecycle |
| URL state | TanStack Router veya nuqs | Paylaşılabilir filtre/arama durumu |
| Form | React Hook Form + Zod | Form state ve schema validation |
| Data grid | AG Grid ve TanStack Table + Virtual karşılaştırması | Hazır grid özellikleri ile özel tasarım kontrolü arasında karar |
| Grafik | Apache ECharts | Genel analitik görselleştirme için geniş chart seti |
| Özel grafik | D3.js / Plotly.js | Özel veya bilimsel ihtiyaç oluştuğunda |
| Kod/formül editörü | Monaco Editor | Sorgu ve formül editörü |
| Matematik motoru | math.js / HyperFormula değerlendirmesi | Serbest matematik formülü ve spreadsheet hesaplamayı ayırmak |
| i18n | i18next + react-i18next veya Lingui | Merkezi çeviri katalogları |
| Date/time | Intl + date-fns/Luxon gerektiğinde | Locale ve timezone ayrımı |
| Erişilebilirlik | Native HTML + seçilen primitives + axe | Temel erişilebilirlik ve doğrulama |
| Toast | Sonner | İşlem durumları ve geri bildirim |
| Component docs | Storybook | Design system ve state katalogu |
| Unit/component test | Vitest + React Testing Library | Hızlı test ve kullanıcı etkileşimi |
| E2E | Playwright | Kritik iş akışları |
| A11y test | axe-core + manuel screen reader testleri | Otomatik ve manuel doğrulama |
| Visual regression | Chromatic veya Percy | UI değişikliği kontrolü |
| Error monitoring | Sentry | Üretim hataları ve performans incelemesi |
| Product analytics | PostHog veya Amplitude | Özellik kullanımı ve ürün davranışları |
| Realtime collaboration | İhtiyaca göre Yjs / Liveblocks | Ortak düzenleme gerçekten kapsamdaysa |
| Workflow builder | React Flow | Görsel node/edge editörü gerektiğinde |

---

# 26. Teknoloji seçerken özellikle karşılaştırılacak konular

Bir prototipte karar için anlamlı olan ölçütler bu listeden seçilebilir:

- [ ] Lisans modeli ve ticari SaaS'ta kullanma hakkı.
- [ ] Projenin React, TypeScript ve framework sürümleriyle uyum.
- [ ] Aktif bakım, release sıklığı, issue/PR yanıtları ve güvenlik duyuruları.
- [ ] Bundle boyutu, lazy loading, tree-shaking ve CSS/JS yükü.
- [ ] SSR, hydration ve client-only component gereksinimleri.
- [ ] Klavye erişimi ve ekran okuyucu davranışı.
- [ ] WCAG 2.2 AA hedefiyle uyum ve manuel test imkânı.
- [ ] RTL ve farklı locale davranışı.
- [ ] Dark/light theme ve CSS token entegrasyonu.
- [ ] Özelleştirme derinliği ve tasarım sistemiyle uyum.
- [ ] Çoklu sekme/panel ve layout state serialization desteği.
- [ ] Büyük veri görünümünde sanallaştırma ve server-side data desteği.
- [ ] Mobil/tablet/responsive davranış.
- [ ] Test, Storybook ve observability entegrasyonu.
- [ ] Dokümantasyon kalitesi ve geliştirici topluluğu.
- [ ] Ücretli özelliklerin kritik mimari bağımlılık yaratıp yaratmadığı.
- [ ] Alternatife geçiş maliyeti ve veri/config taşınabilirliği.
- [ ] Araç core runtime'a mı girecek, yoksa opsiyonel modül/harici compute olarak mı çalışmalı?
- [ ] CPU, GPU, RAM, VRAM, disk I/O, ağ ve eşzamanlılık profili gerçek iş yükünde ölçüldü mü?
- [ ] Çok kiracılı kullanımda tenant izolasyonu, kaynak kotası ve noisy-neighbor etkisi var mı?
- [ ] Bilimsel/finansal hesaplarda sayısal doğruluk, birim, hassasiyet, deterministik tekrar ve sonuç provenance'ı sağlanıyor mu?
- [ ] Kullanıcı kodu/formülü veya yüklediği dosya çalıştırılıyorsa sandbox, malware taraması ve kaynak sınırları var mı?
- [ ] Pazarlama/ürün analitiği verisi toplanıyorsa rıza, amaç sınırlaması, veri minimizasyonu ve retention tanımlı mı?
- [ ] Araç sağlayıcısına kilitlenme, API limitleri, veri dışa aktarma ve sağlayıcıdan çıkış planı var mı?

---

# 27. Birbirine karıştırılmaması gereken araç sınıfları

- **Tailwind CSS ≠ shadcn/ui:** Tailwind stil altyapısıdır; shadcn/ui bileşen kaynak kodu/CLI yaklaşımıdır.
- **shadcn/ui ≠ Radix/Base UI/React Aria:** shadcn bileşenleri bir tasarım/uygulama katmanıdır; Radix/Base UI/React Aria etkileşim primitive katmanlarıdır.
- **21st.dev ≠ component framework:** Bileşen keşfi ve kaynak kataloğudur.
- **Magic UI ≠ performans altyapısı:** Animasyon/efekt odaklı component örnekleridir; kullanım maliyeti uygulama bazında ölçülür.
- **ECharts/D3/Plotly ≠ data grid:** Grafik ve görselleştirme çözümleridir.
- **AG Grid ≠ basit table component:** Geniş etkileşimli data grid altyapısıdır.
- **TanStack Table ≠ hazır grid:** Headless tablo mantığıdır; görünüm ve birçok grid davranışı uygulama tarafından oluşturulur.
- **TanStack Virtual ≠ server pagination:** Yalnızca render edilecek görünür elemanları sınırlar; tüm veriyi otomatik olarak sunucuda filtrelemez.
- **Monaco/CodeMirror ≠ formül motoru:** Metin/kod editörüdür; formülün güvenli parse ve hesaplama katmanı ayrıca gerekir.
- **MathJax/KaTeX ≠ hesaplama motoru:** Matematiksel ifadeyi gösterir; hesaplamayı yapmaz.
- **WebSocket ≠ collaborative conflict resolution:** Taşıma katmanıdır; ortak düzenleme ve conflict resolution ayrıca tasarlanır.
- **i18n kütüphanesi ≠ locale data standardı:** Çeviri mesajları ile tarih/sayı/para/birim formatları ayrı sorumluluklardır.

---

# 41. Mimari katmanlara göre kullanım modeli

Araçları aynı runtime'a doldurmak yerine görevlerine göre ayır:

| Katman | Ne barındırır? | Örnek adaylar |
|---|---|---|
| Core web application | Login, navigation, workspace shell, user preference, standard forms | React, TypeScript, Next.js/Vite, Tailwind, shadcn/ui |
| Workspace interaction | Docking, split panes, tabs, command palette, drag/drop | Dockview, Allotment, cmdk, dnd-kit |
| Data presentation | Grid, chart, map, scientific visualizations | AG Grid/TanStack Table, ECharts, deck.gl, ParaView/trame |
| Application backend | Auth, API, workspace persistence, audit, jobs | Go, Java/Spring, TypeScript/Fastify, .NET ve Rust/Axum karşılaştırma adayları. [Mimari adaylar](../../ARCHITECTURE-HYPOTHESES.md#teknoloji-adaylari) · [Yetki, kalıcılık ve iş yönetimi araçları](BACKEND-AND-INTEGRATION.md#23-uygulama-backendini-destekleyen-araçlar) |
| Analytics/compute | Data transformation, statistics, numerical methods | Python, Polars, NumPy/SciPy, JAX, Julia, R. Profil ile saptanan hesaplama darboğazı için Rust karşılaştırılabilir. [G3 ölçüm planı](../PERFORMANCE_ENGINEERING_STANDARD.md#teknoloji-poc-olcum-plani) |
| Specialized simulation | CFD, FEA, physics, chemistry, orbit, neuroscience | OpenFOAM, SU2, PETSc, OpenMDAO, GMAT, MNE, LAMMPS vb. |
| Compute orchestration | Isolated task execution, GPUs, HPC, quotas | OCI containers, Kubernetes Jobs, Slurm, Apptainer, Ray |
| Research workflow | Notebooks, experiments, provenance and artifact tracking | JupyterLab, MLflow, DVC, Quarto, OpenLineage |
| Marketing & growth | CRM, campaign, attribution, A/B, lifecycle | HubSpot, Customer.io, PostHog, Segment/RudderStack vb. |
| Security & operations | SBOM, scanning, signing, observability, load testing | CodeQL, Trivy, Cosign, OpenTelemetry, k6, Sentry |

**Ana mimari tavsiye:** Genel kullanıcı arayüzünü kendi design system'in ve hafif/özelleştirilebilir component katmanıyla geliştir. Uzman simülasyon motorlarını ürünün içine gömmek yerine ayrı compute adapter'larıyla bağla. Dış servisleri vendor adapter katmanından geçir. Böylece bir araç değiştiğinde bütün UI veya veri modeli değişmek zorunda kalmaz.

---

# 42. Araç değerlendirmesi için örnek karar kartı

Bu kart, mimariyi, işletim maliyetini, çalışma zamanını veya dış veri akışını etkileyen seçenekleri değerlendirirken kullanılabilir. İncelemeye o karar için anlamlı alanlar alınır. Kart, katalog dışındaki seçeneklere de uygulanabilir.

- **İhtiyaç / kullanıcı problemi:** Hangi somut senaryoyu çözüyor?
- **Katman:** Core runtime, optional module, external compute, managed service veya internal build?
- **Adaylar:** İhtiyaca uyan başka seçenekler, katalog dışı alternatifler veya proje içi çözüm nelerdir?
- **Kanıt:** Resmî doküman, lisans metni, benchmark veya gerçek PoC var mı?
- **Performans:** CPU/RAM/VRAM/network/disk/browser bundle ve concurrency etkisi nedir?
- **Ölçek:** Küçük, büyük ve aşırı yük altında davranışı nedir?
- **Güvenlik:** Trust boundary, auth, secrets, untrusted input/code ve vulnerability yönetimi?
- **Veri:** Veri formatı, schema, export, lineage, retention ve portability?
- **UX:** Kullanıcı akışı, error/loading/cancel, accessibility, localization ve responsive?
- **Operasyon:** Deploy, upgrade, rollback, monitoring, support ve disaster recovery?
- **Lisans ve maliyet:** Ticari kullanım, SaaS/redistribution, seat/compute/data fees?
- **Çıkış planı:** Araç bırakılırsa veriyi/config'i nasıl taşırız?
- **Karar:** Adopt, pilot, defer, reject veya build ourselves; gerekçesi ve ADR bağlantısı?

Yeni bir kategori, gelecekteki araştırmalara yardımcı olacaksa kataloğa sonradan eklenebilir.

---

