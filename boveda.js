'use strict';
// ——— Dades personals en aquest mòbil ———
// Tot el que identifica un nedador (fitxes, marques, llistes, plans, sessions en directe) passa per aquí.
// Només es llegeix i s'escriu si hi ha un compte d'entrenador obert, i sempre lligat a aquell compte:
// · sense compte, l'app funciona (calculadora de ritmes, calendari, biblioteca) però no carrega cap nom;
// · si hi entra un altre compte, no veu les dades de l'anterior;
// · «Desconnecta» esborra les dades del mòbil; si el servidor diu que l'accés s'ha retirat, també.
// La protecció de debò és al servidor (RLS, nedadors/acces.sql). Això evita que quedin còpies a l'abast de qui agafi el mòbil.
const BOVEDA=(()=>{
 const META='cne-boveda',AUTH='cne-entrenadors-auth',SYNC='cne-nedadors-sync',PDF='cne-privat-pdf',APART='cne-apart|';
 // Dies sense comprovar el compte amb el servidor. PROVISIONAL: els ha d'aprovar l'entrenador responsable amb el responsable de protecció de dades del club.
 // «consulta»: resultats, sèries, PDF, preferències, convocatòries i objectius. A peu de piscina no calen i el servidor els torna a donar: s'ELIMINEN.
 // «piscina»: fitxes, llistes, pla i sessions en directe. Calen per treballar: es BLOQUEGEN, i s'ELIMINEN si tot el que s'hi va escriure ja és al servidor.
 // Bloquejar no és eliminar: qui tingui el mòbil i coneixements tècnics encara hi podria arribar.
 const DIES={consulta:2,piscina:3},CONSULTA=['cne-privat-v1','cne-conv-v1','cne-piscina-vist'];
 const CLAUS=['cne-app-priv-v1','cne-privat-v1','cne-assist-v1','cne-plan-v1','cne-live-v1','cne-nuvol-v1','cne-piscina-vist','cne-conv-v1'];
 const VELLES=['cne-piscina-v1'];
 const llegeix=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
 const escriu=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){console.warn('No s’ha pogut desar '+k,e);return false}};
 const treu=k=>{try{localStorage.removeItem(k)}catch{}};
 const compte=()=>llegeix(AUTH)?.user?.id||null;
 const meta=()=>llegeix(META)||{};
 const vell=(m,d)=>Math.abs(Date.now()-(m.ok||0))>d*864e5;
 // Mòbils que ja estaven connectats abans d'aquesta versió: les dades són del compte que hi ha obert.
 {const u=compte();if(u&&llegeix(SYNC)?.on&&!meta().de)escriu(META,{de:u,ok:Date.now()})}
 // Es decideix un sol cop en carregar: obrir o tancar el compte torna a carregar l'app, i així no queda res a la memòria.
 const motiu=(()=>{const u=compte(),m=meta();if(!u||!llegeix(SYNC)?.on)return 'sense';if(m.de!==u)return 'altre';if(vell(m,DIES.piscina))return 'caducat';return ''})();
 let tancada=!!motiu,consultaFora=false;
 const obert=()=>!tancada;
 const get=k=>tancada?null:llegeix(k);
 const set=(k,v)=>{if(tancada)return false;if(!CONSULTA.includes(k)&&!meta().brut)escriu(META,{...meta(),brut:1});return escriu(k,v)};
 // NUVOL ho diu quan tot el que hi ha al mòbil ja és al servidor.
 const net=()=>{const m=meta();if(!tancada&&m.brut){delete m.brut;escriu(META,m)}};
 const hiHaDades=()=>CLAUS.some(k=>localStorage.getItem(k)!=null);
 const treuL=(l,pre='')=>{for(const k of l)treu(pre+k)};
 const treuPdf=()=>{try{caches.delete(PDF).catch(()=>{})}catch{}};
 // Es mira en obrir l'app i cada vegada que es torna a mirar.
 function caduca(){const m=meta();
  if(motiu!=='sense'&&m.de&&vell(m,DIES.consulta)&&CONSULTA.some(k=>localStorage.getItem(k)!=null)){treuL(CONSULTA);treuPdf();consultaFora=true}
  if(motiu==='caducat'&&!m.brut){treuL(CLAUS);treuPdf()}
  // Dades apartades d'un compte que ja no fa servir aquest mòbil.
  for(const[u,x]of Object.entries(m.apart||{}))if(vell(x,DIES.consulta)){treuL(CONSULTA,APART+u+'|');if(!x.brut&&vell(x,DIES.piscina)){treuL(CLAUS,APART+u+'|');const n=meta();delete n.apart[u];escriu(META,n)}}}
 caduca();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(!tancada&&vell(meta(),DIES.piscina)&&!llegeix('cne-live-v1')?.cur)return recarrega();if(!tancada&&vell(meta(),DIES.consulta)&&CONSULTA.some(k=>localStorage.getItem(k)!=null))recarrega()});
 const recarrega=()=>{tancada=true;location.reload()};
 // Primer es tanca: si una baixada encara estava en marxa, en acabar ja no pot tornar a escriure res.
 async function esborra(){tancada=true;for(const k of [...CLAUS,...VELLES])treu(k);treu(META);try{await caches.delete(PDF)}catch{}}
 // Després d'entrar amb correu i contrasenya i comprovar que és entrenador.
 function obre(uid){const m=meta();
  if(m.de&&m.de!==uid){for(const k of CLAUS){const v=localStorage.getItem(k);if(v!=null){try{localStorage.setItem(APART+m.de+'|'+k,v)}catch(e){console.warn(e);return false}treu(k)}}treuPdf()}
  for(const k of CLAUS){const q=APART+uid+'|'+k,v=localStorage.getItem(q);if(v!=null){if(localStorage.getItem(k)==null)localStorage.setItem(k,v);treu(q)}}
  const apart={...m.apart};if(m.de&&m.de!==uid)apart[m.de]={ok:m.ok||0,...(m.brut?{brut:1}:{})};const meu=m.de===uid?m.brut:apart[uid]?.brut;delete apart[uid];
  escriu(META,{de:uid,ok:Date.now(),apart,...(meu?{brut:1}:{})});return true}
 const confirma=()=>{const m=meta();if(m.de===compte())escriu(META,{...m,ok:Date.now()})};
 // El servidor diu que aquest compte ja no és d'entrenador: no hi pot quedar cap dada.
 async function revoca(){tancada=true;await esborra();treu(AUTH);escriu(SYNC,{on:false});try{sessionStorage.setItem('cne-avis','Aquest compte ja no té accés d’entrenador. S’han esborrat les dades del club d’aquest mòbil.')}catch{}location.reload()}
 // Si en una altra pestanya s'entra o se surt, aquesta també es torna a carregar.
 addEventListener('storage',e=>{if((e.key===META&&llegeix(META)?.de!==JSON.parse(e.oldValue||'{}').de)||(e.key===AUTH&&!e.newValue&&!tancada))recarrega()});
 return{obert,motiu,get,set,obre,net,confirma,revoca,esborra,recarrega,hiHaDades,compte,CLAUS,DIES,get consultaFora(){return consultaFora},get brut(){return !!meta().brut}}})();
// Targeta per a les pantalles que necessiten el compte.
const entraHTML=(que='les dades del club')=>BOVEDA.obert()?BOVEDA.consultaFora&&!PRIVAT.resultats?`<section class="card"><p class="small" style="margin:0" role="status">Fa més de ${BOVEDA.DIES.consulta} dies que aquest mòbil no comprova el teu compte. S’hi han esborrat els resultats, les sèries i les convocatòries. Tornaran sols quan hi hagi connexió.</p></section>`:'':`<section class="card alert"><h3>Entra per veure ${que}</h3><p style="margin:0 0 10px">${{caducat:`Fa més de ${BOVEDA.DIES.piscina} dies que aquest mòbil no comprova el teu compte. Quan hi hagi connexió es tornarà a obrir sol. ${BOVEDA.brut?'El que encara no s’havia enviat segueix desat, però bloquejat.':'Tot és al servidor: aquí s’ha esborrat.'}`,altre:'Les dades d’aquest mòbil són d’un altre compte.'}[BOVEDA.motiu]||'Les dades dels nedadors són privades. Entra amb el teu compte d’entrenador i quedaran en aquest mòbil per quan no hi hagi cobertura.'}</p><button class="btn" data-entra style="width:100%">Entra</button></section>`;
