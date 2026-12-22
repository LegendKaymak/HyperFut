'use strict';
/* ======================= ARMA, KART ======================= */
function crest(ti,s=44){const T=TEAMS[ti],a=T.c1,b=T.c2,id='cr'+(++HSID),k=ti%4,P='M32 3 57 10v24c0 14-11 22-25 27C18 56 7 48 7 34V10z',fg=lum(a)>.55?'#10151d':'#ffffff';
 const pat=[`<path d="M7 0h10v64H7zM27 0h10v64H27zM47 0h10v64H47z" fill="${b}"/>`,`<path d="M32 0h32v64H32z" fill="${b}"/>`,`<path d="M0 44 64 6v16L0 60z" fill="${b}"/>`,`<path d="M0 0h64v15H0z" fill="${b}"/>`][k];
 return`<svg class="crest" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><clipPath id="${id}"><path d="${P}"/></clipPath><g clip-path="url(#${id})"><path fill="${a}" d="M0 0h64v64H0z"/>${pat}<path d="M0 25h64v18H0z" fill="${a}"/></g><path d="${P}" fill="none" stroke="#f4f1e8" stroke-width="2.4"/><text x="32" y="39.4" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="${T.code.length>3?15:18}" fill="${fg}">${T.code}</text></svg>`}
const starRow=n=>`<span class="stars" aria-label="${n} yıldız">${[1,2,3,4,5].map(i=>`<i class="${n>=i?'f':n>=i-.5?'h':''}"></i>`).join('')}</span>`;
const ovT=o=>o>=86?'t3':o>=80?'t2':o>=72?'t1':'t0';
const badges=(ci,s=22)=>S.cm==='hyper'?CHARS[ci].hs.slice(0,4).map(([k,l])=>hsBadge(k,l,s)).join(''):'';
function pTile(ci,attr='',cls=''){const c=CHARS[ci];return`<button data-nav class="ptile ${ovT(c.ovr)} ${cls}" ${attr} style="--c:${c.ui}"><span class="po"><b>${c.ovr}</b><small>${c.pos}</small></span>${discCanvas(ci,26)}<span class="pn">${esc(c.name)}</span><span class="pb">${badges(ci,15)}</span></button>`}
function pInfo(ci){const c=CHARS[ci],K=c.g==='K'?STK:STN;let ab='';
 if(S.cm==='guc'&&c.g!=='K'){const a=ACTIVES[c.active],h=HYPERS[c.hyper],p=PASSIVES[c.passive];ab=`<div class="pi"><small>Pasif</small><b>${p.n}</b><i>${p.d}</i></div><div class="pi"><small>Yetenek</small><b>${a.n}</b><i>${a.d} (${Math.round(a.cd*(c.cdMul||1))} sn)</i></div><div class="pi hy"><small>Hyper</small><b>${h.n}</b><i>${h.d}</i></div>`}
 else if(S.cm==='hyper')ab=c.hs.length?c.hs.map(([k,l])=>`<div class="pi hsrow l${l}">${hsBadge(k,l,32)}<span><b>${HS[k].n} <em>${HSL[l]}</em></b><i>${HS[k].d}</i></span></div>`).join(''):'<div class="pi"><i>HyperStyle yok. Bu adamdan stil beklemeyin.</i></div>';
 return`<div class="pcHead"><span class="bigO ${ovT(c.ovr)}">${c.ovr}<small>${c.pos}</small></span>${discCanvas(ci,40)}<span class="pcN"><b>${esc(c.name)}</b><i>${POSN[c.pos]}</i><i>${esc(TEAMS[c.team].name)}</i></span></div><div class="six">${c.s.map((v,i)=>`<div><span>${K[i]}</span><b>${v}</b><u><i style="width:${v}%"></i></u></div>`).join('')}</div>${ab}`}
function tInfo(ti){const T=TEAMS[ti];return`<div class="pcHead">${crest(ti,64)}<span class="pcN"><b>${esc(T.name)}</b><i>${T.lig.n}</i>${starRow(T.stars)}</span></div><div class="tq"><div><b>${T.ovr}</b><span>GEN</span></div><div><b>${T.att}</b><span>HÜC</span></div><div><b>${T.mid}</b><span>ORT</span></div><div><b>${T.def}</b><span>DEF</span></div></div><div class="tops">${T.p.slice().sort((a,b)=>CHARS[b].ovr-CHARS[a].ovr).slice(0,6).map(i=>{const c=CHARS[i];return`<div><b class="${ovT(c.ovr)}">${c.ovr}</b><small>${c.pos}</small><span>${esc(c.name)}</span><em>${badges(i,17)}</em></div>`}).join('')}</div>`}
/* yön tuşlarıyla ekranda en yakın düğmeye geçiş */
const SPAT=new Set(['select','squad','draft','options']);
function spatial(dx,dy){const A=[...UI.querySelectorAll('[data-nav]')].filter(e=>!e.disabled&&e.offsetParent!==null);if(!A.length)return null;const cur=document.activeElement;if(!A.includes(cur)){A[0].focus({preventScroll:true});return A[0]}
 const r=cur.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let b=null,bs=1e9;
 for(const e of A){if(e===cur)continue;const q=e.getBoundingClientRect(),ex=q.left+q.width/2-cx,ey=q.top+q.height/2-cy,pr=ex*dx+ey*dy;if(pr<4)continue;const or=dx?Math.max(0,Math.abs(ey)-(r.height+q.height)/2.4):Math.max(0,Math.abs(ex)-(r.width+q.width)/2.4);const sc=pr+or*3.2+(dx?Math.abs(ey):Math.abs(ex))*.25;if(sc<bs){bs=sc;b=e}}
 if(b){b.focus({preventScroll:true});b.scrollIntoView({block:'nearest',inline:'nearest'});sfx.uiMove()}return b}
/* ======================= LİG → TAKIM → OYUNCU SEÇİMİ ======================= */
let PK=null;
// o: {title,who,mode:'player'|'team',start:ci|ti,exclude,onPick,onBack,ai}
function showPick(o){
 const st=o.start;let team=o.mode==='player'?(st!=null?CHARS[st].team:0):(st??0);
 PK={...o,stage:'team',lig:LIGS.indexOf(TEAMS[team].lig),team,ci:o.mode==='player'&&st!=null?st:null};
 if(o.mode==='player'&&st!=null)PK.stage='player';drawPick();
}
function drawPick(){
 const k=PK,L=LIGS[k.lig],pl=k.stage==='player';
 BACK=()=>{if(k.mode==='player'&&PK.stage==='player'){PK.stage='team';drawPick()}else k.onBack()};
 if(pl){const f=fieldOf(k.team);if(!f.includes(k.ci))k.ci=f.slice().sort((a,b)=>CHARS[b].ovr-CHARS[a].ovr)[0]}else if(!L.t.includes(k.team))k.team=L.t[0];
 const body=pl?`<div class="pgrid">${fieldOf(k.team).sort((a,b)=>CHARS[b].ovr-CHARS[a].ovr).map(i=>pTile(i,`data-ci="${i}"`,i===k.ci?'cur':'')).join('')}</div>`
  :`<div class="tgrid">${L.t.map(i=>{const T=TEAMS[i];return`<button data-nav class="ttile ${i===k.team?'cur':''}" data-ti="${i}">${crest(i,46)}<b>${esc(T.name)}</b><span>${T.ovr}</span>${starRow(T.stars)}</button>`}).join('')}</div>`;
 mount('select',`<div class="pk"><div class="pkTop"><span class="kp k${k.p?2:1}">${k.p?2:1}</span><b>${esc(k.who)}</b><i>${k.title||(k.mode==='team'?'Takımını seç':pl?'Oyuncunu seç':'Önce takım seç')}</i><em>${S.cm==="hyper"?HSLOGO(20):""} ${CMN[S.cm]}</em></div>
  <div class="ligs">${LIGS.map((l,i)=>`<button data-nav data-lig="${i}" class="${i===k.lig?'on':''}">${l.n}</button>`).join('')}</div>
  <div class="pkL">${body}</div><aside class="pkR"></aside>
  <div class="pkF"><button data-nav class="btn text" data-act="back">Geri</button>${pl?'<button data-nav class="btn text" data-act="teams">Takımlar</button>':''}<button data-nav class="btn secondary" data-act="rnd">${icon('shuffle',18)}Rastgele</button><button data-nav class="btn primary" data-act="ok"></button></div></div>`);
 const upd=()=>{UI.querySelector('.pkR').innerHTML=pl?pInfo(k.ci):tInfo(k.team);paintDiscs();UI.querySelectorAll('.ttile,.ptile').forEach(e=>e.classList.toggle('cur',pl?+e.dataset.ci===k.ci:+e.dataset.ti===k.team));const tk=pl&&k.exclude===k.ci,ok=UI.querySelector('[data-act="ok"]');ok.disabled=tk;ok.textContent=tk?'Rakipte':k.mode==='player'&&!pl?'Oyuncuları göster':'Seç'};
 PK.setCur=e=>{if(pl&&e.dataset.ci){k.ci=+e.dataset.ci;upd()}else if(!pl&&e.dataset.ti){k.team=+e.dataset.ti;upd()}else if(e.dataset.lig!=null&&+e.dataset.lig!==k.lig){goLig(+e.dataset.lig)}};
 const goLig=i=>{k.lig=i;k.stage='team';k.team=LIGS[i].t[0];drawPick();UI.querySelector(`[data-lig="${i}"]`).focus({preventScroll:true})};
 const ok=()=>{if(k.mode==='player'&&!pl){k.stage='player';drawPick();return}if(pl&&k.exclude===k.ci){sfx.uiMove();return}sfx.selectConfirm();k.onPick(pl?k.ci:k.team)};
 upd();
 UI.querySelectorAll('[data-lig]').forEach(b=>b.addEventListener('click',()=>{sfx.uiMove();goLig(+b.dataset.lig)}));
 UI.querySelectorAll('.ttile,.ptile').forEach(b=>b.addEventListener('click',e=>{sfx.unlock();const same=b.classList.contains('cur');if(same&&(e.detail===0||e.detail>0)){ok();return}sfx.selectMove();PK.setCur(b)}));
 bind({back:()=>BACK(),teams:()=>{k.stage='team';drawPick()},ok:()=>ok(),rnd:()=>{const t=pick(TEAMS).i;k.team=t;k.lig=LIGS.indexOf(TEAMS[t].lig);if(k.mode==='player'){let c;do{c=pick(TOPS)}while(c===k.exclude);k.ci=c;k.team=CHARS[c].team;k.lig=LIGS.indexOf(TEAMS[k.team].lig);k.stage='player'}drawPick()}});
 (UI.querySelector('.ttile.cur,.ptile.cur'))?.focus({preventScroll:true});UI.querySelector('.cur')?.scrollIntoView({block:'nearest'});
}
/* iki taraf için oyuncu seçtir → picks [ci,ci] (küçük saha modları) */
function showSelect({sides,solo=false,onDone,onBack,title}){
 const picks=[null,null],prev=p=>S.sel[p]?charById(S.sel[p]):null;
 const save=()=>{S.sel=picks.map(i=>i==null?null:CHARS[i].id);saveS();onDone(picks.slice())};
 const go=p=>{const sd=sides[p];
  showPick({p,who:sd.name,mode:'player',start:prev(p)??(p?charById('osimhen'):charById('kokcu')),exclude:p?picks[0]:null,title:sd.ai?'Rakibini seç (ya da rastgele)':title||null,
   onBack:()=>p?go(0):onBack&&onBack(),onPick:ci=>{picks[p]=ci;if(p===0&&solo){picks[1]=pick(TOPS.filter(i=>i!==ci));save()}else if(p===0)go(1);else save()}})};
 go(0);
}
/* ======================= BÜYÜK SAHA AKIŞI ======================= */
function bigStart(){
 const two=FLOW.players==='2',B=S.big,td=B.role==='td',n=td?6:B.n,names=['Oyuncu 1',two?'Oyuncu 2':`Yapay zeka (${DIFF[S.diff].n})`],teams=[],sq=[];
 const tid=v=>v==null?null:TEAMS.findIndex(t=>t.code===v),mk=ti=>{const tac=newTac(n),lu=autoPick(TEAMS[ti].p,tac.f);return{ti,tac,lu,bench:benchOf(TEAMS[ti].p,lu)}};
 const pickT=p=>showPick({p,who:names[p],mode:'team',start:tid(B.t[p])??(p?tid('GS'):tid('BJK')),title:p&&!two?'Rakip takımı seç':null,onBack:()=>p?pickT(0):showOptionsStep(),onPick:t=>{teams[p]=t;sq[p]=mk(t);if(!p)pickT(1);else{B.t=teams.map(i=>TEAMS[i].code);saveS();squad(0)}}});
 const squad=p=>showSquad({p,who:names[p],sq:sq[p],td,fix:B.sw==='fix'&&!(td&&!B.join),onBack:()=>p?squad(0):pickT(1),onDone:()=>{if(!p&&two)squad(1);else{if(!two){const x=pick(FORMS[n-1]);sq[1].tac.f=x;sq[1].lu=autoPick(TEAMS[teams[1]].p,x);sq[1].bench=benchOf(TEAMS[teams[1]].p,sq[1].lu)}
  const cfg=lineCfg({n,sq,teams,two,names:teams.map(t=>TEAMS[t].name),sw:B.sw});if(td){cfg.td=[true,two];cfg.join=B.join}showVsTeams(cfg,()=>beginMatch(cfg))}}});
 pickT(0);
}
function lineCfg({n,sq,teams,two,names,sw}){const c=baseCfg('match');return Object.assign(c,{ctrl:two?['p1','p2']:['p1x','ai'],format:'squad',lineups:true,n,fs:FSN[n],lineups0:sq.map(s=>s.lu.slice()),bench0:sq.map(s=>s.bench||[]),tac0:sq.map(s=>({...s.tac})),cap:sq.map(s=>s.cap),teams,names,sw,chars:sq.map(s=>s.lu[s.lu.length-1])})}
function showVsTeams(cfg,done){
 setTeamLooks(null,null,cfg.teams);$('game').classList.add('inVs');
 const side=p=>{const lu=cfg.lineups0[p],t=cfg.teams[p];return`<div class="vsSide s${p}" style="--c:${TEAM[p].color}"><div class="vsBody">${t!=null?crest(t,120):discCanvas(cfg.chars[p],60)}</div><div class="vsName tm">${esc(cfg.names[p])}</div><div class="vsWho">Kadro ${squadOvr(lu)} · ${cfg.tac0[p].f}</div><div class="vsLu">${lu.map(i=>`<span>${CHARS[i].ovr} ${esc(CHARS[i].name)}</span>`).join('')}</div></div>`};
 mount('vs',`<div class="vs">${side(0)}<div class="vsMid">VS</div>${side(1)}</div>`);sfx.vs();VS_T=setTimeout(done,2600);
}
/* ----- kadro ve taktik tahtası ----- */
function showSquad(o){
 const s=o.sq,live=o.live;let sel=null,foc=null;
 const pls=()=>live?G.players.filter(q=>q.team===o.p):null,pOf=i=>live?pls().find(q=>q.slot===i-1):null;
 const step=(k,l,v)=>`<div class="stp"><span>${l}</span><button data-nav data-st="${k}" data-d="-1" aria-label="${l} geri">‹</button><b>${v}</b><button data-nav data-st="${k}" data-d="1" aria-label="${l} ileri">›</button></div>`;
 const row=(ci,key,tag)=>{const c=CHARS[ci],p=key[0]==='s'?pOf(+key.slice(1)):null;return`<button data-nav class="srow ${sel===key?'sel':''}" data-k="${key}"><i>${tag}</i><small>${c.pos}</small><span>${esc(c.name)}</span><em>${badges(ci,17)}</em>${p?`<u class="${p.en>.7?'g':p.en>.5?'y':'r'}">%${Math.round(p.en*100)}</u><u class="rt">${rate(p).toFixed(1)}</u>`:''}<b class="${ovT(c.ovr)}">${c.ovr}</b></button>`};
 const draw=()=>{
  BACK=()=>o.onBack();const SL=slotsOf(s.tac.f),dot=(ci,i,x,y)=>{const c=CHARS[ci];return`<button data-nav class="sdot ${sel==='s'+i?'sel':''}" data-k="s${i}" style="left:${x}%;top:${y}%">${discCanvas(ci,17)}<span>${esc(c.name)}</span></button>`};
  const sc=UI.querySelector('.slist')?.scrollTop||0;
  mount('squad',`<div class="sq"><div class="pkTop"><span class="kp k${o.p+1}">${o.p+1}</span><b>${esc(o.who)}</b><i>${live?`Taktik tahtası · değişiklik ${G.subs[o.p]}/5`:o.td?'Kadro ve taktik':'Kadron'}</i><em>Kadro ${squadOvr(s.lu)}</em></div>
   <div class="sqL"><div class="board">${dot(s.lu[0],0,7,50)}${SL.map((p,i)=>dot(s.lu[i+1],i+1,16+p.x*84,p.y*88+6)).join('')}</div>
   ${o.td?`<div class="stps">${step('f','Diziliş',s.tac.f)}${TACS.map(([k,l,v])=>step(k,l,v[s.tac[k]])).join('')}</div>`:''}${o.fix?`<div class="stps one">${step('cap','Sen',esc(CHARS[s.cap??s.lu[s.lu.length-1]].name))}</div>`:''}
   <div class="sqHint">${sel?'Şimdi yerine geçecek oyuncuya bas':'Değiştirmek için iki oyuncuya sırayla bas'}</div></div>
   <div class="slist"><h4>İlk ${s.lu.length}</h4>${s.lu.map((ci,i)=>row(ci,'s'+i,i?SL[i-1].r==='D'?'DEF':SL[i-1].r==='M'?'ORT':'HÜC':'KL')).join('')}<h4>Yedekler</h4>${s.bench.map((ci,i)=>row(ci,'b'+i,'')).join('')}</div>
   <div class="pkF">${live&&o.other?'<button data-nav class="btn secondary" data-act="other">Diğer takım</button>':''}<button data-nav class="btn text" data-act="back">${live?'Kapat':'Geri'}</button>${live?'':'<button data-nav class="btn secondary" data-act="auto">En iyi kadro</button>'}<button data-nav class="btn primary" data-act="ok">${live?'Maça dön':'Hazır'}</button></div></div>`,!!live);
  UI.querySelector('.slist').scrollTop=sc;
  UI.querySelectorAll('[data-k]').forEach(b=>b.addEventListener('click',()=>{sfx.unlock();tap(b.dataset.k);foc=`.${b.classList[0]}[data-k="${b.dataset.k}"]`;draw()}));
  UI.querySelectorAll('[data-st]').forEach(b=>b.addEventListener('click',()=>{sfx.uiMove();const k=b.dataset.st,d=+b.dataset.d;foc=`[data-st="${k}"][data-d="${d}"]`;if(k==='cap'){const L=s.lu.slice(1),i=L.indexOf(s.cap??L[L.length-1]);s.cap=L[(i+d+L.length)%L.length]}else if(k==='f'){const F1=FORMS[s.lu.length-1];s.tac.f=F1[(F1.indexOf(s.tac.f)+d+F1.length)%F1.length];if(!live&&!s.man){const pool=s.lu.concat(s.bench);s.lu=autoPick(pool,s.tac.f);s.bench=benchOf(pool,s.lu)}}else{const n=TACS.find(t=>t[0]===k)[2].length;s.tac[k]=clamp(s.tac[k]+d,0,n-1)}draw()}));
  bind({back:()=>BACK(),ok:()=>{sfx.selectConfirm();o.onDone()},other:()=>o.other(),auto:()=>{const pool=s.lu.concat(s.bench);s.lu=autoPick(pool,s.tac.f);s.bench=benchOf(pool,s.lu);s.man=false;sel=null;draw()}});
  (foc&&UI.querySelector(foc)||UI.querySelector('[data-act="ok"]')).focus({preventScroll:true});
 };
 const tap=k=>{if(!sel){sel=k;sfx.selectMove();return}if(sel===k){sel=null;return}
  let a=sel,b=k;if(a[0]==='b'&&b[0]==='s')[a,b]=[b,a];if(a[0]==='b'){sel=k;return}
  const ia=+a.slice(1),ib=+b.slice(1),ca=s.lu[ia],cb=b[0]==='s'?s.lu[ib]:s.bench[ib];
  if((CHARS[ca].g==='K')!==(CHARS[cb].g==='K')){toast('Kaleci sadece kaleciyle değişir');sel=null;return}
  sel=null;s.man=true;
  if(b[0]==='s'){s.lu[ia]=cb;s.lu[ib]=ca;if(live){const p=pls().find(q=>q.slot===ia-1),q=pls().find(z=>z.slot===ib-1);p.slot=ib-1;q.slot=ia-1}}
  else if(live){if(G.subs[o.p]>=5){toast('Değişiklik hakkın bitti');return}subIn(o.p,pls().find(q=>q.slot===ia-1),ib)}
  else{s.lu[ia]=cb;s.bench[ib]=ca;if(s.cap===ca)s.cap=null}
  sfx.selectConfirm()};
 draw();
}
function openBoard(t){const c=G.cfg;if(!c.td)return;if(!c.td[t])t=c.td[0]?0:1;G.paused=true;down.clear();clearEdges();const cl=()=>{G.paused=false;hideUI();SCREEN='match';tdBuild()};
 showSquad({p:t,who:c.names[t],live:true,td:true,sq:{lu:c.lineups[t],bench:c.bench[t],tac:c.tac[t]},onBack:cl,onDone:cl,other:c.td[0]&&c.td[1]?()=>openBoard(1-t):null})}
/* ======================= TEKNİK DİREKTÖR PANELİ ======================= */
const TD={row:[0,0],t:0,k:''};
const tdOn=()=>G&&!G.demo&&G.cfg.td&&G.cfg.td.some(Boolean)&&!(TOUCH.on&&G.cfg.join);
function tdSet(t,k,d){const c=G.cfg,T=c.tac[t];if(k==='f'){const F1=FORMS[c.n-1];T.f=F1[(F1.indexOf(T.f)+d+F1.length)%F1.length]}else{const n=TACS.find(x=>x[0]===k)[2].length;T[k]=clamp(T[k]+d,0,n-1)}sfx.uiMove();TD.k=''}
const TDK=['f',...TACS.map(t=>t[0])];
function tdBuild(){
 let e=$('td');if(!tdOn()){if(e)e.innerHTML='';document.body.classList.remove('tdOn');return}
 document.body.classList.add('tdOn');const c=G.cfg;
 const pan=t=>c.td[t]?`<div class="tdP p${t}"><h5>${c.td[1-t]?'Oyuncu '+(t+1):'Taktik'}</h5>${TDK.map((k,i)=>`<div class="tdR" data-t="${t}" data-i="${i}"><small>${k==='f'?'Diziliş':TACS[i-1][1]}</small><div><button data-d="-1" tabindex="-1" aria-label="geri">‹</button><b></b><button data-d="1" tabindex="-1" aria-label="ileri">›</button></div></div>`).join('')}</div>`:`<div class="tdP p${t} ro"><h5>Rakip</h5>${TDK.map((k,i)=>`<div class="tdR" data-t="${t}" data-i="${i}"><small>${k==='f'?'Diziliş':TACS[i-1][1]}</small><div><b></b></div></div>`).join('')}</div>`;
 e.innerHTML=pan(0)+pan(1)+`<div class="tdB"><div class="spd">${[1,2,4].map(v=>`<button data-sp="${v}" tabindex="-1">${v}x</button>`).join('')}</div><div class="tdC"><div class="mom"></div><p></p></div><button class="tdT" tabindex="-1">Taktik tahtası${TOUCH.on?'':' <kbd>T</kbd>'}</button></div>`;
 e.querySelectorAll('.tdR button').forEach(b=>b.addEventListener('click',()=>{const r=b.closest('.tdR');tdSet(+r.dataset.t,TDK[+r.dataset.i],+b.dataset.d);b.blur()}));
 e.querySelectorAll('[data-sp]').forEach(b=>b.addEventListener('click',()=>{G.speed=+b.dataset.sp;TD.k='';sfx.ui();b.blur()}));e.querySelector('.tdT').addEventListener('click',()=>openBoard(0));TD.k='';
}
function tdBarTick(dt){
 const e=$('td');if(!e)return;const on=tdOn()&&SCREEN==='match'&&G.phase!=='pens'&&!G.pens;e.hidden=!on;if(!on)return;TD.t+=dt;if(TD.t<.2)return;TD.t=0;if(!e.firstChild)tdBuild();
 const c=G.cfg,L=G.log[G.log.length-1],k=JSON.stringify([c.tac,TD.row,G.speed,G.log.length,L&&L.t,G.mom.length]);if(k===TD.k)return;TD.k=k;
 const solo=c.td[0]&&!c.td[1];
 e.querySelectorAll('.tdR').forEach(r=>{const t=+r.dataset.t,i=+r.dataset.i,K=TDK[i];r.querySelector('b').textContent=K==='f'?c.tac[t].f:TACS[i-1][2][c.tac[t][K]];r.classList.toggle('on',!c.join&&c.td[t]&&TD.row[t]===i)});
 e.querySelectorAll('[data-sp]').forEach(b=>b.classList.toggle('on',+b.dataset.sp===(G.speed||1)));
 e.querySelector('.mom').innerHTML=G.mom.slice(-44).map(v=>`<i style="height:${Math.round(Math.abs(v)*13)+1}px;background:${TEAM[v>0?0:1].ui};${v>0?'align-self:flex-start;margin-top:'+(14-Math.round(v*13))+'px':'margin-top:15px;align-self:flex-start'}"></i>`).join('');
 e.querySelector('p').innerHTML=L?`<b>${L.m}'</b> ${esc(L.t)}`:'Maç başlıyor';
}
function tdKey(code){ // sahaya çıkmayan TD: hareket tuşları taktiği yönetir
 const c=G.cfg;if(!tdOn())return false;if(code==='KeyT'){openBoard(0);return true}if(/^Digit[124]$/.test(code)){G.speed=+code.slice(5);TD.k='';return true}
 if(c.join)return false;for(const s of['p1','p2']){const t=s==='p2'&&c.td[1]?1:0,k=S.keys[s];if(!c.td[t])continue;const R=TD.row;
  if(code===k.up||code===k.down){R[t]=(R[t]+(code===k.up?-1:1)+TDK.length)%TDK.length;sfx.uiMove();return true}
  if(code===k.left||code===k.right){tdSet(t,TDK[R[t]],code===k.left?-1:1);return true}
  if(code===k.kick&&G.phase==='play'){openBoard(t);return true}}
 return false}
/* ======================= DRAFT ======================= */
const formFor=(ps,n)=>{let b=null,bs=-1e9;for(const f of FORMS[n-1]){const lu=autoPick(ps,f),SL=slotsOf(f),v=-SL.reduce((a,s,i)=>a+slotFit(CHARS[lu[i+1]],s),0);if(v>bs){bs=v;b={tac:{...newTac(n),f},lu,bench:[]}}}return b};
function draftGo(D){const sq=D.sq.map(p=>formFor(p,D.n));const cfg=lineCfg({n:D.n,sq,teams:[null,null],two:D.two,names:D.names,sw:S.big.sw});cfg.draft=true;if(sq.every(Boolean))showVsTeams(cfg,()=>beginMatch(cfg))}
const dTeam=ps=>`<b class="dO">${squadOvr(ps)}</b>`;
function draftStart(){
 const two=FLOW.players==='2',D={n:S.dr.n,two,names:['Oyuncu 1',two?'Oyuncu 2':'Yapay zeka'],sq:[[],[]],round:0};
 S.dr.type==='sira'?draftSnake(D):draftPools(D,0);
}
/* eski PES usulü: havuz seç → rastgele kadro → 3 tur takas */
function draftPools(D,p){
 D.pool=D.pool||[[],[]];const P=D.pool[p]=[];BACK=()=>p?draftPools(D,0):showOptionsStep();
 const T=[...LIGS.map((l,i)=>[i,l.n]),[-1,'Dünya yıldızları']];
 const next=()=>{if(!p&&D.two)draftPools(D,1);else{if(!D.two)D.pool[1]=T.map(t=>t[0]).sort(()=>rnd()-.5).slice(0,3);draftDeal(D)}};
 mount('draft',`<div class="df"><div class="pkTop"><span class="kp k${p+1}">${p+1}</span><b>${D.names[p]}</b><i>Kadron hangi 3 havuzdan gelsin?</i><em>${D.n} kişilik</em></div><div class="dpools">${T.map(([i,n])=>`<button data-nav data-pl="${i}"><span>${i<0?icon('trophy',34):LIGS[i].t.slice(0,3).map(t=>crest(t,34)).join('')}</span><b>${n}</b></button>`).join('')}</div><div class="pkF"><button data-nav class="btn text" data-act="back">Geri</button><button data-nav class="btn primary" data-act="ok" disabled>3 havuz seç</button></div></div>`);
 UI.querySelectorAll('[data-pl]').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.pl,k=P.indexOf(i);if(k>=0)P.splice(k,1);else if(P.length<3)P.push(i);else{sfx.uiMove();return}b.classList.toggle('on',P.includes(i));sfx.selectMove();const ok=UI.querySelector('[data-act="ok"]');ok.disabled=P.length<3;ok.textContent=P.length<3?`${3-P.length} havuz daha`:'Kadroyu çek'}));
 bind({back:()=>BACK(),ok:()=>next()});focusFirst();
}
function poolPick(pl,gk,used){const src=pl.flatMap(i=>i<0?(gk?CHARS.filter(c=>c.g==='K'&&c.ovr>=82).map(c=>c.i):TOPS):LIGS[i].t.flatMap(t=>gk?gksOf(t):fieldOf(t).slice(0,13))).filter(i=>!used.has(i));let b=null;for(let k=0;k<2;k++){const c=pick(src);if(b==null||CHARS[c].ovr>CHARS[b].ovr)b=c}used.add(b);return b}
function draftDeal(D){const used=new Set();D.used=used;for(let i=0;i<D.n;i++)for(const p of[0,1])D.sq[p].push(poolPick([pick(D.pool[p])],i===0,used));D.round=1;draftShow(D,'Kadrolar çekildi',null,()=>draftTrade(D,0,[]))}
function draftShow(D,title,notes,go,btn='Takasa geç'){
 BACK=()=>showMain();const line=p=>`<div class="dline"><div class="dn"><b style="color:${DEFTEAMS[p].ui}">${D.names[p]}</b>${dTeam(D.sq[p])}</div><div class="dcards">${D.sq[p].map((c,i)=>pTile(c,`tabindex="-1" style="animation-delay:${i*90+p*60}ms"`,'deal')).join('')}</div></div>`;
 mount('draft',`<div class="df"><div class="pkTop"><b>${title}</b><i>${notes||''}</i></div>${line(0)}${line(1)}<div class="pkF"><button data-nav class="btn text" data-act="quit">Ana menü</button>${D.round<=3?'<button data-nav class="btn secondary" data-act="play">'+(D.round>1?'Takası bitir':'Takassız oyna')+'</button>':''}<button data-nav class="btn primary" data-act="go">${btn}</button></div></div>`);
 UI.querySelectorAll('.ptile').forEach(b=>b.removeAttribute('data-nav'));bind({go:()=>go(),play:()=>draftGo(D),quit:()=>showMain()});UI.querySelector('[data-act="go"]').focus({preventScroll:true});
}
function draftTrade(D,p,ch){
 const me=D.sq[p],op=D.sq[1-p],C=ch[p]={want:null,give:null,keep:null};BACK=()=>showMain();
 const ST=[['want','Rakipten istediğin oyuncu',1],['give','Karşılığında vereceğin',0],['keep','Rakipten koruduğun',0]];
 const done=()=>{if(!p&&D.two){hand();return}if(!D.two)ch[1]=aiTrade(D);resolve(D,ch)};
 const hand=()=>{mount('draft',`<div class="df hand"><h2>Sıra Oyuncu 2'de</h2><p>Oyuncu 1'in seçimleri gizli. Hazır olunca devam et.</p><button data-nav class="btn primary" data-act="go">Seçime başla</button></div>`);bind({go:()=>draftTrade(D,1,ch)});focusFirst()};
 const draw=()=>{const i=ST.findIndex(s=>C[s[0]]==null),cur=ST[i]||null;
  const tag=c=>c===C.want?'<u class="w">İSTEDİN</u>':c===C.give?'<u class="g">VERECEKSİN</u>':c===C.keep?'<u class="k">KORUMADA</u>':'';
  const line=(t,ps,act)=>`<div class="dline ${act?'act':'dimd'}"><div class="dn"><b style="color:${DEFTEAMS[t].ui}">${D.names[t]}</b>${dTeam(ps)}</div><div class="dcards">${ps.map(c=>{const gk=CHARS[c].g==='K',dis=!act||(cur[0]==='give'&&(gk!==(CHARS[C.want].g==='K')))||(cur[0]==='keep'&&c===C.give);return`<span class="dw">${tag(c)}${pTile(c,`data-c="${c}" ${dis?'disabled':''}`)}</span>`}).join('')}</div></div>`;
  mount('draft',`<div class="df"><div class="pkTop"><span class="kp k${p+1}">${p+1}</span><b>Takas turu ${D.round}/3</b><i>${cur?cur[1]:'Seçimlerin hazır'}</i></div>${line(1-p,op,cur&&cur[2])}${line(p,me,cur&&!cur[2])}<div class="pkF"><button data-nav class="btn text" data-act="undo" ${C.want==null?'disabled':''}>Baştan seç</button><button data-nav class="btn primary" data-act="ok" ${cur?'disabled':''}>Onayla</button></div></div>`);
  UI.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',()=>{if(!cur)return;C[cur[0]]=+b.dataset.c;sfx.selectConfirm();draw()}));bind({undo:()=>{C.want=C.give=C.keep=null;draw()},ok:done});
  (UI.querySelector('.act [data-c]:not(:disabled)')||UI.querySelector('[data-act="ok"]'))?.focus({preventScroll:true})};
 draw();
}
function aiTrade(D){const me=D.sq[1],op=D.sq[0],by=a=>a.slice().sort((x,y)=>CHARS[y].ovr-CHARS[x].ovr),w=by(op)[rnd()<.6?0:rnd()<.7?1:2]??op[0],gk=CHARS[w].g==='K',gv=by(me.filter(c=>(CHARS[c].g==='K')===gk)).pop();const kp=by(me).filter(c=>c!==gv);return{want:w,give:gv,keep:kp[rnd()<.7?0:1]??kp[0]}}
function resolve(D,ch){const N=[],moved=new Set();for(const p of rnd()<.5?[0,1]:[1,0]){const c=ch[p],o=ch[1-p],nm=CHARS[c.want].name;if(o.keep===c.want){N.push(`${nm} korundu`);continue}if(moved.has(c.want)||moved.has(c.give)||!D.sq[1-p].includes(c.want)||!D.sq[p].includes(c.give)){N.push(`${nm} için takas düştü`);continue}
  D.sq[p][D.sq[p].indexOf(c.give)]=c.want;D.sq[1-p][D.sq[1-p].indexOf(c.want)]=c.give;moved.add(c.want);moved.add(c.give);N.push(`${D.names[p]} ${nm} transferini yaptı`)}
 D.round++;const more=D.round<=3;draftShow(D,more?`Takas sonucu`:'Takaslar bitti',N.join(' · '),()=>more?draftTrade(D,0,[]):draftGo(D),more?`${D.round}. tur`:'Maça çık')}
/* sırayla seçmeli draft */
function draftSnake(D){
 const used=new Set(),gk=[0,1,2,3].map(()=>poolPick([-1],true,used)),fl=[];while(fl.length<(D.n-1)*2+6)fl.push(poolPick(rnd()<.6?[-1]:[rnd()*LIGS.length|0],false,used));
 const T=[...fl.sort((a,b)=>CHARS[b].ovr-CHARS[a].ovr),...gk.sort((a,b)=>CHARS[b].ovr-CHARS[a].ovr)],ord=[];for(let i=0;i<D.n;i++)ord.push(...(i%2?[1,0]:[0,1]));let k=0;BACK=()=>showMain();
 const can=(p,c)=>{const g=CHARS[c].g==='K',has=D.sq[p].some(i=>CHARS[i].g==='K');return g?!has:has||D.sq[p].length<D.n-1};
 const take=(p,c)=>{D.sq[p].push(c);T.splice(T.indexOf(c),1);k++;sfx.selectConfirm();draw()};
 const draw=()=>{if(k>=ord.length){for(const s of D.sq)s.sort((a,b)=>(CHARS[b].g==='K')-(CHARS[a].g==='K'));D.round=9;draftShow(D,'Kadrolar tamam','',()=>draftGo(D),'Maça çık');return}
  const p=ord[k],ai=p&&!D.two;
  mount('draft',`<div class="df"><div class="pkTop"><span class="kp k${p+1}">${p+1}</span><b>${D.names[p]}</b><i>${ai?'düşünüyor…':'seçiyor'}</i><em>Seçim ${k+1}/${ord.length}</em></div><div class="dgrid">${T.map(c=>pTile(c,`data-c="${c}" ${ai||!can(p,c)?'disabled':''}`)).join('')}</div><div class="dmini">${[0,1].map(t=>`<div><b style="color:${DEFTEAMS[t].ui}">${D.names[t]}</b> ${D.sq[t].map(c=>`<span>${CHARS[c].ovr} ${esc(CHARS[c].name)}</span>`).join('')||'<span>boş</span>'}</div>`).join('')}</div><div class="pkF"><button data-nav class="btn text" data-act="quit">Ana menü</button></div></div>`);
  bind({quit:()=>showMain()});UI.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',()=>take(p,+b.dataset.c)));UI.querySelector('[data-c]:not(:disabled)')?.focus({preventScroll:true});
  if(ai)VS_T=setTimeout(()=>{const o=T.filter(c=>can(p,c)).sort((a,b)=>CHARS[b].ovr-CHARS[a].ovr);take(p,o[Math.min(o.length-1,rnd()<.7?0:1)])},900)};
 draw();
}
