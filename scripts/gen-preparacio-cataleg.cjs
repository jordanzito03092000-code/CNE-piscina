// Escriu nedadors/preparacio-cataleg.sql: la còpia del catàleg que mana al servidor. No s'edita a mà. Amb --comprova, només diu si està al dia.
// Les tandes candidates hi entren com a candidates: el servidor sap que existeixen, però no deixa signar-les ni prescriure-les.
const fs=require('fs'),path=require('path'),V=require('../shared/versions.js'),D=require('../shared/dosi.js'),{FITXES}=require('../nedadors/exercicis-dades.js'),B=require('../nedadors/exercicis-bio.js'),{MEDIA}=require('../nedadors/exercicis-media.js');
const ordre=x=>Array.isArray(x)?x.map(ordre):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,ordre(x[k])])):x;
function fitxa(f,b,m,estat){
 const defs=b.vars.some(v=>v.def),acc=id=>{const a=f.vac?.[id]?.acc||(f.grup==='club'?'entrenador':f.aut||'sol');return{aut:a==='autoritza',presc:f.aut==='prescriu'||a==='prescriu',sup:a==='entrenador'||f.grup==='club'&&!['sol','autoritza'].includes(f.vac?.[id]?.acc)?'entrenador':''}};
 const va=(id,v)=>({obj:v?.apt||b.apt,...acc(id),exigeix:D.exigeix(D.deVariant(b,v?id:'')||b.dosi),...(f.vcom?.[id]?{com:f.vcom[id]}:{})}),vars={};
 if(!defs)vars.fitxa=va('fitxa');for(const v of b.vars)vars[v.id]=va(v.id,v);
 const h=V.petjades(f,b,m||{});if(!m)delete h.animacio;delete h.transferencia;delete h.dosi;
 return{nom:f.nom,estat:f.ajornada?'retirada':estat,com:f.com,no:f.no,h,req:b.req.map(({k,o,t})=>({k,o,t})),vars}}
const cat={};for(const f of FITXES)cat[f.id]=fitxa(f,B.BIO[f.id],{h:MEDIA[f.id],passos:B.PASSOS[f.id]},'cataleg');
for(const t of fs.readdirSync(path.join(__dirname,'../nedadors/candidats')).filter(x=>x.startsWith('tanda-')).sort()){const T=require('../nedadors/candidats/'+t);for(const f of T.FITXES){if(cat[f.id])throw Error('Identificador repetit: '+f.id);cat[f.id]=fitxa(f,T.BIO[f.id],null,'candidata')}}
const goals=Object.entries(D.PERFILS).map(([k,p])=>({k,presc:!!p.presc,int:p.int||'',rel:p.rel||[]})),lit=x=>{const s=JSON.stringify(ordre(x));if(s.includes('$cat$'))throw Error('Text no admès');return`$cat$${s}$cat$`};
const sql=`-- PROPOSTA, NO APLICADA. Generat per scripts/gen-preparacio-cataleg.cjs. No s'edita a mà. Va després de preparacio.sql.
-- Còpia del catàleg per al servidor. Es pot tornar a carregar: una fitxa que no ha canviat no fa cap versió nova. No signa res.
begin;
select public.prep_load(
${lit(goals)},
('{'||${Object.entries(cat).map(([k,x])=>`$cat$${JSON.stringify(k)}:${JSON.stringify(ordre(x))}$cat$`).join("||','||\n")}||'}')::jsonb);
commit;
`,F=path.join(__dirname,'../nedadors/preparacio-cataleg.sql');
module.exports={cat,sql,F};
if(require.main===module){if(process.argv.includes('--comprova')){if(!fs.existsSync(F)||fs.readFileSync(F,'utf8')!==sql){console.error('preparacio-cataleg.sql no està al dia: node scripts/gen-preparacio-cataleg.cjs');process.exit(1)}}else fs.writeFileSync(F,sql);const n=e=>Object.values(cat).filter(x=>x.estat===e).length;console.log(`${n('cataleg')} del catàleg, ${n('candidata')} candidates, ${n('retirada')} ajornades`)}
