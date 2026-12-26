'use strict';
/* ======================= REKLAM PANOLARI ======================= */
// Saha çevresindeki LED panolar aynı anda tek projeyi gösterir, birkaç saniyede bir geçişle değişir.
const BDH=()=>FS>2?32:FS>1?20:16; // pano yüksekliği (saha birimi)
const ADS=[
 {n:'HyperVolley',s:'Herkesin bir süper gücü var',u:'hypervolley.vercel.app',bg:'#1878cf',fg:'#ffffff',ac:'#ffb03d',ink:'#0b2a48',d:['M12 2.6c-3 0-4.6 2.1-4.8 4.7-.1 1.5-.6 2.3-1.7 3.7-1.2 1.6-2 3.2-2 5.2 0 3.6 3.6 5.2 8.5 5.2s8.5-1.6 8.5-5.2c0-2-.8-3.6-2-5.2-1.1-1.4-1.6-2.2-1.7-3.7C16.6 4.7 15 2.6 12 2.6ZM8.9 8.3a1.1 1.7 0 1 0 2.2 0a1.1 1.7 0 1 0-2.2 0M12.900 8.3a1.1 1.7 0 1 0 2.2 0a1.1 1.7 0 1 0-2.2 0']},
 {n:'HyperBackrooms',s:'Arkana bakma',u:'hyperbackrooms.vercel.app',bg:'#dcc248',fg:'#1b1603',ac:'#1b1603',ink:'#ecd45e',d:['M3 3h18v18H3zM9 8.5v8h6v-8z'],l:'m3 3 6 5.5M21 3l-6 5.5M3 21l6-4.5M21 21l-6-4.5'},
 {n:'Hyper Games',s:'Okey, tavla, satranç: masada 12 oyun',u:'hyperokey.vercel.app',bg:'#0d5532',fg:'#ffffff',ac:'#ff6b5e',ink:'#2b0704',d:['M12 2.5c3 3.7 8.5 6.3 8.5 11 0 2.7-1.9 4.4-4.2 4.4-1.3 0-2.4-.5-3.2-1.4.2 2 .9 3.7 2.4 5H8.5c1.5-1.3 2.2-3 2.4-5-.8.9-1.9 1.4-3.2 1.4-2.3 0-4.2-1.7-4.2-4.4 0-4.700 5.5-7.3 8.5-11Z']},
 {n:'VertaCut',s:'Uzun yayından dikey klip',u:'vertacut.vercel.app',bg:'#ff4058',fg:'#ffffff',ac:'#ffffff',ink:'#ff2d5f',d:['M2 6.5h4.6v11H2zM17.900 6.5H22v11h-4.100zM10 2h4.500a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM10.8 8.8v6.400l4-3.200z']},
 {n:'ReadCLI',s:'Terminalde kitap oku',u:'github.com/LegendKaymak/ReadCLI',bg:'#0b0e0c',fg:'#eef6f1',ac:'#eef6f1',ink:'#0b0e0c',l:'M4 6.500l6 5.500-6 5.500M12.500 18.500H20',lw:3},
 {n:'Vaegis',s:'Uçtan uca şifreli sohbet',u:'vaegischat.vercel.app',bg:'#6438d2',fg:'#ffffff',ac:'#ffffff',ink:'#6438d2',d:['M6.5 3h11A4.5 4.5 0 0 1 22 7.5v5a4.5 4.5 0 0 1-4.5 4.5H11l-5.5 4.5V17A4.5 4.5 0 0 1 2 12.5v-5A4.5 4.5 0 0 1 6.5 3ZM6.600 10a1.4 1.4 0 1 0 2.800 0a1.4 1.4 0 1 0-2.800 0M10.600 10a1.4 1.4 0 1 0 2.800 0a1.4 1.4 0 1 0-2.800 0M14.600 10a1.4 1.4 0 1 0 2.800 0a1.4 1.4 0 1 0-2.800 0']},
 {n:'HyperShader',s:'Ekran kartını terletir',u:'legendkaymak.github.io/HyperShader',bg:'#1c0f3a',fg:'#ffe3ad',ac:'#ffb84d',ink:'#1c0f3a',l:'M12.5 12.2c.2-1.3-1.7-1.7-2.5-.4-1 1.8.5 4 2.7 4 3 0 4.7-2.7 4-5.5-.9-3.3-4.4-4.8-7.7-3.7-4.2 1.4-6 5.8-4.5 9.7 1.2 3 4 4.7 7.2 4.7',lw:2.8},
 {n:'LegendKaymak',s:'Oyunlar ve uygulamalar',u:'legendkaymak.vercel.app',bg:'#0b0a10',fg:'#f6e3ae',ac:'#e9c46a',ink:'#0b0a10',d:['M3.200 5.500h2.700v10.400h4.600v2.600H3.200zM12 5.500h2.700v5.200L19 5.500h3.200l-4.900 5.700 5.200 7.300h-3.300l-4.500-6.300v6.300H12z']},
 {n:'HyperFut',s:'By LegendKaymak',u:'hyperfut.vercel.app',bg:'#2fe07f',fg:'#04120b',ac:'#04120b',ink:'#2fe07f',d:['M4 4h4.200v6h7.600V4H20v16h-4.200v-6.200H8.200V20H4z']}];
const LED={k:'',m:new Map(),t0:rnd()*70},LSLOT=7.5,LTR=.75;
function adGoal(){const T=TEAM[G.streakTeam]||TEAM[0],g=G.goals[G.goals.length-1],dk=lum(T.color)>.45,fg=dk?'#0a0f0c':'#ffffff';return{n:'GOL',s:g&&!g.own&&g.name!=='?'?g.name:T.name||'',big:1,u:'',bg:T.color,fg,ac:fg,ink:T.color}}
/* bir reklamın tekrar eden parçası bir kez çizilir: eğik logo bloğu, ad, slogan, adres */
function adTile(a,q){
 const id=a.n+'|'+a.s+'|'+a.bg;let t=LED.m.get(id);if(t)return t;const h=BDH(),m=mkCv(8,8).getContext('2d'),W8=(s,f)=>{m.font=f;return m.measureText(s).width};
 const f1=`800 ${h*.66}px "HFw","HF",sans-serif`,f2=`${a.big?800:600} ${h*(a.big?.66:.5)}px "HFw","HF",sans-serif`,f3=`600 ${h*.42}px "HF","Arial Narrow",sans-serif`,sk=h*.36,lg=a.d||a.l?h*1.5:h*.5;
 const w1=W8(a.n,f1),w2=a.s?W8(a.s,f2):0,w3=a.u?W8(a.u,f3):0,x1=lg+sk+h*.35,x2=x1+w1+h*.8,x3=x2+w2+(a.u?h*.8:0),P=Math.ceil(x3+w3+h*.9);
 const c=mkCv(P*q,h*q),x=c.getContext('2d',{alpha:false});x.setTransform(c.width/P,0,0,c.height/h,0,0);x.fillStyle=a.bg;x.fillRect(0,0,P,h);x.textBaseline='middle';
 x.fillStyle=a.ac;x.beginPath();x.moveTo(sk,0);x.lineTo(lg+sk,0);x.lineTo(lg,h);x.lineTo(0,h);x.fill();
 if(a.d||a.l){const k=h*.78/24;x.save();x.translate((lg+sk)/2-12*k,h*.11);x.scale(k,k);x.fillStyle=x.strokeStyle=a.ink;x.lineCap='round';x.lineJoin='round';if(a.d)x.fill(new Path2D(a.d[0]),'evenodd');if(a.l){x.lineWidth=a.lw||1.2;if(a.d)x.strokeStyle=a.ac;x.stroke(new Path2D(a.l))}x.restore()}
 x.fillStyle=a.fg;x.font=f1;x.fillText(a.n,x1,h*.53);x.font=f2;x.fillText(a.s,x2,h*.54);if(a.u){x.globalAlpha=.8;x.font=f3;x.fillText(a.u,x3,h*.55);x.globalAlpha=1}
 // LED dokusu: ince yatay çizgiler, üstte parlak dudak
 x.fillStyle='rgba(0,0,0,.13)';for(let i=0;i<h;i+=2)x.fillRect(0,i,P,.7);x.fillStyle='rgba(255,255,255,.22)';x.fillRect(0,0,P,.9);
 if(LED.m.size>14)LED.m.clear();LED.m.set(id,t={c,P});return t}
function drawBoards(A){
 if(!A.crowd)return;const goal=G.phase==='goal'&&!G.demo,h=BDH(),q=Math.min(3,VIEW.k*Math.max(.8,FS>2?zQ():VP.tz||VP.z)),k=q.toFixed(2)+h+(document.fonts?document.fonts.status:'');
 if(LED.k!==k){LED.k=k;LED.m.clear()}
 const t=performance.now()/1000+LED.t0,i=Math.floor(t/LSLOT),u=t%LSLOT,n=ADS.length,cur=goal?adTile(adGoal(),q):adTile(ADS[i%n],q),old=!goal&&u<LTR?adTile(ADS[(i+n-1)%n],q):null,e=old?ease.ioq(u/LTR):1,kind=i%3;
 const sp=h*(goal?9:.85),D=MARGIN+3+h,x0=-VP.x/VP.z-60,x1=(VW-VP.x)/VP.z+60,y0=-VP.y/VP.z-60,y1=(VH-VP.y)/VP.z+60;
 // yazı şeridi: parça panonun boyunca tekrarlanır, ekrana girmeyen parçalar atlanır
 const strip=(T,L,a,b,dy)=>{const s=(t*sp)%T.P;for(let x=-s;x<L;x+=T.P){const l=Math.max(0,x,a),r=Math.min(L,x+T.P,b);if(r-l<.5)continue;const z=T.c.width/T.P;ctx.drawImage(T.c,(l-x)*z,0,(r-l)*z,T.c.height,l,dy,r-l,h)}};
 const put=(px,py,r,L)=>{ // r: 0 yatay, -1 sol, 1 sağ
  const bx=r?r<0?px:px-h:px,by=r<0?py-L:py;if(bx>x1||bx+(r?h:L)<x0||by>y1||by+(r?L:h)<y0)return;
  const a=r?r<0?py-y1:y0-py:x0-px,b=r?r<0?py-y0:y1-py:x1-px;ctx.save();ctx.translate(px,py);if(r)ctx.rotate(r*1.5708);ctx.beginPath();ctx.rect(0,0,L,h);ctx.clip();
  if(!old)strip(cur,L,a,b,0);
  else if(kind===0){strip(old,L,a,b,-h*e);strip(cur,L,a,b,h*(1-e))} // aşağıdan yukarı döner
  else{strip(old,L,a,b,0);const N=kind===1?1:Math.ceil(L/(h*7)),w=L/N;ctx.save();ctx.beginPath();for(let j=0;j<N;j++)ctx.rect(j*w,0,w*e,h);ctx.clip();strip(cur,L,a,b,0);ctx.restore();ctx.fillStyle='#fff';for(let j=0;j<N;j++)ctx.fillRect(j*w+w*e-h*.12,0,h*.24,h)} // süpürme
  ctx.restore()};
 ctx.globalAlpha=goal&&G.frame%16<5?.55:1;const a=W+2*MARGIN-44,s1=GY1-26+MARGIN-22;
 put(-MARGIN+22,-D,0,a);put(-MARGIN+22,H+MARGIN+3,0,a);put(-D,GY1-26,-1,s1);put(-D,H+MARGIN-22,-1,s1);put(W+D,-MARGIN+22,1,s1);put(W+D,GY2+26,1,s1);ctx.globalAlpha=1;
 // panonun ışığı çimin kenarına vurur
 if(!S.lowFx&&qName()!=='dusuk'){const c=goal?TEAM[G.streakTeam].color:ADS[i%n].bg,gl=(X,Y,X2,Y2,rx,ry,rw,rh)=>{const g=ctx.createLinearGradient(X,Y,X2,Y2);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(rx,ry,rw,rh)},m=MARGIN+3,R=MARGIN*.9;ctx.globalAlpha=(goal?.5:.3)*(old?e:1);ctx.globalCompositeOperation='lighter';
  if(y0<0)gl(0,-m,0,-m+R,-MARGIN+22,-m,a,R);if(y1>H)gl(0,H+m,0,H+m-R,-MARGIN+22,H+m-R,a,R);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
}
