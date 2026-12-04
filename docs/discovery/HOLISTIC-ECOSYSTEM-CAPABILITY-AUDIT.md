# Holistic Ecosystem & Capability Audit

> **Belge kartı** · Durum: denetim / keşif adayı ([sözlük](../INDEX.md#belge-durumu)) · Okuma katmanı: P 7, Y 6, U 17 aday · Ortak yetenekler: [OY-01](../CAPABILITY-MAP.md#oy-01) [OY-02](../CAPABILITY-MAP.md#oy-02) [OY-10](../CAPABILITY-MAP.md#oy-10) [OY-11](../CAPABILITY-MAP.md#oy-11) [OY-12](../CAPABILITY-MAP.md#oy-12) [OY-13](../CAPABILITY-MAP.md#oy-13) [OY-14](../CAPABILITY-MAP.md#oy-14) [OY-18](../CAPABILITY-MAP.md#oy-18) [OY-19](../CAPABILITY-MAP.md#oy-19) [OY-20](../CAPABILITY-MAP.md#oy-20) [OY-23](../CAPABILITY-MAP.md#oy-23) [OY-30](../CAPABILITY-MAP.md#oy-30) [OY-32](../CAPABILITY-MAP.md#oy-32) [OY-34](../CAPABILITY-MAP.md#oy-34) [OY-36](../CAPABILITY-MAP.md#oy-36) [OY-41](../CAPABILITY-MAP.md#oy-41) [OY-45](../CAPABILITY-MAP.md#oy-45)
> 293 kaynak bölümünün kapsam denetimi ve HCA genişleme adayları.

**ID:** DISC-HOLISTIC-001 | **Sürüm:** 0.1 | **Tarih:** 26 Kasım 2026 | **Durum:** keşif ve kapsam karar adayları; onaylı ADR veya production gereksinim listesi değil. Proje isimsizdir.

[INDEX](../INDEX.md) · [SOURCE-INDEX](../SOURCE-INDEX.md) · [PRODUCT-BASELINE](../PRODUCT-BASELINE.md) · [COMPETITIVE-INTELLIGENCE](COMPETITIVE-INTELLIGENCE.md) · [PRODUCT-CAPABILITY-GAP-ANALYSIS](PRODUCT-CAPABILITY-GAP-ANALYSIS.md) · [CUSTOM-ANALYTICS-AND-SIMULATION](CUSTOM-ANALYTICS-AND-SIMULATION.md) · [ENTERPRISE-ECOSYSTEM-INTEGRATION](ENTERPRISE-ECOSYSTEM-INTEGRATION.md)

## 1. Denetim yöntemi ve karar sınırı

İncelenen taban: PROJECT_DISCOVERY_V0_3 paketindeki 14 sabit kaynak kopyası (293 numaralı bölüm), nihai keşif talimatı, D-017/CA-01–15, 51 REF kaydı, 22 GAP kaydı ve ayrı kurumsal entegrasyon belgesi. Ek A her numaralı bölüm için ayrı bir kontrol/genişletme önerisi, Ek B açıkça listelenen analitik matrisler ve olay çapraz ilişkileri için kontrol sözleşmesi içerir. Bu, atomik gereksinim çıkarımı veya uygulama denetimi değildir; mevcut kaynakların tamamının her cümlesinin doğrulandığı iddia edilmez. Ek A'daki öneriler ilgili bölümde tamamen eksik olmak zorunda değildir: mevcut yeteneği somut kabul koşuluna çeviren maddeler de vardır. Rakip dokümanları sağlayıcı beyanıdır; tüm 51 ürün tekrar canlı test edilmedi.

**Karar:** Excel/CSV aktarımı SRC-005'te açıkça var; SRC-176 sandbox, SRC-231 Strategy Lab, CA-06/08/11 ve enterprise data flow ile ilişkisi var. Ancak dosya üzerinden bağımsız senaryo dataset'i, şablon binding, varsayımsal overlay, gerçek kayda terfi kapısı açık bir bütünleşik kullanım sözleşmesi olarak detaylandırılmalı. Mevcut manuel veri politikasını ortadan kaldırmak gerekmez: canlı operasyon analizi entegrasyon ağırlıklı kalırken bağımsız araştırma/simülasyon entegrasyonsuz çalışabilir.

P0 = mimari/kabul sözleşmesini erken tasarla, ilk MVP'de tamamını yapma zorunluluğu yok. P1 = ilgili domain teslimatında. P2 = ekonomik ve bilimsel uygunluk kanıtıyla. HCA kimlikleri yeni araştırma adaylarıdır; GAP ve CA kayıtları korunur. D-013 chatbot yok, D-014/015 isim yok, D-016 entegrasyon standardı, D-017 özel analiz keşif kapsamı ve D-018 sektör bağımsız kurumsal keşif kapsamı korunur. Bu belge HCA adaylarını kendiliğinden onaylı karara dönüştürmez.

## 2. Öncelikli genişletmeler — yeni servis sayısı değildir

| ID | Yetenek ve durum | Somut alt özellikler | İlişki / doğrulama | Öncelik |
|---|---|---|---|---|
| HCA-01 | Standalone Data & Scenario Studio — açıklaştırma | XLSX/CSV, çok sayfalı dosya, hazır/özel şablon, elle giriş, sentetik veri, live+overlay, snapshot | SRC-005/176/231, CA-08/11; entegrasyonsuz test, gerçek kayıt değişmez | P0 |
| HCA-02 | Dataset & Data Contract Registry — genişletme | Dataset sahipliği, şema/birim/grain, revision, validation, profile, mapping, join cardinality, source precedence | SRC-003/21/270–272, GAP-011; schema drift ve fanout testi | P0 |
| HCA-03 | Scenario Branch & Assumption Registry — genişletme | Baseline, branch, diff, plan/forecast/actual, parametre aralığı ve kaynak, rebase açık onay, scenario ensemble | SRC-96/109/125/231, CA-06/09/11; repeatability ve izolasyon | P0 |
| HCA-04 | Simulation & Solver Workbench — genişletme | Deterministic, sweep, tornado, Monte Carlo, DES, system dynamics, ABM, robust optimization, infeasibility, multiobjective frontier | SRC-93/100/108/124; yöntem bazlı test, P2 ileri modeller | P0 sözleşme / P2 ileri |
| HCA-05 | Process Intelligence — araştırma | Object-centric event log, süreç varyantı, bottleneck, waiting/rework, conformance, SLA, cost-to-serve | SRC-136/286, enterprise; gözlenen vs ideal akış, event coverage | P1 |
| HCA-06 | Enterprise Planning & Performance — genişletme | Driver-based plan, rolling budget/forecast, target cascade, plan versions, top-down vs bottom-up, allocation | SRC-84/100/285, GAP-004/015; toplam/dağıtım mutabakatı | P1 |
| HCA-07 | Financial Control & Profit Bridge — genişletme | Close/reopen, actual/accrual/cash, variance decomposition, intercompany, working capital, margin floor, revenue recognition policy | SRC-7/10/75/285; golden cases, bridge residual | P0 |
| HCA-08 | Enterprise Cost-to-Serve & Contract Economics — araştırma | Sözleşme/SLA, vade, rebate, fiyat basamağı, proje/aktivite maliyeti, contribution by account | SRC-6/10/286; dağıtım yöntemi ve eksik kayıt | P1 |
| HCA-09 | Capacity, Asset & Reliability Intelligence — sektörel aday | OEE, bottleneck, MTBF/MTTR, planned vs unplanned, kapasite ve bakım yatırım senaryosu | enterprise §6, SRC-81/286; gerçek üretim ile potansiyel kapasite ayrımı | P1 pilot / P2 ileri |
| HCA-10 | Procurement & Supplier Intelligence — genişletme | Supplier concentration, lead time variation, purchase price variance, MOQ, quality, payment terms, alternative sourcing | SRC-74/81/85/284; birim, teslim şartı, ortak shock | P1 |
| HCA-11 | Project & Service Economics — sektörel aday | WIP, backlog, utilization, billable hours, milestone, earned value uygun projelerde, cost-to-complete | SRC-286, enterprise; sözleşme ve gelir politikası | P1 |
| HCA-12 | Resource & Energy Economics — sektörel aday | Enerji birim tüketimi, peak tariff, su/hammadde, emisyon veri kaynağı ve scope ayrımı | SRC-6/142/286; tahmini emisyonu doğrulanmış rapor sayma | P2 |
| HCA-13 | Customer & Account Economics — genişletme | B2B account hierarchy, contract renewal, cohort maturation, CAC payback, lifetime contribution, complaints | SRC-17/58/287, GAP-018; kişisel profil sınırları | P1 |
| HCA-14 | Risk Exposure & Resilience Workbench — genişletme | Concentration, reverse stress, risk register, scenario joint shock, recovery cost, tail risk | SRC-85/123/284; finansal/operasyonel constraint, korelasyon | P1 |
| HCA-15 | Data Quality & Reconciliation Inbox — zaten GAP | Profil, missingness, outliers, duplicates, mapping approval, exception owner, correction/replay | GAP-011/013; yeni ekran veya servis şart değil | P0 |
| HCA-16 | Model Validation & Monitoring — zaten GAP | Champion/challenger, model card, drift, calibration, time split, coverage, abstention, outcome | SRC-106–108/280, GAP-014; onaysız öğrenme yok | P0 |
| HCA-17 | Metric & Matrix Graph Governance — genişletme | Typed relation, causal/observed/derived, join fanout, shared latent variables, lag, dependency impact, unit rules | SRC-94/95/271/273/279; circular dependency ve double count | P0 |
| HCA-18 | Decision Portfolio & Benefit Realization — genişletme | Decision owner, hypothesis, dissent, baseline, implementation proof, expected/realized value, overlap | SRC-254/281, GAP-014; kararlar arası fayda mükerrer sayılmaz | P1 |
| HCA-19 | Template Exchange & Workspace Portability — genişletme | Template import/export, public/internal templates, version migration, data binding, entitlement check, safe clone | CA-05/15, SRC-290; şablon veri/IP taşımaz | P1 |
| HCA-20 | Custom Analytical Semantic API — genişletme | Authorized query, typed metric output, batch jobs, output lineage, webhook/pull, expiry, revocation | enterprise §3, GAP-021; derived auth ve data egress test | P1 |
| HCA-21 | Data Governance & Stewardship — genişletme | Source owners, catalog, sensitivity, retention, delete propagation, lineage, dispute, access review | SRC-21/245/276/290; export/restore dahil | P0 |
| HCA-22 | Operational Readiness & Tenant Cost — genişletme | SLO, RPO/RTO, fair queue, cost estimate, quota, retry, replay, service health, tenant cost | SRC-115/158/288/289; failure injection, recovery | P0 |
| HCA-23 | Scientific Evidence & Research Integrity — zaten temel | Replication, negative results, evidence decay, uncertainty, reference baseline, contradictory evidence | SRC-89–92/274/280, GAP-012; bilimsel ve IP inceleme | P0 |
| HCA-24 | Analytics UX & Accessibility — genişletme | Dataset selector, actual/scenario badges, branch comparison, uncertainty bands, keyboard, pivot, annotations | SRC-163–186/203–242, CA; task success test | P1 |
| HCA-25 | Sector Pack Lifecycle — açıklaştırma | Domain model + mapping + metrics + test fixtures + permissions + templates + model applicability; version/deprecation | SRC-286/291, enterprise; 2 farklı sektör mini pilot | P0 |
| HCA-26 | Commercial Data Rights & License Registry — genişletme | Source use, retention, derivative rights, territory, redistribution, consent, expiry | SRC-103/133/139/276; kaynak iptali ve silme | P0 |
| HCA-27 | B2B Pipeline & Revenue Intelligence — sektörel aday | Quote→contract→invoice→cash, backlog, weighted pipeline (tahmin), win/loss, renewal | SRC-286/285; pipeline gelir sayılmaz, CRM yerine geçmez | P1 |
| HCA-28 | Knowledge & Incident Learning — genişletme | Data quality/operational anomaly→incident→root-cause hypothesis→remediation→verification; lessons linked | SRC-24/112/281/289; güvenli geri besleme | P1 |
| HCA-29 | Organization Strategy Map — araştırma | Stratejik hedef→operasyon driver→metric→owner→initiative→outcome, dependency | SRC-84/206/277/281; hedef gerçekleşmesi nedensel fayda değildir | P1 |
| HCA-30 | Privacy-Safe Benchmark & Peer Cohort — zaten GAP | Opt-in, comparable cohorts, methodology, small-cell suppression, data license | GAP-019, SRC-82/276; cross-tenant default deny | P2 |

## 3. Entegrasyonsuz simülasyon sözleşmesi (HCA-01–04)

### 3.1 Veri sınıfları

- **ACTUAL_SOURCE:** yetkili gerçek kaynak gözlemi; kaynağın söylediği değer, mutabakat durumu ayrıca tutulur.
- **ACTUAL_MANUAL:** onaylı manuel düzeltme/giriş; kaynak ve gerekçe zorunlu; actual'a kabul ayrı yetki ve mutabakat.
- **SCENARIO_INPUT:** Excel/CSV veya manuel varsayım, sadece seçilen çalışma/branch.
- **PLAN/TARGET:** bütçe, hedef, yönetim planı; gerçekleşen değil.
- **SYNTHETIC:** yapay/demo; hiçbir zaman gerçek finansal sonuçlara karışmaz.
- **MODEL_OUTPUT:** tahmin, nedensel tahmin veya simülasyon çıktısı; model, belirsizlik ve veri bağımlılığı korunur.

Dosya biçimi veri sınıfını belirlemez; aynı XLSX gerçek kayıt içerebilir veya sadece varsayım taşıyabilir. Dosya upload akışı: kullanım modu → şablon veya özel şema → dosya inceleme → alan mapping → profile/validation → örnek satır/hatayı göster → immutable dataset version → senaryo veya onaylı import. Google Sheets ve API aynı sözleşmeye bağlanabilir. İlk aşamada CSV/XLSX ve manuel girdiler yeterli; elektronik tablo formülleri/macroları çalıştırılmamalı, dış linkler fetch edilmemeli, formül hücreleri reddedilmeli veya açıkça işaretlenmiş cached values politikası uygulanmalı. CSV formula injection, dosya boyutu, zip bomb, zararlı ek, encoding, ayraç, tarih ve ondalık formatı denetlenir. Kişisel veri minimizasyonu; geçici dosya yaşam süresi ve erişim sınırı.

### 3.2 İndirilebilir şablon ve bağlama

Önerilen sheet/CSV seti: `README`, `entities`, `observations`, `costs`, `assumptions`, `constraints`, `targets`, `relationships` (ihtiyaç kadar). Her şablon schema version, veri tipi, required/optional, unique key, birim, currency, time semantics, source, data class, example, allowed range ve null policy içerir. Kullanıcı şablonu hazır dataset'e bağlanabilir, yeni kolon mapping'i oluşturabilir, gerekli veri yoksa hangi modelin çalışmayacağı açıklanır. Aynı şablon farklı şirketlerde yeni data binding ile yeniden kullanılabilir. Serbest SQL/Python yok.

Örnek veri (temsilî CSV, hazır uygulama formatı değildir):

```csv
entity_id,period,units,unit_price,unit_cost,other_cost,currency
product_a,2026-12,1000,500,220,40000,TRY
product_b,2026-12,800,350,160,25000,TRY
```

A için sabit hacim varsayımıyla baz katkı = 1000×(500−220)−40000 = 240000 TL. Fiyat %5 artar, hacim %8 düşer varsayımıyla 920×(525−220)−40000 = 240600 TL. 600 TL fark; diğer gider sabit kabul edilmiştir. Bu bir what-if, talep tahmini veya nedensel sonuç değildir. Kullanıcı vergi, iade, ödeme ücreti ve diğer masrafları eklemeden bu değeri net kâr olarak görmemelidir. Sıfır geçmişi olan girişim için manuel plan/senaryo hesabı mümkündür; bilimsel tahmin için yeterli gözlem ve model gerekir.

### 3.3 Senaryo çalışma biçimleri

| Mod | Veri ve model | Çıktı sınırı |
|---|---|---|
| Deterministik what-if | Kullanıcı varsayımı ve açık formül | Koşullu hesap; tahmin değil |
| Sensitivity / grid sweep | İzinli parametre aralığı | Duyarlılık, tornado, eşik/break-even |
| Monte Carlo | Gerekçeli dağılım ve bağımlılık | Dağılım, yüzdelik, risk; kalibrasyon şart |
| Forecast | Geçmiş zaman serisi ve model | Backtest, baseline, prediction interval |
| Causal counterfactual | Tanımlı müdahale, identification | Varsayıma bağlı nedensel tahmin |
| Discrete-event simulation | Süreç event log, kuyruk, kapasite | Bekleme, throughput, darboğaz; sektör P2 |
| System dynamics | Stock-flow, gecikme, feedback | Sistem davranışı; stabilite ve boundary testi |
| Agent-based modeling | Davranış kuralları ve kalibrasyon | Topluluk/ajan sonuçları; LLM sohbet ajanı değil |
| Optimization | Hedef, karar değişkenleri, kısıt | Feasible/Pareto veya infeasible; garanti yok |
| Reverse stress | Hedef risk eşiği ve kısıt | Eşiği aşan senaryolar; olasılık iddiası değil |

Her run: tenant, dataset versions/hash, template/version, scenario_id, parent/baseline, explicit overrides, time cut, model/version, units, seed/solver, permission scope, estimated/actual compute cost, output status, uncertainty, evidence refs. Snapshot saklama süresi ve silme politikası yeniden üretilebilirliğe sınır koyabilir. Branch'ler gerçek kayıtları değiştirmez. Scenario merge/rebase yalnızca değişiklik karşılaştırması ve insan onayıyla, gerçek kayda publish ayrı politika. Run status queued/running/succeeded/partial/failed/cancelled/invalidated; kısmi sonucu tam sonuç gibi sunma. Kaydedilen senaryodan screener/watchlist/alert/decision ancak yeniden yetkilendirme ve model uygunluğu ile.

## 4. Ekosistemin ortak çekirdeği ve geri besleme döngüleri

Universal core önerisi: 1) identity/governance, 2) source/data contract, 3) entity/semantic/time registry, 4) financial truth and reconciliation, 5) metric/indicator/matrix graph, 6) scientific models/solver, 7) scenario/plan, 8) decision/evidence, 9) analytics/workspace/output, 10) orchestration/observability. Bunlar mantıksal sorumluluklar, zorunlu mikroservis veya fiziksel DB listesi değil. Sektör paketleri aynı çekirdeğin sözleşmelerini genişletir.

| Döngü | Akış | Kontrol noktası |
|---|---|---|
| L-01 Data Truth | Ingest → profile → map → validate → reconcile → publish → correction/replay | Tek ekonomik olay, source precedence, actual vs scenario |
| L-02 Metric Integrity | Define → type/unit/grain → compute → compare → version → invalidate/recompute | Join fanout, denominator, historical truth |
| L-03 Scientific Learning | Hypothesis → data → model → backtest → review → release → drift → revalidate | İnsan onayı, no autonomous production update |
| L-04 Scenario | Baseline → branch → assumptions → eligibility → run → compare → save | Immutable actual, model uncertainty, quotas |
| L-05 Decision Value | Detect → investigate → simulate → approve → external execution → measure → review | Evidence and attribution/causality separation |
| L-06 External Impact | Acquire shared signal → verify → tenant exposure → propagate → alert → outcome | Source rights, uncertainty, overlap, stale expiry |
| L-07 Enterprise Process | Object/event → observed flow → bottleneck hypothesis → test → measure | Process mining observational, no autonomous machine control |
| L-08 Product Quality | Usage feedback → research → prioritize → change → validate → release/rollback | Consent, quality gate, complexity budget |
| L-09 Security & Privacy | Policy → enforce → audit → detect → respond → revoke/delete → verify | All derived outputs, cross-tenant deny |
| L-10 Compute Economics | Estimate → queue → run → meter → budget → optimize | No hidden accuracy reduction, tenant fairness |
| L-11 Extension Lifecycle | Domain need → pack → contract/test → approve → activate → monitor → retire | Common core unchanged where feasible |
| L-12 Organizational Learning | Evidence → shared discussion → dissent → decision → outcome → reusable knowledge | Scoped permissions, audit, private IP |

DAG içi döngüler varsayılan olarak reddedilir. Gerçek dünyadaki zamansal geri besleme (fiyat→talep→stok→fiyat) ayrı state transition, lag, stability ve solver koşullarıyla modellenebilir. Her edge `from/to`, ilişki türü (identity/aggregation/derived/observed/causal-hypothesis/validated-causal), scope, lag, validity, units, evidence, version ve uncertainty taşır. Etki zincirindeki ara sonuçlar toplanarak aynı ekonomik sonuç ikinci kez yazılmaz. Ortak nedenlerden gelen tahmin hataları bağımsız kabul edilmez.

## 5. Yeni sektörler ve matris adayları

| Aday | Ölçüm boyutları / örnek metrik | İlişkiler ve koşul |
|---|---|---|
| Enterprise Process | object/event/case/time; cycle time, waiting, rework | Cost, risk, capacity; event completeness, paralel olaylar |
| Asset & Reliability | machine/line/shift; MTBF, MTTR, downtime | Capacity, finance, quality; operating hours ve arıza tanımı |
| Capacity & Resource | resource/time/site; utilization, bottleneck | Demand, inventory, cost; kapasite artışı satış garantisi değil |
| Quality & Yield | batch/operation; FPY, scrap/rework | Cost, customer, process; rework double count önle |
| Procurement & Supplier | supplier/item/contract; PPV, lead time | Inventory, cash, risk; birim ve incoterm |
| Project & Contract | project/milestone/contract; margin, backlog | Finance, capacity, payment; revenue recognition |
| Energy & Material | facility/asset/time; energy per good unit | Cost, capacity, macro; meter coverage |
| Working Capital | entity/currency/date; AR/AP aging, CCC | Payment, inventory, finance; stock/flow semantiği |
| Plan & Variance | entity/period/version; plan-actual, driver bridge | Financial, target, scenario; version and scope |
| Scenario & Exposure | scenario/variable/edge; sensitivity, expected loss | Risk, forecast, decision; no duplicate actual |
| Decision Outcome | decision/cohort/period; expected vs realized | Experiment, finance; causal support separately |
| Data Quality & Evidence | dataset/field/metric/time; coverage, freshness | Eligibility, all matrices; governance matrix, not commercial measure |

Bu matrisler ayrı fiziksel tablolar/servisler olmak zorunda değil; mevcut matrise dimension/metric/extension olarak eklenmeleri ilk seçenek olmalıdır. HCM/çalışan verisinde ekip düzeyi kapasite tercih edilir; izinsiz bireysel gözetim veya hassas profilleme yapılmaz. Enerji/emisyon iddiaları uygun veri ve standart olmadan doğrulanmış uyum raporu sayılmaz.

## 6. Yeni resmî referanslar — bu turda erişilen kamuya açık kaynaklar

- Palantir [Pipeline Builder input datasets](https://www.palantir.com/docs/foundry/pipeline-builder/datasets-overview): CSV ve Excel dahil veri formatlarını işleme, dönüştürme ve birleştirme. [Ontology system](https://www.palantir.com/docs/foundry/architecture-center/ontology-system): veri, mantık, eylem ve güvenlik ilişkileri; senaryo çalıştırma ve gerçek operasyon yetkilerinin ayrıştırılması. HCA-01/02/17/20 için referans; AI chat özelliği kapsam dışı.
- Anaplan [Configure manual data imports](https://help.anaplan.com/configure-manual-data-imports-fc1f12be-bb34-47da-8ee2-74b2fa73899d): workflow task ile CSV/Excel aktarımı ve boyut eşleştirme. [Scenario Planning](https://community.anaplan.com/discussion/96302/scenario-planning-in-anaplan-part-i-the-power-of-what-if/p1): what-if alternatifleri ve plan varsayımları; topluluk yazısıdır, teknik bağımsız kanıt değildir. HCA-01/03/06.
- Celonis [What is Process Mining?](https://www.celonis.com/insights/topics/what-is-process-mining?blaid=1946288), [Process discovery](https://www.celonis.com/insights/topics/what-is-process-discovery): nesne ve olay ilişkilerine dayalı süreç keşfi ve uyum analizi; HCA-05. Bu ürünün özel algoritması veya tüm simülasyon yetenekleri doğrulanmadı.
- dbt [Unit testing](https://docs.getdbt.com/blog/announcing-unit-testing), [Model contracts](https://docs.getdbt.com/docs/mesh/govern/model-contracts?version=1.12), [Data tests](https://docs.getdbt.com/docs/build/data-tests): veri sözleşmesi, dönüşüm unit testleri ve veri doğrulama ayrımı; HCA-02/15/17. dbt mimari aday veya rakip olmak zorunda değil, mühendislik referansı.

Önceki 51 REF ve 22 GAP kaynakları korunur; Stackline, o9, Buynomics, Triple Whale, Polar, RootCause, Anaplan, Kinaxis, RELEX, NIQ, TradingView, Stripe gibi referanslar ilgili HCA ile ilişkilendirilir. Bu turda yeni kaynaklar sınırlı, tam bir 51 ürün yeniden araştırması yapılmadı. Tüm yeni kaynakların ticari lisansı, entegrasyon API kapsamı ve plan erişimi ayrıca doğrulanır.

## 7. Başlangıç ve kabul kapıları

1. Entegrasyonsuz: sentetik veya kullanıcı Excel/CSV datası → mapping → metrik → filtre/şablon → basit what-if → saved run → yetkili export. Gerçek kayıt yok ve bağımsız çalışma mümkün.
2. E-ticaret: tek satış/ödeme kaynağı → mutabakat → katkı payı → filtre → senaryo → actual/forecast ayrımı. Tekrar teslim duplicate oluşturmaz.
3. E-ticaret dışı: örnek MES/ERP veya CSV olayları → makine/iş emri/tesis → doğru unit/grain → kapasite maliyeti → senaryo. Ürün/sipariş varlığı ön koşul değil.
4. Hibrit: actual snapshot + scenario override; gerçek kayda yazılmaz; eski snapshot, yeni revision ve yeniden hesaplama doğru ayrılır.
5. Güvenlik: tenant A şablonundan tenant B verisi/model artifact çıkaramaz; permission revoke, export, cached output, alert, queued run yeniden kontrol edilir. Upload parser macro/harici link çalıştırmaz.
6. Matris: many-to-many join satışları çoğaltmaz; ratio rollup ve null/zero, farklı currency ve period; correlated uncertainty kaybolmaz; cycle ve invalid scope reddedilir.
7. Bilimsel: deterministik hesap doğru, tahmin naive baseline ile karşılaştırılır; as-of backtest, uncertainty, missing evidence ve infeasible/abstain. LLM kapalıyken finans ve deterministik simülasyon çalışır.
8. Enterprise: private connector iptal, data rights expiry, schema drift, quarantine/replay, restore test; holding scoped consolidation. Kimlik, veri ve IP güvenlik testleri ayrı.

Bunlar discovery acceptance adaylarıdır; gerçek pilot, veri hakları, hedef müşteri, SLO, maliyet, sayısal tolerans, model doğrulaması ve ADR henüz açık. MVP: ilk e-ticaret finansal doğruluk dilimi + küçük dosya tabanlı sektör bağımsız simülasyon PoC. Tüm HCA'lar geliştirme emri değildir. Aynı yeteneği birden fazla yerde tekrar tanımlama; gap kaydını ilgili mevcut REQ'ya bağla. Yeni yeteneği ürün sahibi onayından sonra karar ve atomik gereksinim kaydına geçir. Orijinal kaynaklar ve source manifest değişmez. Bu dosyayı INDEX'te araştırma girdisi olarak işaretle.

## Ek A — 293 numaralı kaynak bölümünün bölüm bazlı denetimi

Her satır ilgili kaynak başlığını ve o bölüm için somut genişletme/kanıt/kabul kontrolünü verir. Bu önerilerin tümü yeni özellik değildir; atomik gereksinim çalışmasında var olanlarla birleştirilir.

### 01-proje-vizyonu.md

| Kaynak | Başlık | Denetim / öneri |
|---|---|---|
| SRC-001 | Projenin temel amacı | E-ticaret ilk uzmanlık; entegrasyonsuz şirket ve sektör bağımsız onboarding keşif kapsamı (D-018). |
| SRC-002 | Satış kanalları ve entegrasyon altyapısı | Connector yetenek manifesti: kapsam, geçmiş erişimi, veri grain, maliyet ve iptal; özel veri giriş yolu. |
| SRC-003 | Merkezi veri modeli ve senkronizasyon | Kaynak otoritesi, olay revision, watermark ve şema versiyonu; çift kaynak çakışma kuyruğu. |
| SRC-004 | Merkezi ürün yönetimi ve ürün eşleştirme | SKU eşleşme kanıtı, merge/split geri alma, birim dönüşümü, paket BOM sürümü. |
| SRC-005 | Manuel işlem politikası | Excel/CSV senaryo alanı ile gerçek kayıt importunu ayır; şablon indirme, önizleme ve hata raporu. |
| SRC-006 | Merkezi maliyet ve gider yönetimi | Gider sürücüleri, sabit/değişken/karma, doğrudan/dolaylı, kapasiteye göre maliyet; dağıtılmamış bakiye. |
| SRC-007 | Zamansal veri yönetimi ve geçmiş hesaplamaların korunması | Kapanmış dönem, yeniden açma onayı, restatement ve as-of görünümü. |
| SRC-008 | Global vergi ve finansal hesaplama sistemi | Vergi dahil/hariç, geri kazanılabilir vergi, muafiyet ve vergi kuralı geçerlilik testi. |
| SRC-009 | Çoklu para birimi desteği | Kur türü, kaynak, tarih ve eksik kur; FX variance bridge, sabit kur karşılaştırması. |
| SRC-010 | Kârlılık hesaplama motoru | Sipariş/sözleşme/proje marjı; gider köprüsü, katkı payı aşamaları, eksik maliyet kapsamı. |
| SRC-011 | Ödeme sağlayıcısı ve finansal mutabakat entegrasyonları | Üçlü mutabakat satış-tahsilat-banka; unmatched bakiye ve reconciliation exception queue. |
| SRC-012 | Reklam ve pazarlama entegrasyonları | Kampanya taksonomisi, UTM değişim geçmişi, offline conversion ve exposure örtüşmesi; causal ayrı. |
| SRC-013 | İndirim, kupon ve kampanya analizleri | İndirim stacking önceliği, finansman sahibi, efektif indirim ve marj tabanı. |
| SRC-014 | İade, iptal ve ters yönlü finansal işlemler | İade nedeni, stok geri kazanımı, refund/return zaman ayrımı, iade karşılığı araştırması. |
| SRC-015 | Raporlama ve ticari zekâ sistemi | Rapor dağıtımı, rapor snapshot, fiscal calendar ve plan-gerçek karşılaştırma (GAP-010/016). |
| SRC-016 | Standart ve özgün metrik sistemi | Metrik sözleşmesi: grain, payda, unit, toplama, boş değer, sürüm, sahip; deprecation. |
| SRC-017 | Müşteri analizi ve segmentasyon | Cohort olgunluğu, edinim payback, B2B hesap hiyerarşisi; sansürlü LTV. |
| SRC-018 | Birlikte satın alma ve ürün ilişkilendirme analizleri | Sepet birlikteliği için support/confidence/lift ve substitution ayrımı; küçük örneklem uyarısı. |
| SRC-019 | Gelişmiş filtreleme ve özel rapor oluşturucu | D-017 şablonlar + veri kaynağı binding, senaryo parametreleri, cross-filter ve safe expressions. |
| SRC-020 | Merkezi dashboard ve çoklu satış kanalı yönetimi | Portföy/holding scope selector, ayrı karşılaştırma ve konsolidasyon; kaydedilen görünüm. |
| SRC-021 | Veri doğruluğu, kaynak güvenilirliği ve denetlenebilirlik | GAP-011/012/013: kanıt gezgini, veri kapsamı, kaynak toplamları, düzeltme talebi. |
| SRC-022 | Global ürün altyapısı ve yerelleştirme | Mali takvim, iş günü, birimler, yerel ondalık/CSV ve çift yönlü dil testi. |
| SRC-023 | Gelişmiş onboarding sistemi | Bağlantısız sandbox, örnek şablon, veri readiness testi; ilk değer anına kadar onboarding. |
| SRC-024 | Akıllı bildirimler, anomaliler ve karar destek sistemi | Olay ilişkilendirme, cooldown, alert dedup, mute ve karar etkisi takibi. |
| SRC-025 | Kullanıcı deneyimi ve tasarım sistemi | Klavye, yoğun veri, responsive, kullanıcı araştırması; erişilebilir grafik alternatifleri. |
| SRC-026 | Enterprise mimari ve mühendislik prensipleri | Ortak çekirdek ve domain pack sınırı; ADR, bağımlılık kuralları, benchmark kapısı. |
| SRC-027 | Güvenlik, gizlilik ve organizasyon yönetimi | Tenant/şirket/workspace ayrımı, misafir ve delegasyon süre sonu, negatif erişim testleri. |
| SRC-028 | Performans ve operasyonel sürdürülebilirlik | İş sınıfına göre SLO, kuyruk adaleti, büyük tenant yükü ve cache izolasyonu. |
| SRC-029 | MVP ve geliştirme stratejisi | İlk e-ticaret gerçek veri + bağlantısız kurumsal mini pilot; dar teslimat, geniş tasarım. |
| SRC-030 | Projenin kapsam sınırları ve nihai hedefi | ERP/CRM/MES/iPaaS yerine zekâ katmanı; read-only default, yazma ayrı karar. |

### 02-odeme-zekasi.md

| Kaynak | Başlık | Denetim / öneri |
|---|---|---|
| SRC-031 | Universal Payment Method Architecture | Instrument/channel/provider ayrımı; taksit, B2B vade, kısmi tahsilat yetenek tablosu. |
| SRC-032 | Payment Method, Provider & Transaction Separation | Authorization/capture/refund/dispute/settlement many-to-many; state transition testleri. |
| SRC-033 | Payment Cost & Transaction Economics | Efektif fee, rezerv, FX spread, eşik ve gecikme; tarife sürümü ve gerçek ücret farkı. |
| SRC-034 | Cash on Delivery Intelligence | COD teslimat başarısı, tekrar deneme, nakit transfer yaşı, iade kargo ve kayıp. |
| SRC-035 | Bank Transfer & Direct Payment Intelligence | Eksik/fazla havale, referans eşleme, kısmi ödemeler, bekleyen tutar aging. |
| SRC-036 | Payment Behavior Matrix | Available/selected/attempted/authorized/settled aşama denominatörleri; geçiş matrisi. |
| SRC-037 | Payment Intelligence & Behavioral Science Integration | Ödeme acısı gibi örtük yapılar için ölçüm geçerliliği; davranış proxy'si ayrı. |
| SRC-038 | Payment Conversion & Checkout Intelligence | Provider hata kodu normalizasyonu, retry ve fallback; checkout A/B guardrails. |
| SRC-039 | Payment & Macroeconomic Intelligence | Faiz/kur ile ödeme tercihleri, gecikme ve kohort kontrolü; nedensellik varsayma. |
| SRC-040 | Payment-Based Revenue, Expense & Profitability Filtering | Split payment gelir/gider allocation; sipariş toplamının çoğalmaması testi. |
| SRC-041 | Payment Settlement & Cash Flow Intelligence | Tahsilat vadeleri, rezerv açılışı, beklenen nakit, banka mutabakatı ve stres senaryosu. |
| SRC-042 | Payment Risk & Fraud Intelligence | Dispute aging, risk skoru kalibrasyonu, false positive; ödeme bloklama yetkisi yok. |
| SRC-043 | Proprietary Payment Indicators | Özgün ödeme indikatörlerinde baseline, validasyon, drift ve kullanım sınırı. |
| SRC-044 | Global Payment Localization & Provider Ecosystem | Ülke/para/kanal/provider destek matrisi ve veri lisansı; tarihsel değişim. |
| SRC-045 | Payment Optimization & Scientific Experimentation | Ödeme yönteminin marj/nakit/dönüşüm Pareto hedefleri; randomization ve erişim. |
| SRC-046 | Payment Security, Privacy & Isolation | PAN/CVV toplama yok; maskeli referans, secret rotation ve retention testi. |
| SRC-047 | Transaction-Level Completeness & Independent Discovery | Eksik işlem durumları için golden fixture: kısmi ödeme + iade + chargeback + settlement. |

### 03-sadakat-ve-abonelik.md

| Kaynak | Başlık | Denetim / öneri |
|---|---|---|
| SRC-048 | Universal Loyalty Program Architecture | Loyalty program ID, üyelik ve ödül defteri; müşteriye özgü çoklu program ilişkisi. |
| SRC-049 | Loyalty Program Lifecycle & Financial Modeling | Earn/redeem/expire/reverse durumları, point liability ve breakage ayrı varsayım. |
| SRC-050 | Reward Funding & Double-Counting Prevention | Ödül fonlayan taraf ve maliyet sahibi; kupon/ödül/hediye kartı double count testi. |
| SRC-051 | Gift Card, Store Credit & Stored Value Intelligence | Gift card yükleme/kullanım/geri ödeme ayrı; bakiye ve geçerlilik tarihi mutabakatı. |
| SRC-052 | Loyalty Intelligence Matrix | Üye/üye olmayan kohort seçim yanlılığı; program bazlı incremental margin. |
| SRC-053 | Loyalty Economics & Incremental Retention | Holdout, program maliyeti, artımlı tutma ve net katkı; gözlemsel farkı ayır. |
| SRC-054 | Universal Subscription & Recurring Commerce Architecture | Plan/seat/usage/contract, pause, trial ve fiyat sürümü; platform kendi billing ayrı. |
| SRC-055 | Subscription Lifecycle Intelligence | Upgrade/downgrade/reactivation/renewal ayrımı; involuntary churn ve dunning gözlemi. |
| SRC-056 | Subscription Financial Intelligence | MRR bridge, deferred revenue, usage true-up, tahsilat ve muhasebe dönemi ayrımı. |
| SRC-057 | Subscription Behavior Matrix | Abonelik cohort retention, survival, renewal risk; sağdan sansür ve plan göçü. |
| SRC-058 | Customer Lifecycle & Customer Equity Intelligence | LTV'nin gerçekleşen ve tahmini kısmı; CAC payback ve belirsizlik. |
| SRC-059 | Promotion, Incentive & Benefit Interaction Intelligence | Teşvik stacking, marj floor, kanal çatışması ve incremental effect. |
| SRC-060 | Referral, Affiliate & Partnership Economics | Affiliate attribution, payout, reversal, partner ID ve ortak kampanya dedup. |
| SRC-061 | Behavioral & Neuroscientific Incentive Modeling | Teşvik davranışı için ön kayıtlı hipotez, etik sınır; bireysel hassas çıkarım yok. |
| SRC-062 | Proprietary Loyalty & Subscription Indicators | Özgün indikatörlerde negatif kontrol, karşılaştırma ve model card. |
| SRC-063 | Unified Revenue, Expense & Incentive Filtering | Gelir/gider/ödül/abonelik filtrelerinde ortak grain ve hak kontrolü. |
| SRC-064 | Adaptive Loyalty & Subscription Intelligence | Program olmayan tenant'a metrik gösterme; uygunluk gerekçesi ve soğuk başlangıç. |
| SRC-065 | Loyalty & Subscription Provider Ecosystem | Provider feature manifest, veri kapsamı ve token iptali. |
| SRC-066 | Commercial Incentive Security & Financial Governance | Sadakat suistimali, onay ayrımı, mali kayıt lineage ve redemption gizliliği. |
| SRC-067 | Comprehensive Commerce Lifecycle Discovery | Uçtan uca fixture: trial, kupon, sadakat, hediye kartı, iade, abonelik iptali. |

### 04-uluslararasi-ticaret.md

| Kaynak | Başlık | Denetim / öneri |
|---|---|---|
| SRC-068 | Global ticari organizasyon ve çok boyutlu işletme yönetimi | Tenant ile tüzel kişi ayrımı; effective-dated ownership, segment ve organizasyon ilişkisi. |
| SRC-069 | Global Market Management — Uluslararası pazar yönetimi | Market tanımı ile satış ülkesini ayır; hedef pazar erişimi ve pazar verisi coverage. |
| SRC-070 | Coğrafi boyutların birbirinden ayrılması | Ship-to, bill-to, kullanıcı konumu, vergi yeri ve işletme ülkesi ayrı. |
| SRC-071 | Global marka performansı ve ülkeler arası karşılaştırma | Sabit kur, ürün karması, karşılaştırılabilir dönem ve yerel fiyat endeksi. |
| SRC-072 | Global ürün ve pazar etkileşim matrisi | Pazar transfer etkisi, çapraz ülke cannibalization; overlap kontrolü. |
| SRC-073 | Global ürün kimliği ve ülkeye özgü ürün yönetimi | GTIN/yerel SKU ve varyant eşleşmesi; paket birimi ve geçerlilik. |
| SRC-074 | Sınır ötesi ticaret ve uluslararası maliyet yönetimi | Landed cost allocation, incoterm, navlun, gümrük ve eksik maliyet göstergesi. |
| SRC-075 | Global finansal konsolidasyon | Intercompany eliminasyon, konsolidasyon kapsamı, azınlık payı/kur politikası keşfi. |
| SRC-076 | Global reklam, attribution ve bölgesel pazarlama zekâsı | Cross-border campaign overlap, geo holdout, local attribution coverage. |
| SRC-077 | Global pazar zekâsı ve ülkeye özgü dış etkenler | Pazar sinyali tazelik, hukuki kaynak hakları, ülke bazlı exposure. |
| SRC-078 | Pazarlar arası bilgi transferi ve ticari öğrenme | Transfer learning domain shift, kültürel fark, local validation; cross-tenant izni. |
| SRC-079 | Yeni pazarlara giriş ve uluslararası büyüme zekâsı | Pazar girişinde sıfır geçmiş veri, TAM/SAM varsayımı, yatırım ve exit senaryosu. |
| SRC-080 | Global fiyatlandırma ve ürün portföyü optimizasyonu | Fiyat/portföy çok hedefli optimizasyon; kur, stok, rekabet, fiyat kısıtları. |
| SRC-081 | Global stok, lojistik ve fulfillment zekâsı | GAP-002 stok sermayesi; replenishment, stockout, lead time ve maliyet etkisi. |
| SRC-082 | Global benchmark ve performans karşılaştırma sistemi | Benchmark cohort uyumu, küçük hücre baskılama ve consent; raw paylaşım yok. |
| SRC-083 | Global kontrol paneli ve çalışma alanları | Holding görünümü ve yetkili drill-down; scope ve kur etiketi. |
| SRC-084 | Global hedef, bütçe ve kaynak dağıtımı yönetimi | GAP-004 plan-gerçek, rolling forecast, pacing ve bütçe senaryosu. |
| SRC-085 | Global Risk Intelligence | Ülke/tedarik/kur exposure, risk concentration ve senaryo kısıtları. |
| SRC-086 | Uluslararası veri, performans ve mimari gereksinimler | Residency, bölgeye göre kaynak gecikmesi, tenancy placement ve maliyet testi. |
| SRC-087 | Agent için uluslararası ticaret araştırma talimatları | Pazar bazlı API, vergi, veri lisansı ve bilimsel yöntem keşif kanıt tablosu. |

### 05-bilimsel-ticari-zeka.md

| Kaynak | Başlık | Denetim / öneri |
|---|---|---|
| SRC-088 | Bilimsel ticari zekâ vizyonu | Sektör bağımsız problem sınıfları; bilimsel iddiaları ürün tanıtımından ayır. |
| SRC-089 | Scientific Research & Development Framework | Hipotez kaydı, araştırma ön kaydı, negatif sonuç ve tekrarlama politikası. |
| SRC-090 | Scientific Knowledge Base | Kanıt nesnesi, DOI/lisans, kaynak sürümü, çelişkili bulguların korunması. |
| SRC-091 | Akademik seviyede araştırma süreci | Araştırma seçme/dışlama kriterleri, bias ve bağımsız replikasyon. |
| SRC-092 | Mathematical Knowledge Registry | Formül I/O sözleşmesi, domain, birim, numerik tolerans ve örnek test vektörleri. |
| SRC-093 | Scientific Computational Core | Hassas decimal ve yaklaşık float işleri ayrılır; solver hata/feasibility statüsü. |
| SRC-094 | Interconnected Multi-Matrix Intelligence Ecosystem | Matris katalog sözleşmesi, sector mapping ve tekrar eden kavram dedup (Ek B). |
| SRC-095 | Cross-Matrix Interaction Engine | Typed edge, lag, evidence ve overlap; DAG döngüsü ile zamansal feedback ayrımı. |
| SRC-096 | Unified Commercial State Model | Actual/plan/scenario/forecast world ayrımı; durum snapshot ve branch. |
| SRC-097 | Quantitative Commerce Indicators | İndikatör baseline, kalibrasyon, ölçüm sınırı ve erken uyarı false positive. |
| SRC-098 | Composite Intelligence & Index Construction | Composite skor normalizasyonu, ağırlık duyarlılığı, eksik bileşen ve double count. |
| SRC-099 | Mikro ve makro seviyede kârlılık optimizasyonu | Marj yanında nakit, kapasite ve stok; yerel optimum ile global fark. |
| SRC-100 | Multi-Objective Commercial Optimization | Pareto frontier, kısıt çakışması, infeasible sonucu; karar sahibinin tercihleri. |
| SRC-101 | Advanced Marketing & Advertising Science | MMM/MTA/geo experiment üçgenleme; kanal saturation, adstock ve holdout. |
| SRC-102 | Causal Intelligence & Counterfactual Modeling | Identifiability, DAG varsayımı, positivity, confounder ve placebo/sensitivity. |
| SRC-103 | External Intelligence & Scientific Data Acquisition | External data license, digital shelf ve coverage; tazelik, kaynağa göre belirsizlik. |
| SRC-104 | Crawling, Scraping & Document Intelligence | İzinli acquisition, robots/şartlar, SSRF/zararlı içerik, provenance karantinası. |
| SRC-105 | Research-to-Production Pipeline | Research→review→shadow→release→rollback; bağımsız onay ve reproducibility. |
| SRC-106 | Model Registry & Model Governance | Model card, training snapshot, lineage, drift, challenger ve kullanım kapsamı. |
| SRC-107 | Backtesting & Scientific Validation | Rolling origin, as-of data, leakage kontrolü ve naive baseline. |
| SRC-108 | Probabilistic Intelligence & Uncertainty Engineering | Ortak rastgele değişkenler/korelasyon, senaryo aralığı, tail risk; dağılım gerekçesi. |
| SRC-109 | Commercial Digital Twin | Branchable digital twin, partial twin, süreç/topoloji ve actual ayrımı. |
| SRC-110 | Value of Information & Computational Economics | VOI ile veri edinme/compute maliyeti; araştırmanın durma kriteri. |
| SRC-111 | Quantitative Decision Engine | Karar alternatifleri, opportunity cost, hard constraints ve insan onayı. |
| SRC-112 | Kendi kendini geliştiren bilimsel geri besleme sistemi | Outcome feedback, champion/challenger; otomatik production model değişikliği yok. |
| SRC-113 | Commercial Intelligence Signal System | Signal expiry, evidence strength, duplicate incident gruplama ve feedback. |
| SRC-114 | Scientific Visualization & Advanced Analytics Workspace | Uncertainty bands, distribution, sensitivity tornado ve Pareto görünümü. |
| SRC-115 | Scientific Computing Architecture & Workload Management | Job priority, tenant fair scheduling, iptal/checkpoint ve compute tahmini. |
| SRC-116 | Scientific Engineering Knowledge Base | Registry lineage, owner, ADR, evidence link ve eski sürüm erişimi. |
| SRC-117 | Independent Scientific Discovery & Open-Ended Research | Sınırlandırılmış discovery backlog; hipotezden karar/teste traceability. |
| SRC-118 | Nihai bilimsel ekosistem hedefi | Değer kriteri: güvenilir karar ve gerçekleşen ekonomik etki; model sayısı değil. |

### 06-global-olay-zekasi.md

| Kaynak | Başlık | Denetim / öneri |
|---|---|---|
| SRC-119 | Global ve bölgesel olay zekâsı | Event entity, source cluster, event lifecycle, relevance ve correction. |
| SRC-120 | Consumer Spending Redistribution Intelligence | Bütçe kategorileri arası substitution; bütçe toplamı ve davranış varsayımları. |
| SRC-121 | Attention, Hype & Trend Intelligence | Attention→demand gecikmesi ve bot/medya bias; niyet/satın alma ayrımı. |
| SRC-122 | Event Anticipation & Future Event Intelligence | Planlı/olasılıklı olay, tarih revision ve gerçekleşti/iptal statüsü. |
| SRC-123 | Commercial Ripple Effect & Impact Propagation | Exposure path, gecikme, ortak neden ve residual; etkileri otomatik toplama yok. |
| SRC-124 | Complex Systems & Emergent Commercial Behavior | Sistem dinamiği, feedback, nonlinearity; model stabilite ve sınır testi. |
| SRC-125 | Counterfactual Worlds & Parallel Scenario Intelligence | Scenario branch, baseline immutable, müdahale değişkenleri ve karşılaştırma. |
| SRC-126 | Commercial Paradox & Contradiction Intelligence | Çelişki tespiti, Simpson paradoksu, farklı grain ve veri kapsamı açıklaması. |
| SRC-127 | Global Event Ontology & Event Intelligence Matrix | Event taxonomy, actor/location/time, source ve semantic relation revision. |
| SRC-128 | Business-Specific Relevance & Exposure Modeling | Tenant exposure mapping: tedarik, maliyet, pazar, gelir ve firma özel faktör. |
| SRC-129 | Cross-Matrix Event Integration | Event→Matrix ilişki kayıtları; aynı olay için etki dedup ve uncertainty transfer. |
| SRC-130 | Scientific Event Impact Measurement | Event study, kontrol grup, pretrend ve alternatif açıklamalar. |
| SRC-131 | Signal-to-Noise Intelligence | Noise/novelty, duplicate haber, source bias ve precision/recall. |
| SRC-132 | Intelligent Information Filtering & Insight Suppression | Suppression nedeni, mute, expiry ve kullanıcıya inceleme imkanı. |
| SRC-133 | External Data Federation & Acquisition Architecture | Federated ingestion hakları, provenance, source contract ve rate limit. |
| SRC-134 | External-to-Internal Knowledge Transformation | Dış olaydan iç etkilenme adayına dönüşüm; gözlem ve hipotez ayrımı. |
| SRC-135 | Global Knowledge, Local Intelligence | Ortak dış veri bir kez, lisans scope ayrı; özel tenant sonuçları paylaşılmaz. |
| SRC-136 | Commercial Knowledge Graph & Dynamic Relationship Intelligence | Ontology relation version, graph traversal yetkisi, path provenance. |
| SRC-137 | Adaptive Business Intelligence Models | Domain adaptation ve out-of-distribution abstention; model fallback. |
| SRC-138 | Shared Intelligence Infrastructure & Isolated Execution | Cache/queue/feature/model isolation, compute sharing ve tenant key kapsamı. |
| SRC-139 | External Dependency Resilience & Data Sovereignty | Source outage, stale signal expiry, revocation ve data sovereignty testi. |
| SRC-140 | Scientific Commercial Intelligence Research Expansion | Dış faktör keşif backlog, yöntem ve lisans araştırması. |
| SRC-141 | Nihai global bilimsel ticari zekâ hedefi | Event-to-decision loop; gözlenen etki ile tahmini etkileri ayır. |

### 07-makroekonomik-zeka.md

| Kaynak | Başlık | Denetim / öneri |
|---|---|---|
| SRC-142 | Makroekonomik ve politik ekonomi zekâsı | Makro seri vintage, frekans, unit, release calendar ve revizyon. |
| SRC-143 | Political & Geopolitical Intelligence | Politik olayları ekonomik exposure ile sınırla; kişisel siyasi profilleme yok. |
| SRC-144 | Capital Flow & Consumer Financial Allocation Intelligence | Hane bütçesi ve sermaye akışı: toplulaştırılmış kaynak, stok/akım farkı. |
| SRC-145 | Monetary Transmission & Economic Impact Propagation | Faiz/kur transmission lag, heterojen etki ve model belirsizliği. |
| SRC-146 | Nominal, Real & Purchasing Power Intelligence | Nominal/real, deflator seçimi, PPP vs transaction FX ve base period. |
| SRC-147 | Macroeconomic & Capital Flow Matrices | Makro matrislerinin exposure ve vintage sözleşmesi (Ek B). |
| SRC-148 | Economic Regime Detection | Regime switching, geçiş olasılığı, drift ve yanlış rejim maliyeti. |
| SRC-149 | Adaptive Intelligence Orchestration | Capability activation rules, explainability, policy snapshot ve fallback. |
| SRC-150 | Dinamik işletme olgunluğu ve kapasite profili | Olgunluk profilinde veri/kabiliyet/iş hedefi; ciroya indirgeme yok. |
| SRC-151 | Dynamic Metric Eligibility Engine | Eligibility reason codes, missing prerequisites ve remediation path. |
| SRC-152 | Intelligence Maturity Levels | Maturity seviyesi geçişinde ölçülebilir kriter; downgrade ve kullanıcı açıklaması. |
| SRC-153 | Dynamic Intelligence Activation & Deactivation | Activation/deactivation etkisi; kaydedilmiş şablon ve görevlerin safe pause. |
| SRC-154 | Adaptive Mathematical Depth | Hesaplama derinliği ve doğruluk sınıfı; düşük paket için yanlış sonuç yok. |
| SRC-155 | Economic Materiality & Micro-Profit Intelligence | Materiality threshold ve aggregation; mikro kayıp birikimini değerlendirme. |
| SRC-156 | Adaptive External Data Acquisition | Dış veri edinim bütçesi, hak, relevance ve source coverage. |
| SRC-157 | Event-Triggered & Value-Driven Computation | Event-triggered invalidation; debounce, replay ve ekonomik öncelik. |
| SRC-158 | Intelligence Budget & Computational Governance | Compute tahmini, hard quota, fair scheduling ve maliyet/sonuç denetimi. |
| SRC-159 | Intelligence Capability Registry | Capability registry: domain, I/O, ön koşul, model ve izin; deprecation. |
| SRC-160 | Progressive Intelligence & Self-Evolving Business Models | Yeni veri ile kontrollü model yeniden değerlendirmesi; onaysız öğrenme yok. |
| SRC-161 | Bilimsel uygunluk, ticari değer ve abonelik ayrımı | Science/legal/data/authorization/entitlement/compute ayrı gate ve neden. |
| SRC-162 | Open-Ended Adaptive Scientific Research | Adaptive research hipotezleri için pilot, stop rule ve kayıt. |

### 08-kullanici-deneyimi.md

| Kaynak | Başlık | Denetim / öneri |
|---|---|---|
| SRC-163 | Enterprise kullanıcı deneyimi vizyonu | Role/domain görev haritaları ve test; finansal ve bilimsel terminoloji tutarlılığı. |
| SRC-164 | Progressive Disclosure Architecture | Progressive disclosure kullanıcı kontrolü; default ile detay arasında context koru. |
| SRC-165 | Contextual Information System | Bağlama göre yardım, kaynak, kapsam ve ilgili sürüm; gizli IP ayır. |
| SRC-166 | Tooltip Design System | Tooltip erişilebilirliği, klavye, focus ve kısa tanım; hassas veri yok. |
| SRC-167 | Contextual Knowledge Drawer | Knowledge drawer, lineage ve issue/decision bağlantısı; izinli görünüm. |
| SRC-168 | Explainable Metrics & Explainable Intelligence | Metric definition + source quality + why unavailable; proprietary math sınırı. |
| SRC-169 | Interactive Formula & Calculation Explorer | Açık metriklerde hesaplama explorer; özel motor için yalnızca izinli sonuç/evidence. |
| SRC-170 | Scientific Model Explainability | Model card açıklaması, varsayım ve belirsizlik; post-hoc açıklamayı nedensel sayma. |
| SRC-171 | Adaptive Help & Knowledge Experience | Rol ve görev bazlı yardım; kullanıcı tercihi ve erişim sınırları. |
| SRC-172 | Explainable Intelligence Activation | Eligibility gate nedeni ve çözüm adımı; ücretli paket ile bilimsel uygunluk ayrımı. |
| SRC-173 | Context-Aware Insight Presentation | Insight evidence, uncertainty, entity scope ve actionable next step. |
| SRC-174 | Universal Knowledge & Help Infrastructure | Knowledge taxonomy, sürüm, owner ve stale help işareti. |
| SRC-175 | In-Product Knowledge Search | İzin filtreli arama, sözlük alias ve dil; chatbot yok. |
| SRC-176 | Interactive Onboarding & Guided Learning | Sandbox örnek dosya ve bağlantısız simülasyon; demo/actual separation. |
| SRC-177 | Advanced Data Visualization Design System | Data-viz semantics, uncertainty ve alternatif erişilebilir tablo. |
| SRC-178 | Context-Preserving Analytical Navigation | URL/saved view scope, back navigation ve filtre kaybı testleri. |
| SRC-179 | Component Semantics & Visual Language | Anlam taşıyan renk + şekil/etiket; tahmin ve gerçek ayrı. |
| SRC-180 | Data Confidence & Status Design | Freshness, source coverage, confidence ayrı statüler; açıklamasız birleşik skor yok. |
| SRC-181 | Contextual Error & Empty State Intelligence | Empty vs zero vs not eligible vs failed; recovery CTA ve veri eksikliği. |
| SRC-182 | Contextual Help Performance | Help fetch cache, tenant isolation, p95 ve offline fallback. |
| SRC-183 | Accessibility & Inclusive Interaction | WCAG hedefi, klavye/focus, ekran okuyucu, reduced motion ve tablo. |
| SRC-184 | Globalized Knowledge & UX Localization | Dil/birim/kur/takvim formatı; bilimsel terim çeviri sözlüğü. |
| SRC-185 | UX Research, Design Validation & Continuous Improvement | Task success, time to insight, error rate; kullanıcı araştırması ve test. |
| SRC-186 | Open-Ended Design & Interaction Discovery | UX adaylarının erişilebilirlik ve kullanım değeriyle sıralanması. |

### 09-fikri-mulkiyet-korumasi.md

| Kaynak | Başlık | Denetim / öneri |
|---|---|---|
| SRC-187 | Fikrî mülkiyet ve ticari sırların korunması | IP önceliği ve veri sahibinin denetim hakkı dengesi; threat model. |
| SRC-188 | Proprietary Scientific & Mathematical Core | Özel motor artifact, formül ve registry erişim sınıfı; ayrı release. |
| SRC-189 | Server-Only Intelligence Architecture | Server-only compute, client source map ve error payload testi. |
| SRC-190 | Public Presentation & Private Computation Separation | Public projection allowlist; private calculation result sınırı. |
| SRC-191 | Secure Intelligence Output Contracts | Output schema ve derived leakage/inference budget; export aynı politika. |
| SRC-192 | Proprietary Intelligence & Explainability Boundaries | Bilimsel açıklanabilirlik ile özel formül ayrımı; gerekçe ve doğrulama çıktısı. |
| SRC-193 | Public Metrics vs. Proprietary Metrics | Public/proprietary/user-authored namespace, lisans ve sahiplik. |
| SRC-194 | Protected Scientific Knowledge Base | Research KB erişim, citation ve dataset license; dışa aktarma denetimi. |
| SRC-195 | Intellectual Property & Reverse Engineering Protection | Query differencing/rate ve küçük hücreler; patent/marka ayrı hukuki inceleme. |
| SRC-196 | Secure Internal Research & Administration | Research/admin ayrı görev, break-glass süreli ve audit; prod müşteri verisi default yok. |
| SRC-197 | Private Computational Infrastructure & Isolation | Worker secret/model erişimi minimum; isolated sandbox ve egress control. |
| SRC-198 | Secure AI & Agent Context Architecture | D-013 üstün: kullanıcı AI sohbeti yok; iç AI görevleri veri/IP filtreli, injection dayanımı. |
| SRC-199 | Secure UI/UX Knowledge Experience | Contextual help/tooltip IP allowlist; hata mesajı ve search projection. |
| SRC-200 | Build, Deployment & Supply Chain Protection | SBOM, imzalı artifact, provenance, secret scanning ve bağımlılık lisansı. |
| SRC-201 | Security Verification & Intellectual Property Leakage Testing | Negatif API/export/cache/log/LLM leakage testleri ve red team kapsamı. |
| SRC-202 | Open-Ended Proprietary Architecture Research | IP koruma yöntemleri PoC; sıfır tersine mühendislik garantisi yok. |

### 10-analitik-deneyim.md

| Kaynak | Başlık | Denetim / öneri |
|---|---|---|
| SRC-203 | Analitik kullanıcı deneyimi vizyonu | Karar odaklı analitik bilgi mimarisi; sektör bazlı görevler. |
| SRC-204 | Intelligent Metric Selection & Prioritization | Önerilen metrik seçimi eligibility ve materiality; manuel pin/hide. |
| SRC-205 | Metric Hierarchy & Analytical Semantics | Metrik hierarchy ve grain, shared dimensions, metric aliases. |
| SRC-206 | Decision-Centric Analytics | Analizden simülasyon, karar ve outcome'a bağlantı; context kaybı yok. |
| SRC-207 | Adaptive Dashboard Architecture | Dashboard version, widget config ve stable user overrides; template binding. |
| SRC-208 | Role-Based Analytical Workspaces | Rol/workspace, kişisel-ekip paylaşımları ve veri erişim kontrolü. |
| SRC-209 | Information Density & Cognitive Load Management | Density ayarı, progressive reveal, büyük tablo erişilebilirlik testi. |
| SRC-210 | Intelligent Visualization Selection | Chart choice unit/aggregation/grain; yanıltıcı dual axes önleme. |
| SRC-211 | Scientific Visualization Integrity | Belirsizlik ve eksik dönem, scale, sampling ve karşılaştırma etiketleri. |
| SRC-212 | Multi-Matrix Analytical Experience | Cross-matrix join cardinality ve common cohort; belirsizlik provenance. |
| SRC-213 | Intelligent Analytical Drill-Down | Drilldown permissions ve numerator/denominator lineage; aggregation leak. |
| SRC-214 | Unified Analytical Interaction System | Global/local filters, linked brushing ve cross-filter provenance. |
| SRC-215 | Intelligent Time & Comparison Architecture | Fiscal calendars, timezones, as-of, like-for-like ve period alignment. |
| SRC-216 | Insight Prioritization & Actionability | Insight materiality, confidence, urgency ayrı; alert fatigue feedback. |
| SRC-217 | Data Table & Analytical Grid Architecture | Virtual grid, pivot totals, export consistency ve safe column-level auth. |
| SRC-218 | Custom Analytics Governance & Safe Calculations | D-017 expression DSL + unit checks; template dependency migration ve safe eval. |
| SRC-219 | Semantic Design System & Component Governance | Component contract, theme, chart token semantics ve version migration. |
| SRC-220 | Frontend & Analytics Performance Architecture | p95 query/render, virtualize, cancel stale query ve cache scoped. |
| SRC-221 | Analytical UX Quality Gates | UX acceptance: task success, accessibility, numerical consistency ve scale. |
| SRC-222 | Continuous Analytics & UX Discovery | User research backlog, telemetry consent ve change impact validation. |

### 11-ticari-analiz-terminali.md

| Kaynak | Başlık | Denetim / öneri |
|---|---|---|
| SRC-223 | Profesyonel ticari analiz terminali | Terminal shell: multi-domain entity selectors, quick command ve saved workspace. |
| SRC-224 | Universal Commercial Entity Analysis | Özel enterprise entity support; yetkili type/metric discovery. |
| SRC-225 | Advanced Charting & Visualization Engine | Grafik layout, synchronized axes, annotations, export ve chart template version. |
| SRC-226 | Commercial Time Series Architecture | Sampling, gaps, resampling, corporate events ve as-of timeline. |
| SRC-227 | Proprietary Commercial Indicator Ecosystem | İndikatör aileleri için baseline ve validation; görünür false confidence yok. |
| SRC-228 | Indicator Composition & Cross-Indicator Intelligence | Indicator composition unit/overlap, dependency cycle ve provenance kontrolü. |
| SRC-229 | Multi-Matrix Analytical Integration | Cross-matrix exploration, join contracts ve exposure map. |
| SRC-230 | Advanced Commercial Screener | Saved screener, dynamic watchlist, snapshot result ve permission recheck. |
| SRC-231 | Commercial Strategy Lab | Excel/CSV/manual/hibrit scenario data, branch/merge, sweep, constraints, outcome. |
| SRC-232 | Historical Event Overlay & Commercial Timeline | Event revisions, user annotations, event time/knowledge time ayrımı. |
| SRC-233 | Commercial Alert & Signal Intelligence | Alert state machine, snooze/dedup/escalation ve feedback. |
| SRC-234 | Multi-Perspective Intelligence | Farklı rol/model bakışları, çelişki ve kapsam gösterimi; tek skor zorlaması yok. |
| SRC-235 | Philosophy of Science & Epistemic Intelligence | Epistemic class ve confidence evidence; abstention ve yanlışlanabilirlik. |
| SRC-236 | First-Principles Commercial Modeling | Unit economics, conservation constraints, first-principles baseline. |
| SRC-237 | Original Scientific Research & Theory Development | Özgün yöntem için prior art, hipotez, test ve release gate. |
| SRC-238 | Protected Indicator & Formula Execution | Server-only indicator execution; output and query leakage kontrolleri. |
| SRC-239 | Adaptive Indicator Availability | Model availability reason, stale fallback ve template invalidation. |
| SRC-240 | Professional Analytical Workspace & UX | Saved workspaces, keyboard, watchlists ve shareable authorized links. |
| SRC-241 | High-Performance Analytical Execution | Big time-series rendering, downsample fidelity, asynchronous jobs ve quota. |
| SRC-242 | Continuous Multidisciplinary Discovery | Terminal araştırma adayları ölçülebilir görev ve maliyetle elenir. |

### 12-enterprise-guvenlik-ve-davranis.md

| Kaynak | Başlık | Denetim / öneri |
|---|---|---|
| SRC-243 | Holistic Enterprise Architecture | Cross-sector core/extension context map, threat model ve ownership. |
| SRC-244 | Security Zones & Trust Boundaries | Trust boundary/data-flow diagram; sandbox ve private connector zone. |
| SRC-245 | Multi-Tenant Isolation & Data Sovereignty | Tenant/legal entity/group distinctions, region placement ve negative tests. |
| SRC-246 | Shared vs. Isolated Resources | Shared public data vs private inputs/outputs/models, resource policy matrix. |
| SRC-247 | Identity, Authentication & Authorization | SSO/MFA/passkeys, lifecycle SCIM adayı; session revocation ve service identities. |
| SRC-248 | Enterprise Role & Permission Architecture | RBAC/ABAC/ReBAC ihtiyacı, field/derived auth, separation of duties. |
| SRC-249 | Service Communication & Connection Governance | Communication contracts, replay, idempotency, egress allowlist, timeout. |
| SRC-250 | Control Plane, Data Plane & Management Plane | Control/data/management plane, tenant context propagation ve failure boundary. |
| SRC-251 | Server, Infrastructure & Deployment Architecture | Deployment candidate, private link/relay, restore drill ve capacity benchmark. |
| SRC-252 | Security Governance & Verification | Threat model, secure SDLC, audit evidence, vulnerability SLA ve incident exercise. |
| SRC-253 | Collaboration & Shared Workspaces | Shared templates, annotation, revision conflicts ve permission lifecycle. |
| SRC-254 | Collaborative Decision Intelligence | Decision owner, review, outcome and dissent; actual action external default. |
| SRC-255 | Interaction Design Research | Slack/Linear/TradingView referansı; workflow görev testi, genel chat değil. |
| SRC-256 | Consumer Neuroscience & Neuromarketing | Nöro ölçümlerine explicit consent, research governance; pazarlama vaatleri sınırlı. |
| SRC-257 | Cognitive & Behavioral Commercial Modeling | Construct validity, confounder, latent variable ve cross-cultural validation. |
| SRC-258 | Neuroscientific Research & Measurement Infrastructure | Protocol, instrument calibration, sample and consent; raw biological data minimum. |
| SRC-259 | Behavioral Signals vs. Actual Neural Measurements | Behavior/neural measurement taxonomy, proxy uyarısı ve display labels. |
| SRC-260 | Creative & Brand Intelligence | GAP-005 creative taxonomy, version/fatigue, landing-page match ve incremental margin. |
| SRC-261 | Neuro-Informed Conversion Intelligence | GAP-008 friction-to-revenue hipotezi; masking ve experiment validation. |
| SRC-262 | Consumer Neuroscience Matrix Ecosystem | Neuro matrix listesi için measurement contract ve eligibility (Ek B). |
| SRC-263 | Neuroeconomics & Consumer Decision Science | Choice model, willingness-to-pay uncertainty, constraints ve holdout. |
| SRC-264 | Ethical Behavioral Intelligence | Manipülasyon, hassas bireysel inference ve dark pattern önleme testleri. |
| SRC-265 | Adaptive Neuroscientific Model Activation | Data consent, validity, applicability ve ROI gate; default inactive. |
| SRC-266 | Protected Behavioral & Scientific Intellectual Property | Özel behavioral method IP, provider license ve minimum output. |
| SRC-267 | Enterprise Architecture & Scientific Documentation Deliverables | Deliverable index, owner, status, evidence ve acceptance links; API/sandbox sözleşmesi. |
| SRC-268 | Open-Ended Enterprise & Scientific Discovery | Enterprise science/UX discovery backlog ve bağımsız test kapısı. |

### 13-ekosistem-yonetisimi.md

| Kaynak | Başlık | Denetim / öneri |
|---|---|---|
| SRC-269 | Holistic Ecosystem Integration | Capability graph: input/output/dependencies/roles/risks/decisions; audit her feature. |
| SRC-270 | Measurement Science & Commercial Metrology | Measurement uncertainty, calibration, reference standard ve construct test. |
| SRC-271 | Mathematical & Semantic Metric Integrity | Join grain, allocation, ratio rollup, null/zero, unit and currency invariants. |
| SRC-272 | Temporal Intelligence & Historical Truth | Bitemporal vintage, close/restate, snapshot ve deletion compatible reproducibility. |
| SRC-273 | Cross-Matrix Uncertainty Propagation | Shared covariance, correlated errors, tail propagation; uncertainty kaybolmaz. |
| SRC-274 | Scientific Evidence & Epistemic Governance | Evidence grade, contrary evidence, expiry, abstention ve audit history. |
| SRC-275 | Enterprise Security & Intelligence Access Governance | Derived output authorization, cross-query inference ve export/alert recheck. |
| SRC-276 | Privacy-Preserving Scientific Intelligence | Privacy budget ihtiyacı, consent scope, minimization ve delete propagation. |
| SRC-277 | Collective & Organizational Intelligence | Ekip bilgisi, dissent, owner ve decision knowledge; erişim ve retention. |
| SRC-278 | Consumer Neuroscience & Behavioral Metric Governance | Measurement/proxy categories, model applicability ve no individual scoring. |
| SRC-279 | Cross-Disciplinary Matrix Fusion | Fusion edge semantics, scale normalization, shared evidence dedup ve validity. |
| SRC-280 | Scientific Integrity & Reproducibility | Reproducibility manifest, seed/solver version, frozen input; retention exceptions. |
| SRC-281 | Decision Lifecycle & Governance | Decision→action evidence→outcome→review; actual benefits vs estimates ve owner. |
| SRC-282 | Experiment Interference & Ecosystem Effects | Interference graph, overlap groups, factorial/cluster design adayları. |
| SRC-283 | Adversarial Data & Commercial Signal Integrity | Source poisoning, synthetic vs actual, file scanning, quarantined replay. |
| SRC-284 | Commercial Resilience & Extreme Scenario Intelligence | Stress scenario library, joint shocks, liquidity/capacity constraints, recovery. |
| SRC-285 | Enterprise Financial & Accounting Integrity | Financial invariant suite, trial balance reconciliation, allocations, close and restatement. |
| SRC-286 | Business Model Diversity & Sector Intelligence | Universal core + sector packs; process/project/capacity data without e-commerce. |
| SRC-287 | Qualitative Intelligence & Voice of Customer | Feedback taxonomy, evidence snippets, sampling bias and consent; quantitative triangulation. |
| SRC-288 | Own Platform Economics & FinOps | Cost per ingestion/query/run, tenant quota, billing metering ve cost-to-value. |
| SRC-289 | Reliability, Recovery & Degraded Operation | Degraded modes by capability, stale indicator labels, restore RPO/RTO tests. |
| SRC-290 | Data Portability & Dependency Exit Strategies | Data/template portable export, schema manifest, deletion and IP boundaries. |
| SRC-291 | Controlled Platform Extensibility & Ecosystem Governance | Extension compatibility, schema migration, domain pack test and retirement. |
| SRC-292 | Scientific and Engineering Quality Gates | Acceptance gates with evidence, independent reviewer, rollback; no fake PASS. |
| SRC-293 | Product Value & Complexity Governance | Feature duplication/maintenance cost and user outcome metrics; kill/merge criteria. |

## Ek B — Analitik matris ve çapraz olay ilişkileri denetimi

Her satır mantıksal analiz yapısıdır, fiziksel veri tabanı veya servis değil. Ortak zorunlu sözleşme: tenant, entity, time/vintage, grain, units, source, metric and model version, access/eligibility, uncertainty, aggregation rules and validation.

### SRC-094 — 39 matris adayı

| Matris | Boyut, yeni kontrol ve ilişki |
|---|---|
| Product Intelligence Matrix | Ürün/SKU/dönem: katkı, yaşam döngüsü, stockout; Sales, Inventory, Profitability; ürün kimliği ve bundle sürümü. |
| Product Variant Matrix | Varyant/özellik/kanal: marj, ikame, stok; Product/Pricing; ürün toplamını çoğaltma. |
| Sales Intelligence Matrix | İşlem/satır/kanal: hacim, net satış, iade; Payment, Finance; iptal ve tax scope. |
| Profitability Matrix | Varlık/dönem: marj aşamaları, variance bridge; Cost, Advertising, Payment; tahsis ve eksik maliyet. |
| Cost Intelligence Matrix | Cost center/driver/time: birim ve faaliyet maliyeti; Finance, Capacity; fixed/variable ve allocation residual. |
| Financial Intelligence Matrix | Tüzel kişi/dönem: tahakkuk, nakit, bilanço bağlantısı; Payment, Tax; close ve reconciliation. |
| Tax Intelligence Matrix | Jurisdiction/transaction/date: vergi yükü, recoverability; Finance, Pricing; hukuki kural versiyonu. |
| Payment Intelligence Matrix | Transaction/method/provider: fee, settlement, retry; Payment Behavior, Cash; split payment double count. |
| Marketing Intelligence Matrix | Channel/cohort/campaign: incremental margin, CAC; Attribution, Customer; spend scope ve causal evidence. |
| Advertising Intelligence Matrix | Campaign/ad/creative/day: spend, ROAS, frequency; Product, Attribution; platform vs measured. |
| Creative Intelligence Matrix | Asset/version/format: fatigue, hook, margin; Conversion, Attention; controlled experiment vs observed. |
| Traffic Intelligence Matrix | Session/source/device: qualified traffic, bot-adjusted; Conversion, Marketing; consent and attribution scope. |
| Attribution Matrix | Touchpoint/order/cohort: credit by method; Ads, Sales; attributed vs incremental and credit conservation. |
| Conversion Intelligence Matrix | Stage/cohort/device: step transition, abandon; Payment, Website; denominator and time window. |
| Website Experience Matrix | Page/session/device: errors, friction, speed; Conversion, Behavior; mask, no neural inference. |
| Customer Intelligence Matrix | Customer/account/cohort: repeat, retention, churn; LTV, Loyalty; identity consent and censoring. |
| Behavioral Intelligence Matrix | Cohort/event/context: proxy, decision friction; Customer, Conversion; construct validity. |
| Customer Lifetime Value Matrix | Cohort/tenure: realized/predicted contribution; CAC, Subscription; censoring and discount horizon. |
| Pricing Intelligence Matrix | Offer/market/time: elasticity, price index; Product, Demand; confounding and costs. |
| Discount Intelligence Matrix | Offer/line/funder: effective discount, margin; Loyalty, Finance; stacking and funding dedup. |
| Campaign Intelligence Matrix | Campaign/cohort/time: pacing, lift, cost; Ads, Seasonality; holdout and campaign overlap. |
| Brand Intelligence Matrix | Brand/market/cohort: awareness proxy, brand equity evidence; Creative, Market; survey validation. |
| Marketplace Intelligence Matrix | Listing/channel/market: Buy Box, visibility, fee; Pricing, Product; sampling and provider rights. |
| Channel Intelligence Matrix | Channel/market/period: contribution, cost-to-serve; Sales, Logistics; comparable scope and allocation. |
| Geographic Intelligence Matrix | Distinct geo type/time: region contribution, exposure; Market, Tax; ship-to vs bill-to vs ad geo. |
| Global Market Intelligence Matrix | Market/category/time: demand, expansion, competition; Macro, Sales; comparable coverage/FX. |
| Competitive Intelligence Matrix | Competitor/offer/market: price index, presence; Product, Pricing; licensed evidence and stale signals. |
| External Factor Matrix | Event/region/time: exposure, relevance; Global Event, Macro; timestamp and uncertainty. |
| Internal Factor Matrix | Entity/operation/time: capacity, process exceptions; Cost, Risk; source ownership. |
| Inventory Intelligence Matrix | SKU/location/time: aging, GMROI, days; Finance, Supply; stock vs flow, valuation. |
| Supply Chain Intelligence Matrix | Supplier/item/site: lead-time, concentration; Inventory, Risk; event completeness and incoterm. |
| Logistics Intelligence Matrix | Shipment/lane/time: cost, on-time, failed delivery; Payment, Returns; SLA and partial delivery. |
| Seasonality Matrix | Fiscal period/market: seasonal baseline, campaign calendar; Forecast, Sales; distinguish holiday and trend. |
| Economic Intelligence Matrix | Indicator/vintage/geography: real and nominal exposure; Macro, Profitability; revisions and unit. |
| Risk Intelligence Matrix | Exposure/entity/horizon: severity, likelihood, concentration; Finance, Scenario; probability calibration. |
| Experimentation Matrix | Experiment/unit/variant: lift, MDE, SRM; Causal, Decision; overlap and multiple tests. |
| Forecasting Matrix | Target/horizon/version: baseline error, interval; Sales, Capacity; as-of and time split. |
| Opportunity Matrix | Opportunity/entity/horizon: impact, feasibility, VOI; Risk, Decision; no invented opportunity certainty. |
| Decision Intelligence Matrix | Decision/owner/outcome: expected/realized value; Simulation, Experiment; execution evidence, overlap. |

### SRC-147 — 14 matris adayı

| Matris | Boyut, yeni kontrol ve ilişki |
|---|---|
| Macroeconomic Intelligence Matrix | Series/geography/vintage: inflation, rates, GDP; Economic, Risk; revision dates and frequency. |
| Political Economy Matrix | Policy/event/market: business exposure; Global Event, Cost; no individual political profiling. |
| Geopolitical Risk Matrix | Region/supplier/route: joint shocks, concentration; Supply, Logistics; evidence and alternatives. |
| Monetary Policy Matrix | Rate/currency/regime: transmission lag; Credit, Payment; policy rate not borrower rate. |
| Consumer Spending Matrix | Category/cohort/time: budget allocation; Demand, Pricing; aggregate data and substitution. |
| Capital Flow Matrix | Sector/region/time: inflow/outflow stocks vs flows; Investment, FX; scope and source rights. |
| Investment Allocation Matrix | Entity/project/period: return, liquidity constraints; Finance, Risk; cash flow assumptions and risk. |
| Purchasing Power Matrix | Income/price index/region: real change; Consumer Spending, Price; deflator and base period. |
| Household Budget Matrix | Aggregate segment/category: share of budget; Spending, Credit; sample and sensitive inference restriction. |
| Economic Sentiment Matrix | Survey/source/time: sentiment and confidence; Demand, Attention; survey construct and coverage. |
| Credit Conditions Matrix | Segment/market/time: cost of credit and availability; Payment, Demand; aggregate exposure only. |
| Wealth Effect Matrix | Aggregate asset group/time: hypothesized demand change; Spending, Risk; causality validation. |
| Economic Regime Matrix | Market/time/model: regime probability; Forecast, Macro; transition uncertainty and drift. |
| Economic Exposure Matrix | Tenant/entity/variable: sensitivity and lag; Risk, Cost; actual exposures and calibrated coefficients. |

### SRC-262 — 12 matris adayı

| Matris | Boyut, yeni kontrol ve ilişki |
|---|---|
| Consumer Neuroscience Matrix | Consented study/group/stimulus: actual instrument measures; Creative, Behavior; consent and protocol. |
| Cognitive Intelligence Matrix | Study/task/group: valid cognitive constructs; Friction, Conversion; measure vs proxy. |
| Attention Matrix | Stimulus/task/time: eye-tracking or labeled proxy; Creative, Traffic; do not equate scroll with gaze. |
| Perception Matrix | Stimulus/group/measure: perception scale; Brand, Price; psychometric validity. |
| Decision Behavior Matrix | Choice/task/condition: choice, delay, switch; Payment, Pricing; experiment and population. |
| Sensory Intelligence Matrix | Stimulus/modality/group: calibrated sensory response; Product, Brand; data consent and reproducibility. |
| Creative Intelligence Matrix | Asset/version/format: fatigue, hook, margin; Conversion, Attention; controlled experiment vs observed. (Önceki listede de var; tek kavram.) |
| Brand Memory Matrix | Study/stimulus/time: recall/recognition; Brand, Creative; survey method and decay. |
| Cognitive Friction Matrix | Task/page/cohort: error/friction; Website, Conversion; behavior proxy not neural data. |
| Behavioral Economics Matrix | Choice context/segment: WTP, choice elasticity; Price, Payment; holdout and confounding. |
| Consumer Preference Matrix | Choice set/group/time: preference distribution; Product, Pricing; sample and calibration. |
| Cultural Behavior Matrix | Market/group/context: validated aggregate differences; Geography, Market; avoid stereotypes and sensitive profiles. |

### Diğer açık matris aileleri ve özel ilişkiler

| Kaynak | Matris/ilişki | Kontrol |
|---|---|---|
| SRC-036 | Payment Behavior Matrix | Availability → selection → attempt → authorization → settlement; payda ve cohort, B2B vade. |
| SRC-052 | Loyalty Intelligence Matrix | Earn/redeem/expiry, liability and incremental margin; holdout. |
| SRC-057 | Subscription Behavior Matrix | Renewal/cohort, upgrade, churn, censoring and MRR bridge. |
| SRC-072 | Global product–market interaction | Market/SKU/currency/time, comparable grain; cross-market cannibalization. |
| SRC-127 | Global Event Intelligence Matrix | Event ID, location, time, source confidence and revision; event vs report. |
| SRC-129 | Cross-Matrix Event Integration | Event-to-exposure typed edge; lag, common cause, dedup and uncertainty. |

### SRC-129 — Global Event çapraz matrisleri

| İlişki | Önerilen ölçüm ve kontrol |
|---|---|
| Global Event × Product Matrix | Ürün/variant exposure; portfolio overlap. |
| Global Event × Demand Matrix | Kategori talep değişimi; stok yokluğuyla sansürleme. |
| Global Event × Advertising Matrix | Harcama/CPM/CAC ve exposure; attribution causal değil. |
| Global Event × Organic Traffic Matrix | Arama ve referral değişimi; bot/consent ve lag. |
| Global Event × Customer Matrix | Segment talep ve tutma; kimlik/consent. |
| Global Event × Conversion Matrix | Funnel aşama oranı; popülasyon, zaman gecikmesi. |
| Global Event × Profitability Matrix | Marj bridge ve etki dedup; actual vs estimate. |
| Global Event × Geographic Matrix | Olay yeri ile iş etkisi coğrafyası ayrı. |
| Global Event × Economic Matrix | Kur/faiz/enflasyon exposure; vintage. |
| Global Event × Competitor Matrix | Rakip fiyat/stock/offer değişimi; örnekleme ve kaynak hakları. |
| Global Event × Pricing Matrix | Fiyat/elasticity/competitor; confounding. |
| Global Event × Inventory Matrix | Stok/lead time ve talep shock; stok akış tutarlılığı. |
| Global Event × Marketplace Matrix | Platform policy/availability/fee; kaynak coverage. |
| Global Event × Risk Matrix | Olasılık/şiddet ve ortak risk; uncertainty transfer. |
| Global Event × Opportunity Matrix | Alternatif karar ve ekonomik değer; veri/model uygunluğu. |

### Enterprise yönetişim matrisleri (analitik matrislerden ayrı)

| Matris | Kabul kontrolü |
|---|---|
| Data Ownership | Kaynak/owner/steward/retention; edit vs derived output. |
| Resource Sharing | Public shared, tenant private, restricted IP; deny default. |
| Tenant Isolation | DB/cache/queue/log/model/export/test fixtures; negative tests. |
| Role & Permission | Role/resource/action/field/scope; inheritance and revoke. |
| Service Communication | Identity/protocol/direction/retry/egress; trust boundary. |
| Service Responsibility | Owner/input/output/invariants/failure responsibility. |
| Requirements Traceability | SRC/CA/GAP/HCA→REQ→decision→test→evidence; no silent orphan. |
| Matrix Interaction Specifications | Relation type/grain/lag/uncertainty/dedup and validation. |

## Ek C — Ek belgelerin kapsama denetimi

| Belge | Birleştirme / ek kontrol |
|---|---|
| CUSTOM-ANALYTICS-AND-SIMULATION | CA-01–15 korunur; HCA-01–04 dataset binding, isolated scenario, solver contracts; HCA-19 portability. |
| PRODUCT-CAPABILITY-GAP-ANALYSIS | GAP-001–022 korunur; HCA-15/16/23/30 tekrar değil bağlantı; P0 tasarım, P1/P2 doğrulamaya bağlı. |
| ENTERPRISE-ECOSYSTEM-INTEGRATION | D-018 keşif kapsamının sektör bağımsız onboarding, controlled flow, inbound/outbound, ontology extension, isolation sözleşmeleri; HCA-05/09–12/25/27. |
| COMPETITIVE-INTELLIGENCE | 51 REF kayıtlarını koru; yeni Celonis/dbt referanslarını bu belgede araştırma adayı olarak tut, mevcut REF numaralarını değiştirme. |
| 14-nihai-kesif-talimati | Bağımsız keşif, bilimsel/mimari/ürün sentezi, kanıt, deliverable ve başarı ölçütü aynen korunur; bu audit önerilerinin gerekçelendirilip elenmesi de görevin parçası. |

## Ek D — Denetim sınırları

293/293 numaralı kaynak başlığı için kontrol satırı vardır; SRC-094/147/262 içindeki 65 matris liste satırı (64 benzersiz ad) ve 15 global olay çapraz ilişkisi ayrıca denetlenmiştir. Bu yerleştirmede paketteki 14 kaynak kopyası source-manifest.json SHA-256 kayıtlarıyla doğrulanır; harici bir ZIP ile birebir karşılaştırma iddiası bu paketin doğrulama kapsamına girmez. Bu kapsam bölüm düzeyindedir: tüm atomik gereksinimler, tüm metrik/indikatör adayları ve bütün olası kombinasyonlar tek tek çıkarılmadı, test edilmedi. Pazar talepleri ve ürün içi algoritmalar doğrulanmadı. Bu belge sabit kaynaklara ve manifest kayıtlarına müdahale etmez. Nihai scope, model validasyonu, veri erişim hakları, maliyet ve teknik uygulanabilirlik bağımsız keşif ve pilot sonrası belirlenir.
