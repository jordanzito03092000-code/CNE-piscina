// Referències de volum de cada grup. Dues coses que no es barregen:
//  · límit logístic: els metres que hi caben amb els minuts que hi ha. És horari, no diu què convé.
//  · recomanació de l'entrenador: fins on vol arribar de feina intensa amb aquest grup, i per què. Sense configurar, no n'hi ha cap.
// Cap de les dues és un topall fisiològic, i l'edat sola no en posa cap (dictamen de Nereu del 2/1/2027).
(function(root){
 const CR=typeof module!=='undefined'&&module.exports?require('./criteris.js'):root.CRITERIS,RIT=CR.v('sessio.metres_minut'),PART=CR.v('sessio.partida');
 const Z=['AEI','VO2','RP','VEL'];
 const CAMPS={tec:['Nivell tècnic',{1:'En construcció',2:'Estable',3:'Aguanta la fatiga'}],exp:['Experiència entrenant',{1:'Primer any',2:'Uns anys',3:'Molts anys'}],tol:['Com toleren la feina',{1:'Els costa',2:'Bé',3:'Molt bé'}]};
 // c: {nv,min,rf}. Metres per minut que fa servir el grup, comptant descansos; si no s'ha dit, una estimació per categoria.
 const mpm=c=>c.rf?.mpm||RIT[c.nv],caben=c=>c.min*mpm(c),sostre=(c,z)=>c.rf?.top?.[z]||0;
 // Els números de partida de l'app, només si l'entrenador els demana. 0 = no n'hi ha.
 const partida=nv=>Object.fromEntries(Z.filter(z=>PART[z]?.[nv]).map(z=>[z,PART[z][nv]]));
 // zm: metres nedats per zona. Torna {ok,t}. Sense referència, a petits i alevins es demana una mirada abans de donar-ho per bo: no és una prohibició.
 function mira(c,zm){const pas=Z.filter(z=>sostre(c,z)&&zm[z]>sostre(c,z)),nom=z=>z==='VO2'?'VO₂':z;
  if(pas.length)return{ok:false,t:pas.map(z=>`${zm[z]} m de ${nom(z)}, i la teva referència per al grup és ${sostre(c,z)}`).join('; ')};
  const mirar=Z.filter(z=>zm[z]&&!sostre(c,z)&&(c.nv<2&&z!=='VEL'||c.nv===2&&z==='VO2'));
  if(mirar.length)return{ok:false,t:`Hi ha ${mirar.map(z=>`${zm[z]} m de ${nom(z)}`).join(' i ')} i el grup encara no hi té cap referència. Decideix si encaixa amb el seu nivell i la seva experiència`};
  return{ok:true,t:Z.some(z=>sostre(c,z))?'Dins de les referències que has posat per al grup':'El grup no té referències de feina intensa'}}
 const api={Z,CAMPS,mpm,caben,sostre,partida,mira};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.REFERENCIES=api;
})(typeof self!=='undefined'?self:this);
