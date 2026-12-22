'use strict';
/* ======================= HYPERKART: paket aç, kart topla, kadronu kur =======================
   Jeton sadece maç oynayarak kazanılır. Kayıtta oyuncu kimliği tutulur, kadro dosyası güncellense de kartlar kalır. */
let KT=null;const KID=new Map(CHARS.map(c=>[c.id,c.i])),KTI=new Map(TEAMS.map(t=>[t.code,t.i]));
try{const k=JSON.parse(localStorage.getItem('hf_kart')||'null');if(k&&k.v===1&&k.c&&k.inv)KT=k}catch(e){}
const ktSave=()=>{try{localStorage.setItem('hf_kart',JSON.stringify(KT))}catch(e){}};
const tier=ci=>{const o=CHARS[ci].ovr;return o>=86?3:o>=80?2:o>=72?1:0},TIERN=['Bronz','Gümüş','Altın','Hyper'];
const KP=[[],[],[],[]],KPK=[[],[],[],[]];CHARS.forEach(c=>(c.g==='K'?KPK:KP)[tier(c.i)].push(c.i));
/* paketler: w = bronz, gümüş, altın, hyper ihtimali (%); min = paketteki en iyi kartın alt sınırı */
const PKS={
 bronz:{n:'Bronz',d:'3 kart',k:3,p:350,w:[62,34,4,0],min:0},
 gumus:{n:'Gümüş',d:'4 kart, en az bir 76+',k:4,p:900,w:[14,70,15,1],min:76},
 altin:{n:'Altın',d:'5 kart, en az bir 81+',k:5,p:2200,w:[0,70,27,3],min:81},
 hyper:{n:'Hyper',d:'5 kart, en az bir 85+',k:5,p:5500,w:[0,38,50,12],min:85}};
const coin=v=>Math.round(v).toLocaleString('tr-TR'),sellV=ci=>Math.round(12*Math.exp((CHARS[ci].ovr-60)/6.2)/5)*5+15;
const owned=()=>Object.keys(KT.c).map(id=>KID.get(id)).filter(i=>i!=null),has=ci=>!!KT.c[CHARS[ci].id];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function ktDraw(t){ // bir paketin kartları, en iyisi sonda
 const P=PKS[t],out=[],roll=()=>{let r=rnd()*100,k=0;while(k<3&&(r-=P.w[k])>=0)k++;return k},one=min=>{const src=i=>(rnd()<.1&&KPK[i].length?KPK:KP)[i];let c,n=0;
   do{c=min?pick(CHARS.filter(x=>x.ovr>=min&&x.ovr<=min+(rnd()<.2?6:2))).i:pick(src(roll()))}while(n++<40&&(out.includes(c)||n<2&&has(c)));return c};
 for(let i=0;i<P.k;i++)out.push(one(0));if(P.min&&!out.some(i=>CHARS[i].ovr>=P.min))out[0]=one(P.min);return ktTake(out)}
function ktTake(L){const o=L.sort((a,b)=>CHARS[a].ovr-CHARS[b].ovr).map(ci=>{const dup=has(ci),v=dup?sellV(ci):0;if(dup)KT.j+=v;else KT.c[CHARS[ci].id]=1;return{ci,dup,v}});KT.op++;unlock('paket');if(L.some(i=>tier(i)===3))unlock('efsane');
 for(const T of new Set(L.map(i=>CHARS[i].team)))if(TEAMS[T].p.every(has))unlock('album');ktSave();return o}
/* ilk paket: her mevkiden oyuncu, sahaya çıkacak kadar kadro */
function ktStart(){
 KT={v:1,j:600,c:{},inv:{altin:1},op:0,div:10,st:0,w:0,m:0,n:5,role:'oyna',diff:1,day:'',opp:null,tac:null,lu:null,cap:null};
 const L=[],g=(k,a,b,n)=>{const s=CHARS.filter(c=>c.g===k&&c.ovr>=a&&c.ovr<=b&&!L.includes(c.i)&&c.id!=='onuachu').map(c=>c.i);while(n--)L.push(s.splice(rnd()*s.length|0,1)[0])};
 g('K',66,74,1);g('K',64,72,1);g('D',68,74,3);g('M',68,74,3);g('F',68,74,3);g('F',80,82,1);return ktTake(L)}

/* ----- kart çizimi: 10em x 14em, yazı boyuyla büyür ----- */
const HMK=(c='currentColor')=>`<svg class="hm" viewBox="0 0 74 64" aria-hidden="true"><path fill="${c}" d="${HPATH}"/></svg>`;
function kCard(ci,px=12){const c=CHARS[ci],t=tier(ci),K=c.g==='K'?STK:STN;
 return`<span class="kc k${t} ${px<9?'ns':''}" style="font-size:${px}px"><span class="kin"><b class="ko">${c.ovr}</b><i class="kp0">${c.pos}</i><span class="kcr">${crest(c.team,Math.round(px*1.7))}</span>${pShirt(ci,Math.round(px*6.2),px<14)}<b class="kn">${esc(c.name)}</b>${px>=9?`<span class="ks">${c.s.map((v,i)=>`<span><b>${v}</b>${K[i]}</span>`).join('')}</span>`:''}</span></span>`}
const kBack=px=>`<span class="kc kb" style="font-size:${px}px"><span class="kin">${HMK()}</span></span>`;
const PSTAR={bronz:'onuachu',gumus:'kenan',altin:'vinicius',hyper:'mbappe'};
function pack(t,px=10){const s=charById(PSTAR[t]);return`<span class="pkt q-${t}" style="font-size:${px}px"><span class="pfoil">${s!=null?pShirt(s,Math.round(px*7.4)):shirt(KTI.get('BJK'),{size:Math.round(px*7.4)})}<b>${PKS[t].n}</b>${HMK()}</span></span>`}

/* ----- kadro ve rakip ----- */
const ktOK=()=>{const o=owned();return o.some(i=>CHARS[i].g==='K')&&o.filter(i=>CHARS[i].g!=='K').length>=KT.n-1};
function ktSq(){
 const P=owned();let f=KT.tac&&FORMS[KT.n-1].includes(KT.tac.f)?KT.tac.f:null;if(!f){const b=ktBest(P);KT.tac={...(KT.tac||newTac(KT.n)),f:b.f};f=b.f}
 let lu=(KT.lu||[]).map(id=>KID.get(id));if(lu.length!==KT.n||lu.some(i=>i==null||!has(i))||new Set(lu).size!==KT.n)lu=autoPick(P,f);
 const cap=KT.cap&&KID.get(KT.cap);return{tac:{...KT.tac},lu,bench:benchOf(P,lu),cap:lu.includes(cap)?cap:undefined,man:!!KT.lu}}
function ktBest(P){let r=null,bs=-1e9;for(const f of FORMS[KT.n-1]){const lu=autoPick(P,f),SL=slotsOf(f),v=SL.reduce((a,s,i)=>a+CHARS[lu[i+1]].ovr-slotFit(CHARS[lu[i+1]],s),0);if(v>bs){bs=v;r={f,lu}}}return r}
function ktKeep(q){KT.tac={...q.tac};KT.lu=q.lu.map(i=>CHARS[i].id);KT.cap=q.cap!=null?CHARS[q.cap].id:null;ktSave()}
const KORD=TEAMS.slice().sort((a,b)=>a.ovr-b.ovr).map(t=>t.i);
function ktOpp(){if(KT.opp&&KTI.has(KT.opp))return KTI.get(KT.opp);const m=Math.round((10-KT.div)/9*(KORD.length-5)),t=KORD[clamp(m+Math.floor(rnd()*7)-2,0,KORD.length-1)];KT.opp=TEAMS[t].code;ktSave();return t}
function ktPlay(){
 const q=ktSq(),oi=ktOpp(),tac=newTac(KT.n),x=pick(FORMS[KT.n-1]);tac.f=x;const lu=autoPick(TEAMS[oi].p,x),mine={...q,bench:q.bench.slice(0,7)};
 const cfg=lineCfg({n:KT.n,sq:[mine,{tac,lu,bench:benchOf(TEAMS[oi].p,lu)}],teams:[null,oi],two:false,names:['Kart takımın',TEAMS[oi].name],sw:S.big.sw});
 Object.assign(cfg,{kart:true,et:false,pens:false,golden:false,diffT:[KT.diff,KT.diff]});if(KT.role!=='oyna'){cfg.td=[true,false];cfg.join=KT.role==='tdj'}
 showVsTeams(cfg,()=>beginMatch(cfg))}
const KMUL=[.7,1,1.4,1.9];
function ktRecord(s){ // maç biter bitmez işlenir
 const w=s[0]>s[1]?1:s[0]===s[1]?0:-1,base=w>0?500:w?150:280,gl=Math.min(6,s[0])*40,cs=s[1]?0:80,mul=KMUL[KT.diff]*(1+(10-KT.div)*.05),tot=Math.round((base+gl+cs)*mul/10)*10,st0=KT.st,d0=KT.div;
 KT.j+=tot;KT.m++;if(w>0){KT.w++;KT.st++}else if(w<0)KT.st=Math.max(0,KT.st-1);let up=null;
 if(KT.st>=3){if(KT.div>1){KT.div--;KT.st=0}else KT.st=0;up=KT.div<=4||d0===1?'hyper':'altin';KT.inv[up]=(KT.inv[up]||0)+1}
 const o={s:[...s],w,base,gl,cs,mul,tot,st0,d0,up,opp:KT.opp};KT.opp=null;ktSave();return o}

/* ----- ana ekran ----- */
const stars3=n=>`<span class="kst">${[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;
const ROLEN={oyna:'Futbolcu',td:'Teknik direktör',tdj:'İkisi de'};
function showKart(foc){
 BACK=()=>showMain();ensureDemo();
 if(!KT){mount('kart',`<div class="ktS">${pack('altin',19)}<div><h2>HyperKart</h2><p>Paket aç, futbolcu kartlarını topla, kendi kadronu kur. Maç kazandıkça jeton gelir, jetonla yeni paket alırsın.</p><p>İlk paketinde 12 kart var ve bedava.</p><div><button data-nav class="btn text" data-act="back">Geri</button><button data-nav class="btn primary" data-act="go">İlk paketini aç</button></div></div></div>`);bind({back:()=>BACK(),go:()=>showPack('altin',ktStart())});UI.querySelector('[data-act="go"]').focus({preventScroll:true});return}
 const free=KT.day!==today(),own=owned(),ok=ktOK(),q=ok?ktSq():null,oi=ktOpp(),SL=q&&slotsOf(q.tac.f);
 const pk=t=>{const P=PKS[t],h=KT.inv[t]||0,fr=t==='gumus'&&free&&!h;return`<button data-nav class="ktP ${h||fr?'hz':KT.j<P.p?'no':''}" data-pk="${t}">${pack(t,9.7)}<b>${h?(h>1?h+' tane hazır':'Hazır, aç'):fr?'Bugün bedava':coin(P.p)+' jeton'}</b><small>${P.d}</small></button>`};
 const B={role:['Rolün',ROLEN[KT.role]],n:['Kişi',KT.n+'v'+KT.n],dif:['Rakip',DIFF[KT.diff].n],cm:FSET.cm(),dur:FSET.dur(),arena:FSET.arena()};
 mount('kart',`<div class="ktH"><div class="pkTop"><b>HyperKart</b><i>${own.length} kartın var</i><em class="jt">${coin(KT.j)} jeton</em></div>
  <div class="ktL"><div class="ktPs">${Object.keys(PKS).map(pk).join('')}</div><div class="fset ktF">${Object.entries(B).map(([k,[a,b]])=>`<button data-nav data-ks="${k}"><small>${a}</small><b>${b}</b></button>`).join('')}</div></div>
  <div class="ktR"><div class="ktD"><b>${KT.div}. küme</b>${stars3(KT.st)}<small>${KT.div>1?`${3-KT.st} yıldız daha, üst kümeye çık`:'En üst küme'}</small></div>
   <button data-nav class="ktB" data-act="sq" aria-label="Kadroyu düzenle">${q?q.lu.map((ci,i)=>{const p=i?SL[i-1]:{x:-.1,y:.5};return`<span style="left:${17+p.x*78}%;top:${11+p.y*74}%">${pShirt(ci,42,true)}<b class="${ovT(CHARS[ci].ovr)}">${CHARS[ci].ovr}</b><small>${esc(CHARS[ci].name)}</small></span>`}).join(''):'<p>Kadro için kaleci ve yeterli oyuncu lazım. Paket aç.</p>'}</button>
   <div class="ktO"><span><small>Kadron</small><b>${q?squadOvr(q.lu):'–'}</b></span>${crest(oi,30)}<span class="r"><small>${esc(TEAMS[oi].name)}</small><b>${squadOvr(autoPick(TEAMS[oi].p,FORMS[KT.n-1][0]))}</b></span></div></div>
  <div class="pkF"><button data-nav class="btn text" data-act="back">Ana menü</button><button data-nav class="btn secondary" data-act="al">Kartlarım</button><button data-nav class="btn secondary" data-act="sq">Kadro</button><button data-nav class="btn primary" data-act="play" ${ok?'':'disabled'}>Maça çık</button></div></div>`);
 UI.querySelectorAll('[data-pk]').forEach(b=>b.addEventListener('click',()=>{sfx.unlock();ktBuy(b.dataset.pk)}));
 UI.querySelectorAll('[data-ks]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.ks,cy=(a,v)=>a[(a.indexOf(v)+1)%a.length];if(k==='role')KT.role=cy(Object.keys(ROLEN),KT.role);if(k==='n'){KT.n=cy([4,5,6],KT.n);KT.lu=null;KT.tac=null}if(k==='dif')KT.diff=(KT.diff+1)%DIFF.length;ktSave();if(k==='dur')S.dur=cy([2,3,5,8],S.dur);if(k==='cm')S.cm=cy(CMODES.map(m=>m[0]),S.cm);if(k==='arena')S.arena=cy(ARENAS.map(a=>a.id),S.arena);saveS();sfx.uiMove();showKart(`[data-ks="${k}"]`)}));
 bind({back:()=>BACK(),al:()=>showAlbum(),play:()=>ktPlay(),sq:()=>{if(!ok){toast('Önce paket aç');return}const s=ktSq(),e=()=>{ktKeep(s);showKart()};showSquad({p:0,who:'Kart takımın',sq:s,td:true,fix:S.big.sw==='fix'&&KT.role!=='td',onBack:e,onDone:e})}});
 (foc&&UI.querySelector(foc)||UI.querySelector('.ktP.hz')||UI.querySelector('[data-act="play"]'))?.focus({preventScroll:true})}
function ktBuy(t){const P=PKS[t];if(KT.inv[t]>0)KT.inv[t]--;else if(t==='gumus'&&KT.day!==today())KT.day=today();else if(KT.j>=P.p)KT.j-=P.p;else{toast(`${coin(P.p-KT.j)} jeton eksik. Maç kazan`);sfx.uiMove();return}sfx.ui();showPack(t,ktDraw(t))}

/* ----- paket açılışı ----- */
const snd=f=>{sfx.menuOk=true;try{f()}catch(e){}sfx.menuOk=false},calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function showPack(t,L){
 const px=L.length>6?8.6:L.length>4?12.6:14;let opened=false,left=L.length,busy=false;BACK=()=>{if(opened&&!busy)showKart()};
 mount('pack',`<div class="pks q-${t}"><div class="pglow"></div><button data-nav class="pbig" aria-label="Paketi aç">${pack(t,21)}</button><p class="phint">Açmak için pakete dokun</p><div class="pcs ${L.length>6?'two':''}"></div><div class="pbtn"></div></div>`);
 const R=UI.querySelector('.pks'),B=R.querySelector('.pbig'),C=R.querySelector('.pcs'),F=R.querySelector('.pbtn'),live=()=>R.isConnected;
 const foot=()=>{const n=(KT.inv[t]||0)>0,can=KT.j>=PKS[t].p,dj=L.reduce((a,x)=>a+x.v,0);F.innerHTML=left?'<button data-nav class="btn secondary" data-b="all">Hepsini çevir</button>':`${dj?`<span>Sende olan kartlar jetona döndü: <b>+${coin(dj)}</b></span>`:''}${n||can?`<button data-nav class="btn secondary" data-b="more">${n?'Bir paket daha aç':`Bir tane daha, ${coin(PKS[t].p)} jeton`}</button>`:''}<button data-nav class="btn primary" data-b="ok">Tamam</button>`;
  F.querySelector('[data-b="all"]')?.addEventListener('click',all);F.querySelector('[data-b="more"]')?.addEventListener('click',()=>ktBuy(t));F.querySelector('[data-b="ok"]')?.addEventListener('click',()=>{sfx.ui();showKart()});if(!left)F.querySelector('[data-b="ok"]').focus({preventScroll:true})};
 const flip=async b=>{if(!live()||busy||b.dataset.on)return;const x=L[+b.dataset.i];b.dataset.on=1;busy=true;const T=tier(x.ci),big=CHARS[x.ci].ovr>=84;
  if(big&&!calm()){await walkout(x.ci,R);if(!live())return}
  const put=()=>{b.innerHTML=kCard(x.ci,px)+(x.dup?`<em>Sende var, +${x.v}</em>`:'<em class="nw">Yeni</em>');b.classList.add('t'+T)};
  if(calm())put();else{await b.animate([{transform:'rotateY(0)'},{transform:'rotateY(90deg)'}],{duration:110,easing:'ease-in'}).finished;put();b.animate([{transform:'rotateY(-90deg)'},{transform:'rotateY(0) scale(1.07)',offset:.6},{transform:'none'}],{duration:300,easing:'ease-out'})}
  snd(()=>T>1?sfx.streak():sfx.selectMove());busy=false;left--;if(!left)foot()};
 async function all(){for(const b of C.querySelectorAll('.pc')){if(!live())return;while(busy)await new Promise(r=>setTimeout(r,40));await flip(b)}}
 const open=async()=>{if(opened)return;opened=true;sfx.unlock();R.querySelector('.phint').remove();B.removeAttribute('data-nav');
  if(!calm()){snd(()=>sfx.hyper());await B.animate([0,-3,3,-4,4,-5,5,-6,6,0].map((r,i)=>({transform:`rotate(${r}deg) scale(${1+i*.012})`})),{duration:620}).finished;if(!live())return;snd(()=>sfx.explosion(.6));
   R.insertAdjacentHTML('beforeend','<div class="pfl"></div>');R.querySelector('.pfl').animate([{opacity:0},{opacity:1,offset:.25},{opacity:0}],{duration:620}).onfinish=()=>R.querySelector('.pfl')?.remove();
   await B.animate([{transform:'scale(1.1)',opacity:1},{transform:'scale(1.9)',opacity:0}],{duration:240,easing:'ease-in'}).finished;if(!live())return}
  B.remove();C.innerHTML=L.map((x,i)=>`<button data-nav class="pc" data-i="${i}" aria-label="Kartı çevir">${kBack(px)}</button>`).join('');foot();
  C.querySelectorAll('.pc').forEach((b,i)=>{if(!calm())b.animate([{transform:'translateY(60px) scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:320,delay:i*50,easing:'cubic-bezier(.2,.9,.2,1)',fill:'backwards'});b.addEventListener('click',()=>flip(b))});C.querySelector('.pc').focus({preventScroll:true})};
 B.addEventListener('click',open);B.focus({preventScroll:true})}
/* büyük oyuncu: önce mevki, sonra kulüp, sonra forma */
function walkout(ci,R){return new Promise(res=>{
 const c=CHARS[ci],e=document.createElement('div');e.className='wko';e.style.setProperty('--g',glow(c.team));let k=-1,T=null;const S3=[`<b class="w1">${POSN[c.pos]}</b>`,`<div class="w2">${crest(c.team,150)}<span>${esc(TEAMS[c.team].name)}</span></div>`,`<div class="w3">${kCard(ci,24)}</div>`];
 const next=()=>{clearTimeout(T);if(!R.isConnected){res();return}if(++k>2){e.animate([{opacity:1},{opacity:0}],{duration:200}).onfinish=()=>{e.remove();res()};return}
  e.querySelector('.ws').innerHTML=S3[k];e.querySelector('.ws').animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1.05)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:380,easing:'ease-out'});snd(()=>k===2?sfx.win():sfx.vs());T=setTimeout(next,k===2?2400:950)};
 e.innerHTML='<div class="wr"></div><div class="ws"></div>';e.addEventListener('click',ev=>{ev.stopPropagation();next()});R.appendChild(e);e.animate([{opacity:0},{opacity:1}],{duration:200});next()})}

/* ----- albüm ----- */
let AL={lig:-1,team:null,ci:null};
function showAlbum(foc){
 const mine=AL.lig<0,own=owned().sort((a,b)=>CHARS[b].ovr-CHARS[a].ovr),tm=!mine&&AL.team!=null;BACK=()=>{if(AL.team!=null){AL.team=null;showAlbum()}else showKart()};
 const L=mine?own:tm?TEAMS[AL.team].p.slice().sort((a,b)=>CHARS[b].ovr-CHARS[a].ovr):[];if(!L.includes(AL.ci))AL.ci=L[0]??null;
 const cnt=t=>TEAMS[t].p.filter(has).length;
 const body=mine||tm?`<div class="kgrid">${L.map(i=>`<button data-nav class="kg ${has(i)?'':'yok'}" data-ci="${i}">${has(i)?kCard(i,7.6):`<span class="kc kb" style="font-size:7.6px"><span class="kin"><b class="ko">${CHARS[i].ovr}</b><i class="kp0">${CHARS[i].pos}</i>${HMK()}<b class="kn">${esc(CHARS[i].name)}</b></span></span>`}</button>`).join('')}</div>`
  :`<div class="tgrid">${LIGS[AL.lig].t.map(i=>`<button data-nav class="ttile" data-ti="${i}">${crest(i,46)}<b>${esc(TEAMS[i].name)}</b><span>${cnt(i)}<small>/18</small></span><u class="abar"><i style="width:${cnt(i)/18*100}%"></i></u></button>`).join('')}</div>`;
 mount('album',`<div class="pk alb"><div class="pkTop"><b>Kartlarım</b><i>${tm?`${esc(TEAMS[AL.team].name)}, ${cnt(AL.team)}/18`:`${own.length} / ${CHARS.length} kart`}</i><em class="jt">${coin(KT.j)} jeton</em></div>
  <div class="ligs"><button data-nav data-al="-1" class="${mine?'on':''}">Bendekiler</button>${LIGS.map((l,i)=>`<button data-nav data-al="${i}" class="${i===AL.lig?'on':''}">${l.n}</button>`).join('')}</div>
  <div class="pkL ${mine||tm?'':'wide'}">${body}</div>${mine||tm?'<aside class="pkR"></aside>':''}
  <div class="pkF"><button data-nav class="btn text" data-act="back">Geri</button>${mine||tm?'<button data-nav class="btn secondary" data-act="sell"></button>':''}</div></div>`);
 const no=()=>{const c=CHARS[AL.ci];if(!has(AL.ci))return'Bu kart sende yok';const g=own.filter(i=>CHARS[i].g==='K').length;if(c.g==='K'&&g<2)return'Tek kalecin';if(c.g!=='K'&&own.length-g<=6)return'Kadroya lazım';return''};
 const upd=()=>{const b=UI.querySelector('[data-act="sell"]');if(!b)return;if(AL.ci==null){b.hidden=true;return}UI.querySelector('.pkR').innerHTML=pInfo(AL.ci);const n=no();b.disabled=!!n;delete b.dataset.c;b.textContent=n||`Sat, ${coin(sellV(AL.ci))} jeton`;UI.querySelectorAll('.kg').forEach(e=>e.classList.toggle('cur',+e.dataset.ci===AL.ci))};upd();
 UI.querySelectorAll('[data-al]').forEach(b=>b.addEventListener('click',()=>{AL={lig:+b.dataset.al,team:null,ci:null};sfx.uiMove();showAlbum(`[data-al="${AL.lig}"]`)}));
 UI.querySelectorAll('[data-ti]').forEach(b=>b.addEventListener('click',()=>{AL.team=+b.dataset.ti;sfx.ui();showAlbum()}));
 UI.querySelectorAll('.kg').forEach(b=>b.addEventListener('click',()=>{sfx.selectMove();AL.ci=+b.dataset.ci;upd()}));
 bind({back:()=>BACK(),sell:()=>{const b=UI.querySelector('[data-act="sell"]');if(no())return;if(!b.dataset.c){b.dataset.c=1;b.textContent='Emin misin? Tekrar bas';return}KT.j+=sellV(AL.ci);delete KT.c[CHARS[AL.ci].id];toast(`${CHARS[AL.ci].name} satıldı`);ktSave();showAlbum('[data-act="back"]')}});
 (foc&&UI.querySelector(foc)||UI.querySelector('.kg,.ttile'))?.focus({preventScroll:true})}

/* ----- maç sonu ----- */
function showKartEnd(o){
 const gl=G.goals.map(g=>`<span class="${g.team?'b':'o'}">${g.min}' ${esc(g.name)}${g.own?' (k.k.)':''}</span>`).join(''),go=()=>{$('game').classList.remove('inMatch');document.body.classList.remove('tdOn');wake(false);G=null;startDemo();showKart()};BACK=go;
 mount('kend',`<div class="dialog kE"><div class="headline">${o.w>0?'Kazandın':o.w?'Kaybettin':'Berabere'}</div><div class="kS"><b>${o.s[0]} – ${o.s[1]}</b><span>${esc(TEAMS[KTI.get(o.opp)].name)}</span></div>${gl?`<div class="kG">${gl}</div>`:''}
  <div class="kJ"><b>+${coin(o.tot)}</b> jeton<small>${o.w>0?'Galibiyet':o.w?'Mağlubiyet':'Beraberlik'} ${o.base}${o.gl?`, goller ${o.gl}`:''}${o.cs?`, gol yemedin ${o.cs}`:''}, zorluk ve küme x${o.mul.toLocaleString('tr-TR',{maximumFractionDigits:2})}</small></div>
  <div class="kU">${o.up?`<b>${o.d0>1?`${KT.div}. kümeye çıktın!`:'Üç yıldız tamam!'}</b><span>${PKS[o.up].n} paket kazandın</span>${pack(o.up,6)}`:`<b>${KT.div}. küme</b>${stars3(KT.st)}`}</div>
  <div class="dactions"><button data-nav class="btn primary" data-act="go">Devam</button></div></div>`,true);
 bind({go});setTimeout(()=>UI.querySelector('[data-act="go"]')?.focus({preventScroll:true}),50)}
