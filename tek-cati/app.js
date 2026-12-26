{
const $=(s,k=document)=>k.querySelector(s), $$=(s,k=document)=>[...k.querySelectorAll(s)];
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sayi=n=>new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2}).format(n), tl=n=>sayi(n)+' TL';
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
const ODALAR=['1+1','2+1','3+1','4+1'], ROL={kiraci:'Kiracı',sahip:'Mal sahibi',emlak:'Emlakçı'};

// ---- durum ----
const BOS={f:{il:'',q:'',max:50000,oda:[],esyali:false,evcil:false,sahip:false,sira:'yeni'},fav:[],uye:null,kiralar:[],ilanlar:[],mesaj:{},belge:[],form:{},yeni:{adim:1},kayit:{rol:'kiraci'}};
const ANAHTAR='tek-cati-1'; let S=structuredClone(BOS), depoVar=false, gizli={};
try{const k=JSON.parse(localStorage.getItem(ANAHTAR));if(k){S={...S,...k,f:{...S.f,...k.f}};depoVar=true}}catch{}
const kaydet=()=>{try{localStorage.setItem(ANAHTAR,JSON.stringify(S));return true}catch{return false}};
const hot=window.claude?.hot; hot?.snapshot?.(()=>S);
const hepsi=()=>[...S.ilanlar,...ILANLAR], bul=id=>hepsi().find(l=>l.id===+id);
const maliyet=l=>l.kira+l.depo+l.hizmet;
let bz; const bildir=m=>{const b=$('#bildirim');b.textContent=m;b.classList.add('ac');clearTimeout(bz);bz=setTimeout(()=>b.classList.remove('ac'),2600)};
const git=h=>{if(location.hash==='#'+h)ciz();else location.hash=h};

// ---- parçalar ----
const alan=(id,et,ic,ip='')=>`<label class="alan" for="${id}">${et}${ip?`<small>${ip}</small>`:''}${ic}</label>`;
const girdi=(id,et,deger='',o={})=>alan(id,et,`<input id="${id}" type="${o.tip||'text'}" value="${e(deger)}" ${o.ek||''}>`,o.ip);
const salter=(id,et,ac,ek='')=>`<label class="salter"><input type="checkbox" role="switch" id="${id}" ${ac?'checked':''} ${ek}>${et}</label>`;
const gorsel=l=>l.foto?.length?`<img src="${e(l.foto[0])}" alt="${e(l.ilce+' '+l.mah)} ev fotoğrafı">`:cephe(l);
const favTus=l=>`<button class="tus fav" data-a="fav" data-id="${l.id}" aria-pressed="${S.fav.includes(l.id)}" aria-label="${e(l.ilce)} ilanını favorilere ekle">${KALP}</button>`;
const kart=l=>`<article class="ilan"><a href="#ilan-${l.id}"><div class="resim">${gorsel(l)}</div><div><p class="fiyat">${tl(l.kira)} <small>+ ${tl(l.aidat)} aidat</small></p><h3>${e(l.ilce)}, ${e(l.mah)}</h3><p class="soft">${e(l.il)}, ${l.oda}, ${l.m2} m², ${l.kim==='sahip'?'sahibinden':'emlakçıdan'}</p><p class="kucuk">Taşınmak için toplam <b>${tl(maliyet(l))}</b></p></div></a>${favTus(l)}</article>`;
const baslik=(h,p='')=>`<div class="head"><h1>${h}</h1>${p?`<p class="soft">${p}</p>`:''}</div>`;

// ---- arama ----
function suz(){const f=S.f,q=kucuk(f.q.trim());
  const r=hepsi().filter(l=>(!f.il||l.il===f.il)&&(!q||kucuk([l.il,l.ilce,l.mah].join(' ')).includes(q))&&(f.max>=50000||l.kira<=f.max)&&(!f.oda.length||f.oda.includes(l.oda))&&(!f.esyali||l.esyali)&&(!f.evcil||l.evcil)&&(!f.sahip||l.kim==='sahip'));
  return r.sort({yeni:(a,b)=>a.gun-b.gun,ucuz:(a,b)=>a.kira-b.kira,tasin:(a,b)=>maliyet(a)-maliyet(b),genis:(a,b)=>b.m2-a.m2}[f.sira]);
}
const maxYazi=()=>S.f.max>=50000?'Sınır yok':'En fazla '+tl(S.f.max);
function sonuc(){const r=suz();$('#adet').textContent=r.length?`${r.length} kiralık ev`:'Bu filtrelerle ev yok';
  $('#goster').textContent=r.length?`${r.length} evi göster`:'Ev bulunamadı';
  $('#sonuc').innerHTML=r.length?r.map(kart).join(''):`<div class="stack"><p>Kira sınırını yükselt ya da filtrelerden birini kapat.</p><div><button class="btn" data-a="temizle">Filtreleri temizle</button></div></div>`}
function Ara(){const f=S.f,iller=[...new Set(hepsi().map(l=>l.il))].sort((a,b)=>a.localeCompare(b,'tr'));
  return `<section class="cati"><h1>Bütün kiralık evler tek çatı altında</h1>
  <svg viewBox="0 0 1200 140" preserveAspectRatio="none" aria-hidden="true"><path d="M905 0h62v90h-62z" fill="var(--pine-d)"/><path d="M0 140 600 6l600 134z" fill="currentColor"/><path d="M0 140 600 6l600 134h-60L600 20 60 140z" fill="var(--pine-d)"/></svg>
  <div class="konsol"><div class="ara">${alan('f-il','İl',`<select id="f-il" data-f="il"><option value="">Tüm Türkiye</option>${iller.map(i=>`<option ${i===f.il?'selected':''}>${i}</option>`).join('')}</select>`)}${girdi('f-q','İlçe veya mahalle',f.q,{ek:'data-f="q" placeholder="Örneğin Karşıyaka" autocomplete="off"'})}</div>
  <div class="fil"><div><label class="alan" for="f-max"><span class="row bas"><span>Aylık kira</span><output id="max-y">${maxYazi()}</output></span></label><input type="range" id="f-max" data-f="max" min="10000" max="50000" step="1000" value="${f.max}"></div>
  <fieldset><legend>Oda sayısı</legend><div class="row">${ODALAR.map(o=>`<button class="tus" data-a="oda" data-v="${o}" aria-pressed="${f.oda.includes(o)}">${o}</button>`).join('')}</div></fieldset></div>
  <div class="row" style="gap:8px 26px">${salter('f-esyali','Eşyalı',f.esyali,'data-f="esyali"')}${salter('f-evcil','Evcil hayvan olur',f.evcil,'data-f="evcil"')}${salter('f-sahip','Sahibinden',f.sahip,'data-f="sahip"')}</div><button class="btn ana goster" data-a="goster" id="goster"></button></div></section>
  <div class="row bas" style="margin-bottom:16px"><h2 id="adet" aria-live="polite"></h2><label class="row" for="f-sira"><span class="soft">Sırala</span><select id="f-sira" data-f="sira" style="width:auto">${[['yeni','En yeni'],['ucuz','En düşük kira'],['tasin','En düşük taşınma maliyeti'],['genis','En geniş']].map(([v,t])=>`<option value="${v}" ${v===f.sira?'selected':''}>${t}</option>`).join('')}</select></label></div>
  <div class="izgara" id="sonuc"></div>`}

function Detay(id){const l=bul(id);if(!l)return baslik('Bu ilan yayında değil','Ev kiralanmış ya da ilan kaldırılmış olabilir.')+'<a class="btn" href="#ara">Diğer evlere bak</a>';
  const g=l.foto?.length?l.foto.map(s=>`<img src="${e(s)}" alt="Ev fotoğrafı">`):[cephe(l),salon(l),plan(l)];
  return `<div class="detay"><div class="stack" style="gap:22px"><div><div class="galeri" id="galeri" tabindex="0" aria-label="Ev görselleri">${g.map(x=>`<div class="resim">${x}</div>`).join('')}</div>
  <div class="row bas" style="margin-top:16px"><span class="kucuk soft">${l.foto?.length?'İlan fotoğrafları':'Temsili çizimler'}</span><span class="row"><button class="tus" data-a="kay" data-v="-1">Önceki</button><button class="tus" data-a="kay" data-v="1">Sonraki</button></span></div></div>
  <div class="row bas" style="align-items:start;flex-wrap:nowrap"><div class="stack" style="gap:6px"><h1>${e(l.ilce)}, ${e(l.mah)}</h1><p class="fiyat">${tl(l.kira)} <small>aylık kira</small></p><span class="dogru">${TIK}İlan yetkisi doğrulandı (EİDS, örnek)</span></div>${favTus(l).replace('fav"','fav" style="position:static;flex:none"')}</div>
  <p style="max-width:65ch">${e(l.metin)}</p>
  <dl class="ozellik">${[['İl',e(l.il)],['Oda',l.oda],['Alan',l.m2+' m²'],['Kat',`${l.kat} / ${l.katlar}`],['Aidat',tl(l.aidat)],['Eşya',l.esyali?'Eşyalı':'Eşyasız'],['Evcil hayvan',l.evcil?'Kabul edilir':'Kabul edilmez']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>
  <aside class="stack kayan" style="gap:20px"><section class="maliyet"><h2>Taşınma maliyeti</h2><strong>${tl(maliyet(l))}</strong><dl><div><dt>İlk ay kirası</dt><dd>${tl(l.kira)}</dd></div><div><dt>Depozito (${sayi(l.depo/l.kira)} kira)</dt><dd>${tl(l.depo)}</dd></div><div><dt>Emlakçı hizmet bedeli</dt><dd>${l.hizmet?tl(l.hizmet):'Yok'}</dd></div></dl><p style="margin-top:12px">Sonraki aylarda kira ve aidat: <b>${tl(l.kira+l.aidat)}</b></p></section>
  <section class="plaka stack"><div><h3>${e(l.ad)}</h3><p class="soft">${ROL[l.kim]}</p></div><a class="btn ana" href="#mesaj-${l.id}">Mesaj yaz</a><button class="btn" data-a="randevu" data-id="${l.id}">Evi görmek için gün iste</button><button class="link" data-a="ilanSoz" data-id="${l.id}">Bu ev için kira sözleşmesi hazırla</button></section></aside></div>`}

function Favoriler(){const r=S.fav.map(bul).filter(Boolean);if(!r.length)return baslik('Favorilerin','Beğendiğin evlerin kalbine bas, burada yan yana karşılaştır.')+'<a class="btn ana" href="#ara">Ev ara</a>';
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
  2:()=>`<span class="dogru">${TIK}Yetki doğrulandı (örnek)</span><h2>Evi anlat</h2><div class="iki">${alan('y-il','İl',`<select id="y-il" data-y="il" required><option value="">Seç</option>${ILLER.map(i=>`<option ${i===y.il?'selected':''}>${i}</option>`).join('')}</select>`)}${g('ilce','İlçe',{ek:'required'})}${g('mah','Mahalle',{ek:'required'})}${alan('y-oda','Oda sayısı',`<select id="y-oda" data-y="oda">${ODALAR.map(o=>`<option ${o===(y.oda||'2+1')?'selected':''}>${o}</option>`).join('')}</select>`)}
   ${g('m2','Alan (m²)',{tip:'number',ek:'min="10" required'})}${g('kat','Bulunduğu kat',{tip:'number',ek:'required'})}${g('katlar','Binadaki kat sayısı',{tip:'number',ek:'min="1" required'})}${g('kira','Aylık kira (TL)',{tip:'number',ek:'min="1" required'})}${g('aidat','Aylık aidat (TL)',sayisal)}${g('depo','Depozito (TL)',{tip:'number',ip:'En fazla üç aylık kira',ek:'min="0"'})}</div>
   ${alan('y-metin','Açıklama',`<textarea id="y-metin" data-y="metin" required>${e(y.metin)}</textarea>`)}<div class="row" style="gap:8px 26px">${salter('y-esyali','Eşyalı',y.esyali,'data-y="esyali"')}${salter('y-evcil','Evcil hayvan olur',y.evcil,'data-y="evcil"')}</div>
   ${alan('foto','Fotoğraflar',`<input type="file" id="foto" accept="image/*" multiple>`,'En fazla 4. Fotoğraf eklemezsen temsili çizim görünür.')}<div class="row" id="fotolar">${(y.foto||[]).map(s=>`<img src="${e(s)}" alt="Eklenen fotoğraf" style="width:88px;height:66px;object-fit:cover;border-radius:8px">`).join('')}</div>
   <div class="row"><button type="button" class="btn" data-a="ygeri">Geri</button><button class="btn ana">Ödemeye geç</button></div>`,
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
  S.kiralar=rol==='kiraci'?[kira(1,'Göztepe’deki evim','kiraci','Selin Arslan',32000,10,5)]:[kira(1,'Göztepe, 2+1','sahip','Deniz Aksoy',32000,10,5),kira(2,'Kuzguncuk, 1+1','sahip','Arda Yalın',26000,4,1,0)];
  S.ilanlar=rol==='kiraci'?[]:ILANLAR.filter(l=>rol==='emlak'?l.kim==='emlak':l.id===1).slice(0,3).map((l,i)=>({...l,id:900+i,ad:S.uye.ad,odeme:'fatura',gun:-1-i}));
  S.mesaj=rol==='kiraci'?{3:[[1,'Merhaba, ev hâlâ boş mu?'],[0,'Merhaba, evet. Hafta sonu görebilirsiniz.']]}:{900:[[0,'Merhaba, daireyi cumartesi görebilir miyim?']]};S.belge=[];S.belge.push({id:'konut',ad:'Konut kira sözleşmesi',tarih:bas(rol==='kiraci'?10:4,1),form:{sahip:'Selin Arslan',kiraci:'Deniz Aksoy',kira:'32000',depo:'64000',gun:'5',sure:'1',baslangic:bas(10,5),tarih:bas(10,1)}});kaydet()}
function hesap(k){const b=bugun(),s=tarih(k.bas);let y=0;const yil=n=>new Date(s.getFullYear()+n,s.getMonth(),s.getDate());while(yil(y+1)<=b)y++;
  const donem=yil(y),yeni=yil(y+1),aylar=[...Array(12)].map((_,i)=>{const i0=new Date(donem.getFullYear(),donem.getMonth()+i,1),son=new Date(i0.getFullYear(),i0.getMonth()+1,0).getDate(),vade=new Date(i0.getFullYear(),i0.getMonth(),Math.min(k.gun,son)),key=gunStr(i0).slice(0,7);return{key,vade,odendi:!!k.odeme[key],gec:!k.odeme[key]&&vade<b}});
  return{yeni,aylar,gec:aylar.filter(a=>a.gec),sira:aylar.find(a=>!a.odendi&&!a.gec)}}
function kiraKart(k){const h=hesap(k),b=bugun(),kal=fark(h.yeni,b),yeniK=Math.round(k.kira*(1+ARTIS.oran/100)),n=h.aylar.filter(a=>a.odendi).length;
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
  return baslik('Merhaba, '+e(u.ad),`${ROL[u.rol]} hesabı${u.ornek?', örnek verilerle':''}`)+`<div class="panel"><nav class="zil" aria-label="Panel bölümleri">${[['kiralar','Kira takibi',S.kiralar.length],...(ilan?[['ilanlarim','İlanlarım',S.ilanlar.length]]:[]),['mesajlar','Mesajlar',m.length],['belgeler','Belgelerim',S.belge.length]].map(([h,t,n])=>`<a class="btn" href="#panelim" data-a="in" data-v="${h}">${t}<b>${n}</b></a>`).join('')}</nav>
  <div class="stack" style="gap:34px"><section class="stack" id="kiralar"><div class="row bas"><h2>Kira takibi</h2>${S.kiralar.length?'<a class="btn" href="#kira-ekle">Ev ekle</a>':''}</div>${S.kiralar.length?S.kiralar.map(kiraKart).join(''):bos('Oturduğun ya da kiraya verdiğin evi ekle. Vadeyi, gecikmeyi ve yasal artışı burada gör.','kira-ekle','Ev ekle')}</section>
  ${ilan?`<section class="stack" id="ilanlarim"><h2>İlanlarım</h2>${S.ilanlar.length?`<ul class="liste">${S.ilanlar.map(l=>`<li><span><a href="#ilan-${l.id}">${e(l.ilce)}, ${e(l.mah)}</a><br><span class="soft">${l.oda}, ${tl(l.kira)}</span></span><button class="link" data-a="ilanSil" data-id="${l.id}">Yayından kaldır</button></li>`).join('')}</ul>`:''}<div class="plaka stack"><div class="row bas"><h3>Bu ay faturana yansıyan</h3><b>${tl(harcanan)}</b></div><div class="olcek"><i style="width:${harcanan/FATURA_LIMITI*100}%"></i></div><p class="kucuk soft">Kalan limit ${tl(limitKalan())}. Limit dolarsa aynı ücreti kartla ödersin.</p></div><div><a class="btn ana" href="#ilan-ver">Yeni ilan ver</a></div></section>`:''}
  <section class="stack" id="mesajlar"><h2>Mesajlar</h2>${m.length?`<ul class="liste">${m.map(l=>`<li><span><a href="#mesaj-${l.id}">${e(l.ilce)}, ${e(l.mah)}</a><br><span class="soft">${e(S.mesaj[l.id].at(-1)[1])}</span></span></li>`).join('')}</ul>`:bos('Bir ilana mesaj yazdığında burada görünür.','ara','Ev ara')}</section>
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
  const sayfa=h==='ilan-ver'?IlanVer():k==='ilan'?Detay(v):k==='mesaj'?Mesaj(v):k==='sozlesme'?Sozlesme(v):({favoriler:Favoriler,sozlesmeler:Sozlesmeler,panelim:Panelim,'kira-ekle':()=>S.uye?KiraEkle():Kayit()}[h]||Ara)();
  $('#app').innerHTML=sayfa;const ak=h==='ilan-ver'?h:k==='ilan'?'ara':k==='sozlesme'?'sozlesmeler':k==='mesaj'||h==='kira-ekle'?'panelim':h;
  $('#nav').innerHTML=[['ara','Ev ara'],['favoriler','Favoriler'],['ilan-ver','İlan ver'],['sozlesmeler','Sözleşme'],['panelim','Panelim']].map(([r,t])=>`<a href="#${r}" ${r===ak?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${IK[r]}</svg>${t}</a>`).join('');
  if($('#sonuc'))sonuc();if($('#uyar'))uyarGoster()}
const uyarGoster=()=>{const u=uyar();$('#uyar').hidden=!u;$('#uyar').textContent=u};
const yenile=()=>{const y=scrollY,o=document.activeElement,s=o?.dataset?.a&&`[data-a="${o.dataset.a}"]${o.dataset.id?`[data-id="${o.dataset.id}"]`:''}${o.dataset.v?`[data-v="${CSS.escape(o.dataset.v)}"]`:''}`;ciz();scrollTo(0,y);if(s)$(s)?.focus({preventScroll:true})};
const formaKoy=o=>{Object.assign(S.form,Object.fromEntries(Object.entries(o).map(([k,v])=>[k,String(v??'')])));kaydet()};
addEventListener('hashchange',()=>{ciz();scrollTo(0,0);$('#app').focus({preventScroll:true})});

const EYLEM={
  fav(d){const id=+d.id,var_=S.fav.includes(id);S.fav=var_?S.fav.filter(x=>x!==id):[...S.fav,id];kaydet();if(location.hash==='#favoriler')yenile();else $$(`[data-a=fav][data-id="${id}"]`).forEach(b=>b.setAttribute('aria-pressed',!var_));bildir(var_?'Favorilerden çıkarıldı':'Favorilere eklendi')},
  oda(d,b){const f=S.f;f.oda=f.oda.includes(d.v)?f.oda.filter(x=>x!==d.v):[...f.oda,d.v];b.setAttribute('aria-pressed',f.oda.includes(d.v));kaydet();sonuc()},
  goster(){$('#adet').scrollIntoView({block:'start'})},
  temizle(){S.f=structuredClone(BOS.f);kaydet();ciz()},
  kay(d){const g=$('#galeri');g.scrollBy({left:+d.v*g.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},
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
    S.form={};gizli={};formaKoy({sahip:k.taraf==='sahip'?ben:k.karsi,kiraci:k.taraf==='kiraci'?ben:k.karsi,adres:k.adres||'',kira:k.kira,sozTarih:k.bas,tarih:b,donem:d.v==='ihtar'?h.gec.map(ay).join(', '):son?ay(son):'',borc:h.gec.length*k.kira,sekil:'Banka havalesi',eski:k.kira,oran:ARTIS.oran,yeni:Math.round(k.kira*(1+ARTIS.oran/100)),yeniBas:gunStr(h.yeni),bitis:gunStr(h.yeni),bosalt:gunStr(h.yeni),arizaTarih:b,gunSure:15});git('sozlesme-'+d.v)},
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
  if(d.f){S.f[d.f]=d.f==='max'?+v:v;if(d.f==='max')$('#max-y').textContent=maxYazi();sonuc();kaydet()}
  else if(d.y){S.yeni[d.y]=v;kaydet()}else if(d.k){S.kayit[d.k]=v;kaydet()}
  else if(d.s){if(GIZLI.includes(d.s))gizli[d.s]=v;else{S.form[d.s]=v;kaydet()}const s=SOZLESMELER.find(x=>'#sozlesme-'+x.id===location.hash);$('#kagit').innerHTML=kagit(s);uyarGoster()}});
document.addEventListener('keydown',ev=>{if(ev.target.id==='galeri'&&/^Arrow(Left|Right)$/.test(ev.key)){ev.preventDefault();EYLEM.kay({v:ev.key==='ArrowLeft'?-1:1})}});
document.addEventListener('change',async ev=>{if(ev.target.id!=='foto')return;const ds=[...ev.target.files].slice(0,4),r=[];
  for(const f of ds)try{const b=await createImageBitmap(f),o=Math.min(1,900/b.width),c=document.createElement('canvas');c.width=b.width*o;c.height=b.height*o;c.getContext('2d').drawImage(b,0,0,c.width,c.height);r.push(c.toDataURL('image/jpeg',.72))}catch{bildir(f.name+' açılamadı. JPG veya PNG dene.')}
  S.yeni.foto=r;kaydet();$('#fotolar').innerHTML=r.map(s=>`<img src="${s}" alt="Eklenen fotoğraf" style="width:88px;height:66px;object-fit:cover;border-radius:8px">`).join('')});
document.addEventListener('submit',ev=>{ev.preventDefault();const f=ev.target,y=S.yeni,g=id=>$('#'+id).value.trim();
  if(f.id==='kayit-form'){S.uye={...S.kayit};S.kayit={rol:'kiraci'};kaydet();ciz();scrollTo(0,0);bildir('Hesabın açıldı')}
  if(f.id==='kira-form'){S.kiralar.push({id:Date.now(),ad:g('n-ad'),karsi:g('n-karsi'),adres:g('n-adres'),kira:+g('n-kira'),gun:+g('n-gun'),bas:g('n-bas'),taraf:taraf||(S.uye.rol==='kiraci'?'kiraci':'sahip'),odeme:{}});taraf=null;kaydet();git('panelim');bildir('Ev eklendi. Ödenen ayları işaretle.')}
  if(f.id==='mesaj-form')yaz(f.dataset.id,g('m-metin'));
  if(f.id==='ilan-form'){
    if(y.adim===1){y.kim??=S.uye.rol==='emlak'?'emlak':'sahip';const b=$('.ana',f);b.disabled=true;b.textContent='Kontrol ediliyor';setTimeout(()=>{y.adim=2;kaydet();if(location.hash==='#ilan-ver'){ciz();scrollTo(0,0)}},900)}
    else if(y.adim===2){if(+y.depo>3*+y.kira){const d=$('#y-depo');d.setCustomValidity(`Depozito en fazla ${tl(3*y.kira)} olabilir (üç aylık kira).`);d.reportValidity();d.addEventListener('input',()=>d.setCustomValidity(''),{once:true});return}y.adim=3;kaydet();ciz();scrollTo(0,0)}
    else{const kira=+y.kira,yol=limitKalan()<ILAN_UCRETI?'kart':(y.yol||'fatura'),id=Date.now();S.ilanlar.unshift({id,il:y.il,ilce:y.ilce,mah:y.mah,oda:y.oda||'2+1',m2:+y.m2,kat:+y.kat,katlar:+y.katlar,kira,aidat:+y.aidat||0,depo:+y.depo||0,hizmet:y.kim==='emlak'?Math.round(kira*1.2):0,kim:y.kim,ad:S.uye.ad,esyali:!!y.esyali,evcil:!!y.evcil,metin:y.metin,foto:y.foto,odeme:yol,gun:-id});S.yeni={adim:1};bildir(kaydet()?'İlanın yayında (örnek)':'İlan eklendi ama tarayıcı kaydedemedi');git('ilan-'+id)}}});

// ---- başlangıç ----
const cerceve=window!==window.top||!!window.claude;
indirVar=!cerceve;
window.claude?.use?.('downloads').then(d=>{if(d){indirici=d;indirVar=true;const b=$('#indir');if(b)b.hidden=false}});
if(hot?.ready)hot.ready(d=>{if(!depoVar&&d?.f)S={...S,...d};ciz()});else ciz();
}
