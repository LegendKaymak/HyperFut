'use strict';
/* ======================= BOT BEYNİ ======================= */
// Her bot topun yolunu önceden hesaplar, topa kimin önce varacağını bilir ve şut / pas / çalım seçeneklerini puanlayıp en iyisini uygular.
const SKILL=[.3,.62,.88,1];
const PRED=new Map(),PBUF=new Map();let PRF=-1,PRG=null;
function predict(lag){ // topun önümüzdeki 72 karesi (duvar sekmeleriyle)
 if(PRF!==G.frame||PRG!==G){PRED.clear();PRF=G.frame;PRG=G}
 let P=PRED.get(lag);if(P)return P;const s=staleBall(lag),d=arena().bdamp||BDAMP;let{x,y,vx,vy}=s,k=0;P=PBUF.get(lag);if(!P)PBUF.set(lag,P=new Float64Array(144));
 for(let i=0;i<72+lag;i++){if(i>=lag){P[k++]=x;P[k++]=y}vx*=d;vy*=d;x+=vx;y+=vy;if(y<BR){y=BR;vy=-vy*.55}else if(y>H-BR){y=H-BR;vy=-vy*.55}if((x<BR||x>W-BR)&&(y<GY1||y>GY2)){x=x<BR?BR:W-BR;vx=-vx*.55}}
 PRED.set(lag,P);return P}
const paceOf=p=>2.42*(p.ps.spd||1)*spdF(p)*(p.ctrl==='ai'?p.aiSpd:1)*(p.turbo>0?p.turboMul:1)*(p.slow>0?p.slowMul:1);
const IC={t:0,x:0,y:0};
function meet(p,P,out){const v=Math.max(.3,paceOf(p)),rc=p.r+BR,n=P.length/2,fz=p.frozen||0;for(let t=0;t<n;t+=2){const dx=P[t*2]-p.x,dy=P[t*2+1]-p.y,d=Math.hypot(dx,dy),al=d>1?(dx*p.vx+dy*p.vy)/d:0;if(Math.max(0,d-rc)/v+(d>rc+6?(v-al)*2.2:0)+fz<=t){out.t=t;out.x=P[t*2];out.y=P[t*2+1];return out}}out.x=P[n*2-2];out.y=P[n*2-1];out.t=n+Math.max(0,Math.hypot(out.x-p.x,out.y-p.y)-rc)/v;return out}
const eta=(p,x,y)=>{const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy),v=Math.max(.3,paceOf(p));return Math.max(0,d-p.r-BR)/v+(d>1?(v-(dx*p.vx+dy*p.vy)/d)*2:0)};
/* takım başına: topa ilk ve ikinci varacak oyuncular (3 karede bir) */
const IDL={g:null,n:0,f:0};
const RACE=[{f:-9},{f:-9}];
function race(t){const R=RACE[t];if(R.g===G&&G.frame-R.f<3&&G.frame>=R.f)return R;const P=predict(0);let a=null,b=null,ta=1e9,tb=1e9;for(const p of plist()){if(p.team!==t||p.role!=='field')continue;let e=meet(p,P,IC).t;if(p===R.a)e-=4;if(e<ta){b=a;tb=ta;a=p;ta=e}else if(e<tb){b=p;tb=e}}R.f=G.frame;R.g=G;R.a=a;R.b=b;R.ta=ta;R.tb=tb;return R}
/* insan takım arkadaşı ne yapıyor? own: top onda, go: topa gidiyor, eta: varış süresi */
const HUM=[{},{}];
function human(t){const R=HUM[t];if(R.g===G&&R.f===G.frame)return R.h?R:null;if(R.g!==G){R.g=G;R.gf=-99;R.of=-99}R.f=G.frame;const h=R.h=plist().find(p=>p.team===t&&p.ctrl!=='ai'&&p.role==='field');if(!h)return null;
 const b=G.ball,m=meet(h,predict(0),{}),dx=m.x-h.x,dy=m.y-h.y,d=Math.hypot(dx,dy)||1,sp=Math.hypot(h.vx,h.vy),db=Math.hypot(b.x-h.x,b.y-h.y);R.eta=m.t;
 if(db<h.r+BR+16||(G.lastTouch===h&&db<74))R.of=G.frame;if(db<h.r+BR+30||(sp>.7&&(dx*h.vx+dy*h.vy)/(d*sp)>.6))R.gf=G.frame;
 R.own=G.frame-R.of<10;R.go=R.own||G.frame-R.gf<9;return R}
const fieldVal=(x,y,dir)=>{const u=clamp(dir===1?x/W:1-x/W,0,1),c=1-Math.abs(y-CY)/(H/2);return u*u*.9+u*.35+(u>.62?(u-.62)*c*1.5:0)};
const kickV=p=>KICK*(p.ps.kick||1)*(p.ch.kick||1)*(1+(FK-1)*.42)*(p.power>0?p.powerMul:1);
// topun arkasına dolanma maliyeti: 0 hazır, 1 tam ters tarafta
const turnC=(p,x,y,tx,ty)=>{const ax=x-p.x,ay=y-p.y,bx=tx-x,by=ty-y;return(1-(ax*bx+ay*by)/((Math.hypot(ax,ay)||1)*(Math.hypot(bx,by)||1)))*.5};
// kaleyi görme açısı: 1 karşıdan yakın, 0 köşe dibinden
const angQ=(x,y,dir)=>{const gx=dir===1?W+4:-4,a=Math.atan2(GY2-y,Math.abs(gx-x)),b=Math.atan2(GY1-y,Math.abs(gx-x));return clamp((a-b)/.62,0,1)};
/* şut: kale çizgisinde 9 nokta, kaleci ve savunmacıların açığına göre */
function bestShot(p,x,y,foes,s){
 const gx=p.dir===1?W:0,dist=Math.hypot(gx-x,CY-y),v0=kickV(p),dm=1-(arena().bdamp||BDAMP),va=v0-dist*dm;if(va<1.1)return null;
 const nk=!foes.some(o=>o.role==='keeper');let best=null,bq=0;for(let i=0;i<9;i++){const ay=GY1+BR+5+(GW-2*BR-10)*i/8,L=Math.hypot(gx-x,ay-y),T=-Math.log(Math.max(.05,1-L*dm/v0))/dm;let q=1;
  for(const o of foes){const ux=(gx-x)/L,uy=(ay-y)/L,ox=o.x-x,oy=o.y-y,al=ox*ux+oy*uy;if(al<-6||al>L+14)continue;const la=Math.abs(ox*uy-oy*ux),tt=-Math.log(Math.max(.05,1-Math.max(0,al)*dm/v0))/dm,rc=o.r+BR+(o.role==='keeper'?1.15:.7)*Math.max(0,tt-(o.role==='keeper'?6:12));q*=la>rc?1:Math.max(.03,la/rc*.72)}
  const an=Math.abs(gx-x)/L;q*=(.35+.65*an)*clamp((va-.8)/2.6,nk?.8:.25,1)*(1-.45*turnC(p,x,y,gx,ay));if(q>bq){bq=q;best=ay}}
 return best==null?null:{q:bq*(.55+.45*s),y:best}}
/* vuruşu önceden oynat: topun izleyeceği yol, gole giriyorsa anı, yola ilk kimin yetişeceği */
const KPB=new Float64Array(156),KI={t:0,x:0,y:0},SR={};
function simKick(p,x,y,vx,vy,foes,mates){
 const d=arena().bdamp||BDAMP;let tg=1e9,kn=0;
 for(let i=0;i<78;i++){vx*=d;vy*=d;x+=vx;y+=vy;if(y<BR){y=BR;vy=Math.abs(vy)*.55}else if(y>H-BR){y=H-BR;vy=-Math.abs(vy)*.55}
  if(x<BR||x>W-BR){if(y>GY1+3&&y<GY2-3){if(x<0||x>W){tg=(x<CX)===(p.dir===1)?-1:i+1;KPB[kn++]=x;KPB[kn++]=y;break}}else{x=x<BR?BR:W-BR;vx=-vx*.55}}
  KPB[kn++]=x;KPB[kn++]=y}
 const KPT=KPB.subarray(0,kn);
 let tf=1e9,fx=x,fy=y,tm=1e9,mx=x,my=y,hu=false;
 for(const o of foes){const e=meet(o,KPT,KI),t=e.t-(o.role==='keeper'?2:0);if(t<tf){tf=t;fx=e.x;fy=e.y}}
 for(const m of mates){if(m.frozen>20)continue;const e=meet(m,KPT,KI),t=e.t+(m===p?12:0);if(t<tm){tm=t;mx=e.x;my=e.y;hu=m.ctrl!=='ai'}}
 SR.tg=tg;SR.hu=hu;SR.tf=tf;SR.fx=fx;SR.fy=fy;SR.tm=tm;SR.mx=mx;SR.my=my;return SR}
// yerin değeri: ilerisi iyi, ama asıl kaleyi gören yer; köşe dibi değersiz
const posV=(x,y,dir)=>{const u=clamp(dir===1?x/W:1-x/W,0,1);return u*.55+Math.min(1,angQ(x,y,dir)*1.6)*.9};
// sonucun değeri: gol > bizimkinin iyi yerde alması > rakibin uzakta alması
function kickEV(p,r){const dir=p.dir;if(r.tg<0)return-2;if(r.tg<1e8){const m=r.tf-r.tg;if(m>-2)return 1.3+Math.min(.4,(m+2)*.05)}
 const c=1/(1+Math.exp((r.tm-r.tf)/5)),gv=posV(r.mx,r.my,dir),lv=posV(r.fx,r.fy,-dir);return c*(.25+gv+(r.hu?.08:0))-(1-c)*(.12+lv*.9)}
/* topa değdiğin an en iyi vuruş: ayak içiyle çevrilebilen yönler ve iki sertlik denenir */
function bestKick(p,b,foes,mates,mx){const dx=b.x-p.x,dy=b.y-p.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,v0=KICK*(p.ps.kick||1)*(p.ch.kick||1);let bv=-1e9,o=null;const nz=(p.diff??1)<2?.55:0;
 for(let i=-3;i<=3;i++)for(const pw of[1,.66]){const a=mx*i/3,c=Math.cos(a),n=Math.sin(a),hx=ux*c-uy*n,hy=ux*n+uy*c,f=b.vx*hx+b.vy*hy,s=clamp(v0*pw-f*.7,v0*pw*.45,v0*pw*1.5),v=kickEV(p,simKick(p,b.x,b.y,b.vx+hx*s,b.vy+hy*s,foes,mates))-Math.abs(i)*.004+(nz?(rnd()-.5)*nz:0);if(v>bv){bv=v;o={x:b.x+hx*300,y:b.y+hy*300,pw,v}}}
 return o}
const passV=L=>clamp(L*.0095+3.1,KICK*.45,KICK*(FS>2?1.75:1.3)),passT=L=>-Math.log(Math.max(.06,1-L*.009/passV(L)))/.009;
/* pas: arkadaşın ayağına ya da önündeki boşluğa; usta botlar duvardan da oynar */
const TURN=[.4,.62,.85,1.05]; // ayak içiyle topu yana ne kadar çevirebilir (radyan)
const STURN=[0,.14,.26,.36];
const called=m=>m.ctrl!=='ai'&&m.callT&&G.frame-m.callT<100;
function lane(foes,x,y,px,py,off,L,tb,tm,me){let s=1;for(const o of foes){const d=segDist(o,{x,y},{x:px,y:py}),al=off+Math.hypot(o.x-x,o.y-y),rc=o.r+BR+2+Math.max(0,Math.min(al,L)-24)*.24;if(d<rc){const q=d/rc;s*=q*Math.sqrt(q)*.9;if(s<.03)break}if(me&&me(o,px,py)<Math.max(tb,tm)+4)s*=.42}return s}
/* duvar pası: topun duvara vuracağı nokta (sekmede dikey hız %55'e iner) */
function wallPt(x,y,px,py,top){const w=top?BR:H-BR,a=Math.abs(y-w),b=Math.abs(py-w);if(a<14)return null;const hx=x+(px-x)*a/(a+b/.55);if(hx<20||hx>W-20)return null;const l1=Math.hypot(hx-x,a),l2=Math.hypot(px-hx,b),sn=a/l1,r=Math.sqrt(1-sn*sn*.7);return{x:hx,y:w,l1,l2,r}}
function bestPass(p,x,y,mates,foes,T,press,s=.6){
 const v0=fieldVal(x,y,p.dir)+.2*angQ(x,y,p.dir),BG=FS>2,mx=BG?[620,900,1200][T.pass]:[360,520,760][T.pass],gw=BG?BP.gw:1,me=eta;const ux=p.dir===1?x/W:1-x/W,rk=ux<.33?.22:0;const pl=p.ai.plan&&p.ai.plan.k==='pass'?p.ai.plan:null,same=(m,wy)=>pl&&pl.m===m&&(pl.wall?pl.y:0)===wy?.22:0;let best=null,bs=-1e9; // kendi kalesine yakınken riske girmez
 for(const m of mates){if(m===p||m.frozen>20)continue;const hu=m.ctrl!=='ai',call=called(m),db=Math.hypot(m.x-x,m.y-y),bk=hu&&m.vx*p.dir>1&&m.x*p.dir>x*p.dir-20?.1:0;
  for(const k of hu&&m.vx*p.dir<1.1?[0]:BG?m.vx*p.dir>.7?[0,110,220,330]:[0,90]:[0,70,140]){const ld=hu?Math.min(24,db/8):12,px=clamp(m.x+m.vx*ld+p.dir*(hu?k*.6:k),26,W-26),py=clamp(m.y+m.vy*ld+(k?(CY-m.y)*.12:0),24,H-24),L=Math.hypot(px-x,py-y);if(L<(call?48:80)||L>mx*(call?1.35:1))continue;
   const tb=BG?passT(L):L/4.4,tm=me(m,px,py);if(tm<=tb+(call?44:26)){const safe=lane(foes,x,y,px,py,0,L,tb,tm,me);
    if(safe>=(call?.24+rk*.5:(press?.34:BG?BP.sf:.5)+rk)){const g=fieldVal(px,py,p.dir)+.2*angQ(px,py,p.dir)-v0;let sc=g*gw*[.8,1,1.2][T.pass]*(call?.6:1)+safe*(call?.6:.34)-L*[.00055,.0003,.00012][T.pass]/gw+(press?.16:-.05)+(BG?BP.pb:0)+(hu?.03+safe*.03:0)+bk;if(call)sc+=1.2;if(px*p.dir<x*p.dir-60&&!press)sc-=.12;sc-=turnC(p,x,y,px,py)*(press?.42:.2)*(call?.6:1)+same(m,0);if(sc>bs){bs=sc;best={m,x:px,y:py,L,sc}}}}
   if(s>=.88&&k<140)for(const top of[1,0]){const w=wallPt(x,y,px,py,top);if(!w)continue;const Lw=w.l1+w.l2/w.r;if(Lw>mx*.95||Lw<120)continue;const tw=Lw/4.2,tq=me(m,px,py);if(tq>tw+22)continue;const a=lane(foes,x,y,w.x,w.y,0,Lw,tw,tq),b=a>.3?lane(foes,w.x,w.y,px,py,w.l1,Lw,tw,tq,me):0,sf=a*b;if(sf<(call?.25:.62)+rk)continue;
    let sc=(fieldVal(px,py,p.dir)-v0)*[.8,1,1.2][T.pass]*(call?.6:1)+sf*(call?.6:.34)-Lw*.0004+(press?.16:0)+(hu?.03+sf*.03:0)+bk-.1;if(call)sc+=1.2;sc-=turnC(p,x,y,w.x,w.y)*(press?.42:.2)*(call?.6:1)+same(m,w.y);if(sc>bs){bs=sc;best={m,x:w.x,y:w.y,L:Lw*1.08,sc,wall:1}}}}}
 // önü kapalıysa duvarla ver-kaç: topu duvara vurup rakibin arkasından kendi alır
 if(s>=.88&&press&&G.phase==='play'&&Math.min(y,H-y)<H*.3&&ux>.33){const top=y<CY,px=clamp(x+p.dir*165,30,W-30),py=clamp(y,40,H-40),w=wallPt(x,y,px,py,top);if(w&&(px-x)*p.dir>90){const Lw=w.l1+w.l2/w.r,tm=me(p,px,py),a=lane(foes,x,y,w.x,w.y,0,Lw,40,40),b=a>.7?lane(foes,w.x,w.y,px,py,w.l1,Lw,40,40):0;let fo=1e9;for(const o of foes)fo=Math.min(fo,me(o,px,py));
   if(a*b>.7&&fo>tm+5){const sc=(fieldVal(px,py,p.dir)-v0)*1.1+.2-turnC(p,x,y,w.x,w.y)*.4;if(sc>bs){bs=sc;best={m:p,x:w.x,y:w.y,L:Lw*.8,sc,wall:1}}}}}
 return best}
/* çalım: 9 yön arasından boş ve ileri olan */
function bestRun(p,x,y,foes){const RL=FS>2?BP.rl:125,rw=FS>2?BP.rw:1.7;let bx=x+p.dir*120,by=y,bs=-1e9;const v0=fieldVal(x,y,p.dir)+.2*angQ(x,y,p.dir);const nd=(p.dir===1?x/W:1-x/W)>.8?8:4;for(let i=-nd;i<=nd;i++){const a=i*(nd>4?.3927:.36),px=x+Math.cos(a)*p.dir*RL,py=y+Math.sin(a)*RL;if(py<30||py>H-30||(nd>4&&(px<24||px>W-24)))continue;let fr=1e9;for(const o of foes){if(o.role==='keeper'&&Math.abs(o.x-x)>220)continue;fr=Math.min(fr,segDist(o,{x,y},{x:px,y:py})+Math.max(0,(Math.hypot(o.x-x,o.y-y)-110)*.35))}
  const sc=(fieldVal(px,py,p.dir)+.2*angQ(px,py,p.dir)-v0)*rw+Math.min(fr,95)*.0052-Math.abs(i)*.012-turnC(p,x,y,px,py)*.3;if(sc>bs){bs=sc;bx=px;by=py}}return{x:bx,y:by,sc:bs}}
const TAC0={ment:2,press:1,pass:1,width:1};
// küçük sahada görev sabit değil: insan gerideyse arkadaşı ileri çıkar, insan ilerideyse arkayı toplar
function slotB(p){if(G.cfg.tac)return slotOf(p);const H1=human(p.team);let f=p.main;if(H1&&H1.h!==p){const u=(H1.h.x-(p.dir===1?0:W))*p.dir/W,v=(p.x-(p.dir===1?0:W))*p.dir/W;f=p.ai.fw=p.ai.fw?u<v+.12:u<v-.06}return f?{x:.8,y:.5,r:'F'}:{x:.24,y:.5,r:'D'}}
function decide(p,x,y,mates,foes,q,T,s,pre){
 const A=p.ai,cl=mates.find(m=>m!==p&&called(m));if(cl&&A.cT!==cl.callT){A.cT=cl.callT;A.dT=0}if(G.frame<(A.dT||0)&&A.plan&&Math.hypot(A.px-x,A.py-y)<46&&(A.plan.k!=='pass'||A.plan.m.frozen<=0))return A.plan;
 A.dT=G.frame+(cl?5:pre<62?7:12);A.px=x;A.py=y;const nz=()=>(rnd()-.5)*(1-s)*.5,sh=bestShot(p,x,y,foes,s),pa=mates.length>1||s>=.88?bestPass(p,x,y,mates,foes,T,pre<62,s):null,ru=bestRun(p,x,y,foes);
 let k={k:'run',x:ru.x,y:ru.y},v=ru.sc*.62+(pre>110?.12:pre<50?(-.16):0)+(FS>2?BP.rb:0)+nz();if(G.cfg.lineups)v+=(p.ch.s[3]-76)*.004;
 if(pa){const w=pa.sc+nz()+(G.cfg.lineups?(p.ch.s[2]-76)*.004:0);if(w>v){v=w;k={k:'pass',m:pa.m,x:pa.x,y:pa.y,L:pa.L,wall:pa.wall,call:cl===pa.m&&!!cl}}}
 // pas istendi ama yol kapalı: topu yolun açıldığı yere sür
 if(cl&&k.k!=='pass'){let bs2=-1e9;for(let i=0;i<12;i++){const a=i*.5236,px=x+Math.cos(a)*85,py=y+Math.sin(a)*85;if(px<36||px>W-36||py<30||py>H-30)continue;const L=Math.hypot(cl.x-px,cl.y-py),sf=lane(foes,px,py,cl.x,cl.y,0,L,L/4.4,0);let fr=1e9;for(const o of foes)fr=Math.min(fr,segDist(o,{x,y},{x:px,y:py}));const sc=sf+Math.min(fr,70)*.009+(fieldVal(px,py,p.dir)-fieldVal(x,y,p.dir))*.5-turnC(p,x,y,px,py)*.35;if(sc>bs2){bs2=sc;k={k:'run',x:px,y:py}}}v=Math.max(v,ru.sc*.62)}
 if(sh){const w=sh.q*[1,1.08,1.18,1.3,1.42][T.ment]*1+nz()*.6-.05;if(w>v||(sh.q>.5&&pre<60&&!k.call)){v=w;k={k:'shot',x:p.dir===1?W+8:-8,y:sh.y+(rnd()-.5)*q.err*420}}}
 // yanında pas verecek kimse yokken baskı altında topu kaleye doğru vur
 if(mates.length===1&&k.k==='run'&&(pre<(foes.some(o=>o.role==='keeper')?50:92)||G.phase==='kickoff')){const gx=p.dir===1?W:0,ax=x-p.x,ly=ax*p.dir>3?y+(y-p.y)*(gx-x)/ax:CY;k={k:'shot',hard:1,x:gx+p.dir*8,y:G.phase==='kickoff'&&sh?sh.y:clamp(ly,GY1+16,GY2-16)}}
 // kendi kalesi önünde sıkışınca uzaklaştır
 const u=p.dir===1?x/W:1-x/W;if(u<.24&&pre<48&&k.k!=='pass')k={k:'clear',x:x+p.dir*300,y:y<CY?y-150:y+150};
 return A.plan=k}
const BP={gw:2.2,rw:3,rl:130,of:[170,260,350],pb:.12,sf:.6,rb:-.08,kd:36};
/* ----- 11v11: takım düzeni. Kimin kimi tutacağı, kimin topa yardıma geleceği ve kimin arkaya koşacağı takımca seçilir ----- */
const BT=[{f:-99},{f:-99}];
function bigPlan(t,poss,me,ot){
 const B=BT[t];if(B.g===G&&B.poss===poss&&G.frame>=B.f&&G.frame-B.f<9)return B;
 const b=G.ball,dir=t?-1:1,own=t?W:0,u=x=>(x-own)*dir/W,F=[],O=[];for(const o of plist())if(o.role==='field')(o.team===t?F:O).push(o);
 if(B.g!==G||B.poss!==poss)B.run=null;B.g=G;B.f=G.frame;B.poss=poss;B.mk=new Map();B.offer=[];
 const c=me.a;
 if(poss){
  // en yakın iki kişi top sahibine kısa pas açısı verir
  B.offer=F.filter(p=>p!==c&&p.ctrl==='ai').sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y)).slice(0,2);
  // savunmanın son adamı ve arkasındaki boşluk
  const L=O.map(o=>u(o.x)).sort((x,y)=>y-x);B.line=L[1]??.8;
  if(!B.run||G.frame>B.run.f||B.run.p===c){B.run=null;let bs=.12;if(c&&u(b.x)>.22)for(const p of F){if(p===c||p.ctrl!=='ai'||slotOf(p).r==='D'||B.offer[0]===p)continue;const a=u(p.x);if(a<u(b.x)-.04||a>.86)continue;let gap=1e9;const tx=own+dir*W*Math.min(.92,Math.max(B.line,a)+.1),ty=p.y+(CY-p.y)*.3;for(const o of O)gap=Math.min(gap,Math.hypot(o.x-tx,o.y-ty));const v=gap/420+(p.ch.s[0]-75)*.008-Math.abs(a-u(b.x)-.18)*.8;if(v>bs){bs=v;B.run={p,x:tx,y:ty,f:G.frame+85}}}}
 }else{
  // en tehlikeli rakipten başlayarak herkese bir adam
  const T=O.filter(o=>o!==ot.a).map(o=>({o,v:posV(o.x,o.y,-dir)+(1-Math.min(1,Math.hypot(o.x-b.x,o.y-b.y)/900))*.35})).sort((x,y)=>y.v-x.v),free=F.filter(p=>p!==me.a&&p!==me.b&&slotOf(p).r!=='F');
  for(const{o}of T){let q=null,bd=460;for(const p of free){const gs=(u(p.x)-u(o.x))*W,d=Math.hypot(o.x-p.x,o.y-p.y)+(gs>0?gs*.6:0)-(B.lm&&B.lm.get(p)===o?70:0);if(d<bd){bd=d;q=p}}if(q){B.mk.set(q,o);free.splice(free.indexOf(q),1)}}
  B.lm=B.mk}
 return B}
function bigPos(p,T,s,poss,me,ot,mates,foes,own){
 const rb=G.ball,sl=slotOf(p),B=bigPlan(p.team,poss,me,ot),wd=[.74,.88,1][T.width],mn=(T.ment-2)*.035,bx=rb.x+rb.vx*18,by=rb.y+rb.vy*18,g=clamp((bx-own)*p.dir/W,0,1),A=p.ai,wide=Math.abs(sl.y-.5)>.3;let nx,tx,ty;
 if(poss){
  if(B.run&&B.run.p===p)return[B.run.x,B.run.y];
  nx=sl.r==='D'?clamp(g-.17+(wide&&(sl.y-.5)*(by-CY)>0?.12:0)+mn,.12,.58):sl.r==='M'?clamp(g+(sl.x-.46)*.75+mn,.2,.84):clamp(Math.max(g+.14,Math.min(B.line-.01,g+.3))+mn*.5,.4,.9);
  tx=own+p.dir*nx*W;ty=CY+(sl.y-.5)*H*.95*wd+(by-CY)*(wide?.04:.16);
  if(sl.r==='F'&&g>.68)ty=CY+(ty-CY)*.62; // orta alana gir
  const of=B.offer.includes(p);
  if(G.frame>=(A.sT||0)||A.sP!==poss){A.sP=poss;A.sT=G.frame+12+p.slot;let bs=-1e9;const try1=(x,y,c)=>{const cx=clamp(x,40,W-40),cy=clamp(y,34,H-34);let op=1e9,ln=1e9,mm=1e9;for(const o of foes){if(o.role!=='keeper')op=Math.min(op,Math.hypot(o.x-cx,o.y-cy));ln=Math.min(ln,segDist(o,rb,{x:cx,y:cy}))}for(const m of mates)if(m!==p)mm=Math.min(mm,Math.hypot(m.x-cx,m.y-cy));
     const sc=Math.min(op,190)*.8+Math.min(ln,70)*1.5+Math.min(mm,230)*.45+(fieldVal(cx,cy,p.dir)+.25*angQ(cx,cy,p.dir))*(of?110:150)-c;if(sc>bs){bs=sc;A.ox=cx-tx;A.oy=cy-ty}};
    if(of)for(let i=0;i<12;i++)for(const R of BP.of){const a=i*.5236,x=rb.x+Math.cos(a)*R,y=rb.y+Math.sin(a)*R;try1(x,y,Math.hypot(x-p.x,y-p.y)*.24+Math.hypot(x-tx,y-ty)*.06+Math.abs(R-BP.of[1])*.12)}
    else for(const[a,b]of[[0,0],[0,140],[0,-140],[130,70],[130,-70],[-110,0],[60,230],[60,-230],[-90,150],[-90,-150]])try1(tx+a*p.dir,ty+b,(Math.abs(a)+Math.abs(b))*.13)}
  return[clamp(tx+(A.ox||0),40,W-40),clamp(ty+(A.oy||0),34,H-34)]}
 A.sP=false;
 // topsuz: dar ve kısa blok, topun olduğu yana kayar
 const hi=[-.03,0,.05][T.press];
 nx=sl.r==='D'?clamp(g-.15+hi+mn,.075,.44):sl.r==='M'?clamp(g-.05+(sl.x-.5)*.3+hi+mn,.13,.62):clamp(g+.07+mn,.32,.66);
 tx=own+p.dir*nx*W;ty=CY+(sl.y-.5)*H*.72*wd+(by-CY)*(sl.r==='D'?.36:.42);
 if(me.b===p&&(g<.72||T.press===2)){const dx=own-bx,dy=CY-by,l=Math.hypot(dx,dy)||1,k=T.press===2?70:g<.3?80:115;return[bx+dx/l*k,by+dy/l*k]}
 const o=B.mk.get(p);if(o){const dx=own-o.x,dy=CY-o.y,l=Math.hypot(dx,dy)||1,qx=rb.x-o.x,qy=rb.y-o.y,bl=Math.hypot(qx,qy)||1,ou=(o.x-own)*p.dir/W,k=clamp(1.12-ou*1.15,.3,.95)*(.6+.4*s),d=ou<.3?34:BP.kd;
  tx+=(o.x+o.vx*10+dx/l*d+qx/bl*d*.7-tx)*k;ty+=(o.y+o.vy*10+dy/l*d+qy/bl*d*.7-ty)*k}
 return[tx,ty]}
function brain(p){
 const q=p.q||DIFF[p.diff]||DIFF[1],T=G.cfg.tac?G.cfg.tac[p.team]:TAC0,s=SKILL[p.diff??1]??.62,t=p.team,rb=G.ball;p.aiSpd=q.spd;p.aim='';if(p.passT){p.passT=null;p.kickBuf=0}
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
   // gelen pası karşıla: topun yoluna gir, etrafından dolanma
   const bs=Math.hypot(rb.vx,rb.vy),cx=p.x-rb.x,cy=p.y-rb.y,cd=Math.hypot(cx,cy)||1,lt=G.lastTouch,rcv=bs>1.9&&lt&&lt.team===t&&lt!==p&&G.phase==='play'&&cd>p.r+BR+4&&(rb.vx*cx+rb.vy*cy)/(bs*cd)>.35;
   if(rcv&&r.align<.8){tx=x;ty=y}
   let gg=null;if(reach&&s>=.62&&G.phase==='play'&&ctx.gd<520&&G.frame%2===0&&!k.call){gg=bestKick(p,rb,foes,mates,TURN[p.diff??1]*.7);if(gg.v<1.3)gg=null}
   if(gg){kick=true;p.aim='shot';p.ai.dT=0;p.kPow=gg.pw;p.passT={x:gg.x,y:gg.y,mx:TURN[p.diff??1],f:G.frame,shot:1}}
   else if(k.k==='pass'){ // ayak içi pas: topun tam arkasına geçmeyi bekleme, açı yetiyorsa direkt topa git ve ver
    const mxT=k.call?Math.min(1.65,TURN[p.diff??1]+.85):TURN[p.diff??1],near=aimTo(p,rb,k.x,k.y,30),al=((x-p.x)*(k.x-x)+(y-p.y)*(k.y-y))/((Math.hypot(x-p.x,y-p.y)||1)*(Math.hypot(k.x-x,k.y-y)||1));
    if(al>Math.cos(mxT*.9)){const d=Math.hypot(x-p.x,y-p.y)||1;tx=x+(x-p.x)/d*22;ty=y+(y-p.y)/d*22}
    else if(!rcv){const f=Math.atan2(p.y-y,p.x-x),w=Math.atan2(y-k.y,x-k.x),df=Math.atan2(Math.sin(w-f),Math.cos(w-f)),n=Math.abs(df)>2.5&&p.ai.od?p.ai.od:Math.sign(df)||1,R=p.r+BR+9;p.ai.od=n;const go=f+n*Math.min(.95,Math.max(.25,Math.abs(df)-mxT*.8));tx=x+Math.cos(go)*R;ty=y+Math.sin(go)*R}
    if(reach){p.aim='pass';if(near.al>Math.cos(mxT)){kick=true;p.kPow=clamp((k.L*.0095+(k.m===p?1.4:k.m.ctrl!=='ai'?2.8:3.1))/KICK,.45,FS>2?1.75:1.3);p.passT={x:k.x,y:k.y,mx:mxT,f:G.frame};if(k.m!==p)p.ai.rn=G.frame+95;if(k.wall&&k.m)G.wallPass={f:G.frame,p,m:k.m};p.ai.dT=0}
     else if(pre<34&&near.al>.2){kick=true;p.kPow=.8;p.ai.dT=0;if(s>=.62){const g=bestKick(p,rb,foes,mates,TURN[p.diff??1]);p.kPow=g.pw;p.passT={x:g.x,y:g.y,mx:TURN[p.diff??1],f:G.frame};}}}}
   else if(reach&&k.k!=='run'){const a=aimTo(p,rb,k.x,k.y,k.k==='shot'?(k.hard?GW*.42:pre<60?GW*.27:Math.max(13,GW*.15))+(1-s)*20:120);p.aim=k.k==='shot'?'shot':'pass';const mS=k.k==='shot'&&G.phase==='play'?STURN[p.diff??1]:0;if(a.ok||(mS&&a.al>Math.cos(mS))){kick=true;p.ai.dT=0;if(k.k==='shot'&&G.cfg.cm!=='klasik')p.kPow=1+.05*(p.diff??1);if(mS)p.passT={x:k.x,y:k.y,mx:mS,f:G.frame,shot:1}}
    else if(pre<(mates.length===1?48:34)&&a.al>.55){kick=true;p.kPow=.8;p.ai.dT=0;if(s>=.62){p.aim='pass';const g=bestKick(p,rb,foes,mates,TURN[p.diff??1]);p.kPow=g.pw;p.passT={x:g.x,y:g.y,mx:TURN[p.diff??1],f:G.frame};}}}
   if(reach&&k.k==='run'&&pre<(mates.length===1?110:70)&&(rb.x-p.x)*p.dir>p.r*.5&&s>=.62&&G.frame>=(p.ai.kT||0)){const g=bestKick(p,rb,foes,mates,TURN[p.diff??1]);if(pre<45||g.v>posV(x,y,p.dir)+.25+.02){kick=true;p.aim='pass';p.ai.dT=0;p.kPow=g.pw;p.passT={x:g.x,y:g.y,mx:TURN[p.diff??1],f:G.frame};p.ai.kT=G.frame+24}}
  }else{ // rakip önce varıyor: kale tarafında kal, menzilde topu çel
   const dx=own-rb.x,dy=CY-rb.y,l=Math.hypot(dx,dy)||1,near=Math.hypot(rb.x-p.x,rb.y-p.y),side=((p.x-rb.x)*dx+(p.y-rb.y)*dy)/l,fast=near<(mates.length===1?150:74)*s+14;
   if(side>-p.r&&fast){const r=attackBall(p,{x,y},goalX,CY+(y-CY)*.35,true);tx=r.tx;ty=r.ty} // hız kesmeden topa gir
   else if(side>-4||near>150){const g=Math.min(40,near*.25);tx=x+dx/l*g;ty=y+dy/l*g}else{const px=-dy/l,py=dx/l,sd=Math.sign((p.x-rb.x)*px+(p.y-rb.y)*py)||1;tx=rb.x+dx/l*58+px*sd*34;ty=rb.y+dy/l*58+py*sd*34}
   if(reach&&(rb.x-p.x)*p.dir>-p.r*.35){kick=true;p.aim='pass';}}
 }else{
  const sl=slotB(p);if(FS>2)[tx,ty]=bigPos(p,T,s,poss,me,ot,mates,foes,own);else{const wd=[.68,.84,1][T.width],mn=(T.ment-2)*.045,bx=rb.x+rb.vx*14,by=rb.y+rb.vy*14,prog=clamp((bx-own)*p.dir/W,0,1);
  let nx=.07+sl.x*.6+(prog-.4)*(sl.r==='D'?.44:.6)+mn+(poss?.09:-.05);nx=clamp(nx,.07,.92);if(sl.r==='D')nx=Math.min(nx,poss?.64:.5);if(poss&&sl.r==='F')nx=Math.max(nx,Math.min(.9,prog+.12));if(!poss&&sl.r!=='F')nx=Math.min(nx,Math.max(.09,prog-.05));
  tx=own+p.dir*nx*W;ty=CY+(sl.y-.5)*H*.92*wd+(by-CY)*(poss?.12:.32);
  if(poss){ // boş alan ara
   if(G.frame>=(p.ai.sT||0)){p.ai.sT=G.frame+14+p.slot*2;let bs=-1e9;for(const[ox,oy]of[[0,0],[0,85],[0,-85],[75,45],[75,-45],[-55,0],[35,130],[35,-130]]){const cx=clamp(tx+ox*p.dir,34,W-34),cy=clamp(ty+oy,28,H-28);let op=1e9,ln=1e9,mm=1e9;for(const o of foes){if(o.role!=='keeper')op=Math.min(op,Math.hypot(o.x-cx,o.y-cy));ln=Math.min(ln,segDist(o,rb,{x:cx,y:cy}))}for(const m of mates)if(m!==p)mm=Math.min(mm,Math.hypot(m.x-cx,m.y-cy));
     const sc=Math.min(op,130)*.9*s+Math.min(ln,48)*1.5*s+Math.min(mm,150)*.5+(fieldVal(cx,cy,p.dir)+.2*angQ(cx,cy,p.dir))*70-(Math.abs(ox)+Math.abs(oy))*.14;if(sc>bs){bs=sc;p.ai.ox=ox;p.ai.oy=oy}}}
   tx=clamp(tx+(p.ai.ox||0)*p.dir,34,W-34);ty=clamp(ty+(p.ai.oy||0),28,H-28)}
  else{const press=me.b===p&&(T.press===2||(T.press===1&&prog<.6)||prog<.3);
   if(press){ // ikinci savunmacı: top ile kale arasını kapat
    const dx=own-bx,dy=CY-by,l=Math.hypot(dx,dy)||1,k=T.press===2?52:84;tx=bx+dx/l*k;ty=by+dy/l*k}
   else{let bo=null,bd=230;for(const o of foes){if(o.role==='keeper'||o===ot.a)continue;let tk=false;for(const m of mates)if(m!==p&&m.ai.mk===o&&m!==me.a){tk=true;break}if(tk)continue;const d=Math.hypot(o.x-tx,o.y-ty);if(d<bd){bd=d;bo=o}}p.ai.mk=bo;
    if(bo&&(sl.r!=='F'||T.press===2)){const dx=own-bo.x,dy=CY-bo.y,l=Math.hypot(dx,dy)||1,bl=Math.hypot(rb.x-bo.x,rb.y-bo.y)||1,k=.35+.4*s;tx+=(bo.x+dx/l*26+(rb.x-bo.x)/bl*16-tx)*k;ty+=(bo.y+dy/l*26+(rb.y-bo.y)/bl*16-ty)*k}}}}
  if(hh&&(hh.own||hum&&poss)){ // top insanda: pas alabileceği yere geç, yolunu kapatma
   const h=hh.h,far=Math.hypot(p.x-h.x,p.y-h.y);if(!G.cfg.tac||far<330||p.ai.rn>G.frame){
    if(G.frame>=(p.ai.hT||0)){p.ai.hT=G.frame+10;const fw=!G.cfg.tac?slotB(p).r==='F':sl.r!=='D',rn=p.ai.rn>G.frame,hs=Math.hypot(h.vx,h.vy);let bs=-1e9;
     for(let i=0;i<14;i++)for(const R0 of[135,215,300]){const an=i*Math.PI/7,cx=rb.x+Math.cos(an)*R0,cy=rb.y+Math.sin(an)*R0;if(cx<40||cx>W-40||cy<34||cy>H-34)continue;const ahead=(cx-rb.x)*p.dir;if(!rn&&!fw&&ahead>30)continue;
      let op=1e9,ln=1e9;for(const o of foes){if(o.role!=='keeper')op=Math.min(op,Math.hypot(o.x-cx,o.y-cy));ln=Math.min(ln,segDist(o,rb,{x:cx,y:cy}))}let mm=1e9;for(const m of mates)if(m!==p&&m!==h)mm=Math.min(mm,Math.hypot(m.x-cx,m.y-cy));
      const cone=hs>.8?((cx-h.x)*h.vx+(cy-h.y)*h.vy)/(R0*hs):0;let sc=Math.min(ln,55)*2.1+Math.min(op,120)*.85+Math.min(mm,130)*.4+fieldVal(cx,cy,p.dir)*(rn?210:fw?130:35)-Math.hypot(cx-p.x,cy-p.y)*.17-Math.abs(R0-(fw?215:150))*.12;if(cone>.93&&R0<220)sc-=60;if(G.cfg.tac)sc-=Math.hypot(cx-tx,cy-ty)*.12;if(sc>bs){bs=sc;p.ai.hx=cx;p.ai.hy=cy}}}
    if(p.ai.hx!=null){tx=p.ai.hx;ty=p.ai.hy}}
   const dh=Math.hypot(p.x-rb.x,p.y-rb.y);if(dh<78){tx+=(p.x-rb.x)/(dh||1)*60;ty+=(p.y-rb.y)/(dh||1)*60}}
  // önüne düşen topu kaçırma
  if(reach&&!(hh&&hh.own)){const a=(rb.x-p.x)*p.dir;if(a>0&&!poss){kick=true;p.aim='pass';if(s>=.62){const g=bestKick(p,rb,foes,mates,TURN[p.diff??1]);p.kPow=g.pw;p.passT={x:g.x,y:g.y,mx:TURN[p.diff??1],f:G.frame};}}}}
 // kilitlenme: top uzun süre kıpırdamadıysa her takımın en yakını dolanmayı bırakır, topa dümdüz girer
 if(G.phase==='play'){if(IDL.g!==G||G.frame<IDL.f){IDL.g=G;IDL.n=0;IDL.f=G.frame}if(G.frame!==IDL.f){IDL.f=G.frame;IDL.n=Math.abs(rb.vx)+Math.abs(rb.vy)<.16?IDL.n+1:0}
  if(IDL.n>70&&(me.a===p&&!hum)){const dx=rb.x-p.x,dy=rb.y-p.y,l=Math.hypot(dx,dy)||1,bad=dx*p.dir<0&&u<.4;p.passT=null;tx=rb.x+dx/l*30+(bad?-dy/l*16:0);ty=rb.y+dy/l*30+(bad?dx/l*16:0);kick=reach&&!bad;p.aim='';p.ai.dT=0}}
 steer(p,tx,ty);if(kick)p.kickBuf=6;
 if(G.phase==='play'&&p.ch.active)aiAbility(p,ctx);
}
/* kaleci topu ayağına alınca boştaki arkadaşına oynar */
function keeperPlay(p){
 const b=G.ball;if(G.phase!=='play'||Math.hypot(b.vx,b.vy)>2.6)return false;const d=Math.hypot(b.x-p.x,b.y-p.y),gl=p.side<0?0:W,o=-p.side;if(d>70||(b.x-gl)*o>150)return false;
 const foes=foesOf(p).filter(z=>z.role==='field'),mates=plist().filter(m=>m.team===p.team);for(const f of foes)if(Math.hypot(f.x-b.x,f.y-b.y)<d+34)return false;
 if(G.frame>=(p.ai.dT||0)){p.ai.dT=G.frame+14;const pa=bestPass(p,b.x,b.y,mates,foes,TAC0,true,.6);p.ai.kp=pa?{x:pa.x,y:pa.y,L:pa.L}:{x:gl+o*W*.55,y:b.y<CY?H*.14:H*.86,L:500}}
 const k=p.ai.kp,r=attackBall(p,b,k.x,k.y,true);p.aiSpd=Math.max(p.aiSpd,.85);steer(p,r.tx,r.ty);if(d<=p.r+BR+6&&aimTo(p,b,k.x,k.y,60).al>.62){p.passT={x:k.x,y:k.y,mx:.95,f:G.frame};p.kPow=clamp((k.L*.0092+2.8)/KICK,.6,1.2);p.aim='pass';p.kickBuf=4}return true}
