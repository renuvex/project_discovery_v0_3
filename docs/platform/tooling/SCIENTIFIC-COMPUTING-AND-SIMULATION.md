# Bilimsel hesaplama, araştırma ve simülasyon araçları

> Tooling Catalog v0.2 araştırma ve seçenek taslağı, §30–34

[Konu haritası](../PLATFORM_TOOLING_CATALOG.md#konu-haritasi) · [Göreve göre okuma](../../INDEX.md#goreve-gore-okuma)

# 30. Bilimsel hesaplama, matematik ve sayısal yöntemler

Bu bölüm, platformun ileride yalnızca iş analitiği değil; matematik, istatistik, optimizasyon, bilimsel araştırma ve mühendislik hesaplamalarını da destekleyebilmesi için aday araçları listeler. Bu araçların tamamının ana uygulamaya kurulması beklenmez. Birçoğu ayrı Python/Julia/R/C++ çalışma ortamında, izole worker veya HPC kümesinde çalışmalıdır.

## 30.1. Sayısal hesaplama ve bilimsel Python

- **NumPy** — N-boyutlu diziler ve temel sayısal hesaplama; Python bilimsel stack'inin temel adayı.
- **SciPy** — Optimizasyon, integrasyon, interpolasyon, sinyal işleme, istatistik ve lineer cebir.
- **SymPy** — Sembolik matematik, cebir, türev/integral ve denklem çözümü.
- **Numba** — Python fonksiyonlarını JIT derleyerek CPU hesaplamalarını hızlandırma.
- **JAX** — NumPy benzeri API, otomatik türev, JIT, vektörleştirme ve CPU/GPU/TPU yürütme; ileri sayısal hesaplama/ML adayı.
- **PyTorch** — Tensor hesaplama, otomatik türev ve derin öğrenme.
- **TensorFlow** — Makine öğrenimi ve tensor hesaplama alternatifi.
- **Polars** — Kolon bazlı DataFrame ve lazy query; analitik veri hazırlama.
- **pandas** — Yaygın tablo/veri analizi; büyük hacimlerde bellek ve yürütme modeli ayrıca ölçülmeli.
- **xarray** — Çok boyutlu etiketli bilimsel veri kümeleri.
- **Dask** — Paralel ve dağıtık Python hesaplaması; gerçek darboğaz varsa.
- **Ray** — Dağıtık Python task/actor ve AI/ML iş yükleri; cluster yönetimi ayrı ele alınmalı.

## 30.2. Julia, R ve ticari bilimsel hesaplama ortamları

- **Julia** — Performans odaklı bilimsel programlama dili; yoğun sayısal hesaplama için alternatif runtime.
- **SciML / DifferentialEquations.jl** — ODE, SDE, DAE ve benzeri diferansiyel denklem çözücüleri ve bilimsel makine öğrenimi araçları.
- **R** — İstatistik ve veri bilimi dili.
- **tidyverse / data.table** — R veri işleme ekosistemi.
- **Stan / CmdStan** — Bayesian istatistiksel modelleme ve olasılıksal çıkarım.
- **MATLAB** — Sayısal hesaplama, mühendislik ve akademik iş akışları; ticari lisans ve sunucu çalıştırma maliyeti incelenmeli.
- **Simulink** — Model tabanlı tasarım, dinamik sistem simülasyonu ve kontrol; MathWorks lisans/ürün koşulları incelenmeli.
- **Wolfram Mathematica** — Sembolik/nümerik hesaplama ve notebook odaklı araştırma; ticari lisans.
- **Maple** — Sembolik matematik ve matematiksel modelleme; ticari lisans.
- **SageMath** — Açık kaynak matematik yazılım sistemi; sembolik ve cebirsel çalışma için.

## 30.3. Optimizasyon, yöneylem araştırması ve karar modelleri

- **SciPy Optimize** — Genel amaçlı sayısal optimizasyon.
- **CVXPY** — Konveks optimizasyon problemlerini ifade etme ve çözücülere bağlama.
- **Pyomo** — Python tabanlı optimizasyon modelleme.
- **OR-Tools** — Rota, çizelgeleme, atama, doğrusal ve kısıt programlama.
- **CasADi** — Türevlenebilir optimizasyon ve optimal kontrol problemleri.
- **OpenMDAO** — Çok disiplinli sistem analizi ve optimizasyonu; NASA kökenli açık kaynak framework olarak ayrıca incelenmeli.
- **Gurobi / CPLEX / Mosek** — Endüstriyel optimizasyon çözücüleri; ticari lisans, kapasite ve model boyutu maliyeti.
- **HiGHS** — LP/MIP/QP optimizasyon çözücüsü; açık kaynak alternatif.

## 30.4. İstatistik, ekonometri, zaman serisi ve deney tasarımı

- **statsmodels** — İstatistiksel modelleme, regresyon, zaman serisi ve ekonometri.
- **scikit-learn** — Klasik makine öğrenimi ve modelleme pipeline'ları.
- **sktime** — Zaman serisi öğrenme ve forecasting API'leri.
- **Prophet** — Zaman serisi tahminleme; her veri tipinde varsayılan seçim değildir, baseline'larla karşılaştırılmalı.
- **PyMC** — Bayesian modelleme.
- **ArviZ** — Bayesian sonuçların tanısal analizi ve görselleştirilmesi.
- **DoWhy / EconML** — Nedensel çıkarım ve treatment effect analizi.
- **CausalML** — Causal machine learning araçları.
- **lifelines** — Survival analysis.
- **pingouin** — İstatistiksel test ve etki büyüklüğü yardımcıları.

**Kabul ilkesi:** İstatistiksel araç tek başına bilimsel doğruluk garantisi vermez. Model varsayımları, veri sızıntısı, örneklem seçimi, çoklu test, etki büyüklüğü, belirsizlik aralığı ve tekrar üretilebilirlik raporlanmalıdır.

---

# 31. Simülasyon, mühendislik ve fizik tabanlı modelleme

Bu araçlar, temel dashboard/analitik akışından ayrı bir **Research & Simulation** çalışma alanında sunulabilecek adaylardır.

## 31.1. Sistem, süreç ve olay simülasyonu

- **SimPy** — Python discrete-event simulation; kuyruk, üretim, servis ve süreç simülasyonları.
- **Mesa** — Agent-based modeling ve çoklu ajan simülasyonları.
- **AnyLogic** — Discrete-event, agent-based ve system dynamics; ticari/kurumsal lisans.
- **Modelica / OpenModelica** — Fiziksel sistemlerin bileşen tabanlı modellenmesi ve simülasyonu.
- **ModelingToolkit.jl** — Julia ekosisteminde sembolik modelleme ve denklem sistemleri.
- **Simulink** — Kontrol ve dinamik sistem modelleme; ticari.
- **Modelica Buildings Library** — Bina/enerji sistemleri için özel model kütüphanesi.

## 31.2. CFD, akışkanlar ve çok-fizikli simülasyon

- **OpenFOAM** — Açık kaynak computational fluid dynamics (CFD) platformu.
- **SU2** — CFD ve PDE tabanlı tasarım/optimizasyon; açık kaynak.
- **NASA OVERFLOW** — NASA tarafından geliştirilen structured overset-grid CFD çözücüsü. Erişim, kullanım sözleşmesi ve uygunluk kısıtları kontrol edilmeden projeye bağlanmamalı.
- **NASA FUN3D** — NASA'nın geliştirdiği CFD yazılım ailesi; erişim, sürüm ve kullanım koşulları ilgili katalog kaydından doğrulanmalı.
- **MOOSE Framework** — Çok-fizikli mühendislik simülasyonları için paralel framework.
- **OpenMDAO** — Birden fazla disipline ait analiz/solver modellerini sistem seviyesinde birleştirme ve optimize etme.

## 31.3. Sonlu elemanlar, yapısal ve çok-fizikli analiz

- **FEniCSx** — PDE tabanlı sayısal çözüm ve finite element yöntemleri.
- **MFEM** — Yüksek performanslı finite element kütüphanesi.
- **deal.II** — Adaptif sonlu eleman hesaplamaları için C++ kütüphanesi.
- **PETSc / TAO** — Büyük ölçekli paralel bilimsel çözücüler ve optimizasyon.
- **Trilinos** — Büyük ölçekli bilimsel ve mühendislik hesaplamaları için paket ekosistemi.
- **Elmer FEM** — Çok-fizikli sonlu eleman simülasyonu.
- **CalculiX** — Yapısal analiz/FEA için açık kaynak araç.
- **Code_Aster** — Gelişmiş yapısal ve termomekanik analiz; lisans ve dağıtım şartları doğrulanmalı.
- **ANSYS / Abaqus / COMSOL** — Ticari mühendislik simülasyonu; lisans sunucusu, token, cloud execution ve kullanıcı başı maliyetleri incelenmeli.

## 31.4. Moleküler dinamik ve hesaplamalı kimya

- **LAMMPS** — Moleküler dinamik ve parçacık tabanlı simülasyon.
- **GROMACS** — Moleküler dinamik simülasyonu; biyomoleküler sistemlerde yaygın.
- **OpenMM** — GPU hızlandırmalı moleküler simülasyon toolkit'i.
- **CP2K** — Atomistik simülasyon ve hesaplamalı kimya/malzeme bilimi.
- **Quantum ESPRESSO** — Elektronik yapı ve malzeme hesaplamaları.
- **Psi4** — Kuantum kimyası için açık kaynak paket.

## 31.5. Kontrol, robotik ve fiziksel sistemler

- **ROS 2** — Robotik uygulama geliştirme ve entegrasyon middleware'i.
- **Gazebo** — Robotik simülasyon ortamı.
- **Webots** — Robotik simülasyon aracı.
- **MuJoCo** — Fizik tabanlı robotik ve kontrol simülasyonu.
- **Drake** — Robotik, dinamik sistemler, planlama ve kontrol araç seti.
- **CasADi** — Optimal control ve non-linear optimization.

**Mimari kural:** Bu araçlar ana web/API sunucusuna yüklenmemeli. İhtiyaç halinde ayrı container/worker, GPU worker veya HPC entegrasyonu ile çalıştırılmalı; kullanıcıya yalnızca iş durumu, log özeti ve çıktı artifact'leri sunulmalıdır.

---

# 32. NASA, JPL ve kamu araştırma kuruluşları kaynaklı araçlar

Bu bölüm NASA markasını bir kalite rozeti olarak kullanmaz. Her aracın belgelenmiş amacı, erişim sınıfı ve ürünle gerçek uyumu değerlendirilmelidir.

## 32.1. NASA/JPL tarafından geliştirilen veya NASA Software Catalog'da yayımlanan adaylar

- **NASA Software Catalog** — NASA yazılımlarının resmi keşif/katalog noktası. Katalogdaki kodların release type, ticari lisans, kullanım sözleşmesi ve coğrafi/kurumsal erişim koşulları ürün bazında farklı olabilir.
- **OpenMDAO** — NASA Software Catalog'da açık kaynak, Python tabanlı yüksek performanslı sistem analizi ve multidisipliner optimizasyon platformu olarak listelenir. Genel amaçlı platforma doğrudan UI kütüphanesi olarak değil, mühendislik model/optimizasyon worker'ı olarak bağlanması değerlendirilir.
- **GMAT (General Mission Analysis Tool)** — NASA'nın çok görevli uzay misyonu tasarımı, optimizasyon ve navigasyon aracı; GUI, script ve Python/Java ortamlarıyla çalışabilir. Uzay/trajectory analizi modülü oluşursa değerlendirilebilir.
- **Trick Simulation Environment** — NASA Johnson Space Center kaynaklı genel simülasyon toolkit'i; simülasyon modelleri kurma, çalıştırma, veri kaydı ve test akışlarında uzman kullanım adayıdır.
- **GUNNS** — Akışkan, termal ve elektrik devrelerinin nodal modellemesi için NASA kataloglu açık kaynak araç. Belirli fiziksel sistem simülasyonlarına uygundur; genel iş analitiği motoru değildir.
- **SPICE Toolkit (NAIF/JPL)** — Uzay aracı/gezegen geometrisi, zaman ve konum hesaplamaları için bilimsel toolkit. Astronomi, uzay ve ephemeris tabanlı modüllerde değerlendirilebilir.
- **NASA WorldWind** — 3D globe, coğrafi ve uzamsal veriyi görselleştirmek için açık kaynak SDK; geospatial/earth observation çalışma alanında aday.
- **NASA OVERFLOW** — NASA'nın geliştirdiği CFD çözücüsü; kullanım koşulları ve erişim kısıtları ayrıca doğrulanmalı.
- **NASA cFS (Core Flight System)** — Uçuş yazılımı için yeniden kullanılabilir framework. Bu bir web uygulaması backend'i veya genel analitik framework değildir. NASA deposu demo bundle'ın doğrudan uçuşa hazır/operasyonel ürün olmadığını ve misyon bazlı doğrulama gerektiğini açıkça belirtir.
- **JPL F´ (F Prime)** — JPL'de geliştirilen bileşen tabanlı, uzay uçuşu ve embedded yazılımlar için C++ framework. Genel platform yerine gelecekteki cihaz/embedded/telemetri edge entegrasyonlarında uzman aday olabilir.
- **NASA MRET (Mixed Reality Engineering Toolkit)** — Uzay aracı tasarımı ve telemetri için AR/VR mühendislik araç seti; NASA kataloğunda U.S. Government Purpose Release olarak listelendiği için genel ticari SaaS'ta doğrudan kullanılabilir varsayılmamalı.

## 32.2. NASA bağlantılı yazılımı değerlendirme kuralları

- NASA Software Catalog sayfasındaki **Release Type** alanı ve ürünün lisans/erişim notları incelenmeden indirme, gömme veya dağıtım kararı verilmemeli.
- “Ücretsiz indirilebilir” ifadesi her ülkede/şirket türünde sınırsız ticari kullanım anlamına gelmez.
- U.S. Release Only, U.S. and Foreign Release ve U.S. Government Purpose Release gibi kısıtlar Türkiye'deki şirket için otomatik uygunluk anlamına gelmez; kullanım hakkı yazılı kaynak ve gerekirse hukuk/lisans incelemesiyle doğrulanmalı.
- NASA aracı kullanmak kalite, doğruluk veya güvenlik sertifikası sağlamaz. Model doğrulama, bağımsız test, sayısal hassasiyet ve validation/verification yine projeye aittir.
- NASA araçları çoğunlukla belirli mühendislik alanlarına yönelik uzman yazılımlardır; hepsini tek bir ürün runtime'ına yerleştirmek yerine plugin/adapter + compute job yaklaşımı tercih edilmelidir.

---

# 33. Araştırma, notebook, deney ve sonuçların tekrar üretilebilirliği

- **JupyterLab / JupyterHub** — Notebook tabanlı araştırma ortamı; çok kullanıcı ve merkezi çalışma ortamı senaryoları.
- **Marimo** — Reactive Python notebook alternatifi; çalıştırma sırası ve tekrar üretilebilirlik avantajları değerlendirilebilir.
- **Quarto** — Araştırma raporu, notebook ve yayın üretimi.
- **Papermill** — Parametreli notebook çalıştırma/otomasyon.
- **MLflow** — Deney, model ve artifact takibi.
- **Weights & Biases** — Deney tracking, model ve görselleştirme; ticari kullanım koşulları.
- **ClearML** — ML deneyleri ve pipeline orchestration.
- **DVC** — Veri/model dosyası sürümleme ve pipeline takibi.
- **lakeFS** — Data lake üzerinde Git-benzeri veri sürümleme.
- **Git LFS** — Büyük binary dosyalar için Git genişletmesi; veri lake/versiyon sistemi yerine geçmez.
- **Data Version Control / dataset lineage** — Dataset sürümü, kaynak ve dönüşüm geçmişi korunmalı.
- **OpenLineage / Marquez** — Veri iş akışı lineage metadata'sı.
- **DataHub / OpenMetadata** — Veri katalogu, sahiplik, metadata ve keşif.

**Tekrar üretilebilirlik kaydı:** Bir bilimsel/istatistiksel çalışmanın çıktısı mümkünse kod veya model sürümü, parametreler, veri referansı/sürümü, runtime/container imajı, dependency lockfile, random seed, donanım ve başlatma/bitirme bilgisiyle ilişkilendirilmelidir. Tek başına notebook dosyası sonuçların tekrar üretilebilir olduğunu kanıtlamaz.

---

# 34. Neuroscience, biyomedikal ve yaşam bilimleri araçları

Bu kategori, ileri araştırma modülleri gündeme geldiğinde değerlendirilmelidir. Klinik/tıbbi karar amaçları ayrıca regülasyon, güvenlik ve doğrulama gerektirir.

- **MNE-Python** — EEG/MEG ve nörofizyolojik sinyal işleme/analiz.
- **NEURON** — Nöron ve sinir ağı modelleri için simülasyon ortamı.
- **Brian2** — Spiking neural network simülasyonu.
- **NEST Simulator** — Büyük ölçekli spiking neural network simülasyonu.
- **NWB (Neurodata Without Borders)** — Nörobilim verisi için açık veri standardı/ekosistemi.
- **AllenSDK** — Allen Institute veri setleri ve analiz araçları.
- **Nilearn** — Neuroimaging ve fMRI analizi.
- **NiBabel** — Neuroimaging dosya formatları.
- **MONAI** — Medical imaging AI framework.
- **BioPython** — Hesaplamalı biyoloji ve biyoinformatik araçları.
- **Scanpy / AnnData** — Single-cell omics analiz ekosistemi.

---

