// Les sis etapes d'una habilitat: totes les habilitats les tenen, i cap no posa metres, setmanes ni apnea.
const as=require('assert'),E=require('../shared/etapes.js'),D=require('../shared/direccio.js');
as.deepEqual(E.E.map(x=>x.id),[1,2,3,4,5,6]);as.deepEqual(Object.keys(E.H).sort(),Object.keys(D.HAB).sort());
for(const h in E.H){as.equal(E.H[h].length,6,h);for(const n of[1,2,3,4,5,6]){const x=E.de(h,n);as(x.fa.length>10&&x.mira.length>5,h+n)}}
const t=JSON.stringify([E.H,E.PAS]);as(!/\d+ ?%|\d+ ?setman|repeticions de|virat[^g]/i.test(t));as(!/ha d.aguantar l.aire/i.test(t));as.match(E.H.Subaquàtic[0][0],/respiració lliure/);
as.equal(E.de('Viratges',7),null);as.equal(E.de('x',1),null);as.deepEqual(E.neteja({Viratges:'3',Sortides:9,x:1}),{Viratges:3});
console.log('Etapes: proves correctes');
