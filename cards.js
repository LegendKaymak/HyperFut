'use strict';
/* ======================= HYPERKART =======================
   İki taraf sırayla paket açar, herkes kendi çıkanlarıyla kadro kurar, sonra maça çıkılır.
   Paketler iki tarafta da aynıdır; bir oyuncu sadece bir taraftan çıkabilir. */
try{localStorage.removeItem('hf_kart')}catch(e){}
const KTI=new Map(TEAMS.map(t=>[t.code,t.i]));
// ikonlar hyper kademesinde sayılır ama kartları, renkleri ve havuzları ayrıdır
const isIcon=ci=>!!CHARS[ci].icon,ICOL=['#f6d98b','#ffffff','#ffc4d2'],tcol=ci=>isIcon(ci)?ICOL:TCOL[tier(ci)],tcls=ci=>isIcon(ci)?'ki':'k'+tier(ci);
const tier=ci=>{const o=CHARS[ci].ovr;return o>=86?3:o>=80?2:o>=72?1:0};
const KP=[[],[],[],[]],KPK=[[],[],[],[]];CHARS.forEach(c=>c.icon||(c.g==='K'?KPK:KP)[tier(c.i)].push(c.i));
/* w = bronz, gümüş, altın, hyper ihtimali (%); min = paketteki en iyi kartın alt sınırı */
const PKS={bronz:{n:'Bronz',k:4,w:[62,34,4,0],min:0,ik:0},gumus:{n:'Gümüş',k:5,w:[14,70,15,1],min:76,ik:2},altin:{n:'Altın',k:5,w:[0,68,29,3],min:81,ik:9},hyper:{n:'Hyper',k:5,w:[0,36,51,13],min:85,ik:28}};
const KSET={3:['gumus','altin','hyper'],4:['bronz','gumus','altin','hyper'],5:['bronz','gumus','altin','altin','hyper']};
/* bir paketin kartları, en iyisi sonda. İlk paketten mutlaka kaleci çıkar, bir tarafa en çok iki kaleci gelir */
function kDraw(D,p,t){
 const P=PKS[t],me=D.sq[p],out=[],gk=()=>me.concat(out).filter(i=>CHARS[i].g==='K').length,roll=()=>{let r=rnd()*100,k=0;while(k<3&&(r-=P.w[k])>=0)k++;return k};
 const take=src=>{const a=src.filter(i=>!D.used.has(i));const c=pick(a);D.used.add(c);out.push(c)};
 if(!gk())take(KPK[t==='bronz'?rnd()<.5?0:1:rnd()<.7?1:2]);
 const ik=rnd()*100<P.ik&&ICONS.filter(i=>!D.used.has(i)&&(CHARS[i].g!=='K'||gk()<2));
 if(ik&&ik.length)take(ik);else if(P.min)take(CHARS.filter(c=>!c.icon&&c.g!=='K'&&c.ovr>=P.min&&c.ovr<=P.min+(rnd()<.2?6:2)).map(c=>c.i));
 while(out.length<P.k){const k=roll();take((gk()<2&&rnd()<.08?KPK:KP)[k])}
 return out.sort((a,b)=>CHARS[a].ovr-CHARS[b].ovr)}

/* ----- kart zeminleri: kademe başına bir kez çizilir, resim olarak kullanılır ----- */
const HMK=(c='currentColor')=>`<svg class="hm" viewBox="0 0 74 64" aria-hidden="true"><path fill="${c}" d="${HPATH}"/></svg>`;
const CPATH='M100 3C112 13 132 15 152 13L184 20Q195 23 195 35V221Q195 235 183 241L109 274Q100 278 91 274L17 241Q5 235 5 221V35Q5 23 16 20L48 13C68 15 88 13 100 3Z';
const rays=(cx,cy,n,r,k=.5)=>{let o='';for(let i=0;i<n;i++){const a=(i+.5-k/2)/n*6.2832-1.5708,b=(i+.5+k/2)/n*6.2832-1.5708;o+=`M${cx} ${cy}L${(cx+Math.cos(a)*r).toFixed(1)} ${(cy+Math.sin(a)*r).toFixed(1)} ${(cx+Math.cos(b)*r).toFixed(1)} ${(cy+Math.sin(b)*r).toFixed(1)}z`}return o};
const TIERA=[ // kenar metali, zemin, ışık, desen rengi
 {m:['#ffe0c4','#b5703f','#f3b588','#6d3b1c','#e3a172'],b:['#d99a6b','#a9673d','#74401f'],l:'#ffd9b5',p:'#5a2c10'},
 {m:['#ffffff','#8f9ba6','#f4f8fb','#5f6b76','#d5dee6'],b:['#eef3f7','#bcc7d0','#83909b'],l:'#ffffff',p:'#4a5762'},
 {m:['#fffbe0','#c08a1c','#fff0a3','#7f5506','#ffd95a'],b:['#ffe588','#e2ad33','#a06c0c'],l:'#fffbd8',p:'#7a4c00'},
 {m:['#eafff3','#1fc873','#ffffff','#0a5a34','#7dffb9'],b:['#0c5c36','#052a18','#010c07'],l:'#2ef08c',p:'#46ffa0'}];
function tierSvg(t){
 const T=t<0?{m:['#9fb8ab','#2a3d33','#c7dbd0','#15211b','#5d7a6b'],b:['#123524','#081a11','#030a06'],l:'#1f9a5b',p:'#2fe07f'}:TIERA[t];let pat='';
 if(t===0)for(let y=-60;y<290;y+=15)pat+=`<path d="M-4 ${y}L100 ${y+46} 204 ${y}" fill="none" stroke="${T.p}" stroke-width="${y%30?1.2:4}" opacity=".16"/>`;
 else if(t===1)for(let r=0;r<16;r++)for(let c=0;c<9;c++){const x=c*26+(r%2?13:0)-8,y=r*19;pat+=`<path d="M${x} ${y-11}l11 6v11l-11 6-11-6v-11z" fill="${(r*3+Math.abs(c*2-8+(r%2)))%5?'none':T.p}" fill-opacity=".09" stroke="${T.p}" stroke-width="1" stroke-opacity=".17"/>`}
 else if(t===2)pat=`<path d="${rays(100,108,26,260,.46)}" fill="#fff8c8" opacity=".3"/><circle cx="100" cy="108" r="64" fill="none" stroke="${T.p}" stroke-opacity=".2" stroke-width="1.5"/><circle cx="100" cy="108" r="82" fill="none" stroke="${T.p}" stroke-opacity=".14" stroke-width="6"/>`;
 else pat=`<path d="${rays(100,112,18,270,.34)}" fill="${T.p}" opacity=".1"/>${[0,1,2,3].map(i=>`<path d="M-6 ${46+i*62}L100 ${112+i*62} 206 ${46+i*62}" fill="none" stroke="${T.p}" stroke-width="${i%2?1.5:7}" opacity="${i%2?.55:.13}"/>`).join('')}<g transform="translate(26 40) scale(2)" fill="${T.p}" opacity=".07"><path d="${HPATH}"/></g>`;
 const g=(id,a,x)=>`<linearGradient id="${id}" ${x}>${a.map((c,i)=>`<stop offset="${i/(a.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 280" width="400" height="560"><defs>${g('m',T.m,'x1="0" y1="0" x2="1" y2="1"')}${g('b',T.b,'x2="0" y2="1"')}<radialGradient id="l" cx=".56" cy=".33" r=".5"><stop offset="0" stop-color="${T.l}" stop-opacity="${t===3||t<0?.5:.85}"/><stop offset="1" stop-color="${T.l}" stop-opacity="0"/></radialGradient><linearGradient id="d" x2="0" y2="1"><stop offset="0" stop-color="${t===3?'#000':T.p}" stop-opacity="${t===3?.55:.3}"/><stop offset="1" stop-color="${t===3?'#000':T.p}" stop-opacity=".06"/></linearGradient><clipPath id="c"><path d="${CPATH}" transform="translate(5.600 7.800) scale(.944)"/></clipPath></defs>
 <path d="${CPATH}" fill="url(#m)"/><path d="${CPATH}" transform="translate(2.600 3.600) scale(.974)" fill="#000" fill-opacity=".34"/><g clip-path="url(#c)"><path fill="url(#b)" d="M0 0h200v280H0z"/>${pat}<path fill="url(#l)" d="M0 0h200v280H0z"/>${t<0?'':'<path fill="url(#d)" d="M0 142h200v140H0z"/><path d="M0 142h200" stroke="url(#m)" stroke-width="1.800"/>'}</g>
 <path d="${CPATH}" transform="translate(9.200 12.900) scale(.908)" fill="none" stroke="url(#m)" stroke-width="1.300" stroke-opacity=".75"/></svg>`}
const uri=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`;
{const st=document.createElement('style');st.textContent=[0,1,2,3].map(t=>`.kc.k${t}{background-image:${uri(tierSvg(t))}}`).join('')+`.kc.kb{background-image:${uri(tierSvg(-1))}}.kc .sh{-webkit-mask-image:${uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 280"><path d="${CPATH}"/></svg>`)};mask-image:${uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 280"><path d="${CPATH}"/></svg>`)}}`;document.head.appendChild(st)}
/* ----- ikon kartı: sedef zemin, altın gravür rozet, taçlı kendi kalıbı ----- */
const IPATH='M100 2L113 14 129 6 139 19C158 21 177 20 189 27Q196 31 195 41V216Q195 231 182 238L111 274Q100 280 89 274L18 238Q5 231 5 216V41Q4 31 11 27C23 20 42 21 61 19L71 6 87 14Z';
const iconSvg=()=>{const ros=(cx,cy,R,a,n,N,rot=1)=>[...Array(N)].map((_,j)=>{let d='';for(let i=0;i<=180;i++){const t=i/180*6.2832,r=R+a*Math.cos(n*t+j/N*6.2832*rot);d+=(i?' ':'M')+(cx+Math.cos(t)*r).toFixed(1)+' '+(cy+Math.sin(t)*r).toFixed(1)}return d+'z'}).join(''),
 wave=(y0,n,a)=>[...Array(n)].map((_,j)=>{let d='M0 '+(y0+j*5);for(let x=0;x<200;x+=25)d+=`q12.500 ${(x/25)%2?a:-a} 25 0`;return d}).join(''),
 leaf=[...Array(9)].map((_,i)=>{const t=i/8,x=93-t*62,y=263-t*30-Math.sin(t*3.140)*3,s=1.150-t*.45;return`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})"><path d="M0 0Q-9-1-12-9-3-9 0 0z"/><path d="M0 0Q-9 4-14 0-7-5 0 0z" opacity=".75"/></g>`}).join('');
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 280" width="400" height="560"><defs><linearGradient id="m" x2="1" y2="1">${['#fff6d6','#c8932b','#fff0b8','#8a5d10','#f6d377','#a9761d','#fff3c4'].map((c,i)=>`<stop offset="${(i/6).toFixed(3)}" stop-color="${c}"/>`).join('')}</linearGradient><linearGradient id="b" x2=".25" y2="1"><stop stop-color="#fffefa"/><stop offset=".5" stop-color="#f7edd8"/><stop offset="1" stop-color="#e2c994"/></linearGradient>
 <radialGradient id="p" cx=".12" cy=".2" r=".6"><stop stop-color="#ffc9dc" stop-opacity=".75"/><stop offset="1" stop-color="#ffc9dc" stop-opacity="0"/></radialGradient><radialGradient id="q" cx=".95" cy=".42" r=".55"><stop stop-color="#b6ece6" stop-opacity=".8"/><stop offset="1" stop-color="#b6ece6" stop-opacity="0"/></radialGradient><radialGradient id="w" cx=".62" cy=".32" r=".36"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><clipPath id="c"><path d="${IPATH}" transform="translate(6.500 8.900) scale(.935)"/></clipPath></defs>
 <path d="${IPATH}" fill="url(#m)"/><path d="${IPATH}" transform="translate(3.400 4.700) scale(.966)" fill="none" stroke="#5c3c08" stroke-opacity=".55" stroke-width="1.200"/>
 <g clip-path="url(#c)"><path fill="url(#b)" d="M0 0h200v280H0z"/><path fill="url(#p)" d="M0 0h200v280H0z"/><path fill="url(#q)" d="M0 0h200v280H0z"/>
 <g fill="none" stroke="#a87418"><path d="${ros(124,82,74,22,12,6)}" stroke-width=".800" opacity=".62"/><path d="${ros(124,82,112,13,20,4,-1)}" stroke-width=".700" opacity=".42"/><path d="${ros(124,82,38,13,8,5)}" stroke-width=".700" opacity=".5"/></g>
 <path fill="url(#w)" d="M0 0h200v280H0z" opacity=".5"/><path d="M0 144h200v136H0z" fill="#fffaf0" opacity=".74"/><path d="${wave(150,26,5)}" fill="none" stroke="#b98524" stroke-width=".600" opacity=".32"/>
 <path d="M0 143.500h200" stroke="url(#m)" stroke-width="3"/><path d="M0 147.500h200" stroke="#a87418" stroke-width=".700" opacity=".7"/><g fill="#b07c1c">${leaf}<g transform="translate(200 0) scale(-1 1)">${leaf}</g></g></g>
 <path d="${IPATH}" transform="translate(6.500 8.900) scale(.935)" fill="none" stroke="url(#m)" stroke-width="2.200"/><path d="${IPATH}" transform="translate(10.500 14.400) scale(.895)" fill="none" stroke="#a87418" stroke-width=".800" opacity=".6"/></svg>`};
{const m=uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 280"><path d="${IPATH}"/></svg>`),st=document.createElement('style');st.textContent=`.kc.ki{background-image:${uri(iconSvg())}}.kc.ki .sh,.wsh.ki{-webkit-mask-image:${m};mask-image:${m}}`;document.head.appendChild(st)}
/* ----- kart: 10em x 14em, yazı boyuyla büyür ----- */
function kCard(ci,px=12){const c=CHARS[ci],t=tier(ci),K=c.g==='K'?STK:STN;
 return`<span class="kc ${tcls(ci)} ${px<9?'ns':''}" style="font-size:${px}px;--cg:${glow(c.team)}"><i class="kgl"></i><b class="ko">${c.ovr}</b><i class="kp0">${c.pos}</i><span class="kcr">${c.icon?flag(c.cc,Math.round(px*2)):crest(c.team,Math.round(px*1.8))}</span>${pShirt(ci,Math.round(px*6.3),px<14)}<b class="kn">${esc(c.name)}</b>${px>=9?`<span class="ks">${c.s.map((v,i)=>`<span><b>${v}</b>${K[i]}</span>`).join('')}</span>`:''}${t>1&&px>=10?'<i class="sh"></i>':''}</span>`}
const kTile=(ci,px,attr='',cls='')=>`<button data-nav class="kt ${cls}" ${attr} aria-label="${esc(CHARS[ci].name)} ${CHARS[ci].ovr}">${kCard(ci,px)}</button>`;
/* gol atanın kartı köşede belirir */
let GCT=null;
function goalCard(p,min){let e=$('gcard');if(!e){e=document.createElement('div');e.id='gcard';$('game').appendChild(e)}clearTimeout(GCT);const n=p.st.g;e.className=p.team?'r':'';e.innerHTML=`${kCard(p.ci,11)}<b>${min}. dakika${n>1?`, ${n}. golü`:''}</b>`;e.classList.add('on');GCT=setTimeout(()=>e.classList.remove('on'),2100)}
const goalCardOff=()=>{clearTimeout(GCT);$('gcard')?.classList.remove('on')};
const kBack=(px,hot='')=>`<span class="kc kb ${hot}" style="font-size:${px}px">${HMK()}<i class="sh"></i></span>`;
/* ----- paket: folyo, kıvrımlı kenar, yıldızın forması ----- */
const PSTAR={bronz:'onuachu',gumus:'kenan',altin:'vinicius',hyper:'mbappe'},PKA={bronz:{f:['#ffcfa6','#b86d3a','#5d2f14'],i:'#fff4ea',d:'#3a1a08',r:'#ffe2c8'},gumus:{f:['#ffffff','#a7b4c0','#4f5c68'],i:'#ffffff',d:'#1a232c',r:'#ffffff'},altin:{f:['#fff3b4','#e3a91f','#7d5003'],i:'#fff6cf',d:'#3b2400',r:'#fffbd6'},hyper:{f:['#5dffad','#0b8a4c','#01180d'],i:'#eafff3',d:'#00140a',r:'#8dffc6'}};
const PKSH=(()=>{let t='M0 7',b='';for(let i=0;i<20;i++)t+=`L${i*10+5} ${i%2?3:1} ${i*10+10} 7`;for(let i=20;i>0;i--)b+=`L${i*10-5} ${i%2?289:287} ${i*10-10} 283`;return t+'C196.500 90 196.500 200 200 283'+b+'C3.500 200 3.500 90 0 7Z'})();
const PKFA=(()=>{const F=[[0,20,60,64,0,120,.1],[60,64,0,120,38,170,-.09],[0,120,38,170,0,220,.07],[38,170,0,220,64,262,-.12],[0,20,60,64,72,20,-.07],[72,20,60,64,100,58,.1],[60,64,100,58,38,170,.05],[64,262,38,170,100,236,.08],[64,262,100,236,100,284,-.08]];return F.map(([a,b,c,d,e,f,o])=>[0,1].map(m=>`<path d="M${m?200-a:a} ${b}L${m?200-c:c} ${d} ${m?200-e:e} ${f}z" fill="${o>0?'#fff':'#000'}" opacity="${Math.abs(o)}"/>`).join('')).join('')})();
function pack(t,px=10){
 const A=PKA[t],id='pk'+(++HSID),s=charById(PSTAR[t]);
 return`<span class="pkt q-${t}" style="font-size:${px}px"><svg viewBox="0 0 200 290" aria-hidden="true"><defs><linearGradient id="${id}f" x1="0" y1="0" x2=".5" y2="1">${A.f.map((c,i)=>`<stop offset="${i/2}" stop-color="${c}"/>`).join('')}</linearGradient><linearGradient id="${id}s"><stop offset="0" stop-opacity=".5"/><stop offset=".07" stop-color="#fff" stop-opacity=".34"/><stop offset=".16" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".2"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#fff" stop-opacity="0"/><stop offset=".84" stop-color="#fff" stop-opacity=".22"/><stop offset=".92" stop-opacity=".05"/><stop offset="1" stop-opacity=".55"/></linearGradient><radialGradient id="${id}g" cx=".5" cy=".43" r=".42"><stop offset="0" stop-color="${A.r}" stop-opacity=".9"/><stop offset="1" stop-color="${A.r}" stop-opacity="0"/></radialGradient>${t==='hyper'?`<linearGradient id="${id}i" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#33d6ff"/><stop offset=".3" stop-color="#7a4dff" stop-opacity=".55"/><stop offset=".5" stop-color="#46ffa0" stop-opacity="0"/><stop offset=".75" stop-color="#ffd34d" stop-opacity=".45"/><stop offset="1" stop-color="#ff4d8d" stop-opacity=".6"/></linearGradient>`:''}<clipPath id="${id}c"><path d="${PKSH}"/></clipPath></defs>
 <g clip-path="url(#${id}c)"><path d="M0 0h200v290H0z" fill="url(#${id}f)"/>${PKFA}<path d="${rays(100,124,22,240,.42)}" fill="${A.r}" opacity=".17"/>${t==='hyper'?`<path d="M0 0h200v290H0z" fill="url(#${id}i)" opacity=".5"/>`:''}<path d="M0 0h200v290H0z" fill="url(#${id}g)"/>
 <g transform="translate(81.500 33) scale(.5)" fill="${A.d}" opacity=".85"><path d="${HPATH}"/></g>
 <g transform="translate(36 62)">${s!=null?pShirt(s,128):shirt(0,{size:128})}</g>
 <path d="M14 205H186L176 256H24z" fill="${A.d}" opacity=".9"/><path d="M14 205H186L176 256H24z" fill="none" stroke="${A.f[0]}" stroke-width="2"/><text x="100" y="235" text-anchor="middle" font-family="HFb,Arial" font-weight="850" font-size="28" letter-spacing="-.6" fill="${A.i}">${PKS[t].n}</text><text x="100" y="250" text-anchor="middle" font-family="HFb,Arial" font-weight="650" font-size="11" fill="${A.i}" opacity=".8">${PKS[t].k} futbolcu</text>
 <path d="M0 0h200v290H0z" fill="url(#${id}s)"/>${[0,266].map(y=>`<g transform="translate(0 ${y})"><path d="M0 0h200v24H0z" fill="#000" opacity=".12"/>${[...Array(33)].map((_,i)=>`<path d="M${i*6.2+1} 0v24" stroke="${i%2?'#fff':'#000'}" stroke-width="1.600" opacity=".22"/>`).join('')}<path d="M0 ${y?0:24}h200" stroke="#000" stroke-opacity=".35" stroke-width="1.500"/><path d="M0 ${y?1.6:25.6}h200" stroke="#fff" stroke-opacity=".4" stroke-width="1"/></g>`).join('')}</g></svg><i class="psh"></i></span>`}

/* ----- parçacıklar: sahnenin üstünde tek tuval ----- */
class PFx{
 constructor(R){this.R=R;this.c=document.createElement('canvas');this.c.className='pfx';const k=Math.min(1.6,Math.max(1,(VIEW.s||1)*K16*(devicePixelRatio||1)*.75))*(S.lowFx?.7:1);this.k=k;this.c.width=1400*k;this.c.height=690*k;this.x=this.c.getContext('2d');this.p=[];this.on=false;R.appendChild(this.c)}
 at(e){const r=this.R.getBoundingClientRect(),q=e.getBoundingClientRect(),k=r.width/this.R.offsetWidth||1;return[(q.left+q.width/2-r.left)/k,(q.top+q.height/2-r.top)/k]}
 add(o){if(calm())return;this.p.push(o);if(!this.on){this.on=true;this.t=performance.now();requestAnimationFrame(t=>this.tick(t))}}
 burst(x,y,cols,n=30,v=5,o={}){if(S.lowFx)n*=.45;for(let i=0;i<n;i++){const a=o.a!=null?o.a+(rnd()-.5)*(o.w||1):rnd()*6.283,s=v*(.25+rnd()*.95);this.add({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:o.g??.07,d:o.d??.975,l:1,f:1/((o.life||48)*(.6+rnd()*.7)),s:(o.s||3)*(.5+rnd()),c:cols[rnd()*cols.length|0],q:o.q||0,r:rnd()*6,vr:(rnd()-.5)*.35})}}
 ring(x,y,c,r=120){this.add({ring:1,x,y,c,r,l:1,f:1/30})}
 suck(x,y,cols,n=20){for(let i=0;i<n;i++){const a=rnd()*6.283,r=150+rnd()*160;this.add({suck:1,x,y,a,r0:r,l:1,f:1/(24+rnd()*20),s:1.500+rnd()*2.500,c:cols[rnd()*cols.length|0]})}}
 tick(t){const n=Math.min(3,Math.max(.5,(t-this.t)/16.700)),x=this.x;this.t=t;if(!this.c.isConnected){this.p=[];return}x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,this.c.width,this.c.height);x.setTransform(this.k,0,0,this.k,300*this.k,120*this.k);
  for(const o of this.p){o.l-=o.f*n;if(o.l<=0)continue;x.fillStyle=x.strokeStyle=o.c;
   if(o.ring){const u=1-o.l;x.globalCompositeOperation='lighter';x.globalAlpha=o.l;x.lineWidth=9*o.l+1;x.beginPath();x.arc(o.x,o.y,o.r*(1-Math.pow(1-u,3)),0,6.283);x.stroke();continue}
   if(o.suck){const r=o.r0*o.l*o.l;x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,(1-o.l)*3);x.lineWidth=o.s;x.beginPath();x.moveTo(o.x+Math.cos(o.a)*r,o.y+Math.sin(o.a)*r);x.lineTo(o.x+Math.cos(o.a)*(r+18*o.l),o.y+Math.sin(o.a)*(r+18*o.l));x.stroke();continue}
   const d=Math.pow(o.d,n);o.vx*=d;o.vy=o.vy*d+o.g*n;o.x+=o.vx*n;o.y+=o.vy*n;o.r+=o.vr*n;x.globalAlpha=Math.min(1,o.l*2);
   if(o.q){x.globalCompositeOperation='source-over';x.save();x.translate(o.x,o.y);x.rotate(o.r);x.scale(1,Math.cos(o.r*2.300));x.fillRect(-o.s,-o.s*.6,o.s*2,o.s*1.200);x.restore()}else{x.globalCompositeOperation='lighter';x.beginPath();x.arc(o.x,o.y,o.s*o.l,0,6.283);x.fill()}}
  this.p=this.p.filter(o=>o.l>0);if(this.p.length)requestAnimationFrame(t=>this.tick(t));else{this.on=false;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,this.c.width,this.c.height)}}
}
const TCOL=[['#ffb27a','#e07f3f','#ffe1c8'],['#ffffff','#cfe0ee','#8fb4d6'],['#ffd34d','#fff3b0','#ff9f1c'],['#46ffa0','#eafff3','#33d6ff']];

/* ----- sırayla paket açma ----- */
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const kFull=(ps,n)=>{const g=ps.filter(i=>CHARS[i].g==='K').length;return g>0&&ps.length-g>=n-1};
const kBest=(ps,n)=>squadOvr(formFor(ps,n).lu);
function kartStart(){
 const two=FLOW.players==='2',ps=KSET[S.kt.p]||KSET[3],ord=[],f=rnd()<.5?0:1;ps.forEach(t=>ord.push([f,t],[1-f,t]));
 kartTurn({n:S.kt.n,two,names:['Oyuncu 1',two?'Oyuncu 2':'Yapay zeka'],sq:[[],[]],used:new Set(),ord,k:0,tot:ps.length})}
function kartTurn(D){
 // tünelin gölgelendiricisi paket açılmadan derlenir, walkout'ta takılma olmaz
 if(!S.lowFx&&!calm()&&!TGL.gl)setTimeout(()=>TGL.init(),350);
 const end=D.k>=D.ord.length,[p,t]=end?[0,'hyper']:D.ord[D.k],ai=!end&&p&&!D.two;let opened=false,busy=false,L=[],left=0;BACK=()=>showOptionsStep();
 const list=q=>{const a=D.sq[q].slice().sort((x,y)=>CHARS[y].ovr-CHARS[x].ovr);return`<div class="kdH"><i class="kp k${q+1}">${q+1}</i><b>${D.names[q]}</b>${kFull(a,D.n)?`<em>${kBest(D.sq[q],D.n)}</em>`:''}</div><div class="kdP">${D.ord.filter(o=>o[0]===q).map(([,x],i)=>`<i class="q-${x} ${D.ord.slice(0,D.k+(opened?1:0)).filter(o=>o[0]===q).length>i?'off':''}"></i>`).join('')}</div><div class="kdL">${a.map(i=>`<p class="${L.includes(i)?'yeni':''}"><b class="${ovT(CHARS[i].ovr)}">${CHARS[i].ovr}</b><small>${CHARS[i].pos}</small><span>${esc(CHARS[i].name)}</span></p>`).join('')}</div>`};
 mount('pack',`<div class="pks kd q-${t} ${end?'end':''}"><div class="pglow"></div><section class="kdS s0 ${!end&&!p?'on':''}">${list(0)}</section><div class="kdC"></div><section class="kdS s1 ${!end&&p?'on':''}">${list(1)}</section></div>`);
 const R=UI.querySelector('.kd'),M=R.querySelector('.kdC'),live=()=>R.isConnected,side=()=>{R.querySelector('.s'+p).innerHTML=list(p)};
 if(end){
  unlock('paket');if(D.sq[0].some(isIcon))setTimeout(()=>unlock('ikon'),3400);if(D.sq[0].some(i=>tier(i)===3))setTimeout(()=>unlock('efsane'),2600);
  const v=[0,1].map(q=>kBest(D.sq[q],D.n));M.innerHTML=`<h2>Paketler bitti</h2><div class="kdV"><b>${v[0]}</b><span>en iyi kadro</span><b>${v[1]}</b></div><p>Çıkan oyunculardan ${D.n} kişilik kadronu kur.</p><button data-nav class="btn primary" data-act="go">Kadronu kur</button><button data-nav class="btn text" data-act="quit">Ana menü</button>`;
  bind({go:()=>kartSquads(D),quit:()=>showMain()});M.querySelector('[data-act="go"]').focus({preventScroll:true});return}
 M.innerHTML=`<h2>${D.names[p]}${ai?' açıyor':''}<small>${(D.k>>1)+1}. paket, ${PKS[t].n}${PKS[t].ik?`, %${PKS[t].ik} ikon şansı`:''}</small></h2><button data-nav class="pbig" aria-label="Paketi aç" ${ai?'tabindex="-1"':''}>${pack(t,17.5)}</button><p class="phint">${ai?'&nbsp;':'Açmak için pakete dokun'}</p>`;
 const B=M.querySelector('.pbig'),next=()=>{if(!live())return;D.k++;sfx.ui();kartTurn(D)};
 B.addEventListener('pointerenter',()=>{if(!opened&&!ai)sfx.packTouch()});
 const foot=()=>{const F=M.querySelector('.pbtn');if(!F)return;F.innerHTML=ai?(left?'':'<button data-nav class="btn secondary" data-b="next">Devam</button>'):left?'<button data-nav class="btn secondary" data-b="all">Hepsini çevir</button>':`<button data-nav class="btn primary" data-b="next">${D.k+1>=D.ord.length?'Bitir':'Sıra '+(D.two?D.names[1-p]+"'de":'rakipte')}</button>`;
  F.querySelector('[data-b="all"]')?.addEventListener('click',all);const N=F.querySelector('[data-b="next"]');if(N){N.addEventListener('click',next);N.focus({preventScroll:true})}};
 const fx=new PFx(R);
 const PC=TCOL[{bronz:0,gumus:1,altin:2,hyper:3}[t]],star=x=>CHARS[x].ovr>=85;
 const flip=async b=>{if(!live()||busy||b.dataset.on)return;const x=L[+b.dataset.i],T=tier(x);b.dataset.on=1;busy=true;
  const put=()=>{b.innerHTML=kCard(x,+b.dataset.px);b.classList.add('t'+T)};
  if(calm())put();else{const up=[1.060,1.080,1.130,1.200][T];await b.animate([{transform:'none'},{transform:`translateY(-8px) scale(${up}) rotateY(90deg)`}],{duration:130+T*25,easing:'ease-in'}).finished;if(!live())return;put();sfx.cardFlip(T);b.animate([{transform:`translateY(-8px) scale(${up}) rotateY(-90deg)`},{transform:`translateY(-6px) scale(${up}) rotateY(0)`,offset:.5},{transform:'none'}],{duration:380+T*70,easing:'cubic-bezier(.22,1,.36,1)'});
   const[X,Y]=fx.at(b);if(T>1){fx.burst(X,Y,TCOL[T],34,5.500,{life:44});fx.ring(X,Y,TCOL[T][0],130)}else fx.burst(X,Y,TCOL[T],8,3,{life:26,s:2})}
  if(!live())return;D.sq[p].push(x);side();busy=false;left--;if(!left){foot();if(ai)VS_T=setTimeout(next,2600)}};
 async function all(){for(const b of M.querySelectorAll('.pc:not(.star)')){if(!live())return;while(busy)await new Promise(r=>setTimeout(r,40));if(!live())return;await flip(b);await new Promise(r=>setTimeout(r,ai?150:70))}}
 const open=async()=>{if(opened||!live())return;opened=true;sfx.unlock();M.querySelector('.phint').style.visibility='hidden';B.removeAttribute('data-nav');
  L=kDraw(D,p,t);left=L.length;const C=PC,[X,Y]=fx.at(B),lv={bronz:0,gumus:1,altin:2,hyper:3}[t];
  if(!calm()){ // güç toplar, üstü yırtılır; ışık paketin renginde, içindekini ele vermez
   sfx.packCharge(.8);R.classList.add('chg');let q=0;const I=setInterval(()=>{if(!live()||++q>7)return clearInterval(I);fx.suck(X,Y,C,9+q*2)},95);
   await B.animate([...Array(17)].map((_,i)=>({transform:`translate(${(i%2?1:-1)*i*.32}px,${(i%3-1)*i*.2}px) rotate(${(i%2?1:-1)*i*.3}deg) scale(${1+i*.0065})`})),{duration:820,easing:'linear'}).finished;clearInterval(I);if(!live())return;
   sfx.packTear();const h=B.innerHTML;B.innerHTML=`<span class="phf a">${h}</span><span class="phf b">${h}</span>`;M.insertAdjacentHTML('beforeend',`<div class="beam" style="--b:${C[0]}"></div>`);const beam=M.querySelector('.beam'),top=Y-B.offsetHeight*.42;beam.style.top=(top-M.offsetTop)+'px';
   B.querySelector('.a').animate([{transform:'none',opacity:1},{transform:'translate(26px,-34px) rotate(14deg)',opacity:1,offset:.35},{transform:'translate(120px,-190px) rotate(64deg)',opacity:0}],{duration:640,easing:'cubic-bezier(.3,.5,.6,1)',fill:'forwards'});
   for(let i=0;i<5;i++)setTimeout(()=>live()&&fx.burst(X-74+i*37,top,C.concat('#fff'),9,6,{a:-1.570,w:1.100,life:40,s:2.500}),i*45);
   beam.animate([{transform:'scale(.1,.05)',opacity:0},{transform:'scale(1,1)',opacity:1}],{duration:260,easing:'ease-out',fill:'forwards'});await new Promise(r=>setTimeout(r,330));if(!live())return;
   sfx.packBurst(Math.min(2,lv));fx.burst(X,top,C,60+lv*14,8+lv,{a:-1.570,w:2.600,life:64});fx.ring(X,Y,C[0],240);
   R.insertAdjacentHTML('beforeend',`<div class="pfl" style="--b:${C[0]}"></div>`);const F1=R.querySelector('.pfl');F1.animate([{opacity:0},{opacity:.95,offset:.2},{opacity:0}],{duration:560}).onfinish=()=>F1.remove();
   beam.animate([{opacity:1},{opacity:0,transform:'scale(1.500,1.100)'}],{duration:520,fill:'forwards'});await B.querySelector('.b').animate([{transform:'none',opacity:1},{transform:'translateY(46px) scale(.9)',opacity:0}],{duration:280,easing:'ease-in',fill:'forwards'}).finished;beam.remove();R.classList.remove('chg');if(!live())return}
  M.querySelector('.phint').remove();B.remove();
  // yıldızlar üst sırada büyük, kalanlar altta; yıldız yoksa eski dizilim
  const I=L.map((x,i)=>i),ST=I.filter(i=>star(L[i])),RS=I.filter(i=>!star(L[i])),sp=ST.length?[13.6,12.2,11,9.1,10][ST.length-1]:0,rp=ST.length?9:10.4,bt=i=>`<button ${ai?'tabindex="-1"':'data-nav'} class="pc" data-i="${i}" data-px="${rp}" aria-label="Kartı çevir">${kBack(rp)}</button>`;
  M.insertAdjacentHTML('beforeend',`${ST.length?`<div class="pst n${ST.length}">${ST.map(i=>`<div class="pc star" data-i="${i}" style="font-size:${sp}px;--g:${glow(CHARS[L[i]].team)}"><i class="spt"></i><i class="ped"></i></div>`).join('')}</div>`:''}<div class="pcs ${ST.length?'low':''}">${RS.map(bt).join('')}</div><div class="pbtn"></div>`);side();
  const low=M.querySelector('.pcs');low.style.visibility='hidden';
  for(let q=0;q<ST.length;q++){const x=L[ST[q]],sl=M.querySelector(`.star[data-i="${ST[q]}"]`),land=()=>{sl.insertAdjacentHTML('beforeend',kCard(x,sp));sl.classList.add('in')};busy=true;
   if(calm())land();else{await walkout(x,R,{quick:q<ST.length-1,slot:sl,px:sp,land});if(!live())return;const[X1,Y1]=fx.at(sl);sfx.cardLand();fx.ring(X1,Y1,glow(CHARS[x].team),210);fx.burst(X1,Y1+sp*6,[glow(CHARS[x].team),'#ffffff',...tcol(x)],46,6.500,{a:-1.570,w:3.100,life:46,g:.12});R.animate([{translate:'0 0'},{translate:'0 5px'},{translate:'0 -3px'},{translate:'0 0'}],{duration:240})}
   D.sq[p].push(x);left--;side();busy=false}
  low.style.visibility='';foot();
  M.querySelectorAll('.pcs .pc').forEach((b,i)=>{if(!calm()){const[bx,by]=fx.at(b),sx=ST.length?400:X,sy=ST.length?470:Y;b.animate([{transform:`translate(${sx-bx}px,${sy-by}px) scale(.25) rotate(${(i-2)*24}deg)`,opacity:0},{transform:`translate(${(sx-bx)*.3}px,${(sy-by)*.3-14}px) scale(.9) rotate(${(i-2)*6}deg)`,opacity:1,offset:.55},{transform:'none',opacity:1}],{duration:480,delay:i*75,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});setTimeout(()=>live()&&sfx.cardDeal(i),i*75)}if(!ai)b.addEventListener('click',()=>flip(b))});
  if(!left){foot();if(ai)VS_T=setTimeout(next,2600);return}
  if(ai)VS_T=setTimeout(all,950);else M.querySelector('.pcs .pc').focus({preventScroll:true})};
 if(ai)VS_T=setTimeout(open,900);B.addEventListener('click',open);if(!ai)B.focus({preventScroll:true})}
/* herkes kendi kartlarından kadro kurar */
function kartSquads(D){
 const mk=p=>{const f=formFor(D.sq[p],D.n);return{...f,bench:benchOf(D.sq[p],f.lu)}},sq=D.pick=D.pick||[mk(0),mk(1)];
 const go=()=>{const cfg=lineCfg({n:D.n,sq,teams:[null,null],two:D.two,names:D.names,sw:S.big.sw});cfg.kart=true;showVsTeams(cfg,()=>beginMatch(cfg))};
 const st=p=>showSquad({p,who:D.names[p],sq:sq[p],td:true,fix:S.big.sw==='fix',onBack:()=>p?st(0):kartTurn(D),onDone:()=>!p&&D.two?st(1):go()});st(0)}
/* walkout çekimleri: kamera, kadraj ve oyuncunun yeri. s çekimin saniyesi; kamera oyuncuyla birlikte yürür */
const SHOTS={
 // kapı açılır: ters ışıkta uzaktan gelen siluet
 genis:{Y:13.4,rg:.9,bg:.34,f(q,s){q.eye=[.08*Math.sin(s*.8),.52+.03*s,q.Y-7.6+s*.5];q.at=[0,1.0,q.Y];q.fo=2.05}},
 // ikon: yerden yukarı, altın ışıkta
 tac:{Y:11.9,rg:1,bg:.5,f(q,s){q.eye=[.1,.26,q.Y-3.3+s*.35];q.at=[0,1.18,q.Y];q.fo=1.5}},
 // mevki: kramponların hizasından kahraman açısı
 ayak:{Y:12.4,sh:[.36,0],ro:.045,rg:.6,bg:.36,f(q,s){q.eye=[-.50+.05*s,.12,q.Y-1.72+s*.13];q.at=[.02,.93,q.Y];q.fo=1.12}},
 // takım: yandan, duvardaki armanın önünden geçerken
 yan:{Y:14.05,sh:[-.42,0],rg:.4,bg:.36,df:.10,f(q,s){q.eye=[1.52-.05*s,1.30,q.Y+.16];q.at=[-.1,1.22,q.Y-.02];q.fo=1.36}},
 // reyting: yüze yaklaşan ağır çekim
 yuz:{Y:12.5,sh:[-.38,0],rg:.5,bg:.36,df:1,nod:.30,f(q,s){q.eye=[.34-.07*s,1.49,q.Y-1.34+.10*s];q.at=[0,1.60,q.Y];q.fo=1.92}},
 // final: arkasından stada yürürken sırtındaki isim yanar
 cikis:{Y:13.1,F:-1,X:1,rg:.7,bg:.42,f(q,s){q.eye=[.26-.10*s,1.36,q.Y-2.0+.16*s];q.at=[0,1.27,q.Y+2.2];q.fo=1.72}}};
/* büyük oyuncu: tünelden stada yürüyüş. 0 mevki, 1 takım, 2 reyting, 3 stat ve kart */
class Tunnel{
 constructor(e,col,gold,info){
  if(info&&P3.m&&!S.lowFx&&TGL.init()){TGL.mesh();this.q={T:0,Z:0,L:20,P:0,V:-3,X:0,E:0,K:0,S:9.8,O:0,Y:13,W:1,D:1,Q:0,I:0,FG:1,FFS:0,ph:.1,nod:.16,turn:0,F:1,N:info.known?lin(col):[.55,.95,.72],C:lin(col),G:info.known?lin(col):[.8,1,.88]};this.spd=1;TGL.player(info.ci);TGL.panels(info);if(TGL.cv.width!==1152){TGL.cv.width=1152;TGL.cv.height=648}this.cut('genis');e.prepend(TGL.cv)}
  this.c=document.createElement('canvas');this.c.className='wtn';this.W=S.lowFx?640:960;this.H=this.W*.5625|0;this.c.width=this.W;this.c.height=this.H;this.x=this.c.getContext('2d');this.col=col;this.gold=gold;this.z=0;this.v=.012;this.out=0;this.st=0;this.t0=this.t=performance.now();this.boost=0;
  this.crowd=[...Array(S.lowFx?110:230)].map(()=>[rnd(),rnd(),rnd()*6.3,.5+rnd()]);this.dust=[...Array(S.lowFx?14:34)].map(()=>[rnd()*2-1,rnd()*2-1,rnd()]);if(this.q)this.c.style.visibility='hidden';e.prepend(this.c);const f=t=>{if(!this.c.isConnected)return;this.draw(t);requestAnimationFrame(f)};requestAnimationFrame(f)}
 cut(n){const q=this.q,h=SHOTS[n];if(!q)return;this.sn=h;this.s1=q.T;Object.assign(q,{F:h.F||1,Y:h.Y,S:h.Y,X:h.X||0,sh:h.sh||[0,0],ro:h.ro||0,rg:h.rg,bg:h.bg,df:h.df||0,I:0,S1:[0,-9,9,0],S2:[0,-9,9,0]});this.nd=h.nod!=null?h.nod:.12;q.nod=this.nd}
 // 3B tünel: ışıklar, renk dalgası, adımlar ve kamera burada ilerler
 draw3(t,rd,dt){const q=this.q,c=TGL.cv,ez=(k,v,r)=>{q[k]+=(v-q[k])*(1-Math.exp(-dt*r))},m=P3.m,sec=dt/60;this.av=(this.av||16)*.92+Math.min(90,rd)*.08;this.n=(this.n||0)+1;if(this.n>16&&this.av>21&&c.width>500){c.width=c.width*.78|0;c.height=c.width*.5625|0;this.n=0;this.av=16}
  q.T=(t-this.t0)/1000;if(this.pow)q.P+=dt*.13;if(this.rev)q.V+=dt*.52;q.E*=Math.pow(.9,dt);q.K+=((this.chase||0)-q.K)*.12*dt;
  // alınan yol yürüyüş evresini ilerletir, bu yüzden ayaklar zeminde kaymaz
  this.sv=this.sv==null?this.spd:this.sv+(this.spd-this.sv)*Math.min(1,.14*dt);const p0=q.ph;q.ph+=this.sv*sec/m.T;q.Y-=q.F*this.sv*sec*m.v;q.S1[2]+=sec;q.S2[2]+=sec;
  m.step.forEach((a,i)=>{if(Math.floor(q.ph-a)>Math.floor(p0-a)){const f=TGL['f'+i]||[0,q.Y];q[i?'S2':'S1']=[f[0],f[1]-.05*q.F,0,1];if(!this.out&&this.pow)sfx.stud(this.vol||.6)}});
  ez('nod',this.nd,.09);ez('D',1,.12);if(this.ink)q.I=Math.min(1,q.I+dt*.03);if(this.gone){q.Q=Math.min(1,q.Q+dt*.04);q.W=1-q.Q}
  const s=q.T-this.s1,hh=(a,k)=>(Math.sin(q.T*1.7+a)*.6+Math.sin(q.T*3.3+a*2.1)*.4)*k;this.sn.f(q,s);q.eye[0]+=hh(1,.010);q.eye[1]+=hh(4,.007);q.at[1]+=hh(2,.008);q.ro=(this.sn.ro||0)+hh(7,.005);
  if(this.out){this.rush=(this.rush||0)+dt*.0032*(1+(this.rush||0)*40);const u=Math.min(1,this.rush);q.eye[2]+=(q.L+1-q.eye[2])*u;q.at[2]+=8*u;q.rg+=u*1.4;this.st=Math.min(1,this.st+dt/34)}q.O=this.st;TGL.draw(q)}
 draw(t){const x=this.x,rd=t-this.t,dt=Math.min(this.q?6:3,rd/16.7);this.t=t;
  if(this.q){if(this.st<1&&!TGL.bad)return this.draw3(t,rd,dt);this.q=null;TGL.cv.remove();this.c.style.visibility='';this.n=0;this.av=16}
  // kare düşerse çözünürlüğü kendisi indirir
  this.av=(this.av||16)*.93+Math.min(90,rd)*.07;if(++this.n>22&&this.av>23&&this.W>520){this.W=this.W*.7|0;this.H=this.W*.5625|0;this.c.width=this.W;this.c.height=this.H;this.bg=this.lg=null;this.n=0}
  const W0=this.W,H0=this.H;this.boost*=Math.pow(.93,dt);this.z+=(this.v+this.boost)*dt;if(this.out)this.st=Math.min(1,this.st+dt/26);
  const cx=W0/2,cy=H0*.47,bob=Math.sin(t/210)*H0*.006;x.globalAlpha=1;x.globalCompositeOperation='source-over';
  if(this.st>=1)return this.stadium(t,W0,H0,cx,cy);
  x.fillStyle='#010302';x.fillRect(0,0,W0,H0);
  // ucundaki ışık
  if(!this.lg){const c=this.lg=document.createElement('canvas');c.width=c.height=128;const y=c.getContext('2d'),g=y.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.16,this.gold?'#ffe9a8':'#f2fff8');g.addColorStop(.42,this.col+'66');g.addColorStop(1,this.col+'00');y.fillStyle=g;y.fillRect(0,0,128,128)}const lr=W0*(.2+.04*Math.sin(t/300)+this.st*1.3);x.drawImage(this.lg,cx-lr,cy+bob-lr,lr*2,lr*2);
  // tünel kemerleri kameraya doğru gelir
  const N=15,P=[];for(let i=0;i<N;i++){const d=((i-this.z*4)%N+N)%N/N;P.push(d)}P.sort((a,b)=>b-a);
  const at=d=>{const k=.105/(d*.95+.045);return[k*W0*.42,k*H0*.62]};
  for(const s of[-1,1]){x.beginPath();const[a,b]=at(1),[c,d]=at(0);x.moveTo(cx+s*a,cy+bob-b);x.lineTo(cx+s*c,cy-d);x.lineTo(cx+s*c,cy+d);x.lineTo(cx+s*a,cy+bob+b);x.closePath();const q=x.createLinearGradient(cx+s*a,0,cx+s*W0*.5,0);q.addColorStop(0,this.col+'40');q.addColorStop(1,'#020504');x.fillStyle=q;x.fill()}
  for(const d of P){const[w,h]=at(d),al=Math.pow(1-d,1.4);if(w>W0*1.1)continue;const th=Math.max(1,w*.028);x.globalAlpha=Math.min(1,.12+al);x.strokeStyle='#0a1511';x.lineWidth=th*2.6;x.strokeRect(cx-w,cy+bob-h,w*2,h*2);x.globalCompositeOperation='lighter';x.strokeStyle=this.col;x.lineWidth=th;x.globalAlpha=.25+al*.6;x.beginPath();x.moveTo(cx-w,cy+bob+h);x.lineTo(cx-w,cy+bob-h);x.lineTo(cx+w,cy+bob-h);x.lineTo(cx+w,cy+bob+h);x.stroke();x.strokeStyle='#fff';x.lineWidth=th*.3;x.globalAlpha*=.8;x.stroke();x.globalCompositeOperation='source-over'}
  // zeminde ışık yansıması
  x.globalCompositeOperation='lighter';const f=x.createLinearGradient(0,cy+H0*.06,0,H0);f.addColorStop(0,this.gold?'#ffe9a8':'#e8fff2');f.addColorStop(.25,this.col+'55');f.addColorStop(1,this.col+'00');x.fillStyle=f;x.globalAlpha=.5;x.beginPath();x.moveTo(cx-W0*.035,cy+H0*.07);x.lineTo(cx+W0*.035,cy+H0*.07);x.lineTo(cx+W0*.3,H0);x.lineTo(cx-W0*.3,H0);x.fill();
  x.fillStyle='#fff';for(const p of this.dust){p[2]-=(this.v*.6+this.boost)*dt;if(p[2]<=.03){p[2]=1;p[0]=rnd()*2-1;p[1]=rnd()*2-1}const k=.12/p[2];x.globalAlpha=Math.min(.6,(1-p[2])*.7);x.fillRect(cx+p[0]*k*W0,cy+p[1]*k*H0,1+k*1.6,1+k*1.6)}
  x.globalCompositeOperation='source-over';if(this.st>0){x.globalAlpha=this.st*this.st;x.fillStyle='#fff';x.fillRect(0,0,W0,H0)}x.globalAlpha=1}
 stadium(t,W0,H0,cx,cy){const x=this.x;this.s0=this.s0||t;const u=(t-this.s0)/1000,hz=H0*.56,tier=(r)=>r<7?hz-H0*.05-r*H0*.03:hz-H0*.095-r*H0*.03;
  if(!this.bg){const c=this.bg=document.createElement('canvas');c.width=W0;c.height=H0;const y=c.getContext('2d');let g=y.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#010302');g.addColorStop(.35,this.col+'1c');g.addColorStop(1,this.col+'4a');y.fillStyle='#010302';y.fillRect(0,0,W0,H0);y.fillStyle=g;y.fillRect(0,0,W0,hz);
   for(let r=0;r<15;r++){const yy=tier(r),n=150,sz=W0*(.0037-r*.00008);for(let i=0;i<n;i++){if(i%19===9)continue;const e=Math.abs(i/n-.5)*2;y.globalAlpha=(.2+rnd()*.42)*(r<7?1:.8);y.fillStyle=rnd()<.42?this.col:rnd()<.3?'#dfeee6':'#0d2016';y.beginPath();y.arc((i+.5*(r%2))*W0/n+rnd()*2,yy-e*e*H0*.12+rnd()*2,sz,0,6.3);y.fill()}}y.globalAlpha=1;
   // iki kat arasındaki ışıklı bant ve saha kenarı reklam panosu
   y.lineWidth=H0*.018;y.strokeStyle='#06110b';for(const k of[0,1]){y.beginPath();for(let i=0;i<=40;i++){const e=Math.abs(i/40-.5)*2;y.lineTo(i*W0/40,hz-H0*.268-e*e*H0*.12)}y.stroke();y.lineWidth=H0*.005;y.strokeStyle=this.col}
   g=y.createLinearGradient(0,hz-H0*.04,0,hz);g.addColorStop(0,this.col);g.addColorStop(.7,this.col+'aa');g.addColorStop(1,'#04100a');y.fillStyle=g;y.fillRect(0,hz-H0*.036,W0,H0*.036);y.fillStyle='rgba(0,0,0,.55)';y.font=`800 ${H0*.03|0}px "HFw","HF",sans-serif`;y.textBaseline='middle';for(let i=0;i<6;i++)y.fillText('HyperFut',i*W0/5.2-W0*.03,hz-H0*.017);
   for(let i=0;i<10;i++){const a=hz+(H0-hz)*Math.pow(i/10,1.7),b=hz+(H0-hz)*Math.pow((i+1)/10,1.7);y.fillStyle=i%2?'#17713d':'#115a30';y.fillRect(0,a,W0,b-a+1)}
   y.globalAlpha=.35;y.fillStyle=y.createPattern(turf(),'repeat');y.fillRect(0,hz,W0,H0-hz);y.globalAlpha=1;
   y.strokeStyle='rgba(255,255,255,.62)';y.lineWidth=W0*.0028;y.beginPath();y.ellipse(cx,hz+(H0-hz)*.42,W0*.23,H0*.095,0,0,6.3);y.moveTo(0,hz+(H0-hz)*.42);y.lineTo(W0,hz+(H0-hz)*.42);y.stroke();
   g=y.createRadialGradient(cx,hz+(H0-hz)*.42,0,cx,hz+(H0-hz)*.42,W0*.34);g.addColorStop(0,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');y.fillStyle=g;y.fillRect(0,hz,W0,H0-hz);
   // dört projektör
   for(const[a,b,s]of[[.1,.075,1],[.9,.075,1],[.3,.03,.62],[.7,.03,.62]]){const X=a*W0,Y=b*H0+H0*.05,q=W0*.13*s;g=y.createRadialGradient(X,Y,0,X,Y,q*1.7);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.25,this.col+'55');g.addColorStop(1,this.col+'00');y.globalCompositeOperation='lighter';y.fillStyle=g;y.fillRect(X-q*2,Y-q*2,q*4,q*4);y.fillStyle='#fff';for(let i=0;i<5;i++)for(let j=0;j<3;j++){y.beginPath();y.arc(X+(i-2)*q*.115,Y+(j-1)*q*.115,q*.044,0,6.3);y.fill()}y.globalCompositeOperation='source-over'}
   g=y.createRadialGradient(cx,H0*.55,W0*.16,cx,H0*.5,W0*.64);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.78)');y.fillStyle=g;y.fillRect(0,0,W0,H0);
   // dönen huzme ve alev: bir kez çizilir, karelerde sadece döndürülür
   const bm=this.bm=document.createElement('canvas');bm.width=96;bm.height=256;let z=bm.getContext('2d');g=z.createLinearGradient(0,0,0,256);g.addColorStop(0,'#ffffffcc');g.addColorStop(.16,this.col+'66');g.addColorStop(1,this.col+'00');z.fillStyle=g;z.filter='blur(3px)';z.beginPath();z.moveTo(45,0);z.lineTo(51,0);z.lineTo(90,256);z.lineTo(6,256);z.fill();
   const fl=this.fl=document.createElement('canvas');fl.width=fl.height=64;z=fl.getContext('2d');g=z.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff3cf');g.addColorStop(.22,'#ffc46a99');g.addColorStop(.6,this.col+'44');g.addColorStop(1,this.col+'00');z.fillStyle=g;z.fillRect(0,0,64,64);this.fp=[]}
  const zm=1.1-.1*Math.min(1,u/2.2),zx=(W0-W0*zm)/2,zy=(H0-H0*zm)*.45;x.drawImage(this.bg,zx,zy,W0*zm,H0*zm);x.globalCompositeOperation='lighter';
  x.fillStyle='#fff';for(const p of this.crowd){const f=Math.sin(t/140*p[3]+p[2]*9);if(f<.93)continue;const e=Math.abs(p[0]-.5)*2,k=(f-.93)*14,px=p[0]*W0,py=hz-H0*.06-p[1]*H0*.4-e*e*H0*.12,r=W0*.0055*k;x.globalAlpha=Math.min(1,k);x.fillRect(px-r*2.4,py-.6,r*4.8,1.2);x.fillRect(px-.6,py-r*2.4,1.2,r*4.8);x.beginPath();x.arc(px,py,r*.55,0,6.3);x.fill()}
  for(const[s,a0]of[[-1,.62],[1,-.62],[-1,.3],[1,-.3],[-1,.05],[1,-.05]]){const far=Math.abs(a0),ox=cx+s*W0*(far>.5?.47:far>.2?.34:.17);x.save();x.translate(ox,H0*.03);x.rotate(-(a0+Math.sin(t/820+s*2+a0*5)*.2));x.globalAlpha=.42;x.drawImage(this.bm,-W0*.055,0,W0*.11,H0*1.15);x.restore()}
  // iki yandan yükselen alev sütunları (ilk 1,6 saniye ve kart açılırken)
  const dt=Math.min(3,(t-(this.ft||t))/16.7);this.ft=t;if(u<1.7&&!S.lowFx)for(const s of[-1,1])for(let i=0;i<2;i++)this.fp.push([cx+s*W0*.34+(rnd()-.5)*W0*.012,hz+H0*.12,(rnd()-.5)*W0*.0011,-H0*(.012+rnd()*.012),1,.6+rnd()*.7]);
  this.fp=this.fp.filter(p=>{p[0]+=p[2]*dt;p[1]+=p[3]*dt;p[3]*=Math.pow(.975,dt);p[4]-=.022*dt;if(p[4]<=0)return false;const r=W0*.03*p[5]*(1.25-p[4]*.6);x.globalAlpha=p[4]*.3;x.drawImage(this.fl,p[0]-r,p[1]-r*1.3,r*2,r*2.6);return true});
  x.globalCompositeOperation='source-over';if(u<.5){x.globalAlpha=1-u*2;x.fillStyle='#fff';x.fillRect(0,0,W0,H0)}x.globalAlpha=1}
}
// oyuncu verisi daha inmediyse kısa süre beklenir; gelmezse 2B tünel çalışır
function walkout(ci,R,o){if(S.lowFx||calm()||P3.m||!TGL.init())return walkFilm(ci,R,o);return Promise.race([P3.load().catch(()=>0),new Promise(r=>setTimeout(r,2500))]).then(()=>walkFilm(ci,R,o))}
function walkFilm(ci,R,o={}){return new Promise(res=>{
 const c=CHARS[ci],T=TEAMS[c.team],ik=isIcon(ci),G1=ik?'#f0cf7e':glow(c.team),icon=ik||c.ovr>=88,from=s=>ik?flag(c.cc,s*1.35)+`<span>${FLN[c.cc]}</span>`:crest(c.team,s)+`<span>${esc(T.name)}</span>`,Q=o.quick?.62:1,e=document.createElement('div'),K=ik?['#f0cf7e','#ffffff','#fff3c4','#c8932b']:[T.c1,T.c2,'#ffffff',G1],n0=Math.max(60,c.ovr-18);e.className='wko'+(icon?' icon':'')+(ik?' ikn':'');e.style.setProperty('--g',ik?G1:'#a9f5cb');let k=ik?-2:-1,W1=null,done=false,TK=null;const TM=[];
 // sıra: kapı açılır, karanlıkta bir siluet; mevki, takım (forma aydınlanır), reyting, stat ve kart
 e.innerHTML=`<div class="wbd"><div class="wfl"></div><div class="wfs"></div><div class="wsi"><i class="wsd"></i>${walker(c.team)}<span class="s0">${shirt(c.team,{size:230,lite:true})}</span><span class="s1">${shirt(c.team,{size:230})}</span></div>${['l','r'].map(s=>`<i class="wdr ${s}">${ik?'<svg viewBox="0 0 120 70"><path d="M8 60 2 18l26 18L60 4l32 32 26-18-6 42zM10 66h100v8H10z"/></svg>':HMK()}</i>`).join('')}<i class="wbr t"></i><i class="wbr b"></i><div class="wh"></div></div><div class="ws"></div><i class="wfx"></i>`;R.appendChild(e);
 const q=s=>e.querySelector(s),bd=q('.wbd'),tn=new Tunnel(bd,G1,icon,{ci,team:c.team,known:ik,crown:ik,name:ik?FLN[c.cc]:T.name,flag:ik,svg:ik?flag(c.cc,60):crest(c.team,60)}),fx=new PFx(R),w=q('.ws'),H1=q('.wh'),F1=q('.wfx'),SI=q('.wsi');fx.c.style.zIndex=6;const EO='cubic-bezier(.22,1,.36,1)',late=(f,ms)=>TM.push(setTimeout(()=>{if(e.isConnected&&!done)f()},ms));
 const flash=(a=.8,d=420)=>F1.animate([{opacity:a},{opacity:0}],{duration:d,easing:'ease-out'}),kick=p=>e.animate([{translate:'0 0'},{translate:`${-p}px ${p*.7}px`},{translate:`${p*.8}px ${-p*.6}px`},{translate:`${-p*.4}px ${p*.3}px`},{translate:'0 0'}],{duration:300});
 let sc=.17;const walk=(to,ms)=>{if(tn.q)return;SI.animate([{transform:`scale(${sc})`},{transform:`scale(${to})`}],{duration:ms,easing:'cubic-bezier(.3,.3,.4,1)',fill:'forwards'});sc=to};const zap=v=>{if(tn.q)tn.q.E=v};
 // sahne kapanır, kart kendi yerine uçar
 const end=()=>{if(done)return;done=true;clearTimeout(W1);cancelAnimationFrame(TK);TM.forEach(clearTimeout);const off=()=>{e.remove();fx.c.remove();res()};if(!R.isConnected)return off();
  q('.wsx')?.remove();let cd=q('.w3');cd?.classList.remove('pre');if(!cd){w.innerHTML=`<div class="w3">${kCard(ci,24)}</div>`;cd=q('.w3')}cd.getAnimations().forEach(a=>a.cancel());
  if(!o.slot){e.animate([{opacity:1},{opacity:0}],{duration:240}).onfinish=off;return}
  const[X,Y]=fx.at(o.slot),r=(o.px||12)/24,dx=X-400,dy=Y-225;bd.animate([{opacity:1},{opacity:0}],{duration:520,easing:'ease-in-out',fill:'forwards'});e.style.background='none';e.style.pointerEvents='none';sfx.cardFly();
  const tr=setInterval(()=>{const[a,b]=fx.at(cd);fx.burst(a,b,[G1,'#ffffff'],5,1.600,{life:26,s:2.200,g:.02})},34);
  cd.animate([{transform:'perspective(1100px) translate(0,0) scale(1) rotateY(0)'},{transform:`perspective(1100px) translate(${dx*.1}px,${dy*.1-26}px) scale(1.060) rotateY(-24deg)`,offset:.26},{transform:`perspective(1100px) translate(${dx*.75}px,${dy*.75-20}px) scale(${r*1.350}) rotateY(-250deg)`,offset:.72},{transform:`perspective(1100px) translate(${dx}px,${dy}px) scale(${r}) rotateY(-360deg)`}],{duration:820,easing:'cubic-bezier(.45,.05,.35,1)',fill:'forwards'}).onfinish=()=>{clearInterval(tr);o.land&&o.land();off()}};
 // bulunan ipuçları üstte birikir
 const hint=h=>{H1.insertAdjacentHTML('beforeend',`<span>${h}</span>`);H1.lastChild.animate([{transform:'translateY(20px)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:EO})};
 const slam=(html,d)=>{w.innerHTML=html;w.firstChild.animate([{transform:'scale(2.600)',opacity:0},{transform:'scale(.95)',opacity:1,offset:.2},{transform:'scale(1)',offset:.29},{transform:'scale(1.050)',opacity:1}],{duration:d,fill:'forwards'})};
 const next=()=>{clearTimeout(W1);cancelAnimationFrame(TK);if(!R.isConnected||++k>3)return end();let wait=1400*Q;
  // ikon: kapıdan sonra önce taç ve altın patlama
  if(k===-1){sfx.walkHit(true);wait=1700*Q;tn.cut('tac');tn.vol=.8;slam(`<div class="wik"><svg viewBox="0 0 120 70"><path d="M8 60 2 18l26 18L60 4l32 32 26-18-6 42z"/><path d="M10 64h100v6H10z"/></svg><b>İkon</b></div>`,wait);flash(.9);kick(9);tn.boost=.12;zap(1.6);walk(.24,wait);fx.burst(400,215,ICOL,90,12,{life:60});fx.ring(400,215,'#f0cf7e',420);late(()=>fx.ring(400,215,'#ffffff',540),140)}
  else if(k===0){sfx.walkStep(0);tn.cut('ayak');tn.vol=1;slam(`<b class="w1">${POSN[c.pos]}</b>`,wait);flash(.5,300);kick(4);zap(.5);tn.boost=.09;walk(.36,wait)}
  else if(k===1){hint(POSN[c.pos]);sfx.walkStep(1);tn.cut('yan');tn.vol=.7;wait=1700*Q;slam(`<div class="w2">${from(104)}</div>`,wait);SI.classList.add('lit');e.style.setProperty('--g',G1);flash(.6,360);zap(1.1);tn.rev=1;if(tn.q)tn.q.V=-.6;kick(5);tn.boost=.11;fx.burst(tn.q?590:400,190,K,34,8,{life:42});walk(.62,wait)}
  else if(k===2){hint(from(18));tn.cut('yuz');tn.vol=.35;w.innerHTML=`<div class="w4"><b>${n0}</b></div>`;SI.classList.add('dim');const b=q('.w4 b'),D=(icon?1700:1200)*Q,s0=performance.now(),nx=tn.q?572:400;let l=n0;flash(.35,260);walk(.92,D+800);sfx.walkCount(D/1000);tn.v=.05;tn.chase=1;tn.spd=.42;tn.sv=.42;
   const f=t=>{if(!e.isConnected)return;const u=Math.min(1,(t-s0)/D),v=Math.round(n0+(c.ovr-n0)*(1-Math.pow(1-u,2.2)));b.style.transform=`scale(${.78+u*.32})`;if(v!==l){l=v;b.textContent=v}if(u<1)TK=requestAnimationFrame(f);else{b.textContent=c.ovr;q('.w4').classList.add('ok');sfx.walkHit(icon);tn.chase=0;tn.spd=.6;tn.nd=-.05;zap(1.5);b.animate([{transform:'scale(1.8)'},{transform:'scale(1.05)',offset:.4},{transform:'scale(1.1)'}],{duration:420,easing:'ease-out'});flash(.6);kick(icon?12:7);fx.burst(nx,215,tcol(ci),icon?90:50,icon?13:9,{life:54});fx.ring(nx,215,tcol(ci)[0],icon?420:300);if(icon)late(()=>fx.ring(nx,215,'#ffffff',520),130)}};TK=requestAnimationFrame(f);wait=D+1050*Q}
  // final: arkadan görürüz, sırtındaki isim ve numara yanar; forma koparak stada uçar ve kartın içine oturur
  else{const T0=o.quick?.8:1,ink=tn.q?1500*T0:0;H1.replaceChildren();if(ink){w.replaceChildren();tn.cut('cikis');tn.vol=.6;tn.spd=1;tn.sv=1;tn.ink=1;flash(.7,360);sfx.walkBack();wait=ink+3300*T0+(icon?2900:2000)}
   const go=()=>{tn.v=.05;tn.boost=.09;zap(1.2);const f0=tn.q?TGL.chest(tn.q):{x:400,y:225+12-(153-79-115)*sc-115*0,s:230*sc},g3=!!tn.q,cd=`<div class="w3 pre">${kCard(ci,24)}<i class="wsh ${ik?'ki':''}"></i></div>`;
   w.innerHTML=cd+`<div class="wsx"><i class="wgl"></i><div class="wfp"><span>${shirt(c.team,{size:240})}</span><span class="b">${pShirt(ci,240)}</span></div></div>`;
   const X=q('.wsx'),P=q('.wfp'),W3=q('.w3'),sh=W3.querySelector('.shirt'),cs=getComputedStyle(sh),sz=parseFloat(cs.width),lx=280+parseFloat(cs.left)+sz/2,ly=57+parseFloat(cs.top)+sz/2,big=icon?1.24:1.16;
   const at=(x,y,s,r=0)=>`translate(${x-400}px,${y-225}px) scale(${s}) rotate(${r}deg)`,t1=430*T0,t2=1020*T0,t3=1620*T0,t4=2080*T0;
   if(tn.q)tn.gone=1;else SI.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});
   sfx.cardFly();late(()=>{tn.out=1;e.classList.add('fin');flash(.7)},170);
   X.animate([{transform:at(f0.x,f0.y,f0.s/240),easing:'cubic-bezier(.3,0,.2,1)'},{transform:at(400,214,big*.92,-3),offset:t1/t4,easing:'ease-in-out'},{transform:at(400,206,big,2),offset:t2/t4,easing:'ease-in-out'},{transform:at(400,212,big*1.05,0),offset:t3/t4,easing:'cubic-bezier(.55,0,.85,.5)'},{transform:at(lx,ly,sz/240,0)}],{duration:t4,fill:'forwards'});
   // 3B sürümde forma sırtı dönük kopar ve bir tur atar; 2B'de önden başlayıp döner
   const r0=g3?-180:0;P.animate([{transform:`perspective(900px) rotateY(${r0}deg) rotateX(0)`},{transform:`perspective(900px) rotateY(${g3?-160:0}deg) rotateX(-10deg)`,offset:t1/t4,easing:'cubic-bezier(.6,0,.2,1)'},{transform:'perspective(900px) rotateY(180deg) rotateX(4deg)',offset:t2/t4},{transform:'perspective(900px) rotateY(186deg) rotateX(-6deg)',offset:t3/t4},{transform:'perspective(900px) rotateY(180deg) rotateX(0)'}],{duration:t4,fill:'forwards'});
   // isim ve numara göründüğü an
   late(()=>{sfx.walkHit(false);kick(5);fx.ring(400,206,G1,330);fx.burst(400,206,K,36,8,{life:46});q('.wfs').innerHTML=`<span>${(esc(c.name)+' &nbsp; ').repeat(8)}</span>`},t2-140);
   W3.animate([{transform:'perspective(1000px) translateY(70px) scale(1.7) rotateX(52deg)',opacity:0},{transform:'perspective(1000px) translateY(10px) scale(1.18) rotateX(18deg)',opacity:1,offset:.55},{transform:'perspective(1000px) scale(1) rotateX(0)',opacity:1}],{duration:t4-t3+240,delay:t3-240,easing:'cubic-bezier(.3,0,.3,1)',fill:'backwards'});q('.wsh').style.opacity=1;
   late(()=>{X.remove();W3.classList.remove('pre');sfx.walkFinale();flash(.8);kick(icon?14:8);q('.wsh').animate([{opacity:1},{opacity:0}],{duration:460,fill:'forwards'});W3.animate([{transform:'scale(.93)'},{transform:'scale(1.06)',offset:.35},{transform:'scale(1)'}],{duration:420,easing:'ease-out'});
    ['.ko','.kp0','.kcr','.kn','.ks'].forEach((s,i)=>W3.querySelector(s)?.animate([{opacity:0,transform:'translateY(14px) scale(1.25)'},{opacity:1,transform:'none'}],{duration:300,delay:120+i*110,easing:EO,fill:'backwards'}));
    fx.ring(400,225,'#ffffff',460);fx.ring(lx,ly,G1,220);fx.burst(lx,ly,tcol(ci),icon?100:64,13,{life:58});for(const[a,b]of[[30,-1.05],[770,-2.09]])fx.burst(a,430,K,icon?70:48,16,{a:b,w:.7,q:1,g:.16,life:130,s:4.5,d:.982})},t4);
   if(icon)for(let i=0;i<5;i++)late(()=>{const a=[130,670,240,560,400][i],b=[90,110,55,60,45][i];fx.burst(a,b,(ik?[ICOL,TCOL[2],K]:[TCOL[3],TCOL[2],K])[i%3],44,6.5,{life:60,g:.05});fx.ring(a,b,TCOL[2][0],80);sfx.cardFlip(1)},t4+420+i*300);if(!ink)wait=t4+(icon?2900:2000)*(o.quick?.75:1)};if(ink)late(go,ink);else go();if(ink)wait=ink+2080*T0+(icon?2900:2000)*(o.quick?.75:1)}
  W1=setTimeout(next,wait)};
 e.addEventListener('click',ev=>{ev.stopPropagation();next()});e.animate([{opacity:0},{opacity:1}],{duration:200});sfx.walkTunnel();if(tn.q){SI.remove();e.classList.add('g3')}walk(.22,1250*Q);late(()=>{e.classList.add('opn');tn.pow=1},260);W1=setTimeout(next,1250*Q)})}
