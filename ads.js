'use strict';
/* ======================= REKLAM PANOLARI ======================= */
// Saha çevresindeki LED panolar aynı anda tek projeyi gösterir. Pano eşit bölmelere ayrılır; bölmelerin
// yarısında logo ile ad, yarısında slogan durur, yarı sürede yer değiştirirler. Bölmeler önceden çizilir,
// karede yalnız hazır resim basılır: duran panoda hesap, kırpma ya da gradyan yoktur.
const BDH=()=>FS>2?38:FS>1?26:18; // pano yüksekliği (saha birimi)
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
const disc=(x,a,b,r)=>{x.beginPath();x.arc(a,b,r,0,6.283);x.fill()};
const ADART={
 'HyperVolley':(x,w,h)=>{x.fillStyle='#ffcf5c';disc(x,w-h*1.5,h*.62,h*.46);x.fillStyle='#f3cd8a';x.beginPath();x.moveTo(w*.3,h);x.quadraticCurveTo(w*.62,h*.5,w,h*.72);x.lineTo(w,h);x.fill();x.fillStyle='#e2b066';x.beginPath();x.moveTo(w*.55,h);x.quadraticCurveTo(w*.8,h*.76,w,h*.9);x.lineTo(w,h);x.fill()},
 'HyperBackrooms':(x,w,h)=>{x.fillStyle='rgba(120,92,0,.2)';for(let i=0;i<w;i+=h*.3)x.fillRect(i,0,h*.1,h);const c=w-h*1.3;for(let i=0;i<5;i++){x.fillStyle=['#c7ab33','#a88d22','#836b14','#564406','#0f0b00'][i];const a=h*(1.25-i*.24),b=h*(.62-i*.115);x.fillRect(c-a,h/2-b,a*2,b*2)}},
 'Hyper Games':(x,w,h)=>{x.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<w;i+=h*.7){x.save();x.translate(i,h*.5);x.rotate(.785);x.fillRect(-h*.17,-h*.17,h*.34,h*.34);x.restore()}[['#e5342b',-.3,0],['#14171a',0,1],['#e5342b',.3,2]].forEach(([c,r,i])=>{x.save();x.translate(w-h*(1.95-i*.52),h*.62);x.rotate(r);rrect(x,-h*.27,-h*.42,h*.54,h*.82,h*.07);x.fillStyle='#fbfaf5';x.fill();x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=h*.02;x.stroke();x.fillStyle=c;if(i===1){x.scale(h*.019,h*.019);x.translate(-12,-13);x.fill(new Path2D(ADS[2].d[0]))}else{x.rotate(.785);x.fillRect(-h*.12,-h*.12,h*.24,h*.24)}x.restore()})},
 'VertaCut':(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#ff2d6f');g.addColorStop(1,'#ff8a3d');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<5;i++){const s=i===2,k=s?.94:.62,X=w-h*(2.9-i*.62);x.fillStyle=s?'#fff':'rgba(255,255,255,.3)';rrect(x,X-h*k*.29,h*(1-k)/2,h*k*.58,h*k,h*.07);x.fill()}x.fillStyle='#ff4a58';x.beginPath();x.moveTo(w-h*1.78,h*.3);x.lineTo(w-h*1.5,h*.5);x.lineTo(w-h*1.78,h*.7);x.fill()},
 'ReadCLI':(x,w,h)=>{let q=7;const R=()=>(q=q*48271%2147483647)/2147483647;for(let r=0;r<5;r++){let X=w-h*2.7;while(X<w-h*.3){const l=h*(.12+R()*.4);x.fillStyle=r===2?'#2fe07f':'rgba(238,246,241,'+(.16+R()*.2)+')';x.fillRect(X,h*(.14+r*.155),Math.min(l,w-h*.3-X),h*.085);X+=l+h*.09}}x.fillStyle='#2fe07f';x.fillRect(w-h*.24,h*.45,h*.1,h*.085)},
 'Vaegis':(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#5a2fc4');g.addColorStop(1,'#8757f2');x.fillStyle=g;x.fillRect(0,0,w,h);[[2.75,.12,1.25,.32,.28],[1.75,.54,1.45,.34,1],[3.3,.6,.95,.26,.18]].forEach(([a,y,l,b,o])=>{x.fillStyle='rgba(255,255,255,'+o+')';rrect(x,w-h*a,h*y,h*l,h*b,h*.14);x.fill()});x.fillStyle='#6438d2';for(let i=0;i<3;i++)disc(x,w-h*(1.35-i*.32),h*.71,h*.065)},
 'HyperShader':(x,w,h)=>{for(const[a,b,r,c]of[[2.6,.8,1.5,'#6b2fb8'],[1.7,.2,1.3,'#c2417a'],[1,.75,1.15,'#ff8a3d'],[.75,.5,.6,'#ffe3ad']]){const X=w-h*a,Y=h*b,g=x.createRadialGradient(X,Y,0,X,Y,h*r);g.addColorStop(0,c);g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(X-h*r,0,h*r*2,h)}},
 'LegendKaymak':(x,w,h)=>{const g=x.createLinearGradient(w-h*4,0,w,h);g.addColorStop(0,'#b8862b');g.addColorStop(.5,'#fff1c1');g.addColorStop(1,'#b8862b');x.fillStyle=g;for(let i=0;i<7;i++){const X=w-h*(2.6-i*.4),b=h*(.03+i*.026);x.beginPath();x.moveTo(X+h*.4,0);x.lineTo(X+h*.4+b,0);x.lineTo(X+b,h);x.lineTo(X,h);x.fill()}},
 'HyperFut':(x,w,h)=>{x.fillStyle='rgba(4,18,11,.13)';for(let i=0;i<w;i+=h*.8){x.beginPath();x.moveTo(i+h*.4,0);x.lineTo(i+h*.8,0);x.lineTo(i+h*.4,h);x.lineTo(i,h);x.fill()}x.strokeStyle='#04120b';x.lineWidth=h*.05;x.beginPath();x.arc(w-h*1.25,h*.5,h*.34,0,6.283);x.moveTo(w-h*1.25,0);x.lineTo(w-h*1.25,h);x.stroke();x.fillStyle='#04120b';disc(x,w-h*1.25,h*.5,h*.07);x.strokeRect(w-h*.42,h*.17,h*.6,h*.66)}};
const LED={k:'',m:new Map(),t0:rnd()*70},LSLOT=8,LTR=.55;
function adGoal(){const T=TEAM[G.streakTeam]||TEAM[0],g=G.goals[G.goals.length-1],fg=lum(T.color)>.45?'#0a0f0c':'#ffffff';return{n:'GOL',s:g&&!g.own&&g.name!=='?'?g.name:T.name||'',big:1,bg:T.color,fg,ac:fg,ink:T.color}}
/* tek bölme. face 0: logo, ad ve desen; face 1: slogan ve adres */
function adTile(a,face,w,q){
 const h=BDH(),id=a.n+'|'+a.s+'|'+a.bg+face+'|'+Math.round(w);let c=LED.m.get(id);if(c)return c;
 c=mkCv(Math.max(1,Math.round(w*q)),Math.max(1,Math.round(h*q)));const x=c.getContext('2d',{alpha:false});x.setTransform(c.width/w,0,0,c.height/h,0,0);x.textBaseline='middle';
 const put=(s,X,Y,k,mw,f,wt=800)=>{x.font=`${wt} ${h*k}px ${f}`;const t=x.measureText(s).width;if(t>mw)x.font=`${wt} ${h*k*mw/t}px ${f}`;x.fillText(s,X,Y);return Math.min(t,mw)},WF='"HFw","HF",sans-serif',NF='"HF","Arial Narrow",sans-serif',cen=(s,k)=>{x.textAlign='center';put(s,w/2,h*.54,k,w-h*.8,WF)};
 if(a.big){x.fillStyle=face?a.fg:a.bg;x.fillRect(0,0,w,h);x.fillStyle=face?a.bg:a.fg;cen(face?a.s:'GOL',face?.7:.86)}
 else if(!face){x.fillStyle=a.bg;x.fillRect(0,0,w,h);const wide=w>h*11;if(ADART[a.n]){x.save();if(!wide)x.globalAlpha=.4;ADART[a.n](x,w,h);x.restore()}
  const sk=h*.32,lg=h*1.45;x.fillStyle=a.ac;x.beginPath();x.moveTo(0,0);x.lineTo(lg+sk,0);x.lineTo(lg,h);x.lineTo(0,h);x.fill();
  const k=h*.76/24;x.save();x.translate((lg+sk*.5)/2-12*k,h*.12);x.scale(k,k);x.fillStyle=x.strokeStyle=a.ink;x.lineCap=x.lineJoin='round';if(a.d)x.fill(new Path2D(a.d[0]),'evenodd');if(a.l){x.lineWidth=a.lw||1.2;if(a.d)x.strokeStyle=a.ac;x.stroke(new Path2D(a.l))}x.restore();
  x.fillStyle=a.fg;put(a.n,lg+sk+h*.3,h*.54,.72,w-lg-sk-h*(wide?3.9:.7),WF)}
 else{x.fillStyle=a.ac;x.fillRect(0,0,w,h);x.fillStyle=a.ink;const two=w>h*11;if(two){const n=put(a.s,h*.6,h*.54,.54,w*.58,WF,700);x.textAlign='right';put(a.u,w-h*.6,h*.55,.46,w-n-h*2,NF,600)}else cen(a.s,.54)}
 // LED dokusu: ince yatay çizgiler, üst kenarda parlak dudak, bölme aralığı
 x.fillStyle='rgba(0,0,0,.1)';for(let i=0;i<h;i+=2)x.fillRect(0,i,w,.6);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(0,0,w,.9);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(w-.8,0,.8,h);
 LED.m.set(id,c);return c}
const GLOW=new Map();
function glowSpr(c){let s=GLOW.get(c);if(!s){s=mkCv(1,24);const x=s.getContext('2d'),g=x.createLinearGradient(0,0,0,24);g.addColorStop(0,c);g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,1,24);GLOW.set(c,s)}return s}
function drawBoards(A){
 if(!A.crowd)return;const goal=G.phase==='goal'&&!G.demo,low=S.lowFx||qName()==='dusuk',h=BDH(),q=Math.min(3,VIEW.k*Math.max(FS>1&&FS<=2?.67:.8,FS>2?zQ():VP.tz||VP.z)),k=q.toFixed(2)+h+(document.fonts?document.fonts.status:'');
 if(LED.k!==k){LED.k=k;LED.m.clear()}
 const D=MARGIN+3+h,a=W+2*MARGIN-44,s1=GY1-26+MARGIN-22,nl=Math.max(2,Math.round(a/(h*14.5)/2)*2),wl=a/nl,t=performance.now()/1000+LED.t0,N=ADS.length;
 let cur,old,f,of,u,prism=false; // şimdiki ve giden reklam, yüzleri, geçişin saniyesi
 if(goal){cur=old=adGoal();const v=t*2.2;f=Math.floor(v)&1;of=1-f;u=(v%1)/2.2;if(LED.m.size>50)LED.m.clear()}
 else{const i=Math.floor(t/LSLOT),v=t%LSLOT,half=v>=LSLOT/2;cur=ADS[i%N];if(half){old=cur;f=1;of=0;u=v-LSLOT/2}else{old=ADS[(i+N-1)%N];f=0;of=1;u=v;prism=true}
  // sıradaki bölmeler boşta, karede en çok bir tane hazırlanır: geçişte takılma olmaz
  if(v>1.5&&G.frame%5===0){const nx=ADS[(i+1)%N];for(let j=0;j<4;j++){const w=j&2?s1:wl,n=LED.m.size;adTile(nx,j&1,w,q);if(LED.m.size>n)break}}}
 if(low)u=9;
 let x0=-VP.x/VP.z-60,x1=(VW-VP.x)/VP.z+60,y0=-VP.y/VP.z-60,y1=(VH-VP.y)/VP.z+60;
 const cell=(j,w,X,lag)=>{const T=adTile(cur,(j+f)&1,w,q),e=clamp((u-lag)/.34,0,1),W1=w+.4;if(e>=1){ctx.drawImage(T,X,0,W1,h);return}
  const O=adTile(old,(j+of)&1,w,q);if(e<=0){ctx.drawImage(O,X,0,W1,h);return}
  const z=ease.ioq(e);if(prism){const s=Math.abs(Math.cos(z*3.1416)),B=z<.5?O:T;ctx.fillStyle='#050907';ctx.fillRect(X,0,W1,h);ctx.drawImage(B,X,h*(1-s)/2,W1,h*s)} // bölme kendi çevresinde döner
  else{const r=z*h,c=T.height*z;if(r<.5||h-r<.5){ctx.drawImage(r<.5?O:T,X,0,W1,h);return}ctx.drawImage(O,0,c,O.width,O.height-c,X,0,W1,h-r);ctx.drawImage(T,0,0,T.width,c,X,h-r,W1,r)}}; // alttan yukarı kayar
 const row=(Y)=>{if(Y>y1||Y+h<y0)return;ctx.translate(-MARGIN+22,Y);for(let j=0;j<nl;j++){const X=-MARGIN+22+j*wl;if(X<x1&&X+wl>x0)cell(j,wl,j*wl,j*.21/nl)}ctx.translate(MARGIN-22,-Y)};
 const side=(px,py,r,j)=>{const by=r<0?py-s1:py,bx=r<0?px:px-h;if(bx>x1||bx+h<x0||by>y1||by+s1<y0)return;ctx.save();ctx.translate(px,py);ctx.rotate(r*1.5708);cell(j,s1,0,0);ctx.restore()};
 const all=()=>{row(-D);row(H+MARGIN+3);side(-D,GY1-26,-1,0);side(-D,H+MARGIN-22,-1,1);side(W+D,-MARGIN+22,1,1);side(W+D,GY2+26,1,0)};
 // geçiş bitince pano saha resminin içine bir kez işlenir; durduğu sürece karede ayrıca çizilmez
 const L=LAYR.p,lq=L.c?L.c.width/(W+2*RIM):0;
 if(!goal&&u>LTR&&(low||lq>q*.85)&&L.c){const bk=k+cur.n+f;if(LED.bc!==L.c||LED.bk!==bk){LED.bc=L.c;LED.bk=bk;const mn=ctx,b=[x0,x1,y0,y1];x0=y0=-1e9;x1=y1=1e9;ctx=L.c.getContext('2d');ctx.setTransform(lq,0,0,lq,RIM*lq,RIM*lq);all();ctx=mn;[x0,x1,y0,y1]=b;all()}}
 else all();
 // panonun ışığı çimin kenarına vurur (yalnız yüksek kalitede, hazır resimden)
 if(!low&&qName()==='yuksek'){const s=glowSpr(cur.bg),R=MARGIN*.85,m=MARGIN+3;ctx.globalAlpha=goal?.45:.3;if(y0<0)ctx.drawImage(s,-MARGIN+22,-m,a,R);if(y1>H){ctx.save();ctx.translate(0,H+m);ctx.scale(1,-1);ctx.drawImage(s,-MARGIN+22,0,a,R);ctx.restore()}ctx.globalAlpha=1}
}
