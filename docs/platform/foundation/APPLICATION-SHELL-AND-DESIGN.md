# Uygulama kabuğu ve tasarım sistemi

> Foundation v0.2 inceleme taslağı, §8–8.4

[Konu haritası](../PLATFORM_FOUNDATION.md#konu-haritasi) · [Göreve göre okuma](../../INDEX.md#goreve-gore-okuma)

## 8. Frontend temel mimari gereksinimleri

Bu bölüm belirli bir UI kütüphanesini zorunlu kılmaz. shadcn/ui, Radix, React Aria, MUI veya başka bir teknoloji seçilse de aşağıdaki sınırlar korunmalıdır.

### 8.1. Uygulama kabuğu ve modüller

Frontend en az şu sorumlulukları ayrı ele almalıdır:

- **Application shell:** Kimlik doğrulama sonrası ana navigasyon, workspace seçimi ve genel uygulama çerçevesi.
- **Workspace shell:** Sekmeler, paneller, split view ve workspace düzeni.
- **Design system:** Renk/tema token'ları, tipografi, boşluk, etkileşim durumları ve temel bileşenler.
- **Internationalization layer:** Çeviri yükleme, locale değiştirme ve formatlama hizmetleri.
- **Accessibility primitives:** Odak yönetimi, klavye etkileşimi, canlı durum duyuruları ve semantik bileşen kuralları.
- **Command/shortcut registry:** Ürüne özel kısayollar açıldığında komutların merkezi tanımı. Komut paleti kendi fazında değerlendirilen bir arayüzdür.
- **Preference layer:** Kullanıcı/workspace/cihaz tercihlerinin okunması ve uygulanması.
- **Workspace state layer:** Yerleşim, açık sekmeler, paneller ve saved view durumları.
- **Server state layer:** API'den gelen veriler, cache, invalidation ve hata durumları.
- **Local interaction state:** Açık menü, geçici seçim ve kısa ömürlü etkileşim durumu.
- **Import/export UX:** Şablon kataloğu, dosya yükleme, mapping, validation, preview ve iş sonucu.

### 8.2. Durum yönetimi sınırları

- Sunucu verisi, kalıcı kullanıcı tercihi, workspace layout ve geçici component state birbirinden ayrılmalıdır.
- Aynı bilginin farklı state store'larda bağımsız kopyaları oluşturulmamalıdır.
- URL'de paylaşılabilir/yer imlenebilir durumlar (uygun izinlerle workspace/artifact/view seçimi gibi) URL state olarak tasarlanabilir.
- Hassas veri, token veya yetki bilgisi URL'ye yazılmamalıdır.
- Backend'den gelen veri ile yerel taslak ayrıştırılmalı; çakışma davranışı açık olmalıdır.
- Global state'e her UI detayı taşınmamalı; state sahipliği ve yaşam süresi belirlenmelidir.

### 8.3. Bileşen sözleşmeleri

Her ortak bileşen için aşağıdakiler tanımlanmalıdır:

- Sorumluluk ve kullanım amacı.
- Props/API ve durum modeli.
- Klavye etkileşimi ve focus davranışı.
- Ekran okuyucu isim/rol/değer davranışı.
- Loading, empty, error, disabled ve success durumları.
- Tema ve RTL davranışı.
- Responsive davranış.
- Test kapsamı.

Özel bileşenlerin erişilebilirlik davranışı yalnızca ARIA attribute ekleyerek tamamlanmış sayılmaz; gerçek klavye/focus davranışı da uygulanmalıdır.

### 8.4. Tasarım sistemi

- Renk, boşluk, tipografi, radius, elevation ve durum stilleri merkezi token'larla yönetilmelidir.
- Dark/light tema her bileşende ayrı ayrı hardcode edilmemeli; semantic token'larla çözülmelidir.
- Ürün bileşenleri ile dekoratif/animasyon bileşenleri ayrılmalıdır.
- Animasyon zorunlu değilse hareket azaltma tercihi ve performans maliyeti dikkate alınmalıdır.
- UI kütüphanesi seçimi bu belgenin gereksinimlerine göre değerlendirilmelidir; kütüphane seçimi erişilebilirlik ve performans sorumluluğunu ortadan kaldırmaz.

#### 8.4.1. Çoklu tema ve renk paleti mekanizması

**Kullanıcı kararı — 3 Aralık 2026.** Palet ailesi ile görünüm modu ayrı seçimlerdir. Her sunulan palet ailesinin açık ve koyu karşılığı bulunur; kullanıcı aynı aile içinde mod değiştirebilir. Sistem modu işletim sisteminin açık/koyu tercihini izlerken seçili aileyi korur. Koyu moda geçiş paleti genel siyah/beyaz temaya sıfırlamaz: örneğin krem ailesinin sıcak, buz gri ailesinin soğuk karakteri karşılıklarında sürer. Yüzey paleti ve vurgu rengi ayrı roller olarak tanımlanır; bütün olası renk birleşimlerinin kullanıcıya açılması gerekmez. Palet sayısı, ailelerin kesin adları, renk kodları, sunulacak birleşimler ve kütüphane seçimi açıktır. Önizlemedeki on palet teslimat sayısı veya kesin renk kararı değildir. Bu kayıt planlanan davranıştır; uygulama kabulü değildir.

- **Semantik token'lar.** Ana zemin, yükseltilmiş yüzey, ana/yardımcı metin, kenarlık, vurgu, odak, seçim, hata, uyarı, başarı ve bilgi gibi roller merkezi tanımlanır. Temel renklerden türetilen tonlar ve bileşene özel eşlemeler aynı tema sözleşmesini kullanır. Her yeni bileşenin bu rollerle ilişkisi tanımlanır.
- **Uyarı ve bildirim anlamı.** Hata/tehlike kırmızı, dikkat/uyarı sarı-kehribar, başarı yeşil ailesini kullanır; bilgi için ayrı bilgi veya nötr rol tanımlanır. Önem derecesi renk paletinden ve mesajın gösterildiği bileşenden bağımsız belirlenir. Her bildirim hata değildir; eksik verinin önem derecesi ilgili hesap veya işleme etkisine göre açıklanır. Seçili vurgu rengi bu durum rollerinin yerine geçmez. Açık/koyu geçişinde anlam korunur; okunabilirlik için ton, zemin, metin, ikon ve kenarlık birlikte uyarlanır. Durum yalnız renkle anlatılmaz; açıklayıcı metin ve gerektiğinde ikon/erişilebilir durum bildirimi sağlanır. Kesin tonlar tasarımda belirlenir. [Carbon durum renkleri](https://www.carbondesignsystem.com/building-blocks/data-visualization/color-palettes#alert-palette) · [W3C renk dışı anlam](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
- **Bütün bileşenler ve durumlar.** Uygulama kabuğu, gezinme, tablo, filtre, arama, metrik kartı, form, input, yardım alanı, tooltip, menü, yan panel, diyalog, bildirim, yüklenme göstergesi ve boş/hata/başarı ekranları etkin temayı kullanır. Hover, basılı, odaklı, seçili, devre dışı ve doğrulama durumları birlikte ele alınır. Özel geliştirilen ve sonradan eklenen bileşenler de aynı kurala tabidir.
- **Bildirimler ve açılır katmanlar.** Ana içerik dışında oluşturulan menü, diyalog, tooltip ve bildirimler etkin tema bağlamını almalıdır. Ant Design'ın statik mesaj, bildirim ve modal çağrılarında bu bağlam otomatik aktarılmayabilir. Sağlayıcının bağlama uygun API'si veya eşdeğer tema bağlantısı uygulama sırasında doğrulanır. Gömülü üçüncü taraf ekranlarının desteklediği tema seçenekleri ayrıca kontrol edilir. [Ant Design tema bağlamı](https://ant.design/docs/react/customize-theme/#basic-usage)
- **Grafik eşlemesi.** Grafik zemini, eksenler, ızgara çizgileri, etiketler, açıklamalar, tooltip'ler, seçim/vurgu durumları ve veri serileri merkezi tema rollerine bağlanır. Seri kimliğiyle renk eşlemesi korunur, tonlar temaya göre uyarlanabilir. Kategorik, sıralı ve iki yöne ayrışan ölçekler veri anlamına göre tanımlanır. Eksik veri, hata ve finansal durumların anlamı temalar arasında korunur. Grafik kütüphanesinin tema ayarları ortak sözleşmeden beslenir. [ECharts tema ve palet desteği](https://echarts.apache.org/handbook/en/concepts/style/) · [Carbon veri görselleştirme paletleri](https://www.carbondesignsystem.com/building-blocks/data-visualization/color-palettes)
- **Harita ve korunan görsel katmanlar.** Dünya/küre, ülke, şehir ve gelecekteki coğrafi modüller aynı tema sözleşmesine bağlanır. Harita zemini, sınırlar, yer adları, açıklamalar, seçim ve tooltip katmanları desteklenen çizim yeteneklerine göre uyarlanır. Veri renk ölçeği buton vurgusundan bağımsızdır; tema değişimi metrik, eşik, filtre, ölçek alanı veya veri anlamını değiştirmez. Ürün görseli, logo, bayrak, gerçek uydu görüntüsü ve ölçüm anlamı taşıyan özgün renkler tema için yeniden renklendirilmez. Desteklenmeyen üçüncü taraf katmanlar için okunabilir alternatif veya kapsam sınırı açıklanır. Ayrıntı: [görselleştirme tema sözleşmesi](../../discovery/SCIENTIFIC-INTERACTION-AND-RENDERING.md#82-grafik-ve-haritalarda-tema-sözleşmesi).
- **Erişilebilirlik ve tercih.** Her sunulan palet birleşimi §5'teki erişilebilirlik kurallarıyla değerlendirilir. Durumlar metin veya ikon gibi ek göstergelerle anlatılır. Metin kontrastı WCAG AA kapsamında normal metinde en az 4,5:1, büyük metinde en az 3:1 olmalıdır. Tema tercihi §3.2'deki kapsam ve önceliğe göre saklanır. Tema değişiminde açık çalışma, taslak, filtre, sıralama, klavye odağı ve finansal hesaplama bağlamı korunur. [W3C metin kontrastı](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

**Uygulama sırasında kabul örneği.** Temsilî bir raporda tablo, grafik, filtre menüsü, düzenlenmekte olan form, yardım paneli, bildirim ve diyalog üzerinden tema geçişi kontrol edilir. Metin, veri serileri, odak, hata ve yüklenme durumları her desteklenen temada okunabilir olmalıdır. Ana içerik dışında açılan katmanların da aynı temayı aldığı doğrulanır. Her sunulan ailede açık/koyu/sistem geçişi, durum anlamı, grafik serileri ve harita katmanları [görselleştirme kabul örnekleriyle](../../discovery/SCIENTIFIC-INTERACTION-AND-RENDERING.md#82-grafik-ve-haritalarda-tema-sözleşmesi) birlikte sınanır. Yeni bileşen ve renderer bu kapsam eşlemesi olmadan tema kabulünü tamamlamış sayılmaz. İzlenebilirlik: [UX-011](FEATURE-IMPACT-RECORDS.md#137-uiux-mekanizmalarının-etki-kayıtları). Bu kontroller uygulama aşamasında yapılacaktır; henüz çalıştırılmamıştır.

**Resmî araştırma referansları.** Aşağıdaki kaynaklar mekanizma ve uygulama seçeneklerini gösterir.

| Kaynak | İncelenecek olanak |
|---|---|
| [Linear tema altyapısı](https://linear.app/now/styling-linear-for-the-future-stylex) | Temel renk, vurgu ve kontrasttan türetilen renkler ile yüzeye göre tema kapsamı. |
| [Ant Design tema özelleştirme](https://ant.design/docs/react/customize-theme/) | Temel, türetilmiş ve anlamlandırılmış token'lar, algoritmalar ve dinamik tema değişimi. |
| [Radix Themes renk sistemi](https://www.radix-ui.com/themes/docs/theme/color) · [Canlı örnekler](https://www.radix-ui.com/themes/playground) | Açık/koyu renk ölçekleri; vurgu, gri renk ailesi ve panel zemininin birlikte ayarlanması. |
| [Material UI tema değişkenleri](https://mui.com/material-ui/customization/css-theme-variables/overview/) | Açık/koyu dışındaki renk şemaları ve özel bileşenlerde ortak CSS tema değişkenleri. |

Hazır tema ailelerinin sayısı, serbest renk düzenleyicisinin kapsamı ve grafik paletlerinin kesin eşlemeleri tasarım ve erişilebilirlik değerlendirmesinde netleştirilecektir. Radix renk sistemi, Carbon görselleştirme/durum paletleri ve W3C renk dışı anlam kaynakları 3 Aralık 2026’da yeniden kontrol edildi. Bunlar mekanizma referansıdır; projedeki kesin renkleri, palet sayısını veya kütüphane seçimini belirlemez.

#### 8.4.2. Inter ve kişisel yazı boyutu

**Kullanıcı kararı — 3 Aralık 2026.** Uygulama panelinin font ailesi **Inter** olarak seçildi. Kullanıcı ayarlarında yalnızca **Küçük, Standart, Büyük** yazı boyutu seçenekleri sunulur; varsayılan **Standart** olur. Font ailesi seçimi, serbest piksel girişi, kaydırıcı veya bileşen başına ayrı boyut ayarı bu özelliğin kapsamına dahil değildir. Bu kayıt planlanan ürün davranışıdır; uygulanmış veya test edilmiş arayüz kanıtı değildir.

- **Kişisel kapsam ve kalıcılık.** Seçim §2.3’teki kullanıcı tercihleri kapsamında saklanır. İşletme, satış kanalı, ortak çalışma alanı veya başka kullanıcının ayarını değiştirmez. Tercih bulunmadığında Standart uygulanır; kullanıcı Standart’ı seçerek varsayılana dönebilir. Paylaşılan görünüm ve şablon alıcının yazı boyutunu değiştirmez.
- **Mobil, tablet ve masaüstü.** Ortak metin rolleri ve tipografi token’ları kullanılabilir alana göre uyarlanır; kullanıcının seçimi bu uyarlamayla birlikte uygulanır. Ekran daraldığında tercih sıfırlanmaz veya bütün yazılar sığdırmak için küçültülmez. Başlık, menü, tablo, form, buton, yardım, grafik etiketi, bildirim ve açılır katmanlar aynı sözleşmeyi kullanır. Yeni ve özel bileşenler de bu sözleşmeye bağlanır.
- **Boyut ve yoğunluk ayrımı.** Metin boyutu seçimi rahat/kompakt yerleşim seçimi değildir; varsa yoğunluk ayarı ayrı yönetilir. Bileşenler, satır aralıkları ve yerleşim etkin metne uyum sağlar. Büyük seçeneğinde metinler veya işlemler kesilmez, üst üste binmez ve erişilemez olmaz. Küçük seçeneği de okunabilirlik ve kontrast kabulünü karşılamalıdır.
- **Tasarımda belirlenecekler.** Her metin rolünün kesin boyutu, ağırlığı, satır aralığı, üç seçeneğin ölçeği ve ekran genişliğine göre geçişleri tasarım sırasında belirlenir. Bu aşamada kesin piksel/rem değerleri veya artış yüzdeleri onaylanmaz. Kullanıcının tarayıcı yakınlaştırması ve erişilebilir metin büyütmesi korunur; üç seçenek bunların yerine geçmez.

**Geliştirmede kabul örnekleri — henüz çalıştırılmadı.** İlk kullanımda Standart açılması; seçimin kaydedilip yeniden açılışta korunması; iki kullanıcının tercihlerinin ve paylaşılan görünümün birbirini değiştirmemesi sınanır. Her seçenek mobil, tablet ve masaüstü yerleşimlerinde; uzun Türkçe metin, finansal rakam, tablo, grafik etiketi, form ve diyalog örnekleriyle kontrol edilir. Klavyeyle seçim, ekran okuyucuyla seçili değerin anlaşılması ve §5.4 kapsamındaki zoom/reflow kontrolleri aynı kabule dahildir. İzlenebilirlik: [UX-010](FEATURE-IMPACT-RECORDS.md#137-uiux-mekanizmalarının-etki-kayıtları).

**Resmî dayanaklar.** [Inter ailesi ve özellikleri](https://rsms.me/inter/) fontun resmî kaynağıdır. [Linear tercihleri](https://linear.app/docs/account-preferences#interface-and-theme) kullanıcıya yazı boyutu ayarı sunan ürün örneğidir; bizim üç seçeneğimizin adı veya ölçüleri Linear’a atfedilmez. [W3C metin büyütme](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) ve [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) erişilebilirlik doğrulamasına dayanak olur. Bu kaynaklar önceki araştırmada 3 Aralık 2026’da kontrol edildi; ürün ölçüleri için test sonucu değildir.

