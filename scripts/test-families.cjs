// Famílies i variants: cada variant té la seva fitxa, cap dosi no passa d'una a l'altra i la comparació només diu què canvia.
const a=require('assert'),K=require('../shared/sec-cataleg.js'),C=require('../shared/constructor-sec.js'),F=require('../shared/families-sec.js'),I=require('../shared/fisic.js').INTENCIONS,fs=require('fs'),L=C.files(K.f,K.b),de=k=>{const[ex,v='']=k.split('/');return F.fitxa(L.find(r=>r.ex===ex&&r.variant===v),K,L)};
for(const r of L){const f=F.fitxa(r,K,L);for(const k of['pat','resist','dosi','sup','mat'])a(f[k],f.clau+' sense '+k);a(f.obj.length&&f.atura.length,f.clau);for(const k of['dif','estab','coord'])a([1,2,3].includes(f[k]),f.clau+' '+k);if(r.acc!=='sol')a(f.pre.length,f.clau+': què cal abans');if(!r.dosi)a.match(f.dosi,/no s'hereta/)}
for(const k of Object.keys(F.EXC))a(L.some(r=>r.ex===k||r.ex+'/'+r.variant===k),'excepció sense exercici: '+k);
// Mateix patró, estímul diferent: la comparació ho diu amb totes les diferències.
const d=F.compara(de('esquat'),de('esquat-carrega/goblet')).map(x=>x.k);for(const k of['dif','resist','mat','sup','pre'])a(d.includes(k),'esquat i goblet: '+k);a.deepEqual(F.compara(de('esquat'),de('esquat')),[]);
a(de('frontissa-una-pes/lliure').pre[0].includes('ben feta'));a(de('frontissa-una-pes/lliure').estab>de('frontissa-una-pes/suport').estab);
// Cap família de més d'una variant no és homogènia: per això cal triar i no substituir a cegues.
const fam=F.families(K,L);for(const f of fam)if(f.n>3)a(new Set(f.l.map(x=>[x.dif,x.resist,x.estab,x.sup].join())).size>1,f.t);
// Cap «és una progressió de», ni cap ordre de pesos.
const src=fs.readFileSync(require.resolve('../shared/families-sec.js'),'utf8');a(!/següent pes|puja a|progressa/.test(src));
// Intencions combinades: totes diuen el perquè d'anar abans i de després, i la fatiga només es marca si va abans de l'aigua.
for(const v of Object.values(I))a(v.que&&v.abans&&v.despres&&v.aigua&&['abans','despres'].includes(v.pos));a.equal(Object.keys(I).length,5);
// Cada font diu qui, on, sobre qui i quins límits té. Cap no surt com a llegida si no ho és.
const RF=require('../shared/referents.js');for(const x of RF.L){a(/^https:/.test(x.u)&&x.a&&x.pob&&x.cne&&x.lim&&RF.TIPUS[x.tipus]&&RF.VIST[x.vist],x.id);if(x.vist==='fitxa')a.match(x.cne,/Cap contingut|No s'ha fet servir/)}
const R=F.revisa(K,L),n=t=>R.filter(r=>r.falta.includes(t)).length;console.log(`families: ${L.length} variants en ${fam.length} famílies. Falta: dosi pròpia a ${n('dosi pròpia')}, criteri propi d'aturada a ${n('criteri propi per aturar-se')} i requisits escrits a ${n('requisits')}`);
