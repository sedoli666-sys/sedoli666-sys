// Sözleşme örnekleri. Dayanak: 6098 sayılı Türk Borçlar Kanunu.
// Alan: [anahtar, etiket, tür, ipucu]. "gizli" alanlar tarayıcıya kaydedilmez.
const A={
  sahip:['sahip','Kiraya veren (mal sahibi)','text'], sahipTc:['sahipTc','Kiraya verenin T.C. kimlik no','text'],
  kiraci:['kiraci','Kiracı','text'], kiraciTc:['kiraciTc','Kiracının T.C. kimlik no','text'],
  adres:['adres','Kiralanan evin açık adresi','area'], kira:['kira','Aylık kira (TL)','number'],
  sozTarih:['sozTarih','Kira sözleşmesinin tarihi','date'], tarih:['tarih','Belgenin tarihi','date'],
};
const GIZLI=['sahipTc','kiraciTc','iban','kefilTc'];

// v(x): değer ya da boş çizgi, t(x): tarih, p(x): tutar
const taraflar=v=>`<table><tr><td>Kiraya veren</td><td>${v('sahip')}<br>T.C. kimlik no: ${v('sahipTc')}</td></tr><tr><td>Kiracı</td><td>${v('kiraci')}<br>T.C. kimlik no: ${v('kiraciTc')}</td></tr><tr><td>Kiralanan ev</td><td>${v('adres')}</td></tr></table>`;
const imza=(...a)=>`<table class="imza"><tr>${a.map(x=>`<td>${x}<br><br>İmza</td>`).join('')}</tr></table>`;
const madde=a=>a.map((x,i)=>`<p><b>${i+1}.</b> ${x}</p>`).join('');

const SOZLESMELER=[
{id:'konut',ad:'Konut kira sözleşmesi',ozet:'Ev kiralarken imzalanan ana sözleşme. İki nüsha düzenlenir.',grup:'Eve girerken',
 alan:[A.sahip,A.sahipTc,A.kiraci,A.kiraciTc,A.adres,['baslangic','Kiranın başlangıcı','date'],['sure','Süre (yıl)','number'],A.kira,['gun','Her ayın kaçında ödenecek','number'],['iban','Kiranın yatacağı IBAN','text'],['depo','Depozito (TL)','number','Yasal üst sınır üç aylık kira'],['aidat','Aylık aidat (TL)','number'],['kisi','Evde oturacak kişi sayısı','number'],A.tarih],
 not:'Bu sözleşmeyi e-Devlet’teki “Kira Sözleşmesi İşlemleri” hizmetinden ücretsiz ve dijital onayla da yapabilirsiniz. Tahliye taahhütnamesini sözleşmeyle aynı gün imzalatmayın.',
 govde:(v,t,p,y)=>`<h2>KONUT KİRA SÖZLEŞMESİ</h2>${taraflar(v)}
 <table><tr><td>Başlangıç ve süre</td><td>${t('baslangic')}, ${v('sure')} yıl</td></tr><tr><td>Aylık kira</td><td>${p('kira')} ${y('kira')}</td></tr><tr><td>Ödeme günü</td><td>Her ayın ${v('gun')}. günü</td></tr><tr><td>Banka hesabı (IBAN)</td><td>${v('iban')}</td></tr><tr><td>Depozito</td><td>${p('depo')} ${y('depo')}</td></tr><tr><td>Aylık aidat</td><td>${p('aidat')}</td></tr></table><h3>Sözleşme şartları</h3>`+madde([
 'Kiralanan yalnızca konut olarak kullanılır. Evde '+v('kisi')+' kişi oturacaktır.',
 'Kira, yukarıdaki ödeme gününde kiraya verenin banka hesabına yatırılır. Banka kaydı ödeme belgesi yerine geçer.',
 'Yenilenen her kira yılında kira, bir önceki kira yılının tüketici fiyat endeksindeki on iki aylık ortalamalara göre değişim oranında artırılır. Artış hiçbir hâlde bu oranı geçemez (TBK m. 344).',
 'Depozito üç aylık kira bedelini aşamaz. Para olarak verilen depozito, kiraya verenin onayı olmadan çekilmemek üzere kiracı adına vadeli tasarruf hesabına yatırılır ve kanundaki şartlarla geri ödenir (TBK m. 342).',
 'Elektrik, su, doğal gaz, internet ve aidatın kullanıma ilişkin kısmı kiracıya aittir. Taşınmazın vergileri, zorunlu sigortası ve büyük onarım giderleri kiraya verene aittir.',
 'Olağan kullanımın gerektirdiği küçük temizlik ve bakım giderlerini kiracı karşılar. Bunun dışındaki arızaları kiracı gecikmeden bildirir, kiraya veren uygun sürede giderir.',
 'Kiracı, kiraya verenin yazılı izni olmadan evi başkasına kiralayamaz, kullanım hakkını devredemez ve evde kalıcı değişiklik yapamaz (TBK m. 321, 322).',
 'Kiracı evi özenle kullanır, komşulara saygı gösterir ve yönetim planına uyar.',
 'Kiracı, sürenin bitiminden en az on beş gün önce yazılı bildirimde bulunmazsa sözleşme aynı şartlarla bir yıl uzar. Kiraya veren yalnızca sürenin dolmasına dayanarak sözleşmeyi sona erdiremez (TBK m. 347).',
 'Ev aile konutu olarak kullanılıyorsa kiracı, eşinin açık rızası olmadan sözleşmeyi feshedemez (TBK m. 349).',
 'Kiracı evi teslim aldığı durumda geri verir. Sözleşmeye uygun kullanımdan doğan eskimelerden sorumlu değildir (TBK m. 334). Evin durumu ve demirbaşlar ekteki teslim tutanağında gösterilir.',
 'Sözleşmede yer almayan konularda Türk Borçlar Kanunu hükümleri uygulanır.'])+`<p>Bu sözleşme ${t('tarih')} tarihinde iki nüsha olarak düzenlenmiş, taraflarca okunup imzalanmıştır.</p>`+imza('Kiraya veren<br>'+v('sahip'),'Kiracı<br>'+v('kiraci'))},

{id:'teslim',ad:'Eve giriş teslim tutanağı',ozet:'Sayaçları, demirbaşları ve evin durumunu kayda geçirir. Depozito tartışmasını önler.',grup:'Eve girerken',
 alan:[A.sahip,A.kiraci,A.adres,['teslim','Teslim tarihi','date'],['elektrik','Elektrik sayacı','text'],['su','Su sayacı','text'],['gaz','Doğal gaz sayacı','text'],['anahtar','Teslim edilen anahtar sayısı','number'],['demirbas','Demirbaşlar','area','Örneğin: kombi, ankastre ocak, perde rayları'],['kusur','Var olan çizik, kırık ve eksikler','area']],
 not:'Aynı gün her odanın fotoğrafını çekip birbirinize gönderin. Fotoğraf, tutanağı tamamlar.',
 govde:(v,t)=>`<h2>EVE GİRİŞ TESLİM TUTANAĞI</h2><table><tr><td>Kiraya veren</td><td>${v('sahip')}</td></tr><tr><td>Kiracı</td><td>${v('kiraci')}</td></tr><tr><td>Ev</td><td>${v('adres')}</td></tr><tr><td>Teslim tarihi</td><td>${t('teslim')}</td></tr><tr><td>Elektrik sayacı</td><td>${v('elektrik')}</td></tr><tr><td>Su sayacı</td><td>${v('su')}</td></tr><tr><td>Doğal gaz sayacı</td><td>${v('gaz')}</td></tr><tr><td>Anahtar</td><td>${v('anahtar')} adet</td></tr></table><h3>Demirbaşlar</h3><p>${v('demirbas')}</p><h3>Teslim anında var olan kusurlar</h3><p>${v('kusur')}</p><p>Ev, yukarıda yazılı durumuyla kiracıya teslim edilmiştir. Yazılı kusurlardan kiracı sorumlu tutulamaz.</p>`+imza('Teslim eden<br>'+v('sahip'),'Teslim alan<br>'+v('kiraci'))},

{id:'kefalet',ad:'Kefalet sözleşmesi',ozet:'Kira borcuna kefil gösterildiğinde kullanılır. Bazı yerler elle yazılır.',grup:'Eve girerken',
 alan:[A.sahip,A.kiraci,A.adres,A.sozTarih,['kefil','Kefil','text'],['kefilTc','Kefilin T.C. kimlik no','text'],['es','Kefilin eşi (evliyse)','text']],
 not:'Kefil; azami tutarı, tarihi ve “müteselsil kefil” ifadesini kendi el yazısıyla yazmazsa kefalet geçersiz olur (TBK m. 583). Evli kefilin eşi, en geç imza anında yazılı rıza vermelidir (TBK m. 584).',
 govde:(v,t)=>`<h2>KEFALET SÖZLEŞMESİ</h2><p>Kiraya veren ${v('sahip')} ile kiracı ${v('kiraci')} arasında ${t('sozTarih')} tarihinde yapılan, ${v('adres')} adresindeki eve ilişkin kira sözleşmesinden doğacak borçlara aşağıdaki şartlarla kefil olunmuştur.</p><h3>Kefil</h3><p>${v('kefil')}, T.C. kimlik no: ${v('kefilTc')}</p><h3>Kefilin kendi el yazısıyla dolduracağı bölüm</h3><table><tr><td>Sorumlu olunan azami tutar</td><td><br><br></td></tr><tr><td>Kefalet tarihi</td><td><br><br></td></tr><tr><td>Kefaletin türü (müteselsil ise yazılır)</td><td><br><br></td></tr></table><h3>Eşin rızası</h3><p>Eşim ${v('kefil')} tarafından verilen bu kefalete, yukarıda yazılı azami tutarla sınırlı olarak rıza gösteriyorum. Tarih: ................</p>`+imza('Kefil<br>'+v('kefil'),'Kefilin eşi<br>'+v('es'),'Kiraya veren<br>'+v('sahip'))},

{id:'altkira',ad:'Ev arkadaşı ve alt kira izni',ozet:'Kiracının evi paylaşması ya da kısmen kiralaması için mal sahibinin yazılı izni.',grup:'Eve girerken',
 alan:[A.sahip,A.kiraci,A.adres,A.sozTarih,['kisiAd','Eve gelecek kişi','text'],['kapsam','İzin verilen bölüm','text','Örneğin: bir oda ve ortak alanlar'],['izinBas','İznin başlangıcı','date'],A.tarih],
 not:'Yazılı izin yoksa kiracı evi başkasına kiralayamaz (TBK m. 322).',
 govde:(v,t)=>`<h2>ALT KİRA VE BİRLİKTE OTURMA İZNİ</h2><p>${v('adres')} adresindeki evin kiraya vereni olarak, ${t('sozTarih')} tarihli sözleşmenin kiracısı ${v('kiraci')} tarafından, evin aşağıdaki bölümünün ${v('kisiAd')} kullanımına verilmesine izin veriyorum.</p><table><tr><td>İzin verilen bölüm</td><td>${v('kapsam')}</td></tr><tr><td>Başlangıç</td><td>${t('izinBas')}</td></tr></table>`+madde(['Bu izin asıl kira sözleşmesinin şartlarını değiştirmez. Kiracı, kiraya verene karşı sorumlu olmaya devam eder.','İzin yalnızca adı yazılı kişi için geçerlidir.','Asıl kira sözleşmesi sona erdiğinde kullanım hakkı da sona erer.'])+`<p>Tarih: ${t('tarih')}</p>`+imza('Kiraya veren<br>'+v('sahip'),'Kiracı<br>'+v('kiraci'),'Eve gelecek kişi<br>'+v('kisiAd'))},

{id:'artis',ad:'Kira artış protokolü',ozet:'Yeni kira yılının tutarını iki tarafın imzasıyla belirler.',grup:'Otururken',
 alan:[A.sahip,A.kiraci,A.adres,A.sozTarih,['eski','Şu anki kira (TL)','number'],['oran','Artış oranı (%)','number',`${ARTIS.donem} yenilemelerinde üst sınır ${String(ARTIS.oran).replace('.',',')}`],['yeni','Yeni kira (TL)','number'],['yeniBas','Yeni kiranın başlangıcı','date'],A.tarih],
 not:'Üst sınır, TÜFE’nin on iki aylık ortalamasıdır ve her ay değişir. Sözleşmenin yenilendiği ayda geçerli oranı kullanın.',
 govde:(v,t,p,y)=>`<h2>KİRA ARTIŞ PROTOKOLÜ</h2><p>${v('adres')} adresindeki eve ilişkin ${t('sozTarih')} tarihli kira sözleşmesinin tarafları, yeni kira yılı için aşağıdaki konularda anlaşmıştır.</p><table><tr><td>Şu anki aylık kira</td><td>${p('eski')}</td></tr><tr><td>Artış oranı</td><td>%${v('oran').replace('.',',')}</td></tr><tr><td>Yeni aylık kira</td><td>${p('yeni')} ${y('yeni')}</td></tr><tr><td>Başlangıç</td><td>${t('yeniBas')}</td></tr></table>`+madde(['Artış, bir önceki kira yılının tüketici fiyat endeksindeki on iki aylık ortalamalara göre değişim oranını geçemez. Geçen kısım uygulanmaz (TBK m. 344).','Sözleşmenin diğer şartları aynen devam eder.','Bu protokol sözleşmenin ekidir ve iki nüsha düzenlenmiştir.'])+`<p>Tarih: ${t('tarih')}</p>`+imza('Kiraya veren<br>'+v('sahip'),'Kiracı<br>'+v('kiraci'))},

{id:'makbuz',ad:'Kira ödeme makbuzu',ozet:'Alınan bir aylık kirayı belgeler.',grup:'Otururken',
 alan:[A.sahip,A.kiraci,A.adres,['donem','Hangi ayın kirası','text','Örneğin: Aralık 2026'],A.kira,['sekil','Ödeme şekli','text'],A.tarih],
 not:'Konut kirasının banka veya PTT üzerinden ödenmesi esastır. Makbuzu banka kaydıyla birlikte saklayın.',
 govde:(v,t,p,y)=>`<h2>KİRA ÖDEME MAKBUZU</h2><table><tr><td>Ödeyen kiracı</td><td>${v('kiraci')}</td></tr><tr><td>Ev</td><td>${v('adres')}</td></tr><tr><td>Dönem</td><td>${v('donem')}</td></tr><tr><td>Tutar</td><td>${p('kira')} ${y('kira')}</td></tr><tr><td>Ödeme şekli</td><td>${v('sekil')}</td></tr><tr><td>Tarih</td><td>${t('tarih')}</td></tr></table><p>Yukarıda yazılı dönemin kirasını eksiksiz aldım.</p>`+imza('Kiraya veren<br>'+v('sahip'))},

{id:'ariza',ad:'Arıza ve onarım bildirimi',ozet:'Kiracının evdeki sorunu mal sahibine yazılı olarak iletmesi için.',grup:'Otururken',
 alan:[A.kiraci,A.sahip,A.adres,['arizaTarih','Sorunun fark edildiği tarih','date'],['ariza','Sorun','area'],['gunSure','Onarım için istenen süre (gün)','number'],A.tarih],
 not:'Kiracı, kendisinin gidermekle yükümlü olmadığı sorunları gecikmeden bildirmelidir. Fotoğraf ekleyin.',
 govde:(v,t)=>`<h2>ARIZA VE ONARIM BİLDİRİMİ</h2><p>Sayın ${v('sahip')},</p><p>Kiracısı olduğum ${v('adres')} adresindeki evde ${t('arizaTarih')} tarihinde aşağıdaki sorun ortaya çıkmıştır:</p><p>${v('ariza')}</p><p>Sorun olağan kullanımımdan kaynaklanmamıştır. Bu bildirimin size ulaşmasından itibaren ${v('gunSure')} gün içinde giderilmesini, giderilmediği takdirde Türk Borçlar Kanunu’ndan doğan haklarımı kullanacağımı bildiririm.</p><p>Tarih: ${t('tarih')}</p>`+imza('Kiracı<br>'+v('kiraci'))},

{id:'ihtar',ad:'Ödenmeyen kira ihtarı',ozet:'Geciken kira için en az 30 gün süre veren yazılı bildirim.',grup:'Otururken',
 alan:[A.sahip,A.kiraci,A.adres,A.sozTarih,['donem','Ödenmeyen ay veya aylar','text'],['borc','Toplam borç (TL)','number'],['iban','Ödeme yapılacak IBAN','text'],A.tarih],
 not:'Konutta süre en az 30 gündür ve bildirimin ertesi günü işlemeye başlar (TBK m. 315). İspat için noterden göndermek en güvenli yoldur.',
 govde:(v,t,p,y)=>`<h2>KİRA BORCU İHTARI</h2><p>Sayın ${v('kiraci')},</p><p>${t('sozTarih')} tarihli sözleşmeyle kiracısı olduğunuz ${v('adres')} adresindeki evin ${v('donem')} dönemine ait toplam ${p('borc')} ${y('borc')} kira borcu ödenmemiştir.</p><p>Borcun, bu ihtarın size ulaştığı tarihi izleyen günden itibaren <b>30 (otuz) gün</b> içinde ${v('iban')} numaralı hesaba ödenmesini, ödenmediği takdirde Türk Borçlar Kanunu’nun 315. maddesi uyarınca sözleşmenin feshedileceğini ve yasal yollara başvurulacağını bildiririm.</p><p>Tarih: ${t('tarih')}</p>`+imza('Kiraya veren<br>'+v('sahip'))},

{id:'fesih',ad:'Kiracı çıkış bildirimi',ozet:'Süre sonunda çıkmak isteyen kiracı en az 15 gün önce gönderir.',grup:'Evden çıkarken',
 alan:[A.kiraci,A.sahip,A.adres,A.sozTarih,['bitis','Sözleşmenin bitiş tarihi','date'],['bosalt','Evin boşaltılacağı tarih','date'],['es','Eşin adı (aile konutuysa)','text'],A.tarih],
 not:'Bildirim yazılı olmalıdır (TBK m. 348). Ev aile konutuysa eşin açık rızası gerekir. Süre bitmeden çıkılırsa, ev makul sürede yeniden kiralanana kadar kira borcu devam edebilir (TBK m. 325).',
 govde:(v,t)=>`<h2>KİRA SÖZLEŞMESİNİ SONA ERDİRME BİLDİRİMİ</h2><p>Sayın ${v('sahip')},</p><p>${v('adres')} adresindeki eve ilişkin ${t('sozTarih')} tarihli kira sözleşmesini, ${t('bitis')} tarihinde dolacak sürenin sonunda yenilemeyeceğimi Türk Borçlar Kanunu’nun 347. maddesi uyarınca bildiririm.</p><p>Evi ${t('bosalt')} tarihinde boşaltıp anahtarları teslim edeceğim. Aynı gün evi birlikte inceleyerek çıkış tutanağı düzenlemeyi ve depozitomun iadesini rica ederim.</p><p>Tarih: ${t('tarih')}</p>`+imza('Kiracı<br>'+v('kiraci'),'Fesih için rızam vardır (eş)<br>'+v('es'))},

{id:'cikis',ad:'Çıkış ve depozito iade tutanağı',ozet:'Anahtar teslimini, evin son hâlini ve depozitonun iadesini belgeler.',grup:'Evden çıkarken',
 alan:[A.sahip,A.kiraci,A.adres,['teslim','Boşaltma tarihi','date'],['elektrik','Elektrik sayacı','text'],['su','Su sayacı','text'],['gaz','Doğal gaz sayacı','text'],['hasar','Kiracının sorumlu olduğu hasarlar','area','Yoksa “yoktur” yazın'],['depo','Alınan depozito (TL)','number'],['kesinti','Kesinti (TL)','number'],['iade','İade edilen (TL)','number']],
 not:'Kiraya veren, kiracının sorumlu olduğu eksikleri geri alırken hemen yazılı bildirmelidir; aksi hâlde kiracı sorumluluktan kurtulur (TBK m. 335). Olağan eskime için kesinti yapılamaz.',
 govde:(v,t,p)=>`<h2>EVDEN ÇIKIŞ VE DEPOZİTO İADE TUTANAĞI</h2><table><tr><td>Kiraya veren</td><td>${v('sahip')}</td></tr><tr><td>Kiracı</td><td>${v('kiraci')}</td></tr><tr><td>Ev</td><td>${v('adres')}</td></tr><tr><td>Boşaltma tarihi</td><td>${t('teslim')}</td></tr><tr><td>Elektrik sayacı</td><td>${v('elektrik')}</td></tr><tr><td>Su sayacı</td><td>${v('su')}</td></tr><tr><td>Doğal gaz sayacı</td><td>${v('gaz')}</td></tr></table><h3>Kiracının sorumlu olduğu hasarlar</h3><p>${v('hasar')}</p><h3>Depozito hesabı</h3><table><tr><td>Alınan depozito</td><td>${p('depo')}</td></tr><tr><td>Kesinti</td><td>${p('kesinti')}</td></tr><tr><td>İade edilen</td><td>${p('iade')}</td></tr></table><p>Ev boşaltılmış, anahtarlar teslim edilmiş ve ev birlikte incelenmiştir.</p>`+imza('Teslim alan<br>'+v('sahip'),'Teslim eden<br>'+v('kiraci'))},

{id:'anlasma',ad:'Karşılıklı sona erdirme anlaşması',ozet:'İki taraf da istiyorsa kirayı kararlaştırılan tarihte bitirir.',grup:'Evden çıkarken',
 alan:[A.sahip,A.sahipTc,A.kiraci,A.kiraciTc,A.adres,A.sozTarih,['bosalt','Evin boşaltılacağı tarih','date'],['depo','İade edilecek depozito (TL)','number'],A.tarih],
 not:'İmzalamadan önce iki taraf da özgürce karar vermiş olmalıdır. Baskı altında imzalanan belge iptal edilebilir.',
 govde:(v,t,p)=>`<h2>KİRA SÖZLEŞMESİNİ SONA ERDİRME ANLAŞMASI</h2>${taraflar(v)}`+madde([`Taraflar ${t('sozTarih')} tarihli kira sözleşmesini ${t('bosalt')} tarihinde sona erdirme konusunda anlaşmıştır.`,'Kiracı bu tarihte evi boşaltır ve anahtarları teslim eder. Kira ve giderler bu tarihe kadar hesaplanır.',`Kiracının sorumlu olduğu bir borç veya hasar yoksa ${p('depo')} depozito, evin tesliminde iade edilir.`,'Evin durumu, teslim günü birlikte düzenlenecek çıkış tutanağına yazılır.'])+`<p>Tarih: ${t('tarih')}</p>`+imza('Kiraya veren<br>'+v('sahip'),'Kiracı<br>'+v('kiraci'))},

{id:'tahliye',ad:'Tahliye taahhütnamesi',ozet:'Kiracının evi belirli bir tarihte boşaltacağını yazılı olarak üstlenmesi.',grup:'Evden çıkarken',
 alan:[A.sahip,A.kiraci,A.kiraciTc,A.adres,A.sozTarih,['teslim','Evin kiracıya teslim edildiği tarih','date'],['bosalt','Evin boşaltılacağı tarih','date'],['es','Eşin adı (aile konutuysa)','text'],A.tarih],
 not:'Kiracılar dikkat: Bu belgeyi imzalamak zorunda değilsiniz ve tarihleri boş bir belge asla imzalamayın. Taahhüt, ev teslim edildikten sonra verilmiş olmalıdır (TBK m. 352).',
 govde:(v,t)=>`<h2>TAHLİYE TAAHHÜTNAMESİ</h2><p>${t('sozTarih')} tarihli kira sözleşmesiyle kiracısı olduğum ve ${t('teslim')} tarihinde teslim aldığım ${v('adres')} adresindeki evi, <b>${t('bosalt')}</b> tarihinde kayıtsız ve şartsız boşaltarak kiraya veren ${v('sahip')} kişisine teslim edeceğimi kendi özgür irademle kabul ve taahhüt ederim.</p><p>Taahhüdün düzenlendiği tarih: ${t('tarih')}</p><p>Kiracının T.C. kimlik no: ${v('kiraciTc')}</p>`+imza('Kiracı<br>'+v('kiraci'),'Rızam vardır (eş)<br>'+v('es'))},
];
