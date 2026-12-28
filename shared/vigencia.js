// Vigència del calendari de la FAN: què en sabem, de quan és i si cal comprovar-ho.
(function(root){
 const HORES=36;
 // est: fan-estat.js; viu: última lectura directa des d'aquest mòbil (ms) o null; ara: ms.
 function vigencia(est,viu,ara){const c=Date.parse(est?.consulta||'')||0,ult=Math.max(c,viu||0),h=(ara-ult)/36e5;
  // La lectura directa només porta el calendari; els terminis i les proves surten de les normatives, que es llegeixen al servidor.
  const norm=c&&(ara-c)/36e5<=HORES;
  if(!ult)return{n:'dubte',t:'No se sap de quan és aquest calendari. Comprova les dates a fan.ad.',ult:null};
  if(h>HORES)return{n:'vell',t:`Fa ${dies(h)} que no es pot llegir la web de la FAN. Són les últimes dades bones, però podrien haver canviat.`,ult};
  if(!norm)return{n:'dubte',t:`Les dates són d’avui, però fa ${c?dies((ara-c)/36e5):'temps'} que no es poden llegir les normatives. Comprova els terminis d’inscripció.`,ult};
  return{n:'ok',t:'Calendari al dia.',ult}}
 const dies=h=>h<48?`${Math.round(h)} hores`:`${Math.floor(h/24)} dies`;
 const D=s=>s?s.split('-').reverse().join('/'):'sense data';
 const frase=x=>({nova:`Nova, el ${D(x.ara)}`,treta:`Ja no surt al calendari (era el ${D(x.abans)})`,data:`Canvi de data: del ${D(x.abans)} al ${D(x.ara)}`,termini:x.ara?x.abans?`El termini d’inscripció passa del ${D(x.abans)} al ${D(x.ara)}`:`Termini d’inscripció: ${D(x.ara)}`:'Ja no consta el termini d’inscripció',proves:'Han canviat les proves de la normativa'})[x.c]||'';
 const clau=x=>[x.id,x.c,x.abans||'',x.ara||'',x.d].join('|');
 const api={vigencia,frase,clau,HORES};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VIGENCIA=api;
})(typeof self!=='undefined'?self:this);
