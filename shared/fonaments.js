// Quins criteris fa servir una proposta: els que han signat Nereu i l'entrenador, els que encara falten i les regles de Nereu que s'hi apliquen. Surt del registre (criteris.js). Provat a scripts/test-fonaments.cjs.
(function(root){
 const nod=typeof module!=='undefined'&&module.exports,C=nod?require('./criteris.js'):root.CRITERIS;
 const RIT=['AEL','AEM','AEI','VO2','RP','MRP'],CURT={'zones.factors':'El ritme de cada zona','zones.curtes':'El ritme de les repeticions curtes d’aeròbic','sessio.recuperacio':'El descans entre repeticions','sessio.velocitat':'El descans en velocitat pura','sessio.metres_minut':'Els metres: surten dels metres per minut que s’estimen per categoria. Compara-ho amb el vostre grup','sessio.temps':'Els minuts d’explicacions, canvis i sortides','pla.progressio':'Com pugen i baixen els metres dins del cicle','pla.zones':'El repartiment de zones previst per al dia'};
 // x: {zones:{zona:metres}|null, fis:bool, mpm: metres per minut posats per l'entrenador, pr: hi ha una competició amb lletra, ot: objectiu tècnic, af: afinament}
 function de(x){const z=Object.entries(x.zones||{}).filter(([,m])=>m>0).map(([k])=>k),aig=!!x.zones,ids=[...new Set([...(z.some(k=>RIT.includes(k))?['zones.factors','sessio.recuperacio']:[]),...(z.some(k=>['AEL','AEM','AEI'].includes(k))?['zones.curtes']:[]),...(z.includes('VEL')?['sessio.velocitat']:[]),...(aig?[...(x.mpm?[]:['sessio.metres_minut']),'sessio.temps','pla.progressio','pla.zones']:[])])];
  const q=id=>({id,t:CURT[id]}),ok=ids.filter(id=>C.estat(id)==='validat').map(q),no=ids.filter(id=>C.estat(id)!=='validat').map(q);
  if(aig)no.push({id:'ordre',t:'L’estructura de les sèries i l’ordre de les propostes'});if(x.fis)no.push({id:'dosi',t:'Les quantitats del físic i quin físic acompanya cada aigua'});no.push({id:'aca',t:'Les fitxes de l’Acadèmia, les adaptacions i els criteris per aturar'});
  const re=[x.pr&&'La lletra A, B o C no canvia metres, sessions ni afinament.',x.af&&'L’afinament el decideix l’entrenador. Sense percentatges ni durades de sèrie.',x.ot&&'Un error tècnic no demostra cap mancança física.','Una sessió no demostra cap adaptació: s’observa.','Els metres perduts no es recuperen afegint-ne un altre dia.'].filter(Boolean);
  return{ok,no,re}}
 const api={de};if(nod)module.exports=api;else root.FONAMENTS=api;
})(typeof self!=='undefined'?self:this);
