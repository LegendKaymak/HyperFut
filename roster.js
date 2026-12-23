'use strict';
/* ======================= KADROLAR ======================= */
const shade=(h,k)=>{const c=hexRgb(h).map(v=>clamp(Math.round(k<0?v*(1+k):v+(255-v)*k),0,255));return'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')};
const uiCol=c=>{const r=hexRgb(c),l=lum(c);return l<.2&&Math.max(...r)-Math.min(...r)<30?'#dfe3ea':l<.42?shade(c,.4):c};
const POSG={KL:'K',STP:'D',SLB:'D',SĞB:'D',DOS:'M',MO:'M',OOS:'M',SLO:'M',SĞO:'M',SLK:'F',SĞK:'F',SNT:'F'};
const POSN={KL:'Kaleci',STP:'Stoper',SLB:'Sol bek',SĞB:'Sağ bek',DOS:'Ön libero',MO:'Merkez orta saha',OOS:'Ofansif orta saha',SLO:'Sol açık',SĞO:'Sağ açık',SLK:'Sol kanat',SĞK:'Sağ kanat',SNT:'Santrafor'};
const STN=['HIZ','ŞUT','PAS','DRP','DEF','FİZ'],STK=['ATL','ELL','VUR','REF','HIZ','YER'];
// klasikleşmiş oyuncular: takım kısaltması + soyad → id ve gösterilen ad
const FAMOUS={'BJK:Kökçü':'kokcu','BJK:Olaitan':'olaitan','GS:Osimhen':'osimhen','RMA:Vini Jr.':'vinicius:Vinícius','RMA:Güler':'arda:Arda Güler','FB:Škriniar':'skriniar','BAR:Lamine Yamal':'yamal:Yamal','MCI:Haaland':'haaland','BJK:Trossard':'trossard','RMA:Bellingham':'bellingham','GS:Yılmaz':'barisalper:Barış Alper','FB:Greenwood':'greenwood','FB:Muriqi':'muriqi','RMA:Mbappé':'mbappe','Rafael Leão':'leao:Leão','TS:Salah':'salah','BJK:Vlahović':'vlahovic','MIA:Messi':'messi','NAS:Cristiano Ronaldo':'ronaldo:Ronaldo','BAY:Kane':'kane','NAP:De Bruyne':'debruyne','INT:Çalhanoğlu':'calhanoglu','JUV:Yıldız':'kenan:Kenan Yıldız','BAR:Pedri':'pedri','LIV:van Dijk':'vandijk:Van Dijk','TS:Onuachu':'onuachu'};
/* HyperStyle: FC 27 PlayStyle'larından türetilen 15 stil, 3 seviye */
const HS={
 ro:{n:'Roket',d:'Şutları daha sert gider',c:'#ff6b3d',g:'M12 3c3 2.6 4 6 3.4 10l2.6 3-3 .4L12 21l-3-4.6-3-.4 2.6-3C8 9 9 5.6 12 3z'},
 pl:{n:'Plase',d:'Şutu kalecinin uzağındaki köşeye yönelir',c:'#ff4d8d',g:'M4 19C5 9 10 5 18 5l-3-2.5M18 5l-2.6 3M14.5 14.5a3 3 0 1 0 .1 0z',s:1},
 fa:{n:'Falso',d:'Şutları kaleye doğru kıvrılır',c:'#46ffa0',g:'M5 20c9 0 14-5 11-10-2-3.4-7-2-6 1.5.8 2.6 4.5 2 4.5-.5M5 20l4-2.5M5 20l4 2',s:1},
 la:{n:'Lazer Pas',d:'Pasları arkadaşına kilitlenir ve hızlı gider',c:'#33d6ff',g:'M3 12h13M12 7l6 5-6 5M20 5v14',s:1},
 ti:{n:'Tiki-Taka',d:'Pas verince kendisi ve alan oyuncu hızlanır',c:'#8ce99a',g:'M6 6h8l-2.5-3M18 18h-8l2.5 3M18 6v7M6 18v-7',s:1},
 ca:{n:'Cambaz',d:'Top ayağına yapışır',c:'#ffd23f',g:'M12 3l2.2 5.2L20 9l-4.3 3.8L17 19l-5-3.2L7 19l1.3-6.2L4 9l5.8-.8z'},
 bk:{n:'Baskı Kıran',d:'Toplayken ikili mücadelede yıkılmaz',c:'#c39ad8',g:'M3 12h5l2-6 4 12 2-6h5',s:1},
 si:{n:'Şimşek',d:'En yüksek hızı artar',c:'#fff176',g:'M13.5 2 5 13.5h5.5L9 22l9.5-12.5H13z'},
 ia:{n:'İlk Adım',d:'Dururken fırlar, çok çabuk hızlanır',c:'#ffa24d',g:'M4 6l6 6-6 6M10 6l6 6-6 6M16 6l5 6-5 6',s:1},
 du:{n:'Duvar',d:'Kendi yarı sahasında gövdesi genişler',c:'#9fb7c9',g:'M3 5h8v4H3zM13 5h8v4h-8zM3 11h4v4H3zM9 11h6v4H9zM17 11h4v4h-4zM3 17h8v4H3zM13 17h8v4h-8z'},
 av:{n:'Top Avcısı',d:'Rakibin yakınındaki topu ayağına çeker',c:'#5ee0c8',g:'M12 4a8 8 0 1 0 8 8M12 8a4 4 0 1 0 4 4M12 12l8-8M16 4h4v4',s:1},
 ta:{n:'Tank',d:'Ağır ve güçlü, çarpınca iter',c:'#e08a5b',g:'M12 2.5 20 6v6c0 5-3.5 8-8 9.5C7.5 20 4 17 4 12V6z'},
 mo:{n:'Motor',d:'Geç yorulur, ikinci yarıda hızlanır',c:'#7cc4ff',g:'M12 5a7.5 7.5 0 1 0 7.5 7.5M12 5l3.5-2.5M12 5l3.5 2.5M12 9v4l3 2',s:1},
 pa:{n:'Panter',d:'Kaleci çizgide daha hızlı, daha çok uçar',c:'#b58cff',g:'M4 4c1 6 1 10-1 16M10 3c1 7 1 11-1 18M16 4c1 6 1 10-1 16M21 6c.5 4 .5 8-.5 12',s:1},
 el:{n:'Çelik Eldiven',d:'Sert şutları daha çok çeler',c:'#d6e2ee',g:'M7 21v-6L4 11l2-1.5 2 2V4.5h2V10h1V3h2v7h1V4h2v6.5h1V6.5h2V15l-2 3v3z'},
};
const HSL=['','ÇEKİRDEK','ULTRA','EFSANE'],HSC=[null,['#eef3f7','#8da2b3','#33485a'],['#fff3b8','#ffb21f','#8a4300'],['#ffffff','#7df9ff','#6a1fd0']];
/* logo: şimşekle bağlanan H, öne eğik kanatlı arma. Seviye arttıkça kanat ve taç eklenir */
let HSID=0;
function hsBadge(k,l=1,size=28,title=true){
 const h=HS[k],C=HSC[l],id='hs'+(++HSID);
 const wing=n=>{let o='';for(let i=0;i<n;i++){const y=17+i*9;o+=`<path d="M${52-i*.4} ${y}l${10-i*2}-6-3 10-${7-i*2} 3z"/>`}return o};
 return`<svg class="hsb l${l}" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="${h.n} ${HSL[l]}">${title?`<title>${h.n} · ${HSL[l]}: ${h.d}</title>`:''}<defs><linearGradient id="${id}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${C[0]}"/><stop offset=".48" stop-color="${C[1]}"/><stop offset="1" stop-color="${C[2]}"/></linearGradient></defs>
 <g fill="url(#${id})">${l>1?wing(l)+`<g transform="translate(64 0) scale(-1 1)">${wing(l)}</g>`:''}${l>2?'<path d="M24 7l4 4 4-9 4 9 4-4-2 8H26z"/>':''}<path d="M14 9h36l4 28-19 23h-6L10 37z"/></g>
 <path d="M17 12.5h30l3.4 23.4-16.6 20.3h-3.6L13.6 35.9z" fill="#0b1420"/><path d="M17 12.5h30l1.2 8.5L32 28 15.8 21z" fill="${h.c}" opacity=".2"/>
 <g transform="translate(16.6 15.6) scale(1.28)" ${h.s?`fill="none" stroke="${h.c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`:`fill="${h.c}"`}><path d="${h.g}"/></g>
 <g fill="${C[0]}">${[...Array(l)].map((_,i)=>`<path d="M${32-(l-1)*3.6+i*7.2} 48.2l2.7 2.2-2.7 3.8-2.7-3.8z"/>`).join('')}</g></svg>`}
const HPATH='M13 4h14v21l10 8 10-8V4h14l-4 56H46V42l-9 7-9-7v18H17zM10 6 0 2l3 12 8 3zM11.500 23 3 19.500l2.500 11 7 2.500zM64 6l10-4-3 12-8 3zM62.500 23l8.500-3.500-2.500 11-7 2.500z';
const HSLOGO=(s=34)=>{const id='hl'+(++HSID);return`<svg class="hslogo" height="${s}" viewBox="0 0 74 64" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7df9ff"/><stop offset=".5" stop-color="#8a5bff"/><stop offset="1" stop-color="#ff4d8d"/></linearGradient></defs><path fill="url(#${id})" d="${HPATH}"/></svg>`};
/* Özel Güç: elle seçilmemiş oyuncuların güçleri mevki ve değerlerinden seçilir */
const PWR={ST:[['gucSutu','lav'],['roketSut','siuuu'],['nisanci','kaptan'],['sokDalgasi','goktasi'],['karaDelik','supernova'],['sisme','devTunc']],W:[['atilma','pike'],['turbo','isikHizi'],['hayalet','aynalar'],['isinlanma','golgeAdimi'],['solo','kecimodu'],['ruzgar','kasirga']],AM:[['falso','buyuluKivrim'],['miknatis','superMiknatis'],['boslukBul','tikitaka'],['frikik','uzakSut'],['ruzgar','kontraAtak'],['yavasZaman','zamanDurdur']],CM:[['boslukBul','tikitaka'],['frikik','uzakSut'],['dondur','buzDevri'],['kokSal','derinKok'],['mudahale','kaya'],['sasirt','kabus']],CB:[['kalkan','kaleDuvari'],['mudahale','kaya'],['sisme','devTunc'],['kokSal','derinKok'],['sokDalgasi','goktasi']],FB:[['turbo','isikHizi'],['hayalet','aynalar'],['kalkan','kaleDuvari'],['atilma','pike'],['mudahale','kaya']]};
const PWG={SNT:'ST',SLK:'W',SĞK:'W',SLO:'W',SĞO:'W',OOS:'AM',MO:'CM',DOS:'CM',STP:'CB',SLB:'FB',SĞB:'FB'};
const NUMS={KL:[1,12,25],STP:[4,5,3,15,14,33],SLB:[3,21,33],SĞB:[2,22,24],DOS:[6,16,26],MO:[8,18,28],OOS:[10,20,23],SLO:[11,17,77],SĞO:[7,27,70],SLK:[11,7,17,77],SĞK:[7,11,70],SNT:[9,19,99,29]};
const LIGS=[],TEAMS=[],CHARS=[],RAWID=new Map();
// takım reytingi: ilk 6 (1 kaleci + 5)
const rateTeam=T=>{const P=T.p.map(i=>CHARS[i]),av=(g,n)=>{const x=P.filter(c=>c.g===g).sort((a,b)=>b.ovr-a.ovr).slice(0,n);return x.length?x.reduce((a,c)=>a+c.ovr,0)/x.length:70};
   T.att=Math.round(av('F',2)*.65+Math.max(av('M',1),av('F',1))*.35);T.mid=Math.round(av('M',3));T.def=Math.round(av('D',3)*.7+av('K',1)*.3);
   const all=P.slice().sort((a,b)=>b.ovr-a.ovr).slice(0,11);T.ovr=Math.round(all.reduce((a,c)=>a+c.ovr,0)/all.length);
   T.stars=clamp(Math.round((T.ovr-64)/2.3)/2,.5,5)};
let SHN=0;
{const hash=s=>{let h=7;for(const c of s)h=(h*31+c.codePointAt(0))%99991;return h};
for(const[lid,ln,ts]of RAW){const L={id:lid,n:ln,t:[]};LIGS.push(L);
 for(const[name,code,c1,c2,ps,sh]of ts){const T={i:TEAMS.length,sh:sh??SHN++%4,id:code,name,code,c1,c2,lig:L,p:[]};TEAMS.push(T);L.t.push(T.i);const nums=new Set();
  const pre=ps.map(q=>q.split('|')).map(q=>{q.raw=q[0];const f=FAMOUS[code+':'+q[0]]||FAMOUS[q[0]];if(f){const[id,nm]=f.split(':');q.fid=id;if(nm)q[0]=nm;nums.add(LEGACY[id][0])}return q});
  for(const q of pre){const[nm,pos,ov,st,hs,alt,ex]=q;RAWID.set(code+':'+q.raw,CHARS.length);const s=st.split(' ').map(Number);let ovr=+ov;const lg=q.fid?LEGACY[q.fid]:null,gk=pos==='KL';
   // Beşiktaş biraz daha güçlü; Kökçü yıldız, Onuachu oyunun en kötüsü
   if(code==='BJK'){ovr=Math.min(99,ovr+3);for(let i=0;i<6;i++)s[i]=Math.min(99,s[i]+3)}
   if(q.fid==='kokcu'){ovr+=3;for(let i=0;i<6;i++)s[i]=Math.min(99,s[i]+4)}
   if(q.fid==='onuachu'){ovr=41;s.splice(0,6,24,31,28,22,19,52)}
   let num=lg?lg[0]:ex?parseInt(ex):0;if(!num){for(const n of NUMS[pos])if(!nums.has(n)){num=n;break}if(!num){num=13;while(nums.has(num))num++}nums.add(num)}
   const styles=[];for(let i=0;i<hs.length;i+=3)styles.push([hs.slice(i,i+2),+hs[i+2]]);
   if(!styles.length){const b=s.indexOf(Math.max(...s));styles.push([gk?'pa':['si','ro','la','ca','av','ta'][b],1])}
   if(ovr>=86)styles[0][1]=Math.min(3,styles[0][1]+1);styles.sort((a,b)=>b[1]-a[1]);
   if(q.fid==='onuachu')styles.length=0;
   const h=hash(code+nm),pw=gk?null:lg?[lg[2],lg[3]]:PWR[PWG[pos]][h%PWR[PWG[pos]].length];
   const top=s.indexOf(Math.max(s[0],s[1],s[3],s[5]));
   const c={i:CHARS.length,id:q.fid||code+'-'+nm,name:nm,num,pos,alt:alt?alt.split(' '):[],g:POSG[pos],ovr,s,hs:styles,team:T.i,color:c1,dark:shade(c1,-.5),light:shade(c1,.6),style:name+' · '+POSN[pos],passive:gk?null:lg?lg[1]:{0:'hizli',1:'sert',3:h%2?'yapiskan':'cevik',5:'dev'}[top]||'cevik',active:pw&&pw[0],hyper:pw&&pw[1]};
   c.ui=uiCol(c1);if(ex){c.cc=ex.split(' ')[1];if(code==='KHR'){c.sp='kah';c.ui='#ff7a5e'}else{c.icon=true;c.ui='#f0cf7e'}}
   if(gk){c.kick=1;c.spd=1;c.mass=1;c.drb=1}
   else{c.spd=1+(s[0]-78)*.0045;c.kick=1+(s[1]-76)*.0042;c.drb=1+(s[3]-77)*.022;c.mass=1+(s[5]-73)*.009;
    if(q.fid==='kokcu')Object.assign(c,{spd:1.06,kick:1.1,cdMul:.75,star:true});
    if(q.fid==='olaitan')Object.assign(c,{kick:1.13}); // füze ayak: uzaktan en sert vuran
    if(q.fid==='onuachu')Object.assign(c,{spd:.84,kick:.8,cdMul:1.35,weak:true,drb:.5})}
   T.p.push(c.i);CHARS.push(c)}
  rateTeam(T)}}}
for(const k in NAT){const[name,code,cc,c1,c2]=k.split('|'),L=LIGS.find(l=>l.id==='mil')||(LIGS.splice(-1,0,{id:'mil',n:'Milli Takımlar',t:[]}),LIGS.at(-2)),T={i:TEAMS.length,sh:2,id:code,name,code,cc,c1,c2,lig:L,p:NAT[k].split(',').map(q=>RAWID.get(q))};TEAMS.push(T);L.t.push(T.i);rateTeam(T)}
const charById=id=>{const i=CHARS.findIndex(c=>c.id===id);return i<0?null:i};
const fieldOf=t=>TEAMS[t].p.filter(i=>CHARS[i].g!=='K'),gksOf=t=>TEAMS[t].p.filter(i=>CHARS[i].g==='K');
const TOPS=CHARS.filter(c=>c.g!=='K'&&c.ovr>=82&&!c.icon&&!c.sp).map(c=>c.i);
// ikonlar rastgele seçimlere girmez; paketten çıkar ya da elle seçilir
const ICONS=CHARS.filter(c=>c.icon).map(c=>c.i),RTEAMS=TEAMS.filter(t=>t.id!=='İKO'&&t.id!=='KHR');
/* ----- özel seriler: aynı oyuncunun daha güçlü kartı. Takım kadrolarına girmez, yalnız paketten çıkar ----- */
const SER={
 kis:{n:'Kış Yıldızı',lit:'#7fdcff',col:['#8fe3ff','#ffffff','#3f93cf'],g:'M29 2h6v12l8-6 3 4-11 8v9l8-5 1-14h5v10l10-6 3 5-10 6 9 5-3 4-12-6-8 5 8 5 12-6 3 4-9 5 10 6-3 5-10-6v10h-5l-1-14-8-5v9l11 8-3 4-8-6v12h-6V50l-8 6-3-4 11-8v-9l-8 5-1 14h-5V44L7 50l-3-5 10-6-9-5 3-4 12 6 8-5-8-5-12 6-3-4 9-5L4 19l3-5 10 6V10h5l1 14 8 5v-9l-11-8 3-4 8 6z'},
 yil:{n:"Yılın 11'i",lit:'#ffd978',col:['#ffd978','#ffffff','#5b86ff'],g:'M32 2l8 20 22 1-17 14 6 22-19-12-19 12 6-22L2 23l22-1z'},
 kah:{n:'Kahraman',lit:'#ff5236',col:['#ff5a3a','#ffd9cf','#c21f12'],g:'M36 2c3 12-4 17-9 24-3-3-4-6-4-9C14 25 9 33 9 42c0 13 10 21 23 21s23-8 23-21C55 26 41 18 36 2zM32 56c-6 0-10-4-10-10 0-5 4-9 8-14 1 5 4 7 7 8 3 2 5 4 5 7 0 5-4 9-10 9z'}};
const SPL={kis:[4,'PSG:Hakimi,LIV:Dijk,INT:Bastoni,BAR:Koundé,BHA:Kadıoğlu,BJK:Kökçü,BJK:Olaitan:9,RMA:Arda Güler,LIV:Wirtz,BAY:Musiala,INT:Barella,GS:Osimhen,JUV:Yıldız,ARS:Saka,GS:Barış Alper,BJK:Trossard,TS:Salah,LIV:Isak,MCI:Donnarumma'],
 yil:[6,'RMA:Courtois,PSG:Hakimi,PSG:Pacho,ARS:Gabriel,PSG:Mendes,PSG:Vitinha,BAR:Pedri,RMA:Bellingham,BAR:Yamal,PSG:Dembélé,RMA:Mbappé,BAY:Kane']};
for(const k in SPL){const[up0,l]=SPL[k];for(const q of l.split(',')){const[t,n,u]=q.split(':'),up=+u||up0,T=TEAMS.find(x=>x.code===t),b=T&&T.p.map(i=>CHARS[i]).find(c=>c.name===n||c.name.split(' ').pop()===n.split(' ').pop());if(!b)continue;const s=b.s.map((v,i)=>Math.min(99,v+up-(v<60?2:0)+(i===b.s.indexOf(Math.max(...b.s))?1:0))),c={...b,i:CHARS.length,id:b.id+'~'+k,sp:k,base:b.i,ovr:Math.min(98,Math.max(b.ovr+up,87)),s,hs:b.hs.map(([a,l],i)=>[a,Math.min(3,l+(i<2?1:0))])};
  if(c.g!=='K'){Object.assign(c,{spd:1+(s[0]-78)*.0045,kick:1+(s[1]-76)*.0042,drb:1+(s[3]-77)*.022,mass:1+(s[5]-73)*.009});for(const m of['spd','kick','drb','mass'])c[m]=Math.max(c[m],b[m]);if(b.id==='olaitan')c.kick=1.2}CHARS.push(c)}}
const SPECS=CHARS.filter(c=>c.sp).map(c=>c.i),KIN=ci=>{const b=CHARS[ci].base??ci;return CHARS.filter(c=>c.i===b||c.base===b).map(c=>c.i)};
// karakter modu: klasik (özelliksiz), guc (özel güçler), hyper (HyperStyle)
const CMODES=[['klasik','Klasik','Özelliksiz; sadece FC 27 değerleri'],['guc','Özel Güç','Yetenek + Hyper'],['hyper','HyperStyle','Her futbolcunun kendi stilleri, bir de depar']];
const CMN=Object.fromEntries(CMODES.map(m=>[m[0],m[1]]));
const VIEWS=new Map();
function chv(i,cm){const k=i+cm;let v=VIEWS.get(k);if(!v){v=Object.create(CHARS[i]);if(cm!=='guc'){v.passive=v.active=v.hyper=null;if(cm==='hyper')v.active='depar'}v.hl={};if(cm==='hyper')for(const[a,l]of CHARS[i].hs)v.hl[a]=l;VIEWS.set(k,v)}return v}
const HM=[0,.6,1,1.5];
