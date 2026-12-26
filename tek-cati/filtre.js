// Kiralık konut filtreleri. Kapsam, büyük ilan sitelerinin kiralık konut filtreleri esas alınarak hazırlandı.
const ODA_TIP='Kiralık oda';
const TIPLER=[ODA_TIP,'Daire','Rezidans','Müstakil ev','Villa','Sıra ev','İkiz ev','Dubleks','Tripleks','Yazlık','Loft daire','Bungalov','Köy evi','Çiftlik evi','Dağ evi','Köşk','Yalı','Yalı dairesi','Prefabrik','Kooperatif','Bina'];
const ODA=['1+0','1+1','1.5+1','2+0','2+1','2.5+1','2+2','3+0','3+1','3.5+1','3+2','3+3','4+0','4+1','4.5+1','4+2','4+3','4+4','5+0','5+1','5+2','5+3','5+4','6+1','6+2','6+3','6+4','7+1','7+2','7+3','8+1','8+2','8+3','8+4','9 ve üzeri'];
const ISITMA=['Kombi (doğal gaz)','Merkezi','Merkezi (pay ölçer)','Yerden ısıtma','Klima','Kat kaloriferi','Doğal gaz sobası','Soba','Şömine','Isı pompası','Güneş enerjisi','Jeotermal','Fancoil','VRV','Isıtma yok'];
// İş yerleri ana sayfada gösterilmez; yalnızca arama sayfasındaki "İş yeri" seçeneğiyle açılır.
const ISYERI=['Ofis','Mağaza','Depo'], isyeriMi=l=>ISYERI.includes(l.tip);
const SURE=['Bir yıl ve üzeri','Orta dönem (4-11 ay)']; // günlük ve tatil kiralaması, arsa ve tarla bilerek yok
const OZ={
 isOz:['Cadde üzerinde','Vitrin','Köşe konum','Toplantı odası','Mutfak','Tuvalet','Klima','Yüksek tavan','Yük asansörü','Rampa','Tır girişi','Raf sistemi','Sanayi elektriği'],
 kime:['Öğrenci','Yaşlı','Engelli','Aile','Şirket çalışanı'],
 paylasim:['Kendine ait oda','Ortak oda','Özel banyo','Ortak banyo','Ortak mutfak','Ortak salon','Faturalar dahil'],
 evde:['Ev sahibi','Kadınlar','Erkekler','Karma','Aile'],
 cephe:['Kuzey','Güney','Doğu','Batı'],
 banyoOz:['Ebeveyn banyosu','Duşakabin','Küvet','Jakuzi','Hilton banyo','Alaturka tuvalet','Çamaşır makinesi','Çamaşır kurutma makinesi'],
 dekor:['Beyaz eşya','Çelik kapı','Giyinme odası','Gömme dolap','Çamaşır odası','Kiler','Duvar kâğıdı','Parke zemin','Laminat zemin','Seramik zemin','Mermer zemin','Spot aydınlatma','Panjur','Isıcam','Klima','Vestiyer','Teras'],
 mutfakOz:['Ankastre mutfak','Hazır mutfak','Buzdolabı','Fırın','Bulaşık makinesi','Set üstü ocak','Kahvaltı köşesi'],
 altyapi:['Fiber internet','ADSL','Wi-Fi','Akıllı ev','Alarm','Kablo TV ve uydu','Intercom','Yüz tanıma ve parmak izi'],
 bina:['Güvenlik','Kamera sistemi','Görüntülü diafon','Kapıcı','Müstakil bahçe','Ortak bahçe','Isı yalıtımı','Ses yalıtımı','Jeneratör','Hidrofor','Su deposu','Yangın merdiveni','Araç şarj istasyonu','Şömine','Barbekü'],
 sosyal:['Açık havuz','Kapalı havuz','Spor salonu','Sauna','Hamam','Çocuk parkı','Basketbol sahası','Tenis kortu','Engelliye uygun'],
 ulasim:['Metro','Metrobüs','Marmaray','Tramvay','Otobüs durağı','Tren istasyonu','İskele','Havaalanı','Ana yol','Caddeye yakın','Denize sıfır','Denize yakın','Boğaz köprüleri','Avrasya Tüneli'],
 cevre:['Okul','Üniversite','Hastane','Market','Alışveriş merkezi','Park','Cami','Eczane','Semt pazarı'],
 manzara:['Deniz','Boğaz','Göl','Şehir','Doğa','Havuz'],
};
const kova=(n,s)=>s.find(([,a,b])=>n>=a&&n<=b)?.[0];
const YAS=[['Sıfır bina',0,0],['1-5',1,5],['6-10',6,10],['11-15',11,15],['16-20',16,20],['21 ve üzeri',21,999]];
const KATLAR=[['1-5 kat',1,5],['6-10 kat',6,10],['11 kat ve üzeri',11,999]];
const KAT=['Bodrum','Bahçe katı','Zemin','Yüksek giriş','Ara kat','En üst kat','Çatı katı','Teras katı','Müstakil'];
const varYok=['Var','Yok'], o=(k,ad,sec,x={})=>({k,ad,sec,deger:l=>l[k],...x}), a=(k,ad,b)=>({k,ad,aralik:1,b,deger:l=>l[k]}), ve=(k,ad)=>o(k,ad,OZ[k],{ve:1});
const FILTRE=[
 ['Temel',[o('tip','Konut tipi',TIPLER,{ac:1}),{...o('istip','İş yeri tipi',ISYERI,{ac:1}),deger:l=>l.tip},a('kira','Aylık kira','TL'),{...o('oda','Oda sayısı',[ODA_TIP,...ODA],{ac:1}),deger:l=>l.tip===ODA_TIP?ODA_TIP:l.oda},ve('paylasim','Kiralık odanın özellikleri'),o('evde','Evde kim yaşıyor',OZ.evde),o('esya','Eşya durumu',['Eşyalı','Eşyasız']),o('sure','Kiralama süresi',SURE),ve('kime','Kime uygun'),o('kimden','Kimden',['Sahibinden','Emlakçıdan','Kiracıdan'])]],
 ['Bütçe',[{...a('tasinma','Taşınma maliyeti','TL'),deger:l=>maliyet(l)},a('aidat','Aylık aidat','TL'),o('depoK','Depozito',['Depozitosuz','1 kira','2 kira','3 kira'],{deger:l=>['Depozitosuz','1 kira','2 kira','3 kira'][Math.ceil(l.depo/l.kira)]})]],
 ['Ölçü ve bina',[a('m2','Brüt alan','m²'),a('net','Net alan','m²'),a('acik','Açık alan','m²'),a('arazi','Arazi','m²'),o('banyoS','Banyo sayısı',['1','2','3','4','5 ve üzeri'],{deger:l=>l.banyo>4?'5 ve üzeri':String(l.banyo)}),o('yasK','Bina yaşı',YAS.map(x=>x[0]),{deger:l=>kova(l.yas,YAS)}),o('katK','Bulunduğu kat',KAT),o('katlarK','Binadaki kat sayısı',KATLAR.map(x=>x[0]),{deger:l=>kova(l.katlar,KATLAR)}),o('isitma','Isıtma',ISITMA),o('enerji','Enerji sınıfı',[...'ABCDEFG'])]],
 ['Kullanım',[ve('isOz','İş yeri özellikleri'),o('balkon','Balkon',varYok),o('asansor','Asansör',varYok),o('otopark','Otopark',['Açık otopark','Kapalı otopark','Açık ve kapalı','Yok']),o('mutfak','Mutfak',['Açık (Amerikan)','Kapalı']),o('site','Site içinde',['Evet','Hayır']),o('kullanim','Kullanım durumu',['Boş','Kiracılı','Mülk sahibi oturuyor']),o('evcil','Evcil hayvan',['Kabul edilir','Kabul edilmez']),o('cephe','Cephe',OZ.cephe)]],
 ['İç özellikler',[ve('banyoOz','Banyo'),ve('dekor','Oda ve dekorasyon'),ve('mutfakOz','Mutfak donanımı'),ve('altyapi','İnternet ve altyapı')]],
 ['Bina ve çevre',[ve('bina','Bina özellikleri'),ve('sosyal','Sosyal imkânlar'),ve('ulasim','Ulaşım'),ve('cevre','Yakınında'),o('manzara','Manzara',OZ.manzara)]],
 ['İlan',[o('gunK','İlan tarihi',['Son 24 saat','Son 3 gün','Son 7 gün','Son 15 gün','Son 30 gün'],{tek:1,test:(l,x)=>l.gun<={'Son 24 saat':0,'Son 3 gün':3,'Son 7 gün':7,'Son 15 gün':15,'Son 30 gün':30}[x]}),o('medya','İlan içeriği',['Videolu','360 tur','Görüntülü arama','Fiyatı düştü'],{ve:1})]],
];
const TUM=FILTRE.flatMap(g=>g[1]);
const YALNIZ_KONUT=['tip','oda','sure','kime','paylasim','evde','banyoS','balkon','mutfak','evcil','banyoOz','dekor','mutfakOz','sosyal','manzara'],YALNIZ_IS=['istip','isOz'];
const turde=(k,is)=>!(is?YALNIZ_KONUT:YALNIZ_IS).includes(k), filtreler=is=>FILTRE.map(([ad,ds])=>[ad,ds.filter(d=>turde(d.k,is))]).filter(g=>g[1].length);
const uyar1=(d,l,x)=>{if(d.test)return d.test(l,x);const v=d.deger(l);return Array.isArray(v)?v.includes(x):v===x};
// f: {is (iş yeri mi), il, ilce, q, sec:{anahtar:[...]}, en:{anahtar:[min,max]}}
function gecer(l,f,haric){
  if(isyeriMi(l)!==!!f.is)return false;
  if(haric!=='il'&&f.il&&l.il!==f.il)return false;
  if(haric!=='il'&&haric!=='ilce'&&f.ilce&&l.ilce!==f.ilce)return false;
  const q=(f.q||'').trim().toLocaleLowerCase('tr');
  if(q&&!q.split(/\s+/).every(w=>[l.il,l.ilce,l.mah,l.tip,l.oda,l.metin].join(' ').toLocaleLowerCase('tr').includes(w)))return false;
  return TUM.every(d=>{if(d.k===haric)return true;
    if(d.aralik){const r=f.en[d.k];if(!r)return true;const v=d.deger(l);return(r[0]===''||r[0]==null||v>=+r[0])&&(r[1]===''||r[1]==null||v<=+r[1])}
    const s=f.sec[d.k];if(!s?.length)return true;return d.ve?s.every(x=>uyar1(d,l,x)):s.some(x=>uyar1(d,l,x))});
}
