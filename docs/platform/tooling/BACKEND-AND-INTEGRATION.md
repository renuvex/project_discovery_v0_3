# Backend, entegrasyon ve iş akışı araçları

> Tooling Catalog v0.2 araştırma ve seçenek taslağı, §14–15, §23–24, §40

[Konu haritası](../PLATFORM_TOOLING_CATALOG.md#konu-haritasi) · [Göreve göre okuma](../../INDEX.md#goreve-gore-okuma)

# 14. Gerçek zamanlı durum, ortak düzenleme ve senkronizasyon

## 14.1. Transport ve event

- WebSocket — İki yönlü gerçek zamanlı bağlantı.
- Server-Sent Events (SSE) — Sunucudan istemciye job progress/event stream.
- Socket.IO — Realtime event katmanı; WebSocket fallback ve room abstraction.
- Ably — Yönetilen realtime pub/sub; ticari maliyet.
- Pusher — Yönetilen realtime event servisi.
- Supabase Realtime — Postgres change/realtime altyapısı; sistemin diğer mimarisiyle birlikte değerlendirilir.

## 14.2. Collaborative editing / CRDT

- **Yjs** — CRDT tabanlı ortak düzenleme veri yapıları.
- Automerge — CRDT tabanlı veri eşitleme alternatifi.
- Liveblocks — Ortak çalışma, presence ve realtime state hizmeti.
- Hocuspocus — Yjs için backend/websocket server.
- PartyKit — Realtime collaborative uygulama altyapısı.

**Karar notu:** Aynı çalışma alanında birden çok kullanıcının aynı anda düzenleme yapması, sadece WebSocket eklemekle çözülmez. Paylaşılan doküman modeli, çakışma çözümü, presence, yetki, revision history ve offline merge davranışları ayrıca tasarlanmalıdır. CRDT veya OT yaklaşımı yalnızca gerçek ihtiyaç ortaya çıktığında seçilmelidir.

---

# 15. Workflow builder, node graph ve otomasyon editörü

- **React Flow (`@xyflow/react`) — İlk aday.** Node/edge tabanlı görsel workflow, bağlantılar, custom node, zoom/pan ve mini-map.
- Rete.js — Node-based visual programming/editor altyapısı.
- JointJS — Diagram ve graph editörü; lisans paketleri kontrol edilmeli.
- Drawflow — Basit node flow editor.
- LiteGraph.js — Node graph editor/runtime yaklaşımı.
- Blockly — Blok tabanlı görsel programlama.
- Mermaid — Metinden diagram üretimi; kullanıcıya serbest diagram editörü sağlamaz.
- Cytoscape.js — Graph/network veri modeline ve görselleştirmesine odaklı.
- ELK.js — Graph/node layout hesaplaması.
- dagre — Directed graph layout.

Kullanım alanları:

- Veri hazırlama pipeline builder.
- Analiz akışı.
- Otomasyon ve entegrasyon tasarımcısı.
- Metrik/formül bağımlılık grafiği.
- Araştırma adımları ve deney workflow'u.

---

# 23. Uygulama backend'ini destekleyen araçlar

Bu bölüm yalnızca workspace, kullanıcı ayarı, kalıcılık, import/export ve job akışları gibi uygulama gereksinimlerini destekler. Büyük veri/OLAP altyapısının tasarımı değildir.

## 23.1. API / application server

- **Fastify** — Node.js HTTP API framework'ü; performans ve plugin yaklaşımı.
- NestJS — Modüler, dependency injection ve enterprise application framework.
- Hono — Hafif, Web-standard uyumlu web framework.
- Express — Yaygın ve minimal Node.js web framework.
- Next.js Route Handlers — Next.js uygulaması içinde API/BFF uçları.
- tRPC — TypeScript uygulamaları arasında end-to-end type-safe RPC.
- GraphQL Yoga / Apollo Server — GraphQL ihtiyaçlarında.

## 23.2. Database access ve migration

- **Drizzle ORM** — TypeScript SQL-like ORM/query builder.
- Prisma — Schema-first ORM ve migration aracı.
- Kysely — Type-safe SQL query builder.
- Knex — Query builder ve migration aracı.
- TypeORM — ORM alternatifi; bakım/özellik değerlendirmesiyle.
- SQL migration araçları — ORM'den bağımsız olarak migration geçmişi ve geri alma planı.

## 23.3. Identity ve authorization

- Auth.js — Authentication framework.
- Better Auth — TypeScript authentication framework.
- Clerk — Yönetilen identity/auth platformu; ticari fiyat ve veri işleme şartları.
- Auth0 — Yönetilen identity platformu.
- Keycloak — Self-hosted identity and access management.
- Zitadel — Identity platformu.
- CASL — Application-level ability/permission management.
- Open Policy Agent (OPA) — Merkezi policy-as-code motoru; karmaşık policy ihtiyaçlarında.
- Permit.io — Yönetilen authorization/permission katmanı; ticari koşulları incelenmeli.

## 23.4. Job, queue ve workflow

- **BullMQ** — Redis tabanlı Node.js queue/job processing.
- **Temporal** — Uzun ömürlü ve dayanıklı workflow orchestration.
- Inngest — Event-driven function/workflow platformu.
- Trigger.dev — Background jobs ve workflow platformu.
- Graphile Worker — PostgreSQL tabanlı job queue.
- Cloud task/queue ürünleri — Altyapı sağlayıcısına göre değerlendirilmeli.

## 23.5. Cache ve temporary state

- Redis — Cache, rate limiting, ephemeral state ve queue altyapısı.
- Valkey — Redis-compatible açık kaynak alternatif.
- KeyDB — Redis-protocol uyumlu alternatif; kullanım ve bakım incelemesi.

## 23.6. Object/file storage

- S3 API uyumlu object storage.
- AWS S3.
- Cloudflare R2.
- Google Cloud Storage.
- Azure Blob Storage.
- MinIO — S3-compatible self-hosted storage.

---

# 24. Arka plan araştırması ve yapılandırılmış bulgu gösterimi

Bu bölüm [D-013 ve AI ürün politikası](../../AI-AGENT-POLICY.md) kapsamında arka plan görevleri ve yapılandırılmış bulgu gösterimi için adayları toplar.

- Vercel AI SDK, LangChain.js, LlamaIndex.TS — Yetkili arka plan araştırması, veri erişimi veya görev orkestrasyonu için değerlendirilebilecek adaylar.
- Markdown renderer (react-markdown) — Rapor ve kaynak açıklamalarını tanımlı içerik ve güvenlik kurallarıyla göstermek için aday.
- Shiki — Syntax highlighting.
- Prism.js — Syntax highlighting alternatifi.
- KaTeX / MathJax — Araştırma ve raporlardaki matematiksel gösterim için adaylar.

Güvenlik ve ürün notları:

- AI çıktısı güvenilir sistem komutu veya doğrulanmış hesaplama sonucu olarak kabul edilmemelidir.
- Tool çağrıları kullanıcı/tenant yetkilerini tekrar kontrol etmelidir.
- AI tarafından üretilen SQL, formül, kod veya filtre doğrudan yetkisiz yürütülmemelidir.
- Uzun arka plan işlerinde ilerleme, iptal, yeniden deneme, hata ve kısmi sonuç davranışları değerlendirilir.

---

# 40. Veri kalite, lineage, API sözleşmeleri ve sistem entegrasyonu

- **Pydantic** — Python veri modeli ve runtime validation.
- **Pandera** — pandas/Polars DataFrame şema ve veri kalite kontrolleri.
- **Great Expectations** — Data quality expectations ve validation.
- **Soda Core** — Data quality checks ve monitoring.
- **Deequ** — Spark tabanlı büyük veri kalite kontrolleri.
- **dbt tests** — Data transformation/test sözleşmeleri.
- **OpenLineage / Marquez** — Job/dataset lineage.
- **DataHub / OpenMetadata** — Veri keşfi, metadata, ownership ve governance.
- **OpenAPI** — HTTP API sözleşmesi ve code generation.
- **AsyncAPI** — Event-driven API sözleşmesi.
- **Protocol Buffers / gRPC** — Service-to-service tipli binary RPC; web frontend'in doğrudan kullanması şart değildir.
- **Postman / Bruno / Insomnia** — API geliştirme ve test istemcileri; ekip veri senkronizasyonu/secret politikası incelenmeli.
- **Redocly / Scalar / Stoplight** — API dokümantasyonu ve contract workflows.

---

