// Abans de publicar: que no falti cap fitxer de l'app sense connexió, que les dades generades siguin bones i que no hi hagi dades de nedadors.
const assert=require('assert'),fs=require('fs'),path=require('path'),vm=require('vm'),{execFileSync}=require('child_process');const R=path.join(__dirname,'..'),llegeix=f=>fs.readFileSync(path.join(R,f),'utf8');
for(const[sw,dir,html]of[['sw.js','','index.html'],['nedadors/sw.js','nedadors/','nedadors/index.html']]){const F=JSON.parse(llegeix(sw).match(/FILES=(\[[^\]]*\])/)[1].replace(/'/g,'"'));
 for(const f of F)if(f!=='./')assert(fs.existsSync(path.join(R,dir,f)),`${sw}: no existeix ${f}`);
 for(const m of llegeix(html).matchAll(/(?:<script src|<link rel="stylesheet" href)="([^"]+)"/g))assert(F.includes(m[1]),`${html} carrega ${m[1]} i no és a ${sw}: no funcionaria sense connexió`)}
const dada=(f,n)=>vm.runInNewContext(llegeix(f)+`;${n}`,{});
const fan=dada('fan-data.js','FAN_SNAPSHOT'),iso=/^\d{4}-\d\d-\d\d$/;assert(fan.events.length>=5,'calendari massa curt');for(const e of fan.events){assert(e.id&&e.title&&iso.test(e.start)&&e.start<=(e.end||e.start),'competició incorrecta '+e.id);if(e.deadline)assert(iso.test(e.deadline.close)&&e.deadline.close<=e.end,'termini incorrecte '+e.id)}
assert(fan.calendar.rows.length>=15);const est=dada('fan-estat.js','FAN_ESTAT');assert(Array.isArray(est.canvis)&&Array.isArray(est.falla));assert(llegeix('inscripcions.ics').endsWith('END:VCALENDAR\r\n'));dada('minimes-estat.js','MINIMES_ESTAT');dada('minimes-data.js','MINIMES_DATA');
const tot=execFileSync('git',['ls-files'],{cwd:R,encoding:'utf8'}).trim().split('\n');for(const f of tot)assert(!/(^|\/)(resultats-data|series-data|baixes)\.|^series\/|^\.privat|cne-copia/.test(f),'dades de nedadors al repositori: '+f);
for(const f of tot.filter(f=>/^[^/]+\.js$|^shared\/|^nedadors\/[^/]+\.js$/.test(f)))assert(!/"?swimmers"?\s*:\s*\[\s*\{/.test(llegeix(f)),'llista de nedadors a '+f);
assert(!/service_role|sb_secret_/.test(llegeix('nedadors/config.js').replace(/\/\/.*/g,'')),'clau secreta a config.js');
console.log('publicable: proves correctes');
