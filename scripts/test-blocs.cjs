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
as(!/\d+ ?%|garanteix/.test(JSON.stringify([B.Z,B.B])));as.match(B.EFI,/soles/);
console.log('Blocs: proves correctes');
