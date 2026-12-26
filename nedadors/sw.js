// App dels nedadors: funciona sense connexió amb l'última versió desada. Les dades (Supabase) sempre van per xarxa.
const CACHE='cne-nedadors-v18';
const FILES=['./','index.html','app.css','app.js','exercicis-base.js','exanim.js','config.js','lib/supabase.js','manifest.webmanifest','../fan-data.js','../minimes-data.js','../shared/classif.js','../shared/assist.js','../shared/novetats.js','../shared/novetats.css','../icon-192.png','../apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cne-nedadors')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
