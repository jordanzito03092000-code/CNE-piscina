// De la capacitat que es treballa en sec a què es miraria a l'aigua. Prepara la connexió amb els controls de CNE Piscina, però encara no s'hi connecta: no llegeix cap marca i no calcula cap correlació.
// Font: dictamen de Nereu del 31/12/2026, punt 6. Una relació plausible no és una transferència demostrada, i dues dades que milloren alhora no demostren que l'una causi l'altra.
(function(root){
 // caps i habs: claus d'exercicis-bio.js. tipus: 'mesura' (cronòmetre) o 'observacio' (vídeo i criteri de l'entrenador, sense nota). fix: què ha de ser igual perquè dues preses es puguin comparar.
 // control: identificador del test de shared/control.js que la mesura. '' vol dir que encara no n'hi ha cap: s'haurà de definir abans de connectar-ho.
 const OBSERVABLES=[
  {id:'sortida-5-15',caps:['pot'],habs:['sortida.impuls'],t:'Temps de sortida fins als 5 i fins als 15 m',tipus:'mesura',u:'s',fix:['sortida','piscina','estil','fatiga'],control:''},
  {id:'viratge',caps:['fcam'],habs:['viratge.impuls'],t:'Temps d\'entrada i de sortida del viratge',tipus:'mesura',u:'s',fix:['distancies','estil','esforc','descans','piscina'],control:''},
  {id:'alineacio',caps:['tronc','post'],habs:['alineacio','posicio','fletxa'],t:'Alineació del cos nedant i en el lliscament',tipus:'observacio',fix:['camera','esforc','estil'],control:''},
  {id:'fletxa-recobrament',caps:['mobe'],habs:['fletxa','recobrament'],t:'Qualitat de la posició de fletxa i del recobrament',tipus:'observacio',fix:['camera','esforc','estil'],control:''},
  {id:'puntada',caps:['mobm','mobtu'],habs:['puntada'],t:'Coordinació i orientació de cuixes i peus en la puntada',tipus:'observacio',fix:['camera','esforc'],control:''},
  {id:'traccio-25',caps:['ftra'],habs:['traccio'],t:'Temps, braçades i tècnica en 25 m',tipus:'mesura',u:'s i braçades',fix:['esforc','descans','material','piscina','estil'],control:''}];
 const CONDICIONS={sortida:'la mateixa sortida',piscina:'la mateixa piscina',estil:'el mateix estil',fatiga:'el mateix moment de la sessió',distancies:'les mateixes distàncies d\'entrada i de sortida',esforc:'el mateix esforç demanat',descans:'el mateix descans',camera:'la càmera al mateix lloc',material:'el mateix material'};
 const AVIS='Que el treball en sec i això millorin alhora no demostra que l\'un hagi causat l\'altre.';
 const de=cap=>OBSERVABLES.filter(o=>o.caps.includes(cap));
 // Dues preses només es comparen si consten totes les condicions i són iguals. Torna què ho impedeix.
 const difer=(o,a,b)=>o.fix.filter(k=>a?.[k]==null||b?.[k]==null||a[k]!==b[k]).map(k=>a?.[k]==null||b?.[k]==null?`no consta ${CONDICIONS[k]}`:`no és ${CONDICIONS[k]}`);
 const T={OBSERVABLES,CONDICIONS,AVIS,de,difer};if(typeof module!=='undefined')module.exports=T;else root.TRANSFER_SEC=T;
})(typeof self!=='undefined'?self:this);
