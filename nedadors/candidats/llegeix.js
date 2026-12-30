// Llegeix una tanda de fitxes candidates. Mateix format que exercicis-bio.js, i a més els textos i les condicions:
// nom · tip tipus · mira la fitxa que s'hi assembla · perque · com (tres passos) · no · si · atura · ang angles · acc accés de la fitxa (sol, autoritza, prescriu, entrenador) · vac accés i dificultat de cada variant · vcom consignes d'una variant, si es fa diferent · petits · dec què ha de saber qui la revisa.
const B=require('../exercicis-bio.js');
module.exports=text=>{const BIO=B.llegeix(text,{}),p=x=>(x||'').split(' / ').filter(Boolean);
 const FITXES=Object.entries(BIO).map(([id,b])=>{const c=b.cru,acc=c.acc.split('; ');delete b.cru;
  // Cada variant porta el seu permís i la seva dificultat: validar-ne una no en valida cap altra.
  const vac=Object.fromEntries((c.vac||'').split('; ').filter(Boolean).map(x=>{const m=x.match(/^(\S+) = (sol|autoritza|entrenador|prescriu) ([123])$/);if(!m)throw Error('Accés de variant incorrecte a '+id+': '+x);return[m[1],{acc:m[2],dif:+m[3]}]}));
  for(const k in vac)if(!b.vars.some(v=>v.id===k))throw Error('Accés d\'una variant que no hi és a '+id+': '+k);
  // Consignes pròpies d'una variant que es fa diferent.
  const vcom=Object.fromEntries((c.vcom||'').split('; ').filter(Boolean).map(x=>{const i=x.indexOf(' = ');return[x.slice(0,i),p(x.slice(i+3))]}));for(const k in vcom)if(!b.vars.some(v=>v.id===k)||vcom[k].length!==3)throw Error('Consignes de variant incorrectes a '+id);
  return{id,nom:c.nom,tipus:c.tip,mira:c.mira||'',perque:c.perque,com:p(c.com),no:c.no,si:c.si,atura:c.atura,angles:p(c.ang),nota:c.nota||'',dec:c.dec,ajornada:c.tip==='Ajornada',vcom,grup:acc.includes('entrenador')?'club':'sol',aut:acc.find(x=>x==='autoritza'||x==='prescriu')||'',petits:c.petits==='sí',vac}});
 return{FITXES,BIO}};
