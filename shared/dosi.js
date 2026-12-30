// Dosificació del treball en sec: perfils de referència i comprovació de coherència. Funció pura: no prescriu, no augmenta res i no sap qui és el nedador.
// Els rangs els ha proposat l'entrenador responsable (30/12/2026). Falta el contrast de Nereu. No són prescripcions universals ni límits de seguretat.
(function(root){
 // u: 'rep' o 's'. des: descans en segons, [] = segons necessitat. presc: en menors, només amb valoració i prescripció de l'entrenador.
 const PERFILS={
  act:{t:'Activació',ser:[1,2],u:'rep',q:[6,12],des:[]},
  tec:{t:'Aprenentatge tècnic',ser:[1,2],u:'rep',q:[5,10],des:[30,60]},
  fg:{t:'Força general',ser:[2,3],u:'rep',q:[6,12],des:[60,120]},
  fm:{t:'Força màxima',ser:[2,4],u:'rep',q:[3,5],des:[120,240],presc:true,rir:true},
  hip:{t:'Hipertròfia',ser:[2,3],u:'rep',q:[8,15],des:[60,180],presc:true,rir:true},
  fr:{t:'Força-resistència',ser:[2,3],u:'rep',q:[12,20],des:[45,90]},
  pot:{t:'Potència',ser:[2,4],u:'rep',q:[3,5],des:[120,180],presc:true},
  iso:{t:'Estabilitat isomètrica',ser:[1,3],u:'s',q:[10,30],des:[30,60]},
  mob:{t:'Mobilitat activa',ser:[1,2],u:'rep',q:[6,10],des:[]},
  flex:{t:'Flexibilitat estàtica',ser:[1,2],u:'s',q:[20,30],des:[]}};
 const fora=(v,[a,b])=>v<a||v>b,rang=([a,b])=>a===b?`${a}`:`${a}-${b}`;
 // p: {perfil, ser, q, u, des, rir, resist, prescrit}. apt: objectius compatibles de l'exercici.
 // errors: la combinació no té sentit i no es pot desar. avisos: fora de la referència o falta una dada; decideix l'entrenador.
 function comprova(p,apt){const P=PERFILS[p.perfil],errors=[],avisos=[];if(!P)return{errors:['Falta l\'objectiu.'],avisos};
  if(!apt.includes(p.perfil))errors.push(`«${P.t}» no és compatible amb aquest exercici.`);
  if(p.u&&p.u!==P.u)errors.push(P.u==='s'?`«${P.t}» es compta en segons.`:`«${P.t}» es compta en repeticions.`);
  if(P.presc&&!p.prescrit)errors.push(`«${P.t}» en menors només amb valoració i prescripció de l'entrenador.`);
  if(P.rir&&(p.rir==null||!p.resist))errors.push(`Per a «${P.t}» cal dir la resistència i les repeticions en reserva: poques repeticions fàcils no són «${P.t.toLowerCase()}».`);
  if(errors.length)return{errors,avisos};
  if(p.ser==null||p.q==null)avisos.push('Falten les sèries o la quantitat.');
  if(p.ser!=null&&fora(p.ser,P.ser))avisos.push(`Sèries fora de la referència (${rang(P.ser)}).`);
  if(p.q!=null&&fora(p.q,P.q))avisos.push(`${P.u==='s'?'Durada':'Repeticions'} fora de la referència (${rang(P.q)}${P.u==='s'?' s':''}).`);
  if(P.des.length&&p.ser>1){if(p.des==null)avisos.push('No consta el descans.');else if(fora(p.des,P.des))avisos.push(`Descans fora de la referència (${rang(P.des)} s).`)}
  return{errors,avisos}}
 const resum=k=>{const P=PERFILS[k];return`${rang(P.ser)} × ${rang(P.q)}${P.u==='s'?' s':''} · descans ${P.des.length?rang(P.des)+' s':'segons necessitat'}`};
 const D={PERFILS,comprova,resum};if(typeof module!=='undefined')module.exports=D;else root.DOSI=D;
})(typeof self!=='undefined'?self:this);
