// App dels nedadors: funciona sense connexió amb l'última versió desada. Les dades (Supabase) sempre van per xarxa.
const CACHE='cne-nedadors-v30';
// Imatges, vídeos i animacions en 3D dels exercicis: es desen quan es miren i no es tornen a baixar. Si es refan, s'ha de pujar el número.
const MEDIA='cne-ex3d-3';
const FILES=['./','index.html','app.css','app.js','exercicis.css','exercicis-dades.js','exercicis-bio.js','exercicis-media.js','exercicis-validacions.js','../shared/dosi.js','../shared/versions.js','sis-preguntes.js','exercicis.js','aprendre-dades.js','../shared/cadenes.js','../shared/tecnica.js','../shared/vuit-dades.js','../shared/vuit.js','academia-dades.js','aprendre.js','aprendre.css','config.js','lib/supabase.js','manifest.webmanifest','../fan-data.js','../minimes-data.js','../shared/criteris.js','../shared/classif.js','../shared/assist.js','../shared/novetats.js','../shared/novetats.css','../icon-192.png','../apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>(x.startsWith('cne-nedadors')&&x!==CACHE)||(x.startsWith('cne-ex3d')&&x!==MEDIA)).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 if(new URL(e.request.url).pathname.includes('/ex3d/')||new URL(e.request.url).pathname.includes('/3d/'))return e.respondWith(caches.open(MEDIA).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(r=>{if(r.status===200)c.put(e.request,r.clone());return r}))));
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
