// Relacions entre fitxes. «rel: k B» a la fitxa A diu què és B respecte de A: «pro B» = B és més difícil que A. Es comprova en les dues direccions, al catàleg i a les tandes candidates.
const a=require('assert'),fs=require('fs'),path=require('path'),B=require('../nedadors/exercicis-bio.js'),{INVERS:V,LLIGAMS}=B;
// Torna tots els errors. publicats: fitxes que no en saben res, de les candidates, i no cal que hi tornin la relació; però no la poden contradir.
function revisa(G,publicats=new Set()){const E=[],te=(x,y)=>(G[x]?.rel||[]).filter(r=>r[1]===y).map(r=>r[0]);
 for(const[i,b]of Object.entries(G)){const vist=new Set();for(const[k,x]of b.rel){
  if(!LLIGAMS[k]||!G[x]||x===i){E.push(`${i}: relació «${k} ${x}» incorrecta`);continue}if(vist.has(x))E.push(`${i}: més d'una relació amb ${x}`);vist.add(x);
  if(k==='pre'){if(!G[x].req.some(r=>r.ex===i))E.push(`${i} diu que és prerequisit de ${x}, i ${x} no el demana`);continue}
  const t=te(x,i);if(t.some(y=>y!=='pre'&&y!==V[k]))E.push(`${i} «${k} ${x}» i ${x} «${t} ${i}» es contradiuen`);else if(!t.length&&(publicats.has(i)||!publicats.has(x)))E.push(`${i} «${k} ${x}» i a ${x} hi falta «${V[k]} ${i}»`);
  if(k==='pro'&&G[x].dif<b.dif||k==='reg'&&G[x].dif>b.dif)E.push(`${i} «${k} ${x}» no quadra amb la dificultat (${b.dif} i ${G[x].dif})`)}
  for(const r of b.req)if(r.ex&&te(i,r.ex).includes('pro'))E.push(`${i} demana ${r.ex}, i diu que és més difícil`)}
 // Cap cadena no torna al punt de partida: ni la de «més difícil» ni la dels prerequisits.
 for(const[nom,seg]of[['dificultat',b=>b.rel.filter(r=>r[0]==='pro').map(r=>r[1])],['prerequisits',b=>b.req.map(r=>r.ex).filter(Boolean)]]){const est={},va=(i,cami)=>{if(est[i]===1){E.push(`cercle de ${nom}: ${[...cami,i].join(' → ')}`);return}if(est[i])return;est[i]=1;for(const x of seg(G[i]))if(G[x])va(x,[...cami,i]);est[i]=2};Object.keys(G).forEach(i=>va(i,[]))}
 return E}
const D=path.join(__dirname,'../nedadors/candidats'),T=fs.readdirSync(D).filter(f=>/^tanda-.*\.js$/.test(f)).sort().map(f=>require(path.join(D,f)).BIO),tot=Object.assign({},B.BIO,...T);
a.deepEqual(revisa(B.BIO),[],'catàleg');a.deepEqual(revisa(tot,new Set(Object.keys(B.BIO))),[],'catàleg i candidates');
// Els exemples que va posar Nereu, de fàcil a difícil.
const facil=(x,y)=>{a(tot[x].rel.some(r=>r[0]==='pro'&&r[1]===y)||tot[y].rel.some(r=>r[0]==='reg'&&r[1]===x),`${x} és més fàcil que ${y}`);a(!tot[x].rel.some(r=>r[0]==='reg'&&r[1]===y)&&!tot[y].rel.some(r=>r[0]==='pro'&&r[1]===x))};
for(const p of[['jacks-sense-salt','jumping-jacks'],['canells-sense-carrega','canells-grapes'],['rotacio-activa','cactus-actiu'],['fletxa-paret','fletxa-activa'],['protraccio-retraccio','flexio-escapular'],['flexions-paret','flexions'],['frontissa-paret','frontissa']])facil(...p);
a(tot['rem-goma'].rel.some(r=>r[0]==='alt'&&r[1]==='rem-invertit'),'els dos rems són alternatives');
// La prova ha de poder fallar.
const f=(dif,rel,req=[])=>({dif,rel,req});a(revisa({x:f(1,[['reg','y']]),y:f(2,[['reg','x']])}).length,'inversió');a(revisa({x:f(1,[['pro','y']]),y:f(2,[])}).length,'falta la tornada');a(revisa({x:f(2,[['pro','y']]),y:f(1,[['reg','x']])}).length,'dificultat');a(revisa({x:f(1,[['pro','y']]),y:f(1,[['pro','x']])}).length,'cercle');a(revisa({x:f(1,[],[{ex:'y'}]),y:f(1,[],[{ex:'x'}])}).length,'cercle de prerequisits');a.deepEqual(revisa({x:f(1,[['pro','y']]),y:f(2,[['reg','x']])}),[]);
console.log(`relacions: ${Object.values(tot).reduce((n,b)=>n+b.rel.length,0)} revisades en les dues direccions`);
