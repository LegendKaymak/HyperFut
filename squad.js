'use strict';
/* ======================= HYPERSTYLE ETKİLERİ ======================= */
const hl=(p,k)=>p.ch&&p.ch.hl?HM[p.ch.hl[k]||0]:0;
function spdF(p){let f=(p.ch.spd||1)*PACE;const s=hl(p,'si'),m=hl(p,'mo');if(s)f*=1+s*.045;if(m&&G.period%2===0)f*=1+m*.03;if(p.en<1)f*=1-(1-p.en)*.2;return f}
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
 if(p.role!=='field')return;const b=G.ball,gx=p.dir===1?W:0,sp=Math.hypot(b.vx,b.vy)||1,shot=b.vx*p.dir>1&&Math.abs(gx-b.x)<Math.max(650,W*.3)&&p.aim!=='pass'&&Math.abs(b.y+b.vy*(gx-b.x)/b.vx-CY)<GW*1.1;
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
const FORMS={1:['1'],2:['1-1','2-0'],3:['1-1-1','2-1','1-2'],4:['2-1-1','1-2-1','1-1-2','2-2'],5:['2-1-2','2-2-1','1-2-2','1-3-1','3-1-1'],10:['4-3-3','4-4-2','4-2-3-1','3-5-2','3-4-3','4-1-4-1','5-3-2']};
const LINEY=[,[.5],[.27,.73],[.14,.5,.86],[.1,.37,.63,.9],[.08,.29,.5,.71,.92]];
const SLOTC={};
function slotsOf(f){if(SLOTC[f])return SLOTC[f];const L=f.split('-').map(Number),o=[],n=L.length;L.forEach((k,i)=>{const x=n===1?.5:n===2?[.24,.74][i]:n===3?[.2,.49,.8][i]:[.2,.4,.62,.84][i];for(let j=0;j<k;j++)o.push({x,y:LINEY[k][j],r:n===1?'F':n===2?['D','F'][i]:i===0?'D':i===n-1?'F':'M'})});return SLOTC[f]=o}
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
const FSN={2:1,3:1,4:1.24,5:1.38,6:1.5,11:2.7};
function buildSquads(){
 const c=G.cfg;c.lineups=c.lineups0.map(l=>l.slice());c.bench=c.bench0.map(l=>l.slice());c.tac=c.tac0.map(t=>({...t}));G.speed=1;G.subs=[0,0];G.xg=[0,0];G.log=[];G.mom=[];G.off=[[],[]];
 for(const t of[0,1]){const human=c.ctrl[t]!=='ai',play=human&&!(c.td&&c.td[t]&&!c.join);
  c.lineups[t].forEach((ci,i)=>{const p=mkP(t,'ai',i?'field':'keeper',ci,true);p.slot=i-1;p.baseR*=i?1+(FK-1)*.4:1+(FK-1)*.1;squadSkill(p);G.players.push(p)});
  const f=G.players.filter(p=>p.team===t&&p.role==='field');const cap=f.find(p=>p.ci===c.cap?.[t])||f.slice().sort((a,b)=>slotOf(b).x-slotOf(a).x||b.ch.ovr-a.ch.ovr)[0];cap.main=true;if(play)cap.ctrl=c.ctrl[t]}
}
const slotOf=p=>slotsOf(G.cfg.tac[p.team].f)[p.slot]||{x:.5,y:.5,r:'M'};
function squadSkill(p){
 const c=G.cfg,d=c.ctrl[p.team]==='ai'?c.diffT[p.team]:Math.max(c.td&&c.td[p.team]&&!c.join?1:2,c.ctrl[1-p.team]==='ai'?c.diffT[1-p.team]:1),k=(CHARS[p.ci].ovr-78)/10;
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
function noteShot(p,gx){if(!G.xg)return;const b=G.ball,d=Math.hypot(gx-b.x,CY-b.y),a=Math.abs(CY-b.y)/(Math.abs(gx-b.x)+30),x=clamp(.66*Math.exp(-d/(205*FS))*(1-a*.25),.01,.7);G.xg[p.team]+=x;p.st.xg=(p.st.xg||0)+x;if(d<420)say(`${p.ch.name} vurdu`,p.team)}
function say(t,team){if(!G.log||G.demo)return;G.log.push({t,team,m:Math.min(120,Math.ceil(G.t/60))||1});if(G.log.length>40)G.log.shift()}
function rate(p){const s=p.st,w=G.score[p.team]-G.score[1-p.team];let r=6.3+s.g*1.1+s.a*.7+s.on*.15+s.sv*.25+s.tk*.08+clamp(w,-3,3)*.15;if(p.role==='keeper')r-=G.score[1-p.team]*.25;return clamp(r,3,10)}
/* ======================= TAKIM YAPAY ZEKASI ======================= */
function squadTick(){
 const c=G.cfg,b=G.ball,F=G.players;
 if(G.frame%6===0){
  // topa en yakına otomatik geçiş
  if(c.sw==='auto'&&G.phase==='play')for(const t of[0,1]){const u=F.find(p=>p.team===t&&p.main);if(!u||u.ctrl==='ai')continue;const o=race(t).a;if(o&&o!==u&&G.frame-(u.swT||0)>22&&Math.hypot(u.x-b.x,u.y-b.y)>Math.hypot(o.x-b.x,o.y-b.y)+30)setCtrl(t,o)}}
 if(G.phase==='play'){
  if(c.td){const k=.42/(c.dur*3600);for(const p of F){if(p.role==='keeper')continue;const t=c.tac[p.team],v=Math.hypot(p.vx,p.vy)/2.5;p.en=Math.max(.25,p.en-k*(.35+v*.9)*[.85,1,1.25][t.press]*(1-hl(p,'mo')*.25)*(1.35-p.ch.s[5]*.0045))}}
  if(Math.hypot(b.x-(G.jx??-99),b.y-(G.jy??-99))>32){G.jx=b.x;G.jy=b.y;G.jt=0}else if(++G.jt>200){G.jt=0;const a=Math.atan2(CY-b.y,CX-b.x);b.vx+=Math.cos(a)*4;b.vy+=Math.sin(a)*4}
  if(G.frame%300===0){const s=(b.x/W-.5)*2;G.mom.push(s);if(G.mom.length>60)G.mom.shift();if(c.td)for(const t of[0,1])if(c.ctrl[t]==='ai')aiManager(t)}}
}
function aiManager(t){
 const c=G.cfg,T=c.tac[t],m=G.t/60,df=G.score[t]-G.score[1-t];let w=2;if(m>30)w=df<0?3:2;if(m>65)w=df<0?4:df>1?1:df>0?1:3;if(TEAMS[c.teams[t]]&&TEAMS[c.teams[1-t]]&&TEAMS[c.teams[t]].ovr<TEAMS[c.teams[1-t]].ovr-5&&df>=0)w=Math.max(0,w-1);
 if(w!==T.ment){T.ment=w;if(!foeBot(t))say(`${TEAM[t].name}: anlayış ${TACS[0][2][w].toLocaleLowerCase('tr')}`,t)}T.press=w>2?2:w<2?0:1;
 if(m>55&&G.subs[t]<3){const p=G.players.filter(q=>q.team===t&&q.role==='field').sort((a,b)=>a.en-b.en)[0];if(p&&p.en<.66){const s=slotOf(p);let bi=-1,bv=-1e9;c.bench[t].forEach((ci,i)=>{if(CHARS[ci].g==='K')return;const v=CHARS[ci].ovr-slotFit(CHARS[ci],s);if(v>bv){bv=v;bi=i}});if(bi>=0&&bv>CHARS[p.ci].ovr-9)subIn(t,p,bi)}}
}
function setCh(p,ci){p.ci=ci;p.ch=chv(ci,G.cfg.cm);p.ps=p.role==='keeper'?{}:PASSIVES[p.ch.passive]||{};p.baseR=(p.role==='keeper'?KR:PR)*(p.ps.rad||1)*(1+(FK-1)*(p.role==="keeper"?.1:.4));p.baseM=2*(p.role==='keeper'?1.25:(p.ps.mass||1)*(p.ch.mass||1));p.cd=0;p.meter=0;squadSkill(p)}
function subIn(t,p,bi){const c=G.cfg,out=p.ci,ci=c.bench[t][bi];G.off[t].push({n:p.ch.name,r:rate(p),st:p.st});c.bench[t].splice(bi,1);c.lineups[t][p.slot+1]=ci;setCh(p,ci);p.en=1;p.st={g:0,a:0,sh:0,on:0,sv:0,hy:0,tk:0};G.subs[t]++;say(`Değişiklik: ${CHARS[ci].name} girdi, ${CHARS[out].name} çıktı`,t);return out}
function aimTo(p,b,tx,ty,wide){const rx=b.x-p.x,ry=b.y-p.y,rd=Math.hypot(rx,ry)||1,ax=tx-b.x,ay=ty-b.y,ad=Math.hypot(ax,ay)||1;return{rd,ad,ok:(rx*ax+ry*ay)/(rd*ad)>Math.cos(Math.atan(wide/Math.max(60,ad))),al:(rx*ax+ry*ay)/(rd*ad)}}
/* ======================= KAMERA ve SAHA ÜSTÜ YAZILAR ======================= */
const camMode=()=>S.cam||(TOUCH.on||FS>2?'takip':'genis');
// dev sahada kamera topu ve oynayan insanları birlikte kadraja alır, açıldıkça uzaklaşır
function bigCam(td){
 const b=G.ball,fr=G.phase==='replay'&&G.replay?recAt(G.replay.i):null,P=[fr?fr.b:[b.x,b.y]];if((!td||G.cfg.join)&&!fr)for(const p of G.players)if(p.ctrl!=='ai')P.push([p.x,p.y]);
 const X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),L=td?216:0,R=td&&G.cfg.td[1]?VW-216:VW,T=td?116:132,B=td?VH-76:VH;
 const z=clamp(Math.min((R-L)/(x1-x0+520),(B-T)/(y1-y0+330)),(td?.75:1.04)/FS,td?.56:tdOn()&&!hlOn()&&!G.cfg.join?.62:.82),fx=P.length===2?P[0][0]*.62+P[1][0]*.38:(x0+x1)/2,fy=P.length===2?P[0][1]*.62+P[1][1]*.38:(y0+y1)/2,q=z<.6?.5:1;
 // uzaklaşınca ikisi de kadrajda kalsın diye tam ortaya bakılır
 const cx=q<1?(x0+x1)/2:fx,cy=q<1?(y0+y1)/2:fy,pad=70*z,ax=R-(W+(TOUCH.on&&!td?176:70))*z,bx=L+pad,ay=B-(H+56)*z,by=T+26;
 return[z,ax>bx?(L+R-W*z)/2:clamp((L+R)/2-cx*z,ax,bx),ay>by?(T+B-H*z)/2:clamp((T+B)/2-cy*z,ay,by)]}
// taktik panelleri açıkken saha aralarına sığar
const tdView=()=>tdOn()&&!S.tdHide&&G.phase!=='replay';
function updVP(dt){
 let z=1/FS,x=FX,y=FY;if(FS>1&&(G.pens||G.phase==='pens')){VP.z=VP.tz=1;VP.x=VW-W-140;VP.y=410-CY;VP.f=0;return}
 const td=tdView(),hl=hlOn();
 if(td&&!G.demo){z=.86/FS;x=210;y=124}
 else if(FS>1&&!G.demo&&(hl||camMode()==='takip'&&!tdOn()&&G.cfg.ctrl.filter(c=>c!=='ai').length===1)){
  z=.98;let b=G.ball;const u=G.players.find(p=>p.main&&p.ctrl!=='ai');let fx=b.x,fy=b.y;if(G.phase==='replay'&&G.replay){const fr=recAt(G.replay.i);if(fr)[fx,fy]=fr.b}else if(u){fx=fx*.65+u.x*.35;fy=fy*.65+u.y*.35}
  x=clamp(VW/2-fx*z,VW-(W+70)*z,70*z);y=clamp(VH*.54-fy*z,VH-(H+46)*z,132)}
 if(FS>2&&!G.demo&&(td||hl||tdOn()||camMode()==='takip')){[z,x,y]=bigCam(td);const n=VP.f!==FS||VP.g!==G,d=Math.min(.05,dt||.016),k=n?1:1-Math.pow(.04,d);VP.f=FS;VP.g=G;VP.z+=(z-VP.z)*k;VP.tz=VP.z;VP.x+=(x-VP.x)*k;VP.y+=(y-VP.y)*k;return}
 VP.tz=z;const k=VP.f===FS&&VP.g===G?1-Math.pow(.002,Math.min(.05,dt||.016)):1;VP.f=FS;VP.g=G;VP.z=Math.abs(z-VP.z)<.002?z:VP.z+(z-VP.z)*k;VP.x+=(x-VP.x)*k;VP.y+=(y-VP.y)*k;
}
function drawTag(p,x,y,r,T){
 if(!G.cfg.lineups||G.demo)return;const u=Math.max(1,1.2/VP.z);ctx.save();ctx.translate(x,y);ctx.scale(u,u);const ry=r/u;ctx.textAlign='center';ctx.textBaseline='middle';
 if(p.role==='field'&&p.en<1&&G.cfg.td){const w=26;ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(-w/2,ry+17,w,3);ctx.fillStyle=p.en>.7?'#46ffa0':p.en>.5?'#ffcc4d':'#ff5449';ctx.fillRect(-w/2,ry+17,w*p.en,3)}
 {const me=p.ctrl!=='ai',q=VIEW.k*VP.z*u,im=sprite('ad'+p.ch.name+(me?1:0)+q.toFixed(2),110*q,18*q,g=>{g.scale(q,q);g.textAlign='center';g.textBaseline='middle';g.font='650 11.5px "HF","Arial Narrow",sans-serif';g.lineJoin='round';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.75)';g.strokeText(p.ch.name,55,9);g.fillStyle=me?'#ffcc4d':'#f5f7f6';g.fillText(p.ch.name,55,9)});ctx.drawImage(im,-55,ry+1,110,18)}
 if(p.ctrl!=='ai'){ctx.fillStyle=p.ctrl==='p2'?'#5ee0ff':'#ffcc4d';ctx.strokeStyle='#06101a';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-8,-ry-19);ctx.lineTo(8,-ry-19);ctx.lineTo(0,-ry-8);ctx.closePath();ctx.stroke();ctx.fill()}
 ctx.restore();
}
function cardSub(p){if(G.cfg.cm==='hyper'&&p.ch.hl){const k=CHARS[p.ci].hs.slice(0,2).map(([a,l])=>HS[a].n+' '+'I'.repeat(l)).join(', ');return k||'HyperStyle yok'}return TEAMS[CHARS[p.ci].team].name}
// teknik direktör modunda botun taktiği gizli kalır
const foeBot=(t,c=G.cfg)=>!!c.td&&!c.td[t]&&c.ctrl[t]==='ai';
function drawTeamHeads(){
 for(const t of[0,1]){const T=TEAM[t],r=t===1,x=r?800-12-246:12,c=G.cfg,X=v=>x+(r?246-v:v);rrect(ctx,x,8,246,44,8);ctx.fillStyle='#0d1310';ctx.fill();ctx.fillStyle=T.ui;ctx.fillRect(r?x+242:x,14,4,32);
  ctx.textAlign=r?'right':'left';ctx.fillStyle='#f4f8f5';ctx.font=F(700,20);ctx.fillText(fitText(c.names[t],r?118:160),X(r?88:14),foeBot(t)?31:23);ctx.fillStyle='#bccbc2';ctx.font=F(600,12.5);if(!foeBot(t))ctx.fillText(`${c.tac[t].f}, ${TACS[0][2][c.tac[t].ment]}`,X(r?88:14),41);
  ctx.textAlign=r?'left':'right';ctx.fillStyle='#8da397';ctx.font=F(700,11);ctx.fillText(c.ctrl[t]==='ai'?'Bot':c.join?'TD + P1':c.td[1]?'TD '+(t+1):'TD',X(236),23);ctx.fillText('xG '+G.xg[t].toFixed(2),X(236),41)}
}
