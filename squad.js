'use strict';
/* ======================= HYPERSTYLE ETKİLERİ ======================= */
const hl=(p,k)=>p.ch&&p.ch.hl?HM[p.ch.hl[k]||0]:0;
function spdF(p){let f=p.ch.spd||1;const s=hl(p,'si'),m=hl(p,'mo');if(s)f*=1+s*.045;if(m&&G.period%2===0)f*=1+m*.03;if(p.en<1)f*=1-(1-p.en)*.2;return f}
function accF(p){const k=hl(p,'ia');return k&&Math.hypot(p.vx,p.vy)<1.6?1+k*.35:1}
const drF=p=>(p.ps.drib||1)*(p.ch.drb||1)*(1+hl(p,'ca')*.6);
function hsR(p){const k=hl(p,'du');return k&&(p.dir===1?p.x<W*.4:p.x>W*.6)?1+k*.1:1}
function hsM(p){let m=1+hl(p,'ta')*.32;const b=hl(p,'bk');if(b&&G.lastTouch===p&&Math.hypot(G.ball.x-p.x,G.ball.y-p.y)<p.r+45)m*=1+b*.6;return m}
function hsTouch(p,o){if(!o||o.team!==p.team||p.role!=='field'||o.role!=='field')return;const k=Math.max(hl(p,'ti'),hl(o,'ti'));if(k)for(const q of[p,o])if(q.turbo<=0){q.turbo=Math.round(35+30*k);q.turboMul=1.1+.08*k}}
function hsTackle(ps,b){
 const o=G.lastTouch;if(!o||G.phase==='pens')return;
 for(const p of ps){if(p.team===o.team||p.role!=='field'||p.frozen>0||p.kickHeld)continue;
  const k=hl(p,'av'),df=G.cfg.lineups&&p.ch.s?Math.max(0,p.ch.s[4]-62)*.0014:0;if(!k&&!df)continue;
  const dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy);if(d<1||d>p.r+b.r+10+16*k)continue;const f=k*.075+df;b.vx+=dx/d*f;b.vy+=dy/d*f;if(k&&G.frame%14===0)ring(p.x,p.y,p.r+14,HS.av.c,.25,0,2)}
}
function hsKick(p,s){
 if(p.role!=='field')return;const b=G.ball,gx=p.dir===1?W:0,sp=Math.hypot(b.vx,b.vy)||1,shot=b.vx*p.dir>1&&Math.abs(gx-b.x)<650&&p.aim!=='pass'&&Math.abs(b.y+b.vy*(gx-b.x)/b.vx-CY)<GW*1.1;
 const pop=k=>{ring(b.x,b.y,34,HS[k].c,.35,0,3);if(p.ch.hl[k]>1)burst(b.x,b.y,HS[k].c,6*p.ch.hl[k],3,true)};
 if(shot||G.phase==='pens'){let k=hl(p,'ro');if(k){b.vx*=1+k*.13;b.vy*=1+k*.13;if(k>1)b.fire=50;pop('ro')}
  k=hl(p,'pl');if(k){const kp=plist().find(q=>q.role==='keeper'&&q.team!==p.team);b.homingT=Math.round(24*k);b.homR=.012+.008*k;b.homingDir=p.dir;b.homingY=CY+(kp&&kp.y>CY?-1:1)*GW*.36;pop('pl')}
  k=hl(p,'fa');if(k&&!b.spin&&!b.homingT){const c=b.vx*(CY-b.y)-b.vy*(gx-b.x);b.spin=Math.sign(c)*.022*k;b.curveFx=50;pop('fa')}
  return}
 const k=hl(p,'la');if(!k)return;let best=null,bc=Math.cos(.28+.14*k);
 for(const m of plist()){if(m===p||m.team!==p.team||m.role!=='field')continue;const tx=m.x+m.vx*14-b.x,ty=m.y+m.vy*14-b.y,d=Math.hypot(tx,ty);if(d<60||d>640)continue;const c=(tx*b.vx+ty*b.vy)/(d*sp);if(c>bc){bc=c;best=[tx/d,ty/d]}}
 if(best){const v=sp*(1+.07*k);b.vx=best[0]*v;b.vy=best[1]*v;pop('la')}
}
/* ======================= DİZİLİŞ ve KADRO ======================= */
const FORMS={1:['1'],2:['1-1','2-0'],3:['1-1-1','2-1','1-2'],4:['2-1-1','1-2-1','1-1-2','2-2'],5:['2-1-2','2-2-1','1-2-2','1-3-1','3-1-1']};
const SLOTC={};
function slotsOf(f){if(SLOTC[f])return SLOTC[f];const L=f.split('-').map(Number),o=[],n=L.length;L.forEach((k,i)=>{const x=n===1?.5:n===2?[.24,.74][i]:[.2,.49,.8][i];for(let j=0;j<k;j++)o.push({x,y:k===1?.5:k===2?[.27,.73][j]:[.14,.5,.86][j],r:n===1?'F':n===2?['D','F'][i]:['D','M','F'][i]})});return SLOTC[f]=o}
const TACS=[['ment','Anlayış',['Çok savunma','Savunma','Dengeli','Hücum','Tam hücum']],['press','Pres',['Düşük','Orta','Yüksek']],['pass','Pas',['Kısa','Karışık','Uzun']],['width','Genişlik',['Dar','Normal','Geniş']]];
const newTac=n=>({f:FORMS[n-1][0],ment:2,press:1,pass:1,width:1});
function slotFit(c,s){let v=0;const g=c.g,r=s.r;if(g!==r)v=g==='K'||r==='K'?60:(g==='M'||r==='M')?(c.alt.some(a=>POSG[a]===r)?1.5:5):13;const l=/^SL/.test(c.pos),rr=/^SĞ/.test(c.pos);if((l&&s.y>.6)||(rr&&s.y<.4))v+=1.5;if(s.y===.5&&(l||rr))v+=1;return v}
function autoPick(pool,f){ // [kaleci, ...dizilişteki sıra]
 const S1=slotsOf(f),left=pool.filter(i=>CHARS[i].g!=='K'),gk=pool.filter(i=>CHARS[i].g==='K').sort((a,b)=>CHARS[b].ovr-CHARS[a].ovr)[0],out=Array(S1.length);
 const ord=S1.map((s,i)=>i).sort((a,b)=>'FMD'.indexOf(S1[a].r)-'FMD'.indexOf(S1[b].r));
 for(const i of ord){let bi=0,bv=-1e9;left.forEach((c,j)=>{const v=CHARS[c].ovr-slotFit(CHARS[c],S1[i]);if(v>bv){bv=v;bi=j}});out[i]=left.splice(bi,1)[0]}
 return[gk,...out]}
const benchOf=(pool,lu)=>pool.filter(i=>!lu.includes(i)).sort((a,b)=>CHARS[b].ovr-CHARS[a].ovr);
const squadOvr=lu=>Math.round(lu.reduce((a,i)=>a+CHARS[i].ovr,0)/lu.length);
const FSN={2:1,3:1,4:1.24,5:1.38,6:1.5};
function buildSquads(){
 CHS[0]={d:1e9};CHS[1]={d:1e9};
 const c=G.cfg;c.lineups=c.lineups0.map(l=>l.slice());c.bench=c.bench0.map(l=>l.slice());c.tac=c.tac0.map(t=>({...t}));G.speed=1;G.subs=[0,0];G.xg=[0,0];G.log=[];G.mom=[];G.off=[[],[]];
 for(const t of[0,1]){const human=c.ctrl[t]!=='ai',play=human&&!(c.td&&c.td[t]&&!c.join);
  c.lineups[t].forEach((ci,i)=>{const p=mkP(t,'ai',i?'field':'keeper',ci,true);p.slot=i-1;p.baseR*=i?1+(FS-1)*.4:1+(FS-1)*.1;squadSkill(p);G.players.push(p)});
  const f=G.players.filter(p=>p.team===t&&p.role==='field');const cap=f.find(p=>p.ci===c.cap?.[t])||f.slice().sort((a,b)=>slotOf(b).x-slotOf(a).x||b.ch.ovr-a.ch.ovr)[0];cap.main=true;if(play)cap.ctrl=c.ctrl[t]}
}
const slotOf=p=>slotsOf(G.cfg.tac[p.team].f)[p.slot]||{x:.5,y:.5,r:'M'};
function squadSkill(p){
 const c=G.cfg,d=c.ctrl[p.team]==='ai'?c.diffT[p.team]:Math.max(1,c.ctrl[1-p.team]==='ai'?c.diffT[1-p.team]:1),k=(CHARS[p.ci].ovr-78)/10;
 if(p.role==='keeper'){const o=CHARS[p.ci].ovr;p.kq=clamp((o>=86?3:o>=82?2:1)+(d===0?-1:0),0,4);return}
 const q=DIFF[d];p.diff=d;p.q={re:Math.max(1,Math.round(q.re-k*2)),err:q.err*(1-k*.25),spd:q.spd,range:(q.range+(p.ch.s[1]-75)*4)*(1+(FS-1)*.85),ab:q.ab*.6};
}
function setCtrl(t,p){const o=G.players.find(q=>q.team===t&&q.main);if(!o||o===p)return;const c=o.ctrl;o.main=false;o.ctrl='ai';o.kickHeld=false;p.main=true;p.ctrl=c;p.kickLock=o.kickLock;p.kickHeld=false;p.swT=G.frame;p.cardA=o.cardA}
function squadPositions(team){
 for(const p of G.players){let x,y;if(p.role==='keeper'){x=24;y=CY}else{const s=slotOf(p);x=60+s.x*(W/2-CIRC-70);y=CY+(s.y-.5)*H*.8}
  if(p.team===1)x=W-x;Object.assign(p,{x,y,vx:0,vy:0,frozen:0,ghost:0,boost:0,magnet:0,kickBuf:0,mx:0,my:0,confuse:0,slow:0,turbo:0,grow:0,power:0,curve:0,homing:false,lava:false,kickBoost:0,noCd:0,kPow:1,aim:''})}
 const f=G.players.filter(p=>p.team===team&&p.role==='field'),k=G.cfg.sw==='fix'&&f.find(p=>p.main&&p.ctrl!=='ai')||f.sort((a,b)=>slotOf(b).x-slotOf(a).x||Math.abs(slotOf(a).y-.5)-Math.abs(slotOf(b).y-.5))[0];
 k.x=CX+(team?36:-36);k.y=CY;G.kicker=k;if(G.cfg.sw!=='fix')setCtrl(team,k);
}
function noteShot(p,gx){if(!G.xg)return;const b=G.ball,d=Math.hypot(gx-b.x,CY-b.y),a=Math.abs(CY-b.y)/(Math.abs(gx-b.x)+30),x=clamp(.66*Math.exp(-d/(205*FS))*(1-a*.25),.01,.7);G.xg[p.team]+=x;p.st.xg=(p.st.xg||0)+x;if(d<420)say(`${p.ch.name} vurdu!`,p.team)}
function say(t,team){if(!G.log||G.demo)return;G.log.push({t,team,m:Math.min(120,Math.ceil(G.t/60))||1});if(G.log.length>40)G.log.shift()}
function rate(p){const s=p.st,w=G.score[p.team]-G.score[1-p.team];let r=6.3+s.g*1.1+s.a*.7+s.on*.15+s.sv*.25+s.tk*.08+clamp(w,-3,3)*.15;if(p.role==='keeper')r-=G.score[1-p.team]*.25;return clamp(r,3,10)}
/* ======================= TAKIM YAPAY ZEKASI ======================= */
const CHS=[{d:1e9},{d:1e9}];
function squadTick(){
 const c=G.cfg,b=G.ball,F=G.players;
 if(G.frame%6===0){for(const t of[0,1]){const m=[],pr=[];for(const p of F)if(p.team===t&&p.role==='field'&&p.frozen<=0){const bx=b.x+b.vx*10,by=b.y+b.vy*10;m.push([Math.hypot(p.x-bx,p.y-by)-(p.ctrl!=='ai'?30:0)+(p===CHS[t].a?-12:0),p])}m.sort((x,y)=>x[0]-y[0]);CHS[t].a=m[0]&&m[0][1];CHS[t].b=m[1]&&m[1][1];CHS[t].d=m[0]?m[0][0]:1e9}
  // topa en yakına otomatik geçiş
  if(c.sw==='auto'&&G.phase==='play')for(const t of[0,1]){const u=F.find(p=>p.team===t&&p.main);if(!u||u.ctrl==='ai')continue;const o=CHS[t].a;if(o&&o!==u&&G.frame-(u.swT||0)>22&&Math.hypot(u.x-b.x,u.y-b.y)>Math.hypot(o.x-b.x,o.y-b.y)+34)setCtrl(t,o)}}
 if(G.phase==='play'){
  if(c.td){const k=.42/(c.dur*3600);for(const p of F){if(p.role==='keeper')continue;const t=c.tac[p.team],v=Math.hypot(p.vx,p.vy)/2.5;p.en=Math.max(.25,p.en-k*(.35+v*.9)*[.85,1,1.25][t.press]*(1-hl(p,'mo')*.25)*(1.35-p.ch.s[5]*.0045))}}
  if(Math.hypot(b.x-(G.jx??-99),b.y-(G.jy??-99))>32){G.jx=b.x;G.jy=b.y;G.jt=0}else if(++G.jt>200){G.jt=0;const a=Math.atan2(CY-b.y,CX-b.x);b.vx+=Math.cos(a)*4;b.vy+=Math.sin(a)*4}
  if(G.frame%300===0){const s=(b.x/W-.5)*2;G.mom.push(s);if(G.mom.length>60)G.mom.shift();if(c.td)for(const t of[0,1])if(c.ctrl[t]==='ai')aiManager(t)}}
}
function aiManager(t){
 const c=G.cfg,T=c.tac[t],m=G.t/60,df=G.score[t]-G.score[1-t];let w=2;if(m>30)w=df<0?3:2;if(m>65)w=df<0?4:df>1?1:df>0?1:3;if(TEAMS[c.teams[t]]&&TEAMS[c.teams[1-t]]&&TEAMS[c.teams[t]].ovr<TEAMS[c.teams[1-t]].ovr-5&&df>=0)w=Math.max(0,w-1);
 if(w!==T.ment){T.ment=w;say(`${TEAM[t].name}: anlayış ${TACS[0][2][w].toLocaleLowerCase('tr')}`,t)}T.press=w>2?2:w<2?0:1;
 if(m>55&&G.subs[t]<3){const p=G.players.filter(q=>q.team===t&&q.role==='field').sort((a,b)=>a.en-b.en)[0];if(p&&p.en<.66){const s=slotOf(p);let bi=-1,bv=-1e9;c.bench[t].forEach((ci,i)=>{if(CHARS[ci].g==='K')return;const v=CHARS[ci].ovr-slotFit(CHARS[ci],s);if(v>bv){bv=v;bi=i}});if(bi>=0&&bv>CHARS[p.ci].ovr-9)subIn(t,p,bi)}}
}
function setCh(p,ci){p.ci=ci;p.ch=chv(ci,G.cfg.cm);p.ps=p.role==='keeper'?{}:PASSIVES[p.ch.passive]||{};p.baseR=(p.role==='keeper'?KR:PR)*(p.ps.rad||1)*(1+(FS-1)*(p.role==="keeper"?.1:.4));p.baseM=2*(p.role==='keeper'?1.25:(p.ps.mass||1)*(p.ch.mass||1));p.cd=0;p.meter=0;squadSkill(p)}
function subIn(t,p,bi){const c=G.cfg,out=p.ci,ci=c.bench[t][bi];G.off[t].push({n:p.ch.name,r:rate(p),st:p.st});c.bench[t].splice(bi,1);c.lineups[t][p.slot+1]=ci;setCh(p,ci);p.en=1;p.st={g:0,a:0,sh:0,on:0,sv:0,hy:0,tk:0};G.subs[t]++;say(`Değişiklik: ${CHARS[ci].name} girdi, ${CHARS[out].name} çıktı`,t);return out}
function aimTo(p,b,tx,ty,wide){const rx=b.x-p.x,ry=b.y-p.y,rd=Math.hypot(rx,ry)||1,ax=tx-b.x,ay=ty-b.y,ad=Math.hypot(ax,ay)||1;return{rd,ad,ok:(rx*ax+ry*ay)/(rd*ad)>Math.cos(Math.atan(wide/Math.max(60,ad))),al:(rx*ax+ry*ay)/(rd*ad)}}
function bigPass(p,b,mates,foes,gd,oppD){
 if(G.phase!=='play'&&G.phase!=='kickoff')return null;
 if(G.frame<p.ai.passT){const m=p.ai.passTo;return m&&m.frozen<=0?m:null}
 p.ai.passT=G.frame+20;p.ai.passTo=null;p.ai.called=false;
 const cl=mates.find(m=>m!==p&&m.ctrl!=='ai'&&m.callT&&G.frame-m.callT<50);if(cl){p.ai.passTo=cl;p.ai.called=true;p.ai.passT=G.frame+45;cl.callT=0;return cl}
 const T=G.cfg.tac[p.team],mx=[300,430,640][T.pass],press=oppD<62;let best=null,bs=press?-10:gd<p.q.range*.8?165:70;
 if(!press&&G.phase==='play'&&rnd()<.3+(p.ch.s[3]-75)*.012)return null;
 for(const m of mates){if(m===p||m.frozen>0)continue;const adv=(m.x-b.x)*p.dir,d=Math.hypot(m.x-b.x,m.y-b.y);if(d<85||d>mx||adv<(press||G.phase==='kickoff'?-260:-40))continue;
  let open=1e9,mark=1e9;for(const o of foes){open=Math.min(open,segDist(o,b,m));mark=Math.min(mark,Math.hypot(o.x-m.x,o.y-m.y))}if(open<30||mark<38)continue;
  const sc=adv*[.5,.65,.95][T.pass]+Math.min(open,110)*.7+Math.min(mark,140)*.4-d*[.35,.2,.08][T.pass];if(sc>bs){bs=sc;best=m}}
 return p.ai.passTo=best}
function aiBig(p){
 const q=p.q||DIFF[1],T=G.cfg.tac[p.team],t=p.team;p.aiSpd=q.spd;p.aim='';
 if(G.frame%90===p.slot*7){p.ai.err=rnd()*2-1;if(rnd()<.3)p.ai.side=-p.ai.side}
 if(G.phase==='countdown'){steer(p,p.x,p.y);return}
 if(G.phase==='kickoff'&&(t!==G.kickTeam||p!==G.kicker||G.koT<40)){steer(p,p.x,p.y);return}
 const sb=staleBall(q.re),d0=Math.hypot(sb.x-p.x,sb.y-p.y),tt=Math.min(38,d0/3.1),f=(1-Math.pow(BDAMP,tt))/(1-BDAMP);
 const b={x:clamp(sb.x+sb.vx*f,-20,W+20),y:clamp(sb.y+sb.vy*f,BR,H-BR)},rb=G.ball,own=p.dir===1?0:W,enemy=W-own;
 const F=G.players,mates=[],foes=[];for(const o of F)if(o.team===t){if(o.role==='field')mates.push(o)}else foes.push(o);
 let oppD=1e9,opp=null;for(const o of foes){if(o.role==='keeper')continue;const d=Math.hypot(o.x-b.x,o.y-b.y);if(d<oppD){oppD=d;opp=o}}
 const myD=Math.hypot(b.x-p.x,b.y-p.y),gd=Math.abs(enemy-b.x),me=CHS[t],ot=CHS[1-t],first=me.a===p||G.phase==='kickoff',poss=me.d<ot.d+(G.touchTeam===t?25:-10),prog=(b.x-own)*p.dir/W;
 const ctx={gd,align:0,rl:myD,oppD,myD,opp,danger:prog<.35&&!poss,chaser:first};let tx,ty,kick=false;
 const human=mates.find(m=>m.ctrl!=='ai'),hold=human&&human!==p&&me.a===human;
 if(first&&!hold){
  if(oppD+20<myD&&prog<.7){const dx=own-b.x,dy=CY-b.y,l=Math.hypot(dx,dy)||1;tx=b.x+dx/l*(p.r+BR+10);ty=b.y+dy/l*(p.r+BR+10);if(myD<p.r+BR+9){kick=true;p.aim='pass'}}
  else{const m=bigPass(p,b,mates,foes,gd,oppD);
   if(m){const lead=clamp(Math.hypot(m.x-b.x,m.y-b.y)*.06,8,34),lx=clamp(m.x+m.vx*lead+p.dir*14,20,W-20),ly=clamp(m.y+m.vy*lead,20,H-20),r=attackBall(p,b,lx,ly,true);tx=r.tx;ty=r.ty;ctx.align=r.align;ctx.rl=r.rl;
    const a=aimTo(p,rb,lx,ly,p.ai.called?62:44);kick=a.rd<=p.r+BR+6&&a.ok;p.aim='pass';if(kick)p.kPow=clamp((a.ad*.0092+2.6)/KICK,.5,1.12)}
   else{const ek=foes.find(o=>o.role==='keeper');let ay=(ek?CY+(ek.y<CY?1:-1)*GW*.3:CY)+p.ai.err*q.err*gd*.8;const range=q.range*[.8,.9,1,1.1,1.25][T.ment],can=gd<range;
    // kaleye uzakken boşluğa sür
    let gx=enemy+p.dir*10,gy=ay;if(!can){gx=b.x+p.dir*260;gy=clamp(b.y+(CY-b.y)*.25+(opp&&oppD<140?(opp.y>b.y?-110:110):0),40,H-40)}
    const r=attackBall(p,b,gx,gy,can);tx=r.tx;ty=r.ty;ctx.align=r.align;ctx.rl=r.rl;
    const a=aimTo(p,rb,enemy+p.dir*10,ay,GW*.3),near=a.rd<=p.r+BR+6;if(near&&can&&a.ok){kick=true;p.aim='shot'}else if(near&&oppD<44&&a.al>.7&&prog<.45){kick=true;p.aim='pass'}}}
 }else{
  const s=slotOf(p),wd=[.68,.84,1][T.width],mn=(T.ment-2)*.045;
  const base=.07+s.x*.6,sh=(prog-.4)*(s.r==='D'?.42:s.r==='M'?.6:.55)+mn+(poss?.08:-.05);
  let nx=clamp(base+sh,.07,.92);if(s.r==='D')nx=Math.min(nx,poss?.62:.5);if(poss&&s.r==='F')nx=Math.max(nx,Math.min(.9,prog+.1));if(!poss&&s.r!=='F')nx=Math.min(nx,Math.max(.1,prog-.04));
  tx=own+p.dir*nx*W;ty=CY+(s.y-.5)*H*.92*wd+(b.y-CY)*(poss?.14:.3);
  if(!poss){
   const press=me.b===p&&(T.press===2||(T.press===1&&prog<.55)||prog<.28);
   if(press){const dx=own-b.x,dy=CY-b.y,l=Math.hypot(dx,dy)||1,k=T.press===2?16:46;tx=b.x+dx/l*k;ty=b.y+dy/l*k}
   else{let bo=null,bd=190;for(const o of foes){if(o.role==='keeper'||o===ot.a)continue;const d=Math.hypot(o.x-tx,o.y-ty);if(d<bd){bd=d;bo=o}}if(bo&&(s.r!=='F'||T.press===2)){tx+=(bo.x-p.dir*34-tx)*.42;ty+=(bo.y+(CY-bo.y)*.08-ty)*.42}}}
  else{ // topu taşıyana açı ver
   for(const o of foes)if(segDist(o,rb,{x:tx,y:ty})<34){ty+=(o.y>ty?-1:1)*55;break}
   if(Math.hypot(tx-b.x,ty-b.y)<95)ty+=(ty>b.y?1:-1)*80;ty=clamp(ty,26,H-26)}
  if(hold&&me.a===p){tx=p.x;ty=p.y}
 }
 steer(p,tx,ty);if(kick)p.kickBuf=6;
 if(G.phase==='play'&&p.ch.active)aiAbility(p,ctx);
}
/* ======================= KAMERA ve SAHA ÜSTÜ YAZILAR ======================= */
const camMode=()=>S.cam||(TOUCH.on?'takip':'genis');
function updVP(dt){
 if(G.demo){const hm=SCREEN==='home';VP.z=hm?.68:1;VP.x=hm?572:FX;VP.y=hm?186:FY;VP.g=null;return}
 let z=1/FS,x=FX,y=FY;if(FS>1&&(G.pens||G.phase==='pens')){VP.z=1;VP.x=VW-W-140;VP.y=410-CY;VP.f=0;return}
 const td=G.cfg.td&&G.cfg.td.some(Boolean)&&!(TOUCH.on&&G.cfg.join);
 if(td&&!G.demo){z=.86/FS;x=210;y=124}
 else if(FS>1&&!G.demo&&camMode()==='takip'&&G.cfg.ctrl.filter(c=>c!=='ai').length===1){
  z=.98;let b=G.ball;const u=G.players.find(p=>p.main&&p.ctrl!=='ai');let fx=b.x,fy=b.y;if(G.phase==='replay'&&G.replay){const fr=G.rec[Math.min(G.rec.length-1,Math.floor(G.replay.i))];if(fr)[fx,fy]=fr.b}else if(u){fx=fx*.65+u.x*.35;fy=fy*.65+u.y*.35}
  x=clamp(VW/2-fx*z,VW-(W+70)*z,70*z);y=clamp(VH*.54-fy*z,VH-(H+46)*z,132)}
 const k=VP.f===FS&&VP.g===G?1-Math.pow(.002,Math.min(.05,dt||.016)):1;VP.f=FS;VP.g=G;VP.z+=(z-VP.z)*k;VP.x+=(x-VP.x)*k;VP.y+=(y-VP.y)*k;
}
function drawTag(p,x,y,r,T){
 if(!G.cfg.lineups||G.demo)return;const u=Math.max(1,1.2/VP.z);ctx.save();ctx.translate(x,y);ctx.scale(u,u);const ry=r/u;ctx.textAlign='center';ctx.textBaseline='middle';
 if(p.role==='field'&&p.en<1&&G.cfg.td){const w=26;ctx.fillStyle='rgba(4,16,11,.7)';ctx.fillRect(-w/2,ry+17,w,3);ctx.fillStyle=p.en>.7?'#46ffa0':p.en>.5?'#ffd60a':'#ff5449';ctx.fillRect(-w/2,ry+17,w*p.en,3)}
 ctx.font='700 13.5px "SofiaXC","Arial Narrow",sans-serif';ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='rgba(4,10,16,.75)';ctx.strokeText(p.ch.name,0,ry+10);ctx.fillStyle=p.ctrl!=='ai'?'#ffd60a':'#f4f6ec';ctx.fillText(p.ch.name,0,ry+10);
 if(p.ctrl!=='ai'){ctx.fillStyle=p.ctrl==='p2'?'#5ee0ff':'#ffd60a';ctx.strokeStyle='#06101a';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-8,-ry-19);ctx.lineTo(8,-ry-19);ctx.lineTo(0,-ry-8);ctx.closePath();ctx.stroke();ctx.fill()}
 ctx.restore();
}
function cardSub(p){if(G.cfg.cm==='hyper'&&p.ch.hl){const k=CHARS[p.ci].hs.slice(0,2).map(([a,l])=>HS[a].n+' '+'I'.repeat(l)).join(' · ');return k||'HyperStyle yok'}return TEAMS[CHARS[p.ci].team].name}
function drawTeamHeads(){
 for(const t of[0,1]){const T=TEAM[t],r=t===1,x=r?800-12-246:12,c=G.cfg,X=v=>x+(r?246-v:v);rrect(ctx,x,8,246,44,8);ctx.fillStyle='#0b2a1d';ctx.fill();ctx.fillStyle=T.ui;ctx.fillRect(r?x+242:x,14,4,32);
  ctx.textAlign=r?'right':'left';ctx.fillStyle='#f4f6ec';ctx.font=F(700,20);ctx.fillText(fitText(c.names[t],160),X(14),23);ctx.fillStyle='#cfe3c6';ctx.font=F(600,12.5);ctx.fillText(`${c.tac[t].f}  ·  ${TACS[0][2][c.tac[t].ment]}`,X(14),41);
  ctx.textAlign=r?'left':'right';ctx.fillStyle='#a7c0ae';ctx.font=F(700,11);ctx.fillText(c.ctrl[t]==='ai'?'BOT':c.join?'TD + P1':c.td[1]?'TD '+(t+1):'TD',X(236),23);ctx.fillText('xG '+G.xg[t].toFixed(2),X(236),41)}
}
