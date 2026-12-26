// Örnek ilanlar ve çizimler. Fiyatlar gerçek piyasa verisi değildir.
const ILAN_UCRETI = 199;          // her ilan için aynı, örnek tutar
const FATURA_LIMITI = 6500;       // Türk Telekom'un yayımladığı aylık üst sınır
const ARTIS = {oran: 31.13, donem: 'Aralık 2026'}; // TÜFE 12 aylık ortalama (TÜİK, 3 Aralık 2026)

const ILANLAR = [
  ['İstanbul','Kadıköy','Göztepe','2+1',95,4,8,42000,2400,2,'sahip','Selin A.',{evcil:1},'Bağdat Caddesi’ne yürüyüş mesafesinde, güney cepheli, geniş balkonlu daire. Kombi iki yıl önce yenilendi.'],
  ['Ankara','Çankaya','Ayrancı','3+1',130,2,5,34000,1500,2,'emlak','Başkent Konut',{},'Ağaçlı sokakta, iki cepheli ara kat. Mutfakta kiler, salonda ayrı yemek alanı var.'],
  ['İzmir','Karşıyaka','Bostanlı','2+1',88,5,7,36000,1200,2,'sahip','Mert K.',{esyali:1,evcil:1},'Sahile beş dakika. Beyaz eşya, yatak ve koltuk takımı mevcut, kısa sürede taşınmaya uygun.'],
  ['Eskişehir','Tepebaşı','Bahçelievler','1+1',52,1,4,16500,650,1,'sahip','Nurten Y.',{esyali:1},'Tramvay durağına yakın, öğrenciye uygun, eşyalı daire. İnternet altyapısı hazır.'],
  ['İstanbul','Üsküdar','Kuzguncuk','1+1',60,3,4,38000,900,2,'emlak','Boğaz Emlak',{evcil:1},'Eski mahalle dokusunda, yüksek tavanlı ve aydınlık. Bina 2021’de güçlendirildi.'],
  ['Bursa','Nilüfer','Özlüce','3+1',140,6,10,29000,1900,1,'emlak','Uludağ Gayrimenkul',{},'Site içinde, kapalı otoparklı. Ebeveyn banyosu ve giyinme odası var.'],
  ['Antalya','Muratpaşa','Fener','2+1',100,3,6,33000,1600,2,'sahip','Okan D.',{esyali:1},'Klimalı, geniş balkonlu, falezlere yakın. Yıllık kiralanır, kısa dönem verilmez.'],
  ['Konya','Selçuklu','Yazır','4+1',185,7,12,27500,1400,1,'emlak','Mevlana Konut',{evcil:1},'Çift balkonlu, geniş aile dairesi. Okul ve pazara yürüme mesafesinde.'],
  ['Gaziantep','Şahinbey','Karataş','3+1',150,4,9,21000,900,1,'sahip','Fatma B.',{},'Yeni binada ilk oturum. Doğalgazlı, asansörlü.'],
  ['Trabzon','Ortahisar','Beşirli','2+1',105,8,11,23000,1000,1,'sahip','Emre T.',{evcil:1},'Deniz gören salon, kapalı balkon. Üniversite otobüsü kapının önünden geçer.'],
  ['İstanbul','Esenyurt','Cumhuriyet','1+1',58,9,14,19500,1700,1,'emlak','Batı Yaka Emlak',{esyali:1},'Güvenlikli sitede, metrobüs aktarmasına yakın, eşyalı daire.'],
  ['Adana','Çukurova','Güzelyalı','3+1',135,3,8,24000,1100,2,'sahip','Hülya Ş.',{evcil:1},'Kuzey güney cepheli, serin. Üç odada klima var.'],
].map((r,i)=>({id:i+1,il:r[0],ilce:r[1],mah:r[2],oda:r[3],m2:r[4],kat:r[5],katlar:r[6],kira:r[7],aidat:r[8],depo:r[7]*r[9],kim:r[10],ad:r[11],esyali:!!r[12].esyali,evcil:!!r[12].evcil,metin:r[13],
  hizmet:r[10]==='emlak'?Math.round(r[7]*1.2):0,gun:i}));

const ILLER='Adana,Adıyaman,Afyonkarahisar,Ağrı,Aksaray,Amasya,Ankara,Antalya,Ardahan,Artvin,Aydın,Balıkesir,Bartın,Batman,Bayburt,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Düzce,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkâri,Hatay,Iğdır,Isparta,İstanbul,İzmir,Kahramanmaraş,Karabük,Karaman,Kars,Kastamonu,Kayseri,Kilis,Kırıkkale,Kırklareli,Kırşehir,Kocaeli,Konya,Kütahya,Malatya,Manisa,Mardin,Mersin,Muğla,Muş,Nevşehir,Niğde,Ordu,Osmaniye,Rize,Sakarya,Samsun,Siirt,Sinop,Sivas,Şanlıurfa,Şırnak,Tekirdağ,Tokat,Trabzon,Tunceli,Uşak,Van,Yalova,Yozgat,Zonguldak'.split(',');

const RENK=[['#bcd9df','#e9dcc3','#c9b48e'],['#f0d9b8','#b9603f','#8c4229'],['#c9dfd2','#f4f1e8','#cfc9b8'],['#d6dcea','#d9a44e','#ab7a2c'],['#f1d3c5','#7d9a8b','#58756a'],['#cfe3ec','#c9807a','#9c5751']];
const svg=(ic,ad)=>`<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${ad}">${ic}</svg>`;

function cephe(l){
  const [gok,duvar,golge]=RENK[l.id%6], n=Math.min(6,Math.max(3,l.katlar)), w=170+(l.id*37%3)*30, x=(400-w)/2-20, top=l.id%2?52:30, h=262-top, k=h/n, on=l.id%n;
  let s=`<rect width="400" height="300" fill="${gok}"/><circle cx="${330-l.id*41%250}" cy="62" r="24" fill="#fff" opacity=".65"/>
  <path d="M0 262V170h46v-34h52v50h30v76zM300 262V150h40v-30h60v142z" fill="${golge}" opacity=".28"/>`;
  s+=`<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${duvar}"/><rect x="${x+w}" y="${top+10}" width="40" height="${h-10}" fill="${golge}"/>`;
  s+=l.id%2?`<path d="M${x-12} ${top}L${x+w/2} ${top-34}L${x+w+12} ${top}z" fill="#8f3f2c"/><path d="M${x+w/2} ${top-34}L${x+w+48} ${top-20}V${top+10}H${x+w}V${top}h12z" fill="#6d2e20"/>`:`<path d="M${x-7} ${top-9}h${w+14}v11h-${w+14}z" fill="${golge}"/>`;
  for(let i=0;i<n;i++){const y=top+i*k+k*.2, wh=k*.52;
    for(let j=0;j<3;j++){const bx=x+16+j*(w-32)/3, bw=(w-32)/3-13, acik=i===on&&j===1;
      s+=`<rect x="${bx}" y="${y}" width="${bw}" height="${wh}" fill="${acik?'#ffd97a':'#34504f'}"/><path d="M${bx} ${y+wh}V${y}h${bw*.55}z" fill="#fff" opacity=".17"/><path d="M${bx+bw/2} ${y}v${wh}" stroke="${duvar}" stroke-width="3"/>`;
      if((j+l.id)%3===0&&i<n-1)s+=`<rect x="${bx-6}" y="${y+wh*.55}" width="${bw+12}" height="${wh*.62}" fill="${golge}"/><path d="M${bx-6} ${y+wh*.55}h${bw+12}" stroke="#fff" stroke-width="3" opacity=".7"/>`;}
  }
  s+=`<rect y="262" width="400" height="38" fill="#74806f"/><rect y="262" width="400" height="9" fill="#d8d4c6"/><path d="M52 262v-40" stroke="#5b4634" stroke-width="7"/><circle cx="52" cy="202" r="33" fill="#2f6a4f"/><circle cx="43" cy="193" r="18" fill="#4b8a68"/>`;
  return svg(s,`${l.ilce} ${l.mah}, bina çizimi`);
}
function salon(l){
  const [gok,duvar,golge]=RENK[(l.id+2)%6];
  return svg(`<rect width="400" height="300" fill="#efe8da"/><rect y="222" width="400" height="78" fill="#b98a5b"/><path d="M0 222h400v7H0z" fill="#fff"/><path d="M60 300l60-71M170 300l20-71M280 300l-14-71M380 300l-50-71" stroke="#a37548" stroke-width="2"/>
  <rect x="46" y="38" width="150" height="124" fill="#fff"/><rect x="54" y="46" width="134" height="108" fill="${gok}"/><path d="M54 154v-34h30v-22h34v30h26v-16h44v42z" fill="${golge}" opacity=".55"/><path d="M121 46v108" stroke="#fff" stroke-width="6"/><path d="M54 154V46h52z" fill="#fff" opacity=".28"/><path d="M30 30h24v150H34zM212 30h-24v150h20z" fill="${duvar}"/>
  <path d="M90 268l40-28h200l50 28z" fill="${duvar}" opacity=".85"/><rect x="224" y="158" width="150" height="60" rx="12" fill="#2b5b49"/><rect x="212" y="192" width="172" height="44" rx="10" fill="#1f4737"/><rect x="234" y="176" width="62" height="28" rx="6" fill="#3a7560"/><rect x="302" y="176" width="62" height="28" rx="6" fill="#3a7560"/><path d="M224 236v12M372 236v12" stroke="#5b4634" stroke-width="6"/>
  <rect x="256" y="62" width="72" height="54" fill="#5b4634"/><rect x="261" y="67" width="62" height="44" fill="#fbf7ee"/><path d="M261 111l22-24 15 14 10-9 15 19z" fill="${golge}"/><path d="M200 246v-120" stroke="#333" stroke-width="4"/><path d="M182 130l10-30h18l10 30z" fill="#f3c65b"/><ellipse cx="200" cy="248" rx="16" ry="5" fill="#333"/>`,'Salon çizimi');
}
function plan(l){
  const n=+l.oda[0]||1, d='#fbfaf5', o=(x,y,w,h,t)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${d}" stroke="#1c2420" stroke-width="6"/><text x="${x+w/2}" y="${y+h/2+5}" text-anchor="middle" font-size="14" font-weight="600" fill="#1c2420" font-family="Schibsted Grotesk,sans-serif">${t}</text>`;
  let s='<rect width="400" height="300" fill="#cfdcd3"/>'+o(30,30,150,130,'Salon')+o(30,200,90,70,'Mutfak')+o(120,200,70,70,'Banyo')+o(30,160,340,40,'Hol');
  const ust=Math.ceil(n/2)||1, alt=n-ust;
  for(let i=0;i<ust;i++)s+=o(180+i*190/ust,30,190/ust,130,`Oda ${i+1}`);
  if(alt)for(let i=0;i<alt;i++)s+=o(190+i*180/alt,200,180/alt,70,`Oda ${ust+i+1}`);else s+=o(190,200,180,70,'Balkon');
  return svg(s,'Örnek kat planı, ölçekli değildir');
}
