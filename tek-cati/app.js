{
const $=(s,k=document)=>k.querySelector(s), $$=(s,k=document)=>[...k.querySelectorAll(s)];
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sayi=n=>new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2}).format(n), tl=n=>new Intl.NumberFormat('tr-TR',{minimumFractionDigits:Number.isInteger(+n)?0:2,maximumFractionDigits:2}).format(n)+' TL';
const iki=n=>String(n).padStart(2,'0'), gunStr=d=>`${d.getFullYear()}-${iki(d.getMonth()+1)}-${iki(d.getDate())}`;
const tarih=s=>{const [y,a,g]=s.split('-').map(Number);return new Date(y,a-1,g)}, bugun=()=>{const d=new Date;return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
const uzun=d=>d.toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'}), fark=(a,b)=>Math.round((a-b)/864e5);
const kucuk=s=>s.toLocaleLowerCase('tr');
function yazi(n){ // tutarı yazıyla: 42000 -> kırk iki bin
  n=Math.floor(+n);if(!n||n<0||n>999999999)return'';
  const b=['','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz'],o=['','on','yirmi','otuz','kırk','elli','altmış','yetmiş','seksen','doksan'];
  const uc=k=>[k>=200?b[k/100|0]:'',k>=100?'yüz':'',o[(k%100)/10|0],b[k%10]].filter(Boolean).join(' ');
  const m=n/1e6|0,t=(n%1e6)/1e3|0,k=n%1e3;
  return [m?uc(m)+' milyon':'',t?(t===1?'bin':uc(t)+' bin'):'',uc(k)].filter(Boolean).join(' ');
}
const IK={ara:'<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 5 5"/>',favoriler:'<path d="M12 20.5C-3 11 6 1.500 12 7.500c6-6 15 3.500 0 13z"/>','ilan-ver':'<path d="M12 5v14M5 12h14"/>',sozlesmeler:'<path d="M6 2.500h8l5 5v14H6zM9.500 12h6M9.500 16h6"/>',panelim:'<path d="m3 11 9-7 9 7M5.500 10v10.500h13V10M12 14v6"/>'};
const KALP=`<svg viewBox="0 0 24 24" aria-hidden="true">${IK.favoriler}</svg>`, TIK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10.500 4 4 8-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ROL={kiraci:'Kiracı',sahip:'Mal sahibi',emlak:'Emlakçı',firma:'İnşaat firması'};

// ---- durum ----
const BOS={f:{il:'',ilce:'',q:'',sec:{},en:{},sira:'yeni'},hk:25000,arama:[],fav:[],uye:null,kiralar:[],ilanlar:[],mesaj:{},belge:[],form:{},yeni:{adim:1},kayit:{rol:'kiraci'}};
const ANAHTAR='tek-cati-1'; let S=structuredClone(BOS), depoVar=false, gizli={};
try{const k=JSON.parse(localStorage.getItem(ANAHTAR));if(k){S={...S,...k,f:k.f?.sec?{...S.f,...k.f}:S.f};S.ilanlar=S.ilanlar.map(tamamla);depoVar=true}}catch{}
const kaydet=()=>{try{localStorage.setItem(ANAHTAR,JSON.stringify(S));return true}catch{return false}};
const hot=window.claude?.hot; hot?.snapshot?.(()=>S);
const hepsi=()=>[...S.ilanlar,...ILANLAR.filter(l=>!S.ilanlar.some(x=>x.asil===l.id))], bul=id=>[...S.ilanlar,...ILANLAR].find(l=>l.id===+id);
let bz; const bildir=m=>{const b=$('#bildirim');b.textContent=m;b.classList.add('ac');clearTimeout(bz);bz=setTimeout(()=>b.classList.remove('ac'),2600)};
const git=h=>{if(location.hash==='#'+h)ciz();else location.hash=h};

// ---- parçalar ----
const alan=(id,et,ic,ip='')=>`<label class="alan" for="${id}">${et}${ip?`<small>${ip}</small>`:''}${ic}</label>`;
const girdi=(id,et,deger='',o={})=>alan(id,et,`<input id="${id}" type="${o.tip||'text'}" value="${e(deger)}" ${o.ek||''}>`,o.ip);
const salter=(id,et,ac,ek='')=>`<label class="salter"><input type="checkbox" role="switch" id="${id}" ${ac?'checked':''} ${ek}>${et}</label>`;
const gorsel=l=>`<img src="${e(l.foto[0])}" alt="${e(l.tip+', '+l.ilce+' '+l.mah)}" loading="lazy">`;
const favTus=l=>`<button class="tus fav" data-a="fav" data-id="${l.id}" aria-pressed="${S.fav.includes(l.id)}" aria-label="${e(l.ilce)} ilanını favorilere ekle">${KALP}</button>`;
const kart=l=>`<article class="ilan"><a href="#ilan-${l.id}"><div class="resim">${gorsel(l)}<span class="etiket">${e(l.tip)}</span></div><div class="ozet"><p class="fiyat">${tl(l.kira)}<small> / ay</small></p><h3>${e(l.ilce)}, ${e(l.mah)}</h3><p class="soft">${e(l.il)}</p><ul><li>${l.oda}</li><li>${l.m2} m²</li><li>${l.esya}</li><li>${l.kimden}</li></ul><p class="tasin">Taşınma maliyeti <b>${tl(maliyet(l))}</b></p></div></a>${favTus(l)}</article>`;
const baslik=(h,p='')=>`<div class="head"><h1>${h}</h1>${p?`<p class="soft">${p}</p>`:''}</div>`;

// ---- kira artış oranı ----
const yuzde=n=>'%'+n.toLocaleString('tr-TR',{minimumFractionDigits:2}), sonIki=()=>[ORANLAR.at(-1),ORANLAR.at(-2)];
const beklenen=()=>gunStr(bugun()).slice(0,7)>ARTIS.ay;
function OranBolum(){const [s,o]=sonIki(),d=s[1]-o[1];
  return `<section class="oran" id="oran" aria-labelledby="oran-b"><div class="ic"><div class="sayi"><h2 id="oran-b">Kira artış oranı</h2><p class="dev">${yuzde(s[1])}</p><p>${donemAd(s[0])} ayında yenilenen konut kiralarına en fazla bu kadar artış yapılabilir. Geçen aya göre ${sayi(Math.abs(d))} puan ${d<0?'düştü':'yükseldi'}.</p>${beklenen()?`<p class="not">${donemAd(gunStr(bugun()).slice(0,7))} oranı, TÜİK ayın ilk günlerinde açıklayınca burada görünür.</p>`:''}</div>
  <div class="hesap"><h3>Yeni kiran en fazla ne kadar olur?</h3><div class="iki">${girdi('h-kira','Şu anki kiran (TL)',S.hk,{tip:'number',ek:'min="0" inputmode="numeric"'})}${alan('h-ay','Yenileme ayı',`<select id="h-ay">${ORANLAR.slice(-12).reverse().map(([k])=>`<option value="${k}">${donemAd(k)}</option>`).join('')}</select>`)}</div><output id="h-sonuc" for="h-kira h-ay"></output><button class="btn" data-a="artisSoz">Artış protokolü hazırla</button></div>
  <figure><figcaption><b id="g-et"></b></figcaption><svg id="grafik" role="img" tabindex="0" aria-label="Aylara göre yasal kira artış oranı. ${donemAd(ORANLAR[0][0])} ${yuzde(ORANLAR[0][1])}, ${donemAd(s[0])} ${yuzde(s[1])}."></svg><details><summary>Ay ay tablo</summary><div class="tablo"><table><tr><th>Yenileme ayı</th><th>Üst sınır</th></tr>${[...ORANLAR].reverse().map(([k,v])=>`<tr><td>${donemAd(k)}</td><td>${yuzde(v)}</td></tr>`).join('')}</table></div></details></figure>
  <p class="kaynak">Kaynak: TÜİK, TÜFE on iki aylık ortalamalara göre değişim, ${uzun(tarih(ORAN_ACIKLAMA))} açıklaması. Dayanak: Türk Borçlar Kanunu m. 344. Beş yılı dolan sözleşmelerde kirayı hâkim belirleyebilir.</p></div></section>`}
function hesapla(){const k=+$('#h-kira').value,o=ORANLAR.find(x=>x[0]===$('#h-ay').value)[1],y=Math.floor(k*(100+o))/100;S.hk=$('#h-kira').value;kaydet();$('#h-sonuc').innerHTML=k>0?`<strong>${tl(y)}</strong><span>Artış en fazla ${tl(Math.round((y-k)*100)/100)} (${yuzde(o)})</span>`:'<span>Kiranı yaz, yeni tutarı görelim.</span>'}
let secN=null;
function grafik(){const g=$('#grafik');if(!g)return;const w=g.clientWidth,h=200,n=ORANLAR.length,mx=Math.ceil(Math.max(...ORANLAR.map(x=>x[1]))/20)*20,X=i=>8+i*(w-22)/(n-1),Y=v=>h-26-v/mx*(h-50),i=secN??n-1,[k,v]=ORANLAR[i];
  g.setAttribute('viewBox',`0 0 ${w} ${h}`);$('#g-et').textContent=`${donemAd(k)}: ${yuzde(v)}`;
  g.innerHTML=[0,20,40,60].filter(t=>t<=mx).map(t=>`<path d="M0 ${Y(t)}H${w}" class="iz"/><text x="0" y="${Y(t)-5}">${t?'%'+t:''}</text>`).join('')+ORANLAR.map(([a],j)=>a.endsWith('-01')?`<text x="${X(j)}" y="${h-6}">${a.slice(0,4)}</text>`:'').join('')+`<path class="cizgi" d="M${ORANLAR.map((o,j)=>X(j).toFixed(1)+' '+Y(o[1]).toFixed(1)).join('L')}"/><path d="M${X(i)} ${Y(v)}V${h-26}" class="isaret"/><circle cx="${X(i)}" cy="${Y(v)}" r="6"/>`}

// ---- arama ----
const suz=(f=S.f)=>hepsi().filter(l=>gecer(l,f)).sort({yeni:(a,b)=>a.gun-b.gun,ucuz:(a,b)=>a.kira-b.kira,pahali:(a,b)=>b.kira-a.kira,tasin:(a,b)=>maliyet(a)-maliyet(b),genis:(a,b)=>b.m2-a.m2,birim:(a,b)=>a.kira/a.m2-b.kira/b.m2}[f.sira]||(()=>0));
const ilSec=(id,v)=>`<select id="${id}"><option value="">Tüm Türkiye</option>${[...new Set(hepsi().map(l=>l.il))].sort((a,b)=>a.localeCompare(b,'tr')).map(i=>`<option ${i===v?'selected':''}>${e(i)}</option>`).join('')}</select>`;
const VITRIN=[['Daire','bina1'],['Villa','villa2'],['Müstakil ev','ev1'],['Rezidans','kule2'],['Yazlık','yazlik'],['Bungalov','bungalov'],['Loft daire','salon4'],['Dağ evi','bungalov2'],['Köy evi','ev3'],['Köşk','ev2']];
function Ara(){const [s]=sonIki(),L=hepsi();
  return `<section class="kahraman"><img src="foto/villa1.jpg" alt="Havuzlu beyaz villa"><div class="ust-yazi"><h1>Türkiye’nin bütün kiralık evleri</h1><p>Sahibinden ya da emlakçıdan, hepsi doğrulanmış ilan.</p></div>
  <form class="konsol" id="hizli">${alan('a-il','Nerede?',ilSec('a-il',S.f.il))}${alan('a-tip','Nasıl bir ev?',`<select id="a-tip"><option value="">Tüm konut tipleri</option>${TIPLER.map(t=>`<option>${t}</option>`).join('')}</select>`)}${alan('a-max','En fazla kira (TL)','<input id="a-max" type="number" min="0" step="any" inputmode="numeric" placeholder="Sınır yok">')}<button class="btn ana">Evleri göster</button></form></section>
  ${OranBolum()}
  <section class="bolum"><div class="row bas"><h2>Konut tipine göre</h2><span class="row oklar"><button class="tus" data-a="serit" data-v="-1" aria-label="Önceki tipler">${OK(180)}</button><button class="tus" data-a="serit" data-v="1" aria-label="Sonraki tipler">${OK(0)}</button></span></div><div class="serit" id="serit" tabindex="0" aria-label="Konut tipleri">${VITRIN.map(([t,f])=>`<button data-a="tip" data-v="${t}"><img src="foto/${f}.jpg" alt="" loading="lazy"><b>${t}</b><span>${L.filter(l=>l.tip===t).length} ilan</span></button>`).join('')}</div></section>
  <section class="bolum"><div class="row bas"><h2>Yeni eklenenler</h2><a class="btn" href="#evler">Tüm evler</a></div><div class="izgara">${[...L].sort((a,b)=>a.gun-b.gun).slice(0,8).map(kart).join('')}</div></section>
  <section class="bolum yardim"><img src="foto/salon2.jpg" alt="" loading="lazy"><div class="stack"><h2>Sözleşmeni burada hazırla</h2><p>Kira sözleşmesinden teslim tutanağına ${SOZLESMELER.length} belge örneği. Doldur, indir, imzala. Üyelik istemez, ücret alınmaz.</p><div class="row"><a class="btn ana" href="#sozlesmeler">Örneklere bak</a><a class="btn" href="#panelim">Kiranı takip et</a></div></div></section>`}
const OK=d=>`<svg viewBox="0 0 24 24" width="20" aria-hidden="true" style="transform:rotate(${d}deg)"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function filtreGrup(d){const f=S.f,sec=f.sec[d.k]||[];
  if(d.aralik){const r=f.en[d.k]||['',''];return `<details class="fg" data-g="${d.k}" ${d.k==='kira'||r.some(x=>x!=='')?'open':''}><summary>${d.ad}<i data-say="${d.k}"></i></summary><div class="iki dip">${['En az','En çok'].map((t,i)=>`<label class="alan" for="r-${d.k}-${i}"><small>${t} (${d.b})</small><input id="r-${d.k}-${i}" type="number" min="0" step="any" inputmode="numeric" data-en="${d.k}" data-i="${i}" value="${e(r[i])}"></label>`).join('')}</div></details>`}
  const uz=d.sec.length>9;
  return `<details class="fg" data-g="${d.k}" ${d.ac||sec.length?'open':''}><summary>${d.ad}<i data-say="${d.k}"></i></summary><div class="secler ${uz?'kisa':''}">${d.sec.map((x,i)=>`<label><input type="checkbox" id="c-${d.k}-${i}" data-c="${d.k}" value="${e(x)}" ${sec.includes(x)?'checked':''}><span>${x}</span><em data-n="${d.k}|${i}"></em></label>`).join('')}</div>${uz?`<button type="button" class="link" data-a="hepsiniAc" aria-expanded="false">Tümünü göster (${d.sec.length})</button>`:''}</details>`}
function ilceSec(){const v=[...new Set(hepsi().filter(l=>l.il===S.f.il).map(l=>l.ilce))].sort((a,b)=>a.localeCompare(b,'tr'));return `<option value="">${S.f.il?'Tüm ilçeler':'Önce il seç'}</option>${v.map(i=>`<option ${i===S.f.ilce?'selected':''}>${e(i)}</option>`).join('')}`}
function Evler(){const f=S.f;return `<div class="evler"><aside class="filtre" id="filtre" aria-label="Filtreler"><div class="row bas fbas"><h2>Filtreler</h2><button class="link" data-a="temizle">Temizle</button><button class="btn kapat" data-a="filtreKapat">Kapat</button></div>
  <div class="stack konum">${alan('f-il','İl',ilSec('f-il',f.il))}${alan('f-ilce','İlçe',`<select id="f-ilce" ${f.il?'':'disabled'}>${ilceSec()}</select>`)}${girdi('f-q','Mahalle veya kelime',f.q,{ek:'placeholder="Örneğin havuzlu, Cunda" autocomplete="off"'})}</div>
  ${FILTRE.map(([ad,ds])=>`<h3>${ad}</h3>${ds.map(filtreGrup).join('')}`).join('')}<div class="falt"><button class="btn ana tam" data-a="filtreKapat" id="goster"></button></div></aside>
  <div class="sonuclar"><div class="row bas"><h1 id="adet" aria-live="polite"></h1><div class="row"><button class="btn fac" data-a="filtreAc" id="fac">Filtreler</button><label class="row" for="f-sira"><span class="gizle">Sırala</span><select id="f-sira">${[['yeni','En yeni'],['ucuz','En düşük kira'],['pahali','En yüksek kira'],['tasin','En düşük taşınma maliyeti'],['birim','En düşük m² kirası'],['genis','En geniş']].map(([v,t])=>`<option value="${v}" ${v===f.sira?'selected':''}>${t}</option>`).join('')}</select></label></div></div>
  <div class="cipler" id="cipler"></div><div class="izgara" id="sonuc"></div></div></div>`}
function cipListe(){const f=S.f,c=[];if(f.il)c.push([f.il,'il']);if(f.ilce)c.push([f.ilce,'ilce']);if(f.q.trim())c.push([`“${f.q.trim()}”`,'q']);
  for(const d of TUM){if(d.aralik){const r=f.en[d.k];if(r&&(r[0]!==''||r[1]!==''))c.push([`${d.ad}: ${r[0]!==''?sayi(r[0]):'0'} - ${r[1]!==''?sayi(r[1]):'üstü'} ${d.b}`,'en',d.k])}else for(const x of f.sec[d.k]||[])c.push([['Var','Yok','Evet','Hayır','1','2','3','4','5 ve üzeri'].includes(x)||d.k==='enerji'||d.k==='yasK'?`${d.ad}: ${x}`:x,'sec',d.k,x])}return c}
function sonuc(){if(!$('#sonuc'))return;const r=suz(),c=cipListe(),L=hepsi();
  $('#adet').textContent=r.length?`${r.length} kiralık ev`:'Bu filtrelerle ev yok';$('#goster').textContent=r.length?`${r.length} evi göster`:'Uygun ev yok';$('#fac').textContent=c.length?`Filtreler (${c.length})`:'Filtreler';
  $('#cipler').innerHTML=c.map(([t,a,k='',v=''])=>`<button class="cip" data-a="cipSil" data-t="${a}" data-k="${k}" data-v="${e(v)}" aria-label="${e(t)} filtresini kaldır">${e(t)}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2 2 8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.800"/></svg></button>`).join('')+(c.length?'<button class="link" data-a="aramaKaydet">Aramayı kaydet</button>':'');
  $('#sonuc').innerHTML=r.length?r.map(kart).join(''):'<div class="stack bosluk"><p>Son eklediğin filtreyi kaldır ya da kira aralığını genişlet.</p><div><button class="btn" data-a="temizle">Filtreleri temizle</button></div></div>';
  for(const d of TUM){const n=d.aralik?(S.f.en[d.k]?.some(x=>x!=='')?1:0):(S.f.sec[d.k]||[]).length;$(`[data-say="${d.k}"]`).textContent=n||'';if(d.aralik)continue;
    const h=L.filter(l=>gecer(l,S.f,d.ve?null:d.k));const ns=d.sec.map(x=>h.filter(l=>uyar1(d,l,x)).length),gor=[...ns.keys()].sort((a,b)=>!ns[a]-!ns[b]||a-b).slice(0,6);ns.forEach((m,i)=>{const el=$(`[data-n="${d.k}|${i}"]`),c=el.parentElement.classList;el.textContent=m;c.toggle('sifir',!m);c.toggle('gor',gor.includes(i))})}}

function Detay(id){const l=bul(id);if(!l)return baslik('Bu ilan yayında değil','Ev kiralanmış ya da ilan kaldırılmış olabilir.')+'<a class="btn" href="#evler">Diğer evlere bak</a>';
  const b=[['Konut tipi',l.tip],['Oda',l.oda],['Brüt / net',`${l.m2} / ${l.net} m²`],['Banyo',l.banyo],['Bina yaşı',l.yas||'Sıfır bina'],['Kat',l.katK==='Müstakil'?`${l.katlar} katlı ev`:`${l.kat} / ${l.katlar}, ${l.katK.toLocaleLowerCase('tr')}`],['Isıtma',l.isitma],['Aidat',l.aidat?tl(l.aidat):'Yok'],['Eşya',l.esya],['Mutfak',l.mutfak],['Balkon',l.balkon],['Asansör',l.asansor],['Otopark',l.otopark],['Site içinde',l.site],['Enerji sınıfı',l.enerji],['Evcil hayvan',l.evcil],['Kullanım',l.kullanim],...(l.acik?[['Açık alan',l.acik+' m²']]:[]),...(l.arazi?[['Arazi',sayi(l.arazi)+' m²']]:[])];
  const g=[['Cephe','cephe'],['Banyo','banyoOz'],['Oda ve dekorasyon','dekor'],['Mutfak donanımı','mutfakOz'],['Altyapı','altyapi'],['Bina','bina'],['Sosyal imkânlar','sosyal'],['Ulaşım','ulasim'],['Yakınında','cevre'],['Manzara','manzara']].filter(x=>l[x[1]].length);
  return `<div class="galeri" id="galeri" tabindex="0" aria-label="Ev fotoğrafları">${l.foto.map((s,i)=>`<div class="resim"><img src="${e(s)}" alt="${e(l.ilce)} ilanı, fotoğraf ${i+1}"></div>`).join('')}</div>
  <div class="row bas galt"><span class="kucuk soft">${l.foto.length} fotoğraf${l.temsili?', temsili':''}</span><span class="row oklar"><button class="tus" data-a="kay" data-v="-1" aria-label="Önceki fotoğraf">${OK(180)}</button><button class="tus" data-a="kay" data-v="1" aria-label="Sonraki fotoğraf">${OK(0)}</button></span></div>
  <div class="detay"><div class="stack" style="gap:30px"><div class="dbas"><div class="stack" style="gap:8px"><span class="dogru">${TIK}İlan yetkisi doğrulandı (EİDS, örnek)</span><h1>${e(l.ilce)}, ${e(l.mah)}</h1><p class="soft">${e(l.il)}, ${l.tip.toLocaleLowerCase('tr')}, ${l.oda}, ${l.m2} m²</p></div>${favTus(l)}</div>
  <p class="metin">${e(l.metin)}</p><dl class="ozellik">${b.map(([a,b])=>`<div><dt>${a}</dt><dd>${e(b)}</dd></div>`).join('')}</dl>${g.length?`<section class="stack"><h2>Özellikler</h2><dl class="gruplar">${g.map(([t,k])=>`<div><dt>${t}</dt><dd>${l[k].map(e).join(', ')}</dd></div>`).join('')}</dl></section>`:''}</div>
  <aside class="stack kayan" style="gap:18px"><section class="maliyet"><p>Aylık kira</p><strong>${tl(l.kira)}</strong><h2>Taşınma maliyeti: ${tl(maliyet(l))}</h2><dl><div><dt>İlk ay kirası</dt><dd>${tl(l.kira)}</dd></div><div><dt>Depozito${l.depo?` (${sayi(l.depo/l.kira)} kira)`:''}</dt><dd>${l.depo?tl(l.depo):'Yok'}</dd></div><div><dt>Emlakçı hizmet bedeli</dt><dd>${l.hizmet?tl(l.hizmet):'Yok'}</dd></div><div><dt>Sonraki aylar, aidat dahil</dt><dd>${tl(l.kira+l.aidat)}</dd></div></dl></section>
  <section class="plaka stack"><div><h3>${e(l.ad)}</h3><p class="soft">${ROL[l.kim]}</p></div><a class="btn ana" href="#mesaj-${l.id}">Mesaj yaz</a><button class="btn" data-a="randevu" data-id="${l.id}">Evi görmek için gün iste</button><button class="link" data-a="ilanSoz" data-id="${l.id}">Bu ev için kira sözleşmesi hazırla</button></section></aside></div>`}

function Favoriler(){const r=S.fav.map(bul).filter(Boolean);if(!r.length)return baslik('Favorilerin','Beğendiğin evlerin kalbine bas, burada yan yana karşılaştır.')+'<a class="btn ana" href="#evler">Ev ara</a>';
  const sat=[['Kira',l=>l.kira,tl],['Kira ve aidat',l=>l.kira+l.aidat,tl],['Taşınma maliyeti',maliyet,tl],['Alan',l=>-l.m2,x=>-x+' m²'],['m² başına kira',l=>Math.round(l.kira/l.m2),tl]];
  return baslik('Favorilerin')+(r.length>1?`<section class="plaka" style="margin-bottom:30px"><h2>Karşılaştırma</h2><div class="kaydir"><table class="kiyas"><tr><th></th>${r.map(l=>`<td><b>${e(l.ilce)}</b><br>${l.oda}</td>`).join('')}</tr>${sat.map(([a,fn,y])=>{const m=Math.min(...r.map(fn));return `<tr><th scope="row">${a}</th>${r.map(l=>`<td class="${fn(l)===m?'iyi':''}">${y(fn(l))}</td>`).join('')}</tr>`}).join('')}</table></div><p class="kucuk soft">Yeşil olan, o satırdaki en avantajlı ev.</p></section>`:'')+`<div class="izgara">${r.map(kart).join('')}</div>`}

// ---- ilan verme ----
const limitKalan=()=>FATURA_LIMITI-S.ilanlar.filter(l=>l.odeme==='fatura').length*ILAN_UCRETI;
function IlanVer(){
  if(!S.uye)return baslik('İlan vermek için hesap aç','Kiracılar için her şey ücretsiz. İlan başına tek ücret var: '+tl(ILAN_UCRETI)+' (örnek).')+'<a class="btn ana" href="#panelim">Hesap aç</a>';
  const y=S.yeni,a=y.adim,g=(k,et,o)=>girdi('y-'+k,et,y[k],{...o,ek:`data-y="${k}" ${o?.ek||''}`}), sayisal={tip:'number',ek:'min="0" inputmode="numeric"'};
  const ic={
  1:()=>`<h2>Evi doğrula</h2><p>Sahte ilanı önlemek için her ev, yayınlanmadan önce Ticaret Bakanlığı’nın EİDS sisteminde kontrol edilir.</p>
   <fieldset><legend>İlanı kim veriyor?</legend><div class="row">${[['sahip','Mal sahibi veya yakını'],['emlak','Yetkili emlakçı']].map(([v,t])=>`<button type="button" class="tus" data-a="ykim" data-v="${v}" aria-pressed="${(y.kim||(S.uye.rol==='emlak'?'emlak':'sahip'))===v}">${t}</button>`).join('')}</div></fieldset>
   ${g('tno','Taşınmaz numarası',{ip:'e-Devlet’te “Tapu Bilgileri Sorgulama” hizmetinde yazar. Prototipte herhangi bir sayı olur.',ek:'inputmode="numeric" required pattern="[0-9]{4,}" title="En az 4 rakam"'})}
   <button class="btn ana">Doğrula</button>`,
  2:()=>{const sc=(k,et,l,v)=>alan('y-'+k,et,`<select id="y-${k}" data-y="${k}">${l.map(o=>`<option ${o===(y[k]||v)?'selected':''}>${o}</option>`).join('')}</select>`),zor={tip:'number',ek:'min="0" required'};return `<span class="dogru">${TIK}Yetki doğrulandı (örnek)</span><h2>Evi anlat</h2><div class="iki">${sc('tip','Konut tipi',TIPLER,'Daire')}${sc('oda','Oda sayısı',ODA,'2+1')}${alan('y-il','İl',`<select id="y-il" data-y="il" required><option value="">Seç</option>${ILLER.map(i=>`<option ${i===y.il?'selected':''}>${i}</option>`).join('')}</select>`)}${g('ilce','İlçe',{ek:'required'})}${g('mah','Mahalle',{ek:'required'})}${g('m2','Brüt alan (m²)',zor)}${g('net','Net alan (m²)',sayisal)}${g('banyo','Banyo sayısı',zor)}${g('kat','Bulunduğu kat',{tip:'number',ek:'required'})}${g('katlar','Binadaki kat sayısı',{tip:'number',ek:'min="1" required'})}${g('yas','Bina yaşı',zor)}${sc('katK','Kat türü',KAT,'Ara kat')}</div>
   <h3>Ücretler</h3><div class="iki">${g('kira','Aylık kira (TL)',{tip:'number',ek:'min="1" required'})}${g('aidat','Aylık aidat (TL)',sayisal)}${g('depo','Depozito (TL)',{tip:'number',ip:'En fazla üç aylık kira',ek:'min="0"'})}</div>
   <h3>Özellikler</h3><div class="iki">${sc('isitma','Isıtma',ISITMA,ISITMA[0])}${sc('mutfak','Mutfak',['Kapalı','Açık (Amerikan)'],'Kapalı')}${sc('otopark','Otopark',['Yok','Açık otopark','Kapalı otopark','Açık ve kapalı'],'Yok')}${sc('kullanim','Kullanım durumu',['Boş','Kiracılı','Mülk sahibi oturuyor'],'Boş')}${sc('enerji','Enerji sınıfı',[...'ABCDEFG'],'C')}${g('acik','Açık alan (m²)',sayisal)}${g('arazi','Arazi (m²)',sayisal)}</div>
   <div class="row" style="gap:8px 26px">${[['esyali','Eşyalı'],['balkonV','Balkon'],['asansorV','Asansör'],['siteV','Site içinde'],['evcil','Evcil hayvan olur']].map(([k,t])=>salter('y-'+k,t,y[k],`data-y="${k}"`)).join('')}</div>
   <div>${TUM.filter(d=>OZ[d.k]).map(d=>`<details class="fg"><summary>${d.ad}<i>${y.oz?.[d.k]?.length||''}</i></summary><div class="row cokluk">${d.sec.map(x=>`<button type="button" class="tus" data-a="yoz" data-k="${d.k}" data-v="${x}" aria-pressed="${!!y.oz?.[d.k]?.includes(x)}">${x}</button>`).join('')}</div></details>`).join('')}</div>
   ${alan('y-metin','Açıklama',`<textarea id="y-metin" data-y="metin" required>${e(y.metin)}</textarea>`)}
   ${alan('foto','Fotoğraflar',`<input type="file" id="foto" accept="image/*" multiple>`,'En fazla 4. Fotoğraf eklemezsen temsili bir görsel çıkar.')}<div class="row" id="fotolar">${(y.foto||[]).map(s=>`<img src="${e(s)}" alt="Eklenen fotoğraf" style="width:88px;height:66px;object-fit:cover;border-radius:8px">`).join('')}</div>
   <div class="row"><button type="button" class="btn" data-a="ygeri">Geri</button><button class="btn ana">Ödemeye geç</button></div>`},
  3:()=>{const dolu=limitKalan()<ILAN_UCRETI,yol=dolu?'kart':(y.yol||'fatura');return `<h2>Ücreti öde</h2><p class="durum">${tl(ILAN_UCRETI)}</p><p>Büyük küçük her ilan için aynı ücret. Öne çıkarma satılmaz, sıralama herkes için eşittir. (Tutar örnektir.)</p>
   <fieldset><legend>Nasıl ödeyeceksin?</legend><div class="row"><button type="button" class="tus" data-a="yol" data-v="fatura" aria-pressed="${yol==='fatura'}" ${dolu?'disabled':''}>Faturama yansıt</button><button type="button" class="tus" data-a="yol" data-v="kart" aria-pressed="${yol==='kart'}">Kartla öde</button></div></fieldset>
   ${yol==='fatura'?`<p class="bilgi">${e(S.uye.tel)} numaralı hattının faturasına eklenir. Bu ay kalan limitin ${tl(limitKalan())}.</p>${girdi('kod','SMS onay kodu','',{ip:'Prototipte SMS gitmez. 1234 yaz.',ek:'inputmode="numeric" pattern="1234" title="Prototipte kod 1234" required autocomplete="off"'})}`:`<p class="bilgi">${dolu?'Bu ayki fatura limitin doldu, aynı ücreti kartla ödeyebilirsin. ':''}Prototipte kart bilgisi istenmez, ödeme yapılmış sayılır.</p>`}
   <div class="row"><button type="button" class="btn" data-a="ygeri">Geri</button><button class="btn ana">Öde ve yayınla</button></div>`}}[a]();
  return baslik('İlan ver')+`<div class="dar"><ol class="adimlar">${['Doğrula','Anlat','Öde'].map((t,i)=>`<li class="${i<a?'var':''}" ${i+1===a?'aria-current="step"':''}>${t}</li>`).join('')}</ol><form class="plaka stack" id="ilan-form" style="gap:20px">${ic}</form></div>`}

// ---- sözleşmeler ----
const EVRAK='<svg viewBox="0 0 44 54" aria-hidden="true"><path d="M2 2h28l12 12v38H2z" fill="#fff" stroke="#8a9a90" stroke-width="2"/><path d="M30 2v12h12" fill="#dcefe5" stroke="#8a9a90" stroke-width="2"/><path d="M9 22h26M9 29h26M9 36h17" stroke="#b5c2ba" stroke-width="3"/><path d="M24 46c4-7 5 3 13-3" fill="none" stroke="#1f5442" stroke-width="2.500"/></svg>';
const Sozlesmeler=()=>baslik('Sözleşme örnekleri','Kirayla ilgili ihtiyaç duyacağın belgeler. Doldur, çıktısını al, imzala. Hepsi ücretsiz, üyelik istemez.')+['Eve girerken','Otururken','Evden çıkarken'].map(g=>`<section style="margin-bottom:32px"><h2 style="margin-bottom:14px">${g}</h2><div class="raf">${SOZLESMELER.filter(s=>s.grup===g).map(s=>`<a class="btn evrak" href="#sozlesme-${s.id}">${EVRAK}<div><h3>${s.ad}</h3><p>${s.ozet}</p></div></a>`).join('')}</div></section>`).join('')+'<p class="kucuk soft">Örnekler Türk Borçlar Kanunu’na göre hazırlandı, hukuki danışmanlık yerine geçmez. Anlaşmazlık varsa bir avukata danış. Baroların adli yardım büroları, geliri yetmeyenlere ücretsiz avukat sağlayabilir.</p>';
const deger=k=>gizli[k]??S.form[k]??'';
function kagit(s,isaret=true){const nokta='......................', m=x=>isaret?`<mark>${x}</mark>`:x;
  const v=k=>deger(k)!==''?m(e(deger(k)).replace(/\n/g,'<br>')):nokta;
  return s.govde(v,k=>deger(k)?m(uzun(tarih(deger(k)))):'..... / ..... / .........',k=>deger(k)!==''?m(tl(+deger(k))):nokta+' TL',k=>yazi(deger(k))?`(yalnız ${yazi(deger(k))} lira)`:'')}
const uyar=()=>{const d=+deger('depo'),k=+deger('kira');const o=[];if($('#s-depo')&&$('#s-kira')&&k&&d>3*k)o.push(`Depozito en fazla ${tl(3*k)} olabilir (üç aylık kira).`);if($('#s-oran')&&+deger('oran')>ARTIS.oran)o.push(`Oran, ${ARTIS.donem} üst sınırı olan %${sayi(ARTIS.oran)} değerinden yüksek.`);if($('#s-teslim')&&$('#s-bosalt')&&deger('tarih')&&deger('teslim')&&deger('tarih')<=deger('teslim'))o.push('Taahhüt tarihi, evin tesliminden sonra olmalı.');return o.join(' ')};
function Sozlesme(id){const s=SOZLESMELER.find(x=>x.id===id);if(!s)return Sozlesmeler();
  return baslik(s.ad,s.ozet)+`<div class="doldur"><form class="stack" id="soz-form"><p class="bilgi">${s.not}</p><div class="uyari" id="uyar" role="status" hidden></div>${s.alan.map(([k,et,tip,ip])=>tip==='area'?alan('s-'+k,et,`<textarea id="s-${k}" data-s="${k}">${e(deger(k))}</textarea>`,ip):girdi('s-'+k,et,deger(k),{tip,ip,ek:`data-s="${k}" autocomplete="off" ${tip==='number'?'step="any" min="0"':''}`})).join('')}<div><button type="button" class="link" data-a="bosalt">Formu temizle</button></div></form>
  <div class="stack kayan"><div class="row"><button class="btn ana" data-a="indir" data-id="${id}" id="indir" ${indirVar?'':'hidden'}>Word dosyası indir</button><button class="btn" data-a="kopya">Metni kopyala</button><button class="btn" data-a="belgeKaydet" data-id="${id}">Panelime kaydet</button></div><p class="kucuk soft">Boş bıraktığın yerler çizgi olarak çıkar, elle doldurabilirsin. T.C. kimlik no ve IBAN kaydedilmez.</p><article class="kagit" id="kagit">${kagit(s)}</article></div></div>`}

// ---- panel ----
function Kayit(){const k=S.kayit;return baslik('Hesabını aç, panelin hazır olsun','Kiranı takip et, ilan ver, sözleşmelerini tek yerde tut.')+`<div class="detay"><form class="plaka stack" id="kayit-form" style="gap:18px"><fieldset><legend>Seni en iyi hangisi anlatır?</legend><div class="row">${Object.entries(ROL).map(([v,t])=>`<button type="button" class="tus" data-a="rol" data-v="${v}" aria-pressed="${k.rol===v}">${t}</button>`).join('')}</div></fieldset>
  ${girdi('k-ad','Ad soyad',k.ad,{ek:'data-k="ad" required autocomplete="name"'})}${girdi('k-tel','Cep telefonu',k.tel,{tip:'tel',ip:'İlan verirsen ücret bu hattın faturasına yansır.',ek:'data-k="tel" required pattern="[0-9 +]{10,}" title="En az 10 rakam" autocomplete="tel" placeholder="05xx xxx xx xx"'})}
  ${k.rol==='emlak'?girdi('k-belge','Taşınmaz ticareti yetki belgesi no',k.belge,{ek:'data-k="belge" required'}):''}<button class="btn ana">Hesap aç</button></form>
  <aside class="plaka stack"><h2>Önce dolu bir panel gör</h2><p>Kayıt olmadan, örnek verilerle gezebilirsin.</p><button class="btn" data-a="ornek" data-v="kiraci">Kiracı paneli</button><button class="btn" data-a="ornek" data-v="sahip">Mal sahibi paneli</button><button class="btn" data-a="ornek" data-v="emlak">Emlakçı paneli</button></aside></div>`}
function ornek(rol){const b=bugun(), bas=(ay,g)=>gunStr(new Date(b.getFullYear(),b.getMonth()-ay,g));
  const kira=(id,ad,taraf,karsi,tutar,ay,g,atla)=>{const o={};for(let i=ay;i>=0;i--)if(i!==atla){const d=new Date(b.getFullYear(),b.getMonth()-i,1);o[gunStr(d).slice(0,7)]=1}return {id,ad,taraf,karsi,adres:'Örnek Mah. Çınar Sok. No: 5 Daire: 8',kira:tutar,gun:g,bas:bas(ay,g),odeme:o}};
  S.uye={rol,ad:{kiraci:'Deniz Aksoy',sahip:'Selin Arslan',emlak:'Başkent Konut'}[rol],tel:'0555 000 00 00',ornek:true};
  S.kiralar=rol==='kiraci'?[kira(1,'Göztepe’deki evim','kiraci','Selin Arslan',64000,10,5)]:[kira(1,'Göztepe, 2+1','sahip','Deniz Aksoy',64000,10,5),kira(2,'Kuzguncuk, 1+1','sahip','Arda Yalın',48000,4,1,0)];
  S.ilanlar=rol==='kiraci'?[]:ILANLAR.filter(l=>rol==='emlak'?l.kim==='emlak':l.id===2).slice(0,3).map((l,i)=>({...l,id:900+i,asil:l.id,ad:S.uye.ad,odeme:'fatura'}));
  S.mesaj=rol==='kiraci'?{11:[[1,'Merhaba, ev hâlâ boş mu?'],[0,'Merhaba, evet. Hafta sonu görebilirsiniz.']]}:{900:[[0,'Merhaba, daireyi cumartesi görebilir miyim?']]};S.belge=[];S.belge.push({id:'konut',ad:'Konut kira sözleşmesi',tarih:bas(rol==='kiraci'?10:4,1),form:{sahip:'Selin Arslan',kiraci:'Deniz Aksoy',kira:'64000',depo:'128000',gun:'5',sure:'1',baslangic:bas(10,5),tarih:bas(10,1)}});kaydet()}
function hesap(k){const b=bugun(),s=tarih(k.bas);let y=0;const yil=n=>new Date(s.getFullYear()+n,s.getMonth(),s.getDate());while(yil(y+1)<=b)y++;
  const donem=yil(y),yeni=yil(y+1),aylar=[...Array(12)].map((_,i)=>{const i0=new Date(donem.getFullYear(),donem.getMonth()+i,1),son=new Date(i0.getFullYear(),i0.getMonth()+1,0).getDate(),vade=new Date(i0.getFullYear(),i0.getMonth(),Math.min(k.gun,son)),key=gunStr(i0).slice(0,7);return{key,vade,odendi:!!k.odeme[key],gec:!k.odeme[key]&&vade<b}});
  return{yeni,aylar,gec:aylar.filter(a=>a.gec),sira:aylar.find(a=>!a.odendi&&!a.gec)}}
function kiraKart(k){const h=hesap(k),b=bugun(),kal=fark(h.yeni,b),yeniK=Math.floor(k.kira*(1+ARTIS.oran/100)),n=h.aylar.filter(a=>a.odendi).length;
  const d=h.gec.length?`<p class="durum gecti">${h.gec.length===1?h.gec[0].vade.toLocaleDateString('tr-TR',{month:'long'})+' kirası '+fark(b,h.gec[0].vade)+' gün gecikti':h.gec.length+' ayın kirası gecikti'}</p>`:h.sira?`<p class="durum">${(x=>x===0?'Kira günü bugün':`Sıradaki kiraya ${x} gün var`)(fark(h.sira.vade,b))}</p>`:'<p class="durum">Bu yılın kiraları tamam</p>';
  return `<section class="plaka stack" style="gap:18px"><div class="row bas" style="align-items:start"><div><h2>${e(k.ad)}</h2><p class="soft">${k.taraf==='kiraci'?'Mal sahibi':'Kiracı'}: ${e(k.karsi)}</p></div><p class="fiyat">${tl(k.kira)} <small>her ayın ${k.gun}. günü</small></p></div>${d}
  <div><p class="kucuk soft" style="margin-bottom:8px">Ödenen ayın tuşuna bas. Yanlış bastıysan tekrar bas. ${n} / 12 ödendi.</p><div class="aylar">${h.aylar.map(a=>`<button class="tus ay ${a.gec?'gec':''}" data-a="ode" data-id="${k.id}" data-v="${a.key}" aria-pressed="${a.odendi}">${a.vade.toLocaleDateString('tr-TR',{month:'short'})}<small>${a.odendi?'Ödendi':a.gec?'Gecikti':a.vade.getFullYear()}</small></button>`).join('')}</div></div>
  <div class="bilgi"><h3>${kal} gün sonra yenileniyor: ${uzun(h.yeni)}</h3><p>Bugünkü üst sınırla (%${sayi(ARTIS.oran)}, ${ARTIS.donem}) yeni kira en fazla <b>${tl(yeniK)}</b> olur. Yenileme ayının oranı farklı olabilir.${k.taraf==='kiraci'?` Çıkmak istersen en geç <b>${uzun(new Date(h.yeni.getFullYear(),h.yeni.getMonth(),h.yeni.getDate()-15))}</b> gününe kadar yazılı bildirmelisin.`:''}</p></div>
  <div class="row">${(k.taraf==='kiraci'?[['ariza','Arıza bildir'],['fesih','Çıkış bildirimi hazırla']]:[h.gec.length?['ihtar','Gecikme ihtarı hazırla']:['makbuz','Makbuz hazırla'],['artis','Artış protokolü hazırla']]).map(([v,t])=>`<button class="btn" data-a="kiraSoz" data-id="${k.id}" data-v="${v}">${t}</button>`).join('')}<button class="link" data-a="kiraSil" data-id="${k.id}">Takibi kaldır</button></div></section>`}
const KiraEkle=()=>baslik('Kira takibi ekle','Bilgileri bir kez gir, vadeyi ve yenileme tarihini panelin hatırlasın.')+`<form class="plaka stack dar" id="kira-form" style="gap:18px"><fieldset><legend>Bu evde sen kimsin?</legend><div class="row">${[['kiraci','Kiracıyım'],['sahip','Ev benim ya da ben yönetiyorum']].map(([v,t])=>`<button type="button" class="tus" data-a="taraf" data-v="${v}" aria-pressed="${(S.uye?.rol==='kiraci')===(v==='kiraci')}">${t}</button>`).join('')}</div></fieldset>${girdi('n-ad','Eve bir ad ver','',{ek:'required placeholder="Örneğin Göztepe’deki ev"'})}${girdi('n-karsi','Karşı tarafın adı','',{ek:'required'})}${girdi('n-adres','Açık adres','',{ip:'İsteğe bağlı. Belgelere kendiliğinden yazılır.'})}<div class="iki">${girdi('n-kira','Aylık kira (TL)','',{tip:'number',ek:'min="1" required'})}${girdi('n-gun','Ödeme günü','5',{tip:'number',ek:'min="1" max="31" required'})}</div>${girdi('n-bas','Sözleşmenin başlangıcı','',{tip:'date',ek:`required max="${gunStr(bugun())}"`})}<button class="btn ana">Takibe başla</button></form>`;
const sohbetler=()=>Object.keys(S.mesaj).map(bul).filter(Boolean);
function Panelim(){if(!S.uye)return Kayit();const u=S.uye,m=sohbetler();
  const ilan=u.rol!=='kiraci'||S.ilanlar.length, harcanan=FATURA_LIMITI-limitKalan();
  const bos=(t,h,b)=>`<p class="soft">${t}</p><div><a class="btn" href="#${h}">${b}</a></div>`;
  return baslik('Merhaba, '+e(u.ad),`${ROL[u.rol]} hesabı${u.ornek?', örnek verilerle':''}`)+`<div class="panel"><nav class="zil" aria-label="Panel bölümleri">${[['kiralar','Kira takibi',S.kiralar.length],...(ilan?[['ilanlarim','İlanlarım',S.ilanlar.length]]:[]),['mesajlar','Mesajlar',m.length],['aramalar','Aramalarım',S.arama.length],['belgeler','Belgelerim',S.belge.length]].map(([h,t,n])=>`<a class="btn" href="#panelim" data-a="in" data-v="${h}">${t}<b>${n}</b></a>`).join('')}</nav>
  <div class="stack" style="gap:34px"><section class="stack" id="kiralar"><div class="row bas"><h2>Kira takibi</h2>${S.kiralar.length?'<a class="btn" href="#kira-ekle">Ev ekle</a>':''}</div>${S.kiralar.length?S.kiralar.map(kiraKart).join(''):bos('Oturduğun ya da kiraya verdiğin evi ekle. Vadeyi, gecikmeyi ve yasal artışı burada gör.','kira-ekle','Ev ekle')}</section>
  ${ilan?`<section class="stack" id="ilanlarim"><h2>İlanlarım</h2>${S.ilanlar.length?`<ul class="liste">${S.ilanlar.map(l=>`<li><span><a href="#ilan-${l.id}">${e(l.ilce)}, ${e(l.mah)}</a><br><span class="soft">${l.oda}, ${tl(l.kira)}</span></span><button class="link" data-a="ilanSil" data-id="${l.id}">Yayından kaldır</button></li>`).join('')}</ul>`:''}<div class="plaka stack"><div class="row bas"><h3>Bu ay faturana yansıyan</h3><b>${tl(harcanan)}</b></div><div class="olcek"><i style="width:${harcanan/FATURA_LIMITI*100}%"></i></div><p class="kucuk soft">Kalan limit ${tl(limitKalan())}. Limit dolarsa aynı ücreti kartla ödersin.</p></div><div><a class="btn ana" href="#ilan-ver">Yeni ilan ver</a></div></section>`:''}
  <section class="stack" id="mesajlar"><h2>Mesajlar</h2>${m.length?`<ul class="liste">${m.map(l=>`<li><span><a href="#mesaj-${l.id}">${e(l.ilce)}, ${e(l.mah)}</a><br><span class="soft">${e(S.mesaj[l.id].at(-1)[1])}</span></span></li>`).join('')}</ul>`:bos('Bir ilana mesaj yazdığında burada görünür.','evler','Ev ara')}</section>
  <section class="stack" id="aramalar"><h2>Kayıtlı aramalar</h2>${S.arama.length?`<ul class="liste">${S.arama.map((a,i)=>`<li><span><button class="link" data-a="aramaAc" data-v="${i}">${e(a.ad)}</button><br><span class="soft">Şu an ${suz(a.f).length} ev</span></span><button class="link" data-a="aramaSil" data-v="${i}">Sil</button></li>`).join('')}</ul>`:bos('Ev ararken “Aramayı kaydet” dersen filtrelerin burada durur.','evler','Ev ara')}</section>
  <section class="stack" id="belgeler"><h2>Belgelerim</h2>${S.belge.length?`<ul class="liste">${S.belge.map((b,i)=>`<li><span><button class="link" data-a="belgeAc" data-v="${i}">${e(b.ad)}</button><br><span class="soft">${uzun(tarih(b.tarih))}</span></span><button class="link" data-a="belgeSil" data-v="${i}">Sil</button></li>`).join('')}</ul>`:''}<p class="soft">Kira sözleşmesinden tahliyeye ${SOZLESMELER.length} hazır örnek var.</p><div><a class="btn" href="#sozlesmeler">Örneklere bak</a></div></section>
  <div><button class="link" data-a="cikis">Hesaptan çık ve verileri sil</button></div></div></div>`}
function Mesaj(id){const l=bul(id);if(!l)return Detay(id);const benim=S.ilanlar.some(x=>x.id===l.id);
  return `<div class="dar">${baslik(benim?'Örnek kiracı adayı':e(l.ad),`<a href="#ilan-${l.id}">${e(l.ilce)}, ${e(l.mah)}, ${tl(l.kira)}</a>`)}<div class="sohbet" aria-live="polite">${(S.mesaj[l.id]||[]).map(([b,t])=>`<div class="balon ${b?'ben':''}">${e(t)}</div>`).join('')||'<p class="soft">Henüz mesaj yok. Hazır bir soruyla başlayabilirsin.</p>'}</div>
  ${benim?'':`<div class="row" style="margin-bottom:14px">${['Ev hâlâ boş mu?','Ne zaman görebilirim?','Depozitoda anlaşabilir miyiz?'].map(t=>`<button class="tus" data-a="hazir" data-id="${l.id}" data-v="${t}">${t}</button>`).join('')}</div>`}
  <form id="mesaj-form" data-id="${l.id}" class="stack">${alan('m-metin','Mesajın','<textarea id="m-metin" required></textarea>','Prototipte mesaj kimseye gitmez.')}<div><button class="btn ana">Ekle</button></div></form></div>`}
function yaz(id,t){(S.mesaj[id]??=[]).push([1,t]);kaydet();ciz()}

// ---- çizim ----
let indirici=null, indirVar=false, taraf=null;
function ciz(){const h=location.hash.slice(1)||'ara',[,k,v]=h.match(/^(ilan|mesaj|sozlesme)-(.+)$/)||[];
  const sayfa=h==='ilan-ver'?IlanVer():k==='ilan'?Detay(v):k==='mesaj'?Mesaj(v):k==='sozlesme'?Sozlesme(v):({evler:Evler,favoriler:Favoriler,sozlesmeler:Sozlesmeler,panelim:Panelim,'kira-ekle':()=>S.uye?KiraEkle():Kayit()}[h]||Ara)();
  $('#app').innerHTML=sayfa;const ak=h==='ilan-ver'?h:k==='ilan'||h==='evler'||h==='kira-orani'?'ara':k==='sozlesme'?'sozlesmeler':k==='mesaj'||h==='kira-ekle'?'panelim':h;
  $('#nav').innerHTML=[['ara','Keşfet'],['favoriler','Favoriler'],['ilan-ver','İlan ver'],['sozlesmeler','Sözleşme'],['panelim','Panelim']].map(([r,t])=>`<a href="#${r}" ${r===ak?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${IK[r]}</svg>${t}</a>`).join('');
  document.body.classList.remove('kilit');sonuc();if($('#oran')){hesapla();secN=null;grafik();grafikGoz.disconnect();grafikGoz.observe($('#grafik'))}if(h==='kira-orani')$('#oran').scrollIntoView();if($('#uyar'))uyarGoster()}
const uyarGoster=()=>{const u=uyar();$('#uyar').hidden=!u;$('#uyar').textContent=u};
const yenile=()=>{const y=scrollY,o=document.activeElement,s=o?.dataset?.a&&`[data-a="${o.dataset.a}"]${o.dataset.id?`[data-id="${o.dataset.id}"]`:''}${o.dataset.v?`[data-v="${CSS.escape(o.dataset.v)}"]`:''}`;ciz();scrollTo(0,y);if(s)$(s)?.focus({preventScroll:true})};
const formaKoy=o=>{Object.assign(S.form,Object.fromEntries(Object.entries(o).map(([k,v])=>[k,String(v??'')])));kaydet()};
const grafikGoz=new ResizeObserver(grafik);
addEventListener('hashchange',()=>{scrollTo(0,0);ciz();$('#app').focus({preventScroll:true})});

const yumusak=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth';
const EYLEM={
  fav(d){const id=+d.id,var_=S.fav.includes(id);S.fav=var_?S.fav.filter(x=>x!==id):[...S.fav,id];kaydet();if(location.hash==='#favoriler')yenile();else $$(`[data-a=fav][data-id="${id}"]`).forEach(b=>b.setAttribute('aria-pressed',!var_));bildir(var_?'Favorilerden çıkarıldı':'Favorilere eklendi')},
  temizle(){S.f={...structuredClone(BOS.f),sira:S.f.sira};kaydet();const ac=$('#filtre').classList.contains('ac');ciz();if(ac)EYLEM.filtreAc()},
  tip(d){S.f=structuredClone(BOS.f);S.f.sec.tip=[d.v];kaydet();git('evler')},
  serit(d){const g=$('#serit');g.scrollBy({left:+d.v*g.clientWidth*.8,behavior:yumusak()})},
  filtreAc(){$('#filtre').classList.add('ac');document.body.classList.add('kilit')},
  filtreKapat(){$('#filtre').classList.remove('ac');document.body.classList.remove('kilit');scrollTo(0,0)},
  hepsiniAc(d,b){const k=b.previousElementSibling.classList.toggle('kisa');b.textContent=k?`Tümünü göster (${b.previousElementSibling.children.length})`:'Daha az göster';b.setAttribute('aria-expanded',!k)},
  cipSil(d){const f=S.f;if(d.t==='il')f.il=f.ilce='';else if(d.t==='ilce'||d.t==='q')f[d.t]='';else if(d.t==='en')delete f.en[d.k];else f.sec[d.k]=f.sec[d.k].filter(x=>x!==d.v);kaydet();ciz()},
  aramaKaydet(){if(!S.uye){bildir('Aramayı kaydetmek için hesap aç');return}S.arama.unshift({ad:cipListe().map(c=>c[0]).slice(0,4).join(', '),f:structuredClone(S.f)});kaydet();bildir('Arama panelinde kayıtlı')},
  aramaAc(d){S.f=structuredClone(S.arama[+d.v].f);kaydet();git('evler')}, aramaSil(d,b){if(!emin(b))return;S.arama.splice(+d.v,1);kaydet();yenile()},
  yoz(d,b){const o=(S.yeni.oz??={}),l=o[d.k]||[];o[d.k]=l.includes(d.v)?l.filter(x=>x!==d.v):[...l,d.v];b.setAttribute('aria-pressed',o[d.k].includes(d.v));b.closest('details').querySelector('i').textContent=o[d.k].length||'';kaydet()},
  artisSoz(){const k=+$('#h-kira').value,o=ORANLAR.find(x=>x[0]===$('#h-ay').value)[1];S.form={};gizli={};formaKoy({eski:k||'',oran:o,yeni:k?Math.floor(k*(100+o)/100):'',tarih:gunStr(bugun())});git('sozlesme-artis')},
  kay(d){const g=$('#galeri');g.scrollBy({left:+d.v*g.clientWidth,behavior:yumusak()})},
  randevu(d){const x=new Date;x.setDate(x.getDate()+((6-x.getDay()+7)%7||7));(S.mesaj[d.id]??=[]).push([1,`Merhaba, evi ${x.toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'})} günü görebilir miyim?`]);kaydet();git('mesaj-'+d.id)},
  hazir:d=>yaz(d.id,d.v),
  ilanSoz(d){const l=bul(d.id);formaKoy({sahip:l.kim==='sahip'?l.ad:'',kiraci:S.uye?.rol==='kiraci'?S.uye.ad:'',adres:`${l.mah} Mah., ${l.ilce} / ${l.il}`,kira:l.kira,depo:l.depo,aidat:l.aidat,sure:1,gun:5,tarih:gunStr(bugun())});git('sozlesme-konut')},
  ykim(d){S.yeni.kim=d.v;kaydet();yenile()}, yol(d){S.yeni.yol=d.v;kaydet();yenile()}, ygeri(){S.yeni.adim--;kaydet();ciz()},
  rol(d){S.kayit.rol=d.v;kaydet();yenile()}, taraf(d,b){taraf=d.v;$$('[data-a=taraf]').forEach(x=>x.setAttribute('aria-pressed',x===b))},
  ornek(d){ornek(d.v);ciz();scrollTo(0,0)},
  in(d){$('#'+d.v).scrollIntoView({block:'start',behavior:'auto'})},
  ode(d){const k=S.kiralar.find(x=>x.id===+d.id);if(k.odeme[d.v])delete k.odeme[d.v];else k.odeme[d.v]=1;kaydet();yenile();bildir(k.odeme[d.v]?'Ödendi olarak işaretlendi':'Ödeme işareti kaldırıldı')},
  kiraSil(d,b){if(!emin(b))return;S.kiralar=S.kiralar.filter(k=>k.id!==+d.id);kaydet();yenile();bildir('Takip kaldırıldı')},
  ilanSil(d,b){if(!emin(b))return;S.ilanlar=S.ilanlar.filter(l=>l.id!==+d.id);kaydet();yenile();bildir('İlan yayından kaldırıldı')},
  belgeSil(d,b){if(!emin(b))return;S.belge.splice(+d.v,1);kaydet();yenile();bildir('Belge silindi')},
  belgeAc(d){const b=S.belge[+d.v];S.form={...b.form};gizli={};kaydet();git('sozlesme-'+b.id)},
  cikis(d,b){if(!emin(b))return;S=structuredClone(BOS);gizli={};try{localStorage.removeItem(ANAHTAR)}catch{}ciz();scrollTo(0,0)},
  kiraSoz(d){const k=S.kiralar.find(x=>x.id===+d.id),h=hesap(k),ben=S.uye.ad,b=gunStr(bugun()),ay=a=>a.vade.toLocaleDateString('tr-TR',{month:'long',year:'numeric'}),son=h.aylar.filter(a=>a.odendi).at(-1);
    S.form={};gizli={};formaKoy({sahip:k.taraf==='sahip'?ben:k.karsi,kiraci:k.taraf==='kiraci'?ben:k.karsi,adres:k.adres||'',kira:k.kira,sozTarih:k.bas,tarih:b,donem:d.v==='ihtar'?h.gec.map(ay).join(', '):son?ay(son):'',borc:h.gec.length*k.kira,sekil:'Banka havalesi',eski:k.kira,oran:ARTIS.oran,yeni:Math.floor(k.kira*(1+ARTIS.oran/100)),yeniBas:gunStr(h.yeni),bitis:gunStr(h.yeni),bosalt:gunStr(h.yeni),arizaTarih:b,gunSure:15});git('sozlesme-'+d.v)},
  bosalt(){S.form={};gizli={};kaydet();ciz()},
  belgeKaydet(d){if(!S.uye){bildir('Kaydetmek için önce hesap aç');return}const s=SOZLESMELER.find(x=>x.id===d.id),form=Object.fromEntries(s.alan.map(a=>a[0]).filter(k=>!GIZLI.includes(k)&&S.form[k]).map(k=>[k,S.form[k]]));S.belge.unshift({id:s.id,ad:s.ad,tarih:gunStr(bugun()),form});bildir(kaydet()?'Belgelerim bölümüne kaydedildi':'Tarayıcı kaydetmeye izin vermedi')},
  async kopya(){const s=SOZLESMELER.find(x=>'#sozlesme-'+x.id===location.hash),g=document.createElement('div');g.className='kagit';g.style.cssText='position:absolute;left:-9999px;width:700px';g.innerHTML=kagit(s,false);document.body.append(g);const t=g.innerText;g.remove();try{await navigator.clipboard.writeText(t);bildir('Metin kopyalandı')}catch{bildir('Kopyalanamadı. Metni seçip kendin kopyala.')}},
  async indir(d){const s=SOZLESMELER.find(x=>x.id===d.id),html=`<html><meta charset="utf-8"><title>${s.ad}</title><style>@page{size:A4;margin:2.2cm}body{font:11pt/1.5 "Times New Roman",serif}h2{text-align:center;font-size:14pt}h3{font-size:11pt}table{width:100%;border-collapse:collapse;margin:8pt 0}td{border:1px solid #888;padding:5pt;vertical-align:top}.imza td{border:0;text-align:center;padding-top:22pt}</style><body>${kagit(s,false)}</body></html>`;
    const dosya=new Blob(['\ufeff'+html],{type:'application/msword'}),ad=`tek-cati-${s.id}.doc`;
    try{if(indirici)await indirici.save({filename:ad,data:dosya});else{const a=document.createElement('a');a.href=URL.createObjectURL(dosya);a.download=ad;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)}bildir('Belge hazır')}catch{bildir('İndirilmedi. Metni kopyalayabilirsin.')}},
};
function emin(b){if(b.dataset.emin)return true;const t=b.textContent;b.dataset.emin=1;b.textContent='Emin misin? Tekrar bas';setTimeout(()=>{delete b.dataset.emin;b.textContent=t},3500);return false}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b)return;if(b.tagName==='A')ev.preventDefault();EYLEM[b.dataset.a](b.dataset,b)});
document.addEventListener('input',ev=>{const i=ev.target,d=i.dataset,v=i.type==='checkbox'?i.checked:i.value;
  const f=S.f;
  if(d.c){const F=TUM.find(x=>x.k===d.c);let l=(f.sec[d.c]||[]).filter(x=>x!==i.value);if(v)l=F.tek?[i.value]:[...l,i.value];f.sec[d.c]=l;if(F.tek)$$(`[data-c="${d.c}"]`).forEach(x=>x.checked=l.includes(x.value));sonuc();kaydet()}
  else if(d.en){(f.en[d.en]??=['',''])[+d.i]=v;sonuc();kaydet()}
  else if(i.id==='f-il'){f.il=v;f.ilce='';$('#f-ilce').innerHTML=ilceSec();$('#f-ilce').disabled=!v;sonuc();kaydet()}
  else if(['f-ilce','f-q','f-sira'].includes(i.id)){f[i.id.slice(2)]=v;sonuc();kaydet()}
  else if(i.id==='h-kira'||i.id==='h-ay')hesapla();
  else if(d.y){S.yeni[d.y]=v;kaydet()}else if(d.k){S.kayit[d.k]=v;kaydet()}
  else if(d.s){if(GIZLI.includes(d.s))gizli[d.s]=v;else{S.form[d.s]=v;kaydet()}const s=SOZLESMELER.find(x=>'#sozlesme-'+x.id===location.hash);$('#kagit').innerHTML=kagit(s);uyarGoster()}});
document.addEventListener('keydown',ev=>{if(['galeri','serit'].includes(ev.target.id)&&/^Arrow(Left|Right)$/.test(ev.key)){ev.preventDefault();EYLEM[ev.target.id==='serit'?'serit':'kay']({v:ev.key==='ArrowLeft'?-1:1})}
  if(ev.target.id==='grafik'&&/^Arrow(Left|Right)$/.test(ev.key)){ev.preventDefault();secN=Math.max(0,Math.min(ORANLAR.length-1,(secN??ORANLAR.length-1)+(ev.key==='ArrowLeft'?-1:1)));grafik()}
  if(ev.key==='Escape'&&$('#filtre.ac'))EYLEM.filtreKapat()});
document.addEventListener('pointermove',ev=>{const g=ev.target.closest?.('#grafik');if(g){const r=g.getBoundingClientRect(),n=ORANLAR.length;secN=Math.max(0,Math.min(n-1,Math.round((ev.clientX-r.left-8)/(r.width-22)*(n-1))));grafik()}else if(secN!==null&&ev.pointerType==='mouse'){secN=null;grafik()}});
document.addEventListener('pointerdown',ev=>{const g=ev.target.closest?.('#grafik');if(g){const r=g.getBoundingClientRect(),n=ORANLAR.length;secN=Math.max(0,Math.min(n-1,Math.round((ev.clientX-r.left-8)/(r.width-22)*(n-1))));grafik()}});
document.addEventListener('change',async ev=>{if(ev.target.id!=='foto')return;const ds=[...ev.target.files].slice(0,4),r=[];
  for(const f of ds)try{const b=await createImageBitmap(f),o=Math.min(1,900/b.width),c=document.createElement('canvas');c.width=b.width*o;c.height=b.height*o;c.getContext('2d').drawImage(b,0,0,c.width,c.height);r.push(c.toDataURL('image/jpeg',.72))}catch{bildir(f.name+' açılamadı. JPG veya PNG dene.')}
  S.yeni.foto=r;kaydet();$('#fotolar').innerHTML=r.map(s=>`<img src="${s}" alt="Eklenen fotoğraf" style="width:88px;height:66px;object-fit:cover;border-radius:8px">`).join('')});
document.addEventListener('submit',ev=>{ev.preventDefault();const f=ev.target,y=S.yeni,g=id=>$('#'+id).value.trim();
  if(f.id==='hizli'){S.f=structuredClone(BOS.f);S.f.il=g('a-il');if(g('a-tip'))S.f.sec.tip=[g('a-tip')];if(g('a-max'))S.f.en.kira=['',g('a-max')];kaydet();git('evler')}
  if(f.id==='kayit-form'){S.uye={...S.kayit};S.kayit={rol:'kiraci'};kaydet();ciz();scrollTo(0,0);bildir('Hesabın açıldı')}
  if(f.id==='kira-form'){S.kiralar.push({id:Date.now(),ad:g('n-ad'),karsi:g('n-karsi'),adres:g('n-adres'),kira:+g('n-kira'),gun:+g('n-gun'),bas:g('n-bas'),taraf:taraf||(S.uye.rol==='kiraci'?'kiraci':'sahip'),odeme:{}});taraf=null;kaydet();git('panelim');bildir('Ev eklendi. Ödenen ayları işaretle.')}
  if(f.id==='mesaj-form')yaz(f.dataset.id,g('m-metin'));
  if(f.id==='ilan-form'){
    if(y.adim===1){y.kim??=S.uye.rol==='emlak'?'emlak':'sahip';const b=$('.ana',f);b.disabled=true;b.textContent='Kontrol ediliyor';setTimeout(()=>{y.adim=2;kaydet();if(location.hash==='#ilan-ver'){ciz();scrollTo(0,0)}},900)}
    else if(y.adim===2){if(+y.depo>3*+y.kira){const d=$('#y-depo');d.setCustomValidity(`Depozito en fazla ${tl(3*y.kira)} olabilir (üç aylık kira).`);d.reportValidity();d.addEventListener('input',()=>d.setCustomValidity(''),{once:true});return}y.adim=3;kaydet();ciz();scrollTo(0,0)}
    else{const kira=+y.kira,yol=limitKalan()<ILAN_UCRETI?'kart':(y.yol||'fatura'),id=Date.now();S.ilanlar.unshift(tamamla({...Object.fromEntries(['il','ilce','mah','metin'].map(k=>[k,y[k]])),...Object.fromEntries(Object.entries({tip:'Daire',oda:'2+1',katK:'Ara kat',isitma:ISITMA[0],mutfak:'Kapalı',otopark:'Yok',kullanim:'Boş',enerji:'C'}).map(([k,v])=>[k,y[k]||v])),...Object.fromEntries(['m2','net','banyo','kat','katlar','yas','aidat','depo','acik','arazi'].map(k=>[k,+y[k]||0])),...birles(y.oz),id,kira,balkon:y.balkonV?'Var':'Yok',asansor:y.asansorV?'Var':'Yok',site:y.siteV?'Evet':'Hayır',esyali:!!y.esyali,evcilMi:!!y.evcil,hizmet:y.kim==='emlak'?Math.round(kira*1.2):0,kim:y.kim,ad:S.uye.ad,foto:y.foto,odeme:yol,gun:0}));S.yeni={adim:1};bildir(kaydet()?'İlanın yayında (örnek)':'İlan eklendi ama tarayıcı kaydedemedi');git('ilan-'+id)}}});

// ---- başlangıç ----
$('#serit-oran').innerHTML=`<span>Kira artış oranı, ${ARTIS.donem}</span><b>${yuzde(ARTIS.oran)}</b><u>Hesapla</u>`;
const cerceve=window!==window.top||!!window.claude;
indirVar=!cerceve;
window.claude?.use?.('downloads').then(d=>{if(d){indirici=d;indirVar=true;const b=$('#indir');if(b)b.hidden=false}});
if(hot?.ready)hot.ready(d=>{if(!depoVar&&d?.f)S={...S,...d};ciz()});else ciz();
}
