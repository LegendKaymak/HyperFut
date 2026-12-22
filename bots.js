'use strict';
/* ======================= BOT BEYNİ ======================= */
// Her bot topun yolunu önceden hesaplar, topa kimin önce varacağını bilir ve şut / pas / çalım seçeneklerini puanlayıp en iyisini uygular.
const SKILL=[.3,.62,.88,1];
const PRED=new Map();let PRF=-1,PRG=null;
function predict(lag){ // topun önümüzdeki 72 karesi (duvar sekmeleriyle)
 if(PRF!==G.frame||PRG!==G){PRED.clear();PRF=G.frame;PRG=G}
 let P=PRED.get(lag);if(P)return P;const s=staleBall(lag),d=arena().bdamp||BDAMP;let{x,y,vx,vy}=s;P=[];
 for(let i=0;i<72+lag;i++){if(i>=lag)P.push(x,y);vx*=d;vy*=d;x+=vx;y+=vy;if(y<BR){y=BR;vy=-vy*.55}else if(y>H-BR){y=H-BR;vy=-vy*.55}if((x<BR||x>W-BR)&&(y<GY1||y>GY2)){x=x<BR?BR:W-BR;vx=-vx*.55}}
 PRED.set(lag,P);return P}
const paceOf=p=>2.42*(p.ps.spd||1)*spdF(p)*(p.ctrl==='ai'?p.aiSpd:1)*(p.turbo>0?p.turboMul:1)*(p.slow>0?p.slowMul:1);
const IC={t:0,x:0,y:0};
function meet(p,P,out){const v=Math.max(.3,paceOf(p)),rc=p.r+BR,n=P.length/2,fz=p.frozen||0;for(let t=0;t<n;t+=2){const dx=P[t*2]-p.x,dy=P[t*2+1]-p.y,d=Math.hypot(dx,dy),al=d>1?(dx*p.vx+dy*p.vy)/d:0;if(Math.max(0,d-rc)/v+(d>rc+6?(v-al)*2.2:0)+fz<=t){out.t=t;out.x=P[t*2];out.y=P[t*2+1];return out}}out.x=P[n*2-2];out.y=P[n*2-1];out.t=n+Math.max(0,Math.hypot(out.x-p.x,out.y-p.y)-rc)/v;return out}
const eta=(p,x,y)=>{const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy),v=Math.max(.3,paceOf(p));return Math.max(0,d-p.r-BR)/v+(d>1?(v-(dx*p.vx+dy*p.vy)/d)*2:0)};
/* takım başına: topa ilk ve ikinci varacak oyuncular (3 karede bir) */
const RACE=[{f:-9},{f:-9}];
function race(t){const R=RACE[t];if(R.g===G&&G.frame-R.f<3&&G.frame>=R.f)return R;const P=predict(0);let a=null,b=null,ta=1e9,tb=1e9;for(const p of plist()){if(p.team!==t||p.role!=='field')continue;let e=meet(p,P,IC).t;if(p===R.a)e-=4;if(e<ta){b=a;tb=ta;a=p;ta=e}else if(e<tb){b=p;tb=e}}R.f=G.frame;R.g=G;R.a=a;R.b=b;R.ta=ta;R.tb=tb;return R}
/* insan takım arkadaşı ne yapıyor? own: top onda, go: topa gidiyor, eta: varış süresi */
const HUM=[{},{}];
function human(t){const R=HUM[t];if(R.g===G&&R.f===G.frame)return R.h?R:null;if(R.g!==G){R.g=G;R.gf=-99;R.of=-99}R.f=G.frame;const h=R.h=plist().find(p=>p.team===t&&p.ctrl!=='ai'&&p.role==='field');if(!h)return null;
 const b=G.ball,m=meet(h,predict(0),{}),dx=m.x-h.x,dy=m.y-h.y,d=Math.hypot(dx,dy)||1,sp=Math.hypot(h.vx,h.vy),db=Math.hypot(b.x-h.x,b.y-h.y);R.eta=m.t;
 if(db<h.r+BR+16||(G.lastTouch===h&&db<74))R.of=G.frame;if(db<h.r+BR+30||(sp>.7&&(dx*h.vx+dy*h.vy)/(d*sp)>.6))R.gf=G.frame;
 R.own=G.frame-R.of<10;R.go=R.own||G.frame-R.gf<9;return R}
const fieldVal=(x,y,dir)=>{const u=clamp(dir===1?x/W:1-x/W,0,1),c=1-Math.abs(y-CY)/(H/2);return u*u*.9+u*.35+(u>.62?(u-.62)*c*1.5:0)};
const kickV=p=>KICK*(p.ps.kick||1)*(p.ch.kick||1)*(1+(FS-1)*.42)*(p.power>0?p.powerMul:1);
// topun arkasına dolanma maliyeti: 0 hazır, 1 tam ters tarafta
const turnC=(p,x,y,tx,ty)=>{const ax=x-p.x,ay=y-p.y,bx=tx-x,by=ty-y;return(1-(ax*bx+ay*by)/((Math.hypot(ax,ay)||1)*(Math.hypot(bx,by)||1)))*.5};
/* şut: kale çizgisinde 9 nokta, kaleci ve savunmacıların açığına göre */
function bestShot(p,x,y,foes,s){
 const gx=p.dir===1?W:0,dist=Math.hypot(gx-x,CY-y),v0=kickV(p),dm=1-(arena().bdamp||BDAMP),va=v0-dist*dm;if(va<1.1)return null;
 const nk=!foes.some(o=>o.role==='keeper');let best=null,bq=0;for(let i=0;i<9;i++){const ay=GY1+BR+5+(GW-2*BR-10)*i/8,L=Math.hypot(gx-x,ay-y),T=-Math.log(Math.max(.05,1-L*dm/v0))/dm;let q=1;
  for(const o of foes){const ux=(gx-x)/L,uy=(ay-y)/L,ox=o.x-x,oy=o.y-y,al=ox*ux+oy*uy;if(al<-6||al>L+14)continue;const la=Math.abs(ox*uy-oy*ux),tt=-Math.log(Math.max(.05,1-Math.max(0,al)*dm/v0))/dm,rc=o.r+BR+(o.role==='keeper'?1.15:.7)*Math.max(0,tt-(o.role==='keeper'?6:12));q*=la>rc?1:Math.max(.03,la/rc*.72)}
  const an=Math.abs(gx-x)/L;q*=(.35+.65*an)*clamp((va-.8)/2.6,nk?.8:.25,1)*(1-.45*turnC(p,x,y,gx,ay));if(q>bq){bq=q;best=ay}}
 return best==null?null:{q:bq*(.55+.45*s),y:best}}
/* pas: arkadaşın ayağına ya da önündeki boşluğa */
function bestPass(p,x,y,mates,foes,T,press){
 const v0=fieldVal(x,y,p.dir),mx=[360,520,760][T.pass],me=eta;let best=null,bs=-1e9;
 for(const m of mates){if(m===p||m.frozen>20)continue;for(const k of[0,70,140]){const hu=m.ctrl!=='ai',ld=hu?Math.min(22,Math.hypot(m.x-x,m.y-y)/8):12,call=hu&&m.callT&&G.frame-m.callT<60,px=clamp(m.x+m.vx*ld+p.dir*(hu?k*.6:k),26,W-26),py=clamp(m.y+m.vy*ld+(k?(CY-m.y)*.12:0),24,H-24),L=Math.hypot(px-x,py-y);if(L<80||L>mx)continue;
  const tb=L/4.4,tm=me(m,px,py);if(tm>tb+26)continue;let safe=1;for(const o of foes){const d=segDist(o,{x,y},{x:px,y:py}),al=Math.hypot(o.x-x,o.y-y),rc=o.r+BR+3+Math.min(al,L)*.075;if(d<rc){safe*=d/rc*.55;if(safe<.12)break}const te=me(o,px,py);if(te<Math.max(tb,tm)+4)safe*=.42}
  if(safe<(call?.1:.3))continue;const g=fieldVal(px,py,p.dir)-v0;let sc=g*[.8,1,1.2][T.pass]+safe*.34-L*[.00055,.0003,.00012][T.pass]+(press?.16:0)+(hu?.13+safe*.1:0);if(call)sc+=1.2;if(px*p.dir<x*p.dir-60&&!press)sc-=.12;sc-=turnC(p,x,y,px,py)*(press?.42:.2);if(sc>bs){bs=sc;best={m,x:px,y:py,L,sc}}}}
 return best}
/* çalım: 9 yön arasından boş ve ileri olan */
function bestRun(p,x,y,foes){let bx=x+p.dir*120,by=y,bs=-1e9;const v0=fieldVal(x,y,p.dir);for(let i=-4;i<=4;i++){const a=i*.36,px=x+Math.cos(a)*p.dir*125,py=y+Math.sin(a)*125;if(py<30||py>H-30)continue;let fr=1e9;for(const o of foes){if(o.role==='keeper'&&Math.abs(o.x-x)>220)continue;fr=Math.min(fr,segDist(o,{x,y},{x:px,y:py})+Math.max(0,(Math.hypot(o.x-x,o.y-y)-110)*.35))}
  const sc=(fieldVal(px,py,p.dir)-v0)*1.7+Math.min(fr,95)*.0052-Math.abs(i)*.012-turnC(p,x,y,px,py)*.3;if(sc>bs){bs=sc;bx=px;by=py}}return{x:bx,y:by,sc:bs}}
const TAC0={ment:2,press:1,pass:1,width:1};
// küçük sahada görev sabit değil: insan gerideyse arkadaşı ileri çıkar, insan ilerideyse arkayı toplar
function slotB(p){if(G.cfg.tac)return slotOf(p);const H1=human(p.team);let f=p.main;if(H1&&H1.h!==p){const u=(H1.h.x-(p.dir===1?0:W))*p.dir/W,v=(p.x-(p.dir===1?0:W))*p.dir/W;f=p.ai.fw=p.ai.fw?u<v+.12:u<v-.06}return f?{x:.8,y:.5,r:'F'}:{x:.24,y:.5,r:'D'}}
function decide(p,x,y,mates,foes,q,T,s,pre){
 const A=p.ai;if(G.frame<(A.dT||0)&&A.plan&&Math.hypot(A.px-x,A.py-y)<46&&(A.plan.k!=='pass'||A.plan.m.frozen<=0))return A.plan;
 A.dT=G.frame+(pre<62?7:12);A.px=x;A.py=y;const nz=()=>(rnd()-.5)*(1-s)*.5,sh=bestShot(p,x,y,foes,s),pa=mates.length>1?bestPass(p,x,y,mates,foes,T,pre<62):null,ru=bestRun(p,x,y,foes);
 let k={k:'run',x:ru.x,y:ru.y},v=ru.sc*.62+(pre>110?.12:pre<50?-.16:0)+nz();if(G.cfg.lineups)v+=(p.ch.s[3]-76)*.004;
 if(pa){const w=pa.sc+nz()+(G.cfg.lineups?(p.ch.s[2]-76)*.004:0);if(w>v){v=w;k={k:'pass',m:pa.m,x:pa.x,y:pa.y,L:pa.L}}}
 if(sh){const w=sh.q*[1,1.08,1.18,1.3,1.42][T.ment]+nz()*.6-.16;if(w>v||(sh.q>.5&&pre<60)){v=w;k={k:'shot',x:p.dir===1?W+8:-8,y:sh.y+(rnd()-.5)*q.err*420}}}
 // yanında pas verecek kimse yokken baskı altında topu kaleye doğru vur
 if(mates.length===1&&k.k==='run'&&(pre<(foes.some(o=>o.role==='keeper')?50:92)||G.phase==='kickoff')){const gx=p.dir===1?W:0,ax=x-p.x,ly=ax*p.dir>3?y+(y-p.y)*(gx-x)/ax:CY;k={k:'shot',hard:1,x:gx+p.dir*8,y:G.phase==='kickoff'&&sh?sh.y:clamp(ly,GY1+16,GY2-16)}}
 // kendi kalesi önünde sıkışınca uzaklaştır
 const u=p.dir===1?x/W:1-x/W;if(u<.24&&pre<48&&k.k!=='pass')k={k:'clear',x:x+p.dir*300,y:y<CY?y-150:y+150};
 return A.plan=k}
function brain(p){
 const q=p.q||DIFF[p.diff]||DIFF[1],T=G.cfg.tac?G.cfg.tac[p.team]:TAC0,s=SKILL[p.diff??1]??.62,t=p.team,rb=G.ball;p.aiSpd=q.spd;p.aim='';
 if(G.phase==='countdown'){steer(p,p.x,p.y);return}
 if(G.phase==='kickoff'&&(t!==G.kickTeam||(G.kicker&&G.cfg.lineups?p!==G.kicker:!p.main)||G.koT<38)){steer(p,p.x,p.y);return}
 if(G.phase==='kickoff'&&G.koM&&G.koM.team===t){const m=G.koM,r=attackBall(p,{x:rb.x,y:rb.y},m.x,m.y,true),a=aimTo(p,rb,m.x,m.y,26);steer(p,r.tx,r.ty);if(Math.hypot(rb.x-p.x,rb.y-p.y)<=p.r+BR+6&&(a.ok||G.koT>150)){p.aim='pass';p.kPow=clamp((a.ad*.0092+(m.ctrl!=='ai'?2.1:2.6))/KICK,.4,1.1);p.kickBuf=6;p.ai.rn=G.frame+95}return}
 const P=predict(q.re),mates=[],foes=[];for(const o of plist())if(o.team===t){if(o.role==='field')mates.push(o)}else foes.push(o);
 const mt=meet(p,P,{}),me=race(t),ot=race(1-t),x=clamp(mt.x,-10,W+10),y=clamp(mt.y,BR,H-BR),own=p.dir===1?0:W,goalX=W-own;
 const hm=human(t),hh=hm&&hm.h!==p?hm:null;
 // sıra kimde: insan topa gidiyorsa ve benden belirgin geç kalmıyorsa onun; gitmiyorsa ilk bot alır
 let fa=me.a;if(hh&&fa===hh.h&&!hh.go)fa=me.b;const mine=fa===p,hum=!!hh&&(hh.own||(hh.go&&hh.eta<mt.t+(hh.eta<ot.ta?9:3)));
 const first=(mine&&!hum)||G.phase==='kickoff',foeT=ot.ta,win=mt.t<=foeT+3,u=(x-own)*p.dir/W,poss=me.ta<=ot.ta+2;
 let pre=1e9,opp=null;for(const o of foes){if(o.role==='keeper')continue;const d=Math.hypot(o.x-x,o.y-y);if(d<pre){pre=d;opp=o}}
 const reach=Math.hypot(rb.x-p.x,rb.y-p.y)<=p.r+BR+6,ctx={gd:Math.abs(goalX-x),align:0,rl:Math.hypot(rb.x-p.x,rb.y-p.y),oppD:pre,myD:Math.hypot(rb.x-p.x,rb.y-p.y),opp,danger:u<.35&&!poss,chaser:first};
 let tx,ty,kick=false;
 if(first){
  if(win||G.phase==='kickoff'){
   const k=decide(p,x,y,mates,foes,q,T,s,Math.min(pre,foeT<10?40:999)),bp={x,y},r=attackBall(p,bp,k.x,k.y,true);tx=r.tx;ty=r.ty;ctx.align=r.align;ctx.rl=r.rl;
   if(reach&&k.k!=='run'){const a=aimTo(p,rb,k.x,k.y,k.k==='shot'?(k.hard?GW*.42:pre<60?GW*.27:Math.max(13,GW*.15))+(1-s)*20:k.k==='pass'?30+(1-s)*18:120);p.aim=k.k==='shot'?'shot':'pass';if(a.ok){kick=true;if(k.k==='pass'){p.kPow=clamp((a.ad*.0092+(k.m&&k.m.ctrl!=='ai'?2.1:2.7))/KICK,.4,1.15);p.ai.rn=G.frame+95}p.ai.dT=0}
    else if(pre<(mates.length===1?48:34)&&a.al>.55){kick=true;p.kPow=.8;p.ai.dT=0}}
  }else{ // rakip önce varıyor: kale tarafında kal, menzilde topu çel
   const dx=own-rb.x,dy=CY-rb.y,l=Math.hypot(dx,dy)||1,near=Math.hypot(rb.x-p.x,rb.y-p.y),side=((p.x-rb.x)*dx+(p.y-rb.y)*dy)/l,fast=near<(mates.length===1?150:74)*s+14;
   if(side>-p.r&&fast){const r=attackBall(p,{x,y},goalX,CY+(y-CY)*.35,true);tx=r.tx;ty=r.ty} // hız kesmeden topa gir
   else if(side>-4||near>150){const g=Math.min(40,near*.25);tx=x+dx/l*g;ty=y+dy/l*g}else{const px=-dy/l,py=dx/l,sd=Math.sign((p.x-rb.x)*px+(p.y-rb.y)*py)||1;tx=rb.x+dx/l*58+px*sd*34;ty=rb.y+dy/l*58+py*sd*34}
   if(reach&&(rb.x-p.x)*p.dir>-p.r*.35){kick=true;p.aim='pass'}}
 }else{
  const sl=slotB(p),wd=[.68,.84,1][T.width],mn=(T.ment-2)*.045,bx=rb.x+rb.vx*14,by=rb.y+rb.vy*14,prog=clamp((bx-own)*p.dir/W,0,1);
  let nx=.07+sl.x*.6+(prog-.4)*(sl.r==='D'?.44:.6)+mn+(poss?.09:-.05);nx=clamp(nx,.07,.92);if(sl.r==='D')nx=Math.min(nx,poss?.64:.5);if(poss&&sl.r==='F')nx=Math.max(nx,Math.min(.9,prog+.12));if(!poss&&sl.r!=='F')nx=Math.min(nx,Math.max(.09,prog-.05));
  tx=own+p.dir*nx*W;ty=CY+(sl.y-.5)*H*.92*wd+(by-CY)*(poss?.12:.32);
  if(poss){ // boş alan ara
   if(G.frame>=(p.ai.sT||0)){p.ai.sT=G.frame+14+p.slot*2;let bs=-1e9;for(const[ox,oy]of[[0,0],[0,85],[0,-85],[75,45],[75,-45],[-55,0],[35,130],[35,-130]]){const cx=clamp(tx+ox*p.dir,34,W-34),cy=clamp(ty+oy,28,H-28);let op=1e9,ln=1e9,mm=1e9;for(const o of foes){if(o.role!=='keeper')op=Math.min(op,Math.hypot(o.x-cx,o.y-cy));ln=Math.min(ln,segDist(o,rb,{x:cx,y:cy}))}for(const m of mates)if(m!==p)mm=Math.min(mm,Math.hypot(m.x-cx,m.y-cy));
     const sc=Math.min(op,130)*.9*s+Math.min(ln,48)*1.5*s+Math.min(mm,150)*.5+fieldVal(cx,cy,p.dir)*70-(Math.abs(ox)+Math.abs(oy))*.14;if(sc>bs){bs=sc;p.ai.ox=ox;p.ai.oy=oy}}}
   tx=clamp(tx+(p.ai.ox||0)*p.dir,34,W-34);ty=clamp(ty+(p.ai.oy||0),28,H-28)}
  else{const press=me.b===p&&(T.press===2||(T.press===1&&prog<.6)||prog<.3);
   if(press){ // ikinci savunmacı: top ile kale arasını kapat
    const dx=own-bx,dy=CY-by,l=Math.hypot(dx,dy)||1,k=T.press===2?52:84;tx=bx+dx/l*k;ty=by+dy/l*k}
   else{let bo=null,bd=230;for(const o of foes){if(o.role==='keeper'||o===ot.a)continue;let tk=false;for(const m of mates)if(m!==p&&m.ai.mk===o&&m!==me.a){tk=true;break}if(tk)continue;const d=Math.hypot(o.x-tx,o.y-ty);if(d<bd){bd=d;bo=o}}p.ai.mk=bo;
    if(bo&&(sl.r!=='F'||T.press===2)){const dx=own-bo.x,dy=CY-bo.y,l=Math.hypot(dx,dy)||1,bl=Math.hypot(rb.x-bo.x,rb.y-bo.y)||1,k=.35+.4*s;tx+=(bo.x+dx/l*26+(rb.x-bo.x)/bl*16-tx)*k;ty+=(bo.y+dy/l*26+(rb.y-bo.y)/bl*16-ty)*k}}}
  if(hh&&(hh.own||hum&&poss)){ // top insanda: pas alabileceği yere geç, yolunu kapatma
   const h=hh.h,far=Math.hypot(p.x-h.x,p.y-h.y);if(!G.cfg.tac||far<330||p.ai.rn>G.frame){
    if(G.frame>=(p.ai.hT||0)){p.ai.hT=G.frame+10;const fw=!G.cfg.tac?slotB(p).r==='F':sl.r!=='D',rn=p.ai.rn>G.frame,hs=Math.hypot(h.vx,h.vy);let bs=-1e9;
     for(let i=0;i<14;i++)for(const R0 of[135,215,300]){const an=i*Math.PI/7,cx=rb.x+Math.cos(an)*R0,cy=rb.y+Math.sin(an)*R0;if(cx<40||cx>W-40||cy<34||cy>H-34)continue;const ahead=(cx-rb.x)*p.dir;if(!rn&&!fw&&ahead>30)continue;
      let op=1e9,ln=1e9;for(const o of foes){if(o.role!=='keeper')op=Math.min(op,Math.hypot(o.x-cx,o.y-cy));ln=Math.min(ln,segDist(o,rb,{x:cx,y:cy}))}let mm=1e9;for(const m of mates)if(m!==p&&m!==h)mm=Math.min(mm,Math.hypot(m.x-cx,m.y-cy));
      const cone=hs>.8?((cx-h.x)*h.vx+(cy-h.y)*h.vy)/(R0*hs):0;let sc=Math.min(ln,55)*2.1+Math.min(op,120)*.85+Math.min(mm,130)*.4+fieldVal(cx,cy,p.dir)*(rn?210:fw?130:35)-Math.hypot(cx-p.x,cy-p.y)*.17-Math.abs(R0-(fw?215:150))*.12;if(cone>.93&&R0<220)sc-=60;if(G.cfg.tac)sc-=Math.hypot(cx-tx,cy-ty)*.12;if(sc>bs){bs=sc;p.ai.hx=cx;p.ai.hy=cy}}}
    if(p.ai.hx!=null){tx=p.ai.hx;ty=p.ai.hy}}
   const dh=Math.hypot(p.x-rb.x,p.y-rb.y);if(dh<78){tx+=(p.x-rb.x)/(dh||1)*60;ty+=(p.y-rb.y)/(dh||1)*60}}
  // önüne düşen topu kaçırma
  if(reach&&!(hh&&hh.own)){const a=(rb.x-p.x)*p.dir;if(a>0&&!poss){kick=true;p.aim='pass'}}}
 steer(p,tx,ty);if(kick)p.kickBuf=6;
 if(G.phase==='play'&&p.ch.active)aiAbility(p,ctx);
}
/* kaleci topu ayağına alınca boştaki arkadaşına oynar */
function keeperPlay(p){
 const b=G.ball;if(G.phase!=='play'||Math.hypot(b.vx,b.vy)>2.6)return false;const d=Math.hypot(b.x-p.x,b.y-p.y),gl=p.side<0?0:W,o=-p.side;if(d>70||(b.x-gl)*o>150)return false;
 const foes=foesOf(p).filter(z=>z.role==='field'),mates=plist().filter(m=>m.team===p.team);for(const f of foes)if(Math.hypot(f.x-b.x,f.y-b.y)<d+34)return false;
 if(G.frame>=(p.ai.dT||0)){p.ai.dT=G.frame+14;const pa=bestPass(p,b.x,b.y,mates,foes,TAC0,true);p.ai.kp=pa?{x:pa.x,y:pa.y,L:pa.L}:{x:gl+o*W*.55,y:b.y<CY?H*.14:H*.86,L:500}}
 const k=p.ai.kp,r=attackBall(p,b,k.x,k.y,true);p.aiSpd=Math.max(p.aiSpd,.85);steer(p,r.tx,r.ty);if(d<=p.r+BR+6&&aimTo(p,b,k.x,k.y,60).ok){p.kPow=clamp((k.L*.0092+2.8)/KICK,.6,1.2);p.aim='pass';p.kickBuf=4}return true}
