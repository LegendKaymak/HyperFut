'use strict';
/* ======================= YÜRÜYEN OYUNCU =======================
   Gövde gerçek insan ağıdır (MakeHuman, CC0), yürüyüş gerçek bir insandan kaydedilmiştir (CMU hareket arşivi).
   Forma ve şortun kıvrımları önceden kumaş fiziğiyle hesaplandı; burada 8 temel kıvrımın karışımı olarak geri gelir.
   Birim metre; oyuncu kendi uzayında +z yönüne bakar. Veri pmesh.js içindedir, ilk walkout'tan önce yüklenir. */
const P3=(()=>{
 let M=null,ld=null;
 // sıkıştırılmış veriyi açar (RFC 1951)
 function inflate(s,n){const o=new Uint8Array(n);let p=0,w=0,b=0,c=0,end=0;
  const bits=k=>{while(c<k){b|=s[p++]<<c;c+=8}const v=b&(1<<k)-1;b>>>=k;c-=k;return v};
  const tree=L=>{const C=new Uint16Array(16),S=new Uint16Array(L.length),O=new Uint16Array(17);for(const l of L)C[l]++;C[0]=0;for(let i=1;i<16;i++)O[i+1]=O[i]+C[i];for(let i=0;i<L.length;i++)if(L[i])S[O[L[i]]++]=i;return{C,S}};
  const sym=t=>{let e=0,f=0,x=0;for(let l=1;l<16;l++){if(!c){b=s[p++];c=8}e|=b&1;b>>>=1;c--;const n=t.C[l];if(e-n<f)return t.S[x+e-f];x+=n;f=f+n<<1;e<<=1}throw Error('veri')};
  const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DX=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
  while(!end){end=bits(1);const t=bits(2);if(t===0){b=c=0;const l=s[p]|s[p+1]<<8;p+=4;o.set(s.subarray(p,p+l),w);w+=l;p+=l;continue}
   let A,D;if(t===1){const l=new Uint8Array(288);l.fill(8,0,144);l.fill(9,144,256);l.fill(7,256,280);l.fill(8,280);A=tree(l);D=tree(new Uint8Array(30).fill(5))}
   else{const nl=bits(5)+257,nd=bits(5)+1,nc=bits(4)+4,l=new Uint8Array(19);for(let i=0;i<nc;i++)l[[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15][i]]=bits(3);const h=tree(l),z=new Uint8Array(nl+nd);let i=0;while(i<nl+nd){const q=sym(h);if(q<16)z[i++]=q;else{const v=q===16?z[i-1]:0;let r=q===16?3+bits(2):q===17?3+bits(3):11+bits(7);while(r--)z[i++]=v}}A=tree(z.subarray(0,nl));D=tree(z.subarray(nl))}
   for(;;){const q=sym(A);if(q<256)o[w++]=q;else if(q===256)break;else{let l=LB[q-257]+bits(LX[q-257]);const e=sym(D);let f=w-DB[e]-bits(DX[e]);while(l--)o[w++]=o[f++]}}}
  return o}
 function open(){const bin=atob(window.PMESH),s=new Uint8Array(bin.length);for(let i=0;i<s.length;i++)s[i]=bin.charCodeAt(i);const r=inflate(s,1<<19),hl=r[0]|r[1]<<8|r[2]<<16,h=JSON.parse(new TextDecoder().decode(r.subarray(4,4+hl)));let at=4+hl;const sec=h.sec.map(n=>{const a=r.subarray(at,at+n);at+=n;return a});
  const i16=a=>{const n=a.length/2,o=new Int32Array(n);for(let i=0;i<n;i++){const u=a[i]|a[i+n]<<8;o[i]=u>>>1^-(u&1)}return o},n=h.n,J=h.par.length,NF=h.nf,K=h.k;
  // köşe konumları, üçgenler
  const P=new Float32Array(n*3),q=i16(sec[0]);for(let k=0;k<3;k++){let v=0;for(let i=0;i<n;i++){v+=q[k*n+i];P[i*3+k]=v/h.sc}}
  const I=new Uint16Array(h.t*3),c=i16(sec[1]);let hw=0;for(let i=0;i<I.length;i++){const x=hw-c[i];I[i]=x;if(x===hw)hw++}
  // sabit köşe verisi: dikiş yeri konumu + malzeme (4 float), kemikler ve ağırlıklar (8 bayt)
  const ab=new ArrayBuffer(n*24),fl=new Float32Array(ab),by=new Uint8Array(ab),mt=new Uint8Array(n);for(const[m,a,k]of h.p)mt.fill(m,a,a+k);
  for(let i=0;i<n;i++){fl[i*6]=P[i*3];fl[i*6+1]=P[i*3+1];fl[i*6+2]=P[i*3+2];fl[i*6+3]=mt[i];const a=sec[3][i],b=sec[3][n+i];by.set([sec[2][i],sec[2][n+i],sec[2][2*n+i],0,a,b,255-a-b,0],i*24+16)}
  // yürüyüş: kare sınırında işaret değiştirmeyen dördeyler, başa ve sona eklenen komşu kareler
  const qd=i16(sec[6]),Q=new Float32Array((NF+3)*J*4);for(let j=0;j<J;j++)for(let k=0;k<4;k++){let v=0;for(let f=0;f<NF;f++){v+=qd[(j*4+k)*NF+f];Q[((f+1)*J+j)*4+k]=v/16383}}
  const cp=(a,b,ref)=>{for(let j=0;j<J;j++){let d=0;for(let k=0;k<4;k++)d+=Q[(b*J+j)*4+k]*Q[(ref*J+j)*4+k];for(let k=0;k<4;k++)Q[(a*J+j)*4+k]=Q[(b*J+j)*4+k]*(d<0?-1:1)}};cp(0,NF,1);cp(NF+1,1,NF);cp(NF+2,2,NF+1);
  M={...h,J,P,I,ab,Q,V:new Int8Array(sec[4].buffer,sec[4].byteOffset,sec[4].length),H:new Int8Array(sec[5].buffer,sec[5].byteOffset,sec[5].length),D:new Float32Array(n*6),B:new Float32Array(J*12),W:new Float32Array(J*3),RM:new Float32Array(J*9),co:new Float32Array(K),hair:h.hair,style:-1};
  const D=M.D;for(let i=0;i<n;i++){D[i*6]=P[i*3];D[i*6+1]=P[i*3+1];D[i*6+2]=P[i*3+2]}normals(0,n,0,h.t);return M}
 // [v0,v1) köşelerinin yüzey yönlerini [t0,t1) üçgenlerinden hesaplar
 function normals(v0,v1,t0,t1){const D=M.D,I=M.I;for(let i=v0;i<v1;i++){D[i*6+3]=0;D[i*6+4]=0;D[i*6+5]=0}
  for(let t=t0*3;t<t1*3;t+=3){const a=I[t]*6,b=I[t+1]*6,c=I[t+2]*6,x=D[a],y=D[a+1],z=D[a+2],ux=D[b]-x,uy=D[b+1]-y,uz=D[b+2]-z,vx=D[c]-x,vy=D[c+1]-y,vz=D[c+2]-z,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;D[a+3]+=nx;D[a+4]+=ny;D[a+5]+=nz;D[b+3]+=nx;D[b+4]+=ny;D[b+5]+=nz;D[c+3]+=nx;D[c+4]+=ny;D[c+5]+=nz}
  for(let i=v0;i<v1;i++){const j=i*6,l=1/(Math.hypot(D[j+3],D[j+4],D[j+5])||1);D[j+3]*=l;D[j+4]*=l;D[j+5]*=l}}
 const tr=k=>{let s=0;for(let i=0;i<k;i++)s+=M.p[i][3];return s};
 // saç tipi: aynı kapak, başka biçim
 function hair(k){if(!M||M.style===k)return false;M.style=k;const L=M.p.length-1,[,a,n]=M.p[L],H=M.H,s=M.hs,o=k*3*n;for(let i=0;i<n;i++)for(let c=0;c<3;c++)M.D[(a+i)*6+c]=M.P[(a+i)*3+c]+H[o+c*n+i]*s;normals(a,a+n,tr(L),tr(L+1));return true}
 // yürüyüşün x anındaki duruşu. o: {nod: baş öne, turn: baş yana}
 function pose(x,o={}){const{J,nf:NF,Q,B,W,RM,k:K,co}=M,HD=M.head,par=M.par;x=((x%1)+1)%1*NF;const f=Math.min(NF-1,x|0),t=x-f,t2=t*t,t3=t2*t,w0=-.5*t3+t2-.5*t,w1=1.5*t3-2.5*t2+1,w2=-1.5*t3+2*t2+.5*t,w3=.5*t3-.5*t2,mix=(A,n,k)=>w0*A[((f+NF-1)%NF)*n+k]+w1*A[f*n+k]+w2*A[((f+1)%NF)*n+k]+w3*A[((f+2)%NF)*n+k];
  for(let j=0;j<J;j++){const e=j*4,a=f*J*4+e,b=a+J*4,c=b+J*4;let d=c+J*4;if(f+3>NF+2)d=c;let q0=w0*Q[a]+w1*Q[b]+w2*Q[c]+w3*Q[d],q1=w0*Q[a+1]+w1*Q[b+1]+w2*Q[c+1]+w3*Q[d+1],q2=w0*Q[a+2]+w1*Q[b+2]+w2*Q[c+2]+w3*Q[d+2],q3=w0*Q[a+3]+w1*Q[b+3]+w2*Q[c+3]+w3*Q[d+3];const l=1/Math.hypot(q0,q1,q2,q3);q0*=l;q1*=l;q2*=l;q3*=l;
   let r=[1-2*(q1*q1+q2*q2),2*(q0*q1-q2*q3),2*(q0*q2+q1*q3),2*(q0*q1+q2*q3),1-2*(q0*q0+q2*q2),2*(q1*q2-q0*q3),2*(q0*q2-q1*q3),2*(q1*q2+q0*q3),1-2*(q0*q0+q1*q1)];
   if((j===4||j===5)&&(o.nod||o.turn)){const g=j===4?.45:1,n=(o.nod||0)*g,u=(o.turn||0)*g,cn=Math.cos(n),sn=Math.sin(n),cu=Math.cos(u),su=Math.sin(u),m=[cu,su*sn,su*cn,0,cn,-sn,-su,cu*sn,cu*cn],s=r;r=[];for(let y=0;y<3;y++)for(let z=0;z<3;z++)r.push(m[y*3]*s[z]+m[y*3+1]*s[3+z]+m[y*3+2]*s[6+z])}
   RM.set(r,j*9);const p=par[j];if(p<0)for(let k=0;k<3;k++)W[k]=mix(M.root,3,k);else{const x=HD[j*3]-HD[p*3],y=HD[j*3+1]-HD[p*3+1],z=HD[j*3+2]-HD[p*3+2];for(let k=0;k<3;k++)W[j*3+k]=W[p*3+k]+RM[p*9+k*3]*x+RM[p*9+k*3+1]*y+RM[p*9+k*3+2]*z}
   for(let k=0;k<3;k++){B[j*12+k*4]=r[k*3];B[j*12+k*4+1]=r[k*3+1];B[j*12+k*4+2]=r[k*3+2];B[j*12+k*4+3]=W[j*3+k]-(r[k*3]*HD[j*3]+r[k*3+1]*HD[j*3+1]+r[k*3+2]*HD[j*3+2])}}
  // kumaş: ortalama biçim + 8 kıvrım
  const D=M.D,V=M.V,P=M.P,[c0,c1]=M.cl,n=c1-c0;for(let k=0;k<K;k++)co[k]=mix(M.c,K,k);
  for(let c=0;c<3;c++)for(let i=0;i<n;i++){let v=P[(c0+i)*3+c];for(let k=0,a=c*n+i;k<K;k++,a+=3*n)v+=co[k]*V[a];D[(c0+i)*6+c]=v}
  normals(c0,c1,tr(5),tr(7));
  // ayak tabanları: topuk ve burun
  const at=(j,x,y,z)=>[0,1,2].map(k=>B[j*12+k*4]*x+B[j*12+k*4+1]*y+B[j*12+k*4+2]*z+B[j*12+k*4+3]),ft=[13,22].map((j,i)=>{const s=i?-1:1,h=at(j,s*.205,-.02,-.035),e=at(j+1,s*.215,-.02,.17);return[(h[0]+e[0])/2,(h[2]+e[2])/2,Math.max(0,Math.min(h[1],e[1]))]});
  M.feet=ft;M.chest=at(3,0,1.24,.02);M.face=at(5,0,1.71,.1);return M}
 // veri yoksa dosyayı ister; tek dosyalık sürümde zaten sayfanın içindedir
 const load=()=>ld=ld||new Promise((ok,no)=>{const go=()=>{try{ok(open())}catch(e){no(e)}};if(window.PMESH)return go();const s=document.createElement('script');s.src='pmesh.js';s.onload=go;s.onerror=()=>{ld=null;no(Error('ağ'))};document.head.appendChild(s)});
 return{load,pose,hair,get m(){return M}}})();
/* siluetten tahmin edilebilsin diye saç tipi bilinen oyuncular; diğerleri kısa saçlıdır */
const HAIRS={sifir:'Mbappé,Vinícius,Dembélé,Kanté,Rüdiger,Militão,Cafu,Nazário,Henry,Alex,Koulibaly,Upamecano,Pacho,Tah,Konaté,Saliba,Gabriel,Caicedo,Casemiro,Fabinho,Tchouaméni,Bremer,Lukaku,Guirassy,Onuachu,Agbadou,Ndidi,Singo,Zaïre-Emery,Barcola,Fernandinho,Gueye,Anguissa,Partey,Rice,Mané',kivircik:'Salah,Yamal,Olise,Guendouzi,Maradona,Leão,Doku,Saka,Aké,Kudus,Nico,Cucurella,Adeyemi,Doué,Kean,Eze,Davies,Gnabry,Estêvão,Witsel,Antony',topuz:'Haaland,Dijk,Calafiori,Simons,Rüştü,Grealish,Nunes',uzun:'Ronaldinho,Cruyff,Maldini,Pirlo,Puyol,Modrić,Rabiot,Yalçın,Nesta,Sørloth',kel:'Zidane,Carlos,Amrabat,Mandanda'};
const hairOf=ci=>{const n=CHARS[ci].name.split(' ').pop(),T=['kisa','sifir','kivircik','topuz','uzun','kel'];for(const k in HAIRS)if(HAIRS[k].split(',').includes(n))return T.indexOf(k);return 0};
