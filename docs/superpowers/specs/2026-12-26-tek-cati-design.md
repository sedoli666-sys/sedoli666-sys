# Tek Çatı: tasarım (prototip)

**Amaç:** Türkiye'deki kiralık konutları tek çatı altında toplamak; sözleşme bulamayan insanlara da yardımcı olmak.
"Tek Çatı" çalışma adıdır (öneri, kullanıcı seçmedi).

## Kararlar (kullanıcı)
- Yalnızca kiralık konut. İlanı emlakçılar ve mal sahipleri verir.
- Her ilanın ücreti sabit ve aynıdır; telefon faturasına yansır. Limit dolarsa aynı fiyat kartla ödenir.
- Hesap açan her üyenin paneli olur; panelde kira takibi yapılır.
- Profilde kirayla ilgili sözleşme örnekleri bulunur, doldurulup çıkarılabilir.
- Görünüm: Tactile Modernism / Clean Utility; sade, kurumsal.

## Öneriler (değişebilir)
- Kiracıya ücretsiz. Öne çıkarma (doping) yok. Taşınma maliyeti her ilanda görünür.
- İlan ücreti örnek olarak 199 TL.

## Kapsam dışı (prototip)
Gerçek EİDS, operatör, SMS, kart, sunucu ve harita bağlantısı. Hepsi canlandırılır; veri yalnızca tarayıcıda durur.

## Kısıtlar
- EİDS yetki doğrulaması olmadan ilan yayınlanamaz (1 Ocak 2025).
- Mobil ödeme limiti: Türk Telekom işlem 2.500 TL, ay 6.500 TL, bireysel hat.
- Şablonlar TBK 315, 322, 325, 334-335, 342, 344, 346-349, 352, 583-584 ile uyumlu; yayından önce avukat incelemeli.

## Yaklaşımlar
1. **Tarayıcıda çalışan prototip (seçilen):** hızlı, linkle açılır; gerçek veri yok.
2. Doğrudan mağaza uygulaması: anlaşmalar ve sunucu olmadan yayınlanamaz.
3. Yalnızca çizim: tıklanmaz, akış denenemez.

## Dosyalar (`tek-cati/`)
`index.html` iskelet, `style.css` görünüm, `veri.js` örnek ilanlar ve çizimler, `sozlesmeler.js` şablonlar, `app.js` ekranlar.

## Sürüm 2 (kullanıcı geri bildirimi)

- Görünüm yenilendi: büyük fotoğraflar, koyu yeşil ve beyaz, Geist yazı tipi, daha ince dokunsal tuşlar.
- Güncel kira artış oranı her sayfanın üstünde ve ana sayfada (hesaplayıcı, iki yıllık grafik, tablo). Tek kaynak `tek-cati/oran.js`; aylık zamanlanmış görev TÜİK açıklamasından sonra son satırı ekler. Gerçek uygulamada resmî kaynaktan sunucu çekmeli.
- 16 konut tipi. Filtreler `tek-cati/filtre.js` içinde tek listede; arama, sayaçlar ve ilan formu aynı listeyi kullanır. Tapu ve zemin etüdü gibi satışa özgü filtreler dışarıda.
- Fotoğraflar temsilî, Unsplash lisanslı (`tek-cati/foto/KAYNAK.md`).
- Üyelik: bireysel üye (ev arayan, kiracı) Google, Apple veya telefonla girer, ilan veremez. İlanı yalnızca mal sahibi, eşi ya da 1. ve 2. derece kan hısımı ile malikin e-Devlet'ten yetkilendirdiği yetki belgeli emlakçı verir (EİDS). Bu iki hesap telefon ve EİDS ile doğrulanır; bireysel hesap sonradan doğrulanıp yükseltilebilir. Ayrı "inşaat firması" türü yoktur, evi kendisininse mal sahibidir.
- Kapsam kesinleşti. Var: apartman dairesi ve rezidans, müstakil ev, sıra/ikiz ev, dubleks, tripleks, paylaşımlı evde oda, öğrenci/yaşlı/şirket çalışanına uygun evler, orta dönem (4-11 ay) eşyalı kiralama. Yok (filtrede de ilanda da): iş yeri, arsa/tarla, günlük ve tatil kiralaması.
- Kullanıcı kararı (önceki maddeyi değiştirir): ofis, mağaza ve depo da var ama ana sayfada gösterilmez; yalnızca arama sayfasındaki "İş yeri" seçeneğiyle açılır, kendi filtreleri vardır. Arsa/tarla, günlük ve tatil kiralaması yine yok.

## Üçüncü tur: Tuttum

- Ad "Tuttum" oldu ("ev tuttum"). "Kiraz" aynı alanda kullanıldığı için elendi. Klasör ve kayıt anahtarı (`tek-cati`) eski kayıtlar bozulmasın diye aynı kaldı. Marka tescili ve alan adı ayrıca kontrol edilmeli.
- Renkler: erik moru, ahududu, safran, turkuaz. Yazı: Gabarito başlık, Figtree metin. Ana sayfada odadan villaya büyüyen, açılan kapılar.
- Ev / Oda / İş yeri seçimi yalnızca ana sayfadaki aramanın başında yapılır, ilan listesinde gösterilmez. İş yeri ilanları ana sayfada görünmez.
- Kiralık oda ayrı bir tür ve filtredir. "Oda kimin için?" filtresi (yalnızca Kadın, Erkek), oda kira sözleşmesi ve "Odanı kiraya ver" akışı eklendi.
- Kiracı yalnızca oturduğu evin odasını, ev sahibinin yazılı onayıyla (TBK m. 322) ilana koyar. Ev sahibinin EİDS doğrulamasıyla işleyen bu yol, yayına çıkmadan Ticaret Bakanlığı ve bir avukatla teyit edilmeli.
- Üyelik ekranında yalnızca Google, Apple ve telefon var. "Mülk sahibi mi, emlakçı mı" sorusu ve doğrulama yalnızca "İlan ver" adımında sorulur. Kiracı seçeneği yalnızca "Odanı kiraya ver" akışında görünür.
- "Tapu kimin üzerine?" sorusu her ilanda sorulur. Yakını ilan veriyorsa kendi e-Devlet şifresiyle doğrulanır; malik ve hısımlık kontrolünü EİDS otomatik yapar (Ticaret Bakanlığı duyurusu, 17 Eylül 2024).
- Oda ilanı hızlı akıştır (önceki "kiracı, ev sahibinin EİDS doğrulamasıyla" kararının yerine): giriş, "Kendi evimde / Kiracı olduğum evde", kiracıysa "yazılı izni var" beyanı (TBK m. 322). e-Devlet adımı yoktur ve ilanda "kendi beyanı" yazar. Oda ilanının EİDS kapsamına girip girmediği doğrulanamadı; yayından önce Ticaret Bakanlığı'na sorulmalı. Emlakçı oda ilanını da yetkiyle verir.

## Uygulamada imza

- Belge doldurulur, ilk imzayla kilitlenir. Her taraf imzasını atar, kendi telefonuna gelen SMS koduyla onaylar. Aynı numara iki tarafı imzalayamaz.
- Belgenin altına imza kaydı eklenir: ad, tarih, saat, numaranın son dört hanesi, belge no.
- Kefalet, alt kira izni, ihtar, fesih ve tahliye taahhüdü kâğıtta elle imzalanır.
- SMS kaydı delildir, güvenli elektronik imza değildir. İnkâra karşı güçlü yol: e-Devlet onayı ya da e-imza/mobil imza.
- Gerçek üründe gerekir: SMS sağlayıcı, sunucuda değişmez kayıt (belge özeti ve zaman damgası), KVKK metni, avukat onayı. Prototipte SMS gitmez.

### Mobil imza (güncelleme)

- İmzada iki yol: mobil imza (elle atılan imzaya eşdeğer) ya da parmak imzası + SMS kodu (delil).
- Alt kira izni, ihtar, fesih, tahliye taahhüdü yalnızca mobil imzayla uygulamada imzalanır. Kefalet kâğıtta kalır (5070 m. 5, TBK m. 583).
- Eş adı boşsa eş imzası istenmez.
- e-Devlet kira sözleşmesine özel uygulamadan bağlanma yolu bulunamadı; konut sözleşmesinde e-Devlet sayfasına bağlantı verilir.
- Turkcell uygulama sağlayıcı entegrasyonu ücretsiz (başvuru formu, imza sirküleri, taahhütname ister). Vodafone ve Türk Telekom ayrıca görüşülecek. Kullanıcı aylık ücret öder (Türk Telekom 59,30 TL).
