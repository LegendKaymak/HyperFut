'use strict';
/* ======================= OYUNCU TÜNELİ (WebGL) =======================
   Koridor: her piksel için kutuyla kesişim doğrudan hesaplanır (ray marching yok), ıslak zeminde bir de yansıma ışını atılır.
   Oyuncu: player3d.js'teki gerçek ağ. Işığı koridordan alır; vücudunda görünen parlamalar lambaların gerçek yansımasıdır.
   Kare sırası: koridor > oyuncunun zemindeki yansıması > parlak yerler (oyuncu ışığı keser) > ışık huzmesi, parlama, odak bulanıklığı > ekran.
   WebGL yoksa cards.js içindeki 2B tünel çalışır. */
const TGL={cv:null,gl:null,bad:false,tex:null,
 VS:'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}',
 COM:`precision highp float;
uniform vec2 R;uniform float T,L,P,V,X,E,K,S;uniform vec3 N,C,G,cam;uniform mat3 cm;uniform vec4 pj;uniform sampler2D nt;
const float w=1.75,h=2.95,cz=3.;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);return texture2D(nt,(i+f*f*(3.-2.*f)+.5)/256.).r;}
// lamba: çıkıştan kameraya doğru sırayla, titreyerek yanar
float lamp(float c){float i=P-floor((L-c*cz)/cz);float fl=step(.42,h1(floor(T*26.)+c*7.));return i<=0.?0.:i<1.6?mix(fl,1.,smoothstep(.7,1.6,i)):1.;}
float chase(float z){return 1.+K*(pow(.5+.5*sin(z*1.1-T*15.),4.)*1.9-.35)+E*1.6;}
vec3 tint(float z){return mix(N,C,smoothstep(0.,2.2,V-abs(z-S)));}
float front(float z){float q=V-abs(z-S);return smoothstep(-.7,0.,q)*smoothstep(1.1,0.,q);}
vec3 glw(){return mix(vec3(.92,1.,.95),G,.4);}
// kesişim: yan duvarlar, tavan pahları, tavan, zemin, iki uç
vec4 hit(vec3 o,vec3 d){float t=d.z>0.?(L-o.z)/max(d.z,1e-4):-o.z/min(d.z,-1e-4),id=d.z>0.?4.:5.,q;
 q=((d.x<0.?-w:w)-o.x)/(abs(d.x)<1e-5?1e-5:d.x);if(q>0.&&q<t){t=q;id=1.;}
 if(d.y>0.){q=(h-o.y)/max(d.y,1e-5);if(q<t){t=q;id=3.;}}else{q=-o.y/min(d.y,-1e-5);if(q<t){t=q;id=0.;}}
 float sx=d.x<0.?-1.:1.,dn=sx*d.x+d.y;if(dn>0.){q=(w+h-.62-sx*o.x-o.y)/dn;if(q>0.&&q<t){t=q;id=2.;}}
 return vec4(o+d*t,id);}
vec3 ton(vec3 c,vec2 uv){c*=1.-.40*dot(uv*vec2(.62,.7),uv*vec2(.62,.7));c=max(c-.004,0.);c=1.-exp(-c*1.5);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.18);c=pow(max(c,0.),vec3(.4545));return mix(c,c*c*(3.-2.*c),.62);}
`,
 FS:`uniform sampler2D tx;uniform vec3 F1,F2;uniform vec4 S1,S2;uniform float Y,W,FG;
float PX=0.;float LN(float hi,float lo,float x){return smoothstep(hi+PX,lo-PX*.4,x);}
vec3 outside(vec3 d){vec2 a=d.xy/max(d.z,.05);vec3 s;
 if(a.y<-.004){float k=-1.35/a.y;s=mix(vec3(.03,.25,.08),vec3(.05,.36,.12),step(.5,fract(k/9.)));s+=vec3(.5)*smoothstep(.5,0.,abs(k-16.))+vec3(.6)*smoothstep(.02,.0,abs(a.x*k)-.05);s*=.6+1.4*exp(-k*.03);}
 else{float r=floor(a.y*170.),e=h2(vec2(floor(a.x*230.+r*.5),r)),kt2=step(a.y,.33);s=vec3(.015,.03,.03)+mix(G*.40,vec3(.55),step(.82,e))*e*kt2*(.35+.5*step(.03,abs(a.y-.15)))*.7+(vec3(.10)+G*.12)*exp(-abs(a.y-.02)*9.);s+=C*1.6*smoothstep(.012,.006,abs(a.y-.02));s+=vec3(4.)*step(.996,h2(vec2(floor(a.x*70.)+floor(T*9.)*3.,r)))*step(a.y,.33);
  for(int i=0;i<2;i++){vec2 q=a-vec2(i==0?-.36:.36,.42);s+=vec3(1.,1.05,1.1)*(6.*exp(-dot(q,q)*260.)+.5*exp(-length(q)*7.));}}
 return mix(vec3(4.2)*mix(vec3(.9,1.,.94),G,.25),s*1.5+vec3(.10,.12,.11),X);}
vec3 surf(vec3 p,float id,vec3 d){
 float c=floor(p.z/cz),u=p.z/cz-c,on=lamp(c),m=min(u,1.-u)*cz,far=max(0.,L-p.z);
 vec3 col=tint(p.z);float ch=chase(p.z);
 // tavandaki panellerden gelen yayınık ışık
 float li=0.;for(int i=-1;i<2;i++){float k=c+float(i),q=p.z-(k+.5)*cz;li+=lamp(k)*exp(-q*q*.8);}
 vec3 amb=mix(vec3(1.),col,.5)*li*(.26+.5*E)+vec3(1.,1.02,.98)*1.9/(1.+far*far*.22);
 float led=on*LN(.035,.012,abs(m-.2)),sp=on*exp(-abs(m-.2)*7.);
 vec3 r=vec3(0.);
 if(id>4.5){vec2 q=abs(p.xy-vec2(0.,1.16))-vec2(1.22,1.16);float e=max(q.x,q.y);return vec3(.02)*amb+col*on*(2.*LN(.05,.02,abs(e-.05))+.3*exp(-abs(e)*5.));}
 if(id>3.5){ // çıkış duvarı ve kapı
  vec2 q=abs(p.xy-vec2(0.,1.16))-vec2(1.22,1.16);float e=max(q.x,q.y);
  if(e<0.)return outside(d);
  r=vec3(.03)*amb+col*4.*LN(.05,.02,abs(e-.05))+col*.8*exp(-e*4.);return r;}
 if(id>2.5){ // tavan: ışık panelleri ve borular
  float pn=LN(.02,0.,max(abs(p.x)-.46,abs(u-.5)*cz-.78));
  r=vec3(.018)*amb;r+=mix(vec3(1.),col,.18)*pn*on*(3.2+2.*E)*ch;r+=vec3(.05)*LN(.05,.0,abs(abs(p.x)-.8)-.03)*amb;
  r+=col*led*3.4*ch+col*sp*.22;return r;}
 if(id>1.5){ // pah: boydan boya ışık çizgisi
  float k=(p.y-(h-.62))/.62;r=vec3(.03)*amb+col*on*(3.6*LN(.06,.02,abs(k-.5))+.55*exp(-abs(k-.5)*6.))*ch;r+=col*led*3.*ch;return r;}
 // duvar
 float y=p.y,sd=p.x<0.?1.:-1.;
 vec3 base=vec3(.038,.045,.045);
 float wash=exp(-abs(2.3-y)*1.05);
 if(m<.22){r=vec3(.075)*amb*(.6+.4*smoothstep(.22,.1,m));}
 else if(y<.3){r=vec3(.02)*amb;}
 else{
  float odd=mod(c,2.);vec2 q=vec2((u*cz-.32)/(cz-.64),(y-.42)/1.62);if(sd<0.)q.x=1.-q.x;
  if(odd<.5){float in1=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);
   vec2 b=min(q,1.-q)*vec2(cz-.64,1.62);float ed=min(b.x,b.y);
   r=base*amb*(.5+.8*wash);if(in1>.5){float s=smoothstep(.0,1.6,V-abs(p.z-S));vec3 tA=texture2D(tx,vec2(q.x*.5,1.-q.y)).rgb,tB=texture2D(tx,vec2(.5+q.x*.5,1.-q.y)).rgb;tA*=tA;tB*=tB;
    r=vec3(.012)+col*.05*on*(1.-abs(q.y-.5));r+=(tA*N*(1.-s)+tB*s)*on*2.1*ch;r+=col*on*(1.4*LN(.03,.012,abs(ed-.03))+.12*exp(-ed*9.));}}
  else{float sl=u*cz*9.,f=fract(sl);float sh=smoothstep(0.,.25,f)*smoothstep(1.,.6,f);r=base*.95*amb*(.2+sh)*(.35+1.2*wash)+col*on*wash*sh*.17*ch;}}
 r+=col*led*3.4*ch+col*sp*.13;
 r+=col*on*(2.6*LN(.022,.008,abs(y-.26))+0.18*exp(-abs(y-.26)*8.))*ch;
 r*=mix(.45,1.,smoothstep(0.,.5,y));
 r+=mix(vec3(1.),C,.6)*front(p.z)*1.3;return r;}
// ayak yere değince su halkası
float rip(vec3 p,vec4 s){float r=length(p.xz-s.xy),a=s.z,f=a*1.25;return sin((r-f)*52.)*exp(-abs(r-f)*11.)*exp(-a*3.4)*s.w;}
void main(){
 vec2 uv=gl_FragCoord.xy/R*2.-1.;vec3 o=cam,d=normalize(cm*vec3((uv-pj.zw)/pj.xy,1.));
 vec4 H=hit(o,d);float t=length(H.xyz-o);vec3 c;PX=t/(pj.y*R.y*.5)*.8;
 if(H.w<.5){ // zemin: ortada ıslak koyu şerit, iki yanda cilalı taş
  vec3 p=H.xyz;float ax=abs(p.x),tf=smoothstep(.79,.77,ax);
  float cc=floor(p.z/cz),li=0.;for(int i=-1;i<2;i++){float k=cc+float(i),q=p.z-(k+.5)*cz;li+=lamp(k)*exp(-q*q*.8);}
  float far=max(0.,L-p.z);vec3 amb=mix(vec3(1.),tint(p.z),.35)*li*(.8+.5*E)+vec3(1.)*2.8/(1.+far*far*.14);
  float wet=smoothstep(.30,.62,ns(p.xz*vec2(1.7,1.1)+3.)*.7+ns(p.xz*vec2(5.1,3.3))*.3),nr=clamp(6./t,0.,1.);
  vec2 g1=vec2(ns(p.xz*vec2(9.,5.)),ns(p.zx*vec2(7.,8.)))-.5,g2=vec2(ns(p.xz*31.),ns(p.zx*29.+9.))-.5;
  vec2 bp=g1*.013+(tf>.5?g2*mix(.030,.004,wet)*nr:vec2(0.));bp+=(rip(p,S1)+rip(p,S2))*.05*normalize(p.xz-(length(p.xz-S1.xy)<length(p.xz-S2.xy)?S1.xy:S2.xy)+1e-3);
  vec3 rd=normalize(vec3(d.x+bp.x,-d.y+abs(bp.y)*.6,d.z+bp.y*.4));vec4 H2=hit(p+vec3(0.,.002,0.),rd);float px0=PX;PX=PX*2.2+length(H2.xyz-p)*mix(.030,.007,tf>.5?wet:1.);
  vec3 rf=surf(H2.xyz,H2.w,rd);PX=px0;float fr=.16+.84*pow(1.-clamp(-d.y,0.,1.),4.);
  float sm=min(abs(fract(p.x/.48+.27)-.5)*.48,abs(fract(p.z/.75)-.5)*.75);
  vec3 st=vec3(.022,.025,.027)*amb*(.7+.3*smoothstep(0.,.012,sm))+rf*fr*.62*(.82+.18*smoothstep(0.,.012,sm));
  float gr=ns(p.xz*170.)*.6+ns(p.xz*70.)*.4;vec3 ru=vec3(.010,.013,.012)*amb*(.5+gr)*(1.-.45*wet)+rf*fr*mix(.34,.86,wet);
  ru+=tint(p.z)*lamp(cc)*(1.5*LN(.022,.010,abs(ax-.70))+.16*exp(-abs(ax-.70)*16.))*chase(p.z);
  c=mix(st,ru,tf);
  // oyuncunun gölgesi: ayak altında temas, ters ışıktan uzayan gölge
  if(W>.01){vec2 q1=(p.xz-F1.xy)*vec2(8.5,4.6),q2=(p.xz-F2.xy)*vec2(8.5,4.6);float k1=exp(-dot(q1,q1))*smoothstep(.2,0.,F1.z),k2=exp(-dot(q2,q2))*smoothstep(.2,0.,F2.z),dz=Y-p.z,wd=.17+.07*max(dz,0.),q=p.x/wd,ls=exp(-q*q)*smoothstep(-.15,.35,dz)*exp(-max(dz,0.)*.3);c*=1.-W*clamp(k1*.9+k2*.9+ls*.45,0.,.95);}
  c+=tint(p.z)*lamp(cc)*.35*exp(-(w-ax)*5.);c+=mix(vec3(1.),C,.6)*front(p.z)*1.2;}
 else c=surf(H.xyz,H.w,d);
 // havadaki ışık: panellerin altındaki hüzmeler + yere çöken sis
 float j=h2(gl_FragCoord.xy+fract(T)*61.),tm=min(t,20.);vec3 v=vec3(0.),fv=vec3(0.);
 for(int i=0;i<9;i++){vec3 q=o+d*tm*(float(i)+j)/9.;float k=floor(q.z/cz),dy=h-q.y,a=abs(q.x)/(.5+.3*dy),b=abs(q.z-(k+.5)*cz)/(.8+.24*dy),on=lamp(k);vec3 tc=tint(q.z);
  v+=mix(vec3(1.),tc,.55)*on*smoothstep(1.,.1,a)*smoothstep(1.,.1,b)*(.35+.65*q.y/h)*chase(q.z);
  float fd=exp(-q.y*7.)*(.15+1.6*ns(q.xz*vec2(1.6,1.1)+vec2(T*.13,-T*.22)));fv+=(tc*on*.55+glw()*3./(1.+(L-q.z)*(L-q.z)*.12))*fd;}
 c*=1.-.25*clamp(t*.03,0.,1.);c+=v*tm/9.*.0075+fv*tm/9.*.0085*FG;
 // çıkıştaki ışığın yayılması
 vec3 ec=normalize(vec3(0.,1.18,L)-o);float an=sqrt(max(0.,2.-2.*dot(d,ec))),nr2=clamp(3./max(L-o.z,1.),.08,1.);
 c+=glw()*(1.1*exp(-an*(9.-6.*nr2))+.10*exp(-an*3.))*(1.-.86*X)*(1.+E*.5)*step(0.,ec.z);
 gl_FragColor=vec4(ton(c,uv)+(h2(gl_FragCoord.xy+T)-.5)*.014,1.);}`,
 // oyuncu: 24 kemikle kaplama; my=-1 zemindeki yansıması
 PV:`precision highp float;attribute vec3 p,n;attribute vec4 u;attribute vec3 bi,bw;uniform vec4 Bn[72];uniform mat3 cm;uniform vec3 cam;uniform vec4 pj;uniform float Y,F,my;varying vec3 wp,nn;varying vec4 uv;
void main(){vec4 q=vec4(p,1.);vec3 s=vec3(0.),m=vec3(0.);
 for(int i=0;i<3;i++){float k=i==0?bw.x:i==1?bw.y:bw.z;int j=int((i==0?bi.x:i==1?bi.y:bi.z)+.5)*3;vec4 a=Bn[j],b=Bn[j+1],c=Bn[j+2];s+=k*vec3(dot(a,q),dot(b,q),dot(c,q));m+=k*vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));}
 wp=vec3(F*s.x,s.y*my,Y-F*s.z);nn=vec3(F*m.x,m.y*my,-F*m.z);uv=u;vec3 e=(wp-cam)*cm;gl_Position=vec4(e.x*pj.x+pj.z*e.z,e.y*pj.y+pj.w*e.z,e.z*1.0067-.20067,e.z);}`,
 PF:`uniform sampler2D kt;uniform float Q,I,D,F,FFS;varying vec3 wp,nn;varying vec4 uv;
// b kadar bulanık görülen ışık kaynakları (yansıma ışını buraya çarpar)
vec3 emis(vec3 p,float id,float b){float c=floor(p.z/cz),u=p.z/cz-c,on=lamp(c),ch=chase(p.z),m=min(u,1.-u)*cz,k1=.045/(.045+b),bb=.035+b;vec3 col=tint(p.z),r=col*on*.012;
 if(id>4.5)return vec3(.02);
 if(id>3.5){vec2 q=abs(p.xy-vec2(0.,1.16))-vec2(1.22,1.16);return mix(vec3(.9,1.,.94),G,.25)*mix(5.2,1.5,X)*smoothstep(b*1.3+.04,-b*1.3-.01,max(q.x,q.y))+col*.12;}
 if(id>2.5)r+=mix(vec3(1.),col,.18)*3.6*on*ch*smoothstep(b*1.2+.03,-b*1.2-.01,abs(p.x)-.46)*smoothstep(b*1.2+.03,-b*1.2-.01,abs(u-.5)*cz-.78);
 else if(id>1.5){float k=(p.y-(h-.62))/.62*.877-.4385;r+=col*on*ch*5.*k1*exp(-k*k/(bb*bb));}
 else if(id>.5){float y=p.y-.26;r+=col*on*ch*3.4*k1*exp(-y*y/(bb*bb))+col*on*.02;}
 else r=glw()*.4/(1.+(L-p.z)*(L-p.z)*.2)*exp(-abs(p.x)*1.4)+col*on*.04;
 if(id<3.5&&id>.5)r+=col*on*ch*4.*k1*exp(-(m-.2)*(m-.2)/(bb*bb));
 return r+mix(vec3(1.),C,.6)*front(p.z)*1.6;}
// kumaş ve ten: tavan, iki ışık çizgisi, alt çizgiler ve çıkış; e büyüdükçe parlama toplanır
vec3 lobe(vec3 r,vec3 xd,float ex,float li,vec3 tc,float on,float ch,float e){vec2 q=r.xy/max(length(r.xy),.001);float fl=length(r.xy);vec3 c=vec3(1.)*li*pow(max(r.y,0.),e*.7)*1.5;
 for(int i=0;i<2;i++){float s=i==0?1.:-1.;vec2 a=normalize(vec2(s*(w-.31)-wp.x,h-.31-wp.y)),b=normalize(vec2(s*w-wp.x,.26-wp.y));c+=tc*on*ch*fl*(1.7*pow(max(dot(q,a),0.),e*2.2)+.8*pow(max(dot(q,b),0.),e*2.2));}
 return c+glw()*ex*2.6*pow(max(dot(r,xd),0.),e*1.6);}
void main(){float ds=0.;if(Q>0.){ds=ns(uv.xy*vec2(15.,13.))*.5+ns(uv.xy*41.)*.2+.3*(1.-uv.y/1.85);if(ds<Q)discard;}
 vec3 n=normalize(nn),v=cam-wp;float dz=length(v),m=uv.w,ins=1.;v/=dz;if(gl_FrontFacing==(FFS>.5)){n=-n;ins=.22;}float nd=dot(n,v);if(nd<.02)n=normalize(n+v*(.02-nd));
 float px=dz/(pj.y*R.y*.5),ro=.54,f0=.026,sh=0.,sc=1.;vec3 al=vec3(.020,.018,.017);
 if(m<.5){float g=ns(uv.xy*210.+uv.z*90.)-.5;n=normalize(n+vec3(g,-g,g)*.16*smoothstep(.004,.0012,px));}
 else if(m<2.5){ro=.80;f0=.016;sh=1.;al=vec3(.011,.012,.0125);
  // dokuma: yakında görünen delikli kumaş; kalıp dikişleri
  float lo=smoothstep(.0034,.0014,px);vec2 g=fract(vec2(uv.x+uv.z*.8,uv.y)*vec2(150.,170.)+vec2(floor(uv.y*170.)*.5,0.))-.5;float ho=smoothstep(.36,.16,length(g));sc=1.-.45*ho*lo;n=normalize(n+vec3(g.x,g.y,0.)*ho*.5*lo);
  if(m<1.5){float s1=abs(abs(uv.x)-(.197-.05*smoothstep(1.44,1.30,uv.y))),e=smoothstep(.0055+px,.0015,s1)*step(1.30,uv.y);sc*=1.-.5*e;n.x+=e*.25*sign(uv.x);n=normalize(n);}}
 else if(m<3.5){ro=.82;f0=.016;sh=.8;al=vec3(.012);float rb=sin(atan(uv.z,abs(uv.x)-.18)*46.);n=normalize(n+vec3(rb,0.,0.)*.12*smoothstep(.005,.0015,px));}
 else if(m<4.5){ro=.30;f0=.045;al=vec3(.010);if(uv.y<-.004){ro=.5;al=vec3(.02);}}
 else if(m<5.5){ro=.06;f0=.05;al=vec3(.012);}
 else{ro=.62;f0=.030;al=vec3(.005);float g=ns(vec2(atan(uv.x,uv.z-.04)*34.,uv.y*60.))+ns(vec2(uv.x*260.,uv.z*70.))-1.;n=normalize(n+vec3(g*.5,g*.22,-g*.4));}
 vec3 rf=reflect(-v,n);float nv=max(dot(n,v),0.);
 // yayınık ışık: tavandaki lambalar, yan çizgiler, arkadaki çıkış
 float ce=floor(wp.z/cz),li=0.;for(int i=-1;i<2;i++){float k=ce+float(i),q=wp.z-(k+.5)*cz;li+=lamp(k)*exp(-q*q*1.1);}
 vec3 tc=tint(wp.z);float on=lamp(ce),ch=chase(wp.z),fz=max(L-wp.z,.3);vec3 xd=normalize(vec3(0.,1.15,L)-wp);float ex=mix(26.,14.,X)/(fz*fz+4.),xw=smoothstep(-.35,.75,dot(n,xd));
 float fn=f0+(max(1.-ro,f0)-f0)*pow(1.-nv,4.);vec3 r;
 if(m<3.5)r=lobe(rf,xd,ex,li,tc,on,ch,m<.5?7.:3.2)*fn*(m<.5?1.05:.95)*sc*ins;else r=vec3(0.);
 if(m<.5||m>3.5){vec4 H=hit(wp+n*.012,rf);float hd=length(H.xyz-wp);r+=m<.5?emis(H.xyz,H.w,.10*hd+.02)*fn*.30*ins:emis(H.xyz,H.w,ro*ro*hd*1.5+.006)*fn*sc*ins;}
 vec3 lt=vec3(1.)*li*(1.5*max(n.y,0.)+.12)*(1.+.6*E)+tc*on*ch*(.9*pow(abs(n.x),1.5)+.06)+glw()*ex*xw*1.4;
 r+=al*lt*sc*ins;float ed=pow(1.-nv,3.);
 r+=sh*ed*(glw()*ex*xw*.24+tc*on*ch*.07+vec3(1.)*li*.07*max(n.y+.3,0.))*ins; // kumaş tüyü
 r+=(m<.5?.10:sh*.06)*pow(1.-nv,2.)*glw()*ex*xw; // tende ve ince kumaşta kenardan süzülen ışık
 // sırt baskısı: isim ve numara içten yanar
 if(I>0.&&m>.5&&m<1.5&&uv.z<.0&&ins>.5){vec4 b=texture2D(kt,vec2(.5-uv.x/.46,(uv.y-1.02)/.50));float in2=step(abs(uv.x),.23)*step(1.02,uv.y)*step(uv.y,1.52),sw=smoothstep(0.,.25,I*1.5-(1.52-uv.y));r=mix(r,mix(vec3(1.),C,.25)*(.55+2.3*exp(-abs(I*1.5-(1.52-uv.y))*9.)+.5*E),b.r*in2*sw*sc);r+=C*b.g*in2*sw*.9;}
 r*=D;float hz=1.-exp(-dz*.03);vec3 ec=normalize(vec3(0.,1.18,L)-cam);float an=sqrt(max(0.,2.-2.*dot(-v,ec)));
 r=r*(1.-hz)+(glw()*.018+tc*on*.012)*hz*D+glw()*exp(-an*9.)*.02*step(0.,ec.z)*D*(1.-X*.7);
 if(Q>0.)r+=(glw()+tc)*5.*smoothstep(Q+.11,Q,ds)+glw()*Q*1.2;
 gl_FragColor=vec4(ton(r,gl_FragCoord.xy/R*2.-1.)+(h2(gl_FragCoord.xy+T)-.5)*.014,1.);}`,
 // yansıma: zemindeki parlaklığı oyuncunun gövdesi kadar keser, uzaklaştıkça silinir
 PR:'uniform float W;varying vec3 wp,nn;varying vec4 uv;void main(){float y=-wp.y,k=W*step(abs(wp.x),1.7)*.86*exp(-y*.75);gl_FragColor=vec4(vec3(1.-k),1.);}',
 PK:'varying vec3 wp,nn;varying vec4 uv;void main(){gl_FragColor=vec4(0.,0.,0.,0.);}',
 // parlak yerler, huzme (ışığın ekrandaki yerine doğru toplama), bulanıklık, odak
 BR:'precision mediump float;varying vec2 v;uniform sampler2D s;void main(){vec3 c=texture2D(s,v).rgb;c*=c;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.62,1.,m),1.);}',
 RY:`precision highp float;varying vec2 v;uniform sampler2D s;uniform vec3 lp;uniform float T;float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 st=(lp.xy-v)*.94/24.;vec2 q=v+st*h2(gl_FragCoord.xy+fract(T)*17.);vec3 c=vec3(0.);float k=1.,n=0.;for(int i=0;i<24;i++){vec2 e=step(vec2(0.),q)*step(q,vec2(1.));c+=texture2D(s,q).rgb*k*e.x*e.y;n+=k;k*=.955;q+=st;}c/=n;gl_FragColor=vec4(c*c*1.6*lp.z,1.);}`,
 BL:'precision mediump float;varying vec2 v;uniform sampler2D s;uniform vec2 dr;void main(){vec3 c=texture2D(s,v).rgb*.2;for(int i=1;i<5;i++){float f=float(i),k=i==1?.17:i==2?.12:i==3?.07:.04;c+=(texture2D(s,v+dr*f*1.35).rgb+texture2D(s,v-dr*f*1.35).rgb)*k;}gl_FragColor=vec4(c,1.);}',
 DN:'precision mediump float;varying vec2 v;uniform sampler2D s;uniform vec2 dr;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)c+=texture2D(s,v+dr*(vec2(float(i),float(j))-1.5)).rgb;gl_FragColor=vec4(c/16.,1.);}',
 DF:`precision highp float;varying vec2 v;uniform sampler2D s;uniform vec2 dr;float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}void main(){float j=h2(gl_FragCoord.xy)*6.28;vec3 c=vec3(0.);float n=0.;for(int i=0;i<26;i++){float f=float(i),r=sqrt((f+.5)/26.),a=f*2.39996+j*.35;vec3 t=texture2D(s,v+dr*r*vec2(cos(a),sin(a))).rgb;t*=t;float k=1.+6.*pow(max(t.r,max(t.g,t.b)),3.);c+=t*k;n+=k;}gl_FragColor=vec4(sqrt(c/n),1.);}`,
 BG:'precision mediump float;varying vec2 v;uniform sampler2D s,s2;uniform float df;void main(){gl_FragColor=vec4(mix(texture2D(s,v).rgb,texture2D(s2,v).rgb,df),1.);}',
 // en üst kat: huzme, parlama, öndeki sis, toz, beyaza geçiş
 OV:`uniform sampler2D s,s2,s3;varying vec2 v;uniform float rg,bg,FG,O,pd;
void main(){float mk=texture2D(s3,v).a;vec3 c=texture2D(s,v).rgb*rg*mix(.30,1.,mk)+texture2D(s2,v).rgb*bg*mix(.55,1.,mk);vec2 uv=v*2.-1.;vec3 d=normalize(cm*vec3((uv-pj.zw)/pj.xy,1.));float tm=d.y<0.?min(pd,-cam.y/d.y):pd;vec3 f=vec3(0.);
 for(int i=0;i<4;i++){vec3 q=cam+d*tm*(float(i)+.7)/4.;f+=(tint(q.z)*lamp(floor(q.z/cz))*.5+glw()*3./(1.+(L-q.z)*(L-q.z)*.12))*exp(-q.y*7.)*(.15+1.6*ns(q.xz*vec2(1.6,1.1)+vec2(T*.13,-T*.22)));}
 c+=f*tm/4.*.010*FG;
 for(int i=0;i<3;i++){float k=1.6+float(i)*1.7;vec2 a=vec2(uv.x*R.x/R.y,uv.y)*k+vec2(T*(.05+.03*float(i))+cam.x*2.,-T*.035*float(i+1)+cam.y)+float(i)*7.3,ce=floor(a),l=fract(a)-.5-(vec2(h2(ce),h2(ce+9.))-.5)*.6;float z=h2(ce+3.);c+=mix(glw(),C,.3)*smoothstep(.055,.0,length(l))*step(.72,z)*(.12+.2*sin(T*1.7+z*40.))*.55;}
 gl_FragColor=vec4(mix(c,vec3(1.),O*O),1.);}`,
 init(){if(this.gl||this.bad)return!this.bad;try{const c=this.cv=document.createElement('canvas');c.className='wtn';c.width=1024;c.height=576;const g=c.getContext('webgl',{alpha:false,antialias:true,depth:true,stencil:false,powerPreference:'high-performance'});if(!g)throw 0;
  // programlar önce hep birlikte derlemeye verilir, sonuç ilk çizimden hemen önce sorulur: menü takılmaz
  const mk=(vs,fs,at)=>{const p=g.createProgram(),sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);g.attachShader(p,o);return o},v=sh(g.VERTEX_SHADER,vs),f=sh(g.FRAGMENT_SHADER,fs);at.forEach((n,i)=>g.bindAttribLocation(p,i,n));g.linkProgram(p);return{p,v,f,u:null}},A=['p','n','u','bi','bw'],pf='precision highp float;';
  this.pr={A:mk(this.VS,this.COM+this.FS,['a']),B:mk(this.PV,this.COM+this.PF,A),M:mk(this.PV,pf+this.PR,A),Z:mk(this.PV,pf+this.PK,A),br:mk(this.VS,this.BR,['a']),ry:mk(this.VS,this.RY,['a']),bl:mk(this.VS,this.BL,['a']),dn:mk(this.VS,this.DN,['a']),df:mk(this.VS,this.DF,['a']),bg:mk(this.VS,this.BG,['a']),ov:mk(this.VS,this.COM+this.OV,['a'])};
  this.qb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.qb);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
  const tx=(u,mip)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+u);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);return t};
  {const n=new Uint8Array(65536);let h=7;for(let i=0;i<65536;i++){h=Math.imul(h^h>>>15,0x2c1b3c6d)+0x9e3779b9|0;n[i]=(h>>>16)&255}this.nt=tx(5);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,256,256,0,g.LUMINANCE,g.UNSIGNED_BYTE,n);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.REPEAT);g.pixelStorei(g.UNPACK_ALIGNMENT,4)}
  this.kt=tx(1);this.tex=tx(2);const x=g.getExtension('EXT_texture_filter_anisotropic');if(x)for(const u of[1,2]){g.activeTexture(g.TEXTURE0+u);g.texParameterf(g.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4)}
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.bad=true});this.gl=g;P3.load().then(()=>this.mesh()).catch(()=>{});return true}catch(e){this.bad=true;this.gl=null;return false}},
 fin(){const g=this.gl;if(!g||this.bad)return!this.bad;if(this.ok)return true;for(const k in this.pr){const P=this.pr[k];if(P.u)continue;if(!g.getProgramParameter(P.p,g.LINK_STATUS)){this.err=k+(g.getShaderInfoLog(P.v)||'')+(g.getShaderInfoLog(P.f)||'')+g.getProgramInfoLog(P.p);this.bad=true;return false}
   P.u={};for(let i=0,n=g.getProgramParameter(P.p,g.ACTIVE_UNIFORMS);i<n;i++){const q=g.getActiveUniform(P.p,i);P.u[q.name.replace('[0]','')]=[g.getUniformLocation(P.p,q.name),q.type]}}return this.ok=true},
 // oyuncunun köşe verisi ekran kartına bir kez yüklenir; her karede yalnız kumaş yenilenir
 mesh(){const g=this.gl,m=P3.m;if(!g||!m||this.vb)return;const b=(t,d,u)=>{const o=g.createBuffer();g.bindBuffer(t,o);g.bufferData(t,d,u);return o};this.vb=b(g.ARRAY_BUFFER,m.D,g.DYNAMIC_DRAW);this.sb=b(g.ARRAY_BUFFER,m.ab,g.STATIC_DRAW);this.ib=b(g.ELEMENT_ARRAY_BUFFER,m.I,g.STATIC_DRAW)},
 // ekran dışı katmanlar; koridor yarı çözünürlükte çizilir
 fbo(){const g=this.gl,W=this.cv.width,H=this.cv.height;if(this.fw===W)return;this.fw=W;for(const k in this.fb||{}){g.deleteFramebuffer(this.fb[k].f);g.deleteTexture(this.fb[k].t)}if(this.db)g.deleteRenderbuffer(this.db);
  const mk=(w,h,d)=>{w|=0;h|=0;const t=g.createTexture(),f=g.createFramebuffer();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);
   if(d){this.db=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,this.db);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT16,w,h);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,this.db)}return{t,f,w,h}},s=this.bs||.75;
  this.fb={a:mk(W*s,H*s,1),b:mk(W/4,H/4),c:mk(W/4,H/4),d:mk(W/8,H/8),e:mk(W/8,H/8),f:mk(W/3,H/3),g:mk(W/3,H/3)};g.bindFramebuffer(g.FRAMEBUFFER,null)},
 // duvar panelleri: solda logo (takım belli olmadan), sağda takım arması
 panels(o){const c=this.pc||(this.pc=document.createElement('canvas'));c.width=1024;c.height=256;const x=c.getContext('2d'),up=()=>{const g=this.gl;if(!g||this.bad)return;g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,this.tex);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,c);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)};
  x.fillStyle='#000';x.fillRect(0,0,1024,256);x.save();x.fillStyle='#fff';
  if(o.crown){x.translate(166,62);x.scale(1.5,1.5);x.fill(new Path2D('M8 60 2 18l26 18L60 4l32 32 26-18-6 42zM10 66h100v8H10z'))}else if(o.em){x.translate(152,24);x.scale(3.25,3.25);x.fill(new Path2D(o.em))}else{x.translate(145,31);x.scale(3,3);x.fill(new Path2D(HPATH))}x.restore();
  const id=this.pid=(this.pid||0)+1;up();
  const im=new Image();im.onload=()=>{if(id!==this.pid)return;const k=o.flag?250:212,v=o.flag?167:212;x.drawImage(im,768-k/2,128-v/2,k,v);up()};im.src='data:image/svg+xml,'+encodeURIComponent(o.svg.replace(/font-family="[^"]*"/g,'font-family="Arial,Roboto,sans-serif"').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace(/width="[^"]*"/,'width="280"').replace(/height="[^"]*"/,`height="${o.flag?186:280}"`))},
 // sırt baskısı: kırmızı kanal yazı, yeşil kanal çevresindeki ışıma
 player(ci){const c=CHARS[ci],id=this.kid=(this.kid||0)+1,k=document.createElement('canvas');k.width=k.height=512;const x=k.getContext('2d'),tr=TEAMS[c.team].lig.id==='tr'||c.cc==='tr',n=tr?backName(ci).toLocaleUpperCase('tr'):backName(ci),no=String(c.num);
  const put=()=>{const g=this.gl;if(id!==this.kid||!g||this.bad)return;x.globalCompositeOperation='source-over';x.fillStyle='#000';x.fillRect(0,0,512,512);x.globalCompositeOperation='lighter';x.textAlign='center';x.textBaseline='alphabetic';
   for(const[col,bl]of[['#00ff00',26],['#ff0000',0]]){x.filter=bl?`blur(${bl/2}px)`:'none';x.fillStyle=col;let z=74;do{x.font=`800 ${z}px "HFw","HF","Arial",sans-serif`;z-=3}while(z>26&&x.measureText(n).width>400);x.fillText(n,256,108);x.save();x.translate(256,430);x.scale(.86,1);x.font='800 400px "HFw","HF","Arial",sans-serif';x.fillText(no,0,0);x.restore()}x.filter='none';
   g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.kt);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,k);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)};put();
  if(P3.m){if(P3.hair(hairOf(ci)))this.nh=1}else P3.load().then(()=>{if(id===this.kid&&P3.hair(hairOf(ci)))this.nh=1}).catch(()=>{})},
 set(P,q){const g=this.gl,u=P.u;g.useProgram(P.p);for(const k in u){const v=q[k];if(v===undefined)continue;const[l,t]=u[k];if(t===g.FLOAT)g.uniform1f(l,v);else if(t===g.FLOAT_VEC2)g.uniform2fv(l,v);else if(t===g.FLOAT_VEC3)g.uniform3fv(l,v);else if(t===g.FLOAT_VEC4)g.uniform4fv(l,v);else if(t===g.FLOAT_MAT3)g.uniformMatrix3fv(l,false,v);else if(t===g.SAMPLER_2D)g.uniform1i(l,v)}},
 // kamera: göz, bakılan nokta, odak, eğim ve kadraj kayması
 view(q){const e=q.eye,t=q.at,s=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nz=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},f=nz(s(t,e));let r=nz([f[2],0,-f[0]]),u=[f[1]*r[2]-f[2]*r[1],f[2]*r[0]-f[0]*r[2],f[0]*r[1]-f[1]*r[0]];const c=Math.cos(q.ro||0),n=Math.sin(q.ro||0);[r,u]=[r.map((v,i)=>v*c+u[i]*n),u.map((v,i)=>v*c-r[i]*n)];
  q.cam=e;q.cm=[...r,...u,...f];q.pj=[q.fo/(this.cv.width/this.cv.height),q.fo,(q.sh||[0,0])[0],(q.sh||[0,0])[1]];return q},
 proj(q,p){const d=[p[0]-q.cam[0],p[1]-q.cam[1],p[2]-q.cam[2]],m=q.cm,x=d[0]*m[0]+d[1]*m[1]+d[2]*m[2],y=d[0]*m[3]+d[1]*m[4]+d[2]*m[5],z=d[0]*m[6]+d[1]*m[7]+d[2]*m[8];return[x/z*q.pj[0]+q.pj[2],y/z*q.pj[1]+q.pj[3],z]},
 world(q,p){return[q.F*p[0],p[1],q.Y-q.F*p[2]]},
 quad(P,q,to){const g=this.gl;g.bindFramebuffer(g.FRAMEBUFFER,to?to.f:null);g.viewport(0,0,to?to.w:this.cv.width,to?to.h:this.cv.height);for(let i=1;i<5;i++)g.disableVertexAttribArray(i);g.bindBuffer(g.ARRAY_BUFFER,this.qb);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);this.set(P,q);g.drawArrays(g.TRIANGLES,0,3)},
 bind(u,t){const g=this.gl;g.activeTexture(g.TEXTURE0+u);g.bindTexture(g.TEXTURE_2D,t)},
 body(P,q){const g=this.gl;g.bindBuffer(g.ARRAY_BUFFER,this.vb);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,24,0);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,3,g.FLOAT,false,24,12);g.bindBuffer(g.ARRAY_BUFFER,this.sb);for(let i=2;i<5;i++)g.enableVertexAttribArray(i);g.vertexAttribPointer(2,4,g.FLOAT,false,24,0);g.vertexAttribPointer(3,3,g.UNSIGNED_BYTE,false,24,16);g.vertexAttribPointer(4,3,g.UNSIGNED_BYTE,true,24,20);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,this.ib);this.set(P,q);g.drawElements(g.TRIANGLES,P3.m.t*3,g.UNSIGNED_SHORT,0)},
 draw(q){if(!this.fin())return;const g=this.gl,p=this.pr;q.nt=5;this.fbo();this.view(q);const F=this.fb,m=P3.m,on=!!(m&&this.vb&&q.W>0&&q.Q<1);
  if(m&&this.vb){P3.pose(q.ph,{nod:q.nod,turn:q.turn});q.Bn=m.B;g.bindBuffer(g.ARRAY_BUFFER,this.vb);if(this.nh){this.nh=0;g.bufferSubData(g.ARRAY_BUFFER,0,m.D)}else g.bufferSubData(g.ARRAY_BUFFER,m.cl[0]*24,m.D.subarray(m.cl[0]*6,m.cl[1]*6));
   const f=m.feet.map(a=>[q.F*a[0],q.Y-q.F*a[1],a[2]]);q.F1=this.f0=f[0];q.F2=this.f1=f[1];this.ch=this.world(q,m.chest)}else{q.F1=q.F2=[0,-9,1]}
  q.S1=q.S1||[0,-9,9,0];q.S2=q.S2||[0,-9,9,0];const cz=on?this.proj(q,[0,1,q.Y])[2]:3;q.pd=Math.max(.2,cz-.25);
  g.disable(g.DEPTH_TEST);g.disable(g.BLEND);
  q.R=[F.a.w,F.a.h];q.tx=2;this.quad(p.A,q,F.a);
  if(on){g.enable(g.DEPTH_TEST);g.clear(g.DEPTH_BUFFER_BIT);q.my=-1;g.colorMask(false,false,false,false);this.body(p.Z,q);g.colorMask(true,true,true,true);g.depthFunc(g.EQUAL);g.enable(g.BLEND);g.blendFunc(g.ZERO,g.SRC_COLOR);this.body(p.M,q);g.depthFunc(g.LESS);g.disable(g.BLEND);g.disable(g.DEPTH_TEST);q.my=1}
  this.bind(0,F.a.t);q.s=0;this.quad(p.br,q,F.b);if(on)this.body(p.Z,q);
  const l=this.proj(q,[0,1.25,q.L]),lx=l[0]*.5+.5,ly=l[1]*.5+.5,off=Math.max(0,Math.abs(l[0])-1,Math.abs(l[1])-1);q.lp=[lx,ly,l[2]>0?1/(1+off*1.6):0];
  this.bind(0,F.b.t);this.quad(p.ry,q,F.c);q.dr=[1/F.d.w,0];this.quad(p.bl,q,F.d);this.bind(0,F.d.t);q.dr=[0,1/F.d.h];this.quad(p.bl,q,F.e);
  if(q.df>.02){const r=.030*q.df;this.bind(0,F.a.t);q.dr=[.33/F.g.w,.33/F.g.h];this.quad(p.dn,q,F.g);this.bind(0,F.g.t);q.dr=[r*F.f.h/F.f.w,r];this.quad(p.df,q,F.f)}
  q.R=[this.cv.width,this.cv.height];this.bind(0,F.a.t);this.bind(3,q.df>.02?F.f.t:F.a.t);q.s2=3;q.dfm=q.df;const df=q.df;q.df=Math.min(1,df*1.6);this.quad(p.bg,q,null);q.df=df;
  if(on){g.enable(g.DEPTH_TEST);g.clear(g.DEPTH_BUFFER_BIT);q.kt=1;this.body(p.B,q);g.disable(g.DEPTH_TEST)}
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_COLOR);this.bind(0,F.c.t);this.bind(3,F.e.t);this.bind(4,F.b.t);q.s3=4;this.quad(p.ov,q,null);g.disable(g.BLEND)},
 // sırtın sahnedeki yeri ve formanın o andaki boyu (800x450 birimi)
 chest(q){if(!q.cam||!this.ch)return{x:400,y:225,s:200};const a=this.proj(q,this.ch),z=Math.max(.4,a[2]),H=(this.cv.offsetHeight||600)/2;return{x:400+a[0]*H*16/9,y:225-a[1]*H,s:.73*q.fo/z*H}}};
const lin=h=>{const n=parseInt(h.slice(1,7),16);return[n>>16,n>>8&255,n&255].map(v=>Math.pow(v/255,2.2))};
/* tünelin çıkışından yürüyen oyuncu: gövde ters ışıkta siluet, forma takım belli olunca aydınlanır */
const walker=ti=>{const T=TEAMS[ti];return`<svg class="wbody" viewBox="0 0 240 600" aria-hidden="true"><defs><linearGradient id="wrim" x2="1"><stop stop-color="var(--g)"/><stop offset=".1" stop-color="#18231d"/><stop offset=".38" stop-color="#070b09"/><stop offset=".62" stop-color="#070b09"/><stop offset=".9" stop-color="#18231d"/><stop offset="1" stop-color="var(--g)"/></linearGradient><linearGradient id="wsk" x2="1"><stop stop-opacity=".55"/><stop offset=".3" stop-opacity=".05"/><stop offset=".7" stop-opacity=".05"/><stop offset="1" stop-opacity=".55"/></linearGradient></defs>
<g class="wlg a"><path fill="url(#wrim)" d="M62 350h55l-4 88c-1 14-3 24-3 38l-3 62c0 8 2 14-1 22-4 14-12 20-25 20-15 0-19-10-15-22 3-9 5-12 5-22l-3-60c-1-16 0-26-2-40z"/><path class="wso" fill="${T.c1}" d="M69 466c10-5 30-5 41 0l-4 74H74z"/><path class="wso" fill="${T.c2}" d="M69 466c10-5 30-5 41 0l-1 11c-11-4-29-4-39 0z"/></g>
<g class="wlg b"><path fill="url(#wrim)" d="M178 350h-55l4 88c1 14 3 24 3 38l3 62c0 8-2 14 1 22 4 14 12 20 25 20 15 0 19-10 15-22-3-9-5-12-5-22l3-60c1-16 0-26 2-40z"/><path class="wso" fill="${T.c1}" d="M171 466c-10-5-30-5-41 0l4 74h32z"/><path class="wso" fill="${T.c2}" d="M171 466c-10-5-30-5-41 0l1 11c11-4 29-4 39 0z"/></g>
<path fill="url(#wrim)" d="M58 304h124l8 84c-18 9-42 10-62 6l-8-34-8 34c-20 4-44 3-62-6z"/><g class="wso"><path fill="${T.c1}" d="M58 304h124l8 84c-18 9-42 10-62 6l-8-34-8 34c-20 4-44 3-62-6z"/><path fill="${T.c2}" d="M58 304h9l-9 88-8-4zM182 304h-9l9 88 8-4z"/><path fill="url(#wsk)" d="M58 304h124l8 84c-18 9-42 10-62 6l-8-34-8 34c-20 4-44 3-62-6z"/></g>
<g class="war a"><path fill="url(#wrim)" d="M22 176c-8 26-10 46-9 74 1 20 5 38 8 54 1 14 2 22 8 27 6 4 12 0 13-9l1-22c1-22 3-40 5-54l10-62z"/></g><g class="war b"><path fill="url(#wrim)" d="M218 176c8 26 10 46 9 74-1 20-5 38-8 54-1 14-2 22-8 27-6 4-12 0-13-9l-1-22c-1-22-3-40-5-54l-10-62z"/></g>
<path fill="#0a100d" d="M99 70h42l4 40H95z"/><path fill="url(#wrim)" d="M120 5c24 0 36 16 34 40 3 0 4 4 3 10s-3 9-6 9c-4 17-16 27-31 27S93 81 89 64c-3 0-5-3-6-9s0-10 3-10C84 21 96 5 120 5z"/><path fill="#040605" d="M120 3c26 0 38 15 35 40-3-9-6-14-11-17-14 4-34 4-48 0-5 3-8 8-11 17C82 18 94 3 120 3z"/></svg>`};
