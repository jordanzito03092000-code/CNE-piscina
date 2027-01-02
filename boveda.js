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
 const DIES_SENSE_XARXA=7;
 const CLAUS=['cne-app-priv-v1','cne-privat-v1','cne-assist-v1','cne-plan-v1','cne-live-v1','cne-nuvol-v1','cne-piscina-vist','cne-conv-v1'];
 const VELLES=['cne-piscina-v1'];
 const llegeix=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
 const escriu=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){console.warn('No s’ha pogut desar '+k,e);return false}};
 const treu=k=>{try{localStorage.removeItem(k)}catch{}};
 const compte=()=>llegeix(AUTH)?.user?.id||null;
 const meta=()=>llegeix(META)||{};
 // Mòbils que ja estaven connectats abans d'aquesta versió: les dades són del compte que hi ha obert.
 {const u=compte();if(u&&llegeix(SYNC)?.on&&!meta().de)escriu(META,{de:u,ok:Date.now()})}
 // Es decideix un sol cop en carregar: obrir o tancar el compte torna a carregar l'app, i així no queda res a la memòria.
 const motiu=(()=>{const u=compte(),m=meta();if(!u||!llegeix(SYNC)?.on)return 'sense';if(m.de!==u)return 'altre';if(Date.now()-(m.ok||0)>DIES_SENSE_XARXA*864e5)return 'caducat';return ''})();
 let tancada=!!motiu;
 const obert=()=>!tancada;
 const get=k=>tancada?null:llegeix(k);
 const set=(k,v)=>tancada?false:escriu(k,v);
 const hiHaDades=()=>CLAUS.some(k=>localStorage.getItem(k)!=null);
 const recarrega=()=>{tancada=true;location.reload()};
 // Primer es tanca: si una baixada encara estava en marxa, en acabar ja no pot tornar a escriure res.
 async function esborra(){tancada=true;for(const k of [...CLAUS,...VELLES])treu(k);treu(META);try{await caches.delete(PDF)}catch{}}
 // Després d'entrar amb correu i contrasenya i comprovar que és entrenador.
 function obre(uid){const m=meta();
  if(m.de&&m.de!==uid){for(const k of CLAUS){const v=localStorage.getItem(k);if(v!=null){try{localStorage.setItem(APART+m.de+'|'+k,v)}catch(e){console.warn(e);return false}treu(k)}}try{caches.delete(PDF)}catch{}}
  for(const k of CLAUS){const q=APART+uid+'|'+k,v=localStorage.getItem(q);if(v!=null){if(localStorage.getItem(k)==null)localStorage.setItem(k,v);treu(q)}}
  escriu(META,{de:uid,ok:Date.now()});return true}
 const confirma=()=>{const m=meta();if(m.de===compte())escriu(META,{...m,ok:Date.now()})};
 // El servidor diu que aquest compte ja no és d'entrenador: no hi pot quedar cap dada.
 async function revoca(){tancada=true;await esborra();treu(AUTH);escriu(SYNC,{on:false});try{sessionStorage.setItem('cne-avis','Aquest compte ja no té accés d’entrenador. S’han esborrat les dades del club d’aquest mòbil.')}catch{}location.reload()}
 // Si en una altra pestanya s'entra o se surt, aquesta també es torna a carregar.
 addEventListener('storage',e=>{if((e.key===META&&llegeix(META)?.de!==JSON.parse(e.oldValue||'{}').de)||(e.key===AUTH&&!e.newValue&&!tancada))recarrega()});
 return{obert,motiu,get,set,obre,confirma,revoca,esborra,recarrega,hiHaDades,compte,CLAUS,DIES_SENSE_XARXA}})();
// Targeta per a les pantalles que necessiten el compte.
const entraHTML=(que='les dades del club')=>BOVEDA.obert()?'':`<section class="card alert"><h3>Entra per veure ${que}</h3><p style="margin:0 0 10px">${{caducat:`Fa més de ${BOVEDA.DIES_SENSE_XARXA} dies que aquest mòbil no comprova el teu compte. Torna a entrar quan tinguis connexió. No s’ha perdut res.`,altre:'Les dades d’aquest mòbil són d’un altre compte.'}[BOVEDA.motiu]||'Les dades dels nedadors són privades. Entra amb el teu compte d’entrenador i quedaran en aquest mòbil per quan no hi hagi cobertura.'}</p><button class="btn" data-entra style="width:100%">Entra</button></section>`;
