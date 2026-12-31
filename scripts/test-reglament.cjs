// Reglament per a l'entrenador: cada norma diu l'article, la braça no porta límit de 15 metres i els consells van a part.
const a=require('assert'),R=require('../shared/reglament.js'),E=R.ESTILS;
a.deepEqual(Object.keys(E),['crol','estils','esquena','brasa','papallona']);for(const x of Object.values(E)){a(x.c.length,x.t);for(const[q,n,art]of x.n){a(q&&n.length>20,x.t);a.match(art,/^\d\.\d( i \d\.\d)?$/,x.t+': '+q)}}
const t=k=>E[k].n.map(n=>n[1]).join(' ');for(const k of['crol','esquena','papallona']){a.match(t(k),/com a molt tard als 15 metres/,k);a.match(t(k),/5 metres finals/,k)}
a.match(t('brasa'),/No hi ha límit de 15 metres/);a.doesNotMatch(t('brasa'),/5 metres finals/);a.doesNotMatch(JSON.stringify(R)+JSON.stringify(require('../nedadors/academia-dades.js')),/abans dels 15 metres/);
a.match(R.AVIS,/no són objectius/);a(R.FAN[0].avis);for(const x of[R.WA,...R.FAN])a.match(x.u,/^https:/);console.log('reglament: proves correctes');
