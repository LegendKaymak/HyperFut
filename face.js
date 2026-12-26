'use strict';
/* ======================= YAN YANA SEÇİM ======================= */
let FC=null;
const byOvr=t=>fieldOf(t).sort((a,b)=>CHARS[b].ovr-CHARS[a].ovr);
// o: {mode:'team'|'player',heading,sides:[{name,ai}],start:[..],solo,onDone(seçimler),onBack}
function showFace(o){
 const st=o.st||o.start.map(v=>{const t=o.mode==='player'?CHARS[v].team:v;return{team:t,ci:o.mode==='player'?v:null,ready:false,row:o.mode==='player'?2:1}});
 FC={...o,st,act:o.act||0,done:false};
 BACK=()=>faceBack();
 mount('face',`<div class="fc ${o.solo?'solo':''} m-${o.mode}"><header><b>${o.heading}</b></header><section class="fp p0" data-p="0"></section><div class="fmid"><div class="fcmp"></div><div class="fset"></div></div><section class="fp p1" data-p="1"></section><footer><button class="btn text" data-f="back">Geri</button><button class="btn secondary" data-f="rnd">${icon('shuffle',18)}Rastgele</button><button class="btn primary" data-f="ok"></button></footer></div>`);
 UI.querySelector('.fc').addEventListener('mousedown',e=>e.preventDefault());
 UI.querySelector('.fc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||FC.done)return;sfx.unlock();
  if(b.dataset.f==='back')return faceBack();if(b.dataset.f==='ok')return faceOk(faceTurn());if(b.dataset.f==='rnd')return faceRnd(faceTurn());
  if(b.dataset.set)return faceSet(b.dataset.set);
  const p=+b.closest('.fp').dataset.p;if(!faceMay(p))return;const s=FC.st[p];if(b.dataset.row!=null){s.row=+b.dataset.row;faceMove(p,+b.dataset.d)}else if(b.dataset.list!=null)faceList(p)});
 faceDraw(0);faceDraw(1);faceMid();
}
const two=()=>!FC.sides[1].ai&&!FC.solo,rowsN=()=>FC.mode==='player'?3:2;
const faceTurn=()=>FC.st[0].ready?1:0;
const faceMay=p=>!FC.st[p].ready&&(two()||p===faceTurn());
function faceDraw(p,dir=0,what=''){
 const el=UI.querySelector('.fp.p'+p),s=FC.st[p],sd=FC.sides[p],T=TEAMS[s.team],pl=FC.mode==='player',c=pl?CHARS[s.ci]:null,on=faceMay(p),hr=pl?2:1;
 const ar=(r,d,cl='')=>`<button class="ar ${cl}" data-row="${r}" data-d="${d}" tabindex="-1" aria-label="${d<0?'Önceki':'Sonraki'}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="${d<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
 const pill=(r,html)=>`<div class="pill ${on&&s.row===r?'cur':''}">${ar(r,-1)}<span>${html}</span>${ar(r,1)}</div>`;
 el.className=`fp p${p} ${on?'on':''} ${s.ready?'rdy':''}`;
 el.innerHTML=`<div class="fwho"><i class="kp k${p+1}">${p+1}</i>${esc(sd.name)}</div>
  <div class="pills">${pill(0,T.lig.n)}${pl?pill(1,crest(s.team,20)+esc(T.name)):''}</div>
  <div class="stage ${on&&s.row===hr?'cur':''}">${ar(hr,-1,'big')}<button class="fsh" data-list tabindex="-1" title="Listeden seç" aria-label="Listeden seç">${pl?pShirt(s.ci,214):shirt(s.team,{size:214})}</button>${ar(hr,1,'big')}<div class="fok" aria-hidden="${!s.ready}">${icon('check',18)}Hazır</div></div>
  <div class="fname">${pl?'':crest(s.team,46)}<div><h2>${esc(pl?c.name:T.name)}</h2>${pl?`<p>${POSN[c.pos]}</p>`:starRow(T.stars)}</div><b class="ovr">${pl?c.ovr:T.ovr}</b></div>
  <div class="fex">${pl?(S.cm==='hyper'?`${badges(s.ci,28)||'<small>Stili yok</small>'}<small>${c.hs.slice(0,2).map(([k])=>HS[k].n).join(', ')}</small>`:S.cm==='guc'?`<b>${ACTIVES[c.active].n}</b><small>Hyper: ${HYPERS[c.hyper].n}</small>`:`<small>${esc(T.name)}, ${T.lig.n}</small>`):T.p.slice().sort((a,b)=>CHARS[b].ovr-CHARS[a].ovr).slice(0,3).map(i=>`<span><b>${CHARS[i].ovr}</b>${esc(CHARS[i].name)}</span>`).join('')}</div>`;
 if(dir&&el.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches){el.querySelector('.fsh').animate([{transform:`translateX(${dir*46}px) rotate(${dir*5}deg)`,opacity:0},{transform:'none',opacity:1}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'})}
 faceCmp();const ok=UI.querySelector('[data-f="ok"]');if(ok)ok.textContent=FC.done||!two()&&!FC.solo&&FC.st[0].ready?'Maça hazır':'Seç';
}
/* iki tarafın değerleri karşılaştırmalı çubuklarla */
function faceCmp(){const e=UI.querySelector('.fcmp');if(!e)return;const pl=FC.mode==='player',v=FC.st.map(s=>pl?CHARS[s.ci].s:[TEAMS[s.team].att,TEAMS[s.team].mid,TEAMS[s.team].def]),L=pl?['Hız','Şut','Pas','Dripling','Defans','Fizik']:['Hücum','Orta saha','Savunma'],w=x=>clamp((x-(pl?25:60))/(pl?75:32)*100,4,100);
 const cols=FC.st.map(s=>glow(s.team));if(cdist(...cols)<70)cols[1]='#ffcc4d';
 if(!e.firstChild)e.innerHTML=L.map(l=>`<div><p><b></b><small>${l}</small><b></b></p><span><i><u></u></i><i><u></u></i></span></div>`).join('');
 [...e.children].forEach((d,i)=>{const b=d.querySelectorAll('b'),u=d.querySelectorAll('u');for(const p of[0,1]){b[p].textContent=v[p][i];b[p].classList.toggle('hi',v[p][i]>=v[1-p][i]);u[p].style.width=w(v[p][i])+'%';u[p].style.background=cols[p]}})}
/* orta sütun: maçın ayarları, geri dönmeden değişir */
const FSET={cm:()=>['Karakter',CMN[S.cm]],diff:()=>['Rakip',DIFF[S.diff].n],dur:()=>['Süre',S.dur+' dakika'],arena:()=>['Saha',ARENAS.find(a=>a.id===S.arena).name]};
function faceMid(){const k=['cm'];if(FC.sides[1].ai&&!FC.solo)k.push('diff');if(!FC.noDur)k.push('dur');k.push('arena');UI.querySelector('.fset').innerHTML=k.map(x=>{const[a,b]=FSET[x]();return`<button data-set="${x}" tabindex="-1"><small>${a}</small><b>${b}</b></button>`}).join('')}
function faceSet(k){const cyc=(a,v)=>a[(a.indexOf(v)+1)%a.length];if(k==='cm')S.cm=cyc(CMODES.map(m=>m[0]),S.cm);if(k==='diff')S.diff=(S.diff+1)%DIFF.length;if(k==='dur')S.dur=cyc([2,3,5,8],S.dur);if(k==='arena'){S.arena=cyc(ARENAS.map(a=>a.id),S.arena);if(G&&G.demo)G.cfg.arena=S.arena}saveS();sfx.uiMove();faceMid();faceDraw(0);faceDraw(1)}
function faceMove(p,d){const s=FC.st[p],T=TEAMS[s.team],W2=(a,v)=>a[(a.indexOf(v)+d+a.length)%a.length];
 if(s.row===0){s.team=LIGS[(LIGS.indexOf(T.lig)+d+LIGS.length)%LIGS.length].t[0]}else if(s.row===1){s.team=W2(T.lig.t,s.team)}else s.ci=W2(byOvr(s.team),s.ci);
 if(FC.mode==='player'&&s.row<2)s.ci=byOvr(s.team)[0];sfx.selectMove();faceDraw(p,d,s.row)}
function faceRnd(p){if(!faceMay(p))return;const s=FC.st[p];if(FC.mode==='player'){s.ci=pick(TOPS);s.team=CHARS[s.ci].team}else s.team=pick(RTEAMS).i;sfx.selectMove();faceDraw(p,1,1)}
function faceOk(p){const s=FC.st[p];if(FC.done||!faceMay(p))return;const o=FC.st[1-p];if(FC.mode==='player'&&!FC.solo&&o.ready&&o.ci===s.ci){toast('Bu oyuncu rakipte');sfx.uiMove();return}
 s.ready=true;sfx.selectConfirm();if(FC.solo||FC.st.every(x=>x.ready)){FC.done=true;const F1=FC;faceDraw(0);faceDraw(1);VS_T=setTimeout(()=>F1.onDone(F1.st.map(x=>F1.mode==='player'?x.ci:x.team)),520)}else{faceDraw(0);faceDraw(1)}}
function faceBack(p){if(FC.done)return;const r=p!=null?FC.st[p]:FC.st[1].ready?FC.st[1]:FC.st[0];if(r.ready){r.ready=false;sfx.uiMove();faceDraw(0);faceDraw(1)}else FC.onBack()}
function faceList(p){const f=FC,s=f.st[p];showPick({p,who:f.sides[p].name,mode:f.mode,start:f.mode==='player'?s.ci:s.team,onBack:()=>showFace(f),onPick:v=>{if(f.mode==='player'){s.ci=v;s.team=CHARS[v].team}else s.team=v;showFace(f)}})}
function faceKey(code){
 if(!FC||FC.done)return;const n=rowsN();if(code==='KeyR')return faceRnd(faceTurn());if(code==='ControlRight')return faceRnd(two()?1:faceTurn());
 for(const[k,p0]of[['p1',0],['p2',1]]){const m=S.keys[k],p=two()?p0:faceTurn();
  if((code===m.up||code===m.down)&&faceMay(p)){const s=FC.st[p];s.row=(s.row+(code===m.up?n-1:1))%n;sfx.uiMove();faceDraw(p);return}
  if((code===m.left||code===m.right)&&faceMay(p)){faceMove(p,code===m.left?-1:1);return}
  if(code===m.kick){if(FC.st[p].ready)return;faceOk(p);return}
  if(code===m.ab){faceBack(two()?p:null);return}}
}
/* küçük saha modları: iki tarafa birer oyuncu */
function showSelect({sides,solo=false,onDone,onBack,title}){
 const pv=(p,d)=>{const i=S.sel[p]?charById(S.sel[p]):null;return i!=null&&CHARS[i].g!=='K'?i:charById(d)};
 showFace({mode:'player',heading:title||(solo?'Antrenman':FLOW.pick==='pens'?'Penaltı atışı':FLOW.pick==='watch'?'İzle':'Maç'),noDur:solo||FLOW.pick==='pens'||FLOW.w==='pens',sides,solo,start:[pv(0,'kokcu'),pv(1,'osimhen')],onBack:()=>onBack&&onBack(),
  onDone:v=>{if(solo)v[1]=pick(TOPS.filter(i=>i!==v[0]));S.sel=v.map(i=>CHARS[i].id);saveS();onDone(v)}});
}
/* ======================= KARŞILAŞMA: orta çizgi iki formayı ayırır ======================= */
function vsScreen(sides,done,ms){
 $('game').classList.add('inVs');
 mount('vs',`<div class="vs2">${sides.map((s,p)=>`<div class="v v${p}">${s.cards?'':s.art}<div class="vt">${s.team!=null&&s.lu?crest(s.team,44):''}<div><h2>${esc(s.name)}</h2><p>${esc(s.sub)}</p></div></div>${s.cards?`<div class="vkc">${s.lu.map((i,k)=>`<span style="animation-delay:${260+k*110}ms">${kCard(i,9.4)}</span>`).join('')}</div>`:s.lu?`<ol>${s.lu.map(i=>`<li><b>${CHARS[i].ovr}</b><span>${esc(CHARS[i].name)}</span></li>`).join('')}</ol>`:''}</div>`).join('')}<div class="vm"><b>VS</b><span>${ARENAS.find(a=>a.id===S.arena).name}</span></div></div>`);
 sfx.vs();VS_T=setTimeout(done,ms);
}
function showVs(cfg,done){
 setTeamLooks(cfg.chars[0],cfg.mode==='train'?null:cfg.chars[1]);
 const nm=cfg.names||[cfg.ctrl[0]==='ai'?'Yapay zeka':'Oyuncu 1',cfg.ctrl[1]==='ai'?`Yapay zeka (${DIFF[cfg.diffT[1]].n})`:'Oyuncu 2'];
 vsScreen([0,1].map(p=>{if(p&&cfg.mode==='train')return{name:'Kaleci',sub:KQN[cfg.kq[1]],team:null,art:`<div class="vgoal">${GOALART}</div>`};const c=CHARS[cfg.chars[p]];return{name:c.name,sub:nm[p],team:c.team,art:pShirt(c.i,300)}}),done,1900);
}
function showVsTeams(cfg,done){
 setTeamLooks(null,null,cfg.teams);
 vsScreen([0,1].map(p=>{const t=cfg.teams[p],lu=cfg.lineups0[p];return{name:cfg.names[p],sub:`Kadro ${squadOvr(lu)}${foeBot(p,cfg)?'':`, diziliş ${cfg.tac0[p].f}`}`,team:t,art:t==null?pShirt(lu.slice().sort((a,b)=>CHARS[b].ovr-CHARS[a].ovr)[0],250):shirt(t,{size:250}),lu,cards:cfg.kart||cfg.draft}}),done,2800);
}
