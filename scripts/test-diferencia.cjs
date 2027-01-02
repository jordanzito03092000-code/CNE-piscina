// Lectura dels temps: conceptes separats, cap llindar, cap classificació i cap previsió. node scripts/test-diferencia.cjs
const as=require('assert'),D=require('../shared/diferencia.js'),m=(...t)=>t.map((t,i)=>({t,date:`2026-${String(i+1).padStart(2,'0')}-10`})),T=D.TXT;
as.equal(D.llegeix([]),null);
let r=D.llegeix(m(70));as.deepEqual([r.anterior,r.ultimes,r.dispersio],[null,null,null]);
r=D.llegeix(m(70,69.9));as(Math.abs(r.anterior.s+.1)<1e-9&&!r.ultimes);
// La millor marca i la seqüència de les últimes són coses diferents: pot tenir la millor al principi.
r=D.llegeix(m(68,71,70.5,70));as.equal(r.millor.t,68);as.equal(r.ultimes.dir,-1);as.deepEqual(r.ultimes.l.map(x=>x.t),[71,70.5,70]);as(/progressivament més baixos \(1,00 s, 1,4 %\)/.test(T.ultimes(r.ultimes)));
as.equal(D.llegeix(m(70,71,72)).ultimes.dir,1);for(const l of[[70,71,70.5],[70,70,69],[70,70,70]]){const u=D.llegeix(m(...l)).ultimes;as.equal(u.dir,0);as(/no baixen ni pugen/.test(T.ultimes(u)))}
// Vuit curses: només descripció. Mai no diu que un canvi superi la variabilitat, ni amb un nedador molt regular.
r=D.llegeix(m(70,70.1,69.9,70,70.1,69.9,70,69));as.deepEqual([r.dispersio.n,r.dispersio.min,r.dispersio.max],[8,69,70.1]);as.equal(D.llegeix(m(1,1,1,1,1,1,1)).dispersio,null);as(/no és l’error de mesura/.test(T.dispersio(r.dispersio)));
as(!/supera|marge|tendencia|variacio/.test(JSON.stringify(Object.keys(r))));as(!/supera|millora|estable|progressió|regressió|tendència/i.test([T.ultimes(r.ultimes),T.dispersio(r.dispersio),T.poques,T.nota].join()));
// L'ordre d'entrada no compta, i no toca les dades.
const l=m(70,69,68).reverse(),c=JSON.stringify(l);as.equal(D.llegeix(l).ultima.t,68);as.equal(JSON.stringify(l),c);
console.log('OK Diferència');
