# Listeler, görünümler ve dosya işlemleri

> Foundation v0.2 inceleme taslağı, §6.5, §7, §8.5–8.11

[Konu haritası](../PLATFORM_FOUNDATION.md#konu-haritasi) · [Göreve göre okuma](../../INDEX.md#goreve-gore-okuma)

## Kaydedilen çalışma görünümü

### 6.5. Kaydedilmiş filtre, sütun düzeni ve görünüm

| Kaydedilen öğe | Açıldığında uygulanan ayarlar |
|---|---|
| Adlandırılmış filtre | Alan, operatör, değer ve koşulların birleşimi. Mevcut sütun düzeni ve sıralama korunur. |
| Adlandırılmış sütun ve metrik düzeni | Görünür alanlar, bunların sırası ve ekranın desteklediği sunum tercihleri. Hazır ve özel metrikler tanım referansıyla eklenir. Etkin filtreler çalışmaya devam eder. |
| Kaydedilmiş görünüm | Arama, filtreler, dönem, sütun ve metrik düzeni ile sıralamanın birlikte geri yüklenmesi. Göreli dönem açılışta raporlama saat dilimine göre çözülür, sabit dönem sınırlarını korur. |

- Etkin ekran durumu ile adlandırılmış kayıt ayrı tutulur. Kullanıcı kayıtlı öğeyi yeniden uygulayabilir, düzenleme yetkisiyle güncelleyebilir veya yeni adla kopyalayabilir. Ekip kaydı, yetkili kullanıcı o kaydı açıkça güncellediğinde yeni sürüm alır.
- Kalıcı kayıtlar sahiplik, paylaşım kapsamı, ekran/veri kümesi türü, şema sürümü ve ilgili bağımlılıkları taşır. Alan referansları çevrilen etiketlerden bağımsız kalır. Bir metrik kaydı, görünümden bağımsız bir tanımdır. [Özel metrik ve formül kuralları](../../discovery/METRIC-MATRIX-EXPERIENCE.md#11-özel-metrik-ve-matris-atölyesi)
- Filtre, sütun ve metrik düzeni, metrik tanımı ve tam görünüm uygun yetkiyle ayrı ayrı paylaşılabilir. Bağlantı üzerinden açma, kopyalama ve düzenleme sırasında alıcının güncel işletme üyeliği, işlem izni, kanal ve alan erişimi doğrulanır. Kopya kendi sahibi ve revizyon geçmişiyle saklanır. [İşlem ve kanal yetkileri](WORKSPACE-AND-ACCESS.md#2-kullanıcı-organizasyon-ve-çalışma-alanı-modeli) · [Linear paylaşım örneği](https://linear.app/docs/custom-views)

---

## 7. Veri içe aktarma, dışa aktarma ve şablon sözleşmeleri

İçe/dışa aktarma, dosya yükleme butonundan ibaret değildir. Kullanıcının verisini platformun beklediği yapıya güvenli ve anlaşılır biçimde dönüştüren, sürümlü bir iş akışı olmalıdır.

### 7.1. Şablon kataloğu

- **MUST:** Platformun desteklediği her içe aktarma türü için indirilebilir, sürümlü bir örnek şablon bulunmalıdır.
- **MUST:** Kullanıcı önce boş şablonu veya örnek satır içeren test şablonunu indirebilmeli; kendi verisini bu yapıya uyarlayıp yükleyebilmelidir.
- **MUST:** Şablon yalnızca kolon başlıklarından oluşmamalıdır. Alan açıklaması, veri tipi, zorunluluk, izin verilen değerler, birim, para birimi, tarih formatı ve örnek değer gibi metadata içermelidir.
- **MUST:** Şablon bir `schemaId` ve `schemaVersion` taşımalıdır.
- **SHOULD:** Şablon paketi şu unsurları içerebilir: örnek dosya, alan sözlüğü, şema tanımı, kısa kullanım yönergesi ve sürüm notları.
- **MUST:** Eski şablonların davranışı tanımlanmalıdır: desteklenen eski sürümler, migration veya kullanıcıdan yeni şablona geçiş isteme.

Örnek senaryo: Kullanıcı bir gider tablosu veya maliyet simülasyonu oluşturmak ister. Önce platformdan `cost-simulation` şablonunu indirir; kolonları, örnek değerleri ve birim/para birimi kurallarını inceler. Kendi dosyasını bu sözleşmeye göre düzenler ve içe aktarma sihirbazında doğrulayıp ön izlemesini görür.

Mevcut kayıtları düzenlemek için şablon sunulan ekranlarda, [dışa aktarma kapsamı](#75-dışa-aktarma) kullanılarak filtreye uyan veya seçilen yetkili kayıtlar şablona alınabilir. Şablon sabit kayıt kimliklerini ve seçilen işlem için gerekli sütunları korur. [Tarihli maliyet şablonu örneği](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#103-dinamik-dosya-şablonu-ve-geri-aktarım-sınırı)

### 7.2. İçe aktarma sihirbazı

Önerilen standart akış:

1. **Import type selection:** Kullanıcı hangi nesne/veri türünü içe aktaracağını seçer.
2. **Template download / schema help:** İlgili şablonu, örnek dosyayı ve alan açıklamalarını indirebilir.
3. **File upload:** Desteklenen format ve boyut sınırları kontrol edilir.
4. **File inspection:** Encoding, delimiter, sheet, kolonlar, başlık satırı ve temel tip tahmini incelenir.
5. **Column mapping:** Dosya kolonları platform alanlarıyla eşleştirilir; otomatik eşleşme kullanıcı tarafından doğrulanabilir.
6. **Validation:** Tip, zorunlu alan, boş değer, aralık, enum, tarih, birim, para birimi ve iş kuralı kontrolleri yapılır.
7. **Preview:** Örnek satırlar, dönüşecek değerler, uyarılar ve hatalar gösterilir.
8. **Dry run:** Mümkünse veri kalıcı hale getirilmeden işlem sonucu simüle edilir.
9. **Commit:** Kullanıcı açık onayla aktarımı başlatır.
10. **Result:** Başarılı, reddedilen ve uyarılı kayıtlar; hata dosyası ve iş kimliği sunulur.

**Kayıt kapsamı.** Mevcut kayıtları güncelleyen bir dosyada hedef, dosyadaki sabit kimliklere, şablon sürümüne ve güncel işlem/veri yetkisine göre doğrulanır. Ekrandaki aktif filtre, yüklenen dosyanın hedefini kendiliğinden değiştirmez. Önizlemede eşleşen, hatalı ve hedefi doğrulanamayan satırların sayısı ile uygulanacak değişiklikler gösterilir. Hedefi bulunamayan veya yetki kapsamı dışında kalan satırlar için ortak bir açıklama kullanılır. Tarihli maliyet gibi alanlarda değişikliğin geçerlilik aralığı ve etkilenen dönem de görünür.

### 7.3. Doğrulama ve hata raporu

- Hatalar satır, kolon/alan, hata kodu ve anlaşılır açıklama ile gösterilmelidir.
- Hata raporu indirilebilir olmalıdır; kullanıcı düzelttiği dosyayı tekrar yükleyebilmelidir.
- Tarih ve ondalık ayırıcı belirsizlikleri sessizce tahmin edilmemelidir.
- Eksik/ekstra kolon, yinelenen satır, geçersiz değer, bozuk encoding ve desteklenmeyen tipler kontrol edilmelidir.
- Otomatik dönüşüm yapılırsa önce/sonra değeri ve dönüşüm kuralı görünür olmalıdır.
- Kısmi aktarım ve tümünü reddetme davranışı veri türü bazında açıkça belirlenmelidir.
- Kullanıcı onayı olmadan aynı dosyayı tekrar yükleyince çift veri yaratılmamalı; idempotency/deduplication yaklaşımı tanımlanmalıdır.
- Uzun süren içe aktarma arka plan işi olarak çalışmalı; ilerleme, durdurma/iptal ve sonuç durumu sunulmalıdır.

### 7.4. Şema ve dosya formatı yönetimi

- Veri şemaları merkezi olarak tanımlanmalı ve sürümlenmelidir.
- JSON tabanlı nesne şemalarında JSON Schema 2020-12 veya proje tarafından seçilen açıkça sürümlenmiş bir şema standardı kullanılmalıdır.
- CSV için delimiter, quote/escape, newline, encoding, header, null temsili ve decimal/date yorumlama kuralları tanımlanmalıdır. CSV uygulamalarının farklı yorumları olabileceğinden yalnızca `.csv` uzantısına güvenilmemelidir.
- CSV dosyalarıyla şema/metadata taşınması gerekiyorsa W3C CSV on the Web (CSVW) metadata yaklaşımı değerlendirilebilir.
- XLSX, JSON, CSV ve daha ileri aşamada Parquet gibi formatların hangi veri türlerinde destekleneceği ayrı bir format matrisiyle belgelenmelidir.
- Formül veya makro içeren dosyalar güvenli biçimde ele alınmalıdır. Kullanıcı dosyasındaki makro/kod otomatik çalıştırılmamalıdır.
- Dosya tipi, gerçek içerik, boyut, arşiv açma limiti ve zararlı içerik kontrolleri uygulanmalıdır.

### 7.5. Dışa aktarma

- Kullanıcı yalnızca yetkili olduğu veri ve artifact'leri dışa aktarabilmelidir.
- Liste üzerinden dışa aktarım açıldığında **Tüm yetkili kayıtlar**, aktif arama veya filtre varsa **Arama ve filtreyle eşleşenler**, kayıt seçildiyse **Seçilen kayıtlar** ayrı kapsam seçenekleridir. Filtreli kapsam, bütün sayfalarda eşleşen yetkili kayıtları kapsar. Seçilen kapsamın özeti, etkin koşullar ve biliniyorsa kayıt sayısı onaydan önce gösterilir. Tam sayım sürüyorsa bu durum açıkça belirtilir.
- Kayıt kapsamı, dosya biçimi ve sütun seçimi ayrı denetimlerdir. Kullanıcı dosyanın içereceği sütunları, sütun sırasını ve kayıtlara uygulanacak sıralamayı onaydan önce görür. Gizli sütunlara ilişkin etkin filtreler, seçilen kayıt kapsamının parçası olarak kalır. Filtreli kapsam sıfır kayıt döndürdüğünde bu kapsamdaki aktarım başlatılamaz. Tüm kayıtları aktarmak için kullanıcının kapsamı açıkça değiştirmesi gerekir.
- Liste, sonuç sayısı ve filtreli dosya aynı arama/filtre tanımını ve veri erişim kurallarını kullanır. Dışa aktarma işi, onaylanan kapsam, koşullar, sıralama, sütunlar ve kullanılan metrik sürümleriyle başlatılır. Liste daha sonra değişse de işin kapsamı korunur. Bir veri kesiti kullanılıyorsa zamanı veya sürümü izlenir. İş çalıştırılırken ve dosya indirilirken ilgili erişim ayrıca doğrulanır.
- Export çıktısı mümkün olduğu ölçüde şema sürümü, alan adları, veri tipleri, birimler, para birimi, zaman dilimi, filtreler ve üretim zamanı gibi metadata taşımalıdır.
- Dışa aktarma, yalnızca ekranda görünen yerelleştirilmiş metinlerin dökümü olmamalıdır; makine tarafından yeniden içe alınabilir format ayrıca sağlanmalıdır.
- Büyük dışa aktarmalar arka plan işi olarak yürütülmeli; durum, iptal, indirme süresi ve dosya saklama/sona erme politikası gösterilmelidir.
- Kullanıcının dışa aktardığı dosya hassas veri içerebileceği için erişim bağlantıları süreli ve yetki kontrollü olmalıdır.
- Dışa/içe aktarma round-trip testi yapılmalıdır: desteklenen bir nesne dışa aktarılıp tekrar içe alındığında tanımlanmış anlamlı alanlar korunmalıdır.

### 7.6. Filtre, sütun düzeni, metrik ve görünüm şablonlarının aktarımı

- **Şablon içeriği.** Kullanıcı yetkisi dahilinde tek bir filtreyi, sütun ve metrik düzenini, özel metrik tanımını veya birleşik görünümü indirebilir. Şablon türü, şema sürümü, uyumlu ekran/veri kümesi, kararlı alan ve metrik referansları ile gereken parametreler tanımlanır. Paket içeriği tanım ve paylaşılabilir bağımlılıklarla sınırlıdır. Veri sonucu §7.5 kapsamında aktarılır. Kaynak kayıtları, erişim bilgileri, gizli model ayrıntıları ve yetkiler hedefe taşınmaz. Hassas arama metinleri, alan değerleri ve formül sabitleri çıkış önizlemesinde denetlenir. Uygun değerler hedefte doldurulacak parametreye dönüştürülebilir.
- **İçe aktarma.** Sistem şablon sürümünü, hedef ekranı, alanların anlam ve tipini, gerekli metrik sürümlerini ve alıcının yetkilerini doğrular. Önizleme eşleşmeleri ve çözüm gerektiren bağımlılıkları gösterir. Gerekli bir filtre koşulu veya hesaplama girdisi çözülemezse görünüm taslak kalır. Kullanıcı koşulu eşleştirir veya değiştirilmiş kapsamı açıkça onaylar. Yetki kapsamı dışındaki alanların değerleri açıklama sırasında açığa çıkmaz. Onaylanan içe aktarım hedefte yeni bir kopya olarak kaydedilir ve hedefin kendi yetkili verisiyle çalışır.
- **Kabul örneği.** İkinci bir yetkili kullanıcı, kanal filtresi, sütun sırası ve bir özel metrik içeren şablonu yükler. Önizlemede kanal parametresini kendi bağlamındaki geçerli kanala eşler ve düzeni kaydeder. Aynı dosya eksik alan veya metrik sürümüyle açıldığında ilgili bağımlılık görünür ve filtreli görünüm çalıştırılmadan önce çözümlenir. Fiziksel dosya biçimi ve işletmeler arası şablon paylaşım politikası açık kalır. [GA4 yapılandırma kopyalama](https://support.google.com/analytics/answer/15401228?hl=en) · [Power BI şablonları](https://learn.microsoft.com/en-us/power-bi/create-reports/desktop-templates)

---

## Liste ve görünüm davranışları

### 8.5. Liste araması, filtre ve sonuç durumları

**Arama ve filtre görevleri.** Liste araması, ekran için tanımlanan ve kullanıcının erişebildiği alanlarda kayıt arar. Yerelleştirilmiş erişilebilir ad ve varsa örnek giriş metni, aranan alanları doğru yansıtır. Örneğin Ürünler ekranı “Ürün adı veya SKU ile ara”, Siparişler ekranı “Sipariş numarası ile ara” ifadesini bu alanları desteklediğinde kullanabilir. Filtre menüsünün araması, kullanılabilir filtre alanlarını ve desteklenen değerleri buldurur. Arama terimi ve uygulanan filtreler aynı liste kapsamına işler. Etkin koşullar alan, operatör ve değer olarak okunabilir, ayrı ayrı düzenlenebilir veya kaldırılabilir. Kullanıcı aramayı ve filtreleri bağımsız temizleyebilir.

**Alan, operatör ve değer.** Sunucuda doğrulanan ortak filtre tanımı, alan tipine göre izinli operatörleri ve değerleri belirler. Örneğin kategori aramalı çoklu seçim, stok sayısal karşılaştırma, tarih başlangıç ve bitiş denetimleri kullanabilir. Rapor dönemini belirleyen tarih filtresi §4.3'teki raporlama saat dilimi kuralına uyar. Birden fazla değer veya koşulun nasıl birleştiği kullanıcıya anlaşılır olmalıdır. İç içe VE/VEYA grupları gerektiğinde aynı filtre tanımıyla değerlendirilebilir.

**Sonuç durumları.** Filtre menüsünde alan veya değer eşleşmemesi, listede hiç kayıt bulunmaması, yüklenme, veri eksikliği ve sorgu/erişim hatası ayrı durumlardır. Menü boşsa kullanıcı filtre aramasını temizleyebilir. Liste boşsa etkin aramayı veya bir koşulu değiştirip tekrar deneyebilir. Hata durumunda ilgili neden ve mümkün eylem gösterilir. Doğrulanmış sıfır eşleşme, erişilemeyen veya henüz sonucu gelmemiş veri için kullanılmaz.

**Etkileşim ve erişilebilirlik.** Filtre düğmesi ve menü denetimleri ortak tasarım sistemi token'larını ve etiketli ikonları kullanır. Menü açıldığında odak ilk anlamlı denetime (alan araması varsa aramaya) geçer. Klavyeyle seçilip kapatılabilir ve `Esc` ile odağı açan denetime döndürür. Sonuç durumu ve sayı değişikliği, odağı taşımadan duyurulur. Açılış geçişi kullanılıyorsa hareket azaltma tercihine uyulur.

**Kabul örneği.** Örnek bir maliyet listesinde kullanıcı **Keten** araması ve **Maliyet durumu = Eksik** koşuluyla **1 kayıt** bulur. Filtreli dışa aktarımda aynı koşulları ve kapsamı görür. Filtre menüsünde bulunmayan bir alanı aramak, listeye yeni koşul uygulamaz. Listede aramayı eşleşmeyen bir değere çevirmek ise etkin filtreyi görünür tutar ve boş sonuç ekranını gösterir. [Dosya kapsamı](#75-dışa-aktarma) · [Ölçüm ve yük senaryoları](../PERFORMANCE_ENGINEERING_STANDARD.md#41-filtre-ve-dosya-aktarma-ölçümleri)

### 8.6. Sütun görünürlüğü ve kayıt sıralaması

- **Ortak alan sözleşmesi.** Her ekran, alanın kararlı kimliğini, yerelleştirilmiş adını, veri tipini ve ilgili bağlamda aranabilir, filtrelenebilir, sıralanabilir, gösterilebilir veya dışa aktarılabilir olmasını tanımlar. Gerekli erişim ve hesaplama düzeyi sunucuda doğrulanır. Sütun düzeni görünür alanları ve sunum sırasını belirler. Bir sütun gizlendiğinde o alandaki etkin filtre ve sıralama görünümün parçası olarak kalır.
- **Temel sıralama.** Uygun sütunların başlıkları hızlı artan/azalan sıralama sağlar. Kullanıcı etkin ölçütü ve yönü, alan görünür sütunlar arasında olmasa da sıralama denetiminden görebilir ve değiştirebilir. Sıralama yetkili sonuç kümesinin tamamı üzerinde alanın tipine göre uygulanır. Eşit değerler için sabit kayıt kimliği gibi kararlı bir ikinci anahtar kullanılır. Eksik, uygulanamaz veya hesaplanamayan değerlerin konumu alan sözleşmesinde belirtilir ve gerçek sıfır ayrı değerlendirilir.
- **Pilot kabulü.** Temsilî bir raporda kullanıcı filtreyi ve sütun düzenini adla kaydeder, tek ölçütle sıralar ve birleşik görünümü tekrar açar. Sıralama sütununu gizlediğinde etkin ölçüt, sonuç kümesi ve koşullar doğrulanır. Filtreli veri dosyası ile şablon aktarımı §7.5 ve §7.6'ya göre ayrı değerlendirilir. Çok ölçütlü ve kullanıcı tanımlı sıralama, ilk kullanım gereksinimiyle değerlendirilecek açık konulardır.

### 8.7. Ürünler ve Siparişler'de sayfalama

- **İlk sayfaya dönüş.** Yeni arama, filtre, tarih aralığı, sıralama ölçütü veya yönü uygulandığında ilk sayfa açılır. Sayfa boyutu değiştiğinde veya kaydedilmiş bir görünüm açıldığında da aynı kural uygulanır. Önceki sorgunun imleci ve sayfa geçmişi atılır. Geciken sayfa yanıtı yalnızca etkin sayfa isteğine aitse tabloyu günceller. Sayaç, etkin sorgu ve ilgili veri kesitinden gelen sayımla güncellenir. [Shopify uygulama geliştirici rehberi](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/pagination#test-the-migration)
- **Sayfa başına kayıt.** Kullanıcı etkin boyutu görür ve bu liste için sunulan boyutlardan birini seçebilir. 20, 50 ve 100 karşılaştırılabilecek örnek değerlerdir. Sunucu liste için geçerli boyutları doğrular ve üst sınırı uygular. Boyut değiştiğinde yeni imleçle ilk sayfa açılır, etkin arama, filtre ve sıralama uygulanır. Tam sonuç sayısı ve filtreli dışa aktarım bütün yetkili eşleşmelere dayanır. Tercih saklandığında §3.2 uyarınca liste bazında kişisel kapsamda tutulur. Saklanan boyut artık desteklenmiyorsa geçerli varsayılan uygulanır ve etkin boyut gösterilir. [WooCommerce sayfa boyutu örneği](https://woocommerce.com/document/managing-orders/overview-and-bulk-management/#screen-options)
- **İmleçli Önceki / Sonraki.** Sunucu, etkin arama ve filtreleri yetkili sonuç kümesinin tamamında uyguladıktan sonra kararlı sıradaki kayıt penceresini getirir. İmleç ilgili sorguya, sıralama ve yöne, sayfa boyutuna ve yetki bağlamına bağlıdır. Her istek güncel işletme ve veri erişimini yeniden doğrular. Örneğin sipariş tarihi eşit olan kayıtların sırasını sabit sipariş kimliği belirleyebilir. [Linear geliştirici API'si](https://linear.app/developers/pagination)
- **Kaydırma ve gezinme.** Sayfa boyutu, sonuç aralığı ve Önceki / Sonraki denetimleri tablonun gezinme alanında birlikte sunulur. Kısa, kaydırmasız tabloda bu alan tablonun doğal akışında son satırın ardından gelir. Uzun tabloda veya geniş sütunlar kaydırılırken denetimler, satırların sonuna veya tablonun yatay ucuna ulaşmayı gerektirmeden kullanılabilir olmalıdır. Tabloya bağlı sabit alt alan, dar ekran ve dış sayfa kaydırmasıyla birlikte değerlendirilecek bir tasarım adayıdır. Son satır, kaydırma çubuğu ve klavye odağı erişilebilir kalmalıdır. [W3C odak görünürlüğü ölçütü](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)
- **Geçiş durumu.** İlk ve son sınırda ilgili gezinme eylemi kullanılamaz. Sonuç yoksa gezinme eylemleri kapalıdır. Son kısmi sayfada gerçek gösterilen aralık kullanılır. Tam sayım bekleniyorsa bu durum ayrı belirtilir. Sayfa geçişinde yeni listenin ilk satırı görünür alana alınır. Klavye odağı anlamlı bir denetimde kalır ve ekran okuyucuya yeni sonuç aralığı duyurulur. Aynı geçiş sürerken tekrarlanan istekler tek geçiş olarak değerlendirilir. [Shopify uygulama geliştirici rehberi](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/pagination#keep-query-and-navigation-state-together)
- **Konumu koruma.** Sütunları göstermek, gizlemek veya yerlerini değiştirmek sayfayı değiştirmez. Aynı sorguda detaydan geri dönüldüğünde geçerli sayfa, kaydırma ve odak geri yüklenebilir. Geçersiz veya süresi dolmuş imleçte etkin arama, filtre ve sıralama korunarak güncel yetkiyle ilk sayfaya dönülür. Kullanıcıya neden bildirilir.
- **Canlı liste ve dosya kapsamı.** Yeni kayıt geldiğinde açık sayfa korunabilir ve kullanıcıya listeyi yenileme seçeneği sunulabilir. Stok veya durum değişimi gibi güncellemeler canlı sıralamayı değiştirebilir. Tam sonuç sayısı sayfadan bağımsız hazırlanabilir. Filtreli dışa aktarım [§7.5'teki](#75-dışa-aktarma) bütün yetkili eşleşmeleri kapsar. Liste, sayaç ve dosya tutarlılığı aynı sorgu ve veri kesitinde değerlendirilir. Toplu seçim sunulan ekranlarda, bu sayfadaki kayıtlar ve filtreye uyan tüm kayıtlar ayrı kapsamlar olarak gösterilir. [Shopify toplu seçim örneği](https://help.shopify.com/en/manual/shopify-admin/productivity-tools/bulk-actions)

Sağlayıcıdan içeri veri çeken bağlayıcı, ilgili API'nin sayfalama sözleşmesini kullanır. Örneğin ikas Admin API'si `page` ve `limit` ile çalışır ve `hasNext` döndürür. Bu sözleşme bağlayıcıya aittir. [İkas Admin API](https://builders.ikas.com/docs/admin-api/pagination-and-filtering)

**Pilot örneği.** Kullanıcı Siparişler'in sonraki bir sayfasındayken **Ödeme durumu = Ödendi** koşulunu ekler. Yeni ilk sayfa yalnızca yetkili ödenmiş siparişleri etkin sırada gösterir. İlk istek daha geç dönse bile bu liste korunur. Sayfa boyutu, derin gezinme ve büyük veri profilleri [performans taslağında](../PERFORMANCE_ENGINEERING_STANDARD.md#42-sayfalama-ve-ölçek-doğrulaması) değerlendirilir.

### 8.8. Görünüm seçenekleri

Ortak görünüm ayarları mekanizması uygulamanın ilk geliştirme aşamasında kurulur. Her sayfa, kullanıcının o ekranda yaptığı işe, veri türüne ve erişim yetkisine göre sunacağı seçenekleri tanımlar. Tablo, kart veya zaman çizelgesi gibi düzenler, satır yoğunluğu, görünür sütunlar ve gruplama değerlendirilebilecek seçeneklerdir. Hangi sayfada hangisinin açılacağı, varsayılanlar, denetimlerin yeri ve görsel tasarım ilgili sayfa tasarlanırken belirlenir.

- **Sunum ve sorgu davranışı.** Satır yoğunluğunu veya görünür sütunları değiştirmek etkin filtreleri, sıralamayı ve sayfalı tablolardaki konumu korur. Arama, filtre ve sıralama değişiklikleri [liste kurallarına](#85-liste-araması-filtre-ve-sonuç-durumları) ve [sayfalama kurallarına](#87-ürünler-ve-siparişlerde-sayfalama) göre uygulanır. Örneğin kullanıcı ödenmiş siparişleri incelerken kompakt görünüme geçerse aynı siparişleri aynı sırada görür. Sıralamayı değiştirirse yeni sıranın ilk sayfası açılır.
- **Tercih ve kaydedilmiş görünüm.** Bir ayarın kişisel tercih veya kaydedilmiş görünüm kapsamında saklanması [tercih kapsamına](PREFERENCES-AND-RECOVERY.md#32-tercih-kapsamı-ve-öncelik) ve [kaydedilmiş görünüm kurallarına](#65-kaydedilmiş-filtre-sütun-düzeni-ve-görünüm) göre belirlenir. Kaydedilmiş bir görünüm yeniden açıldığında ayarların o ekran ve güncel erişim kapsamıyla uyumu kontrol edilir.

#### Pano ve zaman çizelgesi yaklaşımları

- **Pano.** Gruplama, kartta görünen alanlar, gizlenen gruplar ve gerekiyorsa ikinci gruplama katmanı ekranın veri sözleşmesine göre değerlendirilir. Görünüm değişiminde etkin sorgu kapsamı korunur. Kart taşımanın kişisel sıra, uygulama içi durum veya sağlayıcıya yazma anlamlarından hangisini taşıdığı işlem bazında belirlenir. Klavye ve menü alternatifi, yetki, başarısız işlem ve geri alma davranışı tanımlanır. Linear, liste/pano arasında ilişkili sıralama, gruplama ve klavye işlemleri için referanstır. [Linear Board layout](https://linear.app/docs/board-layout)
- **Zaman çizelgesi.** Tarih aralığı, zaman ölçeği, olay kimliği, gruplama ve gösterilen ilişkiler veri anlamına göre seçilir. Gerçekleşen olay, plan ve varsayımsal senaryo görünür biçimde ayırt edilir. Zaman üzerinde birlikte görünmek nedensel ilişki kanıtı oluşturmaz. Tarihleri sürükleyerek düzenleme sunulursa değiştirilebilir alanlar ve izinler ayrıca tanımlanır. Linear'ın proje dönemleri, kilometre taşları ve bağımlılıkları bir kullanım referansıdır. [Linear Timeline](https://linear.app/docs/timeline)

Bu yaklaşımların çalışma alanı örnekleri [ilgili deneyim belgesinde](../../discovery/UNIFIED-WORKSPACE-EXPERIENCE.md#131-pano-zaman-çizelgesi-ve-editör-araştırma-adayları) tutulur. Sayfa eşleştirmeleri, görsel tasarım, açılış sırası ve kütüphane seçimi açıktır.

#### Tasarım ve uygulama referansları

| Kaynak | İncelenecek yaklaşım |
|---|---|
| [Linear · Display Options](https://linear.app/docs/display-options) | İş takibinde düzen, gruplama ve gösterilen alanların etkin görünümün türüne göre değişmesi. |
| [Notion · Database views](https://www.notion.com/help/views-filters-and-sorts) | Aynı kayıt kümesinin farklı görünümlerinde düzen, alan görünürlüğü ve kayıt detayının açılış biçiminin ayarlanması. |
| [Microsoft Power BI · Personalize visuals](https://learn.microsoft.com/power-bi/create-reports/power-bi-personalize-visuals) | Raporu hazırlayanın kişiselleştirmeyi sayfa veya görsel düzeyinde açması ve okuyucunun izin verilen görseli kendi kullanımı için değiştirmesi. |
| [SAP Fiori · Table Personalization](https://www.sap.com/design-system/fiori-design-web/v1-148/foundations/best-practices/ui-elements/tables/overview-table-personalization) | Kurumsal tablolarda basit sıralama ve gruplama ile daha kapsamlı sütun ve filtre düzenleme akışlarının kullanım ihtiyacına göre sunulması. |
| [Adobe Spectrum · Table](https://spectrum.adobe.com/web/rsp/components/table) | Tablo yoğunluğunun satır içi boşluk üzerinden ayarlanması. Kompakt ve ferah düzenlerin tablo örnekleriyle incelenmesi. |
| [PatternFly · Toolbar](https://www.patternfly.org/components/toolbar/design-guidelines/) | Altyapı panellerinde ekran daraldığında bazı filtrelerin açılır bir denetime, ikincil işlemlerin menüye taşınması. |
| [Fanny Vassilatos ve Ceara Crawshaw · Data Table Design UX Patterns](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables) | Tasarımcı örnekleri üzerinden yoğunluk seçimi, sütun işlemleri ve tablo odağını koruyan yan detay paneli. |

Bu örneklerden sayfanın görevine uygun parçalar seçilebilir. Erişilebilirlik ve veri yükü, sayfaya özel bileşenler de dahil olmak üzere tasarım değerlendirmesine girer. Görsel tasarım ve kütüphane seçimi açıktır.

### 8.9. Genel arama, görünüm içi arama ve hızlı erişim

- **Görünür kapsam.** Genel arama, açık listenin araması ve filtre menüsündeki alan/değer araması kendi kapsamını kullanıcıya belirtir. Genel aramanın etkin işletme, çalışma alanı ve kayıt türleri ürün tasarımı sırasında tanımlanır. Liste araması [§8.5'teki](#85-liste-araması-filtre-ve-sonuç-durumları) etkin sorguya uygulanır. Komut bulma ve hızlı kayıt açma aynı arayüzde sunulursa sonuç türü ve yapılacak işlem anlaşılır olur.
- **Sonuç ve yetki.** Sunucu, sonuçları ve sayımları güncel üyelik, işletme, kanal, nesne ve alan erişimiyle sınırlar. Öneri, önizleme, eşleşme vurgusu ve yakın geçmiş kayıtları da bu sınırlara uyar. Geçmiş bir sonuca tıklamak erişimi yeniden doğrular.
- **Arama davranışı.** Kimlik, ad, açıklama veya diğer alanlarda hangi eşleşmelerin desteklendiği kayıt türüne göre belirtilir. Sonuç sırası, filtrelerle ilişki, yüklenme, boş sonuç, hata ve varsa gösterim sınırı açık olmalıdır. Kısayollar §5'teki merkezi komut ve bağlam kurallarıyla belirlenir.
- **Resmî örnek.** Linear çalışma alanı araması, görünüm içi arama, hızlı kayıt bulma, yakın geçmiş ve filtrelerle daraltma için ayrı davranışlar belgeliyor. Bunların projedeki aranan alanları, kısayolları ve sonuç sınırları uygulama tasarımında belirlenecektir. [Linear Search](https://linear.app/docs/search)

### 8.10. Zengin metin düzenleme yaklaşımı

Rapor açıklamaları, analiz notları ve metrik açıklamaları için zengin metin düzenleme araştırılır. Linear'ın metin seçimine bağlı araç çubuğu, Markdown girişi ve `/` komutları etkileşim referanslarıdır. Hangi alanın hangi araçları sunacağı, kayıt biçimi ve kütüphane seçimi açıktır. [Linear Editor](https://linear.app/docs/editor)

Editör ilgili nesneye ve sürüme bağlanır. Kaydetme, taslak kurtarma, geri alma, odak ve kısayol davranışları §5 ve §6'ya uyar. Bağlantı, ek dosya, yapıştırılan içerik ve önizlemeler erişim ve güvenli içerik işleme kontrollerinden geçer. Eşzamanlı düzenleme açılırsa mevcut çakışma ve sürüm kuralları uygulanır. Zengin metin açıklaması, maliyet tablosu ve hesaplanan formül kendi veri tipleri ve doğrulama sözleşmeleriyle işlenir. [Çalışma alanı araştırma örnekleri](../../discovery/UNIFIED-WORKSPACE-EXPERIENCE.md#131-pano-zaman-çizelgesi-ve-editör-araştırma-adayları) · [Özel metrik ve formül kuralları](../../discovery/METRIC-MATRIX-EXPERIENCE.md#11-özel-metrik-ve-matris-atölyesi)

### 8.11. Bağlamı koruyan detay ve toplu işlem yaklaşımları

**Yan detay paneli.** Bir satırdan detay açıldığında etkin işletme, kanal, arama, filtre, sıralama ve liste konumu korunur. Panelde incelenen kaydın kimliği görünür olur. Kapatma, detaydan geri dönme, klavye odağı ve kaydedilmemiş taslak davranışları §5–6 ile birlikte tanımlanır. Dar ekranda eşdeğer detay akışı değerlendirilir. PatternFly'ın ana içerik ile detayın birlikte sunulduğu yaklaşımı referanstır. Sayfa yerleşimi ve panel biçimi açıktır. [PatternFly Drawer](https://www.patternfly.org/components/drawer/design-guidelines/)

**Toplu seçim ve düzenleme.** Tekil kayıtlar, sayfadaki kayıtlar ve filtreyle eşleşen tüm kayıtlar açık kapsamlar olarak sunulur. Filtre veya yetki değişince önceki seçimin geçerliliği yeniden değerlendirilir. Uygulama öncesi seçilen kapsam ve yapılacak değişiklik gösterilir. Finansal maliyet değişiklikleri [mevcut önizleme ve yayınlama akışını](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#102-ürün-maliyeti-için-kaynak-gerçeği-ve-editörün-sınırı) kullanır. Hatalar kayıt/alan bazında belirtilir. Kısmi başarıda hangi kayıtların uygulandığı, hangilerinin beklediği açık olur ve yeniden deneme aynı değişikliği çoğaltmaz. Önizlemeden sonra kaynak değişirse uygulanacak sürüm tekrar kontrol edilir. [Shopify toplu seçim](https://help.shopify.com/en/manual/shopify-admin/productivity-tools/bulk-actions) · [Shopify toplu editör](https://help.shopify.com/en/manual/shopify-admin/productivity-tools/bulk-editing)

Senaryo ve Ar-Ge girdilerinde aynı seçimi kullanma, yüzde/tutar dönüşümleri, eşit değer atama ve karışık fiyatlar [CA §6.4’te](../../discovery/CUSTOM-ANALYTICS-AND-SIMULATION.md#64-toplu-seçim-ve-senaryo-girdilerini-düzenleme) ayrıntılandırılır. UX-005 kapsamı genişler; gerçekleşen rapor veya kaynak katalog bu yolla düzenlenmez. Kesin tasarım ve kütüphane açık.

Özetten ilgili kayıtlara geçiş ve bağlı grafik etkileşimleri [metrik deneyiminde](../../discovery/METRIC-MATRIX-EXPERIENCE.md#91-analitik-etkileşim-ve-sonuç-inceleme-yaklaşımları) tanımlanır. Sayfa, tasarım ve kütüphane seçimi açıktır. İzleme bağlantıları [özellik etki kayıtlarında](FEATURE-IMPACT-RECORDS.md#137-uiux-mekanizmalarının-etki-kayıtları) tutulur.

---

