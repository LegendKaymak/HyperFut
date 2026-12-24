const V='hf-55d02851',CORE=["./", "index.html", "app.css", "face.css", "data.js", "teams.js", "roster.js", "sfx.js", "game.js", "draw.js", "bots.js", "squad.js", "art.js", "fig.js", "screens.js", "face.js", "player3d.js", "tunnel.js", "cards.js", "ui.js", "pmesh.js", "fig.webp", "k/altin.webp", "k/bronz.webp", "k/gumus.webp", "k/hyper.webp", "k/ikon.webp", "k/kahraman.webp", "k/kis.webp", "k/paket.webp", "k/yil.webp", "fonts/archivo-latin-ext.woff2", "fonts/archivo-latin.woff2", "manifest.webmanifest", "icon-192.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==V+'-f').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// bütün dosyalar aynı sürümden, önce önbellekten: oyun anında açılır
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(caches.open(V).then(c=>c.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}).catch(()=>c.match('index.html')))))});
