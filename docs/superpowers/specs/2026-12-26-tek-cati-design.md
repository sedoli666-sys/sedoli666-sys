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
