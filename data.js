
'use strict';
const $=id=>document.getElementById(id);
const VW=1280,VH=720,K16=1.6;
const FX=140,FY=150,GD=44,PR=15,KR=17,BR=10,MARGIN=36,POST=7;
// saha ölçüleri: FS=1 küçük saha, 1.5 = 6v6 büyük saha, 2.7 = 11v11 dev saha
// FK: oyuncu boyu, kale ve şut gücü sahadan daha yavaş büyür. PACE: dev sahada koşu biraz hızlanır
let FS=1,FK=1,PACE=1,W=1000,H=520,GW=150,GY1=185,GY2=335,CX=500,CY=260,CIRC=80,PBOX=160,PSPOT=128;
const POSTS=[];
function setField(f){FS=f;FK=f<=1.5?f:1.5+(f-1.5)*.4;PACE=f<=1.5?1:1+(f-1.5)*.15;W=Math.round(1000*f);H=Math.round(520*f);GW=Math.round(150*(1+(FK-1)*.7));CX=W/2;CY=H/2;GY1=CY-GW/2;GY2=CY+GW/2;const k=1+(f-1)*.6;CIRC=80*k;PBOX=160*k;PSPOT=128*k;
 POSTS.length=0;for(const[x,y]of[[0,GY1],[0,GY2],[W,GY1],[W,GY2]])POSTS.push({x,y,r:POST,fixed:true,vx:0,vy:0,m:1})}
setField(1);
const ACC=.12,DAMP=.955,KACC=.075,BDAMP=.991,KICK=6.4;
const LIMITS=[2700,5400,6300,7200];
const rnd=Math.random,clamp=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[rnd()*a.length|0],rr=(a,b)=>a+rnd()*(b-a);
const clone=o=>JSON.parse(JSON.stringify(o));
const hexRgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const lum=h=>{const[r,g,b]=hexRgb(h);return(0.299*r+0.587*g+0.114*b)/255};
const cdist=(a,b)=>{const x=hexRgb(a),y=hexRgb(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ======================= VERİ ======================= */
// Özel Güç modunun elle seçilmiş güçleri: id|numara|pasif|aktif|hyper (diğer oyuncularınki roster.js içinde)
const LEGACY={
 kokcu:[10,'hizli','yavasZaman','zamanDurdur'],
 olaitan:[15,'sert','roketSut','uzakSut'],
 osimhen:[45,'hizli','gucSutu','lav'],
 vinicius:[7,'cevik','atilma','pike'],
 arda:[15,'hizli','falso','buyuluKivrim'],
 skriniar:[37,'dev','kalkan','kaleDuvari'],
 yamal:[10,'yapiskan','miknatis','superMiknatis'],
 haaland:[9,'sert','sokDalgasi','goktasi'],
 trossard:[19,'hizli','isinlanma','golgeAdimi'],
 bellingham:[5,'cevik','dondur','buzDevri'],
 barisalper:[53,'dev','sasirt','kabus'],
 greenwood:[11,'cevik','ruzgar','kasirga'],
 muriqi:[19,'sert','sisme','devTunc'],
 mbappe:[10,'cevik','turbo','isikHizi'],
 leao:[27,'hizli','hayalet','aynalar'],
 salah:[10,'sert','karaDelik','supernova'],
 vlahovic:[28,'dev','kokSal','derinKok'],
 messi:[10,'yapiskan','solo','kecimodu'],
 ronaldo:[7,'sert','roketSut','siuuu'],
 kane:[9,'sert','nisanci','kaptan'],
 debruyne:[11,'cevik','ruzgar','kontraAtak'],
 calhanoglu:[20,'sert','frikik','uzakSut'],
 kenan:[10,'cevik','atilma','yildizKayar'],
 pedri:[8,'hizli','boslukBul','tikitaka'],
 vandijk:[4,'dev','mudahale','kaya'],
 onuachu:[30,'hantal','kafaVurusu','tokezleme'],
};
const KEEPER={id:'kaleci',name:'Kaleci',num:1,color:'#ffe66d',dark:'#b8a12a',light:'#fff3b0',passive:null,active:null,hyper:null};
const PASSIVES={
 hizli:{n:'Hızlı Ayaklar',d:'%8 daha hızlı koşar',spd:1.08},
 cevik:{n:'Çevik',d:'Daha hızlı hızlanır, keskin döner',acc:1.2,spd:1.03},
 dev:{n:'Dev Disk',d:'%12 büyük ve ağır, %5 yavaş',rad:1.12,mass:1.3,spd:.95},
 sert:{n:'Sert Şut',d:'Şutlar %10 daha güçlü',kick:1.1},
 yapiskan:{n:'Yapışkan Top',d:'Topu çok kolay sürer, %3 hızlı',drib:1.9,spd:1.03},
 hantal:{n:'Hantal',d:'Ağır, yavaş; topu ayağından kaçırır',spd:.84,acc:.7,kick:.8,drib:.35,mass:1.2},
};
const ACTIVES={
 depar:{n:'Depar',d:'Koştuğun yöne kısa süre hızlanırsın',cd:4.5,cat:'move'},
 gucSutu:{n:'Güç Şutu',d:'Sonraki şut %60 güçlü ve alevli',cd:9,cat:'shot'},
 yavasZaman:{n:'Yavaş Zaman',d:'Top 1.5 sn yavaşlar',cd:12,cat:'save'},
 atilma:{n:'Atılma',d:'Gittiğin yöne ani atılır',cd:4,cat:'move'},
 falso:{n:'Falso',d:'Sonraki şut kıvrılır; yön tuşuyla kavis seç',cd:7,cat:'shot'},
 kalkan:{n:'Kalkan',d:'5 sn kalene giren topu bir kez geri çevirir',cd:14,cat:'save'},
 miknatis:{n:'Mıknatıs',d:'Topu 1 sn ayağının önüne çeker',cd:11,cat:'ball'},
 sokDalgasi:{n:'Şok Dalgası',d:'Yakındaki rakipleri ve topu savurur',cd:9,cat:'aoe'},
 isinlanma:{n:'Işınlanma',d:'Gittiğin yöne anında ışınlanır',cd:7,cat:'move'},
 dondur:{n:'Dondur',d:'En yakın rakip 1.1 sn donar',cd:11,cat:'debuff'},
 sasirt:{n:'Şaşırt',d:'En yakın rakibin yönleri 1.3 sn ters döner',cd:12,cat:'debuff'},
 ruzgar:{n:'Rüzgâr',d:'Top 1.2 sn rakip kaleye doğru itilir',cd:12,cat:'attack'},
 sisme:{n:'Şişme',d:'4 sn %35 büyür ve ağırlaşır',cd:13,cat:'def'},
 turbo:{n:'Turbo',d:'3 sn %40 hızlı koşar',cd:10,cat:'move'},
 hayalet:{n:'Hayalet',d:'2 sn oyuncuların içinden geçer, hızlanır',cd:9,cat:'move'},
 karaDelik:{n:'Kara Delik',d:'Top 0.9 sn rakip kalenin önüne çekilir',cd:15,cat:'attack'},
 kokSal:{n:'Kök Sal',d:'En yakın rakip 2 sn neredeyse duramaz halde yavaşlar',cd:12,cat:'debuff'},
 solo:{n:'Solo Çalım',d:'Top ayağına yapışır, 1.5 sn hızlanırsın',cd:10,cat:'ball'},
 roketSut:{n:'Roket Şut',d:'Sonraki şut %75 güçlü',cd:11,cat:'shot'},
 nisanci:{n:'Nişancı',d:'Sonraki şut hafifçe kaleye yönelir',cd:10,cat:'shot'},
 frikik:{n:'Frikik',d:'Sonraki şut sert ve kavisli',cd:9,cat:'shot'},
 boslukBul:{n:'Boşluk Bul',d:'Kısa ışınlanır, 1.5 sn hızlanır',cd:8,cat:'move'},
 kafaVurusu:{n:'Kafa Vuruşu',d:'Sonraki şut azıcık sertleşir (çoğu zaman auta gider)',cd:18,cat:'shot'},
 mudahale:{n:'Müdahale',d:'Yakındaki rakipleri iter, en yakını yavaşlar',cd:9,cat:'aoe'},
};
const HYPERS={
 lav:{n:'Lav Yağmuru',d:'Sonraki şut 2 kat güçlü, top lav topuna döner'},
 zamanDurdur:{n:'Zaman Durdur',d:'Bütün rakipler 2 sn donar'},
 pike:{n:'Pike',d:'6 sn çok hızlı, atılma beklemesiz'},
 buyuluKivrim:{n:'Büyülü Kıvrım',d:'Sonraki şut çok sert ve uzun kıvrılır'},
 kaleDuvari:{n:'Kale Duvarı',d:'7 sn kalene gol girmez'},
 superMiknatis:{n:'Süper Mıknatıs',d:'4 sn top sana yapışır'},
 goktasi:{n:'Göktaşı',d:'Dev şok dalgası; yakındaki rakipler sersemler'},
 golgeAdimi:{n:'Gölge Adımı',d:'Topun arkasına ışınlanır, 3 sn hızlanır'},
 buzDevri:{n:'Buz Devri',d:'Bütün rakipler 3.5 sn yavaşlar'},
 kabus:{n:'Kâbus',d:'Bütün rakiplerin yönleri 2.5 sn ters döner'},
 kasirga:{n:'Kasırga',d:'Top 3 sn rakip kaleye savrulur'},
 devTunc:{n:'Dev Tunç',d:'8 sn kocaman olur, şutları sertleşir'},
 isikHizi:{n:'Işık Hızı',d:'7 sn şimşek gibi koşar'},
 aynalar:{n:'Aynalar Salonu',d:'4 sn hayalet olur, 3 sahte top uçar'},
 supernova:{n:'Süpernova',d:'Sonraki şut çok hızlı ve kaleye kıvrılır'},
 derinKok:{n:'Derin Kök',d:'Bütün rakipler 2.5 sn kök salar'},
 kecimodu:{n:'Keçi Modu',d:'Top 3 sn yapışır, sonraki şut kaleye yönelir'},
 siuuu:{n:'SİUUU',d:'Sonraki şut 2.2 kat güçlü ve kaleye yönelir'},
 kaptan:{n:'Kaptan',d:'Takım hızlanır, sonraki şut kaleye yönelir'},
 kontraAtak:{n:'Kontra Atak',d:'Top rakip kaleye savrulur, takım hızlanır'},
 uzakSut:{n:'Uzaktan Füze',d:'Sonraki şut çok sert ve uzun kıvrılır'},
 yildizKayar:{n:'Yıldız Kayması',d:'5 sn çok hızlı, 3 sn hayalet'},
 tikitaka:{n:'Tiki-Taka',d:'Rakiplerin yönleri ters döner, top sana yapışır'},
 kaya:{n:'Kaya',d:'7 sn dev olur, kalen korunur'},
 tokezleme:{n:'Tökezleme',d:'Ayağı takılır: 1.5 sn yerinde sayar, sonra biraz sert vurur'},
};
const DIFF=[{n:'Kolay',re:14,err:.11,spd:.86,range:250,ab:.004},{n:'Orta',re:7,err:.055,spd:.95,range:330,ab:.012},{n:'Zor',re:3,err:.02,spd:1,range:400,ab:.03},{n:'Efsane',re:1,err:.006,spd:1.05,range:430,ab:.045}];
const KQ=[{re:28,spd:.5,err:58,rush:40,dive:0},{re:20,spd:.6,err:40,rush:55,dive:.08},{re:13,spd:.72,err:24,rush:80,dive:.25},{re:8,spd:.86,err:12,rush:100,dive:.45},{re:4,spd:1,err:4,rush:125,dive:.7}];
const PARRY=[.2,.35,.5,.65,.82];
const KQN=['Acemi','Zayıf','Orta','İyi','Duvar'];
const FORMATS={duel:{n:'Düello',s:'1v1 · kalecisiz'},keeper:{n:'Kale Savaşı',s:'2v2 · oyuncu + kaleci'},squad:{n:'Tam Kadro',s:'3v3 · oyuncu + bot + kaleci'}};
const ARENAS=[
 {id:'gece',name:'Gece Stadı',bg:['#0b2014','#000000'],grass:['#14502f','#17592f'],line:'rgba(255,255,255,.62)',crowd:true,note:'Standart zemin',light:'rgba(255,255,230,.10)',thumb:'radial-gradient(circle at 50% 40%,#1f6a3d,#0b2b18 70%,#081620)'},
 {id:'gunduz',name:'Gündüz',bg:['#3a6e94','#1c3a52'],grass:['#2f8a3f','#35974a'],line:'rgba(255,255,255,.8)',crowd:true,note:'Standart zemin',light:'rgba(255,255,220,.12)',thumb:'linear-gradient(#4f8fc0 0%,#2b5a7a 30%,#35974a 31%,#2f8a3f 100%)'},
 {id:'kar',name:'Kar Sahası',bg:['#8fb3da','#5c82ad'],grass:['#eef4fa','#e2ebf5'],line:'#5d8fc9',crowd:false,snow:true,bdamp:.988,pdamp:.959,note:'Top ağır, zemin kaygan',light:'rgba(255,255,255,.1)',thumb:'linear-gradient(#6f9ccf 0%,#e8f2fc 45%,#f6f9fd 46%,#dfe9f4 100%)'},
 {id:'yagmur',name:'Yağmurlu Stat',bg:['#1b2734','#0a1018'],grass:['#1b472c','#1f5031'],line:'rgba(255,255,255,.55)',crowd:true,rain:true,bdamp:.9935,pdamp:.96,note:'Top kayar, zemin ıslak',light:'rgba(200,220,255,.07)',thumb:'linear-gradient(#2b3d52 0%,#16222f 38%,#1f5031 39%,#163d26 100%)'},
 {id:'plaj',name:'Plaj',bg:['#5aa9d6','#2a6f9a'],grass:['#e8cf94','#dfc487'],line:'rgba(255,255,255,.92)',crowd:true,bdamp:.986,pdamp:.95,note:'Kum: top ağır, koşu yavaş',light:'rgba(255,250,220,.14)',thumb:'linear-gradient(#69b7e3 0%,#2f7fb0 38%,#e8cf94 39%,#d4b574 100%)'},
 {id:'salon',name:'Futsal Salonu',bg:['#2a323e','#12171e'],grass:['#d9a46c','#cf9a62'],line:'rgba(255,255,255,.85)',crowd:true,wood:true,bdamp:.9885,note:'Top hızlı durur, paslar kısa',light:'rgba(255,240,210,.12)',thumb:'linear-gradient(#1e2530 0%,#3a4554 40%,#dba46c 41%,#a86f3f 100%)'},
];
const DEFTEAMS=[{name:'Kırmızı',color:'#ff4d6d',dark:'#9e1636',light:'#ffa3b6',ui:'#ff4d6d'},{name:'Mavi',color:'#33d6ff',dark:'#0a6a8f',light:'#b0f1ff',ui:'#33d6ff'}];
const TEAM=[{...DEFTEAMS[0]},{...DEFTEAMS[1]}];
const DEFKEYS={p1:{up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',kick:'Space',ab:'ShiftLeft'},p2:{up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',kick:'Enter',ab:'ShiftRight'}};
const ACTN=[['up','Yukarı'],['down','Aşağı'],['left','Sol'],['right','Sağ'],['kick','Şut'],['ab','Yetenek / Depar']];

/* ======================= AYARLAR / KAYIT ======================= */
let S={format:'keeper',diff:1,dur:3,et:true,golden:false,pens:true,kq:[1,1],arena:'gece',lowFx:false,replay:true,tdHide:false,showFps:false,quality:'auto',sfxVol:.8,ambVol:.5,muted:false,vibe:true,keys:clone(DEFKEYS),c:[0,1],cm:'hyper',v:2,aim:true,sel:[null,null],big:{role:'td',join:false,n:6,sw:'fix',t:[null,null]},dr:{type:'pes',n:5},kt:{n:5,p:3}};
try{const s=JSON.parse(localStorage.getItem('hf_settings')||'null');if(s&&typeof s==='object'){const v0=s.v||1;Object.assign(S,s);S.v=2;if(!s.keys||!s.keys.p1||!s.keys.p2)S.keys=clone(DEFKEYS);if(!S.big||!S.big.t)S.big={role:'td',join:false,n:6,sw:'fix',t:[null,null]};if(v0<2){S.cm='hyper';S.big.sw='fix'} /* yeni varsayılan: HyperStyle ve tek oyuncu */if(!S.dr)S.dr={type:'pes',n:5};if(!S.kt||!S.kt.n)S.kt={n:5,p:3};if(!Array.isArray(S.sel))S.sel=[null,null];if(!['klasik','guc','hyper'].includes(S.cm))S.cm='hyper'}}catch(e){}
const saveS=()=>{try{localStorage.setItem('hf_settings',JSON.stringify(S))}catch(e){}};
let CAREER={matches:0,goals:0,shots:0,wins:0,streak:0,best:0,seconds:0,ai:[{w:0,l:0},{w:0,l:0},{w:0,l:0}]};
try{const c=JSON.parse(localStorage.getItem('hf_career')||'null');if(c&&typeof c==='object')CAREER=Object.assign(CAREER,c)}catch(e){}
const saveC=()=>{try{localStorage.setItem('hf_career',JSON.stringify(CAREER))}catch(e){}};
const ACH=[['ilkgol','İlk Gol','Maçta gol at'],['hat','Hat-trick','Bir maçta 3 gol at'],['seri','Seri','Üst üste 3 gol at'],['clean','Gol Yok','Gol yemeden kazan'],['zor','Zoru Yendin','Zor yapay zekayı yen'],['duvar','Duvarı Aştın','Duvar kaleciye gol at'],['hyper3','Hyper Ustası','Bir maçta 3 Hyper kullan'],['asist','Pasör','Takım arkadaşına asist yap'],['pen','Soğukkanlı','Penaltı atışlarını kazan'],['champ','Şampiyon','Turnuva kazan'],['maraton','Maratoncu','10 maç oyna'],['td','Taktik Dehası','Teknik direktör olarak kazan'],['draft','Draft Kralı','Draft maçı kazan'],['paket','İlk Paket','HyperKart paketi aç'],['efsane','Hyper Kart','Paketten 86+ oyuncu çıkar'],['ikon','İkon','Paketten ikon çıkar'],['kart','Paket Kralı','HyperKart maçı kazan']];
function unlock(id){CAREER.ach=CAREER.ach||{};if(CAREER.ach[id])return;CAREER.ach[id]=Date.now();saveC();const a=ACH.find(x=>x[0]===id);if(a){setTimeout(()=>{toast(`Başarım açıldı: ${a[1]}`);sfx.menuOk=true;sfx.streak();sfx.menuOk=false},400)}}
function keyLabel(c){if(!c)return'?';const m={Space:'Boşluk',ShiftLeft:'Sol Shift',ShiftRight:'Sağ Shift',ControlLeft:'Sol Ctrl',ControlRight:'Sağ Ctrl',AltLeft:'Alt',AltRight:'AltGr',Enter:'Enter',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',NumpadEnter:'N⏎',Backspace:'⌫',Tab:'Tab',Comma:',',Period:'.',Slash:'/',Semicolon:'Ş',Quote:'İ',BracketLeft:'Ğ',BracketRight:'Ü'};
 if(m[c])return m[c];if(c.startsWith('Key'))return c.slice(3);if(c.startsWith('Digit'))return c.slice(5);if(c.startsWith('Numpad'))return'N'+c.slice(6);return c}

/* ======================= İKONLAR ======================= */
// tek set, tek çizgi kalınlığı (lucide biçiminde)
const IP={pause:'<path d="M9 5v14M15 5v14"/>',volumeOn:'<path d="M11 5 6.500 9H3v6h3.500L11 19zM15.500 9a4 4 0 0 1 0 6M18.500 6a8.500 8.500 0 0 1 0 12"/>',volumeOff:'<path d="M11 5 6.500 9H3v6h3.500L11 19zM16 9.500l5 5M21 9.500l-5 5"/>',chevron:'<path d="m9 6 6 6-6 6"/>',stats:'<path d="M5 20v-7M12 20V4M19 20v-11"/>',settings:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',check:'<path d="m5 12.500 4.500 4.500L19 7.500"/>',fs:'<path d="M8 4H4v4M16 4h4v4M8 20H4v-4M16 20h4v-4"/>',fsExit:'<path d="M4 8h4V4M20 8h-4V4M4 16h4v4M20 16h-4v4"/>',trophy:'<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 15v5M8 20h8"/>',add:'<path d="M12 5v14M5 12h14"/>',close:'<path d="M6 6l12 12M18 6 6 18"/>',shuffle:'<path d="M3 7h4l10 10h4M18 14l3 3-3 3M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3"/>',install:'<path d="M12 4v11M7.500 11l4.500 4.500L16.500 11M5 20h14"/>'};
const icon=(n,s=20)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.750" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IP[n]}</svg>`;

