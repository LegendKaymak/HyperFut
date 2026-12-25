'use strict';
/* ======================= KAYIT, GOL TEKRARI ve MAÇ ÖZETİ ======================= */
// Her adımda konumlar ve oyuncu durumları tek diziye yazılır. O adımda doğan parçacık, halka,
// hyper yazısı ve vuruş sesi de kareye eklenir; tekrar oynarken hepsi yeniden doğar.
const RECN=660;let RECON=false,RPEND=null,RGAME=null;
function recEv(k,o){if(RECON)(RPEND||(RPEND=[])).push([k,o])}
function step(){
 if(RGAME!==G){RGAME=G;RPEND=null}
 RECON=!G.demo&&(G.phase==='play'||G.phase==='kickoff'||G.phase==='goal');stepCore();RECON=false}
function recSnap(){
 const b=G.ball,ps=G.players;let L=G.recL;
 // kadro değişirse (oyuncu değişikliği, kontrol geçişi) yeni liste açılır, eski kareler eskisini tutar
 if(!L||L.length!==ps.length||ps.some((p,i)=>L[i].p!==p||L[i].ch!==p.ch||L[i].ctrl!==p.ctrl))L=G.recL=ps.map(p=>({p,ch:p.ch,ci:p.ci,ctrl:p.ctrl,rp:null}));
 const a=new Float32Array(5+L.length*4),f=(v,n)=>v>0?n:0;
 a[0]=b.x;a[1]=b.y;a[2]=f(b.fire,1)|f(b.lava,2)|f(b.curveFx,4)|f(b.homingT,8);a[3]=b.rot;a[4]=f(G.shield[0],1)|f(G.shield[1],2)|f(G.wall[0],4)|f(G.wall[1],8);
 ps.forEach((p,i)=>{const q=5+i*4;a[q]=p.x;a[q+1]=p.y;a[q+2]=p.r;a[q+3]=f(p.ghost,1)|f(p.power,2)|(p.lava?4:0)|f(p.curve,8)|(p.homing?16:0)|f(p.frozen,32)|f(p.confuse,64)|f(p.slow,128)|(p.turbo>0||p.boost>0||p.dive>0?256:0)|f(p.magnet,512)|(p.kickHeld?1024:0)});
 for(const h of G.pops)if(!h.rc){h.rc=1;recEv('h',{...h,t:0})}
 const fr={a,L,e:RPEND,d:G.decoys.length?G.decoys.map(d=>[d.x,d.y]):null,t:G.touchTeam,mk:''};RPEND=null;G.rec.push(fr);if(G.rec.length>RECN)G.rec.shift();
 const s=G.svM;if(s){if(!s.on){s.on=1;fr.mk='s'}else if(--s.n<=0){G.svM=null;const c=recClip('s',s);if(c){G.sv.push(c);G.sv.sort((x,y)=>y.q-x.q);G.sv.length=Math.min(2,G.sv.length)}}}
}
const KMH=v=>Math.round(v*60*.105*3.6*.55);
// kaleci kurtardı: en zor iki kurtarış özete girer
function recSave(p){if(G.demo||G.cfg.mode==='train'||!G.rec.length)return;const k=G.kick,gx=p.team?W:0;
 G.svM={n:50,team:p.team,name:p.ch&&G.cfg.lineups?p.ch.name:'Kaleci',ci:G.cfg.lineups?p.ci:null,min:Math.min(120,Math.ceil(G.t/60))||1,t:G.t,score:[...G.score],q:k?(k.sp||5)/(Math.hypot(gx-k.x,CY-k.y)+180):0,by:k&&k.p.ch?k.p.ch.name:''}}
function recClip(kind,o){
 const R=G.rec;let at=R.length-1;while(at>0&&R[at].mk!==kind)at--;if(at<20)return null;
 let s=at-200;
 if(kind==='g'){ // atak, topun kazanıldığı andan başlar; araya giren kısa sekmeler sayılmaz
  let j=at,run=0;for(;j>0;j--){run=R[j].t>=0&&R[j].t!==o.team?run+1:0;if(run>=40){j+=40;break}}s=Math.min(at-(FS>2?360:FS>1?300:230),j-25)}
 s=Math.max(0,s,at-560);return{...o,kind,fr:R.slice(s),at:at-s}}
function goalClip(){const g=G.goals[G.goals.length-1];return g?recClip('g',{team:g.team,name:g.name,ast:g.ast,own:g.own,min:g.min,ci:g.ci,t:G.t,score:[...G.score],kmh:g.v?KMH(g.v):0}):null}
/* ----- oynatma ----- */
const recIx=i=>{const R=G.rec,n=R.length-1,j=clamp(Math.floor(i),0,n);return[R[j],R[Math.min(n,j+1)],i>=n?0:i-j,j]};
const mixAt=(A,B,q,k)=>Math.abs(B[q]-A[q])+Math.abs(B[q+1]-A[q+1])>46?[A[q],A[q+1]]:[A[q]+(B[q]-A[q])*k,A[q+1]+(B[q+1]-A[q+1])*k];
function recAt(i){if(!G.rec.length)return null;const[a,b,k]=recIx(i);return{b:mixAt(a.a,b.a,0,k)}}
function repState(i){
 if(!G.rec.length)return null;const[a,b,k,j]=recIx(i),A=a.a,C=b.a,B=b.L===a.L?C:A,[x,y]=mixAt(A,C,0,k),f=A[2],T=[];
 for(let h=Math.max(0,j-11);h<=j;h++){const v=G.rec[h].a,n=T.length;if(n&&Math.abs(v[0]-T[n-2])+Math.abs(v[1]-T[n-1])>46)T.length=0;T.push(v[0],v[1])}T.push(x,y);
 const jump=Math.abs(C[0]-A[0])+Math.abs(C[1]-A[1])>46,ball={x,y,vx:jump?0:C[0]-A[0],vy:jump?0:C[1]-A[1],rot:A[3]+(C[3]-A[3])*k,fire:f&1,lava:f&2,curveFx:f&4,homingT:f&8,trail:T};
 const ps=a.L.map((o,h)=>{const r=o.rp||(o.rp=Object.assign(Object.create(o.p),{ch:o.ch,ci:o.ci,ctrl:o.ctrl,done:false,en:1,cdMax:1e9,callT:0,chg:0,dive:0,boost:0})),q=5+h*4,g=A[q+3],[X,Y]=mixAt(A,B,q,k);
  r.x=X;r.y=Y;r.r=A[q+2];r.vx=B[q]-A[q];r.vy=B[q+1]-A[q+1];if(Math.abs(r.vx)+Math.abs(r.vy)>46)r.vx=r.vy=0;
  r.ghost=g&1;r.power=g&2;r.lava=!!(g&4);r.curve=g&8;r.homing=!!(g&16);r.frozen=g&32;r.confuse=g&64;r.slow=g&128;r.turbo=g&256;r.magnet=g&512;r.kickHeld=!!(g&1024);return r});
 return{ps,ball,d:a.d}}
function drawReplay(){
 const s=repState(G.replay.i);if(!s)return;const b=s.ball;drawShadows(s.ps,b);
 for(const p of s.ps)if(p.role==='keeper'&&seen(p.x,p.y))drawPlayer(p);
 if(s.d)for(const d of s.d)drawBallAt(d[0],d[1],G.replay.i*.2,false,.85);
 drawBallAt(b.x,b.y,b.rot,b.fire>0,1,true,b);
 for(const p of s.ps)if(p.role!=='keeper'&&seen(p.x,p.y))drawPlayer(p)}
function repFire(fr){
 const cap=S.lowFx?260:QUAL[qName()].cap;
 if(fr.e)for(const[k,o]of fr.e){if(k==='p'){if(G.parts.length<=cap)G.parts.push({...o})}else if(k==='r')G.rings.push({...o});else if(k==='h')G.pops.push({...o,rc:1});else if(k==='k'){if(o>90)sfx.power();else sfx.kick(o)}}
 if(fr.mk==='g'){const x=fr.a[0]>CX?W+6:-6,y=clamp(fr.a[1],GY1,GY2),tm=x>CX?0:1;G.netHit={s:tm?0:1,y,t:performance.now()};G.flash=.35;G.tint=.3;G.tintCol=TEAM[tm].color;G.cam.trauma=Math.max(G.cam.trauma,.55);if(!S.lowFx){G.cam.fx=x;G.cam.fy=y;G.cam.zt=0;G.cam.zmax=1.1}sfx.explosion(.55)}
 if(fr.mk&&G.replay.mark)G.replay.mark(fr.mk)}
const repRate=()=>G.phase==='replay'&&G.replay?G.replay.rate||.5:1;
const hlOn=()=>!!(G&&G.phase==='replay'&&G.replay&&G.replay.hl);
function repStart(o){G.phase='replay';G.replay={fa:0,rate:.5,...o};G.parts=[];G.rings=[];G.pops=[];G.hs=null;G.ts=1;Object.assign(G.cam,{zoom:1,zmax:0,trauma:0})}
function repTick(dt){
 const R=G.replay,n=G.rec.length-1;
 // özet: atak hızlı akar, son vuruş ve gol ağır çekim
 if(R.hl)R.rate=R.i>R.at-44&&R.i<R.at+16?.45:R.i<R.at?1.25:.75;
 const o=Math.floor(R.i);R.i+=dt*60*R.rate;const e=Math.min(n,Math.floor(R.i));for(let j=o+1;j<=e&&G.replay===R;j++)repFire(G.rec[j]);
 const v=G.rec[e].a[4];G.shield=[v&1,v&2];G.wall=[v&4,v&8];
 for(R.fa+=dt*60*R.rate;R.fa>=1;R.fa--)stepParts();
 if(R.i>=n){if(R.hl)R.next();else afterGoal(R.team)}}
/* ----- maç özeti: goller ataklarıyla, araya en iyi kurtarışlar ----- */
const ozList=()=>{const g=(G.clips||[]).slice(-8);return g.concat(g.length<5?G.sv||[]:[]).sort((a,b)=>a.t-b.t)};
function ozet(done){
 const g=G,C=ozList();if(!C.length){done();return}
 const pens=g.pens,c=g.cfg,nm=c.lineups||c.names?c.names:[TEAM[0].name,TEAM[1].name];let k=-1,on=true;g.pens=null;g.goalTxt=g.seri=g.msg=null;g.uparts=[];
 const end=()=>{if(!on)return;on=false;BACK=null;Object.assign(g,{phase:'over',replay:null,pens,rec:[],shield:[0,0],wall:[0,0],parts:[],rings:[],pops:[]});VP.f=0;if(G===g)done()};
 const next=()=>{if(!on)return;if(++k>=C.length){end();return}const q=C[k],gol=q.kind==='g',s0=[...q.score];if(gol)s0[q.team]--;
  g.rec=q.fr;repStart({i:0,at:q.at,hl:true,team:q.team,next,mark:m=>{if(m!==q.kind)return;const e=UI.querySelector('.oz');if(!e)return;e.classList.add('on');e.querySelector('.ozS b').textContent=q.score.join(' – ')}});VP.f=0;
  mount('ozet',`<div class="oz" style="--c:${TEAM[q.team].ui}"><i class="ozW"></i><header><b>Maç özeti</b><span class="ozD">${C.map((_,i)=>`<i class="${i<k?'ok':i===k?'cur':''}"></i>`).join('')}</span><div class="ozS"><i style="background:${TEAM[0].ui}"></i><span>${esc(nm[0])}</span><b>${s0.join(' – ')}</b><span>${esc(nm[1])}</span><i style="background:${TEAM[1].ui}"></i></div><em>${q.min}'</em></header>
   <div class="ozN">${q.ci!=null&&!q.own?crest(CHARS[q.ci].team,46):''}<div><b>${esc(q.name)}</b><span>${gol?(q.own?'Kendi kalesine':(q.ast?`Asist: ${esc(q.ast)}`:'Gol')+(q.kmh?`, ${q.kmh} km/sa`:'')):q.by?`${esc(q.by)} vurdu, kaleci kurtardı`:'Kurtarış'}</span></div></div>
   <footer><button data-nav data-act="skip" class="btn text">Özeti geç</button><button data-nav data-act="next" class="btn secondary">${k+1<C.length?'Sonraki':'Bitir'}</button></footer></div>`);
  bind({skip:end,next});UI.querySelector('.oz').addEventListener('click',e=>{if(!e.target.closest('button'))next()});
  BACK=end;UI.querySelector('[data-act="next"]').focus({preventScroll:true})};
 next()}
