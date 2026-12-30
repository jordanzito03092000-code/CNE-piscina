// Dosificació del treball en sec. Funció pura: no prescriu, no augmenta res i no sap qui és el nedador. Provat a scripts/test-dosi.cjs.
// Ordre de qui mana (Nereu, 30/12/2026): 1) restriccions de seguretat, 2) prescripció individual, 3) dosi validada per a aquell exercici, variant, objectiu i perfil, 4) rang general orientatiu.
// Els rangs són criteris operatius del CNE, per a l'entrenador. No són llindars científics, ni prescripcions per a menors, ni defineixen per si sols l'estímul.
(function(root){
 // u: què es compta. per: a què correspon la quantitat, sempre dit. Cap unitat no es converteix en una altra: segons i repeticions no es comparen.
 const UNITATS={rep:'Repeticions',s:'Segons',min:'Minuts',resp:'Respiracions',m:'Metres',contacte:'Contactes amb el terra'},CURTA={rep:'repeticions',s:'s',min:'minuts',resp:'respiracions',m:'m',contacte:'contactes'};
 const FACTOR={total:1,costat:2,cama:2,peu:2,'braç':2,sentit:2,'posició':2,'cama i sentit':4};
 // presc: en menors, només amb valoració i prescripció. int: depèn de la intensitat, i les repeticions soles no la diuen. mes: «o més» descans. us: unitats que admet.
 const PERFILS={
  act:{t:'Activació',ser:[1,2],us:['rep'],q:[4,12],des:null},
  tec:{t:'Aprenentatge tècnic',ser:[1,2],us:['rep'],q:[4,10],des:[30,60]},
  fg:{t:'Força general',ser:[1,3],us:['rep'],q:[6,12],des:[60,120]},
  fm:{t:'Força màxima',ser:[2,4],us:['rep'],q:[3,5],des:[120,240],mes:true,presc:true,int:'carrega'},
  hip:{t:'Hipertròfia',ser:[2,3],us:['rep'],q:[8,15],des:[60,180],presc:true,int:'carrega'},
  fr:{t:'Força-resistència',ser:[1,3],us:['rep'],q:[12,20],des:[45,90]},
  pot:{t:'Potència',ser:[2,4],us:['rep','contacte'],q:[3,5],des:[120,180],mes:true,presc:true,int:'velocitat'},
  iso:{t:'Estabilitat isomètrica',ser:[1,3],us:['s'],q:[8,30],des:[30,60]},
  mob:{t:'Mobilitat activa',ser:[1,2],us:['rep'],q:[5,10],des:null},
  flex:{t:'Flexibilitat estàtica',ser:[1,2],us:['s'],q:[20,30],des:null}};
 // El que pot descriure una dosi a més de sèries i quantitat. Tot és opcional tret del que demana completa(). Res no s'omple sol.
 const CAMPS={resist:'Resistència o dificultat de la variant',assist:'Assistència',intens:'Intensitat relativa estimada',rir:'Repeticions en reserva',vel:'Intenció de velocitat',tut:'Temps sota tensió',mant:'Segons aguantant cada repetició',exc:'Segons de baixada',desRep:'Descans entre repeticions',des:'Descans entre sèries',desEx:'Descans entre exercicis',fi:'Quan s\'acaba',prio:'Objectiu prioritari'};
 // Quan s'acaba una sèrie. La fallada muscular no hi és, i no s'accepta.
 const FINALS={quantitat:'En fer la quantitat prevista',tecnica:'Quan canvia la tècnica',velocitat:'Quan baixa la velocitat',respiracio:'Quan no es pot respirar bé'};
 const ll=a=>a==null?null:Array.isArray(a)?a:[a],a0=a=>a[0],a1=a=>a[a.length-1],dins=(v,r)=>a0(v)>=a0(r)&&a1(v)<=a1(r),rang=a=>a0(a)===a1(a)?`${a0(a)}`:`${a0(a)}-${a1(a)}`,num=x=>typeof x==='number'&&isFinite(x)&&x>0,nums=x=>{const l=ll(x);return!!l&&l.length>0&&l.length<3&&l.every(num)&&a0(l)<=a1(l)};
 const total=d=>FACTOR[d.per]&&d.q!=null?ll(d.q).map(n=>n*FACTOR[d.per]):null;
 const text=d=>!d?'':d.presc&&!d.q?'La posa l\'entrenador':`${d.ser?rang(ll(d.ser))+' × ':''}${rang(ll(d.q))} ${CURTA[d.u]}${d.per&&d.per!=='total'?` per ${d.per}`:''}${d.mant?`, aguantant ${rang(ll(d.mant))} s`:''}${d.exc?`, baixant en ${rang(ll(d.exc))} s`:''}${d.des?` · descans ${rang(ll(d.des))} s`:''}`;
 // Una prescripció ha de portar una dosi sencera. Torna què hi falta.
 function completa(d,obj){if(!d)return['la dosi'];const f=[],P=PERFILS[obj];if(!P)f.push('l\'objectiu');if(!nums(d.ser))f.push('les sèries');if(!nums(d.q))f.push('la quantitat');if(!UNITATS[d.u])f.push('la unitat');if(!FACTOR[d.per])f.push('si és per costat o en total');if(!FINALS[d.fi])f.push('quan s\'acaba');
  if(nums(d.ser)&&a1(ll(d.ser))>1&&!nums(d.des))f.push('el descans');if(P?.int==='carrega'){if(!d.resist)f.push('la resistència');if(d.rir==null&&!d.intens)f.push('la intensitat estimada o les repeticions en reserva')}if(P?.int==='velocitat'&&!d.vel)f.push('la intenció de velocitat');return f}
 // Quina dosi val per a aquest nedador i d'on surt. Una prescripció individual no treu mai una restricció.
 function resol({restriccions=[],prescripcio=null,especifica=null,validada=false,perfil=''}={}){
  const act=restriccions.filter(r=>r&&r.activa!==false);if(act.length)return{origen:'restriccio',dosi:null,motius:act.map(r=>r.t)};
  if(prescripcio){const f=completa(prescripcio,perfil);return f.length?{origen:'incompleta',dosi:null,motius:[`A la prescripció li falta ${f.join(', ')}.`]}:{origen:'prescripcio',dosi:prescripcio,motius:[]}}
  if(especifica&&!especifica.presc&&validada)return{origen:'especifica',dosi:especifica,motius:[]};
  // El rang general orienta l'entrenador. No és una dosi per donar a ningú.
  return{origen:PERFILS[perfil]?'orientatiu':'cap',dosi:null,motius:[especifica?.presc?'Només la pot posar l\'entrenador.':'Falta una dosi validada o prescrita.']}}
 const senseInt=P=>P.int==='velocitat'?'Falta dir la intenció de velocitat: salts fluixos no són potència.':`Les repeticions, per si soles, no permeten determinar que aquest treball sigui ${/^[aeiouh]/i.test(P.t)?'d\'':'de '}${P.t.toLowerCase()}.`;
 // p: {perfil, ser, q, u, per, des, i els de CAMPS, prescrit}. bio: {apt, obj, dosi}. Torna errors (no es pot desar), avisos (decideix l'entrenador) i infos.
 function comprova(p,bio){const P=PERFILS[p.perfil],errors=[],avisos=[],infos=[],E=bio.dosi&&!bio.dosi.presc?bio.dosi:null;if(!P)return{errors:['Falta l\'objectiu.'],avisos,infos};
  const ref=E&&p.perfil===(bio.obj||bio.apt[0]),u=p.u||(ref?E.u:P.us[0]),per=p.per||(ref?E.per:'total'),ser=ll(p.ser),q=ll(p.q),des=ll(p.des);
  if(!UNITATS[u]||!FACTOR[per])errors.push('Unitat desconeguda.');
  if(!bio.apt.includes(p.perfil))errors.push(`«${P.t}» no és compatible amb aquest exercici.`);
  if(P.presc&&!p.prescrit)errors.push(`«${P.t}» en menors només amb valoració i prescripció de l'entrenador.`);
  if(p.fi==='fallada')errors.push('La fallada muscular no es fa servir com a objectiu.');
  if(P.int==='carrega'&&(!p.resist||p.rir==null&&!p.intens)||P.int==='velocitat'&&!p.vel)avisos.push(senseInt(P));
  if(errors.length)return{errors,avisos,infos};
  const falten=[ser?'':'les sèries',q?'':'la quantitat'].filter(Boolean);if(falten.length){infos.push(`No es pot valorar: falten ${falten.join(' i ')}.`);return{errors,avisos,infos}}
  const mira=(R,ur,nom,des_)=>{if(R.ser&&!dins(ser,R.ser))avisos.push(`Sèries fora ${nom} (${rang(R.ser)}).`);if(!dins(q,R.q))avisos.push(`Quantitat fora ${nom} (${rang(R.q)} ${CURTA[ur]}).`);
   if(des_&&a1(ser)>1){const n=nom.replace(/^del /,'el ').replace(/^de /,'');if(!des)infos.push('No consta el descans.');else if(a0(des)<a0(des_))avisos.push(`Descans més curt que ${n} (${rang(des_)} s).`);else if(a1(des)>a1(des_)&&!R.mes)infos.push(`Descans més llarg que ${n} (${rang(des_)} s).`)}};
  // Per a l'objectiu de la fitxa mana la seva dosi. Per a un altre objectiu no val: només orienta el rang.
  if(ref){if(u!==E.u)avisos.push(`La dosi de la fitxa es compta en ${CURTA[E.u]}. No es converteix.`);else{if(per!==E.per)avisos.push(`La dosi de la fitxa és ${E.per==='total'?'en total':'per '+E.per}.`);mira(E,E.u,'de la dosi de la fitxa',E.des);if(!avisos.length)infos.push('Dins de la dosi de referència d\'aquesta fitxa.')}}
  else if(!P.us.includes(u))infos.push(`No hi ha rang general en ${CURTA[u]} per a «${P.t}». No es converteix.`);
  else{mira(P,u,'del rang orientatiu',P.des);if(!avisos.length)infos.push('Dins del rang orientatiu.')}
  if(FACTOR[per]>1)infos.push(`Per sèrie surten ${rang(total({q,per}))} ${CURTA[u]} en total.`);
  return{errors,avisos,infos}}
 const resum=k=>{const P=PERFILS[k];return`${rang(P.ser)} × ${rang(P.q)} ${P.us.map(u=>CURTA[u]).join(' o ')} · descans ${P.des?rang(P.des)+' s'+(P.mes?' o més':''):'segons necessitat'}`};
 const D={UNITATS,CURTA,FACTOR,PERFILS,CAMPS,FINALS,total,text,completa,resol,comprova,resum,senseInt};if(typeof module!=='undefined')module.exports=D;else root.DOSI=D;
})(typeof self!=='undefined'?self:this);
