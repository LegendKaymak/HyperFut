'use strict';
/* ======================= HYPERKART =======================
   İki taraf sırayla paket açar, herkes kendi çıkanlarıyla kadro kurar, sonra maça çıkılır.
   Paketler iki tarafta da aynıdır; bir oyuncu sadece bir taraftan çıkabilir. */
try{localStorage.removeItem('hf_kart')}catch(e){}
const KTI=new Map(TEAMS.map(t=>[t.code,t.i]));
const tier=ci=>{const o=CHARS[ci].ovr;return o>=86?3:o>=80?2:o>=72?1:0};
const KP=[[],[],[],[]],KPK=[[],[],[],[]];CHARS.forEach(c=>(c.g==='K'?KPK:KP)[tier(c.i)].push(c.i));
/* w = bronz, gümüş, altın, hyper ihtimali (%); min = paketteki en iyi kartın alt sınırı */
const PKS={bronz:{n:'Bronz',k:4,w:[62,34,4,0],min:0},gumus:{n:'Gümüş',k:5,w:[14,70,15,1],min:76},altin:{n:'Altın',k:5,w:[0,68,29,3],min:81},hyper:{n:'Hyper',k:5,w:[0,36,51,13],min:85}};
const KSET={3:['gumus','altin','hyper'],4:['bronz','gumus','altin','hyper'],5:['bronz','gumus','altin','altin','hyper']};
/* bir paketin kartları, en iyisi sonda. İlk paketten mutlaka kaleci çıkar, bir tarafa en çok iki kaleci gelir */
function kDraw(D,p,t){
 const P=PKS[t],me=D.sq[p],out=[],gk=()=>me.concat(out).filter(i=>CHARS[i].g==='K').length,roll=()=>{let r=rnd()*100,k=0;while(k<3&&(r-=P.w[k])>=0)k++;return k};
 const take=src=>{const a=src.filter(i=>!D.used.has(i));const c=pick(a);D.used.add(c);out.push(c)};
 if(!gk())take(KPK[t==='bronz'?rnd()<.5?0:1:rnd()<.7?1:2]);
 if(P.min)take(CHARS.filter(c=>c.g!=='K'&&c.ovr>=P.min&&c.ovr<=P.min+(rnd()<.2?6:2)).map(c=>c.i));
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
/* ----- kart: 10em x 14em, yazı boyuyla büyür ----- */
function kCard(ci,px=12){const c=CHARS[ci],t=tier(ci),K=c.g==='K'?STK:STN;
 return`<span class="kc k${t} ${px<9?'ns':''}" style="font-size:${px}px;--cg:${glow(c.team)}"><i class="kgl"></i><b class="ko">${c.ovr}</b><i class="kp0">${c.pos}</i><span class="kcr">${crest(c.team,Math.round(px*1.8))}</span>${pShirt(ci,Math.round(px*6.3),px<14)}<b class="kn">${esc(c.name)}</b>${px>=9?`<span class="ks">${c.s.map((v,i)=>`<span><b>${v}</b>${K[i]}</span>`).join('')}</span>`:''}${t>1&&px>=10?'<i class="sh"></i>':''}</span>`}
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
 const end=D.k>=D.ord.length,[p,t]=end?[0,'hyper']:D.ord[D.k],ai=!end&&p&&!D.two;let opened=false,busy=false,L=[],left=0;BACK=()=>showOptionsStep();
 const list=q=>{const a=D.sq[q].slice().sort((x,y)=>CHARS[y].ovr-CHARS[x].ovr);return`<div class="kdH"><i class="kp k${q+1}">${q+1}</i><b>${D.names[q]}</b>${kFull(a,D.n)?`<em>${kBest(D.sq[q],D.n)}</em>`:''}</div><div class="kdP">${D.ord.filter(o=>o[0]===q).map(([,x],i)=>`<i class="q-${x} ${D.ord.slice(0,D.k+(opened?1:0)).filter(o=>o[0]===q).length>i?'off':''}"></i>`).join('')}</div><div class="kdL">${a.map(i=>`<p class="${L.includes(i)?'yeni':''}"><b class="${ovT(CHARS[i].ovr)}">${CHARS[i].ovr}</b><small>${CHARS[i].pos}</small><span>${esc(CHARS[i].name)}</span></p>`).join('')}</div>`};
 mount('pack',`<div class="pks kd q-${t} ${end?'end':''}"><div class="pglow"></div><section class="kdS s0 ${!end&&!p?'on':''}">${list(0)}</section><div class="kdC"></div><section class="kdS s1 ${!end&&p?'on':''}">${list(1)}</section></div>`);
 const R=UI.querySelector('.kd'),M=R.querySelector('.kdC'),live=()=>R.isConnected,side=()=>{R.querySelector('.s'+p).innerHTML=list(p)};
 if(end){
  unlock('paket');if(D.sq[0].some(i=>tier(i)===3))setTimeout(()=>unlock('efsane'),2600);
  const v=[0,1].map(q=>kBest(D.sq[q],D.n));M.innerHTML=`<h2>Paketler bitti</h2><div class="kdV"><b>${v[0]}</b><span>en iyi kadro</span><b>${v[1]}</b></div><p>Çıkan oyunculardan ${D.n} kişilik kadronu kur.</p><button data-nav class="btn primary" data-act="go">Kadronu kur</button><button data-nav class="btn text" data-act="quit">Ana menü</button>`;
  bind({go:()=>kartSquads(D),quit:()=>showMain()});M.querySelector('[data-act="go"]').focus({preventScroll:true});return}
 M.innerHTML=`<h2>${D.names[p]}${ai?' açıyor':''}<small>${(D.k>>1)+1}. paket, ${PKS[t].n}</small></h2><button data-nav class="pbig" aria-label="Paketi aç" ${ai?'tabindex="-1"':''}>${pack(t,17.5)}</button><p class="phint">${ai?'&nbsp;':'Açmak için pakete dokun'}</p>`;
 const B=M.querySelector('.pbig'),next=()=>{if(!live())return;D.k++;sfx.ui();kartTurn(D)};
 B.addEventListener('pointerenter',()=>{if(!opened&&!ai)sfx.packTouch()});
 const foot=()=>{const F=M.querySelector('.pbtn');if(!F)return;F.innerHTML=ai?(left?'':'<button data-nav class="btn secondary" data-b="next">Devam</button>'):left?'<button data-nav class="btn secondary" data-b="all">Hepsini çevir</button>':`<button data-nav class="btn primary" data-b="next">${D.k+1>=D.ord.length?'Bitir':'Sıra '+(D.two?D.names[1-p]+"'de":'rakipte')}</button>`;
  F.querySelector('[data-b="all"]')?.addEventListener('click',all);const N=F.querySelector('[data-b="next"]');if(N){N.addEventListener('click',next);N.focus({preventScroll:true})}};
 const fx=new PFx(R);
 const flip=async b=>{if(!live()||busy||b.dataset.on)return;const x=L[+b.dataset.i],T=tier(x);b.dataset.on=1;busy=true;
  if(CHARS[x].ovr>=85&&!calm()){await walkout(x,R);if(!live())return}
  const put=()=>{b.innerHTML=kCard(x,10.4);b.classList.add('t'+T)};
  if(calm())put();else{const up=[1.060,1.080,1.130,1.200][T];await b.animate([{transform:'none'},{transform:`translateY(-8px) scale(${up}) rotateY(90deg)`}],{duration:130+T*25,easing:'ease-in'}).finished;if(!live())return;put();sfx.cardFlip(T);b.animate([{transform:`translateY(-8px) scale(${up}) rotateY(-90deg)`},{transform:`translateY(-6px) scale(${up}) rotateY(0)`,offset:.5},{transform:'none'}],{duration:380+T*70,easing:'cubic-bezier(.2,.8,.3,1)'});
   const[X,Y]=fx.at(b);if(T>1){fx.burst(X,Y,TCOL[T],T>2?70:34,T>2?8:5.500,{life:T>2?62:44});fx.ring(X,Y,TCOL[T][0],T>2?210:130)}else fx.burst(X,Y,TCOL[T],8,3,{life:26,s:2});if(T>2)R.animate([{translate:'0 0'},{translate:'-6px 4px'},{translate:'5px -4px'},{translate:'-3px 2px'},{translate:'0 0'}],{duration:260})}
  if(!live())return;D.sq[p].push(x);side();busy=false;left--;if(!left){foot();if(ai)VS_T=setTimeout(next,2600)}};
 async function all(){for(const b of M.querySelectorAll('.pc')){if(!live())return;while(busy)await new Promise(r=>setTimeout(r,40));if(!live())return;await flip(b);await new Promise(r=>setTimeout(r,ai?150:70))}}
 const open=async()=>{if(opened||!live())return;opened=true;sfx.unlock();M.querySelector('.phint').style.visibility='hidden';B.removeAttribute('data-nav');
  L=kDraw(D,p,t);left=L.length;const best=Math.max(...L.map(tier)),C=TCOL[best],[X,Y]=fx.at(B);
  if(!calm()){ // güç toplar, üstü yırtılır, içinden en iyi kartın renginde ışık çıkar
   sfx.packCharge(.8);R.classList.add('chg');let q=0;const I=setInterval(()=>{if(!live()||++q>7)return clearInterval(I);fx.suck(X,Y,TCOL[{bronz:0,gumus:1,altin:2,hyper:3}[t]],9+q*2)},95);
   await B.animate([...Array(17)].map((_,i)=>({transform:`translate(${(i%2?1:-1)*i*.32}px,${(i%3-1)*i*.2}px) rotate(${(i%2?1:-1)*i*.3}deg) scale(${1+i*.0065})`})),{duration:820,easing:'linear'}).finished;clearInterval(I);if(!live())return;
   sfx.packTear();const h=B.innerHTML;B.innerHTML=`<span class="phf a">${h}</span><span class="phf b">${h}</span>`;M.insertAdjacentHTML('beforeend',`<div class="beam" style="--b:${C[0]}"></div>`);const beam=M.querySelector('.beam'),top=Y-B.offsetHeight*.42;beam.style.top=(top-M.offsetTop)+'px';
   B.querySelector('.a').animate([{transform:'none',opacity:1},{transform:'translate(26px,-34px) rotate(14deg)',opacity:1,offset:.35},{transform:'translate(120px,-190px) rotate(64deg)',opacity:0}],{duration:640,easing:'cubic-bezier(.3,.5,.6,1)',fill:'forwards'});
   for(let i=0;i<5;i++)setTimeout(()=>live()&&fx.burst(X-74+i*37,top,C.concat('#fff'),9,6,{a:-1.570,w:1.100,life:40,s:2.500}),i*45);
   beam.animate([{transform:'scale(.1,.05)',opacity:0},{transform:'scale(1,1)',opacity:1}],{duration:260,easing:'ease-out',fill:'forwards'});await new Promise(r=>setTimeout(r,330));if(!live())return;
   sfx.packBurst(best);fx.burst(X,top,C,best>2?120:70,best>2?11:8,{a:-1.570,w:2.600,life:64});fx.ring(X,Y,C[0],best>2?330:220);
   R.insertAdjacentHTML('beforeend',`<div class="pfl" style="--b:${C[0]}"></div>`);const F1=R.querySelector('.pfl');F1.animate([{opacity:0},{opacity:.95,offset:.2},{opacity:0}],{duration:560}).onfinish=()=>F1.remove();
   beam.animate([{opacity:1},{opacity:0,transform:'scale(1.500,1.100)'}],{duration:520,fill:'forwards'});await B.querySelector('.b').animate([{transform:'none',opacity:1},{transform:'translateY(46px) scale(.9)',opacity:0}],{duration:280,easing:'ease-in',fill:'forwards'}).finished;beam.remove();R.classList.remove('chg');if(!live())return}
  M.querySelector('.phint').remove();B.remove();M.insertAdjacentHTML('beforeend',`<div class="pcs">${L.map((x,i)=>`<button ${ai?'tabindex="-1"':'data-nav'} class="pc" data-i="${i}" aria-label="Kartı çevir">${kBack(10.4,tier(x)>2?'hot3':tier(x)>1?'hot2':'')}</button>`).join('')}</div><div class="pbtn"></div>`);side();foot();
  M.querySelectorAll('.pc').forEach((b,i)=>{if(!calm()){const[bx,by]=fx.at(b);b.animate([{transform:`translate(${X-bx}px,${Y-by}px) scale(.25) rotate(${(i-2)*24}deg)`,opacity:0},{transform:`translate(${(X-bx)*.3}px,${(Y-by)*.3-14}px) scale(.9) rotate(${(i-2)*6}deg)`,opacity:1,offset:.55},{transform:'none',opacity:1}],{duration:480,delay:i*75,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});setTimeout(()=>live()&&sfx.cardDeal(i),i*75)}if(!ai)b.addEventListener('click',()=>flip(b))});
  if(ai)VS_T=setTimeout(all,950);else M.querySelector('.pc').focus({preventScroll:true})};
 if(ai)VS_T=setTimeout(open,900);B.addEventListener('click',open);if(!ai)B.focus({preventScroll:true})}
/* herkes kendi kartlarından kadro kurar */
function kartSquads(D){
 const mk=p=>{const f=formFor(D.sq[p],D.n);return{...f,bench:benchOf(D.sq[p],f.lu)}},sq=D.pick=D.pick||[mk(0),mk(1)];
 const go=()=>{const cfg=lineCfg({n:D.n,sq,teams:[null,null],two:D.two,names:D.names,sw:S.big.sw});cfg.kart=true;showVsTeams(cfg,()=>beginMatch(cfg))};
 const st=p=>showSquad({p,who:D.names[p],sq:sq[p],td:true,fix:S.big.sw==='fix',onBack:()=>p?st(0):kartTurn(D),onDone:()=>!p&&D.two?st(1):go()});st(0)}
/* büyük oyuncu: tünelden stada yürüyüş. 0 mevki, 1 takım, 2 reyting, 3 stat ve kart */
class Tunnel{
 constructor(e,col,gold){this.c=document.createElement('canvas');this.c.className='wtn';this.W=S.lowFx?640:960;this.H=this.W*.5625|0;this.c.width=this.W;this.c.height=this.H;this.x=this.c.getContext('2d');this.col=col;this.gold=gold;this.z=0;this.v=.012;this.out=0;this.st=0;this.t0=this.t=performance.now();this.boost=0;
  this.crowd=[...Array(S.lowFx?110:230)].map(()=>[rnd(),rnd(),rnd()*6.3,.5+rnd()]);this.dust=[...Array(S.lowFx?14:34)].map(()=>[rnd()*2-1,rnd()*2-1,rnd()]);e.prepend(this.c);const f=t=>{if(!this.c.isConnected)return;this.draw(t);requestAnimationFrame(f)};requestAnimationFrame(f)}
 draw(t){const x=this.x,W0=this.W,H0=this.H,dt=Math.min(3,(t-this.t)/16.7);this.t=t;this.boost*=Math.pow(.93,dt);this.z+=(this.v+this.boost)*dt;if(this.out)this.st=Math.min(1,this.st+dt/26);
  const cx=W0/2,cy=H0*.47,bob=Math.sin(t/210)*H0*.006;x.globalAlpha=1;x.globalCompositeOperation='source-over';
  if(this.st>=1)return this.stadium(t,W0,H0,cx,cy);
  x.fillStyle='#010302';x.fillRect(0,0,W0,H0);
  // ucundaki ışık
  const g=x.createRadialGradient(cx,cy+bob,0,cx,cy+bob,W0*(.2+.05*Math.sin(t/300)+this.st*1.3));g.addColorStop(0,'#fff');g.addColorStop(.16,this.gold?'#ffe9a8':'#f2fff8');g.addColorStop(.42,this.col+'66');g.addColorStop(1,this.col+'00');x.fillStyle=g;x.fillRect(0,0,W0,H0);
  // tünel kemerleri kameraya doğru gelir
  const N=15,P=[];for(let i=0;i<N;i++){const d=((i-this.z*4)%N+N)%N/N;P.push(d)}P.sort((a,b)=>b-a);
  const at=d=>{const k=.105/(d*.95+.045);return[k*W0*.42,k*H0*.62]};
  for(const s of[-1,1]){x.beginPath();const[a,b]=at(1),[c,d]=at(0);x.moveTo(cx+s*a,cy+bob-b);x.lineTo(cx+s*c,cy-d);x.lineTo(cx+s*c,cy+d);x.lineTo(cx+s*a,cy+bob+b);x.closePath();const q=x.createLinearGradient(cx+s*a,0,cx+s*W0*.5,0);q.addColorStop(0,this.col+'40');q.addColorStop(1,'#020504');x.fillStyle=q;x.fill()}
  for(const d of P){const[w,h]=at(d),al=Math.pow(1-d,1.4);if(w>W0*1.1)continue;const th=Math.max(1,w*.028);x.globalAlpha=Math.min(1,.12+al);x.strokeStyle='#0a1511';x.lineWidth=th*2.6;x.strokeRect(cx-w,cy+bob-h,w*2,h*2);x.globalCompositeOperation='lighter';x.strokeStyle=this.col;x.lineWidth=th;x.globalAlpha=.25+al*.6;x.beginPath();x.moveTo(cx-w,cy+bob+h);x.lineTo(cx-w,cy+bob-h);x.lineTo(cx+w,cy+bob-h);x.lineTo(cx+w,cy+bob+h);x.stroke();x.strokeStyle='#fff';x.lineWidth=th*.3;x.globalAlpha*=.8;x.stroke();x.globalCompositeOperation='source-over'}
  // zeminde ışık yansıması
  x.globalCompositeOperation='lighter';const f=x.createLinearGradient(0,cy+H0*.06,0,H0);f.addColorStop(0,this.gold?'#ffe9a8':'#e8fff2');f.addColorStop(.25,this.col+'55');f.addColorStop(1,this.col+'00');x.fillStyle=f;x.globalAlpha=.5;x.beginPath();x.moveTo(cx-W0*.035,cy+H0*.07);x.lineTo(cx+W0*.035,cy+H0*.07);x.lineTo(cx+W0*.3,H0);x.lineTo(cx-W0*.3,H0);x.fill();
  x.fillStyle='#fff';for(const p of this.dust){p[2]-=(this.v*.6+this.boost)*dt;if(p[2]<=.03){p[2]=1;p[0]=rnd()*2-1;p[1]=rnd()*2-1}const k=.12/p[2];x.globalAlpha=Math.min(.6,(1-p[2])*.7);x.fillRect(cx+p[0]*k*W0,cy+p[1]*k*H0,1+k*1.6,1+k*1.6)}
  x.globalCompositeOperation='source-over';if(this.st>0){x.globalAlpha=this.st*this.st;x.fillStyle='#fff';x.fillRect(0,0,W0,H0)}x.globalAlpha=1}
 stadium(t,W0,H0,cx,cy){const x=this.x;this.s0=this.s0||t;const u=(t-this.s0)/1000,hz=H0*.56;
  if(!this.bg){const c=this.bg=document.createElement('canvas');c.width=W0;c.height=H0;const y=c.getContext('2d');let g=y.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#010403');g.addColorStop(.6,this.col+'50');g.addColorStop(1,this.col+'88');y.fillStyle='#020504';y.fillRect(0,0,W0,H0);y.fillStyle=g;y.fillRect(0,0,W0,hz);
   for(let r=0;r<11;r++){const yy=hz-H0*.045-r*H0*.034,n=120;for(let i=0;i<n;i++){const e=Math.abs(i/n-.5)*2;y.globalAlpha=.16+rnd()*.34;y.fillStyle=rnd()<.35?this.col:rnd()<.2?'#dfeee6':'#0a1a12';y.beginPath();y.arc((i+.5*(r%2))*W0/n,yy-e*e*H0*.12,W0*.0036,0,6.3);y.fill()}}y.globalAlpha=1;
   g=y.createLinearGradient(0,hz-H0*.035,0,hz);g.addColorStop(0,this.col);g.addColorStop(1,'#04100a');y.fillStyle=g;y.fillRect(0,hz-H0*.032,W0,H0*.032);
   for(let i=0;i<9;i++){const a=hz+(H0-hz)*Math.pow(i/9,1.7),b=hz+(H0-hz)*Math.pow((i+1)/9,1.7);y.fillStyle=i%2?'#135c33':'#0f4d2a';y.fillRect(0,a,W0,b-a+1)}y.strokeStyle='rgba(255,255,255,.5)';y.lineWidth=2;y.beginPath();y.ellipse(cx,hz+(H0-hz)*.42,W0*.23,H0*.095,0,0,6.3);y.moveTo(0,hz+(H0-hz)*.42);y.lineTo(W0,hz+(H0-hz)*.42);y.stroke();
   g=y.createRadialGradient(cx,H0*.55,W0*.1,cx,H0*.5,W0*.62);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.82)');y.fillStyle=g;y.fillRect(0,0,W0,H0)}
  x.drawImage(this.bg,0,0);x.globalCompositeOperation='lighter';
  for(const p of this.crowd){const f=Math.sin(t/140*p[3]+p[2]*9);if(f<.93)continue;const e=Math.abs(p[0]-.5)*2;x.globalAlpha=(f-.93)*13;x.fillStyle='#fff';const px=p[0]*W0,py=hz-H0*.05-p[1]*H0*.34-e*e*H0*.12;x.beginPath();x.arc(px,py,W0*.0042,0,6.3);x.fill()}
  for(const[s,a0]of[[-1,.5],[1,-.5],[-1,.16],[1,-.16]]){const ox=cx+s*W0*(Math.abs(a0)>.3?.46:.24),a=a0+Math.sin(t/900+s+a0)*.16,L=H0*1.25;const g=x.createLinearGradient(ox,0,ox+Math.sin(a)*L,L);g.addColorStop(0,'#ffffffaa');g.addColorStop(.2,this.col+'55');g.addColorStop(1,this.col+'00');x.fillStyle=g;x.globalAlpha=.55;x.beginPath();x.moveTo(ox-6,-4);x.lineTo(ox+6,-4);x.lineTo(ox+Math.sin(a+.09)*L,L);x.lineTo(ox+Math.sin(a-.09)*L,L);x.fill()}
  x.globalCompositeOperation='source-over';if(u<.5){x.globalAlpha=1-u*2;x.fillStyle='#fff';x.fillRect(0,0,W0,H0)}x.globalAlpha=1}
}
function walkout(ci,R){return new Promise(res=>{
 const c=CHARS[ci],T=TEAMS[c.team],G1=glow(c.team),icon=c.ovr>=88,e=document.createElement('div'),K=[T.c1,T.c2,'#ffffff',G1],n0=Math.max(60,c.ovr-18);e.className='wko'+(icon?' icon':'');e.style.setProperty('--g',G1);let k=-1,W1=null,done=false,TK=null;
 e.innerHTML='<div class="wfl"></div><i class="wbr t"></i><i class="wbr b"></i><div class="wfs"></div><div class="wh"></div><div class="ws"></div><i class="wfx"></i>';R.appendChild(e);const tn=new Tunnel(e,G1,icon),fx=new PFx(R),w=e.querySelector('.ws'),H1=e.querySelector('.wh'),F1=e.querySelector('.wfx');fx.c.style.zIndex=6;
 const flash=(o=.8,d=420)=>F1.animate([{opacity:o},{opacity:0}],{duration:d,easing:'ease-out'}),kick=p=>e.animate([{translate:'0 0'},{translate:`${-p}px ${p*.7}px`},{translate:`${p*.8}px ${-p*.6}px`},{translate:`${-p*.4}px ${p*.3}px`},{translate:'0 0'}],{duration:320});
 const end=()=>{if(done)return;done=true;clearTimeout(W1);cancelAnimationFrame(TK);if(!R.isConnected){res();return}e.animate([{opacity:1},{opacity:0}],{duration:240}).onfinish=()=>{e.remove();fx.c.remove()};setTimeout(res,150)};
 // bulunan ipuçları üstte birikir
 const hint=h=>{H1.insertAdjacentHTML('beforeend',`<span>${h}</span>`);H1.lastChild.animate([{transform:'translateY(26px) scale(1.4)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.9,.2,1)'})};
 const slam=(html,d=1150)=>{w.innerHTML=html;w.firstChild.animate([{transform:'scale(3.200)',opacity:0,filter:'blur(16px)'},{transform:'scale(.94)',opacity:1,filter:'blur(0)',offset:.2},{transform:'scale(1)',offset:.28},{transform:'scale(1.070)',opacity:1}],{duration:d,easing:'linear',fill:'forwards'})};
 const next=()=>{clearTimeout(W1);cancelAnimationFrame(TK);if(!R.isConnected||++k>3)return end();let wait=1250;
  if(k===0){sfx.walkStep(0);slam(`<b class="w1">${POSN[c.pos]}</b>`);flash(.55);tn.boost=.09}
  else if(k===1){hint(POSN[c.pos]);sfx.walkStep(1);slam(`<div class="w2">${crest(c.team,168)}<span>${esc(T.name)}</span></div>`);flash(.6);kick(5);tn.boost=.11;fx.burst(400,225,K,46,8,{life:44});fx.ring(400,225,G1,300);wait=1350}
  else if(k===2){hint(crest(c.team,20)+esc(T.name));w.innerHTML=`<div class="w4"><b>${n0}</b><small>reyting</small></div>`;const b=w.querySelector('b'),D=icon?1500:1150,s0=performance.now();let l=n0;sfx.walkCount(D/1000);tn.v=.05;
   const f=t=>{if(!e.isConnected)return;const u=Math.min(1,(t-s0)/D),v=Math.round(n0+(c.ovr-n0)*(1-Math.pow(1-u,2.2)));b.style.transform=`scale(${.8+u*.3})`;if(v!==l){l=v;b.textContent=v}if(u<1)TK=requestAnimationFrame(f);else{b.textContent=c.ovr;w.firstChild.classList.add('ok');sfx.walkHit(icon);b.animate([{transform:'scale(1.900)'},{transform:'scale(1.050)',offset:.4},{transform:'scale(1.100)'}],{duration:420,easing:'ease-out'});flash(.8);kick(icon?12:7);fx.burst(400,215,TCOL[tier(ci)],icon?120:64,icon?13:9,{life:56});fx.ring(400,215,TCOL[tier(ci)][0],icon?460:320)}};TK=requestAnimationFrame(f);wait=D+850}
  else{H1.replaceChildren();w.innerHTML='';tn.v=.05;tn.boost=.05;tn.out=1;e.classList.add('fin');sfx.walkFinale();
   setTimeout(()=>{if(!e.isConnected||done)return;w.innerHTML=`<div class="w3">${kCard(ci,24)}</div>`;w.firstChild.animate([{transform:'perspective(1000px) translateY(-14px) scale(.12) rotateY(-720deg)',filter:'brightness(0)'},{filter:'brightness(0)',offset:.45},{transform:'perspective(1000px) translateY(0) scale(1.100) rotateY(0)',filter:'brightness(2.600)',offset:.8},{transform:'perspective(1000px) none',filter:'none'}],{duration:1150,easing:'cubic-bezier(.3,.5,.2,1)'});
    e.querySelector('.wfs').innerHTML=`<span>${(esc(c.name)+' &nbsp; ').repeat(8)}</span>`},430);
   const cn=()=>{for(const[a,b]of[[30,-1.05],[770,-2.09]])fx.burst(a,430,K,icon?80:56,16,{a:b,w:.7,q:1,g:.16,life:135,s:4.5,d:.982})};
   setTimeout(()=>{if(!e.isConnected||done)return;flash(.9);kick(icon?14:8);fx.ring(400,225,'#ffffff',460);fx.burst(400,225,TCOL[tier(ci)],icon?120:80,13,{life:60});cn()},1350);
   if(icon)for(let i=0;i<5;i++)setTimeout(()=>{if(!e.isConnected||done)return;const a=[130,670,240,560,400][i],b=[90,110,55,60,45][i];fx.burst(a,b,[TCOL[3],TCOL[2],K][i%3],54,6.5,{life:64,g:.05});fx.ring(a,b,TCOL[2][0],80);sfx.cardFlip(1)},1800+i*330);wait=icon?4700:3700}
  W1=setTimeout(next,wait)};
 e.addEventListener('click',ev=>{ev.stopPropagation();next()});e.animate([{opacity:0},{opacity:1}],{duration:260});sfx.walkTunnel();W1=setTimeout(next,750)})}
