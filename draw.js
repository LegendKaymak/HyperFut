'use strict';
/* ======================= ÇİZİM ======================= */
const cv=$('cv'),MAIN=cv.getContext('2d',{alpha:false});let ctx=MAIN; // ctx: o an çizilen yüzey (ekran ya da ara katman)
const mkCv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const QUAL={yuksek:{res:3,parts:1,cap:900},orta:{res:2,parts:.6,cap:500},dusuk:{res:1.25,parts:.35,cap:300}};
// otomatik kalite: çözünürlük kademeleri. Yenileme hızı menüde ölçülür, maçta yetişilemezse oyun durunca bir kademe iner
const RESL=[3,2.5,2.1,1.75,1.4,1.15];let resL=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches?1:0,resMin=0;
const qName=()=>S.quality==='auto'?resL<3?'yuksek':resL<5?'orta':'dusuk':S.quality,resNow=()=>S.quality==='auto'?RESL[resL]:QUAL[S.quality].res;
const VIEW={s:1,k:1};
// saha → ekran dönüşümü (1280x720 içinde)
const VP={z:1,x:FX,y:FY};
// dev sahada kamera sürekli uzaklaşıp yaklaşır: ara çizimler tek çözünürlükte tutulur
const zQ=()=>FS>2&&G&&!G.demo&&!G.pens&&G.phase!=='pens'&&(tdOn()||camMode()==='takip')?.82:VP.z;const sX=x=>VP.x+x*VP.z,sY=y=>VP.y+y*VP.z;
const snow=[];for(let i=0;i<120;i++)snow.push({x:rnd()*VW,y:rnd()*VH,v:rr(.4,1.2),s:rr(1,2.6)});
const rain=[];for(let i=0;i<220;i++)rain.push({x:rnd()*(VW+200),y:rnd()*VH,v:rr(9,15)});
// ara katmanlar: zemin, saha ve skor tabelası her karede yeniden çizilmez
const LAYR={p:{k:''},h:{k:'',n:0}},SPR=new Map();
function sprite(key,w,h,paint){let c=SPR.get(key);if(!c){if(SPR.size>260)SPR.clear();c=mkCv(w,h);paint(c.getContext('2d'));SPR.set(key,c)}return c}
let LAY='',LDT=0,LDQ='';addEventListener('resize',()=>{LDT=0});function layout(){
 // ekran boyutu yalnız değişince ya da saniyede birkaç kez okunur
 const q0=qName()+resNow();if(LAY&&q0===LDQ&&--LDT>0)return;LDT=24;LDQ=q0;const w=innerWidth,h=innerHeight,k0=w+'x'+h+q0+(devicePixelRatio||1);if(k0===LAY)return;const s=Math.min(w/VW,h/VH);LAY=k0;$('game').style.transform=`translate(-50%,-50%) scale(${s})`;VIEW.s=s;
 const dpr=Math.min(resNow(),devicePixelRatio||1,2560/(VW*s));const cw=Math.max(320,Math.round(VW*s*dpr)),ch=Math.max(180,Math.round(VH*s*dpr));
 if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}VIEW.k=cw/VW;SPR.clear();LAYR.p.k=LAYR.p.k0=LAYR.h.k='';if(UI.querySelector)paintDiscs();
}
addEventListener('resize',layout);
function jersey(c,num,x,y,r,col,dark){
 const t=String(num);c.save();c.textAlign='center';c.textBaseline='middle';c.font=`800 ${Math.round(r*(t.length>1?1.12:1.3))}px "HF","Arial Narrow",sans-serif`;
 c.lineJoin='round';c.lineWidth=Math.max(1.5,r*.16);c.strokeStyle=dark;c.strokeText(t,x,y+r*.06);c.fillStyle=col;c.fillText(t,x,y+r*.06);c.restore();
}
function drawDisc(c,x,y,r,ch,col,opts={}){
 if(c!==MAIN)return paintDisc(c,x,y,r,ch,col,opts);
 const T=col||ch,q=VIEW.k*zQ()*(G&&G.cam.zoom>1?1.1:1),R=Math.round(r*4)/4,s=R*2.9,k=[ch.icon?1:0,T.color,T.c2,T.pat,ch.num,opts.ring||'',opts.kick?1:0,R,q.toFixed(2)].join('|'),im=sprite(k,s*q,s*q,g=>{g.scale(q,q);paintDisc(g,s/2,s/2,R,ch,col,opts)});c.drawImage(im,x-s/2,y-s/2,s,s)}
function paintDisc(c,x,y,r,ch,col,opts={}){
 const T=col||ch;c.save();
 {const z=c.createRadialGradient(x+r*.08,y+r*.16,r*.6,x+r*.08,y+r*.16,r*1.32);z.addColorStop(0,'rgba(0,0,0,.6)');z.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=z;c.beginPath();c.arc(x+r*.08,y+r*.16,r*1.32,0,6.283);c.fill()}
 const g=c.createRadialGradient(x-r*.4,y-r*.45,r*.1,x,y,r);g.addColorStop(0,shade(T.color,.22));g.addColorStop(.6,T.color);g.addColorStop(1,shade(T.color,-.22));
 c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,6.283);c.fill();
 if(T.pat&&!opts.ring){c.save();c.clip();kitPaint(c,T.pat,x-r,y-r,r*2,T.c2);c.restore()}
 {const z=c.createLinearGradient(x-r*.6,y-r,x+r*.6,y+r);z.addColorStop(0,'rgba(255,255,255,.34)');z.addColorStop(.42,'rgba(255,255,255,0)');z.addColorStop(.62,'rgba(0,0,0,0)');z.addColorStop(1,'rgba(0,0,0,.38)');c.fillStyle=z;c.beginPath();c.arc(x,y,r,0,6.283);c.fill()}
 c.beginPath();c.arc(x,y,r+r*.03,0,6.283);c.lineWidth=r*.12;c.strokeStyle='rgba(4,8,6,.62)';c.stroke();c.beginPath();c.arc(x,y,r-r*.05,0,6.283);c.lineWidth=opts.kick?r*.22:r*.12;c.strokeStyle=opts.kick?'#ffffff':ch.icon?'#f0cf7e':'rgba(255,255,255,.82)';c.stroke();
 if(opts.ring){c.strokeStyle=opts.ring;c.lineWidth=r*.12;c.beginPath();c.arc(x,y,r*.8,0,6.283);c.stroke()}
 const lt=lum(T.color)>.62;jersey(c,ch.num??'',x,y,r,lt?'#151a24':'#ffffff',T.pat?T.color:lt?'rgba(255,255,255,.55)':'rgba(0,0,0,.45)');
 c.restore();
}
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function arena(){return ARENAS.find(a=>a.id===(G?G.cfg.arena:S.arena))||ARENAS[0]}
// zemin düz renk; tribün, pano ve saha tek ara katmanda bir kez çizilir
const RIM=176;
const edgeCol=A=>A.crowd&&A.id!=='gunduz'&&A.id!=='plaj'?'#000000':A.bg[1];let EDG='';
function drawBackground(){const e=edgeCol(arena());if(e!==EDG){EDG=e;document.body.style.backgroundColor=e}ctx.fillStyle=e;ctx.fillRect(0,0,VW,VH)}
const ringPath=(c,d)=>rrect(c,-MARGIN-d,-MARGIN-d,W+2*(MARGIN+d),H+2*(MARGIN+d),22+d);
function paintStand(A){
 const day=A.id==='gunduz'||A.id==='plaj',x0=-RIM,y0=-RIM,w=W+2*RIM,h=H+2*RIM;ctx.fillStyle=A.bg[1];ctx.fillRect(x0,y0,w,h);
 const g=ctx.createRadialGradient(CX,CY,W*.3,CX,CY,W*.72);g.addColorStop(0,A.bg[0]);g.addColorStop(1,A.bg[1]);ctx.fillStyle=g;ctx.fillRect(x0,y0,w,h);
 if(!A.crowd){const m=ctx.createLinearGradient(x0,0,x0+w,0);m.addColorStop(0,A.bg[1]);m.addColorStop(.14,A.bg[1]+'00');m.addColorStop(.86,A.bg[1]+'00');m.addColorStop(1,A.bg[1]);ctx.fillStyle=m;ctx.fillRect(x0,y0,w,h);return}
 // basamaklar, dıştan içe
 for(let i=15;i>=0;i--){const d=18+i*9+(i>6?9:0);ringPath(ctx,d+9);ctx.fillStyle=day?(i%2?'#2c4657':'#335064'):(i%2?'#0b130f':'#0e1813');ctx.fill()}
 ringPath(ctx,18+7*9+9);ctx.strokeStyle=day?'rgba(255,255,255,.4)':'rgba(170,255,205,.3)';ctx.lineWidth=1.5;ctx.stroke();
 let q=11;const R=()=>(q=(q*48271)%2147483647)/2147483647;
 for(let i=0;i<16;i++){const d=22+i*9+(i>6?9:0),r=22+d,L=W+2*(MARGIN+d),Hh=H+2*(MARGIN+d),a=L-2*r,b=Hh-2*r,arc=r*1.5708,P=2*(a+b)+4*arc,fade=(day?.95:.86)*(1-i*.042);
  for(let s=(i%2)*4;s<P;s+=8.2){if(R()<.13)continue;let u=s,x,y,al;
   // kenar boyunca ilerle: üst, sağ üst köşe, sağ, ...
   const seg=(n)=>{if(u<n)return true;u-=n;return false};const L0=-MARGIN-d,T0=-MARGIN-d,cor=(cx,cy,st)=>{const t=st+u/r;x=cx+Math.cos(t)*r;y=cy+Math.sin(t)*r;al=(u/r)%.3926<9/r};
   if(seg(a)){x=L0+r+u;y=T0;al=(x+2000)%104<9}else if(seg(arc))cor(L0+L-r,T0+r,-1.5708);else if(seg(b)){x=L0+L;y=T0+r+u;al=(y+2000)%104<9}else if(seg(arc))cor(L0+L-r,T0+Hh-r,0);else if(seg(a)){x=L0+L-r-u;y=T0+Hh;al=(x+2000)%104<9}else if(seg(arc))cor(L0+r,T0+Hh-r,1.5708);else if(seg(b)){x=L0;y=T0+Hh-r-u;al=(y+2000)%104<9}else cor(L0+r,T0+r,3.1416);
   if(al)continue;const t=R()<.56?(x<CX?0:1):2;ctx.globalAlpha=fade*(.4+R()*.6);ctx.fillStyle=t===2?(R()<.3?'#e6efe9':day?'#7d96a5':'#39473f'):TEAM[t].ui;ctx.beginPath();ctx.arc(x+R()*1.4-.7,y+R()*1.4-.7,2.7,0,6.283);ctx.fill();
   ctx.globalAlpha*=.5;ctx.fillStyle='#000';ctx.beginPath();ctx.arc(x+.8,y+1.5,1.9,0,3.1416);ctx.fill()}}
 ctx.globalAlpha=1;
 if(!day){for(const[a,b]of[[-60,-60],[W+60,-60],[-60,H+60],[W+60,H+60]]){const z=ctx.createRadialGradient(a,b,0,a,b,300);z.addColorStop(0,'rgba(225,255,238,.3)');z.addColorStop(1,'rgba(225,255,238,0)');ctx.fillStyle=z;ctx.fillRect(a-300,b-300,600,600)}}
 // dışa doğru karanlığa karışır
 const e=edgeCol(A),m=(X0,Y0,X1,Y1)=>{const z=ctx.createLinearGradient(X0,Y0,X1,Y1);z.addColorStop(0,e);z.addColorStop(1,e+'00');ctx.fillStyle=z;ctx.fillRect(Math.min(X0,X1)||(X0===X1?x0:0),Math.min(Y0,Y1)||(Y0===Y1?y0:0),X0===X1?w:Math.abs(X1-X0),Y0===Y1?h:Math.abs(Y1-Y0))};for(const[a,b]of[[x0,1],[x0+w,-1]]){ctx.fillStyle=e;ctx.fillRect(b>0?a:a-36,y0,36,h);m(a+b*36,0,a+b*150,0)}m(0,y0,0,y0+90);m(0,y0+h,0,y0+h-90);
 ringPath(ctx,17);ctx.fillStyle='#050907';ctx.fill()}
// reklam panoları: yazı şeridi bir kez çizilir, karede kaynağı kaydırılır
const LED={k:'',c:null,w:0};
function drawBoards(A){
 if(!A.crowd||VP.tz!==VP.z)return;const goal=G.phase==='goal'&&!G.demo,q=Math.min(3,VIEW.k*Math.max(.8,zQ())),k=[goal?G.streakTeam:-1,TEAM[0].ui,TEAM[1].ui,TEAM[0].name,TEAM[1].name,q.toFixed(2)].join('|');
 if(LED.k!==k){LED.k=k;const T=goal?[['GOL',TEAM[G.streakTeam].ui]]:[['HyperFut','#2fe07f'],[TEAM[0].name||'',TEAM[0].ui],['HyperStyle','#eef6f1'],[TEAM[1].name||'',TEAM[1].ui]].filter(t=>t[0]);
  const m=mkCv(8,8).getContext('2d');m.font='800 9.5px "HFw","HF",sans-serif';const ws=T.map(t=>m.measureText(t[0]).width+26),P=ws.reduce((a,b)=>a+b,0),n=Math.ceil((W+2*MARGIN)/P)+2;LED.w=P;const c=LED.c=mkCv(P*n*q,12*q),x=c.getContext('2d');x.scale(q,q);x.fillStyle='#030604';x.fillRect(0,0,P*n,12);x.font=m.font;x.textBaseline='middle';let X=0;for(let i=0;i<n;i++)T.forEach((t,j)=>{x.fillStyle=t[1];x.fillText(t[0],X+13,6.6);X+=ws[j]});x.fillStyle='rgba(0,0,0,.28)';for(let i=0;i<12;i+=1.5)x.fillRect(0,i,P*n,.5);LED.q=q}
 const off=(performance.now()*(goal?.12:.022))%LED.w,Q=LED.q,D=MARGIN+15,put=(x,y,r,L)=>{ctx.save();ctx.translate(x,y);if(r)ctx.rotate(r);ctx.drawImage(LED.c,off*Q,0,L*Q,12*Q,0,0,L,12);ctx.restore()};
 ctx.globalAlpha=goal&&G.frame%16<6?.5:.95;const a=W+2*MARGIN-44,s1=GY1-26+MARGIN-22;
 put(-MARGIN+22,-D,0,a);put(-MARGIN+22,H+MARGIN+3,0,a);
 put(-D,GY1-26,-1.5708,s1);put(-D,H+MARGIN-22,-1.5708,s1);put(W+D,-MARGIN+22,1.5708,s1);put(W+D,GY2+26,1.5708,s1);ctx.globalAlpha=1}
const seen=(x,y)=>{if(FS<=2)return true;const a=sX(x),b=sY(y);return a>-70&&a<VW+70&&b>-70&&b<VH+70};
// gece maçı: dört projektörden dört gölge
function drawShadows(ps){const A=arena();if(!A.crowd||qName()==='dusuk'||S.lowFx)return;const q=Math.min(2,VIEW.k),im=sprite('golge'+q,64*q,32*q,g=>{g.scale(q,q);const z=g.createLinearGradient(0,0,64,0);z.addColorStop(0,'rgba(0,0,0,.34)');z.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=z;g.beginPath();g.moveTo(0,3);g.lineTo(64,0);g.lineTo(64,32);g.lineTo(0,29);g.fill()});
 const n=qName()==='orta'?2:4,one=(x,y,r)=>{for(let i=0;i<n;i++){const[a,b]=SHL[i];const dx=x-a*W-(a?90:-90),dy=y-b*H-(b?90:-90),d=Math.hypot(dx,dy),l=r*(1.5+d/W*1.7);ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));ctx.globalAlpha=clamp(1.1-d/W*.75,.25,.9);ctx.drawImage(im,0,-r*.92,l,r*1.84);ctx.restore()}};
 for(const p of ps)if(!p.done&&seen(p.x,p.y))one(p.x,p.y,p.r);one(G.ball.x,G.ball.y,BR*.9);ctx.globalAlpha=1}
const SHL=[[0,0],[1,0],[0,1],[1,1]];
function drawPitch(){
 const z=zQ()*VIEW.k,pt=G&&G.phase==='pens'&&G.pens?G.pens.turn:-1,M=RIM,L=LAYR.p,k0=[arena().id,FS,pt,TEAM[0].color,TEAM[1].color,TEAM[0].light].join('|'),k=k0+z.toFixed(3),mv=Math.abs(VP.z-(VP.tz??VP.z))>.004;
 // kamera yakınlaşırken eski katman ölçeklenir, durunca bir kez yeniden çizilir
 if(L.k!==k&&!(mv&&L.k0===k0)){L.k=k;L.k0=k0;const q=Math.min(z,Math.sqrt(7e6/((W+2*M)*(H+2*M))));L.c=mkCv((W+2*M)*q,(H+2*M)*q);ctx=L.c.getContext('2d',{alpha:false});ctx.scale(q,q);ctx.translate(M,M);paintStand(arena());paintPitch();ctx=MAIN}
 if(FS>2){ // dev sahanın yalnız ekrana giren parçası basılır
  const q=L.c.width/(W+2*M),e=60/VP.z,X0=Math.max(-M,-VP.x/VP.z-e),Y0=Math.max(-M,-VP.y/VP.z-e),w=Math.min(W+M,(VW-VP.x)/VP.z+e)-X0,h=Math.min(H+M,(VH-VP.y)/VP.z+e)-Y0;if(w>0&&h>0)ctx.drawImage(L.c,(X0+M)*q,(Y0+M)*q,w*q,h*q,X0,Y0,w,h)}
 else ctx.drawImage(L.c,-M,-M,W+2*M,H+2*M);
 const A=arena();if(G)drawBoards(A);if(G&&G.phase==='kickoff'&&G.cfg.mode!=='train'){ctx.beginPath();ctx.arc(CX,CY,CIRC,0,6.283);ctx.fillStyle=TEAM[G.kickTeam].color+'26';ctx.fill()}
 for(const s of[0,1]){const nh=G&&G.netHit&&G.netHit.s===s?G.netHit:null,nt=nh?(performance.now()-nh.t)/1000:9,bx=s?W+GD:-GD;if(nt<1.3){const q=22*Math.exp(-3*nt)*Math.cos(nt*15);ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(bx,GY1);ctx.quadraticCurveTo(bx+(s?1:-1)*q,nh.y,bx,GY2);ctx.stroke()}
  if(G&&G.phase!=='pens'&&(G.wall[s]>0||G.shield[s]>0)){const k=G.wall[s]>0;ctx.save();ctx.globalAlpha=.5+.3*Math.sin(G.frame*.25);ctx.strokeStyle=k?'#ffcc4d':TEAM[s].light;for(const[lw,al]of[[k?18:14,.25],[k?11:8,.45],[k?6:4,1]]){ctx.globalAlpha=al*(.7+.3*Math.sin(G.frame*.25));ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(s?W:0,GY1);ctx.lineTo(s?W:0,GY2);ctx.stroke()}ctx.restore()}}
}
// çim dokusu: bir kez üretilir, desen olarak döşenir
let TURF=null;
function turf(){if(TURF)return TURF;const c=mkCv(256,256),x=c.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;x.lineWidth=1;for(let i=0;i<5200;i++){const a=r()*256,b=r()*256,l=2+r()*4;x.strokeStyle=r()<.5?`rgba(255,255,220,${(.03+r()*.07).toFixed(3)})`:`rgba(0,20,0,${(.05+r()*.12).toFixed(3)})`;x.beginPath();x.moveTo(a,b);x.lineTo(a+(r()-.5)*2,b-l);x.stroke()}return TURF=c}
function paintPitch(){
 const A=arena(),x0=-MARGIN,y0=-MARGIN,w=W+MARGIN*2,h=H+MARGIN*2;
 ctx.save();rrect(ctx,x0,y0,w,h,22);ctx.fillStyle=A.grass[1];ctx.fill();ctx.clip();
 if(A.wood){for(let i=0;i<26;i++){ctx.fillStyle=i%2?'#d29d63':'#dca86f';ctx.fillRect(x0,y0+i*h/26,w,h/26+.5)}}
 else for(let i=0;i<12;i++){ctx.fillStyle=i%2?A.grass[0]:A.grass[1];ctx.fillRect(i*W/12,-MARGIN,W/12+.5,h)}
 if(!A.wood){for(let i=0;i<8;i+=2){ctx.fillStyle='rgba(255,255,255,.022)';ctx.fillRect(x0,i*H/8,w,H/8)}ctx.fillStyle=ctx.createPattern(turf(),'repeat');ctx.fillRect(x0,y0,w,h);
  // kale önü ve orta nokta: aşınmış çim
  for(const[a,b,q]of[[0,CY,80],[W,CY,80],[CX,CY,46]]){const g=ctx.createRadialGradient(a,b,4,a,b,q);g.addColorStop(0,'rgba(200,190,120,.13)');g.addColorStop(1,'rgba(200,190,120,0)');ctx.fillStyle=g;ctx.fillRect(a-q,b-q,q*2,q*2)}}
 // dört köşedeki projektörlerin sahaya düşen ışığı
 if(A.crowd)for(const[a,b]of[[0,0],[W,0],[0,H],[W,H]]){const q=W*.42,g=ctx.createRadialGradient(a,b,0,a,b,q);g.addColorStop(0,'rgba(235,255,240,.15)');g.addColorStop(1,'rgba(235,255,240,0)');ctx.fillStyle=g;ctx.fillRect(x0,y0,w,h)}
 const lg=ctx.createRadialGradient(CX,CY,60,CX,CY,640*FS);lg.addColorStop(0,A.light);lg.addColorStop(1,'rgba(0,0,0,.3)');ctx.fillStyle=lg;ctx.fillRect(x0,y0,w,h);
 ctx.restore();
 ctx.strokeStyle=A.line;ctx.lineWidth=2.5;ctx.strokeRect(0,0,W,H);
 ctx.beginPath();ctx.moveTo(CX,0);ctx.lineTo(CX,H);for(const[a,b,t]of[[0,0,0],[W,0,1.571],[W,H,3.142],[0,H,4.712]]){ctx.moveTo(a+Math.cos(t)*15,b+Math.sin(t)*15);ctx.arc(a,b,15,t,t+1.571)}ctx.stroke();
  ctx.beginPath();ctx.arc(CX,CY,CIRC,0,6.283);ctx.stroke();
 ctx.fillStyle=A.line;ctx.beginPath();ctx.arc(CX,CY,3.5,0,6.283);ctx.fill();const pk=PBOX/160;
 for(const s of[0,1]){const x=s?W:0,o=s?-1:1;ctx.strokeRect(Math.min(x,x+o*PBOX),CY-150*pk,PBOX,300*pk);ctx.strokeRect(Math.min(x,x+o*58*pk),CY-100*pk,58*pk,200*pk);
  ctx.beginPath();ctx.arc(x+o*PSPOT,CY,3,0,6.283);ctx.fill();ctx.beginPath();ctx.arc(x+o*PSPOT,CY,62*pk,s?Math.PI-.75:-.75,s?Math.PI+.75:.75);ctx.stroke()}
 for(const s of[0,1]){const tm=G&&G.phase==='pens'?(s?1-G.pens.turn:G.pens.turn):s;const T=TEAM[tm],x=s?W:-GD;
  ctx.fillStyle=T.color+'2e';ctx.fillRect(x,GY1,GD,GW);ctx.save();ctx.beginPath();ctx.rect(x,GY1,GD,GW);ctx.clip();ctx.strokeStyle='rgba(255,255,255,.2)';ctx.lineWidth=1;
  for(let i=-GW;i<GW+GD;i+=9){ctx.beginPath();ctx.moveTo(x+i,GY1);ctx.lineTo(x+i+GW,GY2);ctx.moveTo(x+i+GW,GY1);ctx.lineTo(x+i,GY2);ctx.stroke()}ctx.restore();
  ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=2.5;ctx.beginPath();const bx=s?W+GD:-GD;ctx.moveTo(s?W:0,GY1);ctx.lineTo(bx,GY1);ctx.lineTo(bx,GY2);ctx.lineTo(s?W:0,GY2);ctx.stroke();}
 for(const k of POSTS){const tm=k.x?1:0;ctx.shadowColor=TEAM[tm].color;ctx.shadowBlur=12;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(k.x,k.y,POST,0,6.283);ctx.fill();ctx.shadowBlur=0}
}
function drawPlayer(p,pos){
 const T=TEAM[p.team];const x=pos?pos[0]:p.x,y=pos?pos[1]:p.y,r=pos?pos[2]:p.r;
 ctx.save();if(!pos&&G.phase==='goal'&&p.team===G.streakTeam&&p.role==='field')ctx.translate(0,-Math.abs(Math.sin(G.frame*.2+p.slot))*9);if((pos?pos[3]:p.ghost>0)||p.done)ctx.globalAlpha=p.done?.35:.45;
 if(!pos){
  if(p.magnet>0){ctx.strokeStyle=p.ch.ui;ctx.globalAlpha*=.6;ctx.setLineDash([6,8]);ctx.lineDashOffset=-G.frame;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,170,0,6.283);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha/=.6}
  if(p.boost>0||p.dive>0||p.turbo>0){ctx.fillStyle=(p.role==='keeper'?'#ffffff':p.ch.ui)+'55';for(let k=1;k<=3;k++){ctx.beginPath();ctx.arc(x-p.vx*2.2*k,y-p.vy*2.2*k,r*(1-k*.18),0,6.283);ctx.fill()}}
 }
 drawDisc(ctx,x,y,r,p.ch,p.role==='keeper'?{color:T.color,dark:T.dark,light:T.light}:T,{kick:!pos&&p.kickHeld,ring:p.role==='keeper'?'#ffe66d':null});
 if(!pos){
  if(p.frozen>0){ctx.fillStyle='rgba(170,235,255,.55)';ctx.beginPath();ctx.arc(x,y,r+3,0,6.283);ctx.fill();ctx.strokeStyle='#e8fbff';ctx.lineWidth=2;ctx.stroke()}
  if(p.confuse>0){ctx.fillStyle='#c39ad8';for(let k=0;k<3;k++){const a=G.frame*.15+k*2.09;ctx.beginPath();ctx.arc(x+Math.cos(a)*(r+6),y-r-4+Math.sin(a)*4,2.6,0,6.283);ctx.fill()}}
  if(p.slow>0){ctx.strokeStyle='#b7d99a';ctx.lineWidth=2;ctx.setLineDash([3,4]);ctx.beginPath();ctx.arc(x,y,r+4,0,6.283);ctx.stroke();ctx.setLineDash([])}
  if(p.power>0){ctx.strokeStyle=p.lava?'#ff3d1f':'#ff8a2a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r+4+Math.sin(G.frame*.3)*1.5,0,6.283);ctx.stroke();ctx.globalAlpha*=.3;ctx.lineWidth=9;ctx.stroke();ctx.globalAlpha/=.3;if(G.frame%3===0)emit({x:x+rr(-r,r),y:y+rr(-r,r),vx:0,vy:-.6,life:20,col:'#ff9a3d',s:3,shape:'dot',add:true})}
  if(p.curve>0){ctx.strokeStyle='#46ffa0';ctx.lineWidth=2.5;const a=G.frame*.15;ctx.beginPath();ctx.arc(x,y,r+5,a,a+2);ctx.stroke();ctx.beginPath();ctx.arc(x,y,r+5,a+3.14,a+5.14);ctx.stroke()}
  if(p.homing){ctx.strokeStyle='#ffcc4d';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r+6+Math.sin(G.frame*.2)*2,0,6.283);ctx.stroke()}
  drawTag(p,x,y,r,T);
  const cg=p.ctrl!=='ai'&&p.kickHeld?charge(p):0;if(cg>0){ctx.globalAlpha=1;ctx.lineCap='round';ctx.lineWidth=4.5;ctx.strokeStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.arc(x,y,r+5,0,6.283);ctx.stroke();ctx.lineWidth=3.5;ctx.strokeStyle=cg>=1?(G.frame%8<4?'#ffffff':'#ffcc4d'):'#ffffff';ctx.beginPath();ctx.arc(x,y,r+5,-1.571,-1.571+6.283*cg);ctx.stroke();ctx.lineCap='butt'}
  if(p.role==='field'&&p.ch.active&&p.cdMax<1e8&&(p.ch.active!=='depar'||p.ctrl!=='ai')){const k=p.cd>0&&p.noCd<=0?1-p.cd/p.cdMax:1;ctx.strokeStyle=p.meter>=1?'#ffcc4d':p.ch.ui;ctx.globalAlpha*=p.cd>0&&p.noCd<=0?.45:.6+.4*Math.sin(G.frame*.12);ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,r+8,-1.571,-1.571+6.283*k);ctx.stroke();ctx.globalAlpha=p.ghost>0?.45:1}
  if(p.callT&&G.frame-p.callT<45){ctx.font='800 13px "HF","Arial Narrow",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const by=y-r-38;rrect(ctx,x-19,by-9,38,18,9);ctx.fillStyle='#ffcc4d';ctx.fill();ctx.fillStyle='#0d1310';ctx.fillText('Pas',x,by+1)}
  if(p.ctrl!=='ai'&&!G.cfg.lineups){const t=p.ctrl==='p2'?'P2':'P1';ctx.font='700 13px "HF","Arial Narrow",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const ty=y-r-18;rrect(ctx,x-15,ty-9,30,18,9);ctx.fillStyle='rgba(6,10,18,.8)';ctx.fill();ctx.fillStyle=T.light;ctx.fillText(t,x,ty+1)}
 }
 ctx.restore();
}
function paintBall(ctx,x,y,fire){
 ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x+3,y+4,BR,BR*.8,0,0,6.283);ctx.fill();
 if(fire){ctx.shadowColor='#ff7a1a';ctx.shadowBlur=20}else{ctx.shadowColor='rgba(255,255,255,.6)';ctx.shadowBlur=8}
 const g=ctx.createRadialGradient(x-3,y-3,1,x,y,BR);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#c9d2e3');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,BR,0,6.283);ctx.fill();ctx.shadowBlur=0;
 ctx.strokeStyle='#1a2233';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,BR,0,6.283);ctx.stroke();
}
function drawBallAt(x,y,rot,fire,alpha=1,trail){
 const b=G.ball;ctx.save();ctx.globalAlpha=alpha;if(FS>1&&VP.z<.95){ctx.translate(x,y);ctx.scale(1.25,1.25);ctx.translate(-x,-y)}
 // iz: topun arkasında incelen tek şerit
 if(trail){const t=b.trail,n=t.length/2,sp=Math.hypot(b.vx,b.vy);if(n>2&&sp>1.2){const c=b.fire>0?(b.lava>0?'255,80,40':'255,150,50'):b.curveFx>0?'70,255,160':b.homingT>0?'255,210,63':'255,255,255',al=b.fire>0||b.curveFx>0||b.homingT>0?.6:Math.min(.4,sp*.05);
   const l=[],r=[];for(let i=0;i<n;i++){const j=Math.min(n-2,i),dx=t[j*2+2]-t[j*2],dy=t[j*2+3]-t[j*2+1],d=Math.hypot(dx,dy)||1,w=BR*.92*(i/(n-1));l.push(t[i*2]-dy/d*w,t[i*2+1]+dx/d*w);r.push(t[i*2]+dy/d*w,t[i*2+1]-dx/d*w)}
   const g=ctx.createLinearGradient(t[0],t[1],x,y);g.addColorStop(0,`rgba(${c},0)`);g.addColorStop(1,`rgba(${c},${al})`);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(l[0],l[1]);for(let i=1;i<n;i++)ctx.lineTo(l[i*2],l[i*2+1]);for(let i=n-1;i>=0;i--)ctx.lineTo(r[i*2],r[i*2+1]);ctx.fill()}}
 {const q=VIEW.k*zQ()*1.25,s=66,im=sprite('top'+(fire?1:0)+q.toFixed(2),s*q,s*q,g=>{g.scale(q,q);paintBall(g,s/2,s/2,fire)});ctx.drawImage(im,x-s/2,y-s/2,s,s)}
 ctx.fillStyle='#1a2233';for(let i=0;i<3;i++){const a=rot+i*2.094;ctx.beginPath();ctx.arc(x+Math.cos(a)*BR*.5,y+Math.sin(a)*BR*.5,2.1,0,6.283);ctx.fill()}
 ctx.restore();
}
function drawParts(arr){
 for(const q of arr){const t=1-q.life/q.max;let a=q.a0??1;a=a+((q.a1??0)-a)*t;if(q.life<12&&q.a1===1)a*=q.life/12;ctx.globalAlpha=Math.max(0,Math.min(1,a));
  if(q.add)ctx.globalCompositeOperation='lighter';ctx.fillStyle=q.col;ctx.strokeStyle=q.col;
  const s=q.s1!=null?q.s+(q.s1-q.s)*t:q.s*(1-t*.6);
  switch(q.shape){
   case'spark':{ctx.lineWidth=s;const sp=Math.hypot(q.vx,q.vy);ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(q.x-q.vx*(1+sp*.4),q.y-q.vy*(1+sp*.4));ctx.stroke();break}
   case'dot':ctx.beginPath();ctx.arc(q.x,q.y,s/2,0,6.283);ctx.fill();break;
   case'smoke':ctx.beginPath();ctx.arc(q.x,q.y,s,0,6.283);ctx.fill();break;
   case'tri':ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot);ctx.beginPath();ctx.moveTo(0,-s);ctx.lineTo(s*.9,s*.7);ctx.lineTo(-s*.9,s*.7);ctx.closePath();ctx.fill();ctx.restore();break;
   case'conf':ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot);ctx.scale(Math.cos(q.life*q.flutter),1);ctx.fillRect(-s/2,-s*.3,s,s*.6);ctx.restore();break;
   default:ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot);ctx.fillRect(-s/2,-s/2,s,s);ctx.restore();
  }
  ctx.globalCompositeOperation='source-over'}
 ctx.globalAlpha=1;
}
const ease={oc:t=>1-Math.pow(1-t,3),iq:t=>t*t,ob:t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)},oe:t=>t===0?0:t===1?1:Math.pow(2,-10*t)*Math.sin((t*10-.75)*(2*Math.PI)/3)+1,ioq:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2};
const F=(w,s)=>`${w} ${s}px "HF","Arial Narrow",sans-serif`;
function fitText(s,maxW){if(ctx.measureText(s).width<=maxW)return s;while(s.length>1&&ctx.measureText(s+'…').width>maxW)s=s.slice(0,-1);return s+'…'}
function hudLayer(){ // skor ve kartlar saniyede ~20 kez yenilenir
 const L=LAYR.h,k=cv.width+G.phase+G.score.join()+(G.cfg.td?1:0);if(L.k!==k||++L.n>=3||(G.scorePop&&G.scorePop.t<1)){L.n=0;if(!L.c||L.w!==cv.width){L.c=mkCv(cv.width,132*VIEW.k);L.w=cv.width}L.k=k;ctx=L.c.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,L.c.width,L.c.height);ctx.scale(VIEW.k,VIEW.k);drawHUD();ctx=MAIN}
 ctx.drawImage(L.c,0,0,L.c.width/VIEW.k,L.c.height/VIEW.k)}
function drawHUD(){
 // HyperVolley ölçüsünde (800x450) çizilir
 ctx.save();ctx.scale(K16,K16);ctx.textBaseline='middle';
 const SURF='#0d1310',train=G.cfg.mode==='train';
 // skor tabelası
 ctx.save();ctx.translate(400,32);
 let pop=1;if(G.scorePop&&G.scorePop.t>0&&G.scorePop.t<.35)pop=1.08-.08*ease.ob(G.scorePop.t/.35);ctx.scale(pop,pop);
 rrect(ctx,-116,-24,232,48,14);ctx.fillStyle=SURF;ctx.fill();
 ctx.fillStyle=TEAM[0].ui;rrect(ctx,-108,-13,5,26,2.5);ctx.fill();ctx.fillStyle=train?'#26342d':TEAM[1].ui;rrect(ctx,103,-13,5,26,2.5);ctx.fill();
 for(const s of[0,1]){let sy=1,sc=1;const sp=G.scorePop;if(sp&&sp.team===s&&sp.t>0){if(sp.t<.12)sy=1-sp.t/.12;else if(sp.t<.42)sy=ease.ob((sp.t-.12)/.3);if(sp.t<.5)sc=1.4-.4*ease.oe(sp.t/.5);
   if(sp.t<.8){ctx.globalAlpha=.7*(1-sp.t/.8);const g=ctx.createRadialGradient(s?72:-72,-2,2,s?72:-72,-2,40);g.addColorStop(0,TEAM[s].color);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(s?32:-112,-24,80,48);ctx.globalAlpha=1}}
  const shown=sp&&sp.team===s&&sp.t<.12?G.score[s]-1:G.score[s];
  ctx.save();ctx.translate(s?72:-72,-2);ctx.scale(sc,sc*Math.max(.02,sy));ctx.fillStyle='#f4f8f5';ctx.font=F(700,36);ctx.textAlign='center';ctx.fillText(train&&s===1?'–':String(shown),0,1);ctx.restore()}
 ctx.textAlign='center';
 if(train){ctx.fillStyle='#8da397';ctx.font=F(600,11);ctx.fillText('Antrenman',0,-11);ctx.fillStyle='#bccbc2';ctx.font=F(700,17);ctx.fillText(`Şut ${G.train.shots}`,0,6)}
 else if(G.phase==='pens'||G.penScore){ctx.fillStyle='#8da397';ctx.font=F(600,11);ctx.fillText('Penaltılar',0,-11);ctx.fillStyle='#ffcc4d';ctx.font=F(700,17);ctx.fillText(G.penScore?`${G.penScore[0]} – ${G.penScore[1]}`:'0 – 0',0,6)}
 else{ctx.fillStyle='#8da397';ctx.font=F(600,11);ctx.fillText(['1. yarı','2. yarı','1. uzatma','2. uzatma'][G.period-1],0,-11);const hot=G.lastSaid&&lastPhase()&&G.phase!=='over';ctx.fillStyle=hot?(performance.now()%900<450?'#ffcc4d':'#fff3cf'):'#bccbc2';ctx.font=F(700,17);const m=Math.min(Math.floor(G.t/60),LIMITS[G.period-1]/60);ctx.fillText(m+"'",0,6)}
 ctx.restore();
 if(G.pens){for(const s of[0,1]){const r=G.pens.res[s],n=Math.max(5,r.length+(G.pens.turn===s&&G.pens.state!=='result'?1:0));for(let i=0;i<n;i++){const x=s?446+i*12:354-i*12;ctx.beginPath();ctx.arc(x,64,4.2,0,6.283);ctx.fillStyle=i<r.length?(r[i]?'#46ffa0':'#ff5449'):'rgba(13,19,16,.85)';ctx.fill()}}}
 // oyuncu kartları
 if(G.cfg.td&&G.cfg.td.some(Boolean))drawTeamHeads();else for(const p of G.players.filter(q=>q.main))drawCard(p);
 ctx.restore();
}
function drawCard(p){
 const s=p.team,T=TEAM[s],right=s===1,Wc=246,Hc=48,X=x=>right?Wc-x:x,acc=T.ui;
 const rx=right?800-12-Wc:12,ry=8;
 // top ya da oyuncu kartın altındaysa saydamlaş
 const b=G.ball,bx=sX(b.x)/K16,by=sY(b.y)/K16;let hide=by<ry+80&&bx>rx-20&&bx<rx+Wc+20;for(const q of plist()){const qx=sX(q.x)/K16,qy=sY(q.y)/K16;if(qy<ry+82&&qx>rx-20&&qx<rx+Wc+20)hide=true}
 p.cardA=(p.cardA??1)+((hide?.35:1)-(p.cardA??1))*.15;
 ctx.save();ctx.globalAlpha=p.cardA;ctx.translate(rx,ry);
 const hasH=!!p.ch.hyper;
 // pasif etiketi
 if(p.ch.passive){ctx.font=F(700,10);const lw=ctx.measureText('Pasif').width;ctx.font=F(600,12);const pn=PASSIVES[p.ch.passive].n,tw=ctx.measureText(pn).width;const w=14+lw+6+tw+12,x=right?Wc-10-w:10;
  rrect(ctx,x,Hc-10,w,28,7);ctx.fillStyle='rgba(24,34,29,.95)';ctx.fill();ctx.textAlign='left';ctx.fillStyle='#8da397';ctx.font=F(700,10);ctx.fillText('Pasif',x+14,Hc+9);ctx.fillStyle='#f4f8f5';ctx.font=F(600,12);ctx.fillText(pn,x+14+lw+6,Hc+9)}
 rrect(ctx,0,0,Wc,Hc,8);ctx.fillStyle=hasH?'#0a0e0c':acc;ctx.fill();
 if(hasH){ctx.globalAlpha*=.3;ctx.fillStyle=acc;ctx.fill();ctx.globalAlpha=p.cardA}
 rrect(ctx,0,0,Wc,Hc-4,8);ctx.fillStyle='#0d1310';ctx.fill();ctx.fillRect(0,Hc-12,Wc,8);
 // hyper barı
 const ready=p.meter>=1,pulse=.5+.5*Math.sin(performance.now()*.012);
 if(hasH){const w=Wc-6,fw=w*p.meter;if(fw>.5){ctx.fillStyle=ready?'#ffcc4d':acc;ctx.globalAlpha=p.cardA*(ready?.55+.45*pulse:1);ctx.fillRect(right?3+w-fw:3,Hc-4,fw,4);ctx.globalAlpha=p.cardA}
  if(ready){ctx.strokeStyle='#ffcc4d';ctx.lineWidth=2;ctx.globalAlpha=p.cardA*(.3+.5*pulse);rrect(ctx,0,0,Wc,Hc,8);ctx.stroke();ctx.globalAlpha=p.cardA}}
 // yetenek karesi
 const x0=X(right?42:6),y0=4,S2=36,cx=X(24),cy=22;
 const cd=p.noCd>0?0:p.cd,rd=cd<=0;
 if(!p.ch.active||p.ch.active==='depar'&&p.ctrl==='ai'){rrect(ctx,x0,y0,S2,S2,7);ctx.fillStyle=acc;ctx.fill();ctx.fillStyle=lum(acc)>.42?'#14100a':'#fff';ctx.textAlign='center';ctx.font=F(800,20);ctx.fillText(p.ch.ovr??'',cx,cy-3);ctx.font=F(700,9);ctx.fillText(p.ch.pos||'',cx,cy+11)}
 else if(rd){rrect(ctx,x0,y0,S2,S2,7);ctx.fillStyle=acc;ctx.fill();const kc=lum(acc)>.42?'#14100a':'#ffffff';ctx.fillStyle=kc;
  if(p.ctrl==='ai'){ctx.beginPath();ctx.moveTo(cx+2,cy-11);ctx.lineTo(cx-6,cy+2);ctx.lineTo(cx-1,cy+2);ctx.lineTo(cx-3,cy+11);ctx.lineTo(cx+6,cy-2);ctx.lineTo(cx+1,cy-2);ctx.closePath();ctx.fill()}
  else{const kl=TOUCH.on&&p.ctrl!=='p2'?(p.ch.active==='depar'?'Dep':'Yet'):keyLabel(S.keys[p.ctrl==='p2'?'p2':'p1'].ab);ctx.font=F(700,kl.length>2?12:20);ctx.textAlign='center';ctx.fillText(kl.length>6?kl.replace(' Shift','⇧'):kl,cx,cy+1)}
  if(ready){ctx.strokeStyle='#ffcc4d';ctx.lineWidth=2.5;ctx.globalAlpha=p.cardA*(.45+.55*pulse);rrect(ctx,x0-2.5,1.5,41,41,9);ctx.stroke();ctx.globalAlpha=p.cardA}}
 else{rrect(ctx,x0,y0,S2,S2,7);ctx.fillStyle='#0a0e0c';ctx.fill();const f=1-cd/p.cdMax;ctx.fillStyle=acc;ctx.globalAlpha=p.cardA*.4;ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,15,-Math.PI/2,-Math.PI/2+f*6.283);ctx.closePath();ctx.fill();ctx.globalAlpha=p.cardA*.5;ctx.strokeStyle=acc;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx,cy,15,0,6.283);ctx.stroke();ctx.globalAlpha=p.cardA;ctx.fillStyle='#f4f8f5';ctx.font=F(700,17);ctx.textAlign='center';ctx.fillText(String(Math.ceil(cd/60)),cx,cy+1)}
 // yazılar
 ctx.textAlign=right?'right':'left';const LU=G.cfg.lineups,nm=!LU&&G.cfg.names&&G.cfg.names[s]?G.cfg.names[s]:p.ch.name;
 ctx.fillStyle='#f4f8f5';ctx.font=F(700,19);const nf=fitText(nm,LU?130:G.cfg.names?96:Wc-52-62),rest=Wc-52-10-12-ctx.measureText(nf).width;ctx.fillText(nf,X(52),15);
 const tag=p.ctrl==='ai'?'Bot':p.ctrl==='p2'?'P2':'P1';ctx.font=F(700,12);ctx.fillStyle='#8da397';ctx.textAlign=right?'left':'right';ctx.fillText(LU?fitText(G.cfg.names[s],Math.max(20,rest-ctx.measureText(', '+tag).width))+', '+tag:G.cfg.names&&G.cfg.names[s]?fitText(p.ch.name,64)+', '+tag:tag,X(Wc-10),15);
 ctx.textAlign=right?'right':'left';
 const hyRun=p.hyperShow>0;ctx.font=F(700,14);ctx.fillStyle=ready||hyRun?'#ffcc4d':acc;
 ctx.fillText(ready?'Hyper hazır':p.ch.active&&p.ch.active!=='depar'?ACTIVES[p.ch.active].n:cardSub(p),X(52),33);
 ctx.restore();
}
// dev sahada küçük harita: herkesin yeri, top ve kameranın gördüğü alan
const hintOn=()=>G.cfg.mode!=='pens'&&!tdOn()&&(G.phase==='countdown'||G.phase==='kickoff')&&G.period===1&&G.score[0]+G.score[1]===0&&G.t<1&&CAREER.matches<3;
function drawRadar(){
 if(FS<=2||G.demo||G.pens||G.phase==='pens'||G.phase==='replay'||G.phase==='over'||hintOn())return;const td=tdOn();if(!td&&camMode()!=='takip')return;
 const w=td?112:132,h=w*H/W,x=td?788-w:400-w/2,y=td?386-h:442-h,k=w/W;ctx.save();ctx.translate(x,y);ctx.globalAlpha=.86;rrect(ctx,-5,-5,w+10,h+10,7);ctx.fillStyle='#070b09';ctx.fill();ctx.globalAlpha=1;
 ctx.strokeStyle='rgba(238,246,241,.3)';ctx.lineWidth=.8;ctx.strokeRect(0,0,w,h);ctx.beginPath();ctx.moveTo(w/2,0);ctx.lineTo(w/2,h);ctx.moveTo(w/2+CIRC*k,h/2);ctx.arc(w/2,h/2,CIRC*k,0,6.283);const a=PBOX*k,b=PBOX*k*1.875;ctx.rect(0,(h-b)/2,a,b);ctx.rect(w-a,(h-b)/2,a,b);ctx.stroke();
 const cl=(v,m)=>clamp(v,0,m),vx=cl(-VP.x/VP.z*k,w),vy=cl(-VP.y/VP.z*k,h),vX=cl((VW-VP.x)/VP.z*k,w),vY=cl((VH-VP.y)/VP.z*k,h);ctx.fillStyle='rgba(238,246,241,.09)';ctx.fillRect(vx,vy,vX-vx,vY-vy);
 for(const p of G.players){ctx.beginPath();ctx.arc(cl(p.x*k,w),cl(p.y*k,h),p.ctrl!=='ai'?3.1:2.1,0,6.283);ctx.fillStyle=p.ctrl==='p2'?'#5ee0ff':p.ctrl!=='ai'?'#ffcc4d':TEAM[p.team].ui;ctx.fill();if(p.ctrl!=='ai'){ctx.strokeStyle='#070b09';ctx.lineWidth=.8;ctx.stroke()}}
 ctx.beginPath();ctx.arc(cl(G.ball.x*k,w),cl(G.ball.y*k,h),2,0,6.283);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#070b09';ctx.lineWidth=.9;ctx.stroke();ctx.restore()}
function drawOverlays(dtR){
 ctx.save();ctx.scale(K16,K16);ctx.textAlign='center';ctx.textBaseline='middle';
 drawRadar();const cy=FS>2?225:FY/K16+H/K16/2;
 // GOL! yazısı
 const gt=G.goalTxt;if(gt&&gt.t>0){const T=TEAM[gt.team],t=gt.t;let x=400,sc=1,al=1;if(t<.38)x=-520+920*ease.ob(t/.38);const hold=1.2;if(t>.38+hold){const e=Math.min(1,(t-.38-hold)/.32);sc=1+.7*e;al=1-e}
  if(al>0){ctx.save();ctx.globalAlpha=al;ctx.translate(x,205);ctx.scale(sc,sc);ctx.font=`800 132px "HF","Arial Narrow",sans-serif`;ctx.lineJoin='round';ctx.lineWidth=12;ctx.strokeStyle=T.color;ctx.strokeText('GOL!',0,0);ctx.fillStyle='#ffffff';ctx.fillText('GOL!',0,0);ctx.restore();
   const st=t-.12;if(st>0){ctx.save();ctx.globalAlpha=Math.min(1,st/.3)*al;ctx.font=F(700,22);ctx.fillStyle='#ffffff';ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=6;ctx.fillText(gt.sub,400,300-16*Math.min(1,st/.3));ctx.restore()}}}
 const se=G.seri;if(se&&se.t>0&&se.t<1.6){ctx.save();ctx.globalAlpha=se.t>1.3?1-(se.t-1.3)/.3:1;ctx.translate(400,112);ctx.rotate(-.08);const e=Math.min(1,se.t/.6);ctx.scale(ease.oe(e),ease.oe(e));ctx.font=`800 46px "HF","Arial Narrow",sans-serif`;ctx.lineWidth=6;ctx.strokeStyle='#000000';ctx.strokeText(`SERİ ×${se.n}`,0,0);ctx.fillStyle=TEAM[se.team].ui;ctx.fillText(`SERİ ×${se.n}`,0,0);ctx.restore()}
 // geri sayım
 if(G.phase==='countdown'&&!G.demo){const st=.42,i=Math.floor(G.cd/st);if(i<3){const e=(G.cd-i*st)/st;ctx.save();ctx.globalAlpha=e<.7?1:1-(e-.7)/.3;ctx.translate(400,200);const s=1.8-.8*ease.ob(Math.min(1,e*1.6));ctx.scale(s,s);ctx.font=`800 110px "HF","Arial Narrow",sans-serif`;ctx.lineWidth=8;ctx.strokeStyle='#000000';ctx.strokeText(String(3-i),0,0);ctx.fillStyle='#f4f8f5';ctx.fillText(String(3-i),0,0);ctx.restore()}}
 // hyper yazıları (oyuncu üstünde)
 for(const h of G.pops){const t=h.t/1.4;if(t>=1)continue;const x=sX(h.x)/K16,y=sY(h.y)/K16-18;let a=1,sc=1,dy=0;if(t<.15){a=t/.15;sc=.7+.38*(t/.15)}else if(t<.25)sc=1.08-.08*((t-.15)/.1);if(t>.8){a=1-(t-.8)/.2;dy=-26*(t-.8)/.2}
  ctx.save();ctx.globalAlpha=a;ctx.translate(x,y+dy);ctx.scale(sc,sc);ctx.font=F(800,9);ctx.fillStyle=h.lc||'#ffcc4d';ctx.fillText(h.label??'Hyper',0,-12);ctx.font=`800 18px "HF","Arial Narrow",sans-serif`;ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText(h.name,0,2);ctx.fillStyle='#fff';ctx.fillText(h.name,0,2);ctx.restore()}
 // ilk maçlarda kontrol ipucu
 if(hintOn()){
  const hs=[...new Set(G.cfg.ctrl.filter(c=>c!=='ai').map(c=>c==='p2'?'p2':'p1'))],k=S.keys,lines=hs.map(s=>`${hs.length>1?(s==='p1'?'P1   ':'P2   '):''}${s==='p2'&&k.p2.up==='ArrowUp'?'Oklar':keyLabel(k[s].up)+keyLabel(k[s].left)+keyLabel(k[s].down)+keyLabel(k[s].right)} hareket,   ${keyLabel(k[s].kick)}: şut${G.cfg.cm==='klasik'?'':' (tut, güçlensin)'}${G.cfg.cm==='klasik'?'':`,   ${keyLabel(k[s].ab)}: ${G.cfg.cm==='guc'?'yetenek':'depar'}`}`);
  if(TOUCH.on){lines.length=0;lines.push('Solda sürükle: koş.   Şut: dokun ya da tutup güçlendir'+(G.cfg.cm==='klasik'?'.':G.cfg.cm==='guc'?'.   Yetenek':'.   Depar: hızlan'))}
  const hh=26+lines.length*20;ctx.save();const bw=lines.length>1||TOUCH.on?540:460;rrect(ctx,400-bw/2,428-hh,bw,hh,10);ctx.fillStyle='rgba(4,8,6,.86)';ctx.fill();ctx.font=F(600,15);ctx.fillStyle='#f4f8f5';lines.forEach((l,i)=>ctx.fillText(l,400,428-hh+20+i*20));ctx.font=F(500,11);ctx.fillStyle='#8da397';ctx.fillText(G.cfg.lineups&&G.cfg.sw==='auto'?'Topa en yakın oyuncuya otomatik geçersin'+(TOUCH.on?'':', C: kamera'):'Topa yakınken koşarak sür'+(G.cfg.cm==='guc'?', Hyper barı dolunca yetenek Hyper olur':''),400,428-9);ctx.restore()}
 // mesajlar
 const m=G.msg;if(m&&!G.demo){
  if(m.type==='break'){ctx.fillStyle='rgba(5,8,15,.82)';ctx.fillRect(0,cy-62,800,124);ctx.font=`800 46px "HF","Arial Narrow",sans-serif`;ctx.fillStyle='#fff';ctx.fillText(m.text,400,cy-18);ctx.font=F(600,16);ctx.fillStyle='#ffcc4d';ctx.fillText(`${G.score[0]} - ${G.score[1]}${m.sub?',  '+m.sub:''}`,400,cy+16);if(G.timer<3.4){ctx.fillStyle='#8da397';ctx.font=F(600,12);ctx.fillText('Devam için şut tuşuna bas',400,cy+40)}}
  else if(m.life){const a=m.t<10?m.t/10:m.t>m.life-20?(m.life-m.t)/20:1;ctx.save();ctx.globalAlpha=Math.max(0,a);ctx.font=`800 40px "HF","Arial Narrow",sans-serif`;ctx.lineWidth=6;ctx.strokeStyle='rgba(5,8,15,.7)';const col=m.text==='Kaçtı'?'#ff5449':'#fff';ctx.strokeText(m.text,400,118);ctx.fillStyle=col;ctx.fillText(m.text,400,118);if(m.sub){ctx.font=F(600,15);ctx.fillStyle='#ffcc4d';ctx.strokeText(m.sub,400,146);ctx.fillText(m.sub,400,146)}ctx.restore()}}
 // tekrar katmanı
 if(G.phase==='replay'){ctx.fillStyle='#000';ctx.fillRect(0,0,800,34);ctx.fillRect(0,416,800,34);rrect(ctx,16,6,110,22,5);ctx.fillStyle='rgba(255,255,255,.12)';ctx.fill();ctx.fillStyle=Math.sin(performance.now()*.006)>0?'#ff5449':'rgba(255,84,73,.25)';ctx.beginPath();ctx.arc(30,17,5,0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.font=F(700,15);ctx.textAlign='left';ctx.fillText('Tekrar 0.5x',42,17);ctx.textAlign='center';ctx.fillStyle='#bccbc2';ctx.font=F(500,14);ctx.fillText(`Atlamak için ${keyLabel(S.keys.p1.kick)} tuşuna bas`,400,433);if(G.replay.kmh){ctx.textAlign='right';ctx.fillStyle='#ffcc4d';ctx.font=F(700,17);ctx.fillText(`Şut ${G.replay.kmh} km/sa`,784,17)}}
 ctx.restore();
}
function render(dtR){
 layout();ctx.setTransform(VIEW.k,0,0,VIEW.k,0,0);
 drawBackground();if(!G)return;
 const c=G.cam,amp=c.trauma*c.trauma*22*K16*(S.lowFx?.45:1),t=performance.now()/1000;
 const sx=amp*(Math.sin(t*47.3)*.6+Math.sin(t*91.7+1.3)*.4),sy=amp*(Math.sin(t*53.1+2.1)*.6+Math.sin(t*79.9+.7)*.4);
 updVP(dtR);ctx.save();ctx.translate(VP.x+sx,VP.y+sy);ctx.scale(VP.z,VP.z);
 if(c.zoom!==1){ctx.translate(c.fx,c.fy);ctx.scale(c.zoom,c.zoom);ctx.translate(-c.fx,-c.fy)}
 drawPitch();
 for(const r of G.rings){if(r.t<0)continue;const k=Math.min(1,r.t/r.dur);ctx.strokeStyle=r.col;ctx.globalAlpha=1-k;ctx.lineWidth=r.w*(1-k)+.5;ctx.beginPath();ctx.arc(r.x,r.y,r.r*(.2+.8*ease.oc(k)),0,6.283);ctx.stroke()}ctx.globalAlpha=1;
 if(G.phase==='replay'&&G.replay){const fr=recAt(G.replay.i);if(fr){const ps=plist();ps.forEach((p,i)=>{if(fr.p[i]&&p.role==='keeper')drawPlayer(p,fr.p[i])});drawBallAt(fr.b[0],fr.b[1],G.replay.i*.3,fr.b[2]);ps.forEach((p,i)=>{if(fr.p[i]&&p.role!=='keeper')drawPlayer(p,fr.p[i])})}}
 else{const ps=plist();drawShadows(ps);for(const p of ps)if(p.role==='keeper'&&seen(p.x,p.y))drawPlayer(p);for(const d of G.decoys)drawBallAt(d.x,d.y,G.frame*.2,false,.85);drawBallAt(G.ball.x,G.ball.y,G.ball.rot,G.ball.fire>0,1,true);for(const p of ps)if(p.role!=='keeper'&&seen(p.x,p.y))drawPlayer(p)}
 drawParts(G.parts);
 ctx.restore();
 if(arena().snow){ctx.fillStyle='rgba(255,255,255,.8)';for(const f of snow){f.y+=f.v;f.x+=Math.sin(f.y*.02)*.3;if(f.y>VH){f.y=-4;f.x=rnd()*VW}ctx.fillRect(f.x,f.y,f.s,f.s)}}
 if(arena().rain){const n=S.lowFx?90:rain.length;ctx.strokeStyle='rgba(185,205,235,.32)';ctx.lineWidth=1.3;ctx.beginPath();for(let i=0;i<n;i++){const f=rain[i];f.y+=f.v;f.x-=f.v*.22;if(f.y>VH+10){f.y=-20;f.x=rnd()*(VW+200)}ctx.moveTo(f.x,f.y);ctx.lineTo(f.x+3.5,f.y-16)}ctx.stroke()}
 if(G.tint>0){ctx.globalAlpha=G.tint;ctx.fillStyle=G.tintCol;ctx.globalCompositeOperation='overlay';ctx.fillRect(0,0,VW,VH);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
 if(G.flash>0){ctx.globalAlpha=G.flash;ctx.fillStyle='#fff';ctx.fillRect(0,0,VW,VH);ctx.globalAlpha=1}
 drawParts(G.uparts);
 if(!G.demo&&SCREEN==='match'||(!G.demo&&(SCREEN==='pause'||SCREEN==='end'||SCREEN==='tresult'))){hudLayer();drawOverlays(dtR)}
}

/* ======================= DÖNGÜ ======================= */
let MENU=null,PSK=0,PLAY='',last=performance.now(),acc=0,fpsN=0,fpsT=0,ambT=0;
function updateReal(dt){
 if(!G)return;
 // hit-stop → ağır çekim → dönüş
 if(G.hs){const h=G.hs;h.t+=dt;if(h.t<h.freeze)G.ts=0;else if(h.t<h.freeze+h.slow)G.ts=h.scale;else if(h.t<h.freeze+h.slow+h.rec)G.ts=h.scale+(1-h.scale)*ease.ioq((h.t-h.freeze-h.slow)/h.rec);else{G.ts=1;G.hs=null}}else G.ts=1;
 const c=G.cam;c.trauma=Math.max(0,c.trauma-1.5*dt);
 if(c.zmax){c.zt+=dt;const zi=.25,zh=.4,zo=.65;if(c.zt<zi)c.zoom=1+(c.zmax-1)*ease.oc(c.zt/zi);else if(c.zt<zi+zh)c.zoom=c.zmax;else if(c.zt<zi+zh+zo)c.zoom=c.zmax-(c.zmax-1)*ease.ioq((c.zt-zi-zh)/zo);else{c.zoom=1;c.zmax=0}}
 G.flash=Math.max(0,G.flash-dt/.26*.85);G.tint=Math.max(0,G.tint-dt*.35);
 for(const r of G.rings)r.t+=dt;G.rings=G.rings.filter(r=>r.t<r.dur);
 for(const h of G.pops)h.t+=dt;G.pops=G.pops.filter(h=>h.t<1.4);
 if(G.goalTxt){G.goalTxt.t+=dt;if(G.goalTxt.t>2.3)G.goalTxt=null}
 if(G.seri){G.seri.t+=dt;if(G.seri.t>1.7)G.seri=null}
 if(G.scorePop){G.scorePop.t+=dt;if(G.scorePop.t>1)G.scorePop=null}
 updateUiFx();
 if(G.fireworks>0){G.fireworks-=dt;G.fwT=(G.fwT||0)-dt;if(G.fwT<=0){G.fwT=rr(.25,.55);const x=rr(150,1130),y=rr(110,370),col=pick([TEAM[G.winner??0].color,'#ffcc4d','#ffffff']);for(let i=0,n=pn(48);i<n;i++){const a=i/n*6.283,sp=rr(2.6,5);emit({ui:true,x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rr(55,90),g:.045,drag:.022,col:rnd()<.25?'#fff':col,s:2,shape:'spark',add:true})}sfx.firework()}}
 // gerçek zamanlı aşamalar
 if(G.phase==='countdown'){const st=.42,i0=Math.floor(G.cd/st);G.cd+=dt;const i1=Math.floor(G.cd/st);if(G.cd-dt<=0||i1!==i0){if(i1<3&&!G.demo)sfx.countdown(i1<2?1:0)}
  if(G.cd>=st*3||G.demo&&G.cd>.5){if(G.after){const f=G.after;G.after=null;f()}else{G.phase='kickoff';G.koT=0;if(!G.demo)sfx.whistle()}}}
 else if(G.phase==='goal'){G.realT+=dt;if(G.realT>(G.demo?1.2:1.6)){const tm=G.goalTxt?G.goalTxt.team:G.streakTeam;
  if(!G.demo&&S.replay&&G.cfg.mode!=='train'&&G.rec.length>30){G.phase='replay';G.replay={i:Math.max(0,G.rec.length-150),team:tm,kmh:Math.round(G.stats.fast*60*.105*3.6*.55)}}
  else afterGoal(tm)}}
 else if(G.phase==='replay'){G.replay.i+=dt*60*.5;if(G.replay.i>=G.rec.length-1)afterGoal(G.replay.team)}
 else if(G.phase==='break'){G.timer-=dt;if(G.timer<=0){G.msg=null;const f=G.after;G.after=null;f&&f()}}
}
// ara kareler: fizik saniyede 60 adım; 90/120 Hz ekranda ve ağır çekimde konumlar iki adımın arasından çizilir
const LERP=[];
function keepPos(){LERP.length=0;for(const p of plist()){p.ox=p.x;p.oy=p.y;LERP.push(p)}const b=G.ball;b.ox=b.x;b.oy=b.y;LERP.push(b);LERP.g=G}
function lerpPos(k){if(LERP.g!==G){LERP.length=0;return}for(const p of LERP){p.rx=p.x;p.ry=p.y;if(Math.abs(p.x-p.ox)+Math.abs(p.y-p.oy)<46){p.x=p.ox+(p.x-p.ox)*k;p.y=p.oy+(p.y-p.oy)*k}}}
function backPos(){for(const p of LERP){p.x=p.rx;p.y=p.ry}}
// tekrar da 0,5x hızda ara karelerle oynar
function recAt(i){const n=G.rec.length-1,a=G.rec[Math.min(n,Math.floor(i))],b=G.rec[Math.min(n,Math.floor(i)+1)],k=i%1;if(!a||!b||a===b)return a;const m=(u,v)=>Math.abs(v[0]-u[0])+Math.abs(v[1]-u[1])>46?u:[u[0]+(v[0]-u[0])*k,u[1]+(v[1]-u[1])*k,...u.slice(2)];return{b:m(a.b,b.b),p:a.p.map((q,j)=>b.p[j]?m(q,b.p[j]):q)}}
function crowdLevel(){
 if(!G||G.demo||G.paused||SCREEN!=='match')return 0;const A=arena(),k=A.crowd?1:.45;
 if(G.phase==='goal'||G.phase==='replay')return .22*k;if(G.phase==='break'||G.phase==='over')return .05*k;
 const b=G.ball,dg=Math.min(Math.hypot(b.x,b.y-CY),Math.hypot(W-b.x,b.y-CY)),danger=clamp(1-dg/380,0,1);
 return (.045+(lastPhase()&&Math.abs(G.score[0]-G.score[1])<2?.05:0)+.13*danger*danger+(G.phase==='pens'?.03:0))*k;
}
function afterGoal(team){G.rec=[];G.replay=null;if(G.cfg.golden&&G.period>2&&!G.demo){G.phase='over';G.msg={type:'info',text:'Altın gol',sub:'',t:0,life:200};endMatch();return}if(G.cfg.mode==='train'){resetPositions(0);G.phase='kickoff';sfx.spawn();return}resetPositions(1-team);G.phase='countdown';G.cd=0;G.goalTxt=null}
let RI=1/60,riA=0,riN=0,pA=0,pN=0,slowN=0,fastN=0,PADON=false,arG=null;addEventListener('gamepadconnected',()=>{PADON=true});
function autoRes(dt){if(S.quality!=='auto'||dt>.2||!G||G.paused)return;if(G!==arG){arG=G;resMin=Math.max(0,resL-1);pA=pN=slowN=fastN=0}pA+=dt;pN++;if(pA<1.5)return;const a=pA/pN;pA=pN=0;if(a>RI*1.3){slowN++;fastN=0}else{slowN=0;fastN=a<RI*1.06?fastN+1:0}
 const calm=G.phase!=='play'&&G.phase!=='kickoff';if(slowN>=2&&resL<RESL.length-1&&(calm||a>RI*1.9||slowN>=6)){resL++;resMin=resL;slowN=0}else if(fastN>=20&&resL>resMin&&calm){resL--;fastN=0}}
function loop(now){
 let dt=Math.min(.1,(now-last)/1000);last=now;
 if(S.showFps){fpsN++;fpsT+=dt;if(fpsT>=.5){$('fps').textContent=Math.round(fpsN/fpsT)+' FPS';fpsN=0;fpsT=0}}
 ambT+=dt;if(ambT>.12){ambT=0;sfx.amb(crowdLevel())}
 pollPads();updTouchVis();tdBarTick(dt);
 const menu=!G||(G.demo&&SCREEN!=='champion');if(menu!==MENU){MENU=menu;document.body.classList.toggle('inMenu',menu)}
 if(menu){acc=0;if(dt<.05&&riN<90){riA+=dt;if(++riN===90)RI=riA/90}
  // menüde sahne çizilmez: ölçüm bitince döngü seyrekleşir, pil harcamaz
  if(riN<90||PADON)requestAnimationFrame(loop);else setTimeout(()=>requestAnimationFrame(loop),50);return}
 autoRes(dt);
 if(G.paused&&++PSK%12&&LAY===PLAY){requestAnimationFrame(loop);return}PLAY=LAY;
 if(G&&!G.paused){
  updateReal(dt);
  const sp=G.ts===1&&G.phase!=='pens'&&G.speed||1,mx=6*sp;acc+=dt*G.ts*sp;let n=0;while(acc>=1/60&&n<mx){keepPos();step();updateFx();acc-=1/60;n++}if(n>=mx)acc=0;
 }
 const bl=!G.paused&&G.phase!=='replay'&&LERP.length;if(bl)lerpPos(clamp(acc*60,0,1));render(dt);if(bl)backPos();requestAnimationFrame(loop);
}

/* ======================= MAÇ SONU ======================= */
function endMatch(){
 G.phase='over';const s=G.score,ps=G.penScore,c=G.cfg;
 if(G.demo){startDemo();return}
 let w=s[0]>s[1]?0:s[1]>s[0]?1:ps?(ps[0]>ps[1]?0:1):-1;G.winner=w<0?0:w;
 sfx.whistle(true);
 // kariyer (insan oynadıysa)
 const humans=[0,1].filter(t=>c.ctrl[t]!=='ai');
 if(humans.length&&c.mode!=='train'){CAREER.matches++;CAREER.seconds+=Math.round(c.dur*60*(G.period>2?1.33:1));for(const t of humans){CAREER.goals+=s[t];CAREER.shots+=G.stats.shots[t]}
  for(const t of humans){if(w===t&&s[1-t]===0&&c.mode!=='pens')unlock('clean');if(w===t&&ps&&(c.mode==='pens'||G.period>1))unlock('pen');if(G.players.filter(q=>q.team===t&&q.ctrl!=='ai').some(q=>q.st.hy>=3))unlock('hyper3')}
  if(CAREER.matches>=10)unlock('maraton');
  if(humans.length===1){const h=humans[0],ai=1-h,d=c.diffT[ai],ad=CAREER.ai[d]=CAREER.ai[d]||{w:0,l:0};if(w===h&&d>=2)unlock('zor');if(w===h&&c.td&&!c.join)unlock('td');if(w===h&&c.draft)unlock('draft');if(w===h&&c.kart)unlock('kart');if(w===h){CAREER.wins++;CAREER.streak++;CAREER.best=Math.max(CAREER.best,CAREER.streak);ad.w++}else{CAREER.streak=0;if(w>=0)ad.l++}}saveC()}
 setTimeout(()=>{if(!G||G.demo)return;G.fireworks=w>=0?6:0;if(w>=0)sfx.win();
  if(c.mode==='tour')showTourResult(w);else showEnd(w)},2200);
}

