// Dosificació del treball en sec. Funció pura: no prescriu, no augmenta res i no sap qui és el nedador. Provat a scripts/test-dosi.cjs.
// Ordre de qui mana (Nereu, 30/12/2026): 1) restriccions de seguretat, 2) prescripció individual, 3) dosi específica revisada de la variant, 4) rang general orientatiu.
// Els rangs generals són criteris operatius del CNE. No són llindars científics ni límits de seguretat.
(function(root){
 // Cap unitat no es converteix en una altra: comparar segons amb repeticions, o salts amb metres, no té sentit.
 const UNITATS={rep:'Repeticions totals',rep_costat:'Repeticions per costat',rep_sentit:'Repeticions per costat i sentit',s:'Segons',min:'Minuts',resp:'Respiracions',m:'Metres',contacte:'Contactes o salts'};
 const CURTA={rep:'repeticions',s:'s',min:'minuts',resp:'respiracions',m:'m',contacte:'salts'};
 // per: a què correspon la quantitat ('', 'costat', 'cama', 'peu', 'braç', 'posició', 'sentit', 'cama i sentit'…).
 const unitat=d=>d.u!=='rep'?d.u:!d.per||d.per==='posició'||d.per==='sentit'?'rep':/sentit/.test(d.per)?'rep_sentit':'rep_costat';
 // presc: en menors, només amb valoració i prescripció de l'entrenador. rir: cal la resistència i les repeticions en reserva.
 const PERFILS={
  act:{t:'Activació',ser:[1,2],u:'rep',q:[4,12],des:null},
  tec:{t:'Aprenentatge tècnic',ser:[1,2],u:'rep',q:[4,10],des:[30,60]},
  fg:{t:'Força general',ser:[2,3],u:'rep',q:[6,12],des:[60,120]},
  fm:{t:'Força màxima',ser:[2,4],u:'rep',q:[3,5],des:[120,240],presc:true,rir:true},
  hip:{t:'Hipertròfia',ser:[2,3],u:'rep',q:[8,15],des:[60,180],presc:true,rir:true},
  fr:{t:'Força-resistència',ser:[2,3],u:'rep',q:[12,20],des:[45,90]},
  pot:{t:'Potència',ser:[2,4],u:'contacte',q:[3,5],des:[120,180],presc:true},
  iso:{t:'Estabilitat isomètrica',ser:[1,3],u:'s',q:[8,30],des:[30,60]},
  mob:{t:'Mobilitat activa',ser:[1,2],u:'rep',q:[5,10],des:null},
  flex:{t:'Flexibilitat estàtica',ser:[1,2],u:'s',q:[20,30],des:null}};
 const ll=a=>a==null?null:Array.isArray(a)?a:[a],a0=a=>a[0],a1=a=>a[a.length-1],dins=(v,r)=>a0(v)>=a0(r)&&a1(v)<=a1(r),rang=a=>a0(a)===a1(a)?`${a0(a)}`:`${a0(a)}-${a1(a)}`;
 const text=d=>!d?'':d.presc&&!d.q?'La posa l\'entrenador':`${d.ser?rang(ll(d.ser))+' × ':''}${rang(ll(d.q))} ${CURTA[d.u]}${d.per?' per '+d.per:''}${d.des?` · descans ${rang(ll(d.des))} s`:''}`;
 // Quina dosi val per a aquest nedador i d'on surt. Una prescripció individual no treu mai una restricció.
 function resol({restriccions=[],prescripcio=null,especifica=null,validada=false,perfil=''}={}){
  const act=restriccions.filter(r=>r&&r.activa!==false);if(act.length)return{origen:'restriccio',dosi:null,motius:act.map(r=>r.t)};
  if(prescripcio&&prescripcio.q!=null)return{origen:'prescripcio',dosi:prescripcio,motius:[]};
  if(especifica&&!especifica.presc&&validada)return{origen:'especifica',dosi:especifica,motius:[]};
  // El rang general orienta l'entrenador. No és una dosi per donar a ningú.
  return{origen:PERFILS[perfil]?'orientatiu':'cap',dosi:null,motius:[especifica?.presc?'Només la pot posar l\'entrenador.':'Falta una dosi revisada o prescrita.']}}
 // p: {perfil, ser, q, u, per, des, rir, resist, prescrit}. bio: {apt, dosi}. Torna errors (no es pot desar), avisos (decideix l'entrenador) i infos.
 function comprova(p,bio){const P=PERFILS[p.perfil],errors=[],avisos=[],infos=[],E=bio.dosi&&!bio.dosi.presc?bio.dosi:null;if(!P)return{errors:['Falta l\'objectiu.'],avisos,infos};
  const u=p.u||(E||P).u,ser=ll(p.ser),q=ll(p.q),des=ll(p.des);
  if(!bio.apt.includes(p.perfil))errors.push(`«${P.t}» no és compatible amb aquest exercici.`);
  if(P.presc&&!p.prescrit)errors.push(`«${P.t}» en menors només amb valoració i prescripció de l'entrenador.`);
  if(P.rir&&(p.rir==null||!p.resist))avisos.push(`Cal dir la resistència i les repeticions en reserva. Les repeticions, per si soles, no permeten determinar que aquest treball sigui de ${P.t.toLowerCase()}.`);
  if(errors.length)return{errors,avisos,infos};
  const falten=[ser?'':'les sèries',q?'':'la quantitat'].filter(Boolean);if(falten.length){infos.push(`No es pot valorar: falten ${falten.join(' i ')}.`);return{errors,avisos,infos}}
  const mira=(R,nom,des_)=>{if(R.ser&&!dins(ser,R.ser))avisos.push(`Sèries fora ${nom} (${rang(R.ser)}).`);if(!dins(q,R.q))avisos.push(`Quantitat fora ${nom} (${rang(R.q)} ${CURTA[R.u]}).`);
   if(des_&&a1(ser)>1){if(!des)infos.push('No consta el descans.');else if(a0(des)<a0(des_))avisos.push(`Descans més curt que ${nom.replace(/^del /,'el ').replace(/^de /,'')} (${rang(des_)} s).`);else if(a1(des)>a1(des_))infos.push(`Descans més llarg que ${nom.replace(/^del /,'el ').replace(/^de /,'')} (${rang(des_)} s).`)}};
  // Si la variant té dosi específica, mana ella per a l'objectiu principal. El rang general només hi és quan no n'hi ha.
  if(E&&p.perfil===(bio.obj||bio.apt[0])){if(u!==E.u)avisos.push(`La dosi revisada es compta en ${CURTA[E.u]}. No es converteix.`);else{if((p.per??E.per)!==E.per)avisos.push(`La dosi revisada és ${E.per?'per '+E.per:'en total'}.`);mira(E,'de la dosi revisada',E.des);if(!avisos.length)infos.push('Dins de la dosi revisada d\'aquesta fitxa.')}}
  else if(u!==P.u)infos.push(`No hi ha rang general en ${CURTA[u]} per a «${P.t}». No es converteix.`);
  else{mira(P,'del rang orientatiu',P.des);if(!avisos.length)infos.push('Dins del rang orientatiu.')}
  return{errors,avisos,infos}}
 const resum=k=>{const P=PERFILS[k];return`${rang(P.ser)} × ${rang(P.q)} ${CURTA[P.u]} · descans ${P.des?rang(P.des)+' s':'segons necessitat'}`};
 const D={UNITATS,CURTA,PERFILS,unitat,text,resol,comprova,resum};if(typeof module!=='undefined')module.exports=D;else root.DOSI=D;
})(typeof self!=='undefined'?self:this);
