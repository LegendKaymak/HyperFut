'use strict';
/* ======================= KART OYUNCUSU =======================
   Kartlardaki sırtı dönük oyuncu: walkout'taki gerçek model ve kumaş bir kez çizilip katmanlara ayrıldı (fig.webp).
   Burada kulübün forması bu katmanlara giydirilir: desen kumaşın kıvrımını izler, ışık ve gölge resimden gelir.
   Vücut siyahtır, kenar ışığı kulüp rengindedir. */
const FIG=(()=>{
 const J={"W":320,"H":400,"cu":[-1.19254,-0.00768,1.10571],"cv":[-0.00854,1.38731,-0.42517],"rg":0.08032,"hb":[102,0,120,176],"np":12,"sw":1440,"sh":1152};let D=null,rd=null;const KT=new Map(),OUT=new Map();let OUTN=0;
 const src=()=>window.FIGSRC||'fig.webp';
 // resimdeki gri karolar: ışık, parlama, forma, kol, şerit, saydamlık, doku sapması ve altı saç tipi
 const ready=()=>rd=rd||new Promise((ok,no)=>{const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=J.sw;c.height=J.sh;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,J.sw,J.sh).data,tile=(X,Y,w,h)=>{const o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let i=0,p=((Y+y)*J.sw+X)*4;i<w;i++,p+=4)o[y*w+i]=d[p];return o};
   const T=[...Array(8)].map((_,i)=>tile(i%4*J.W,(i/4|0)*J.H,J.W,J.H)),[hx,hy,hw,hh]=J.hb,H=[...Array(18)].map((_,i)=>tile(i%J.np*hw,2*J.H+(i/J.np|0)*hh,hw,hh));
   const mk=k=>{const w=J.W/k,h=J.H/k,dn=(t,W,w1,h1)=>{if(k===1)return t;const o=new Uint8Array(w1*h1);for(let y=0;y<h1;y++)for(let i=0;i<w1;i++){const a=(y*W+i)*2;o[y*w1+i]=t[a]+t[a+1]+t[a+W]+t[a+W+1]>>2}return o},t=T.map(a=>dn(a,J.W,w,h)),n=w*h,U=new Float32Array(n),V=new Float32Array(n);
    for(let y=0,i=0;y<h;y++)for(let X=0;X<w;X++,i++){U[i]=1-(J.cu[0]*X/w+J.cu[1]*y/h+J.cu[2]+(t[6][i]-128)/127*J.rg);V[i]=J.cv[0]*X/w+J.cv[1]*y/h+J.cv[2]+(t[7][i]-128)/127*J.rg}
    const hs=[],hair=q=>hs[q]||(hs[q]=(()=>{const S=t[1].slice(),A=t[5].slice(),M=t[2].slice(),a=[0,1,2].map(j=>dn(H[q*3+j],hw,hw/k,hh/k));for(let y=0;y<hh/k;y++)for(let X=0;X<hw/k;X++){const i=(y+hy/k)*w+X+hx/k,j=y*hw/k+X;S[i]=a[0][j];A[i]=a[1][j];M[i]=a[2][j]}return{S,A,M}})());return{w,h,L:t[0],SL:t[3],TR:t[4],U,V,hair}},O={};
   D=k=>O[k]||(O[k]=mk(k));ok()}catch(e){no(e)}};im.onerror=()=>{rd=null;no(Error('fig'))};const go=()=>{im.src=src()};document.readyState==='complete'?go():addEventListener('load',()=>setTimeout(go,60))});
 // kulübün sırt deseni, isim ve numara
 function kit(ci){const c=CHARS[ci],T=TEAMS[c.team],key=T.code+c.num+c.name;let k=KT.get(key);if(k)return k;const Z=512,e=document.createElement('canvas');e.width=e.height=Z;const x=e.getContext('2d',{willReadFrequently:true}),q=kitOf(T.code),R=(a,b,w,h)=>x.fillRect(a,b,w,h),pl=q==='str'||q==='hoop',ink=inkOn(T.c1),nm=backName(ci).toLocaleUpperCase('tr');x.scale(Z/240,Z/240);x.fillStyle=T.c1;R(0,0,240,240);x.fillStyle=T.c2;
  if(q==='str'){const s=152/9;for(let i=-3;i<13;i+=2)R(44+i*s,0,s,240)}else if(q==='half')R(120,0,120,240);else if(q==='sash'){x.beginPath();x.moveTo(36,20);x.lineTo(36,78);x.lineTo(204,214);x.lineTo(204,154);x.fill()}else if(q==='hoop')for(let i=1;i<10;i+=2)R(0,i*25,240,25);else if(q==='cen')R(94,0,52,240);else if(q==='chest')R(0,88,240,46);
  if(pl){x.fillStyle=T.c1;R(66,42,108,124)}
  x.textAlign='center';x.fillStyle=ink;x.strokeStyle=T.c1;x.lineJoin='round';let z=24;do{x.font=`800 ${z}px HFb,Arial`;z--}while(z>10&&x.measureText(nm).width>112);const no=String(c.num);
  if(!pl&&q!=='plain'){x.lineWidth=4;x.strokeText(nm,120,62)}x.fillText(nm,120,62);x.font='800 124px HFb,Arial';x.save();x.translate(120,161);x.scale(no.length>1?.86:.95,1);if(!pl){x.lineWidth=8;x.strokeText(no,0,0)}x.fillText(no,0,0);x.restore();
  const half=q==='half',tr=cdist(T.c1,T.c2)<60?shade(T.c1,-.35):T.c2;k={d:x.getImageData(0,0,Z,Z).data,Z,sl:[hexRgb(half?T.c2:T.c1),hexRgb(T.c1)],tr:hexRgb(tr)};if(KT.size>24)KT.delete(KT.keys().next().value);KT.set(key,k);return k}
 // md: '' giyinik, 'd' siyah siluet, 's' yalnız forma. s: 1 tam, 2 yarım boy
 function get(ci,s=1,md='',tint){const key=ci+'|'+s+md+(tint||'');let o=OUT.get(key);if(o)return o;const F=D(s),{w,h,L,SL,TR,U,V}=F,{S,A,M}=F.hair(hairOf(ci)),k=kit(ci),t=k.d,Z=k.Z,g=hexRgb(tint||glow(CHARS[ci].team)).map(v=>(v*.62+255*.38)/255),e=document.createElement('canvas');e.width=w;e.height=h;const x=e.getContext('2d'),im=x.createImageData(w,h),p=im.data,dk=md==='d',so=md==='s';
  for(let i=0,j=0;i<w*h;i++,j+=4){const a=A[i];if(!a)continue;const m=M[i]/255;let r=0,G=0,b=0,sh=1;
   if(m>.004&&!dk){const a1=Math.min(Z-1.01,Math.max(0,U[i]*Z)),b1=Math.min(Z-1.01,Math.max(0,V[i]*Z)),X=a1|0,Y=b1|0,fx=a1-X,fy=b1-Y,q=(Y*Z+X)*4,q2=q+Z*4,w0=(1-fx)*(1-fy),w1=fx*(1-fy),w2=(1-fx)*fy,w3=fx*fy;r=t[q]*w0+t[q+4]*w1+t[q2]*w2+t[q2+4]*w3;G=t[q+1]*w0+t[q+5]*w1+t[q2+1]*w2+t[q2+5]*w3;b=t[q+2]*w0+t[q+6]*w1+t[q2+2]*w2+t[q2+6]*w3;
    const sl=SL[i]/255,tr=TR[i]/255;if(sl>0){const c=k.sl[i%w<w/2?0:1];r+=(c[0]-r)*sl;G+=(c[1]-G)*sl;b+=(c[2]-b)*sl}if(tr>0){const c=k.tr;r+=(c[0]-r)*tr;G+=(c[1]-G)*tr;b+=(c[2]-b)*tr}
    const l=L[i]/255*1.12*m;sh=1-m*.72*Math.min(1,(r+G+b)/560);r*=l;G*=l;b*=l}
   const s1=S[i]*(dk?1.15:1)*sh;p[j]=r+s1*g[0];p[j+1]=G+s1*g[1];p[j+2]=b+s1*g[2];p[j+3]=so?a*m:a}
  x.putImageData(im,0,0);if((OUTN+=w*h)>5.2e6)for(const[k0,v]of OUT){OUT.delete(k0);OUTN-=v.width*v.height;if(OUTN<4e6)break}OUT.set(key,e);return e}
 return{ready,get,has:(ci,s,md,t)=>OUT.has(ci+'|'+s+md+t),get ok(){return!!D},W:J.W,H:J.H}})();
/* <hf-fig c="oyuncu" s="1|2" m="d|s">: kart metni içinden çağrılır, hazır olunca kendini çizer */
const FQ=[];let FQR=0;
function figPump(){FQR=0;const t=performance.now();while(FQ.length&&performance.now()-t<6){const e=FQ.shift();if(e.isConnected)e.put();else e.on=0}if(FQ.length)FQR=requestAnimationFrame(figPump)}
if(window.customElements&&!customElements.get('hf-fig'))customElements.define('hf-fig',class extends HTMLElement{
 put(){const a=n=>this.getAttribute(n),q=FIG.get(+a('c'),+a('s')||1,a('m')||'',a('t')||''),c=document.createElement('canvas');c.width=q.width;c.height=q.height;c.getContext('2d').drawImage(q,0,0);this.replaceChildren(c)}
 connectedCallback(){if(this.on)return;this.on=1;const go=()=>{const a=n=>this.getAttribute(n);if(FIG.has(+a('c'),+a('s')||1,a('m')||'',a('t')||''))this.put();else{FQ.push(this);if(!FQR)FQR=requestAnimationFrame(figPump)}};if(FIG.ok)go();else FIG.ready().then(()=>document.fonts?document.fonts.ready:0).then(go).catch(()=>{this.innerHTML=pShirt(+this.getAttribute('c'),120,true);this.classList.add('fb')})}});
