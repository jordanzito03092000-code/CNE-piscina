// Fase 3 (dictamen de Nereu): els textos de les reflexions no van a registres, analítica ni a Nereu o models externs.
// Prova estàtica del codi: on es llegeix la taula, què es copia al mòbil i què passa per l'avís automàtic.
const fs=require('fs'),path=require('path'),assert=require('assert'),A=path.join(__dirname,'..'),llegeix=f=>fs.readFileSync(path.join(A,f),'utf8');
const tots=d=>fs.readdirSync(path.join(A,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?(/^(node_modules|vendor|\.git|lib)$/.test(e.name)?[]:tots(path.join(d,e.name))):/\.(js|mjs|cjs|ts|html)$/.test(e.name)?[path.join(d,e.name)]:[]);
const codi=tots('.').filter(f=>!/^scripts[\\/](e2e|test-)/.test(f));
// 1. Només l'app dels nedadors llegeix o escriu les reflexions. Ni CNE Piscina ni shared/ (on viu el que fa servir Nereu).
const usen=codi.filter(f=>llegeix(f).includes('comp_reflections'));
assert.deepEqual(usen,[path.join('nedadors','app.js')],'comp_reflections surt a: '+usen.join(', '));
const app=llegeix('nedadors/app.js');
// 2. Res no s'escriu a la consola (els registres del navegador) a l'app dels nedadors.
assert(!/console\.(log|info|debug|warn|error)\(/.test(app),'l\'app dels nedadors escriu a la consola');
// 3. La còpia del mòbil no porta reflexions.
const cp=app.match(/function desaCopia\([^)]*\)\{[^\n]*/)[0];assert(!/refl/.test(cp),'la còpia del mòbil porta reflexions: '+cp);
assert(!/localStorage\.setItem\([^)]*(rfT|t1|t2|t3)/.test(app),'el text de la reflexió es guarda al mòbil');
// 4. L'avís automàtic (FLAG) no llegeix les reflexions: abans s'ha de documentar i revisar.
const ff=app.match(/const FLAGF=[^\n]*/)[0];assert(!/\.t1|\.t2|\.t3/.test(ff),'FLAG llegeix les reflexions');
// 5. Cap script d'analítica ni de tercers a l'app dels nedadors (només les fonts i els vídeos de YouTube sense galetes).
const html=llegeix('nedadors/index.html'),ext=[...html.matchAll(/<script[^>]+src="(https?:[^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(ext,[],'scripts externs: '+ext);assert(!/gtag|google-analytics|googletagmanager|plausible|matomo|sentry/i.test(html+app),'analítica');
// 6. Les tres preguntes són les de Nereu, i no es promet el que no es pot complir.
for(const q of['Què has aconseguit fer del que havies preparat?','Què canviaries o milloraries la propera vegada?','Quina acció concreta vols treballar a partir d’ara?'])assert(app.includes(q),'falta: '+q);
assert(!/No surt mai del club/i.test(app+html),'promesa de confidencialitat');assert(!/Només per a mi/.test(app),'denominació antiga');
console.log('reflexions-dades: proves correctes');
