// El bloc principal: metres de tasca i metres explosius a part, el que falta es diu i res no es dedueix.
const as=require('assert'),B=require('../shared/blocs.js'),X=require('../shared/sessions.js');
const I=(r,d,z,o={})=>({r,d,z,st:'Lliure',k:'nedar',t:'',nota:'',ref:0,mrp:0,mat:'',...o}),S=(z,i,e='')=>({n:'x',z,e,b:[{n:'Escalfament',i:[I(1,400,'')]},{n:'Principal',p:1,i}]});
// Cada estructura del catàleg i cada zona tenen què mirar, com s'adapta i quan s'atura
for(const e of Object.keys(B.B))as(X.E.some(x=>x.id===e),'estructura que no existeix: '+e);
for(const e of X.E){const q=B.de(e.id,e.z);as(q.mira.length&&q.ada&&q.para&&q.n&&q.t,e.id)}
{const q=B.explosiu(S('VEL',[I(8,25,'VEL')]));as.equal(q.pr.tasca,200);as.equal(q.fora.tasca,0);as.match(B.diuEx({tasca:100,ex:40}),/100 m de tasca i 40 m d’esforç explosiu/);as.match(B.diuEx({tasca:100,ex:100}),/al màxim/)}
{const f=B.fitxa(S('RP',[I(14,50,'RP')],'rp-mrp50'),{}),n=x=>f.find(y=>y.n===x);for(const k of['Objectiu principal','Estil i prova de referència','Marca de referència','Ritme de cadascú','Com comencen','Recuperació','Consigna'])as(n(k)?.f,k+' s’ha de dir que falta');as(n('Quan l’atures')&&n('Què mires'));
 const g=B.fitxa(S('RP',[I(14,50,'RP')],'rp-mrp50'),{obj:'Ritme',prova:'200',estil:'Lliure',marques:{amb:3,tots:5},ritme:'El de cadascú',cd:'cd/1:10',sortida:'paret',consigna:'x'});as.match(g.find(x=>x.n==='Marca de referència').t,/2 de 5/)}
{const f=B.fitxa(S('VEL',[I(16,25,'VEL')],'vel-viratges'),{}).map(x=>x.t).join(' ');as.match(f,/10 m de la paret/);as.match(f,/Fondària suficient/);as.match(f,/no hi ha cap nombre fix/)}
// Quatre progressions. Sense resposta no es diu que toqui, i cap número
for(const z of['AEM','RP','VEL','TEC','VO2'])for(const rs of['si','mig','no','']){const p=B.progressa({z,rs});as.deepEqual(p.l.map(x=>x.t),['Quantitativa','Qualitativa','D’intensitat','D’especificitat']);as(!/\d/.test(JSON.stringify(p.l)));if(!rs)as.match(p.quan,/No hi ha cap resposta/)}
as(!/\d+ ?%|garanteix/.test(JSON.stringify([B.Z,B.B])));as.match(B.EFI,/junts.*sol, no diu/);
// Sis preguntes: sempre les mateixes, en ordre; totes porten a fitxes que existeixen, i abans de fer la sessió no hi ha res après
{const D=require('../shared/direccio.js'),M=require('../shared/motor.js'),K=Object.keys(B.PREG);as.deepEqual(K,['vol','per','obs','err','ada','apr']);
 for(const h of Object.values(B.HAB))as(M.TEC[h],h);for(const z of Object.values(B.ZP))as(D.fitxa(z.a),z.a);
 for(const e of X.E){const r=B.preguntes(S(e.z,[I(8,50,e.z)],e.id),{});as.deepEqual(r.map(y=>y.k),K,e.id);as(r[3].er.length&&r[3].er.every(y=>y.length===3),e.id);as(r[0].f&&r[1].f&&r[5].f,e.id);as(r[2].l.length&&r[4].l.length,e.id)}
 const F=D.fitxa(M.TEC.Viratges.bio[1]),r=B.preguntes(S('VEL',[I(8,15,'VEL')],'vel-viratges'),{obj:'Viratges',per:'x',ref:'aigua|viratge',hab:{t:'Viratges',f:F},rs:{i:'mig',t:'Costa la sortida'},h:{i:'si',d:7},RS:{si:'Sí',mig:'A mitges'}});
 as.equal(r[3].er,F.err);as.match(r[3].aca[0][0],/animació/);as.match(r[4].l.join(' '),/Seguretat/);as.deepEqual(r[5].l,['Avui: A mitges: Costa la sortida','L’última vegada, fa 7 dies: Sí'])}
console.log('Blocs: proves correctes');
