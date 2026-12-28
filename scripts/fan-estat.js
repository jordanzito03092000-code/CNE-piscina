'use strict';
// Decideix què es desa del que s'ha llegit de la FAN: si és bo, si ha canviat de debò i què ha de revisar l'entrenador.
const canon=x=>Array.isArray(x)?'['+x.map(canon).join()+']':x&&typeof x==='object'?'{'+Object.keys(x).filter(k=>x[k]!=null).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join()+'}':JSON.stringify(x??null);
const igual=(a,b)=>canon(a)===canon(b);
// Programes de proves de les jornades que només són al calendari anual. Si no s'ha pogut llegir tot, es conserven els que hi havia.
// Treballa sobre una còpia: abans, quan també fallava el PDF, s'esborraven els programes de la mateixa còpia d'on s'havien de recuperar.
function programes(calendar,abans,programs,falla,jaHiEs){if(!calendar)return null;const c2=structuredClone(calendar);
 for(const c of c2.rows){delete c.program;const p=programs.find(x=>!x.done&&Math.abs(Date.parse(x.comp)-Date.parse(c.d))<=864e5&&/base/i.test(c.t)===/base/i.test(x.source.label)&&/lliga/i.test(c.t)===/lliga/i.test(x.source.label));
  if(p){p.done=1;c.program={events:p.events,limits:p.limits,source:p.source.label,sourceUrl:p.source.url}}
  else if(falla){const v=(abans?.rows||[]).find(x=>x.id===c.id&&x.program);if(v&&!jaHiEs(c))c.program=v.program}}
 return c2}
// Una resposta amb molt poques competicions no és una temporada buida: és una lectura dolenta.
const lecturaBona=(nous,abans)=>nous.length>0&&nous.length>=Math.ceil((abans?.length||0)*.6);
// Canvis que afecten l'entrenador: dates, terminis, competicions noves o que ja no hi són. Només de competicions que encara no han passat.
function canvis(a,b,avui){if(!a?.events)return[];const o=[],A=new Map(a.events.map(e=>[e.id,e])),B=new Map(b.events.map(e=>[e.id,e])),fut=e=>(e.end||e.start)>=avui;
 for(const[id,e]of B){const v=A.get(id);if(!v){if(fut(e))o.push({id,t:e.title,c:'nova',ara:e.start});continue}if(!fut(e)&&!fut(v))continue;
  if(v.start!==e.start||(v.end||v.start)!==(e.end||e.start))o.push({id,t:e.title,c:'data',abans:v.start,ara:e.start});
  if((v.deadline?.close||'')!==(e.deadline?.close||''))o.push({id,t:e.title,c:'termini',abans:v.deadline?.close||'',ara:e.deadline?.close||''});
  if(v.program&&!igual(v.program.events,e.program?.events))o.push({id,t:e.title,c:'proves'})}
 for(const[id,e]of A)if(!B.has(id)&&fut(e))o.push({id,t:e.title,c:'treta',abans:e.start});
 const ra=new Map((a.calendar?.rows||[]).map(r=>[r.id,r]));for(const r of b.calendar?.rows||[]){const v=ra.get(r.id);if(v&&r.d>=avui&&v.d!==r.d)o.push({id:r.id,t:r.t,c:'data',abans:v.d,ara:r.d})}
 return o}
// Estat que es publica. Només es torna a escriure si canvia alguna cosa o si l'última consulta anotada ja té més de 20 hores: com a molt, un commit al dia sense novetats.
function estat(ant,{ara,fallades,haCanviat,nous,avui}){const e={consulta:fallades.length?ant.consulta||null:ara,intent:ara,canvi:haCanviat?ara:ant.canvi||null,falla:fallades,
  canvis:[...nous.map(x=>({...x,d:avui})),...(ant.canvis||[])].filter(x=>Date.parse(avui)-Date.parse(x.d)<=30*864e5).slice(0,40)};
 const vell=Date.parse(ara)-Date.parse(ant.intent||0)>20*36e5;return{e,desa:haCanviat||!!nous.length||vell||!igual([...fallades].sort(),[...(ant.falla||[])].sort())}}
module.exports={canon,igual,programes,lecturaBona,canvis,estat};
