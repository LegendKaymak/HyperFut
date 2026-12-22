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

/* ----- kart çizimi: 10em x 14em, yazı boyuyla büyür ----- */
const HMK=(c='currentColor')=>`<svg class="hm" viewBox="0 0 74 64" aria-hidden="true"><path fill="${c}" d="${HPATH}"/></svg>`;
function kCard(ci,px=12){const c=CHARS[ci],t=tier(ci),K=c.g==='K'?STK:STN;
 return`<span class="kc k${t} ${px<9?'ns':''}" style="font-size:${px}px"><span class="kin"><b class="ko">${c.ovr}</b><i class="kp0">${c.pos}</i><span class="kcr">${crest(c.team,Math.round(px*1.7))}</span>${pShirt(ci,Math.round(px*6.2),px<14)}<b class="kn">${esc(c.name)}</b>${px>=9?`<span class="ks">${c.s.map((v,i)=>`<span><b>${v}</b>${K[i]}</span>`).join('')}</span>`:''}</span></span>`}
const kBack=px=>`<span class="kc kb" style="font-size:${px}px"><span class="kin">${HMK()}</span></span>`;
const PSTAR={bronz:'onuachu',gumus:'kenan',altin:'vinicius',hyper:'mbappe'};
function pack(t,px=10){const s=charById(PSTAR[t]);return`<span class="pkt q-${t}" style="font-size:${px}px"><span class="pfoil">${s!=null?pShirt(s,Math.round(px*7.4)):shirt(KTI.get('BJK'),{size:Math.round(px*7.4)})}<b>${PKS[t].n}</b>${HMK()}</span></span>`}

/* ----- sırayla paket açma ----- */
const snd=f=>{sfx.menuOk=true;try{f()}catch(e){}sfx.menuOk=false},calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const kBest=(ps,n)=>squadOvr(formFor(ps,n).lu);
function kartStart(){
 const two=FLOW.players==='2',ps=KSET[S.kt.p]||KSET[3],ord=[],f=rnd()<.5?0:1;ps.forEach(t=>ord.push([f,t],[1-f,t]));
 kartTurn({n:S.kt.n,two,names:['Oyuncu 1',two?'Oyuncu 2':'Yapay zeka'],sq:[[],[]],used:new Set(),ord,k:0,tot:ps.length})}
function kartTurn(D){
 const end=D.k>=D.ord.length,[p,t]=end?[0,'hyper']:D.ord[D.k],ai=!end&&p&&!D.two;let opened=false,busy=false,L=[],left=0;BACK=()=>showOptionsStep();
 const list=q=>{const a=D.sq[q].slice().sort((x,y)=>CHARS[y].ovr-CHARS[x].ovr);return`<div class="kdH"><i class="kp k${q+1}">${q+1}</i><b>${D.names[q]}</b>${a.length>=D.n?`<em>${kBest(D.sq[q],D.n)}</em>`:''}</div><div class="kdP">${D.ord.filter(o=>o[0]===q).map(([,x],i)=>`<i class="q-${x} ${D.ord.slice(0,D.k+(opened?1:0)).filter(o=>o[0]===q).length>i?'off':''}"></i>`).join('')}</div><div class="kdL">${a.map(i=>`<p class="${L.includes(i)?'yeni':''}"><b class="${ovT(CHARS[i].ovr)}">${CHARS[i].ovr}</b><small>${CHARS[i].pos}</small><span>${esc(CHARS[i].name)}</span></p>`).join('')}</div>`};
 mount('pack',`<div class="pks kd q-${t} ${end?'end':''}"><div class="pglow"></div><section class="kdS s0 ${!end&&!p?'on':''}">${list(0)}</section><div class="kdC"></div><section class="kdS s1 ${!end&&p?'on':''}">${list(1)}</section></div>`);
 const R=UI.querySelector('.kd'),M=R.querySelector('.kdC'),live=()=>R.isConnected,side=()=>{R.querySelector('.s'+p).innerHTML=list(p)};
 if(end){
  const v=[0,1].map(q=>kBest(D.sq[q],D.n));M.innerHTML=`<h2>Paketler bitti</h2><div class="kdV"><b>${v[0]}</b><span>en iyi kadro</span><b>${v[1]}</b></div><p>Çıkan oyunculardan ${D.n} kişilik kadronu kur.</p><button data-nav class="btn primary" data-act="go">Kadronu kur</button><button data-nav class="btn text" data-act="quit">Ana menü</button>`;
  bind({go:()=>kartSquads(D),quit:()=>showMain()});M.querySelector('[data-act="go"]').focus({preventScroll:true});return}
 M.innerHTML=`<h2>${D.names[p]}${ai?' açıyor':''}<small>${(D.k>>1)+1}. paket, ${PKS[t].n}</small></h2><button data-nav class="pbig" aria-label="Paketi aç" ${ai?'tabindex="-1"':''}>${pack(t,17.5)}</button><p class="phint">${ai?'&nbsp;':'Açmak için pakete dokun'}</p>`;
 const B=M.querySelector('.pbig'),next=()=>{if(!live())return;D.k++;sfx.ui();kartTurn(D)};
 const foot=()=>{const F=M.querySelector('.pbtn');if(!F)return;F.innerHTML=ai?(left?'':'<button data-nav class="btn secondary" data-b="next">Devam</button>'):left?'<button data-nav class="btn secondary" data-b="all">Hepsini çevir</button>':`<button data-nav class="btn primary" data-b="next">${D.k+1>=D.ord.length?'Bitir':'Sıra '+(D.two?D.names[1-p]+"'de":'rakipte')}</button>`;
  F.querySelector('[data-b="all"]')?.addEventListener('click',all);const N=F.querySelector('[data-b="next"]');if(N){N.addEventListener('click',next);N.focus({preventScroll:true})}};
 const flip=async b=>{if(!live()||busy||b.dataset.on)return;const x=L[+b.dataset.i];b.dataset.on=1;busy=true;
  if(CHARS[x].ovr>=85&&!calm()){await walkout(x,R);if(!live())return}
  const put=()=>{b.innerHTML=kCard(x,10.4);b.classList.add('t'+tier(x))};
  if(calm())put();else{await b.animate([{transform:'rotateY(0)'},{transform:'rotateY(90deg)'}],{duration:110,easing:'ease-in'}).finished;put();b.animate([{transform:'rotateY(-90deg)'},{transform:'rotateY(0) scale(1.07)',offset:.6},{transform:'none'}],{duration:300,easing:'ease-out'})}
  if(!live())return;snd(()=>tier(x)>1?sfx.streak():sfx.selectMove());if(!ai&&tier(x)===3)unlock('efsane');D.sq[p].push(x);side();busy=false;left--;if(!left){foot();if(ai)VS_T=setTimeout(next,2600)}};
 async function all(){for(const b of M.querySelectorAll('.pc')){if(!live())return;while(busy)await new Promise(r=>setTimeout(r,40));if(!live())return;await flip(b);if(ai)await new Promise(r=>setTimeout(r,120))}}
 const open=async()=>{if(opened||!live())return;opened=true;sfx.unlock();M.querySelector('.phint').remove();B.removeAttribute('data-nav');if(!ai)unlock('paket');
  if(!calm()){snd(()=>sfx.hyper());await B.animate([0,-3,3,-4,4,-5,5,-6,6,0].map((r,i)=>({transform:`rotate(${r}deg) scale(${1+i*.012})`})),{duration:620}).finished;if(!live())return;snd(()=>sfx.explosion(.6));
   R.insertAdjacentHTML('beforeend','<div class="pfl"></div>');const X=R.querySelector('.pfl');X.animate([{opacity:0},{opacity:1,offset:.25},{opacity:0}],{duration:620}).onfinish=()=>X.remove();
   await B.animate([{transform:'scale(1.1)',opacity:1},{transform:'scale(1.9)',opacity:0}],{duration:240,easing:'ease-in'}).finished;if(!live())return}
  L=kDraw(D,p,t);left=L.length;B.remove();M.insertAdjacentHTML('beforeend',`<div class="pcs">${L.map((x,i)=>`<button ${ai?'tabindex="-1"':'data-nav'} class="pc" data-i="${i}" aria-label="Kartı çevir">${kBack(10.4)}</button>`).join('')}</div><div class="pbtn"></div>`);side();foot();
  M.querySelectorAll('.pc').forEach((b,i)=>{if(!calm())b.animate([{transform:'translateY(60px) scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:320,delay:i*50,easing:'cubic-bezier(.2,.9,.2,1)',fill:'backwards'});if(!ai)b.addEventListener('click',()=>flip(b))});
  if(ai)VS_T=setTimeout(all,650);else M.querySelector('.pc').focus({preventScroll:true})};
 if(ai)VS_T=setTimeout(open,900);B.addEventListener('click',open);if(!ai)B.focus({preventScroll:true})}
/* herkes kendi kartlarından kadro kurar */
function kartSquads(D){
 const mk=p=>{const f=formFor(D.sq[p],D.n);return{...f,bench:benchOf(D.sq[p],f.lu)}},sq=D.pick=D.pick||[mk(0),mk(1)];
 const go=()=>{const cfg=lineCfg({n:D.n,sq,teams:[null,null],two:D.two,names:D.names,sw:S.big.sw});cfg.kart=true;showVsTeams(cfg,()=>beginMatch(cfg))};
 const st=p=>showSquad({p,who:D.names[p],sq:sq[p],td:true,fix:S.big.sw==='fix',onBack:()=>p?st(0):kartTurn(D),onDone:()=>!p&&D.two?st(1):go()});st(0)}
/* büyük oyuncu: önce mevki, sonra kulüp, sonra forma */
function walkout(ci,R){return new Promise(res=>{
 const c=CHARS[ci],e=document.createElement('div');e.className='wko';e.style.setProperty('--g',glow(c.team));let k=-1,T=null;const S3=[`<b class="w1">${POSN[c.pos]}</b>`,`<div class="w2">${crest(c.team,150)}<span>${esc(TEAMS[c.team].name)}</span></div>`,`<div class="w3">${kCard(ci,24)}</div>`];
 const next=()=>{clearTimeout(T);if(!R.isConnected){res();return}if(++k>2){e.animate([{opacity:1},{opacity:0}],{duration:200}).onfinish=()=>{e.remove();res()};return}
  e.querySelector('.ws').innerHTML=S3[k];e.querySelector('.ws').animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1.05)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:380,easing:'ease-out'});snd(()=>k===2?sfx.win():sfx.vs());T=setTimeout(next,k===2?2400:950)};
 e.innerHTML='<div class="wr"></div><div class="ws"></div>';e.addEventListener('click',ev=>{ev.stopPropagation();next()});R.appendChild(e);e.animate([{opacity:0},{opacity:1}],{duration:200});next()})}

