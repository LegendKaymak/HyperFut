'use strict';
/* ======================= OYUNCU TÜNELİ (WebGL) =======================
   Tek dörtgen, tek geçiş: her piksel için kutu biçimli koridorla kesişim doğrudan hesaplanır (ray marching yok),
   zeminde bir de yansıma ışını atılır. WebGL yoksa cards.js içindeki 2B tünel çalışır. */
const TGL={cv:null,gl:null,bad:false,u:{},tex:null,
 VS:'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',
 COM:`precision highp float;
uniform vec2 R;uniform float T,Z,L,P,V,B,X,E,K,S,O;uniform vec3 N,C,G;uniform sampler2D tx;
const float w=1.75,h=2.95,cz=3.;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
// lamba: çıkıştan kameraya doğru sırayla, titreyerek yanar
float lamp(float c){float i=P-floor((L-c*cz)/cz);float fl=step(.42,h1(floor(T*26.)+c*7.));return i<=0.?0.:i<1.6?mix(fl,1.,smoothstep(.7,1.6,i)):1.;}
float chase(float z){return 1.+K*(pow(.5+.5*sin(z*1.1-T*15.),4.)*1.9-.35)+E*1.6;}
vec3 tint(float z){return mix(N,C,smoothstep(0.,2.2,V-abs(z-S)));}
float front(float z){float q=V-abs(z-S);return smoothstep(-.7,0.,q)*smoothstep(1.1,0.,q);}
`,
 FS:`uniform vec3 F1,F2;uniform float Y,W;
// kesişim: yan duvarlar, tavan pahları, tavan, zemin, çıkış duvarı
vec4 hit(vec3 o,vec3 d){float t=(L-o.z)/max(d.z,1e-4),id=4.,q;
 q=(sign(d.x)*w-o.x)/(abs(d.x)<1e-5?1e-5:d.x);if(q>0.&&q<t){t=q;id=1.;}
 if(d.y>0.){q=(h-o.y)/d.y;if(q<t){t=q;id=3.;}}else{q=-o.y/min(d.y,-1e-5);if(q<t){t=q;id=0.;}}
 float sx=d.x<0.?-1.:1.,dn=sx*d.x+d.y;if(dn>0.){q=(w+h-.62-sx*o.x-o.y)/dn;if(q>0.&&q<t){t=q;id=2.;}}
 return vec4(o+d*t,id);}
vec3 outside(vec3 d){vec2 a=d.xy/d.z;vec3 s;
 if(a.y<-.004){float k=-1.35/a.y;s=mix(vec3(.03,.25,.08),vec3(.05,.36,.12),step(.5,fract(k/9.)));s+=vec3(.5)*smoothstep(.5,0.,abs(k-16.))+vec3(.6)*smoothstep(.02,.0,abs(a.x*k)-.05);s*=.6+1.4*exp(-k*.03);}
 else{float r=floor(a.y*90.),e=h2(vec2(floor(a.x*110.+r*.5),r));s=vec3(.01,.02,.02)+mix(G*.35,vec3(.5),step(.8,e))*e*step(a.y,.33)*.5;s+=vec3(4.)*step(.996,h2(vec2(floor(a.x*70.)+floor(T*9.)*3.,r)))*step(a.y,.33);
  for(int i=0;i<2;i++){vec2 q=a-vec2(i==0?-.36:.36,.42);s+=vec3(1.,1.05,1.1)*(6.*exp(-dot(q,q)*260.)+.5*exp(-length(q)*7.));}}
 return mix(vec3(2.3)*mix(vec3(.9,1.,.94),G,.25),s,X);}
vec3 surf(vec3 p,float id,vec3 d){
 float c=floor(p.z/cz),u=p.z/cz-c,on=lamp(c),m=min(u,1.-u)*cz,far=max(0.,L-p.z);
 vec3 col=tint(p.z);float ch=chase(p.z);
 // tavandaki panellerden gelen yayınık ışık
 float li=0.;for(int i=-1;i<2;i++){float k=c+float(i),q=p.z-(k+.5)*cz;li+=lamp(k)*exp(-q*q*.8);}
 vec3 amb=mix(vec3(1.),col,.5)*li*(.62+.5*E)+vec3(1.,1.02,.98)*2.2/(1.+far*far*.16);
 float lo=on*(m<.24?1.:0.),led=on*smoothstep(.035,.012,abs(m-.2)),sp=on*exp(-abs(m-.2)*7.);
 vec3 r=vec3(0.);
 if(id>3.5){ // çıkış duvarı ve kapı
  vec2 q=abs(p.xy-vec2(0.,1.16))-vec2(1.22,1.16);float e=max(q.x,q.y);
  if(e<0.)return outside(d);
  r=vec3(.03)*amb+col*4.*smoothstep(.05,.02,abs(e-.05))+col*.8*exp(-e*4.);return r;}
 if(id>2.5){ // tavan: ışık panelleri ve borular
  float pn=smoothstep(.02,0.,max(abs(p.x)-.46,abs(u-.5)*cz-.78));
  r=vec3(.018)*amb;r+=mix(vec3(1.),col,.18)*pn*on*(3.2+2.*E)*ch;r+=vec3(.05)*smoothstep(.05,.0,abs(abs(p.x)-.8)-.03)*amb;
  r+=col*led*3.4*ch+col*sp*.22;return r;}
 if(id>1.5){ // pah: boydan boya ışık çizgisi
  float k=(p.y-(h-.62))/.62;r=vec3(.03)*amb+col*on*(3.6*smoothstep(.06,.02,abs(k-.5))+.55*exp(-abs(k-.5)*6.))*ch;r+=col*led*3.*ch;return r;}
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
    r=vec3(.012)+col*.05*on*(1.-abs(q.y-.5));r+=(tA*N*(1.-s)+tB*s)*on*2.1*ch;r+=col*on*(1.4*smoothstep(.03,.012,abs(ed-.03))+.12*exp(-ed*9.));}}
  else{float sl=u*cz*9.,f=fract(sl);float sh=smoothstep(0.,.25,f)*smoothstep(1.,.6,f);r=base*.95*amb*(.2+sh)*(.35+1.2*wash)+col*on*wash*sh*.17*ch;}}
 r+=col*led*3.4*ch+col*sp*.2;
 r+=col*on*(2.6*smoothstep(.022,.008,abs(y-.26))+.3*exp(-abs(y-.26)*8.))*ch;
 r*=mix(.45,1.,smoothstep(0.,.5,y));
 r+=mix(vec3(1.),C,.6)*front(p.z)*1.3;return r;}
void main(){
 vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;
 float bob=sin(T*8.4)*.018,sw=sin(T*4.2)*.022,ro=sin(T*4.2+.6)*.006;uv=mat2(cos(ro),-sin(ro),sin(ro),cos(ro))*uv;
 vec3 o=vec3(sw,1.35+bob,Z),d=normalize(vec3(uv.x,uv.y+.04,1.72-B*.5));
 vec4 H=hit(o,d);float t=length(H.xyz-o),shw=1.;vec3 c;
 if(H.w<.5){ // zemin: ortada çim şerit, iki yanda cilalı taş
  vec3 p=H.xyz;float ax=abs(p.x),tf=smoothstep(.79,.77,ax),g=ns(p.xz*vec2(46.,30.))*.6+ns(p.xz*vec2(130.,90.))*.5;
  float cc=floor(p.z/cz),li=0.;for(int i=-1;i<2;i++){float k=cc+float(i),q=p.z-(k+.5)*cz;li+=lamp(k)*exp(-q*q*.8);}
  float far=max(0.,L-p.z);vec3 amb=mix(vec3(1.),tint(p.z),.35)*li*(.8+.5*E)+vec3(1.)*2.4/(1.+far*far*.14);
  vec2 bp=(vec2(ns(p.xz*vec2(9.,5.)),ns(p.zx*vec2(7.,8.)))-.5)*.013*(tf>.5?0.:1.);
  vec3 rd=normalize(vec3(d.x+bp.x,-d.y+abs(bp.y),d.z));vec4 H2=hit(p+vec3(0.,.002,0.),rd);
  vec3 rf=surf(H2.xyz,H2.w,rd);float fr=.16+.84*pow(1.-clamp(-d.y,0.,1.),4.);
  float sm=min(abs(fract(p.x/.48+.27)-.5)*.48,abs(fract(p.z/.75)-.5)*.75);
  vec3 st=vec3(.022,.025,.027)*amb*(.7+.3*smoothstep(0.,.012,sm))+rf*fr*.62*(.82+.18*smoothstep(0.,.012,sm));
  vec3 gr=mix(vec3(.012,.085,.022),vec3(.035,.2,.05),g)*amb*(1.+.12*step(.5,fract(p.z/3.)));gr+=rf*.05*fr;
  gr=mix(gr,vec3(.62)*amb*(.75+.4*g),smoothstep(.03,.02,abs(ax-.69)));
  c=mix(st,gr,tf);
  // oyuncunun gölgesi: ayak altında temas, kameraya doğru uzayan ters ışık gölgesi
  if(W>.01){vec2 q1=(p.xz-F1.xy)*vec2(9.,5.),q2=(p.xz-F2.xy)*vec2(9.,5.);float k1=exp(-dot(q1,q1))*smoothstep(.16,0.,F1.z),k2=exp(-dot(q2,q2))*smoothstep(.16,0.,F2.z),dz=Y-p.z,wd=.17+.07*max(dz,0.),q=p.x/wd,ls=exp(-q*q)*smoothstep(-.15,.35,dz)*exp(-max(dz,0.)*.3);shw=1.-W*clamp(k1*.85+k2*.85+ls*.78,0.,.95);c*=shw;}c+=tint(p.z)*lamp(cc)*.35*exp(-(w-ax)*5.);c+=mix(vec3(1.),C,.6)*front(p.z)*1.2;}
 else c=surf(H.xyz,H.w,d);
 // havadaki ışık: panellerin altındaki hüzmeler
 float j=h2(gl_FragCoord.xy+fract(T)*61.),tm=min(t,20.);vec3 v=vec3(0.);
 for(int i=0;i<8;i++){vec3 q=o+d*tm*(float(i)+j)/8.;float k=floor(q.z/cz),dy=h-q.y,a=abs(q.x)/(.5+.3*dy),b=abs(q.z-(k+.5)*cz)/(.8+.24*dy);
  v+=mix(vec3(1.),tint(q.z),.55)*lamp(k)*smoothstep(1.,.1,a)*smoothstep(1.,.1,b)*(.35+.65*q.y/h)*chase(q.z);}
 float hz=.7+.6*ns(vec2(uv.x*2.+T*.2,uv.y*2.-T*.12));c*=1.-.25*clamp(t*.03,0.,1.)+v*tm/8.*.0135*hz;
 // çıkıştaki ışığın parlaması ve ışınları
 vec2 a=d.xy/d.z-vec2(-sw,-bob-.2)/max(L-Z,1.);float an=length(a*vec2(.8,1.)),nr=clamp(3./max(L-Z,1.),.08,1.);
 vec3 gl=mix(vec3(.92,1.,.95),G,.4);
 vec2 dr=a/max(length(a),1e-4);float ry=.55*ns(dr*3.2+vec2(T*.12,-T*.07)+9.)+.45*ns(dr*8.5-vec2(T*.16,T*.05)+31.);
 c+=gl*(1.25*exp(-an*(9.-6.*nr))+.3*exp(-an*3.1)*(.12+1.6*smoothstep(.48,.82,ry)))*(1.-.86*X)*(1.+E*.5)*mix(1.,shw,.9);
 // hız çizgileri
 float sk=ns(vec2(dot(dr,vec2(19.,43.))+dr.x*dr.y*31.,log(an+.02)*2.2-T*7.));c+=mix(vec3(1.),tint(Z+4.),.5)*pow(sk,7.)*B*3.4*smoothstep(.15,.9,an);
 // toz
 for(int i=0;i<3;i++){float f=fract(float(i)/3.+Z*.11+T*.02),s=mix(9.,1.6,f);vec2 q=a*s*3.+float(i)*7.3+vec2(T*.06,-T*.04),ce=floor(q),l=fract(q)-.5-(vec2(h2(ce),h2(ce+9.))-.5)*.7;c+=gl*smoothstep(.05,.0,length(l))*step(.9,h2(ce+3.))*sin(f*3.14)*.55;}
 c*=1.-.46*dot(uv*vec2(.55,.8),uv*vec2(.55,.8));c=mix(c,vec3(2.4),O*O);
 c=max(c-.006,0.);c=1.-exp(-c*1.5);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.18);c=max(c,0.);c=pow(c,vec3(.4545));c+=(h2(gl_FragCoord.xy+T)-.5)*.018;gl_FragColor=vec4(c,1.);}`,
 // oyuncu: çıkıştan gelen ters ışık, üstünden geçilen lambalar, duvar rengi, takım belli olunca önden ışık
 PV:`attribute vec3 p,nn,k,u;uniform vec3 cam,pr;uniform float Y;varying vec3 wp,n,c;varying vec3 t;varying vec2 a;
void main(){wp=vec3(p.x,p.y,Y-p.z);n=vec3(nn.x,nn.y,-nn.z);c=k;t=u;vec3 q=wp-cam;a=q.xy/q.z;vec2 s=vec2(a.x*pr.x,a.y*pr.x-.04);float C=cos(pr.y),N=sin(pr.y);s=vec2(C*s.x-N*s.y,N*s.x+C*s.y);gl_Position=vec4(s.x/pr.z*q.z,s.y*q.z,(q.z-.1)/14.95*q.z-q.z,q.z);}`,
 PF:`uniform sampler2D kt;uniform vec3 cam;uniform float U,D,Q;varying vec3 wp,n,c;varying vec3 t;varying vec2 a;
void main(){float ds=0.;if(Q>0.){ds=ns(wp.xy*vec2(15.,13.))*.55+ns(wp.xy*41.)*.2+.25*(1.-wp.y/1.85);if(ds<Q)discard;}
 vec3 N=normalize(n),V=normalize(cam-wp);float m=t.z;vec3 al=c;if(m>.5&&m<1.5){al=texture2D(kt,t.xy).rgb;al*=al;}
 // kumaş kıvrımı
 float cl=m<1.5?1.:0.;if(cl>.5){vec2 g=m>.5?vec2(t.x*11.+t.y*4.,t.y*7.-t.x*2.):vec2(t.x*2.4+t.y,t.y*2.);float f=ns(g)-ns(g+vec2(.3,.2));N=normalize(N+vec3(f*.62,f*.4,0.));al*=.93+.12*ns(g*1.4+5.);}
 float ce=floor(wp.z/cz),li=0.;for(int i=-1;i<2;i++){float k=ce+float(i),q=wp.z-(k+.5)*cz;li+=lamp(k)*exp(-q*q*1.1);}
 vec3 tc=tint(wp.z);float on=lamp(ce),ch=chase(wp.z),nv=max(dot(N,V),0.);
 vec3 lt=vec3(1.)*li*(.95*max(N.y,0.)+.1)*(1.+.6*E)+tc*on*ch*(.55*pow(abs(N.x),1.6)+.05);
 vec3 kd=normalize(vec3(-.4,.42,-.82));float key=max(dot(N,kd),0.)*.82+max(dot(N,normalize(vec3(.7,.1,-.6))),0.)*.35;
 lt+=U*key*vec3(1.,1.,.98)*(m>1.5&&m<2.5?.5:1.);
 al=mix(vec3(.010,.013,.012)+al*.02,al,m>1.5&&m<2.5?U*.34:U);vec3 r=al*lt;
 float fr=pow(1.-nv,2.4),bk=smoothstep(-.45,.5,N.z);vec3 gl=mix(vec3(.92,1.,.95),G,.4);
 r+=(gl*1.9+tc*.5)*fr*bk*(m>2.5?.3:cl>.5?.62:1.)+tc*on*fr*.28*ch;
 if(m>1.5){vec3 h=normalize(kd+V);r+=vec3(.5)*pow(max(dot(N,h),0.),m>2.5?34.:18.)*(m>2.5?.22:.03)*(.25+.75*U);r+=vec3(.35)*li*pow(max(dot(N,normalize(vec3(0.,1.,-.25)+V*.6)),0.),22.)*.22;}
 float dz=length(wp-cam);r=r*D*exp(-dz*.012)+gl*(1.-exp(-dz*.011))*(.06+.26*U);vec2 e=a-(vec2(0.,1.15)-cam.xy)/max(L-Z,1.);r+=gl*exp(-length(e)*11.)*(.06+.1*U)*D;
 if(Q>0.)r+=(gl+tc)*5.*smoothstep(Q+.13,Q,ds)+gl*Q*2.5;
 r=max(r-.006,0.);r=1.-exp(-r*1.5);r=mix(vec3(dot(r,vec3(.3,.59,.11))),r,1.18);r=pow(max(r,0.),vec3(.4545));r+=(h2(gl_FragCoord.xy+T)-.5)*.018;gl_FragColor=vec4(r,1.);}`,
 init(){if(this.gl||this.bad)return!this.bad;try{const c=this.cv=document.createElement('canvas');c.className='wtn';c.width=896;c.height=504;const g=c.getContext('webgl',{alpha:false,antialias:true,depth:true,stencil:false,powerPreference:'high-performance'});if(!g)throw 0;
  const mk=(vs,fs,at)=>{const p=g.createProgram(),sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);g.attachShader(p,o);return o},v=sh(g.VERTEX_SHADER,vs),f=sh(g.FRAGMENT_SHADER,this.COM+fs);at.forEach((n,i)=>g.bindAttribLocation(p,i,n));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)){this.err=(g.getShaderInfoLog(v)||'')+(g.getShaderInfoLog(f)||'')+g.getProgramInfoLog(p);throw 0}
   const u={};for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){const q=g.getActiveUniform(p,i).name;u[q]=g.getUniformLocation(p,q)}return{p,u}};
  this.A=mk(this.VS,this.FS,['a']);this.B=mk(this.PV,this.PF,['p','nn','k','u']);
  this.qb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.qb);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
  this.vb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.vb);g.bufferData(g.ARRAY_BUFFER,P3.V.byteLength,g.DYNAMIC_DRAW);
  this.kt=g.createTexture();g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.kt);g.texImage2D(g.TEXTURE_2D,0,g.RGB,1,1,0,g.RGB,g.UNSIGNED_BYTE,new Uint8Array([20,20,20]));g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.activeTexture(g.TEXTURE0);
  this.tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.tex);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
  const x=g.getExtension('EXT_texture_filter_anisotropic');if(x)g.texParameterf(g.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4);
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.bad=true});this.gl=g;return true}catch(e){this.bad=true;this.gl=null;return false}},
 // duvar panelleri: solda logo (takım belli olmadan), sağda takım arması ve adı
 panels(o){const c=this.pc||(this.pc=document.createElement('canvas'));c.width=1024;c.height=256;const x=c.getContext('2d'),up=()=>{const g=this.gl;if(!g||this.bad)return;g.bindTexture(g.TEXTURE_2D,this.tex);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,c);g.generateMipmap(g.TEXTURE_2D)};
  x.fillStyle='#000';x.fillRect(0,0,1024,256);x.save();x.fillStyle='#fff';
  if(o.crown){x.translate(166,62);x.scale(1.5,1.5);x.fill(new Path2D('M8 60 2 18l26 18L60 4l32 32 26-18-6 42zM10 66h100v8H10z'))}else{x.translate(145,31);x.scale(3,3);x.fill(new Path2D(HPATH))}x.restore();
  const id=this.pid=(this.pid||0)+1;let z=74;x.textBaseline='middle';x.fillStyle='#fff';do{x.font=`800 ${z}px "HFw","HF","Arial",sans-serif`;z-=3}while(z>26&&x.measureText(o.name).width>292);x.fillText(o.name,512+190,134);up();
  const im=new Image();im.onload=()=>{if(id!==this.pid)return;x.drawImage(im,512+28,128-(o.flag?46:70),140,o.flag?93:140);up()};im.src='data:image/svg+xml,'+encodeURIComponent(o.svg.replace(/font-family="[^"]*"/g,'font-family="Arial,Roboto,sans-serif"').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace(/width="[^"]*"/,'width="280"').replace(/height="[^"]*"/,`height="${o.flag?186:280}"`))},
 // oyuncunun renkleri ve forma dokusu
 player(ti){const T=TEAMS[ti],k=kitOf(T.code),s=k==='half'?[T.c2,T.c1]:[T.c1,T.c1],tr=cdist(T.c1,T.c2)<60?shade(T.c1,-.35):T.c2;this.K={skin:[.075,.072,.07],hair:[.01,.009,.008],boot:[.045,.05,.05],shirt:lin(T.c1),sock:lin(T.c1),short:lin(T.c1),trim:lin(tr),slL:lin(s[0]),slR:lin(s[1])};
  const id=this.kid=(this.kid||0)+1,im=new Image();im.onload=()=>{const g=this.gl;if(id!==this.kid||!g||this.bad)return;const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(im,0,0,512,512);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.kt);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,c);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.activeTexture(g.TEXTURE0)};im.src='data:image/svg+xml,'+encodeURIComponent(kitTex(ti))},
 set(P,q){const g=this.gl,u=P.u;g.useProgram(P.p);for(const k in u){const v=q[k];if(v===undefined)continue;typeof v==='number'?g.uniform1f(u[k],v):v.length===2?g.uniform2fv(u[k],v):g.uniform3fv(u[k],v)}},
 // gölgelendiricideki kamerayla aynı salınım
 cam(q){const T=q.T;return{o:[Math.sin(T*4.2)*.022,1.35+Math.sin(T*8.4)*.018,q.Z],ro:Math.sin(T*4.2+.6)*.006,f:1.72-q.B*.5}},
 draw(q){const g=this.gl,c=this.cv,C=this.cam(q);g.viewport(0,0,c.width,c.height);q.R=[c.width,c.height];q.cam=C.o;q.pr=[C.f,C.ro,c.width/c.height];
  const on=q.W>0&&q.Q<1&&this.K&&q.Y-C.o[2]>.35;if(on){const r=P3.build(q.ph,this.K,q.T);q.F1=[r.feet[0][0],q.Y-r.feet[0][1],r.feet[0][2]];q.F2=[r.feet[1][0],q.Y-r.feet[1][1],r.feet[1][2]];this.ch=r.chest}else{q.F1=q.F1||[0,0,1];q.F2=q.F2||[0,0,1]}
  g.disable(g.DEPTH_TEST);for(let i=1;i<4;i++)g.disableVertexAttribArray(i);g.bindBuffer(g.ARRAY_BUFFER,this.qb);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);this.set(this.A,q);g.uniform1i(this.A.u.tx,0);g.drawArrays(g.TRIANGLES,0,3);
  if(!on)return;g.enable(g.DEPTH_TEST);g.clear(g.DEPTH_BUFFER_BIT);if(!this.ib){this.ib=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,this.ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,P3.idx,g.STATIC_DRAW)}
  g.bindBuffer(g.ARRAY_BUFFER,this.vb);g.bufferSubData(g.ARRAY_BUFFER,0,P3.V.subarray(0,P3.n*P3.FL));for(let i=0;i<4;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.FLOAT,false,48,i*12)}
  this.set(this.B,q);g.uniform1i(this.B.u.kt,1);g.drawElements(g.TRIANGLES,P3.idx.length,g.UNSIGNED_SHORT,0)},
 // göğsün sahnedeki yeri ve formanın o andaki boyu (800x450 birimi)
 chest(q){const C=this.cam(q),c=this.ch||[0,1.2,0],z=Math.max(.6,q.Y-c[2]-C.o[2]),x=(c[0]-C.o[0])/z*C.f,y=(c[1]-C.o[1])/z*C.f-.04,k=Math.cos(C.ro),n=Math.sin(C.ro),h=(this.cv.offsetHeight||600)/2;return{x:400+(k*x-n*y)*h,y:225-(n*x+k*y)*h,s:.73*C.f/z*h}}};
const lin=h=>{const n=parseInt(h.slice(1,7),16);return[n>>16,n>>8&255,n&255].map(v=>Math.pow(v/255,2.2))};
/* tünelin çıkışından yürüyen oyuncu: gövde ters ışıkta siluet, forma takım belli olunca aydınlanır */
const walker=ti=>{const T=TEAMS[ti];return`<svg class="wbody" viewBox="0 0 240 600" aria-hidden="true"><defs><linearGradient id="wrim" x2="1"><stop stop-color="var(--g)"/><stop offset=".1" stop-color="#18231d"/><stop offset=".38" stop-color="#070b09"/><stop offset=".62" stop-color="#070b09"/><stop offset=".9" stop-color="#18231d"/><stop offset="1" stop-color="var(--g)"/></linearGradient><linearGradient id="wsk" x2="1"><stop stop-opacity=".55"/><stop offset=".3" stop-opacity=".05"/><stop offset=".7" stop-opacity=".05"/><stop offset="1" stop-opacity=".55"/></linearGradient></defs>
<g class="wlg a"><path fill="url(#wrim)" d="M62 350h55l-4 88c-1 14-3 24-3 38l-3 62c0 8 2 14-1 22-4 14-12 20-25 20-15 0-19-10-15-22 3-9 5-12 5-22l-3-60c-1-16 0-26-2-40z"/><path class="wso" fill="${T.c1}" d="M69 466c10-5 30-5 41 0l-4 74H74z"/><path class="wso" fill="${T.c2}" d="M69 466c10-5 30-5 41 0l-1 11c-11-4-29-4-39 0z"/></g>
<g class="wlg b"><path fill="url(#wrim)" d="M178 350h-55l4 88c1 14 3 24 3 38l3 62c0 8-2 14 1 22 4 14 12 20 25 20 15 0 19-10 15-22-3-9-5-12-5-22l3-60c1-16 0-26 2-40z"/><path class="wso" fill="${T.c1}" d="M171 466c-10-5-30-5-41 0l4 74h32z"/><path class="wso" fill="${T.c2}" d="M171 466c-10-5-30-5-41 0l1 11c11-4 29-4 39 0z"/></g>
<path fill="url(#wrim)" d="M58 304h124l8 84c-18 9-42 10-62 6l-8-34-8 34c-20 4-44 3-62-6z"/><g class="wso"><path fill="${T.c1}" d="M58 304h124l8 84c-18 9-42 10-62 6l-8-34-8 34c-20 4-44 3-62-6z"/><path fill="${T.c2}" d="M58 304h9l-9 88-8-4zM182 304h-9l9 88 8-4z"/><path fill="url(#wsk)" d="M58 304h124l8 84c-18 9-42 10-62 6l-8-34-8 34c-20 4-44 3-62-6z"/></g>
<g class="war a"><path fill="url(#wrim)" d="M22 176c-8 26-10 46-9 74 1 20 5 38 8 54 1 14 2 22 8 27 6 4 12 0 13-9l1-22c1-22 3-40 5-54l10-62z"/></g><g class="war b"><path fill="url(#wrim)" d="M218 176c8 26 10 46 9 74-1 20-5 38-8 54-1 14-2 22-8 27-6 4-12 0-13-9l-1-22c-1-22-3-40-5-54l-10-62z"/></g>
<path fill="#0a100d" d="M99 70h42l4 40H95z"/><path fill="url(#wrim)" d="M120 5c24 0 36 16 34 40 3 0 4 4 3 10s-3 9-6 9c-4 17-16 27-31 27S93 81 89 64c-3 0-5-3-6-9s0-10 3-10C84 21 96 5 120 5z"/><path fill="#040605" d="M120 3c26 0 38 15 35 40-3-9-6-14-11-17-14 4-34 4-48 0-5 3-8 8-11 17C82 18 94 3 120 3z"/></svg>`};
