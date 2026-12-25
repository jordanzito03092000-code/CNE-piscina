// Funcionament sense connexió: desa l'aplicació a la memòria del mòbil.
const CACHE='cne-app-v41';
const FILES=['./','index.html','app.css','app.js','inici.js','nedadors-sync.js','live.js','live.css','shared/serie.js','shared/assist.js','assistencia.js','fan.js','fan-data.js','library-data.js','resultats-data.js','results.js','results-charts.js','minimes-data.js','minimes.js','series-data.js','series.js','relays.js','lib/pdfjs/pdf.min.mjs','lib/pdfjs/pdf.worker.min.mjs','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cne-app')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Només els fitxers de l'app (el calendari de la FAN el gestiona app.js). Xarxa primer i memòria si no hi ha cobertura.
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
