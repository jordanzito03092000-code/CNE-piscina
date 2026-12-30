// Versions: què caduca quan canvia una part, i que una prescripció no canvia amb el catàleg.
const a=require('assert'),fs=require('fs'),V=require('../shared/versions.js'),{FITXES:F}=require('../nedadors/exercicis-dades.js'),{BIO,PASSOS}=require('../nedadors/exercicis-bio.js'),{VALIDACIONS:R}=require('../nedadors/exercicis-validacions.js'),{MEDIA}=require('../nedadors/exercicis-media.js'),calcula=require('./gen-exercicis-media.cjs');
const m=id=>({h:MEDIA[id],passos:PASSOS[id]}),h=(f,b=BIO[f.id],x=m(f.id))=>V.petjades(f,b,x);
a.equal(V.petjada({a:1,b:[2]}),V.petjada({b:[2],a:1}),'l\'ordre de les claus no compta');a.notEqual(V.petjada([1,2]),V.petjada([2,1]));
for(const x of R){a(/^\d{4}-\d\d-\d\d$/.test(x.quan)&&['nereu','entrenador'].includes(x.qui)&&(V.PARTS[x.part]||x.part==='dosi-clau'),'validació incorrecta');for(const id in x.h||{})a(F.some(f=>f.id===id),id)}
// La petjada de les animacions surt dels fitxers de debò, i no n'hi ha dues d'iguals.
a.deepEqual(MEDIA,calcula(),'nedadors/exercicis-media.js no està al dia: node scripts/gen-exercicis-media.cjs');a.equal(new Set(Object.values(MEDIA)).size,F.length);a.equal(new Set(F.map(f=>h(f).animacio)).size,F.length,'cada animació, la seva petjada');
// Les validacions que ja hi havia no es toquen: les tres primeres línies són les de la branca anterior.
a.equal(V.petjada(R.slice(0,3)),'zq4lz377ai');
// El que és nou no surt aprovat per ningú.
for(const f of F){for(const p of['biomecanica','transferencia'])a(/^(Nereu ha demanat canvis|Corregit\. Falta que Nereu ho confirmi)$/.test(V.estat(f.id,p,h(f)[p],R).t),f.id+' '+p);a.equal(V.estat(f.id,'animacio',h(f).animacio,R).t,'Proposta',f.id+' animació')}
// Si això falla, s'ha canviat un text, un permís o una dosi ja revisats: torna a caldre la revisió. No es toca la petjada antiga: s'hi afegeix una validació nova.
const cad=F.flatMap(f=>['textos','permisos','dosi'].filter(p=>V.estat(f.id,p,h(f)[p],R).caducades.length).map(p=>f.id+':'+p));if(cad.length)console.log('Pendents de tornar a revisar: '+cad.join(', '));
const f=F.find(x=>x.id==='esquat'),b=BIO.esquat,H=h(f),reg=['textos','dosi'].flatMap(part=>['nereu','entrenador'].map(qui=>({quan:'2026-01-0'+(qui==='nereu'?1:2),qui,part,h:{esquat:H[part]}})));
a.equal(V.estat('esquat','dosi',H.dosi,reg).t,'Aprovat per l\'entrenador');
const g={...f,dosi:'2 × 10'},G=h(g);a.deepEqual(Object.keys(H).filter(k=>H[k]!==G[k]),['dosi'],'canviar la dosi només toca la dosi');a.equal(V.estat('esquat','dosi',G.dosi,reg).t,'Ha canviat: cal tornar-ho a revisar');a.equal(V.estat('esquat','textos',G.textos,reg).t,'Aprovat per l\'entrenador','la resta segueix aprovada');
a.deepEqual(Object.keys(H).filter(k=>H[k]!==h(f,b,{...m('esquat'),h:'altra'})[k]),['animacio']);{const x=h({...f,com:['Un altre pas',...f.com.slice(1)]});a.deepEqual(Object.keys(H).filter(k=>H[k]!==x[k]),['textos','animacio'],'una consigna sincronitzada també és de l\'animació')}{const x=h(f,{...b,vars:[{id:'nova',def:false,t:'Una variant',apt:null,dosi:null}]});a.deepEqual(Object.keys(H).filter(k=>H[k]!==x[k]),['animacio','biomecanica'])}a.deepEqual(Object.keys(H).filter(k=>H[k]!==h(f,{...b,transf:[]})[k]),['transferencia']);
// Una prescripció guarda la seva còpia.
const viu=JSON.parse(JSON.stringify(f)),d={ser:2,q:6,u:'rep'},c=V.congela('esquat',viu,b,m('esquat'),d);viu.com[0]='Un altre text';viu.dosi='3 × 20';d.q=20;a.equal(c.com[0],f.com[0]);a.equal(c.dosi.q,6);a.deepEqual(V.canvis(c,viu,b,m('esquat')),['textos','dosi','animacio'],'es pot avisar que la fitxa ha canviat');a.throws(()=>{'use strict';c.dosi.q=9});
// Dosi validada per a activació no és dosi validada per a força-resistència, ni per a una altra variant o perfil.
const D0=BIO.flexions.dosi,k=V.clau('flexions','terra','fg','general'),rg=['nereu','entrenador'].map(qui=>({quan:'2026-01-02',qui,part:'dosi-clau',k:{[k]:V.petjada(D0)}}));a(V.dosiValida(k,D0,rg).ok);a(!V.dosiValida(k,D0,rg.slice(0,1)).ok,'cal la firma de tots dos');
for(const x of[['flexions','terra','fr','general'],['flexions','genolls','fg','general'],['flexions','terra','fg','petits']])a(!V.dosiValida(V.clau(...x),D0,rg).ok,x.join());const nou=V.dosiValida(k,{...D0,q:[8,10]},rg);a(!nou.ok&&nou.abans,'si canvia la quantitat, cal tornar a firmar');a.throws(()=>V.clau('flexions','','fg','general'));
a(!R.some(x=>x.part==='dosi-clau'),'cap dosi firmada encara');
console.log('versions: proves correctes');
