// Lectura dels temps: quatre conceptes separats i cap llindar universal. node scripts/test-diferencia.cjs
const as=require('assert'),D=require('../shared/diferencia.js'),m=(...t)=>t.map((t,i)=>({t,date:`2026-${String(i+1).padStart(2,'0')}-10`}));
as.equal(D.llegeix([]),null);
let r=D.llegeix(m(70));as.deepEqual([r.anterior,r.tendencia,r.variacio],[null,null,null]);
r=D.llegeix(m(70,69.9));as(Math.abs(r.anterior.s+.1)<1e-9&&!r.tendencia);
// La millor marca i la tendència són coses diferents: pot tenir la millor al principi.
r=D.llegeix(m(68,71,70.5,70));as.equal(r.millor.t,68);as(r.tendencia.s>0&&r.anterior.s<0&&!r.variacio);as(/hi|calen 8/.test(D.TXT.variacio(r)));
// Una diferència de 0,3 % es diu tal com és: ni «estable» ni «millora».
r=D.llegeix(m(100,100,99.7,99.7));as.equal(D.TXT.tendencia(r.tendencia),'les últimes curses són 0,30 s més ràpides que les primeres, de mitjana (0,3 %)');
as(/iguals/.test(D.TXT.tendencia(D.llegeix(m(70,70,70)).tendencia)));
// Variació pròpia: el mateix canvi d'un segon surt del normal en un nedador regular i no en un d'irregular. Petits i grans, igual: compta la seva, no l'edat.
const reg=D.llegeix(m(70,70.1,69.9,70,70.1,69.9,70,69)),irr=D.llegeix(m(70,72,69.5,71.5,70,72,70,69));as(reg.variacio.supera&&!irr.variacio.supera);as.equal(reg.variacio.curses,7);as(irr.variacio.marge>reg.variacio.marge);
as(D.llegeix(m(70,70,70,70,70,70,70,70)).variacio.supera===false);
// L'ordre d'entrada no compta, i no toca les dades.
const l=m(70,69,68).reverse(),c=JSON.stringify(l);as.equal(D.llegeix(l).ultima.t,68);as.equal(JSON.stringify(l),c);
console.log('OK Diferència');
