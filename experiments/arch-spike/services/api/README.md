# İşletme izolasyonu (İP-3)

**Durum (6 Aralık 2026): kabul kriteri sınandı; iki bağımsız inceleme yapıldı, önemli bulgu yok, küçük bulgular düzeltildi.** Kanıt düzeyi: *sentetik testte geçti* (19 test). Kriter: [ARCHITECTURE-HYPOTHESES İP-3](../../../../docs/ARCHITECTURE-HYPOTHESES.md#deneme-kapanis) — `GET /o/{işletme}/orders`; işletme kimliği istemciden değil sunucu oturumundan gelir; başka işletmenin kaydı hiç dönmez; başka işletmenin kayıt kimliği "bulunamadı" döner, "yetkisiz" demez (varlık sızmaz, D-031); negatif testlerin hepsi geçer. İlgili kayıtlar: [T4](../../../../docs/wiki/01_Project/Open_Questions.md#teknik-belirsizlikler), [PILOT-SLICE kriter 15](../../../../docs/PILOT-SLICE.md#faz-1-kabul).

## Ortam

İP-2 ile aynı ayrı kapsayıcı (`queue-postgres`, 127.0.0.1:5433), her koşuda baştan kurulan `iso_test` veritabanı, yalnız sentetik veri. Kimlik doğrulama denemenin kapsamı dışında: oturum, sunucuda tutulan rastgele belirteçle taklit edilir (veritabanında yalnız SHA-256 özeti).

```
cd services/api
node --env-file=../../.env --test test/isolation.test.ts   # 19 test
```

## Yapı: iki savunma hattı

| Katman | Ne yapar | Dosya |
|---|---|---|
| HTTP | İşletme yalnız oturumdaki kullanıcının üyeliği varsa kabul edilir; sorgu dizesi, başlık ve çerezdeki işletme bilgisi okunmaz. Görmemesi gereken her şey (başka işletme, başka işletmenin kaydı, olmayan kayıt, hatalı biçim) aynı 404 gövdesini alır. Yol, istemcinin gönderdiği ham hedef üzerinden eşleşir: yalnız tam yollar yanıt verir (sonda eğik çizgi, yüzde kodlama, `//`, `..`, `./` ve mutlak adres biçimi kabul edilmez); sorgu dizesi yok sayılır. | `src/server.ts` |
| Veritabanı | API, sahip olmayan, süper kullanıcı olmayan, `BYPASSRLS` yetkisi olmayan ayrı bir giriş rolüyle bağlanır. `business_order` tablosunda satır güvenliği (RLS, `FORCE`) yalnız o işlemde seçilen işletmenin satırlarını döndürür. İşletme seçilmeden tenant verisi okumak boş sonuç değil **hata** verir. İşletme ayarı işleme yereldir; her istekte bağlantıdaki oturum düzeyi değer de temizlenir. | `migrations/001_isolation.up.sql`, `src/db.ts` |
| Oturum | Belirteç Node'da özetlenir, veritabanına ham belirteç gitmez; özet, yalnız oturum tablosunu okuyabilen ayrı bir rolün sahibi olduğu fonksiyonla çözülür. API rolü oturum tablosunu okuyamaz. | `src/session.ts` |

## Sınanan durumlar (19 test)

Kendi işletmesini görme; başka işletme ve olmayan işletme için bayt bayt aynı 404; başka işletmenin kayıt kimliği için olmayan kayıtla aynı 404 (iki işletmeye de üye kullanıcı için de yol ile kayıt eşleşmeli); istemcinin gönderdiği işletme ipuçlarının yok sayılması; eksik, bilinmeyen, süresi dolmuş ve iptal edilmiş oturumda aynı 401; üyeliği olmayan kullanıcı; üyelik kaldırılınca bir sonraki istekte erişimin kesilmesi; hatalı yol değerleri (veritabanı hata metni sızmaz); tek bağlantılı havuzda iki işletmenin iç içe 60 isteği; veritabanı katmanında işletmesiz okuma hatası, filtreyi unutan sorgunun yalnız seçili işletmeyi görmesi; API rolünün yazamaması, satır güvenliğini kapatamaması, oturum özetlerini okuyamaması; oturum düzeyinde bırakılmış işletme ayarının sonraki isteğe sızmaması; yalnız tam GET yolları, bozuk istek hedefinin 500 değil 404 olması; belirteçsiz isteğin veritabanı bağlantısı almadan 401 dönmesi. Kullanıcı isteğiyle eklenen odaklı senaryolar (6 Aralık 2026): iki işletmeye üye kullanıcının her işletmeye ayrı ayrı erişimi; aynı kayıt kimliğinin iki işletmede bulunması (her işletme kapsamı kendi kaydını döndürür, yalnız birine üye olan diğerinde 404 alır); dört bağlantılı havuzda 200 iç içe istek; işletme ayarlandıktan sonra hata ve geri alma (veritabanı ve HTTP yolu).

## T4 araştırma deneyleri (7 Aralık 2026)

İP-3'ün sınamadığı veritabanı yolları; İP-3 kodu ve testleri değişmedi. Kanıt düzeyi: *sentetik testte geçti* (11 test, 3 tekrarda aynı sonuç). Yorum ve kaynaklar: [bilgi kütüphanesi notu §6](../../../../docs/research/tenant-isolation-and-authorization.md#6-kendi-deneylerimiz-7-aralık-2026).

```
node --env-file=../../.env --test test/isolation-paths.test.ts   # 11 test, ayrı iso_test_paths veritabanı
```

Şema bu dosyada süper kullanıcı olmayan bir sahip rolüyle kurulur. Sınananlar:
- Yazma: İP-3 politikası başka işletmeye satır eklemeyi ve taşımayı reddediyor.
- Tek sütunlu yabancı anahtar başka işletmenin kaydına bağ kurmaya izin veriyor; bileşik anahtar izin vermiyor.
- Varlık sızıntısı: yabancı anahtar ve küresel benzersizlik hatası, başka işletmede hangi kaydın ve değerin olduğunu gösteriyor.
- Süper kullanıcı sahipli görünüm bütün işletmeleri döndürüyor; `security_invoker` döndürmüyor.
- Özet görünümde satır güvenliği açılamıyor.
- Sızdıran fonksiyon, geçici şemada oluşturulsa bile başka işletmenin satırını görmüyor.
- `search_path` sonunda `pg_temp` olmayan tanımlayıcı fonksiyon, çağıranın geçici tablosunu okuyup sahte kullanıcı döndürüyor (`resolve_session` etkilenmiyor).
- `TRUNCATE` satır güvenliğine tabi değil.
- `pg_class`, `pg_stat_user_tables` ve `EXPLAIN` tahmini başka işletmenin hacmini ve değer sıklığını gösteriyor.
- API rolü bütün işletmelerin üyeliklerini okuyabiliyor (bilinen sınırın ölçülmesi).
- Katalog denetimi (`src/isolation-lint.ts`) bu yapıları buluyor.

**Bağımsız inceleme (iki tur):** İlk tur testlerin ölçtüğünü doğruladı. Üç fazla geniş iddiayı düzeltti: İP-3 şemasının boşluğu, fonksiyon oluşturma, değer sıklığı ölçümü. Denetimin altı boşluğunu gösterdi; hepsi örnekleriyle teste eklendi ve düzeltildi:
- politika içeriği;
- yalnız bir şemanın taranması;
- görünüm zinciri;
- `INCLUDE` sütunu;
- `TRUNCATE` gibi yetkiler;
- izin listesindeki tanımlayıcı fonksiyonun ayarları.

Ayrıca yarım kalan koşulardan kalan rollerin temizliği eklendi.

İkinci tur üç yeni boşluk buldu; hepsi testle gösterildi ve düzeltildi:
- `search_path` kuralı her değeri kabul ediyordu. İnceleme bunu sahte kullanıcı döndüren bir saldırıyla gösterdi; artık sonda `pg_temp` aranıyor.
- Politika kuralı güvenli biçimleri de raporluyordu: komut başına ayrı politika, ters sıra, alt sorgu.
- Sahip rolüne grup üzerinden üyelik kaçıyordu.

Yeni kurallar mutasyonla sınandı: kural kaldırılınca test kalıyor.

**Denetimin sınırları:**
- Politika denetimi metin üzerinden yapılan bir sezgidir: izin veren politikanın tam olarak `business_id = app_business_id()` olmasını ister. Politikanın anlamca doğru olduğunu kanıtlamaz.
- İşletme tablosu yalnız `business_id` sütunuyla tanınır.
- Satır güvenliğine tabi olmayan diğer yetki ve nesneler kapsam dışındadır: büyük nesneler, dış tablolar, olay tetikleyicileri.
- Görünümün fonksiyon üzerinden okuduğu veri izlenmez.
- Güvenli görünüm üzerine kurulan sahip yetkili görünüm, sızdırmadığı halde raporlanır (temkinli yanlış pozitif).
- Çökmüş koşudan kalan `spike_api_*` rolleri süpürülmez.

## Bağımsız inceleme

İlk inceleme önemli bir bulgu bulmadı (A kullanıcısının B'nin verisini okuması veya varlığını öğrenmesi için yol yok; yanıt sürelerinde de anlamlı fark ölçülmedi). Küçük bulgular önce testle gösterilip düzeltildi: oturum düzeyinde bırakılan işletme ayarının havuzdaki bağlantıda kalması, işletmesiz okumanın boş liste dönmesi, ham belirtecin veritabanına gitmesi, varsayılan `CONNECT` yetkisi, süper kullanıcı sahipli oturum fonksiyonu, hatalı bağlantının havuza dönmesi, belirteçsiz isteğin bağlantı tutması, bozuk istek hedefinde 500. İkinci inceleme düzeltmelerin doğru olduğunu ve işletmesiz okumanın boş tablo, `count(*)`, EXISTS ve genel planlarda da hata verdiğini sınadı; bulduğu küçük sorun (normalleşen yolların kabul edilmesi, ör. `/x/../o/A/orders`) testle gösterilip düzeltildi.

## Bilinen sınırlar

- **Satır güvenliği yanlış işletmenin seçilmesine karşı korumaz.** Uygulama üyelik kontrolünde hata yapıp yanlış işletmeyi ayarlarsa RLS o işletmenin verisini gösterir; API rolüyle çalışan her SQL `set_config` çağırabilir. RLS, "filtreyi unutan sorgu" ve "işletme ayarlanmamış bağlantı" hatalarına karşı ikinci hattır; SQL enjeksiyonuna, süper kullanıcıya ve tablo sahibine karşı koruma değildir.
- `membership` tablosunda satır güvenliği yok (üyelik kontrolü kullanıcıya göre çapraz işletme okur).
- Son inceleme (üçüncü) izolasyon açısından önemli bulgu bulmadı; kullanımdaki bağlantı koptuğunda sürecin çökmesi (erişilebilirlik) düzeltildi ve iki testin iddiası kanıtladığı kadarıyla yeniden yazıldı (hatalı isteğin bağlantısının atıldığı artık doğrudan sınanıyor). Bu son küçük düzeltme ayrıca yeniden incelenmedi; 19 testle doğrulandı.
- Havuzda bağlantı bekleme süresi sınırı yok (havuz dolarsa belirteçli istek bekler); erişilebilirlik konusudur, izolasyon değil.
- Süresi dolan oturumlar silinmiyor; sunucu hataları kaydedilmiyor; rol parolası rol oluşturma deyiminde geçiyor (deyim kaydı kapalı olmalı). Bunlar deneme sınırlarıdır; ürün kodunda kimlik altyapısı ve sır yönetimi kararlarıyla ele alınır.
- Yalnız okuma uç noktası sınandı; yazma, iş kuyruğu ve analitik sorgu yollarında işletme izolasyonu ürün kodunda ayrıca sınanır.
- Ürün kodunda iki katmanlı yapının (uygulama + RLS) benimsenip benimsenmeyeceği kullanıcı kararıdır (öneri, karar değil). **Güncel:** 7 Aralık 2026'da [D-034](../../../../docs/DECISION-REGISTER.md#onaylı-kararlar) ile benimsendi; bu madde tarihsel kayıttır.
