# İşletme, çalışma alanı ve erişim

> Foundation v0.2 inceleme taslağı, §2

[Konu haritası](../PLATFORM_FOUNDATION.md#konu-haritasi) · [Göreve göre okuma](../../INDEX.md#goreve-gore-okuma)

## 2. Kullanıcı, organizasyon ve çalışma alanı modeli

Bu kavramlar veri modelinde ve arayüzde birbirinden açıkça ayrılmalıdır. Birbirlerinin yerine kullanılmamalıdır.

| Kavram | Anlamı | Örnek kapsam |
|---|---|---|
| **Tenant** | Kaynakların erişim ve veri izolasyonu sınırı | Sunucu tarafında doğrulanan güvenlik bağlamı |
| **Organizasyon** | Kurumsal üyelik ve yönetim bağlamı | Ekipler, kurumsal politikalar ve birden çok tüzel kişilik |
| **İşletme / tüzel kişi** | Kayıtların ait olduğu ticari ve finansal kapsam | Satış kanalları, bağlı kaynak hesapları, giderler ve raporlama dönemi |
| **Satış kanalı** | İşletmenin satış yaptığı ortam | İkas mağazası veya ileride eklenen bir pazar yeri |
| **Kaynak bağlantısı** | Sağlayıcıdaki belirli hesaba, izinli kapsamda erişim ilişkisi | Muhasebe firma kimliği, kapsanan kanallar ve dönem |
| **User** | Sisteme giriş yapan kişi | Kişisel dil, tema ve klavye tercihleri |
| **Membership** | Kullanıcının ilgili kapsamla ilişkisi ve burada sahip olduğu yetkiler | Organizasyon üyeliği, işletme erişimi ve çalışma alanı yetkileri |
| **Workspace** | Kullanıcının bir iş veya analiz etrafında düzenlediği kalıcı çalışma bağlamı | Satış Takibi veya Aylık Finans İncelemesi |
| **Project / Artifact** | Çalışma alanında oluşturulan anlamlı iş nesnesi | Rapor, sorgu, formül, simülasyon, tablo, grafik, veri seti bağlantısı |
| **View** | Bir artifact veya veri üzerinde kaydedilmiş görünüm/konfigürasyon | Filtreler, sıralama, kolonlar, grafik ayarları |
| **Tab / Panel state** | Kullanıcının o anda açık tuttuğu çalışma yüzeyi | Açık sekmeler, aktif sekme, bölünmüş görünüm, panel boyutları |
| **Session** | Geçici aktif kullanım oturumu | Geçici seçimler, açık menüler, kısa ömürlü işlem durumu |

**Onaylı pilot kararı (D-020):** Pilot tek işletme bağlamında başlar. Tasarım, aynı kullanıcının ileride yetkili olduğu farklı şirketlere geçmesine açık kalır. Şirket geçişi, aynı işletme içindeki kanal seçiminden ayrı bir işlemdir. Birden çok şirketi kapsayan raporlar için kapsam, erişim ve finansal kurallar ayrıca belirlenir. Tenant, organizasyon, işletme ve üyelik arasındaki kesin ilişkiler ile ajans erişimi D-006 kapsamında açıktır. [Karar kaydı](../../DECISION-REGISTER.md) · [Özgün organizasyon gereksinimi](../../sources/04-uluslararasi-ticaret.md#68-global-ticari-organizasyon-ve-çok-boyutlu-işletme-yönetimi)

**Genişleme örneği:** Bir işletme bir İkas mağazasını, ileride ikinci bir satış kanalını ve bu iki kanalı kapsayan tek muhasebe hesabını bağlayabilir. Muhasebe bağlantısı işletme kapsamında bir kez yönetilir. Satış ve finans çalışma alanları yetkileri dahilinde aynı kaynakları kullanır. Kanal seçimi rapor kapsamını değiştirir. Fatura eşleştirmesi ve ortak gider dağıtımı kendi kaynak kanıtı ve finansal kuralına göre yürür. Pilotun ilk satış bağlantısı D-019'daki İkas özel uygulamasıdır. Muhasebe bağlantısı isteğe bağlıdır. [Çoklu kaynak ve finansal yeterlilik](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#5-muhasebe-bağlantısı-ortak-gider-ve-çoklu-kanal-seçimi)

### 2.1. Çalışma alanı sahipliği ve izolasyonu

- **MUST:** Tenant izolasyonu ve erişilen kaynağın işletme kapsamı sunucuda doğrulanmalıdır.
- **MUST:** Her kalıcı nesnenin sahibi ve erişim kapsamı belirlenmelidir. Kişisel tercihin, çalışma alanındaki görünümün ve işletmeye ait kaynak kaydının sahipliği ayrı değerlendirilir.
- **MUST:** API, arka plan işi, dosya indirme ve dışa aktarma dahil her erişim yolunda işlemin gerektirdiği güncel erişim kapsamı doğrulanmalıdır. Kayıtlı görünüm veya doğrudan bağlantı açıldığında ilgili veri yetkisi yeniden kontrol edilir.
- **SHOULD:** Kişisel workspace ve ekipçe paylaşılan workspace kavramları desteklenmelidir.
- **MAY:** Çalışma alanı arşivleme, yeniden açma ve kopyalama aşamalı olarak değerlendirilebilir. İşletmeler veya organizasyonlar arası taşıma için hedefteki yetkiler, veri kullanım hakkı ve bağlı kaynakların yaşam döngüsü ayrıca kararlaştırılır. Bağlantı kimlik bilgileri hedef kapsama kendiliğinden aktarılmaz.
- **MUST:** Desteklenen yaşam döngüsü işlemlerinde silme, arşivleme ve erişimi kaldırma için nesne ve dosya davranışı ayrı tanımlanmalıdır.
- **MUST:** Organizasyon, işletme verisi ve çalışma alanı üzerindeki yetkiler ayrı kapsamda değerlendirilmelidir. Pilot rol ve eylem matrisi açıktır.

#### 2.1.1. İşletme üyeliği, işlem izni ve kanal erişimi

| Yetki boyutu | Belirlediği kapsam |
|---|---|
| **İşletme üyeliği** | Kullanıcının hangi işletme bağlamına erişebildiği. Aynı kullanıcı farklı işletmelerde farklı yetkilere sahip olabilir. |
| **İşlem izni** | Kullanıcının yapabileceği işlem. Rapor görüntüleme, dışa aktarma, entegrasyon yönetimi, maliyet taslağı düzenleme ve düzeltmeyi rapora uygulama ayrı izinlerdir. Roller bu izinleri gruplayabilir. |
| **Satış kanalı erişimi** | Kanal verisi içeren işlemin uygulanabileceği izinli kanal veya kanallar. Seçili kanallara verilen erişimin yeni bir kanalı kapsaması için ayrıca yetki gerekir. |

**MUST:** Sunucu her istekte işletme üyeliğini, istenen işlem iznini ve ilgili kaynak kapsamını birlikte doğrulamalıdır. Rapor filtreleri, kayıtlı görünümler ve paylaşılan bağlantılar yalnızca yetkili veri kapsamı içinde açılır. API, dışa aktarma ve dosya indirme aynı kapsamı uygular. [Özgün rol ve izin gereksinimi (SRC-248)](../../sources/12-enterprise-guvenlik-ve-davranis.md)

**Kabul örneği — üç kanaldan birine erişim.** Bir işletmenin A, B ve C satış kanalları vardır. Kullanıcının yalnızca A kanalı için rapor görüntüleme izni vardır. Kullanıcı Genel Bakış'ta, kanal seçicisinde ve rapor toplamlarında yalnızca A'yı görür. B ve C'yi içeren sabit kapsamlı bir paylaşılan rapor açıldığında sunucu erişimi reddeder. Kullanıcıya ayrıca dışa aktarma izni verilirse dosya yalnızca A'yı kapsar. A erişimi kaldırıldığında kayıtlı görünüm ve API isteği yeni yetkiyle değerlendirilir.

Üç kanal tek muhasebe bağlantısını kullanıyorsa A görünümünde, kullanıcının ilgili finansal veriye erişim izni kapsamında, yalnızca A'ya güvenle ayrıştırılabilen gider payı gösterilir. Ayrıştırılamayan gider, ilgili kârlılık sonucunda veri eksikliği olarak belirtilir. İşletme geneli toplamlar ve B/C payları A görünümünün dışında tutulur. [Ortak gider ve kanal seçimi](../../discovery/MULTI-SOURCE-FINANCIAL-READINESS.md#5-muhasebe-bağlantısı-ortak-gider-ve-çoklu-kanal-seçimi)

### 2.2. Workspace özellikleri

**Pilot akışı:** İlk kurulumdan sonra etkin işletmeye ait hazır bir Genel Bakış açılır. Entegrasyonlar işletme bağlamında yönetilir. Kullanıcının Genel Bakış'a ulaşması için ayrıca çalışma alanı oluşturması gerekmez. Varsayılan görünüm ve pilotta kullanıma açılacak kişiselleştirme ayrıntıları ürün tasarımında doğrulanır.

Aşağıdaki yetenekler aşamalı ürün adaylarıdır. İlk sürüm kapsamı, kullanıcı ihtiyacı ve ilgili kabul örneği üzerinden seçilir:

| Özellik | Gereksinim |
|---|---|
| Multi-workspace | Kullanıcı birden fazla çalışma alanı oluşturabilmeli, aralarında geçiş yapabilmeli ve son kullandıklarını bulabilmelidir. |
| Workspace listesi | Arama, sıralama, favori, son kullanılanlar ve arşivlenmiş alanlara erişim bulunmalıdır. |
| Workspace şablonları | Tekrarlanan iş akışları için başlangıç şablonları desteklenebilmelidir. |
| Workspace kopyalama | Yetki ve veri bağlantısı kuralları korunarak bir alanın yapısı kopyalanabilmelidir. |
| Resizable panels | Kullanıcı panelleri büyütüp küçültebilmeli; minimum/maksimum boyutlar ve dar ekran davranışı tanımlanmalıdır. |
| Panel yerleşimi | Panel açma, kapatma, taşıma, sabitleme ve varsayılana dönme davranışları tutarlı olmalıdır. |
| Multi-tab | Aynı workspace içinde birden fazla sorgu, rapor, tablo veya analiz sekmesi açık tutulabilmelidir. |
| Split view | İki veya daha fazla çalışma yüzeyi aynı anda karşılaştırılabilmelidir. |
| Saved views | Filtre, sıralama, kolon görünürlüğü/genişliği, gruplama ve grafik ayarları kaydedilebilmelidir. |
| Deep link | Uygun izinler dahilinde belirli workspace, artifact veya saved view'a doğrudan bağlantı verilebilmelidir. |
| Çoklu tema / renk paleti | Açık, koyu ve sistemi izleyen modlarla birlikte [ortak tema mekanizması](APPLICATION-SHELL-AND-DESIGN.md#841-çoklu-tema-ve-renk-paleti-mekanizması) desteklenmelidir. |
| Layout reset | Kullanıcı mevcut yerleşimini bozmadan varsayılan düzene dönebilmelidir. |

### 2.3. Yerleşim ve durumun saklanması

Arayüz durumu tek bir belirsiz JSON nesnesine veya yalnızca tarayıcı depolamasına bırakılmamalıdır. En az şu kapsamlar ayrılmalıdır:

- **User preferences:** Tema, dil, saat dilimi, klavye düzeni, erişilebilirlik tercihleri ve [kişisel yazı boyutu](APPLICATION-SHELL-AND-DESIGN.md#842-inter-ve-kişisel-yazı-boyutu).
- **User × Workspace layout:** Kullanıcının belirli workspace için panel/sekme yerleşimi.
- **Workspace-shared configuration:** Ekipçe ortak kullanılan ve açıkça paylaşılmış görünümler/şablonlar.
- **Artifact data:** Rapor tanımı, formül, sorgu ve simülasyon gibi asıl çalışma içeriği.
- **İşletmeye ait veri:** Bağlı kaynak kayıtları, finansal girdiler ve uygulanmış düzeltmeler. Çalışma alanı kullanıcının yetkisi dahilinde bu verilere başvurur.
- **Session/transient state:** Açık menü, geçici seçim veya henüz kaydedilmesi gerekmeyen etkileşim durumu.

**MUST:** Bir kullanıcının kişisel panel düzeni, açıkça paylaşılan bir düzen değilse diğer ekip üyelerinin düzenini değiştirmemelidir.

**MUST:** Saklanan layout/configuration nesneleri şema sürümü taşımalı ve doğrulanmalıdır. Gelecekteki sürüm değişiklikleri için migration/compatibility stratejisi bulunmalıdır.

**SHOULD:** Sunucu tarafında kalıcılık ve cihazlar arası devamlılık temel alınmalı; tarayıcı depolaması hızlı açılış veya geçici çevrimdışı kullanım için önbellek olarak kullanılmalıdır. Yerel önbellek tek doğru kaynak kabul edilmemelidir.

**SHOULD:** Kullanıcı aynı workspace'i farklı cihazlarda açtığında son kaydedilmiş çalışma düzenini geri alabilmelidir. Cihaza özgü istisnalar varsa ayrıca ve açıkça saklanmalıdır.

### 2.4. Onboarding ve ilk kurulum

1. **Arayüz dili.** Dil seçimi ilk ekrandan erişilebilir olmalıdır. Kayıtlı kullanıcı tercihi varsa uygulanır. İlk girişte desteklenen bir dil önerilebilir ve kullanıcı bu öneriyle devam edebilir. Dil daha sonra kullanıcı ayarlarından değiştirilebilir.
2. **Temel işletme ayarları.** İlk kurulumda işletme adı ve raporlama saat dilimi gibi temel bilgiler girilebilir veya kayıtlı değerler gözden geçirilebilir. Raporlama para birimi gerekiyorsa ayrı bir ayar olarak sunulur. İşletme ayarları arayüz dilinden bağımsızdır.
3. **Entegrasyonlar.** Adımda **Şimdilik geç** seçeneği bulunur. İkas pilotta desteklenen ilk satış altyapısıdır. İkas'a özel kurulum, kullanıcı **İkas'ı bağla** dediğinde açılır. Kullanıcı İkas veya başka bir entegrasyon bağlamadan Genel Bakış'a girebilir ve daha sonra Entegrasyonlar ekranından devam edebilir. Muhasebe bağlantısı da isteğe bağlıdır.
4. **İlk Genel Bakış.** Satış verisi henüz yoksa boş durum bunu açıklar ve Entegrasyonlar'a erişim sunar. İlk aktarım sürüyorsa veya başarısız olduysa ilgili durum gösterilir. Eksik veriye bağlı sonuçlar sıfır olarak gösterilmez.

**Zorunlu ve isteğe bağlı alanlar.** Her alanın hangi işlem için zorunlu olduğu açıkça belirtilir. İlk işletme bağlamını kurmak için gerçekten gerekli alanlar ilk kurulumda zorunlu olabilir. Yalnızca bir rapor, bağlantı veya hesaplama için gereken bilgi ilgili işlem sırasında istenir. İsteğe bağlı adımlar sonradan tamamlanabilir. Kesin zorunlu alan listesi ve doğrulama kuralları, ürün geliştikçe ilgili kullanım akışı ve kabul örnekleriyle gözden geçirilir.

---

