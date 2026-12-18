# Pazarlama ve müşteri yaşam döngüsü araçları

> Tooling Catalog v0.2 araştırma ve seçenek taslağı, §37

[Konu haritası](../PLATFORM_TOOLING_CATALOG.md#konu-haritasi) · [Göreve göre okuma](../../INDEX.md#goreve-gore-okuma)

# 37. Pazarlama, growth, CRM ve müşteri yaşam döngüsü araçları

Bu bölüm üç ayrı ihtiyacı kapsayan adayları toplar. Her kullanım için veri yönü, amaç, izin ve kapsam ayrıca belirlenir.

- **Kendi ürünümüzün operasyonu ve analitiği.** Panelin kullanımını ölçmek, destek veya müşteri iletişimini yürütmek.
- **Müşteri kaynağından okuma.** İşletmenin yetki verdiği reklam veya analitik hesabından harcama ve performans verisi almak.
- **Dış sağlayıcıya olay gönderme.** Müşteri adına reklam, CRM veya otomasyon servisine veri göndermek. Bu akış kendi yazma yetkisi, veri kapsamı ve onayıyla değerlendirilir.

## 37.1. Ürün analitiği, web analitiği ve kullanıcı davranışı

- **PostHog** — Product analytics, session replay, feature flags, surveys ve experimentation; self-hosted/cloud seçenekleri ve kullanım maliyeti incelenmeli.
- **Amplitude** — Product analytics, funnels, retention ve cohort analizi.
- **Mixpanel** — Event tabanlı product analytics.
- **Heap** — Dijital ürün analitiği ve event capture.
- **Google Analytics 4** — Web/app analytics ve reklam ölçümleme; consent ve veri paylaşımı ayarları.
- **Matomo** — Web analytics; self-hosting ve veri kontrolü gereken durumlarda.
- **Plausible / Umami** — Daha hafif web analytics ihtiyaçları.
- **Microsoft Clarity** — Heatmap/session replay; kişisel veri maskelemesi ve rıza politikası kontrol edilmeli.

Veri çıkışı sınırları ve kendi izleme kodumuz seçeneği: [mağaza sitesi davranış ölçümü](../../research/site-behavior-measurement.md).

## 37.2. CDP, event collection ve data activation

- **Segment** — Customer data platform ve event routing; ticari maliyet/limitler.
- **RudderStack** — Event collection, routing ve warehouse-native CDP; open-source ve managed plan ayrımı.
- **Snowplow** — Event data collection ve davranışsal veri altyapısı.
- **mParticle** — Customer data platform ve activation.
- **Tealium** — Enterprise customer data/tag management.

## 37.3. CRM ve satış otomasyonu

- **HubSpot CRM / Marketing Hub** — CRM, lead, email marketing, automation ve sales workflows.
- **Salesforce Sales Cloud / Marketing Cloud** — Enterprise CRM ve pazarlama otomasyonu.
- **Pipedrive** — Satış pipeline odaklı CRM.
- **Zoho CRM** — CRM ve iş akışı ekosistemi.
- **Attio** — Modern, özelleştirilebilir CRM adayı.

## 37.4. Email, lifecycle, push ve customer engagement

- **Customer.io** — Event/profile tabanlı email, push, SMS, in-app ve workflow automation.
- **Braze** — Omnichannel customer engagement ve lifecycle marketing.
- **Iterable** — Cross-channel lifecycle engagement.
- **Klaviyo** — E-commerce odaklı email/SMS marketing.
- **ActiveCampaign** — CRM ve marketing automation.
- **Mailchimp** — Email marketing ve kampanya otomasyonu.
- **Brevo** — Email/SMS/CRM ve otomasyon.
- **SendGrid / Mailgun / Postmark / Amazon SES** — Transactional email gönderim altyapıları; marketing automation platformunun yerine geçmezler.
- **OneSignal** — Push, in-app ve messaging.

## 37.5. Deney, A/B test, feature flag ve progressive rollout

- **GrowthBook** — Feature flags ve experimentation; open-source/self-hosted seçenekleri.
- **Statsig** — Feature management, experiments ve product analytics.
- **LaunchDarkly** — Feature flags ve release management.
- **Unleash** — Open-source feature management.
- **Flagsmith** — Feature flags ve remote config.
- **Optimizely** — Web experimentation ve digital experience; ticari enterprise koşulları.
- **PostHog Experiments** — PostHog event/flag altyapısıyla deney yönetimi.

**Kural:** A/B testlerinde hipotez, birincil metrik, örneklem büyüklüğü, test süresi, varyant exposure ve guardrail metrikleri önceden tanımlanmalıdır. Sadece daha yüksek dönüşüm görünen varyantı seçmek istatistiksel doğruluk sağlamaz.

## 37.6. CMS, SEO ve içerik operasyonu

- **Sanity** — Headless CMS ve içerik modeli.
- **Contentful** — Managed headless CMS.
- **Strapi** — Self-hosted headless CMS.
- **Payload** — TypeScript/Node tabanlı headless CMS.
- **Directus** — SQL veri kaynağı üzerinde data platform/CMS.
- **WordPress** — Geleneksel CMS; içerik ekosistemi geniş.
- **Google Search Console** — Organik arama performansı ve indexleme.
- **Bing Webmaster Tools** — Bing arama görünürlüğü.
- **Ahrefs / Semrush** — SEO araştırması ve rekabet analizi; ticari lisans.
- **Screaming Frog SEO Spider** — Teknik SEO taraması.
- **Google Tag Manager** — Web tag deployment; server-side tagging mimarisi ayrıca tasarlanmalı.

## 37.7. Destek, müşteri başarısı ve anket

- **Intercom** — Customer support, in-app messaging ve AI support; ticari servis.
- **Zendesk** — Support/ticketing ve customer service.
- **Freshdesk** — Support ticketing.
- **Crisp** — Live chat ve customer messaging.
- **Help Scout** — Customer support ve shared inbox.
- **Typeform / Tally** — Form/anket toplama.
- **ChurnZero / Gainsight / Vitally** — Customer success ve retention; enterprise maliyet/uygunluk.

## 37.8. Reklam platformları, attribution ve campaign measurement

- **Google Ads** — Search/display/video advertising ve conversion measurement.
- **Meta Ads Insights / Conversions API** — Insights kampanya performansını okuma adayıdır. Conversions API dışarı dönüşüm olayı gönderme adayıdır.
- **LinkedIn Campaign Manager / Conversions API** — B2B campaign measurement.
- **TikTok Ads / Events API** — TikTok advertising ve server-side event aktarımı.
- **AppsFlyer / Adjust / Branch** — Mobil uygulama attribution ve deep linking; web-only üründe gerekli olmayabilir.
- **Google Tag Manager / Server-side GTM** — Tag deployment ve server-side event routing; tag server'ın güvenlik/consent sınırları belirlenmeli.
- **Funnel.io / Supermetrics** — Pazarlama platformlarından raporlama/veri aktarımı; ticari limitler ve veri kalitesi test edilmeli.

## 37.9. Consent management ve privacy araçları

- **Usercentrics / Cookiebot** — Consent management platform adayları.
- **OneTrust** — Enterprise privacy, consent ve governance platformu.
- **Osano / Didomi / iubenda** — Consent, preference ve privacy workflow alternatifleri.

Bu servisler mevzuata uyumun kendisi değildir; ürünün veri işleme envanteri, hukuki değerlendirmesi, consent record'ları ve kullanıcı hakları iş akışlarının yerine geçmez.

## 37.10. Marketing automation ve entegrasyon orkestrasyonu

- **n8n** — Self-hostable workflow automation; credentials, execution sandbox ve tenant isolation incelenmeli.
- **Make** — Managed visual automation service.
- **Zapier** — Managed SaaS integration automation.
- **Workato** — Enterprise integration automation.

## 37.11. Subscription, billing ve monetization

- **Stripe Billing** — Subscription, invoicing ve usage-based billing; ülke/merchant eligibility ve ücretler kontrol edilmeli.
- **Paddle** — Merchant-of-record ve SaaS billing yaklaşımı; ürün/ülke uygunluğu doğrulanmalı.
- **Chargebee** — Subscription billing/entitlement management.
- **Recurly** — Subscription management ve recurring billing.
- **Lago** — Open-source/managed usage-based billing adayı.

## 37.12. Pazarlama entegrasyon ilkeleri

- Pazarlama, CRM ve ürün analitiği verileri tenant/ürün veritabanına kontrolsüz biçimde kopyalanmamalıdır.
- Consent, purpose limitation, retention, deletion ve data-subject request akışları tasarlanmalıdır.
- Server-side event ile browser event tek bir deduplication/event ID politikasına bağlanmalıdır.
- UTM, campaign, source/medium, attribution window ve revenue attribution tanımları standardize edilmelidir.
- Session replay, heatmap ve autocapture'da hassas alanlar varsayılan maskelenmelidir.
- Ürün analitiği, audit log ve güvenlik telemetry'si ayrı amaç ve erişim kontrolleriyle saklanmalıdır.
- Pazarlama sağlayıcısına gönderilecek event/property allowlist ile sınırlandırılmalıdır.

---

