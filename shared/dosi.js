// Dosificació del treball en sec. Funció pura: no prescriu, no augmenta res i no sap qui és el nedador. Provat a scripts/test-dosi.cjs.
// Ordre de qui mana (Nereu, 30/12/2026): 1) restriccions de seguretat, 2) prescripció individual, 3) dosi validada per a aquell exercici, variant, objectiu i perfil, 4) rang general orientatiu.
// Els rangs són criteris operatius del CNE, per a l'entrenador. No són llindars científics, ni prescripcions per a menors, ni defineixen per si sols l'estímul.
(function(root){
 // u: què es compta. per: a què correspon la quantitat, sempre dit. Cap unitat no es converteix en una altra: segons i repeticions no es comparen.
 const UNITATS={rep:'Repeticions',s:'Segons',min:'Minuts',resp:'Respiracions',m:'Metres',contacte:'Contactes amb el terra'},CURTA={rep:'repeticions',s:'s',min:'minuts',resp:'respiracions',m:'m',contacte:'contactes'};
 const FACTOR={total:1,costat:2,cama:2,peu:2,'braç':2,sentit:2,'posició':2,'cama i sentit':4};
 // presc: en menors, només amb valoració i prescripció. int: depèn de la intensitat, i les repeticions soles no la diuen. rel: quina resistència relativa hi és coherent, tal com la valora l'entrenador. res: admet repeticions en reserva, sempre opcionals. mes: «o més» descans. us: unitats que admet.
 const PERFILS={
  act:{t:'Activació',ser:[1,2],us:['rep'],q:[4,12],des:null},
  tec:{t:'Aprenentatge tècnic',ser:[1,2],us:['rep'],q:[4,10],des:[30,60]},
  fg:{t:'Força general',ser:[2,3],us:['rep'],q:[6,12],des:[60,120],res:true},
  // Una resistència elevada no equival, per si sola, a un estímul de força màxima: hi compten també la intenció, el volum, el descans i la demanda de tota la sessió. Són camps a part i cap no se'n dedueix d'un altre.
  fm:{t:'Força màxima',ser:[2,4],us:['rep'],q:[3,5],des:[120,240],mes:true,presc:true,int:'carrega',rel:['elevada'],res:true},
  hip:{t:'Hipertròfia',ser:[2,3],us:['rep'],q:[8,15],des:[60,180],presc:true,int:'carrega',rel:['moderada','elevada'],res:true},
  fr:{t:'Força-resistència',ser:[2,3],us:['rep'],q:[12,20],des:[45,90],res:true},
  pot:{t:'Potència',ser:[2,4],us:['rep','contacte'],q:[3,5],des:[120,180],mes:true,presc:true,int:'velocitat'},
  iso:{t:'Estabilitat isomètrica',ser:[1,3],us:['s'],q:[8,30],des:[30,60]},
  mob:{t:'Mobilitat activa',ser:[1,2],us:['rep'],q:[5,10],des:null},
  flex:{t:'Flexibilitat estàtica',ser:[1,2],us:['s'],q:[20,30],des:null},
  // Automassatge amb el corró. No és mobilitat activa ni estirament. Proposta de Claude del 31/12/2026: la taula de l'entrenador no en parla.
  auto:{t:'Automassatge',ser:[1,2],us:['s'],q:[20,30],des:null}};
 // El que pot descriure una dosi a més de sèries i quantitat. Tot és opcional tret del que demana completa(). Res no s'omple sol.
 const CAMPS={resist:'Resistència o dificultat de la variant',assist:'Assistència',rel:'Resistència relativa, segons l\'entrenador',rir:'Repeticions en reserva (opcional)',capRep:'Repeticions que se li han vist fer bé amb aquesta resistència (opcional)',capData:'Dia que es van veure',rec:'Recorregut',pal:'Palanca corporal',sup:'Suports i estabilitat',vel:'Intenció de velocitat',tut:'Temps sota tensió',mant:'Segons aguantant cada repetició',exc:'Segons de baixada',desRep:'Descans entre repeticions',des:'Descans entre sèries',desEx:'Descans entre exercicis',fi:'Quan s\'acaba',prio:'Objectiu prioritari'};
 // Com valora l'entrenador la resistència per a aquell nedador. És un judici, no un càlcul.
 const REL={lleugera:'Lleugera',moderada:'Moderada',elevada:'Elevada'};
 // Quatre nivells que no s'han de confondre. Només els dos últims es poden donar a un nedador.
 const NIVELLS={general:'Orientació general per objectiu',variant:'Dosi de referència d\'una variant',validada:'Dosi validada per a una variant, un objectiu i un perfil',individual:'Prescripció individual'};
 // Quan s'acaba una sèrie. La fallada muscular no hi és, i no s'accepta.
 const FINALS={quantitat:'En fer la quantitat prevista',tecnica:'Quan canvia la tècnica',velocitat:'Quan baixa la velocitat',respiracio:'Quan no es pot respirar bé'};
 const ll=a=>a==null?null:Array.isArray(a)?a:[a],a0=a=>a[0],a1=a=>a[a.length-1],dins=(v,r)=>a0(v)>=a0(r)&&a1(v)<=a1(r),rang=a=>a0(a)===a1(a)?`${a0(a)}`:`${a0(a)}-${a1(a)}`,num=x=>typeof x==='number'&&isFinite(x)&&x>0,nums=x=>{const l=ll(x);return!!l&&l.length>0&&l.length<3&&l.every(num)&&a0(l)<=a1(l)};
 const total=d=>FACTOR[d.per]&&d.q!=null?ll(d.q).map(n=>n*FACTOR[d.per]):null;
 const text=d=>!d?'':d.presc&&!d.q?'La posa l\'entrenador':`${d.ser?rang(ll(d.ser))+' × ':''}${rang(ll(d.q))} ${CURTA[d.u]}${d.per&&d.per!=='total'?` per ${d.per}`:''}${d.mant?`, aguantant ${rang(ll(d.mant))} s`:''}${d.exc?`, baixant en ${rang(ll(d.exc))} s`:''}${d.des?` · descans ${rang(ll(d.des))} s`:''}`;
 // La dosi d'una variant. Si la variant no en té, no se li dona la de la fitxa.
 const deVariant=(bio,id)=>{if(!id)return bio.dosi;const v=bio.vars?.find(x=>x.id===id);return!v?null:v.dosi||(v.def||!bio.vars.some(x=>x.def)?bio.dosi:null)};
 // El que la fitxa especifica és obligatori a la prescripció.
 const exigeix=d=>['mant','exc','assist'].filter(k=>d?.[k]);
 // La intensitat la valora l'entrenador. L'app no calcula cap percentatge del màxim ni en proposa cap: al catàleg no hi ha cap exercici amb la càrrega efectiva coneguda (pes del cos, gomes, ajudes), i la fórmula d'Epley no s'hi pot aplicar.
 // Les repeticions en reserva són una estimació subjectiva i opcional. No es demanen mai, no tenen màxim i l'app no en proposa cap. Tampoc no es demana cap prova de repeticions màximes.
 // A partir d'aquí, en força màxima, l'app mira si alguna altra dada tampoc no hi encaixa (regla A07). És l'exemple de Nereu, no un llindar fisiològic, i no bloqueja res.
 const RIR_ALT=6;
 // Contrasta l'objectiu amb la valoració que ha fet l'entrenador. L'app no decideix que una resistència sigui massa lleugera: ho recorda i ell confirma l'objectiu o la valoració.
 const QUE={fm:'La força màxima sol demanar una resistència que tu valoris com a elevada.',hip:'La hipertròfia sol demanar una resistència que tu valoris com a moderada o elevada.'};
 const desquadra=(d,obj)=>{const P=PERFILS[obj];return P?.int==='carrega'&&REL[d.rel]&&!P.rel.includes(d.rel)?`Has valorat la resistència com a ${REL[d.rel].toLowerCase()} per a aquest nedador. ${QUE[obj]} Confirma l'objectiu o la valoració: ho decideixes tu.`:''};
 function intensitat(d,obj){const P=PERFILS[obj]||{},falten=[],errors=[],avisos=[],infos=[],q=nums(d.q)?a1(ll(d.q)):null,c=d.capRep;
  if(P.int==='carrega'){if(!d.resist)falten.push('la resistència');if(!REL[d.rel])falten.push('com valora l\'entrenador la resistència per a aquest nedador');else if(desquadra(d,obj))avisos.push(desquadra(d,obj))}
  if(d.rir!=null&&d.rir!==''){if(!(typeof d.rir==='number'&&isFinite(d.rir)&&d.rir>=0))errors.push('Les repeticions en reserva han de ser un número.');else if(d.rir<1)errors.push('Zero en reserva és arribar a la fallada. No es programa.');else if(!P.res)infos.push('En aquest objectiu no cal parlar de repeticions en reserva.');else if(d.rir<2)avisos.push('El marge respecte de la fallada és molt curt. En nedadors en formació, deixa\'n més.')}
  if(c!=null&&c!==''){if(!num(c))errors.push('Les repeticions vistes han de ser un número.');else{if(!d.capData)falten.push('quin dia es van veure les repeticions');if(P.res&&q!=null){if(q>c)errors.push(`Es demanen ${q} repeticions i només se li n'han vist fer bé ${c}.`);else if(q===c)avisos.push('Es demanen les mateixes repeticions que se li han vist fer. No queda marge.')}}}
  return{falten,errors,avisos,infos}}
 // Una prescripció ha de portar una dosi sencera. Torna què hi falta. ref: la dosi de la fitxa o de la variant, que diu què més és obligatori.
 const NOMS={mant:'els segons aguantant cada repetició',exc:'els segons de baixada',assist:'quina assistència'};
 function completa(d,obj,ref){if(!d)return['la dosi'];const f=[],P=PERFILS[obj],I=intensitat(d,obj);if(!P)f.push('l\'objectiu');if(!nums(d.ser))f.push('les sèries');if(!nums(d.q))f.push('la quantitat');if(!UNITATS[d.u])f.push('la unitat');if(!FACTOR[d.per])f.push('si és per costat o en total');if(!FINALS[d.fi])f.push('quan s\'acaba');
  if(nums(d.ser)&&a1(ll(d.ser))>1&&!nums(d.des))f.push('el descans');for(const k of exigeix(ref))if(k==='assist'?!d.assist:!nums(d[k]))f.push(NOMS[k]);f.push(...I.falten);if(P?.int==='velocitat'&&!d.vel)f.push('la intenció de velocitat');return f}
 // Quina dosi val per a aquest nedador i d'on surt. Una prescripció individual no treu mai una restricció.
 function resol({restriccions=[],prescripcio=null,especifica=null,ref=especifica,validada=false,perfil=''}={}){
  const act=restriccions.filter(r=>r&&r.activa!==false);if(act.length)return{origen:'restriccio',dosi:null,motius:act.map(r=>r.t)};
  if(prescripcio){const f=completa(prescripcio,perfil,ref),e=intensitat(prescripcio,perfil).errors;return f.length||e.length?{origen:f.length?'incompleta':'incoherent',dosi:null,motius:[...(f.length?[`A la prescripció li falta ${f.join(', ')}.`]:[]),...e]}:{origen:'prescripcio',nivell:'individual',dosi:prescripcio,motius:[]}}
  if(especifica&&!especifica.presc&&validada)return{origen:'especifica',nivell:'validada',dosi:especifica,motius:[]};
  // El rang general orienta l'entrenador. No és una dosi per donar a ningú.
  return{origen:PERFILS[perfil]?'orientatiu':'cap',nivell:especifica&&!especifica.presc?'variant':PERFILS[perfil]?'general':'',dosi:null,motius:[especifica?.presc?'Només la pot posar l\'entrenador.':'Falta una dosi validada o prescrita.']}}
 // Tots els paràmetres es poden canviar, i cap és més fàcil o més segur per si sol. En potència, alentir el moviment o allargar el temps sota tensió pot canviar l'estímul (Nereu, 31/12/2026).
 const estimul=p=>PERFILS[p.perfil]?.int==='velocitat'&&(p.tut||p.exc||p.mant)?'Alentir el moviment o afegir temps sota tensió pot canviar l\'estímul de potència. Confirma què busques.':'';
 const senseInt=P=>P.int==='velocitat'?'Falta dir la intenció de velocitat: un esforç fluix no és potència.':`Les repeticions, per si soles, no permeten determinar que aquest treball sigui ${/^[aeiouh]/i.test(P.t)?'d\'':'de '}${P.t.toLowerCase()}.`;
 // p: {perfil, ser, q, u, per, des, i els de CAMPS, prescrit}. bio: {apt, obj, dosi}. Torna errors (no és vàlid), avisos (decideix l'entrenador), infos i falten: el que cal per assignar-ho. Un esborrany es pot desar incomplet.
 function comprova(p,bio){const P=PERFILS[p.perfil],errors=[],avisos=[],infos=[],falten=[],F=deVariant(bio,p.variant),E=F&&!F.presc?F:null;if(!P)return{errors:['Falta l\'objectiu.'],avisos,infos,falten};
  const ref=E&&p.perfil===(bio.obj||bio.apt[0]),u=p.u||(ref?E.u:P.us[0]),per=p.per||(ref?E.per:'total'),ser=ll(p.ser),q=ll(p.q),des=ll(p.des);
  if(!UNITATS[u]||!FACTOR[per])errors.push('Unitat desconeguda.');
  if(!bio.apt.includes(p.perfil))errors.push(`«${P.t}» no és compatible amb aquest exercici.`);
  if(P.presc&&!p.prescrit)errors.push(`«${P.t}» en menors només amb valoració i prescripció de l'entrenador.`);
  if(p.fi==='fallada')errors.push('La fallada muscular no es fa servir com a objectiu.');
  const I=intensitat(p,p.perfil);errors.push(...I.errors);avisos.push(...I.avisos);infos.push(...I.infos);if(I.falten.length||P.int==='velocitat'&&!p.vel){avisos.push(senseInt(P));falten.push(...(I.falten.length?I.falten:['la intenció de velocitat']))}
  if(estimul(p))infos.push(estimul(p));
  if(p.prescrit)for(const k of exigeix(F||bio.dosi))if(k==='assist'?!p.assist:!nums(p[k]))falten.push(NOMS[k]);
  if(errors.length)return{errors,avisos,infos,falten};
  if(!F)infos.push('Aquesta variant no té dosi pròpia. La de la fitxa no li val.');
  const no=[ser?'':'les sèries',q?'':'la quantitat'].filter(Boolean);if(no.length){infos.push(`No es pot valorar: falten ${no.join(' i ')}.`);return{errors,avisos,infos,falten}}
  const mira=(R,ur,nom,des_)=>{if(R.ser&&!dins(ser,R.ser))avisos.push(`Sèries fora ${nom} (${rang(R.ser)}).`);if(!dins(q,R.q))avisos.push(`Quantitat fora ${nom} (${rang(R.q)} ${CURTA[ur]}).`);
   if(des_&&a1(ser)>1){const n=nom.replace(/^del /,'el ').replace(/^de /,'');if(!des)infos.push('No consta el descans.');else if(a0(des)<a0(des_))avisos.push(`Descans més curt que ${n} (${rang(des_)} s).`);else if(a1(des)>a1(des_)&&!R.mes)infos.push(`Descans més llarg que ${n} (${rang(des_)} s).`)}};
  // Per a l'objectiu de la fitxa mana la seva dosi. Per a un altre objectiu no val: només orienta el rang.
  if(ref){if(u!==E.u)avisos.push(`La dosi de la fitxa es compta en ${CURTA[E.u]}. No es converteix.`);else{if(per!==E.per)avisos.push(`La dosi de la fitxa és ${E.per==='total'?'en total':'per '+E.per}.`);mira(E,E.u,'de la dosi de la fitxa',E.des);if(!avisos.length)infos.push('Dins de la dosi de referència d\'aquesta fitxa.')}}
  else if(!P.us.includes(u))infos.push(`No hi ha rang general en ${CURTA[u]} per a «${P.t}». No es converteix.`);
  else{mira(P,u,'del rang orientatiu',P.des);if(!avisos.length)infos.push('Dins del rang orientatiu.')}
  if(FACTOR[per]>1)infos.push(`Per sèrie surten ${rang(total({q,per}))} ${CURTA[u]} en total.`);
  return{errors,avisos,infos,falten}}
 const resum=k=>{const P=PERFILS[k];return`${rang(P.ser)} × ${rang(P.q)} ${P.us.map(u=>CURTA[u]).join(' o ')} · descans ${P.des?rang(P.des)+' s'+(P.mes?' o més':''):'segons necessitat'}`};
 const D={desquadra,estimul,UNITATS,CURTA,FACTOR,PERFILS,CAMPS,FINALS,NIVELLS,deVariant,exigeix,REL,RIR_ALT,intensitat,total,text,completa,resol,comprova,resum,senseInt};if(typeof module!=='undefined')module.exports=D;else root.DOSI=D;
})(typeof self!=='undefined'?self:this);
