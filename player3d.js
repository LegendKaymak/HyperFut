'use strict';
/* ======================= YÜRÜYEN OYUNCU (3B) =======================
   Hazır model yok: gövde her karede iskeletten örülür. Yürüyüş döngüsü kalça, diz, ayak ve omuz açılarından gelir,
   leğen yüksekliği yere basan ayaktan hesaplanır; bu yüzden ayak kaymaz. Birim metre, z ekseni kameraya bakar. */
const P3=(()=>{
 const SEG=18,MAXV=3600,FL=12,V=new Float32Array(MAXV*FL),I=[];let n=0,idx=null,built=false;
 const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mixv=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
 const TAU=6.28318,wr=x=>{x=(x%TAU+TAU)%TAU;return x>Math.PI?x-TAU:x},gs=(x,c,w)=>{const q=wr(x-c)/w;return Math.exp(-q*q)},ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 const COS=[],SIN=[];for(let i=0;i<=SEG;i++){COS.push(Math.cos(i/SEG*TAU));SIN.push(Math.sin(i/SEG*TAU))}
 // halkaları birbirine ören yüzey. satır: merkez c, yan s, ön f, yarıçaplar a b, renk k, malzeme m (0 mat, 1 forma dokusu, 2 ten, 3 saç/kramponda parlak)
 function loft(R,o={}){const st=n,q=o.q||1;for(let r=0;r<R.length;r++){const w=R[r],pv=R[Math.max(0,r-1)],nx=R[Math.min(R.length-1,r+1)],t=nrm(sub(nx.c,pv.c)),dl=Math.hypot(...sub(nx.c,pv.c))||1,da=(nx.a+nx.b-pv.a-pv.b)*.5/dl;
   for(let i=0;i<=SEG;i++){let cs=COS[i],sn=SIN[i];if(q!==1){cs=Math.sign(cs)*Math.pow(Math.abs(cs),q);sn=Math.sign(sn)*Math.pow(Math.abs(sn),q)}let a=w.a,b=w.b;if(o.w){const k=o.w(r,COS[i],SIN[i]);a*=k;b*=k}
    const j=n*FL;V[j]=w.c[0]+w.s[0]*cs*a+w.f[0]*sn*b;V[j+1]=w.c[1]+w.s[1]*cs*a+w.f[1]*sn*b;V[j+2]=w.c[2]+w.s[2]*cs*a+w.f[2]*sn*b;
    const N=nrm([w.s[0]*COS[i]*b+w.f[0]*SIN[i]*a-t[0]*da*a,w.s[1]*COS[i]*b+w.f[1]*SIN[i]*a-t[1]*da*a,w.s[2]*COS[i]*b+w.f[2]*SIN[i]*a-t[2]*da*a]);V[j+3]=N[0];V[j+4]=N[1];V[j+5]=N[2];
    const k=o.k?o.k(r,COS[i],SIN[i])||w.k:w.k;V[j+6]=k[0];V[j+7]=k[1];V[j+8]=k[2];V[j+9]=o.uv?.5+(o.uv[r][0]*cs)/240:i/SEG*4;V[j+10]=o.uv?o.uv[r][1]/240:r*.3;V[j+11]=w.m||0;n++}}
  if(!built)for(let r=0;r<R.length-1;r++)for(let i=0;i<SEG;i++){const a=st+r*(SEG+1)+i,b=a+SEG+1;I.push(a,b,a+1,a+1,b,b+1)}}
 // kırık çizgiyi (kalça, diz, bilek) yumuşak büken yol
 const path=(A,B,C)=>{const l1=Math.hypot(...sub(B,A)),l2=Math.hypot(...sub(C,B)),h=l1/(l1+l2),at=t=>t<h?mixv(A,B,t/h):mixv(B,C,(t-h)/(1-h));return t=>{const e=.075,p=at(Math.max(0,t-e)),m=at(t),u=at(Math.min(1,t+e));return{c:[(p[0]+m[0]*2+u[0])/4,(p[1]+m[1]*2+u[1])/4,(p[2]+m[2]*2+u[2])/4],t:nrm(sub(u,p))}}};
 const tube=(P,list,fw)=>list.map(([t,a,b,k,m])=>{const p=P(t),s=nrm(crs(p.t,fw)),f=nrm(crs(s,p.t));return{c:p.c,s,f,a,b,k,m}});
 const lerpT=(T,x)=>{let i=0;while(i<T.length-2&&x>T[i+1][0])i++;const a=T[i],b=T[i+1],t=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])));return a.map((v,j)=>v+(b[j]-v)*t)};
 /* ph: yürüyüş evresi (0 sol topuk yere değer). K: renkler. Dönen değer: ayak ve gövde konumları */
 function build(ph,K,t){n=0;
  const leg=s=>{const q=s<0?ph:ph+Math.PI,hip=.43*Math.cos(q)+.06,kn=.07+.2*gs(q,.5,.42)+1.02*gs(q,4.3,.72),ft=.34*gs(q,6.1,.4)-.98*gs(q,3.62,.6);return{s,q,hip,kn,ft}};
  const LG=[leg(-1),leg(1)],yaw=.13*Math.cos(ph),roll=.045*Math.sin(ph),sway=.02*Math.sin(ph);
  // leğen 0'da iken bacakları kur, en alçak noktaya göre yükselt
  let low=1e9;for(const L of LG){const H=[L.s*.092*Math.cos(yaw)+sway,-.02-L.s*roll*.9*.1,L.s*-.092*Math.sin(yaw)],ab=.035*L.s*(1-1.3*Math.max(0,Math.cos(L.q)*.6+.4)),d1=nrm([ab-sway*.4,-Math.cos(L.hip),Math.sin(L.hip)]),kA=add(H,d1,.43),a2=L.hip-L.kn,d2=nrm([-L.s*.02-sway*.5,-Math.cos(a2),Math.sin(a2)]),an=add(kA,d2,.405),fw=nrm([L.s*.13,Math.sin(L.ft),Math.cos(L.ft)]),up=nrm([0,Math.cos(L.ft),-Math.sin(L.ft)]),heel=add(add(an,fw,-.065),up,-.075),toe=add(add(an,fw,.185),up,-.075);Object.assign(L,{H,kA,an,fw,up,heel,toe});low=Math.min(low,heel[1],toe[1])}
  const py=-low,Y=p=>[p[0],p[1]+py,p[2]];
  // gövde çatısı: leğen ile göğüs ters döner
  const tw=y=>yaw*(1-1.9*ss(.0,.42,y)),base=[sway,py,0],SP=(x,y,z)=>{const a=tw(y),c=Math.cos(a),s=Math.sin(a),lean=y*.045+.012*Math.sin(ph*2+.6)*y,ro=roll*(1-2*ss(.05,.45,y));return[base[0]*(1-.55*ss(0,.5,y))+x*c+z*s-ro*y*.15,base[1]+y*Math.cos(lean)+x*ro,base[2]+z*c-x*s+y*lean]};
  const BR=(y,a,b,k,m,dx=0,dz=0)=>{const c=SP(dx,y,dz),s=nrm(sub(SP(dx+.1,y,dz),c)),f=nrm(sub(SP(dx,y,dz+.1),c));return{c,s,f,a,b,k,m}};
  // bacaklar: ten, çorap, krampon
  for(const L of LG){const A=Y(L.H),B=Y(L.kA),C=Y(L.an),P=path(A,B,C),fw=[L.s*.1,0,1];
   loft(tube(P,[[.02,.085,.09,K.skin,2],[.18,.083,.09,K.skin,2],[.34,.073,.08,K.skin,2],[.45,.059,.064,K.skin,2],[.51,.055,.063,K.skin,2],[.57,.052,.058,K.skin,2],[.6,.054,.062,K.skin,2]],fw));
   loft(tube(P,[[.585,.055,.06,K.trim,0],[.6,.0595,.067,K.trim,0],[.625,.0595,.068,K.trim,0],[.63,.0585,.068,K.sock,0],[.68,.0575,.071,K.sock,0],[.75,.054,.066,K.sock,0],[.84,.043,.05,K.sock,0],[.93,.036,.041,K.sock,0],[1,.036,.043,K.sock,0]],fw));
   const F=(z,y,a,b,k,m=3)=>{const c=add(add(C,L.fw,z),L.up,y),s=nrm(crs(L.up,L.fw));return{c,s,f:L.up,a,b,k,m}};
   loft([F(-.085,-.03,.008,.01,K.boot),F(-.08,-.033,.026,.034,K.boot),F(-.05,-.03,.036,.046,K.boot),F(0,-.028,.038,.05,K.boot),F(.05,-.038,.041,.04,K.boot),F(.1,-.047,.046,.032,K.boot),F(.15,-.053,.044,.025,K.boot),F(.185,-.057,.032,.019,K.boot),F(.2,-.06,.01,.008,K.boot)]);
   // şort paçası: bacağı gecikmeyle izler
   const lag=.012*Math.sin(L.q+.9),P2=t=>{const p=P(t);return{c:[p.c[0]+L.s*.006,p.c[1],p.c[2]+lag*t*2.4],t:p.t}};
   loft(tube(P2,[[.0,.098,.11,K.short,0],[.1,.108,.118,K.short,0],[.22,.108,.116,K.short,0],[.33,.106,.112,K.short,0],[.385,.107,.113,K.short,0],[.39,.1,.106,K.short,0]],fw),{k:(r,c)=>(L.s*-c>.86)?K.trim:null,w:(r,c,s)=>1+r*.007*Math.sin(Math.atan2(s,c)*4+L.q)});L.F=C}
  loft([BR(.1,.15,.108,K.short,0),BR(.04,.163,.118,K.short,0),BR(-.03,.168,.125,K.short,0),BR(-.085,.15,.118,K.short,0),BR(-.12,.09,.09,K.short,0),BR(-.135,.02,.03,K.short,0)]);
  // forma gövdesi: etek kısmı rüzgarla ve adımla dalgalanır
  const hem=(y,k)=>[-.011*Math.sin(ph-.8)*k,.012*Math.sin(ph*2-1)*k],T=[[-.075,.186,.138,62,226],[-.06,.19,.142,62,222],[.0,.184,.137,60,203],[.08,.175,.127,58,177],[.17,.176,.125,57,148],[.26,.19,.132,57,119],[.345,.204,.135,57,92],[.41,.206,.126,57,71],[.455,.182,.106,55,56],[.487,.148,.09,46,45],[.512,.108,.076,34,36],[.53,.078,.068,25,29]];
  loft(T.map(([y,a,b],r)=>{const[dx,dz]=hem(y,ss(.25,-.08,y));return BR(y,a,b,K.shirt,1,dx,dz)}),{q:.9,uv:T.map(x=>[x[3],x[4]]),w:(r,c,s)=>1+ss(6,0,r)*.022*Math.sin(Math.atan2(s,c)*5+ph+r*.5)});
  loft([BR(.522,.08,.07,K.trim,0),BR(.534,.077,.068,K.trim,0),BR(.541,.071,.063,K.trim,0),BR(.538,.062,.056,K.trim,0)]);
  // kollar: aynı taraftaki bacağın tersine salınır
  for(const s of[-1,1]){const q=s<0?ph:ph+Math.PI,sw=-.4*Math.cos(q+.15)-.02,ab=.2+.03*Math.sin(ph*2),el=.36+.26*Math.max(0,-Math.cos(q)),S0=SP(s*.186,.437,-.004),hd=tw(.44),dir=(a,b)=>{const v=[s*Math.sin(b),-Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b)],c=Math.cos(hd),z=Math.sin(hd);return[v[0]*c+v[2]*z,v[1],v[2]*c-v[0]*z]},E=add(S0,dir(sw,ab),.285),Wp=add(E,dir(sw+el,ab*.35),.25),P=path(S0,E,Wp),fw=[0,.2,1];
   loft(tube(P,[[.1,.052,.058,K.skin,2],[.3,.052,.057,K.skin,2],[.44,.045,.049,K.skin,2],[.53,.043,.046,K.skin,2],[.63,.048,.05,K.skin,2],[.78,.041,.042,K.skin,2],[.93,.031,.029,K.skin,2],[1,.03,.025,K.skin,2]],fw));
   const hdir=nrm(add(dir(sw+el+.12,ab*.1),[0,0,0])),hs=nrm(crs(hdir,[s,0,0])),H=(d,a,b,o=0)=>({c:add(add(Wp,hdir,d),hs,o),s:hs,f:nrm(crs(hdir,hs)),a,b,k:K.skin,m:2});
   loft([H(-.01,.027,.024),H(.03,.04,.025),H(.07,.047,.026),H(.105,.044,.026),H(.14,.037,.025,.004),H(.17,.027,.02,.01),H(.185,.009,.008,.014)]);loft([H(.02,.012,.013,.026),H(.055,.014,.013,.045),H(.085,.012,.011,.05),H(.105,.005,.005,.05)]);
   const sh=(c,a,b,k,t)=>({c,a,b,k,t}),up=[SP(s*.06,.478,-.004),SP(s*.125,.462,-.004),SP(s*.18,.438,-.002)],pr=[...up,P(.12).c,P(.2).c,P(.29).c,P(.35).c,P(.36).c,P(.385).c,P(.39).c],rd=[[.05,.06],[.062,.075],[.071,.08],[.074,.079],[.075,.078],[.0755,.078],[.076,.078],[.0765,.079],[.077,.079],[.069,.071]];
   loft(pr.map((c,i)=>{const t=nrm(sub(pr[Math.min(9,i+1)],pr[Math.max(0,i-1)])),sd=nrm(crs(t,fw)),f=nrm(crs(sd,t));return{c,s:sd,f,a:rd[i][0],b:rd[i][1],k:i>6?K.trim:s<0?K.slL:K.slR,m:0}}),{w:(r,c,z)=>1+(r>3?.012*Math.sin(Math.atan2(z,c)*4+q):0)})}
  // boyun, baş, saç
  const nod=.02*Math.sin(ph*2+1),HD=(y,a,b,k,m,dz=0)=>{const w=BR(.6,a,b,k,m),c=SP(0,.528,.012);a*=1.11;b*=1.06;return{c:[c[0]*.7+sway*.2,c[1]+y,c[2]+dz+nod*y+.004],s:[1,0,.04*Math.sin(ph)],f:[-.04*Math.sin(ph),nod,1],a,b,k,m}};
  loft([BR(.47,.066,.07,K.skin,2),BR(.53,.057,.062,K.skin,2),HD(.02,.05,.057,K.skin,2),HD(.075,.05,.058,K.skin,2,.006)]);
  const hd=[[.045,.012,.014,.05],[.052,.034,.038,.045],[.068,.052,.066,.026],[.095,.063,.084,.012],[.125,.07,.093,.006],[.155,.0735,.097,.003],[.185,.0755,.099,.0],[.215,.076,.1,-.003],[.245,.073,.097,-.006],[.27,.062,.084,-.008],[.29,.04,.058,-.01],[.298,.008,.012,-.01]];
  loft(hd.map(([y,a,b,z])=>HD(y,a,b,K.skin,2,z)),{q:.94,w:(r,c,s)=>{const f=Math.max(0,s);let k=1;const m=Math.abs(c);if(r===5||r===6)k+=.13*Math.exp(-m*m*130)*f*(r===5?1.25:.7);if(r===4)k+=.05*Math.exp(-m*m*60)*f;if(r===7)k+=.018*f;if(r===6)k-=.045*Math.exp(-Math.pow(m-.4,2)*70)*f;return k}});
  for(const s of[-1,1]){const E=(y,a,b)=>{const w=HD(y,a,b,K.skin,2,-.006);w.c=[w.c[0]+s*.085,w.c[1],w.c[2]];return w};loft([E(.135,.003,.004),E(.143,.009,.012),E(.165,.012,.017),E(.187,.011,.016),E(.198,.003,.005)])}
  loft([[.13,.0755,.085,-.022],[.17,.0785,.094,-.014],[.205,.0815,.1,-.008],[.235,.0835,.1055,-.004],[.262,.079,.101,-.005],[.288,.064,.083,-.008],[.306,.04,.053,-.01],[.314,.008,.01,-.011]].map(([y,a,b,z])=>HD(y,a,b,K.hair,3,z)),{q:.95,w:(r,c,s)=>{const f=ss(.25,.7,s);return r<3?1-f*[.4,.3,.16][r]:1+.012*Math.sin(Math.atan2(s,c)*9+r*2)}});
  if(!built){built=true;idx=new Uint16Array(I)}
  return{n,feet:LG.map(L=>[L.F[0],L.F[2]+.015,Math.max(0,Math.min(L.heel[1],L.toe[1])+py)]),chest:SP(0,.258,0)}}
 return{V,FL,build,get idx(){return idx},get n(){return n}}})();
/* forma dokusu: karttakiyle aynı desen, gölgesiz; ışığı sahne verir */
const kitTex=(ti,W=512)=>{const T=TEAMS[ti];return`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="0 0 240 240"><rect width="240" height="240" fill="${T.c1}"/><g transform="translate(52 0)">${kitShapes(ti,136,240)}</g><svg x="137" y="82" width="24" height="24" viewBox="0 0 64 64">${crestIn(ti)}</svg></svg>`.replace(/font-family="[^"]*"/g,'font-family="Arial,Roboto,sans-serif"')};
