# Veri görünümleri, editörler ve dosya araçları

> Tooling Catalog v0.2 araştırma ve seçenek taslağı, §8–11, §16, §35–36

[Konu haritası](../PLATFORM_TOOLING_CATALOG.md#konu-haritasi) · [Göreve göre okuma](../../INDEX.md#goreve-gore-okuma)

# 8. Grafikler ve veri görselleştirme

Bu platform için tek bir grafik kütüphanesinin her ihtiyacı karşılaması beklenmemeli. Genel analitik grafik, bilimsel plot, çok büyük nokta kümeleri, özel görselleştirme ve harita ayrı ihtiyaçlardır.

## 8.1. Genel amaçlı analitik grafik kütüphaneleri

- **Apache ECharts — Ana önerilen aday.** Line, bar, area, scatter, heatmap, sankey, treemap, candlestick, graph, gauge ve çok sayıda analitik grafik; Canvas/SVG renderer seçenekleri.
- AG Charts — AG Grid ekosistemiyle entegre grafik kütüphanesi; AG Grid ile yakın entegrasyon istenirse değerlendir.
- Plotly.js — Bilimsel/teknik grafikler, 2D/3D plot ve etkileşimli görselleştirme.
- Highcharts — Geniş grafik ekosistemi ve ticari destek; ticari lisans koşulları kontrol edilmeli.
- Recharts — React odaklı, React bileşenleriyle kompozisyon.
- Nivo — React için çeşitli veri görselleştirme bileşenleri.
- Chart.js — Görece basit ve yaygın chart senaryoları.
- ApexCharts — Dashboard odaklı grafikler.
- amCharts — Zengin grafik ve harita özellikleri; lisans koşulları incelenmeli.

## 8.2. Düşük seviyeli / özel görselleştirme

- **D3.js** — SVG/Canvas/DOM tabanlı özel veri görselleştirme; yüksek kontrol, daha fazla geliştirme sorumluluğu.
- Visx — Airbnb'nin D3 primitive'lerini React ile kullanma yaklaşımı.
- Observable Plot — Bildirimsel, hızlı grafik üretimi için.
- Vega / Vega-Lite — JSON tabanlı deklaratif görselleştirme grameri.
- LayerCake — Svelte ekosisteminde grafik; React ana stack seçilirse doğrudan ana aday değil.
- ECharts Custom Series — ECharts içinde özel görsel tipler.

## 8.3. Büyük veri noktaları ve yüksek performanslı grafikler

- **uPlot** — Zaman serileri için düşük seviyeli ve hafif çizim kütüphanesi.
- LightningChart JS — Yüksek hacimli bilimsel/teknik grafikler; ticari lisans ve maliyet incelemesi gerekir.
- SciChart.js — Bilimsel/finansal yoğun görselleştirme; ticari lisans incelemesi gerekir.
- Plotly.js WebGL traces — Scatter/3D gibi WebGL destekli grafik türleri.
- ECharts Canvas renderer — Çok sayıda görsel eleman içeren grafikte değerlendirilebilir.
- deck.gl — WebGL tabanlı büyük ölçekli geospatial ve katmanlı veri görselleştirme.

## 8.4. Finansal grafikler

- Lightweight Charts — Finansal zaman serisi/candlestick grafikler için.
- Highcharts Stock — Finansal zaman serisi ve stock chart modülü; ticari lisans incelenmeli.
- SciChart.js — Teknik/finansal yüksek yoğunluklu grafiklerde.
- Plotly.js — Genel bilimsel ve finansal plot ihtiyaçlarında.
- Apache ECharts candlestick — Genel grafik altyapısını tekleştirmek istenirse.

## 8.5. Harita ve coğrafi görselleştirme

- MapLibre GL JS — Açık kaynak WebGL harita render altyapısı.
- Mapbox GL JS — Harita ve geospatial görselleştirme; kullanım/lisans/servis maliyeti kontrolü.
- OpenLayers — Gelişmiş GIS ve katmanlı harita uygulamaları.
- Leaflet — Daha hafif ve basit harita senaryoları.
- deck.gl — Büyük geospatial veri kümeleri ve WebGL katmanları.
- CesiumJS — 3D globe, terrain ve zaman tabanlı coğrafi görselleştirme.
- kepler.gl — Keşifsel geospatial veri analizi ve harita uygulamaları.

## 8.6. Ağ, ilişki ve bilimsel görselleştirme

- Cytoscape.js — Network/graph ilişki görselleştirmeleri.
- Sigma.js — Büyük ağ grafiklerinin WebGL tabanlı gösterimi.
- vis-network — Etkileşimli network graph.
- Three.js — Özel 3D görselleştirmeler.
- Babylon.js — Daha kapsamlı 3D/WebGL sahneleri.
- JSXGraph — Matematiksel geometri ve etkileşimli matematiksel şekiller.
- MathJax — Matematiksel notasyon ve LaTeX render.
- KaTeX — Hızlı matematiksel ifade render.

**Öneri:** İlk prototipte Apache ECharts ana grafik motoru olarak denenmeli. Özel görselleştirme gerektiğinde D3/Visx; bilimsel 3D veya yoğun özel plot gerektiğinde Plotly/WebGL/SciChart/LightningChart ayrı değerlendirilmelidir. Aynı dashboard'a birbirinden bağımsız 4-5 grafik motorunu gelişigüzel eklememek gerekir.

---

# 9. Data grid, tablo ve spreadsheet deneyimi

Bu kategori basit HTML tablosundan farklıdır. Kolon sabitleme, sıralama, filtre, gruplama, pivot, hücre düzenleme, sanallaştırma, clipboard ve server-side loading gibi yetenekleri kapsar.

## 9.1. Tam özellikli Data Grid

- **AG Grid Community** — Açık kaynak grid. Infinite Row Model düz bir listenin verisini sunucudan bloklar halinde alabilir.
- **AG Grid Enterprise** — Ticari paket. Server-Side Row Model sunucuda gruplama ve toplama gibi ek yetenekler sağlar. [AG Grid satır modelleri](https://www.ag-grid.com/javascript-data-grid/row-models/)
- MUI X Data Grid — MUI ekosisteminde gelişmiş React data grid; bazı gelişmiş yetenekler ücretli paketlerde.
- Handsontable — Spreadsheet benzeri tablo etkileşimi; ticari kullanım lisansı kontrol edilmeli.
- Glide Data Grid — Çok hızlı, yoğun ve özelleştirilebilir data grid; kullanım senaryosu ve lisans kontrol edilmeli.
- Syncfusion React DataGrid — Kurumsal grid alternatif; ticari/Community lisans kriterleri kontrol edilmeli.
- DevExtreme React DataGrid — Geniş grid ve kurumsal bileşen paketi; lisans kontrol edilmeli.
- Wijmo FlexGrid — Kurumsal grid alternatifi; lisans kontrol edilmeli.

## 9.2. Headless tablo altyapısı

- **TanStack Table — Önerilen esnek alternatif.** Tablo state/model/column/filter/sort yönetimini sağlar; görsel DOM ve tasarım geliştiricide kalır.
- TanStack Virtual — Büyük satır/kolon/listelerin yalnızca görünür kısmını render etmek için.
- React Virtuoso — Liste, tablo, grid ve ters liste sanallaştırma.
- react-window — Liste/grid sanallaştırma için daha düşük seviyeli seçenek.
- React Virtualized — Eski/olgun sanallaştırma seçeneklerinden; yeni proje için ihtiyaç ve bakım kontrolü.

**Önemli ayrım:** TanStack Table tek başına AG Grid gibi tam bir hazır grid değildir. TanStack Table + TanStack Virtual + kendi hücre/toolbar/editor bileşenlerinle daha fazla kontrol kazanırsın; buna karşılık grid özelliklerini daha fazla kendin geliştirirsin. TanStack dokümanı da table state/row model ile virtualizer görevlerini ayrı tanımlar.

## 9.3. Spreadsheet ve hücre hesaplama

- HyperFormula — JavaScript/TypeScript spreadsheet calculation engine; lisans ve desteklenen fonksiyon kapsamı kontrol edilmeli.
- Univer — Spreadsheet ve doküman benzeri web uygulaması altyapısı.
- Jspreadsheet — Spreadsheet UI bileşeni; lisans kontrol edilmeli.
- Luckysheet — Tarihsel örnek. Proje deposu 30 Ekim 2025'te arşivlendi ve Univer'a yönlendiriyor. [Proje deposu](https://github.com/dream-num/Luckysheet)
- SheetJS — XLS/XLSX dosyalarını okuma/yazma; topluluk ve ticari sürüm ayrımı kontrol edilmeli.
- ExcelJS — XLSX okuma/yazma ve workbook üretimi.

**Pilot için karşılaştırma önerisi.** Görüntüleme ağırlıklı ilk sipariş raporunda sunucu tarafında sayfalanan semantik HTML tablo referans olabilir. Hücre düzenleme, pivot veya yoğun klavye gezintisi gerektiğinde AG Grid ve TanStack seçenekleri aynı iş yüküyle değerlendirilebilir. Sayfalama ve sanallaştırma, klavye ve ekran okuyucu davranışıyla birlikte sınanır. Formül destekli hücreler ayrı bir gelişmiş düzenleme ihtiyacıdır. [W3C tablo deseni](https://www.w3.org/WAI/ARIA/apg/patterns/table/) · [AG Grid erişilebilirlik rehberi](https://www.ag-grid.com/javascript-data-grid/accessibility/)

---

# 10. Kod, formül, SQL ve zengin metin editörleri

## 10.1. Kod ve sorgu editörleri

- **Monaco Editor — İlk aday.** VS Code editör altyapısı; SQL, Python, JSON veya özel DSL editörü oluşturmak için.
- CodeMirror 6 — Modüler, özelleştirilebilir ve web için daha hafif editör alternatifi.
- Ace Editor — Browser code editor alternatifi; yeni projede Monaco/CodeMirror ile karşılaştırılmalı.
- Sandpack — Browser içinde kod örneği/editör ve önizleme senaryoları.
- StackBlitz WebContainers — Tarayıcıda Node.js tabanlı geliştirme ortamı gibi daha ileri senaryolar.

## 10.2. SQL ve sorgu editörleri için ekler

- Monaco + SQL language service/parser — Editör altyapısı ve syntax.
- CodeMirror SQL language package — CodeMirror ile SQL editörü.
- `sql-formatter` — SQL biçimlendirme.
- `node-sql-parser` — SQL parse/AST ve analiz; dialect desteği test edilmeli.
- `pgsql-ast-parser` — PostgreSQL SQL parser senaryoları.
- `@monaco-editor/react` — React uygulamasında Monaco entegrasyonu.

## 10.3. Formül editörü ve matematik ifade motoru

- **math.js — İfade motoru adayı.** Matematiksel ifadeleri parse/compile/evaluate etme, birimler, matrisler ve fonksiyonlar.
- **HyperFormula** — Spreadsheet tarzı hücre formülü hesaplama motoru.
- expr-eval — Daha sınırlı matematiksel ifade değerlendirme alternatifi; güncellik ve güvenlik incelemesi.
- `jsep` — JavaScript expression parser; tek başına güvenli bir sandbox veya hesaplama motoru değildir.
- `expr-eval`/mathjs gibi motorlar için izin verilen fonksiyonlar, değişken scope'u, kaynak limiti ve erişim politikası ayrıca tasarlanmalıdır.
- MathLive — Matematiksel ifadeleri görsel olarak düzenlemek için.
- MathQuill — Matematiksel input/editor alternatifi; güncel bakım durumu kontrol edilmeli.
- KaTeX / MathJax — Formülün ekranda gösterimi; ifade değerlendirme motoru değildir.

**Güvenlik notu:** Kullanıcı formüllerini doğrudan `eval()` veya `new Function()` ile çalıştırma. Parser/AST tabanlı sınırlı ifade dili, izinli fonksiyonlar, zaman/bellek limitleri ve gerektiğinde izole sunucu yürütmesi kullanılmalıdır. math.js kendi dokümanlarında ifade değerlendirme güvenlik risklerini ayrıca açıklar.

## 10.4. Rich text, doküman ve not editörü

- Tiptap — ProseMirror tabanlı zengin metin editörü framework'ü.
- ProseMirror — Esnek ve düşük seviyeli yapılandırılmış rich-text editör altyapısı.
- Lexical — Meta'nın extensible text editor framework'ü.
- Slate — Özelleştirilebilir rich-text editör framework'ü.
- BlockNote — Block-based rich text editing.
- Milkdown — Markdown tabanlı WYSIWYG editör.
- MDX Editor — Markdown/MDX içerik düzenleme.

---

# 11. Form, validasyon ve filtre oluşturucular

- **React Hook Form** — Form state ve performans odaklı React form yönetimi.
- TanStack Form — Type-safe, headless form state ve validation altyapısı.
- Formik — Form yönetimi alternatifi; yeni proje için diğer adaylarla karşılaştırılmalı.
- **Zod** — TypeScript-first schema validation; API ve form şemalarını paylaşmak için.
- Valibot — Daha modüler validation alternatifi.
- ArkType — TypeScript odaklı runtime validation/type system.
- Ajv — JSON Schema doğrulama motoru.
- Yup — Schema validation alternatifi.
- React JSON Schema Form (RJSF) — JSON Schema'dan form üretmek.
- SurveyJS — Form/survey builder; lisans ve kullanım şartları kontrol edilmeli.
- Formily — Şema tabanlı dinamik form sistemi.
- React Query Builder — Kullanıcıların filtre/koşul grupları oluşturması için.
- jsep — Basit expression parsing; tam filtre/SQL güvenlik çözümü olarak görülmemeli.

Kullanım alanları:

- Veri kaynağı bağlantı formları.
- Import kolon eşleştirme.
- Gelişmiş filtre builder.
- Parametreli simülasyonlar.
- Metrik ve formül tanımlama.
- Kullanıcı/ekip yönetimi.
- Ayarlar ve profil formları.

---

# 16. Dosya yükleme, içe/dışa aktarma ve format araçları

## 16.1. Upload UI ve dosya transferi

- Uppy — Modüler dosya yükleme, resumable upload ve plugin ekosistemi.
- React Dropzone — React file drop/select davranışı.
- FilePond — File upload UI bileşeni.
- Transloadit — Yönetilen dosya işleme pipeline'ı; ticari servis.
- tus — Resumable upload protokolü ve istemci/server uygulamaları.

## 16.2. CSV / JSON / Excel

- **Papa Parse** — Browser/Node CSV parse ve stringify.
- **SheetJS** — XLS/XLSX ve spreadsheet format okuma/yazma; Community/Pro lisans ayrımını incele.
- ExcelJS — XLSX workbook okuma, yazma ve biçimlendirme.
- `csv-parse` / `csv-stringify` — Node.js CSV stream işleme.
- `fast-csv` — Node.js CSV parse/format.
- `d3-dsv` — CSV/TSV parse ve format.
- `json-2-csv` — JSON/CSV dönüşümü; veri tipleri/edge case test edilmeli.
- Ajv — JSON Schema validation.
- JSON Schema — Dosya/API veri sözleşmeleri.
- W3C CSVW metadata — Tabular data için şema/metadata yaklaşımı.

## 16.3. PDF, doküman ve sunum çıktısı

- PDF.js — Browser PDF render/viewer.
- pdf-lib — PDF oluşturma ve düzenleme.
- jsPDF — Browser PDF üretimi.
- Puppeteer — HTML'i headless Chromium ile PDF/çıktıya dönüştürme.
- Playwright — Browser tabanlı PDF ve screenshot üretim otomasyonu.
- PptxGenJS — PowerPoint üretimi.
- docx — DOCX üretimi.
- Docxtemplater — DOCX template doldurma.
- html-to-image — DOM snapshot/görsel üretimi; doğruluk ve CORS kısıtları kontrol edilmeli.
- `html2canvas` — DOM'dan canvas üretimi; karmaşık dashboardlarda sınırlamaları test edilmeli.

**Önemli:** Dosya import/export işlemini yalnızca browser kütüphanesiyle yapmak zorunlu değildir. Büyük dosyalarda server-side streaming/job yaklaşımı ve dosya boyutu sınırları gerekir. Bu katalog UI ve uygulama araçlarını listeler; yüksek hacimli dosya işleme mimarisinin yerini almaz.

---

# 35. Bilimsel görselleştirme, geospatial ve büyük veri render araçları

## 35.1. Büyük bilimsel veri ve 3D görselleştirme

- **ParaView** — Çok büyük bilimsel veri kümeleri üzerinde paralel analiz ve görselleştirme; Python, remote compute ve web visualization seçenekleri.
- **VTK** — 3D bilgisayar grafikleri, görselleştirme ve görüntü işleme kütüphanesi.
- **VisIt** — Büyük ölçekli bilimsel veri görselleştirme.
- **PyVista** — VTK üzerine Pythonic 3D mesh ve bilimsel görselleştirme.
- **Mayavi** — Python bilimsel 3D görselleştirme.
- **trame** — VTK/ParaView tabanlı bilimsel görselleştirmeyi web uygulamasına taşıma.
- **napari** — Çok boyutlu görüntü ve bilimsel görüntü analizi.

## 35.2. Büyük veri üzerinde etkileşimli grafik ve görselleştirme

- **Datashader** — Çok büyük veri noktalarını ekrana uygun raster temsile dönüştürme.
- **HoloViews / hvPlot** — Veri odaklı üst seviye görselleştirme API'leri.
- **Bokeh** — Tarayıcı tabanlı interaktif görselleştirme.
- **Panel** — Python veri uygulamaları ve dashboard.
- **Plotly Dash** — Python analitik uygulama katmanı.
- **Apache ECharts** — Web tabanlı genel analitik grafikler.
- **deck.gl** — Büyük ölçekli geospatial ve katmanlı görselleştirme.
- **CesiumJS** — 3D globe, terrain ve zaman/uzay verisi.
- **NASA WorldWind** — 3D globe ve geospatial SDK.
- **MapLibre GL JS / OpenLayers** — 2D harita ve geospatial katmanlar.

**Büyük grafik kuralı:** Milyonlarca/milyarlarca ham noktayı tarayıcıya yükleyip DOM/SVG nesnesi olarak çizmek varsayılan yaklaşım olmamalıdır. Sunucu tarafında filtre/aggregate, zaman aralığına göre seviye-of-detail, downsampling, viewport-based fetch ve gerektiğinde GPU/Canvas tabanlı render kullanılmalıdır. Görsel downsampling ile hesaplama doğruluğu birbirine karıştırılmamalı; grafik için azaltılmış temsil kullanılırken analitik sonuçlar tam doğrulukta hesaplanmalıdır.

---

# 36. Formül dili, güvenli ifade motoru ve kullanıcı tarafından tanımlanan hesaplamalar

Platformda kullanıcının formül, metrik veya simülasyon tanımlaması gerekebilir. Bu ihtiyaç “metin kutusuna kod alıp `eval` etmek” şeklinde uygulanmamalıdır.

## 36.1. İfade ve formül adayları

- **math.js** — Matematik ifadelerini parse etme ve değerlendirme; kullanılabilir fonksiyon/operatör allowlist'i ve kaynak sınırları tanımlanmalı.
- **HyperFormula** — Spreadsheet benzeri formül motoru; lisans ve ticari dağıtım şartları kontrol edilmeli.
- **CEL (Common Expression Language)** — Kısıtlı, tipli expression language; policy/iş kuralı/formül ifadeleri için aday.
- **Expr** — Go tabanlı expression evaluator; backend servisleri için aday.
- **JSON Logic** — JSON temelli kural ifadeleri; basit koşul/iş kuralı senaryoları.
- **SymPy** — Sembolik matematik; ağır/ileri matematiksel hesaplama için izole Python worker.
- **ANTLR / Chevrotain / Peggy** — Ürün alanına özel DSL grammar/parser oluşturmak için.
- **WebAssembly (WASM)** — Kontrollü ve sınırlı sandbox yürütme seçeneklerinden biri; yine de host yetkileri, bellek ve süre sınırları gerekir.

## 36.2. Güvenli yürütme ilkeleri

- Kullanıcı formülü için izin verilen fonksiyonlar, veri erişimi ve hesaplama karmaşıklığı tanımlanmalıdır.
- Formül dili ile genel amaçlı programlama dili ayrı yetki seviyeleri olmalıdır.
- `eval`, `new Function`, shell execution veya kontrolsüz Python/Node execution kullanılmamalıdır.
- Ağ erişimi varsayılan kapalı olmalı; gerekirse hostname/port bazlı allowlist uygulanmalıdır.
- CPU, bellek, süre, çıktı boyutu, paralellik ve geçici disk için limitler bulunmalıdır.
- Her hesaplamanın başlatanı, tenant/workspace kapsamı, input referansları, sürüm, durum ve sonuç artifact'i kaydedilmelidir.
- Kullanıcının kendi kodu gerekiyorsa ephemeral container/VM veya güçlü izolasyonlu ayrı runtime içinde çalıştırılmalıdır; uygulama API process'inden ayrı tutulmalıdır.

---

