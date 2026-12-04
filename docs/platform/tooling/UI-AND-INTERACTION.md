# Arayüz, çalışma alanı ve etkileşim araçları

> Tooling Catalog v0.2 araştırma ve seçenek taslağı, §1–7, §12–13, §17–19

[Konu haritası](../PLATFORM_TOOLING_CATALOG.md#konu-haritasi) · [Göreve göre okuma](../../INDEX.md#goreve-gore-okuma)

# 1. Uygulama dili, framework ve geliştirme temeli

## 1.1. Dil ve tip sistemi

- **TypeScript** — Frontend ve Node.js tarafında tip güvenliği; ana önerilen dil.
- JavaScript — TypeScript gerektirmeyen küçük araçlar veya üçüncü taraf scriptler için.
- Zod / Valibot / ArkType — Runtime veri doğrulaması ve tip çıkarımı.

## 1.2. React uygulama altyapısı

- **React** — Bileşen tabanlı arayüz ana altyapısı.
- **Next.js** — Route, server rendering, server components ve uygulama sunumu için React framework adayı.
- **Vite + React** — Büyük ölçüde istemci tarafında çalışan, SPA ağırlıklı çalışma alanı için alternatif.
- React Router — Route yönetimi; Vite ile veya framework modunda kullanılabilir.
- TanStack Router — Tip güvenli routing, loader ve URL state yönetimi için alternatif.
- TanStack Start — TanStack tabanlı full-stack React framework alternatifi; olgunluk/özellik kapsamı proje başlangıcında tekrar değerlendirilmeli.

**Karar notu:** Bu ürünün oturum açıldıktan sonraki analist çalışma alanı yoğun etkileşimli olacaktır. SSR/SEO gereksinimi olan pazarlama ve giriş sayfaları ile uygulama içi workspace'in ihtiyaçları aynı olmayabilir. Next.js veya Vite seçimi, yalnızca popülerliğe göre yapılmamalı; SSR, routing, deployment ve client-side workspace davranışı birlikte değerlendirilmelidir.

## 1.3. Paket, monorepo ve kod kalite araçları

- **pnpm** — Paket yöneticisi; workspace monorepo desteği.
- npm — Standart paket yöneticisi alternatifi.
- Bun — Runtime ve paket yöneticisi alternatifi; uyumluluklar test edilmeli.
- **Turborepo** — Monorepo task orchestration ve cache.
- Nx — Daha kapsamlı monorepo ve proje graph yönetimi alternatifi.
- **ESLint** — Kod kalite ve kural denetimi.
- typescript-eslint — TypeScript lint kuralları.
- Prettier — Otomatik kod biçimlendirme.
- Biome — Lint ve format için alternatif birleşik araç.
- Knip — Kullanılmayan dosya, export ve bağımlılık tespiti.
- Changesets — Paylaşılan paketlerin sürüm ve changelog yönetimi.
- Renovate / Dependabot — Bağımlılık güncelleme PR'ları.

---

# 2. CSS, stil altyapısı ve tasarım token'ları

## 2.1. CSS yaklaşımı

- **Tailwind CSS** — Utility-first CSS yaklaşımı için prototip adayı.
- CSS Variables / Custom Properties — Tema, renk, ölçü ve semantic design token'ları için temel web standardı.
- CSS Grid — Ana sayfa, dashboard ve karmaşık panel yerleşimleri.
- CSS Flexbox — Tek eksenli bileşen yerleşimleri.
- Container Queries — Bileşenlerin viewport yerine kendi kapsayıcı ölçüsüne göre uyarlanması.
- CSS Modules — Yerel kapsamlı CSS alternatifi.
- vanilla-extract — Type-safe, build-time CSS alternatifi.
- Panda CSS — Design token ve recipe odaklı CSS-in-JS yaklaşımı.
- UnoCSS — Atomic CSS motoru alternatifi.
- Sass — Büyük/legacy CSS sistemlerinde ihtiyaç halinde.

**Prototip seçeneği.** Tailwind CSS ile semantik CSS değişkenleri birlikte denenebilir. Renk, boşluk, kenar yarıçapı, tipografi ve durum token'ları stil aracı seçiminden bağımsız olarak merkezi tanımlanır.

## 2.2. Tasarım token'ları ve tema yönetimi

- **CSS Variables** — Light/dark/system ve component theme değişkenleri.
- **Style Dictionary** — Tasarım token'larını farklı platform/formatlara üretmek için.
- Tokens Studio for Figma — Figma token yönetimi entegrasyonu.
- Theo — Tasarım token dönüşümü için alternatif.
- Tailwind Theme — Token'ları Tailwind utility sistemiyle eşleştirme.
- Open Props — Hazır CSS custom properties koleksiyonu; seçici kullanım.

## 2.3. Font ve tipografi

- **Self-hosted WOFF2 fonts** — Üretimde font kaynağı ve yükleme davranışını kontrol etmek için.
- Google Fonts — Font keşfi ve geliştirme aşamasında kolaylık.
- Fontsource — Açık fontların paketlenerek projede self-host edilmesi.
- Variable Fonts — Ağırlık ve genişlik varyasyonlarını azaltılmış dosya setiyle sunmak.
- Tabular numerals — Finansal ve analitik tablolarda hizalı sayısal gösterim.

---

# 3. UI component altyapısı ve component kaynakları

## 3.1. Ana component yaklaşımı

- **shadcn/ui — Önerilen aday.** Geleneksel, tek bir paket olarak kullanılan kapalı bir component kütüphanesi gibi düşünülmemeli; CLI ile bileşen kaynak kodunu projeye ekleyip sahiplenmeye/özelleştirmeye dayalı yaklaşım. Tailwind CSS ile birlikte kullanılabilir.
- **Radix UI Primitives** — Dialog, Popover, Tabs, Dropdown, Select, Checkbox vb. için unstyled, erişilebilir React primitive'leri.
- **Base UI** — Unstyled, erişilebilir ve stil katmanını geliştiriciye bırakan React component altyapısı.
- **React Aria Components** — Adobe'nin erişilebilirlik, klavye etkileşimi ve kompleks bileşen davranışlarına odaklanan React altyapısı.
- Ark UI — Headless, state-driven component primitive'leri.
- Headless UI — Tailwind ekosistemiyle uyumlu headless bileşenler.

**Mimari not.** shadcn/ui bileşen kaynak kodunu sağlar. Yeni shadcn/ui projelerinde Base UI varsayılandır ve Radix ile React Aria da desteklenir. Adaylar aynı form, dil seçici ve hata penceresi için odak, klavye ve ekran okuyucu davranışıyla karşılaştırılabilir. Ürünün görsel dili kendi tasarım token'larına dayanır. [Base UI varsayılanı](https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default) · [React Aria desteği](https://ui.shadcn.com/docs/changelog/2026-07-react-aria)

## 3.2. Daha kapsamlı, hazır component kütüphaneleri

Bunlar shadcn/ui ile aynı kullanım modeli değildir; daha bütünleşik ve hazır bir component sistemi sunarlar:

- MUI / Material UI — Geniş, üretime hazır React component seti; Material Design temelli.
- MUI X — Data Grid, Date/Time Pickers ve gelişmiş veri bileşenleri.
- Ant Design — Kurumsal uygulama odaklı kapsamlı component sistemi.
- Mantine — Component ve hook kapsamı geniş React kütüphanesi.
- Chakra UI — Theme ve bileşen odaklı React UI sistemi.
- PrimeReact — Geniş kurumsal component ve veri bileşenleri.
- HeroUI — Modern görsel dili olan React component sistemi.
- Blueprint UI — Veri yoğun arayüzlere yönelik React component seti.
- Semantic UI React — Hazır React bileşenleri; mevcut projelerde değerlendirilir.

**Karar notu:** shadcn/ui ile MUI/Ant Design/Mantine gibi tam kapsamlı tasarım sistemlerini ana katmanda rastgele karıştırma. Tek bir görsel dil ve token sistemi seç; diğer araçlardan yalnızca belirli uzmanlık bileşenlerini al.

## 3.3. Component ve UI örnek katalogları

- **21st.dev** — Topluluk/üretici bileşenlerini keşfetme ve projeye uyarlama kaynağı; tek başına UI framework değildir.
- **Magic UI** — Animasyonlu, efekt odaklı UI parçaları; seçici kullanım.
- Aceternity UI — Efekt ve gösterişli arayüz bileşenleri; seçici kullanım.
- Origin UI — shadcn/Tailwind tabanlı component ve pattern örnekleri.
- Cult UI — Etkileşimli ve animasyonlu React component örnekleri.
- Tremor — Dashboard ve analitik arayüzü bileşenleri; mevcut bakım/lisans durumunu inceleyerek.
- shadcn/ui Blocks — Sayfa/section seviyesinde başlangıç blokları.
- Tailwind Plus (eski Tailwind UI) — Ticari bileşen ve şablon kataloğu. Sağlayıcının 9 Eylül 2026 duyurusuna göre mevcut müşteriler erişimi koruyor, yeni müşteri kayıtları kapalı. Açık kaynak Tailwind CSS'in bakımı sürüyor. [Sağlayıcı duyurusu](https://tailwindcss.com/blog/tailwind-is-joining-shopify)
- Flowbite — Tailwind tabanlı component seti.
- Preline UI — Tailwind tabanlı UI component ve template seti.

**Kullanım kuralı:** Bu kataloglardan alınan her component; klavye, ekran okuyucu, RTL, dark mode, responsive ve bundle etkisi açısından kontrol edilmeden üretime eklenmemelidir. Görsel örnekler ürün tasarım sistemi yerine geçmez.

---

# 4. İkon, görsel ve mikro UI öğeleri

## 4.1. İkon setleri

- **Lucide** — shadcn ekosistemiyle doğal eşleşen sade ikon seti; ilk aday.
- Tabler Icons — Geniş outline ikon seti.
- Phosphor Icons — Birden fazla ağırlıkta ikon alternatifi.
- Heroicons — Tailwind ekosistemiyle uyumlu ikon seti.
- Radix Icons — Radix UI ile uyumlu minimalist ikon seti.
- Iconoir — Geniş açık kaynak ikon seti.
- Material Symbols — Material Design ikonları.

**Öneri:** Tek ana ikon ailesi seçilmeli. Aynı ekranda farklı ikon aileleri ve stroke kalınlıkları karıştırılmamalı.

## 4.2. Avatar, renk seçici, tooltip, toast ve benzeri bileşenler

- Radix UI Tooltip / Popover / Toast primitives.
- Base UI Tooltip / Popover / Toast.
- React Aria Tooltip / Popover / Toast.
- Sonner — Toast/notification UI; shadcn ekosistemiyle yaygın kullanım.
- React Hot Toast — Toast alternatifi.
- Notistack — Snackbar/notification yönetimi.
- `@floating-ui/react` — Tooltip, popover, menu ve floating element konumlandırması.
- `react-colorful` — Color picker.
- `react-avatar-editor` — Avatar/görsel kırpma ve düzenleme ihtiyacında.

---

# 5. Workspace: multi-tab, docking, resizable panels ve split view

Bu platform açısından en kritik UI teknoloji kategorilerinden biridir. Basit bir `Tabs` bileşeni tek başına IDE benzeri çalışma alanını karşılamaz.

## 5.1. IDE benzeri docking/workspace manager

- **Dockview — En güçlü ilk aday.** Tab grupları, panelleri sürükleyip farklı gruplara taşıma, split, floating panel, layout serialization ve geri yükleme gibi IDE benzeri davranışlar.
- FlexLayout React — Docking, tabset ve bölünebilir çalışma alanları için alternatif.
- Golden Layout — Tarayıcıda çok panelli ve tabbed layout için alternatif; React entegrasyonu ve bakım durumunu incele.
- Lumino — JupyterLab benzeri uygulamalarda kullanılan widget/docking altyapısı; daha düşük seviyeli ve kapsamlı.
- Mosaic — Pencere/panel düzeni ve split layout için alternatif.

## 5.2. Split/resizable panel

- **Allotment — Önerilen aday.** VS Code benzeri yatay/dikey split pane, nested pane, boyut saklama ve pane açma/kapatma.
- react-resizable-panels — Resizable panel/group primitive'leri; daha basit split view senaryoları.
- Split.js — Framework bağımsız splitter.
- `react-split-pane` — Eski projelerde karşılaşılabilir; yeni proje için bakım ve sürüm durumu kontrol edilmeden seçilmemeli.
- `interact.js` — Daha genel drag/resize/gesture etkileşimleri.

## 5.3. Dashboard grid ve sürüklenebilir widget yerleşimi

- React Grid Layout — Widget'ların grid üzerinde taşınması ve yeniden boyutlandırılması.
- GridStack — Dashboard grid layout ve responsive widget düzenleri.
- Muuri — Sıralanabilir, filtrelenebilir, drag/drop grid layout.
- Packery — Masonry/packed layout; analist workspace ana yerleşimi yerine özel kart düzenleri.

## 5.4. Sekme yönetimi için yardımcı araçlar

- Dockview / FlexLayout — Sekme ve panel davranışını birlikte yönetmek için.
- Radix Tabs — Tek bir panel içindeki standart sekmeler.
- Base UI Tabs — Standart tab primitive'i.
- React Aria Tabs — Erişilebilir standart tabs.
- dnd-kit — Sekme sıralama/taşıma davranışını özel kurmak gerektiğinde.

**Öneri:** Kullanıcıya workspace içinde VS Code benzeri serbest paneller ve tab grupları sunulacaksa Dockview prototipi yapılmalı. Yalnızca sabit split bölgeleri gerekiyorsa Allotment/react-resizable-panels daha basit olabilir. Docking manager ile UI component kütüphanesinin aynı sorumluluğu üstlenmesine izin verilmemeli.

---

# 6. Drag-and-drop, sıralama ve etkileşim

- **dnd-kit** — React içinde özelleştirilebilir sürükleme ve sıralama adayı. Eski `@dnd-kit/core` ve yeni `@dnd-kit/react` API'leri ayrı değerlendirilir. [Geçiş rehberi](https://dndkit.com/react/guides/migration/)
- Pragmatic Drag and Drop — Atlassian'ın düşük seviyeli drag-and-drop araç seti.
- React DnD — React için drag/drop altyapısı; mevcut projelerde veya belirli transfer senaryolarında.
- SortableJS — Framework bağımsız sıralanabilir listeler.
- `@hello-pangea/dnd` — Listeler ve kanban tarzı drag/drop için seçenek; bakım/uyumluluk kontrolü yap.
- interact.js — Drag, resize, gesture ve pointer etkileşimleri.
- Moveable — Seçili nesneleri taşıma, boyutlandırma, döndürme gibi görsel editör etkileşimleri.

Kullanım alanları:

- Panel/tab taşıma.
- Dashboard widget düzenleme.
- Tablo kolon sıralama.
- Rapor builder alanları.
- Workflow node taşıma.
- Dosya dropzone.
- Liste/kanban sıralama.

Bu etkileşimlerin açıldığı yüzeylerde [Foundation'daki sürükleme alternatifleri](../foundation/LOCALIZATION-AND-ACCESSIBILITY.md#55-sürükle-bırak-ve-alternatif-denetimler) uygulanır. Klavye erişimine ek olarak sürüklemeden tıklama veya dokunmayla aynı işlem yapılabilmelidir. [W3C sürükleme ölçütü](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)

---

# 7. Command palette, klavye kısayolları ve navigasyon

- **cmdk** — Command menu/palette için ilk aday; shadcn ekosisteminde kullanılır.
- kbar — React command palette ve shortcut deneyimi.
- `react-hotkeys-hook` — React bileşenleri ve kapsam bazlı klavye kısayolları.
- `tinykeys` — Küçük ve framework bağımsız shortcut yardımcı kütüphanesi.
- `hotkeys-js` — Klavye kombinasyonlarını yakalama alternatifi.
- Mousetrap — Klavye kısayolu alternatifi; bakım/uyumluluk kontrolü gerekli.
- Custom Shortcut Registry — Komut kimliği, açıklama, tuş eşlemesi, scope, permission ve çakışma politikasının merkezi kaydı.
- `nuqs` — URL search params ve URL state yönetimi için Next.js/React Router uyumlu seçenek.

Ürüne özel kısayollar açıldığında merkezî tanım, odak önceliği ve platform davranışı için [Foundation kısayol kuralları](../foundation/LOCALIZATION-AND-ACCESSIBILITY.md#53-kısayol-sistemi) esas alınır. Komut paleti ve kişisel yeniden eşleme ilgili kullanım ihtiyacına göre ele alınır.

---

# 12. Uluslararasılaştırma, yerelleştirme ve tarih/sayı/birim

## 12.1. React i18n kütüphaneleri

- **i18next + react-i18next — İlk aday.** Namespace, lazy-loaded translation, pluralization, interpolation ve framework entegrasyonu.
- FormatJS / react-intl — ICU message syntax ve Intl tabanlı React localization.
- Lingui — Message extraction ve derleme temelli i18n; küçük runtime yaklaşımı.
- next-intl — Next.js uygulamaları için localization çözümü.
- next-i18next — i18next'in Next.js entegrasyonu.
- Tolgee — Translation management ve in-context translation.
- Phrase — Ticari translation management platformu.
- Lokalise — Ticari localization management.
- Crowdin — Translation workflow ve ekip yönetimi.
- Weblate — Self-host edilebilir localization platformu.

## 12.2. Dil ve yerel format API'leri

- **ECMAScript Intl API** — `Intl.DateTimeFormat`, `Intl.NumberFormat`, `Intl.Collator`, `Intl.RelativeTimeFormat`, `Intl.ListFormat`, `Intl.PluralRules`.
- Unicode CLDR — Locale verisi ve uluslararası format kuralları.
- IANA Time Zone Database — Saat dilimi kuralları.
- ISO 4217 — Para birimi kodları.
- UCUM — Makine tarafından yorumlanabilir ölçü birimi ifadeleri.
- `@formatjs/intl-*` polyfills — Gerekli platformlarda Intl API polyfill'leri.

## 12.3. Tarih ve saat işlemleri

- date-fns — Modüler date utility.
- Day.js — Hafif date utility.
- Luxon — Date/time ve timezone işlemleri için.
- Temporal API / Temporal polyfill — Modern tarih/saat semantiği için; runtime desteğini kontrol et.
- FullCalendar — Takvim ve planlama UI'si.
- React Day Picker — Tarih seçici.
- React Aria DatePicker — Erişilebilir tarih/saat picker bileşenleri.

**Kural:** Görüntüleme için locale-aware Intl kullan; veri modelinde tarih, zaman damgası, timezone, para birimi ve unit semantiğini ayrı tut. Tarih/saat kütüphanesi, canonical veri modelinin yerine geçmez.

---

# 13. Erişilebilirlik ve kullanıcı girdisi

## 13.1. Bileşen altyapıları

- React Aria Components.
- Radix UI Primitives.
- Base UI.
- Ark UI.
- Native HTML form/input/button/select elementleri.

## 13.2. Otomatik ve manuel test araçları

- **axe-core** — Otomatik accessibility rule engine.
- `@axe-core/playwright` — Playwright senaryolarına accessibility taraması eklemek.
- jest-axe — Jest tabanlı testlerde accessibility kontrolü.
- eslint-plugin-jsx-a11y — React/JSX erişilebilirlik lint kuralları.
- Lighthouse — Performans ve accessibility audit.
- Pa11y — Otomatik accessibility test aracı.
- Storybook addon-a11y — Bileşen hikâyelerinde a11y denetimi.
- Accessibility Insights — Manuel/yarı otomatik test desteği.
- NVDA — Windows ekran okuyucu testi.
- VoiceOver — macOS/iOS ekran okuyucu testi.
- Windows Narrator — Windows ekran okuyucu testi.
- Orca — Linux ekran okuyucu testi.

**Kural:** Otomatik tarama WCAG uygunluğunu tek başına kanıtlamaz. Klavye, focus, ekran okuyucu ve gerçek kullanıcı akışları manuel doğrulanmalıdır.

---

# 17. Takvim, zaman çizelgesi ve planlama bileşenleri

- FullCalendar — Takvim ve zaman planı.
- React Big Calendar — React takvim bileşeni.
- DayPilot — Takvim/scheduler; lisans seçenekleri incelenmeli.
- Bryntum Scheduler — İleri seviye resource scheduling/timeline; ticari lisans.
- Syncfusion Scheduler — Kurumsal scheduling bileşeni.
- vis-timeline — Zaman çizelgesi ve timeline.
- d3-scale / d3-time — Özel zaman ekseni ve ölçekler.

---

# 18. Animasyon ve geçişler

- **CSS transitions / keyframes — Varsayılan tercih.** Basit hover, renk, opacity ve küçük geçişler için.
- **Motion for React** (eski Framer Motion) — Layout, gesture, presence ve daha gelişmiş UI animasyonları.
- AutoAnimate — Basit DOM değişiklik animasyonları.
- GSAP — Gelişmiş timeline ve animasyon kontrolü.
- React Spring — Fizik tabanlı animasyonlar.
- Lottie — Tasarım aracı kaynaklı JSON animasyonları.
- Rive — Etkileşimli state-machine animasyonları.
- Anime.js — Genel animasyon altyapısı.
- Magic UI / Aceternity UI — Hazır efekt ve hareketli component kaynakları; dekoratif alanlarla sınırlı ve ölçülü kullanım.

**Öneri:** Analist uygulamasında sürekli hareket eden dekoratif efektleri varsayılan yapma. Panel açma/kapatma, focus, loading, drag feedback ve grafik geçişleri gibi işlemsel animasyonları tercih et. `prefers-reduced-motion` desteğini zorunlu kabul et. Her animasyon için render, CPU/GPU, pil ve erişilebilirlik etkisini test et.

---

# 19. Tarih seçici, aralık seçici, sayı ve gelişmiş input bileşenleri

- React Aria DatePicker / DateRangePicker / NumberField / TimeField.
- React Day Picker.
- Radix / Base UI / shadcn form primitives.
- MUI X Date Pickers.
- Mantine Dates.
- Flatpickr — Framework bağımsız date picker.
- IMask — Maskeli input.
- Cleave.js — Input formatting; bakım/güncellik kontrolü.
- `react-number-format` — Sayı/para girişi formatlaması.
- `input-otp` — OTP input.
- `react-colorful` — Color picker.
- `react-select` — Gelişmiş select/combobox alternatifi.

**Kural:** UI'da formatlanmış para/sayı alanı gösterilse bile backend'e locale'e göre değişen string değil; açıkça tanımlanmış sayısal değer, para birimi ve hassasiyet metadata'sı gönderilmelidir.

---

