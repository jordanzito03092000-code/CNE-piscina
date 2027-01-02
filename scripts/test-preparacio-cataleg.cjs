// El catàleg que mana al servidor ha de dir el mateix que el del codi, i ha d'estar al dia.
const a=require('assert'),fs=require('fs'),{cat,sql,F}=require('./gen-preparacio-cataleg.cjs'),B=require('../nedadors/exercicis-bio.js'),D=require('../shared/dosi.js'),{FITXES}=require('../nedadors/exercicis-dades.js');
a.equal(fs.readFileSync(F,'utf8'),sql,'preparacio-cataleg.sql no està al dia: node scripts/gen-preparacio-cataleg.cjs');
for(const f of FITXES){const c=cat[f.id],P=B.PERMIS(f,B.BIO[f.id]);a(c&&c.estat==='cataleg',f.id);for(const[id,v]of Object.entries(c.vars)){a.equal(v.aut,P.autoritzacio,f.id);a.equal(v.presc,P.prescripcio,f.id);a.equal(v.sup,P.supervisio,f.id+'/'+id);a(v.obj.length&&v.obj.every(o=>D.PERFILS[o]),f.id)}a(['textos','permisos','animacio','biomecanica'].every(p=>c.h[p]),f.id)}
for(const[id,c]of Object.entries(cat)){a(/^[a-z0-9-]{1,40}$/.test(id),id);a(c.com.length===3,id);for(const r of c.req)a(r.t.length<=120,id);for(const v of Object.keys(c.vars))a(/^[a-zA-Z0-9-]{1,40}$/.test(v),id+'/'+v);if(c.estat!=='cataleg')a(!c.h.animacio,id+': una candidata no té animació validada')}
// El que sempre es fa amb l'entrenador no pot quedar obert per una variant.
for(const id of ['salt-vertical','salt-caixa','salt-fletxa','burpee-salt','brac-creuat'])for(const v of Object.values(cat[id].vars))a.equal(v.sup,'entrenador',id);
a(!/@|nedador(a)? [A-Z]/.test(sql.replace(/@@/g,'')),'cap dada personal');
console.log(`Catàleg del servidor al dia: ${Object.keys(cat).length} fitxes, ${Object.values(cat).reduce((n,c)=>n+Object.keys(c.vars).length,0)} variants`);
