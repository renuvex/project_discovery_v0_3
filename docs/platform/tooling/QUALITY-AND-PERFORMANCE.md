# Kalite, performans ve güvenlik araçları

> Tooling Catalog v0.2 araştırma ve seçenek taslağı, §20–22, §38–39

[Konu haritası](../PLATFORM_TOOLING_CATALOG.md#konu-haritasi) · [Göreve göre okuma](../../INDEX.md#goreve-gore-okuma)

# 20. Dokümantasyon, component kataloğu ve tasarım QA

- **Storybook — Önerilen aday.** Component katalogu, farklı state'lerin izole geliştirilmesi, etkileşim testleri ve tasarım sistemi dokümantasyonu.
- Ladle — React component workbench alternatifi.
- Histoire — Vue/Svelte ağırlıklı component explorer; React ana stack için değil.
- Chromatic — Storybook görsel regresyon ve review workflow'u.
- Percy — Visual regression testing.
- Loki — Storybook visual regression aracı.
- Docusaurus — Teknik dokümantasyon sitesi.
- VitePress — Vue/Vite tabanlı dokümantasyon alternatifi.
- Nextra — Next.js tabanlı dokümantasyon.
- Mintlify — Yönetilen dokümantasyon platformu; ticari koşullar incelenmeli.
- Figma — Tasarım sistemi, prototip ve handoff.
- Tokens Studio — Figma token yönetimi.

---

# 21. Test ve kalite güvence araçları

## 21.1. Unit ve component testleri

- **Vitest** — Vite/modern TypeScript projeleri için test runner.
- Jest — Test runner alternatifi.
- **React Testing Library** — Kullanıcı davranışına yakın component testleri.
- `@testing-library/user-event` — Kullanıcı etkileşimlerini simüle etmek.
- `jest-dom` — DOM assertion yardımcıları.
- Storybook interaction tests — Component story üstünde etkileşim testi.

## 21.2. Browser ve uçtan uca test

- **Playwright — Önerilen aday.** Chromium, Firefox ve WebKit browser automation; E2E, screenshot ve visual test.
- Cypress — E2E/browser test alternatifi.
- WebdriverIO — Browser automation alternatifi.
- Puppeteer — Chromium otomasyonu; E2E için Playwright daha geniş browser kapsamı sunabilir.

## 21.3. Visual regression ve accessibility test

- Chromatic.
- Percy.
- Loki.
- axe-core.
- `@axe-core/playwright`.
- jest-axe.
- Lighthouse CI.
- Pa11y CI.

## 21.4. Performance ve bundle analizi

- Lighthouse / Lighthouse CI.
- Web Vitals (`web-vitals`).
- Chrome DevTools Performance/Memory.
- React Developer Tools Profiler.
- React Scan — React render teşhisi için yardımcı araç; ölçümlerin manuel doğrulanması gerekir.
- bundle analyzer eklentileri (Next.js/Vite/Rollup/Webpack ekosistemine uygun olan).
- source-map-explorer.
- `size-limit` — Bundle boyut bütçesi kontrolü.
- Bundlephobia — Paket boyutu keşfi; gerçek uygulama bundle analizi yerine geçmez.

---

# 22. Hata izleme, telemetry ve ürün analitiği

- **Sentry** — Frontend/backend error tracking, performance ve tracing.
- **OpenTelemetry** — Vendor-neutral traces, metrics ve logs instrumentation.
- Datadog RUM — Browser monitoring ve gerçek kullanıcı izleme; ticari servis.
- New Relic Browser — Browser monitoring; ticari servis.
- Grafana Faro — Frontend observability telemetry.
- Highlight.io — Session replay, logs ve tracing; servis/lisans incele.
- LogRocket — Session replay ve frontend debugging; ticari servis.
- PostHog — Product analytics, feature flags, session replay ve deneyler.
- Amplitude — Product analytics.
- Mixpanel — Product analytics.
- Plausible / Umami — Daha sınırlı web analytics kullanım alanları.

**Ayrım:** Audit log, güvenlik olayı, ürün analitiği ve teknik telemetry ayrı amaçlarla tutulmalıdır. Session replay ve davranış analitiğinde hassas veri maskeleme, kullanıcı rızası ve gizlilik gereksinimleri tanımlanmalıdır.

---

# 38. Performans mühendisliği, profiling ve yüksek hacimli UX

Performans bir kütüphane seçimi değil, ürünün tüm katmanlarına yayılan bir mühendislik disiplinidir. Ana uygulamanın milyonlarca/milyarlarca kayıtla ilişkili veri üzerinde çalışması, bu kayıtların tamamının browser'a taşınması veya browser'da çizilmesi gerektiği anlamına gelmez.

## 38.1. Performans test ve profil araçları

- **Grafana k6** — API, protocol-level, load, stress, spike ve soak testleri; browser test API'si de bulunur.
- **Playwright** — Gerçek tarayıcı akışlarında performans ölçümü ve regression testleri.
- **Lighthouse CI** — Web performans/a11y auditlerini CI içine almak.
- **Web Vitals** — Gerçek kullanıcı deneyimi metrikleri.
- **Chrome DevTools Performance / Memory** — Main-thread, paint, layout, memory ve network inceleme.
- **React DevTools Profiler** — React render ve commit analizleri.
- **Sentry Performance / Profiling** — Üretim hataları, trace ve profiling.
- **OpenTelemetry** — Vendor-neutral traces/metrics/logs.
- **Grafana Pyroscope** — Sürekli profiling ve flame graph.
- **Clinic.js / 0x / Node.js profiler** — Node.js CPU/event-loop teşhisi.
- **py-spy / Scalene / Memray** — Python CPU, memory ve allocation profiling.
- **NVIDIA Nsight Systems / Nsight Compute** — CUDA/GPU uygulamalarında profil ve kernel analizi.
- **VTune / perf** — CPU ve native uygulama profilleme.
- **WebPageTest** — Farklı ağ/cihaz profillerinde web performans testi.
- **Bundle analyzer / size-limit** — JS/CSS bundle bütçesi ve regresyon denetimi.

## 38.2. Kullanıcı deneyimi performans hedefleri ve ölçüm

**Standart olarak yayımlanan web eşikleri ile bu proje için belirlenecek SLO'lar birbirinden ayrılmalıdır.** Google Core Web Vitals için iyi kullanıcı deneyimi eşikleri p75 saha ölçümünde LCP ≤ 2.5 saniye, INP ≤ 200 ms ve CLS ≤ 0.1 olarak yayımlanır. Bu eşikler genel web kullanıcı deneyimi referansıdır; yoğun analist workspace'i ve arka plan bilimsel hesaplamalar için tek başına yeterli bir performans sözleşmesi değildir.

Proje için ayrıca şu alanlarda SLO/başlangıç hedefleri tanımlanmalıdır:

- İlk anlamlı workspace görünümü ve kullanılabilir hale gelme süresi.
- Workspace değişimi, sekme açma, panel resize ve layout restore gecikmesi.
- Klavye/fare etkileşim yanıtı ve main-thread long task sayısı/süresi.
- Tablo ilk sayfa/viewport verisi, scroll akıcılığı, filtre ve sort gecikmesi.
- Grafik ilk render, zoom/pan, tooltip ve viewport değişimine tepki.
- Sorgu: submit acknowledgement, time-to-first-result, total completion ve cancel latency.
- Import/export: dosya büyüklüğü başına süre, peak memory, retry ve hata oranı.
- Autosave: kullanıcı değişikliğinden durable acknowledgement'a kadar süre ve veri kaybı riski.
- API: p50/p95/p99 latency, error rate, timeout ve queue wait time.
- Worker: queue age, runtime, CPU/RAM/VRAM kullanımı ve tenant başına kaynak tüketimi.

Başlangıçta tüm hedefleri aynı anda sabitlemek yerine, kritik kullanıcı akışları ve gerçek yük profili tanımlanmalı; baseline alınmalı; sonra her akış için SLO, error budget ve CI/production ölçümü belirlenmelidir. Hedeflerin ölçüm ortamı, cihaz, ağ, veri büyüklüğü, eşzamanlılık ve percentile kapsamı dokümante edilmelidir.

## 38.3. Milyonlarca/milyarlarca kayıt için arayüz ilkeleri

- Tüm dataset'i browser'a indirme; sadece görünür viewport, sayfa veya iş için gerekli aggregate/partition'ı getir.
- Büyük tablolarda sayfalama ve filtreleme sunucu tarafında ele alınabilir. Satır/kolon sanallaştırması ihtiyaç, ölçüm ve erişilebilirlik sonuçlarına göre değerlendirilir.
- Filtre, sort veya workspace değişiminde eski sorgu iptal edilebilmeli; stale response yeni görünümü ezmemeli.
- Büyük import/parse işlemlerini main thread'de yapma; streaming parser, Web Worker veya server-side job kullan.
- Grafik için aggregation, downsampling ve level-of-detail uygula; veri hacmi/görünüm ölçeğine göre uygun temsil seç.
- Görsel downsampling, analitik hesaplamada örneklem kullanmakla aynı değildir. Kesin sonuç gereken işlerde tam veri/istatistik üzerinden hesapla; grafik noktasını azaltılmış şekilde render et.
- Canvas/WebGL/WebGPU ancak gerçek benchmark ile gerekli olduğu doğrulandığında devreye alınmalı. Fallback ve cihaz uyumluluğu olmalı.
- CPU/GPU yoğun hesaplamayı browser ana thread'inden ayır; worker veya ayrı compute service kullan.
- Panel/tab sistemi yalnızca görünür/aktif panelin ağır render işini önceliklendirebilmeli; arka plandaki kapalı veya görünmeyen panel gereksiz sorgu/animasyon çalıştırmamalı.
- Client cache boyutu, TTL, eviction ve tenant permission etkileri tanımlı olmalı. Cache key, tenant/authorization context'i yanlışlıkla paylaşmamalı ([önbellek ilkeleri](../../ARCHITECTURE-HYPOTHESES.md#onbellek-ilkeleri)).
- Çok kiracılı compute ortamında tenant başına quota, concurrency limit, queue fairness ve cancellation desteklenmeli; tek büyük müşteri diğer tenant'ların kaynaklarını sınırsız tüketememeli.

## 38.4. Performans bütçesi ve yayın incelemesi

Başlangıç hedefleri, test profilleri, izlenecek ölçümler ve yayın incelemesi önerileri [performans standardı taslağında](../PERFORMANCE_ENGINEERING_STANDARD.md) tutulur. Sayısal hedefler ve kapasite kararı [D-005](../../DECISION-REGISTER.md) kapsamında gerçek ölçümle değerlendirilir.

---

# 39. Güvenli geliştirme, uygulama güvenliği ve yazılım tedarik zinciri

“Hack veya malware olmadan” mutlak biçimde garanti edilebilen bir durum değildir. Hedef; saldırı yüzeyini azaltmak, katmanlı önlem almak, güvenlik kontrollerini release sürecine yerleştirmek, tespit/yanıt ve kurtarma kabiliyeti oluşturmaktır.

## 39.1. Güvenlik standartları ve geliştirme yaklaşımı

- **OWASP ASVS** — Web uygulaması ve servislerin güvenlik gereksinimleri için doğrulama standardı.
- **OWASP Top 10 / API Security Top 10** — Yaygın uygulama ve API riskleri için farkındalık/kontrol listesi.
- **Threat modeling / STRIDE** — Yeni modül ve trust boundary için tehdit analizi.
- **NIST SSDF** — Güvenli yazılım geliştirme yaşam döngüsü referansı.
- **CIS Benchmarks** — Altyapı ve runtime hardening için ilgili platform benchmark'ları.

## 39.2. Kod, dependency ve container güvenlik araçları

- **GitHub CodeQL** — Static analysis/code scanning.
- **Semgrep** — SAST ve custom code rule taraması.
- **SonarQube / SonarCloud** — Kod kalitesi ve güvenlik analizi.
- **OSV-Scanner** — Bilinen açıklar için dependency tarama.
- **Trivy** — Container, filesystem, dependency, IaC ve misconfiguration taraması.
- **Grype** — Container/filesystem vulnerability scanner.
- **Syft** — Software Bill of Materials (SBOM) üretimi.
- **Dependabot / Renovate** — Dependency update PR'ları ve güvenlik güncellemeleri.
- **Gitleaks** — Secret/credential leakage taraması.
- **Checkov / tfsec** — Infrastructure-as-code security scan.
- **OWASP ZAP** — DAST ve API/web güvenlik testleri.
- **Burp Suite** — Web/API güvenlik testi; Professional ticari lisans.
- **Cosign / Sigstore** — Artifact/container imzalama ve imza doğrulama.
- **SLSA** — Build integrity ve provenance seviyesi çerçevesi.

## 39.3. Dosya yükleme ve malware savunması

- ClamAV — Dosya taraması için açık kaynak antivirus engine; güncel imza ve operasyonel yönetim şart.
- Bulut sağlayıcı malware scanning/guard service — Sağlayıcı ve maliyet koşulları karşılaştırılmalı.
- Content Disarm and Reconstruction (CDR) — Uygun dosya türlerinde aktif içeriğin temizlenmesi.
- MIME sniffing, file signature, extension, archive depth, decompressed size, path traversal ve zip bomb kontrolleri.
- Office macro, script, executable ve embedded object'ler hiçbir zaman sessizce çalıştırılmamalı.
- Upload ilk aşamada quarantine alanda tutulmalı; tarama/validation tamamlanmadan iş akışına sokulmamalı.

## 39.4. İzole kullanıcı kodu ve simülasyon yürütme

- Untrusted user code, notebook, custom plugin veya simulation model web/API process içinde çalıştırılmamalıdır.
- Her run için ayrı ephemeral container/VM veya eşdeğer güçlü isolation boundary kullanılmalıdır.
- Non-root kullanıcı, read-only base filesystem, kısıtlı temp volume, seccomp/AppArmor/SELinux gibi OS confinement, CPU/RAM/GPU/time/process/output quota değerlendirilmelidir.
- Egress varsayılan kapalı olmalı; gerekliyse kontrollü allowlist/proxy kullanılmalıdır.
- Secret ve cloud credentials doğrudan user code environment'ına verilmemelidir; kısa ömürlü ve en az yetkili token kullanılmalıdır.
- Tenant başına job concurrency/rate limit ve cancellation sağlanmalıdır.
- Runtime image pinlenmeli, imzalanmalı, taranmalı ve reproducible build yaklaşımı değerlendirilmelidir.
- Çıktı artifact'leri ayrı storage'a alınmadan önce boyut, format, içerik ve malware kontrolünden geçmelidir.

---

