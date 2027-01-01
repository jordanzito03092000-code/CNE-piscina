// Les vuit validacions d'una animació, cada una pel seu compte. Que un moviment sigui fidel no valida la dosi, ni el permís, ni la transferència, i al revés.
// Una firma val per a una animació, una validació i una petjada del fitxer 3D. Si el dibuix canvia, la petjada ja no coincideix i torna a sortir pendent.
// Les comprovacions del dibuix (DIBUIX, a vuit-dades.js) les fa el programa: diuen si el model toca on ha de tocar. No validen cap moviment.
(function(root){
 const N='nereu',E='entrenador';
 const V=[
  {k:'anatomia',t:'Fidelitat anatòmica',q:'Les articulacions es mouen dins d\'un recorregut possible i el cos no es deforma?',qui:[N]},
  {k:'biomecanica',t:'Coherència biomecànica',q:'Els suports, l\'equilibri i l\'ordre dels segments tenen sentit per a aquest moviment?',qui:[N]},
  {k:'reglament',t:'Correcció reglamentària',q:'El que es veu es pot fer en competició?',qui:[N],aigua:true},
  {k:'pedagogia',t:'Qualitat pedagògica',q:'Un nedador que només mira l\'animació i la consigna entén què ha de fer?',qui:[N,E]},
  {k:'evidencia',t:'Evidència disponible',q:'El que s\'afirma té una font, i el text no diu més que la font?',qui:[N]},
  {k:'seguretat',t:'Seguretat',q:'El risc, els requisits i quan parar estan ben dits per a qui ho veurà?',qui:[N,E]},
  {k:'transferencia',t:'Transferència potencial',q:'La relació amb l\'aigua és raonable i es presenta com a hipòtesi?',qui:[N]},
  {k:'practica',t:'Validació pràctica',q:'Ho has vist fer a nedadors teus i l\'animació hi correspon?',qui:[E]}];
 const APART='La dosi, els permisos i la prescripció es validen a part. Cap d\'aquestes vuit no autoritza a fer l\'exercici.';
 // Només creix. {quan:'2027-01-15',qui:'nereu'|'entrenador',id:'esquat',k:'anatomia',h:petjada,ok:true|false,nota}
 const FIRMES=[];
 const DE={nereu:'Nereu',entrenador:'l\'entrenador'},TIPUS={f:'Suport fix',t:'Transferència de pes',c:'Canvi de suports',d:'Desplaçament',v:'Vol i recepció'};
 const D=()=>root.VUIT_DADES||(typeof require==='function'?require('./vuit-dades.js'):{DIBUIX:{},PETJADES:{}});
 const enAigua=id=>/^(estil|hab)-/.test(id);
 // Per què una validació no toca. Les cinc bàsiques són a l'aigua, no en sec: ensenyen una part d'un gest, i una part sola no es neda en competició.
 const PER_QUE_NO=id=>/^tec-/.test(id)?'No escau: és un exercici tècnic d\'entrenament. No es neda en competició':/^aigua-/.test(id)?'No escau: és una habilitat bàsica a l\'aigua, per aprendre. Ensenya una part del gest, no una prova. El reglament es revisa a l\'estil o a l\'habilitat sencera':'No escau: és un exercici en sec';
 function estat(id,F=FIRMES){const h=D().PETJADES[id];return V.map(v=>{if(v.aigua&&!enAigua(id))return{...v,e:'no',txt:PER_QUE_NO(id)};
  const ult=q=>F.filter(f=>f.id===id&&f.k===v.k&&f.qui===q).pop(),l=v.qui.map(q=>[q,ult(q)]),mal=l.find(([,f])=>f&&f.h===h&&!f.ok);if(mal)return{...v,e:'corregir',txt:'S\'ha de corregir'+(mal[1].nota?': '+mal[1].nota:'')};
  const falta=l.filter(([,f])=>!(f&&f.ok&&f.h===h));if(!falta.length&&h)return{...v,e:'fet',txt:'Validat'};
  return{...v,e:'pendent',txt:`Pendent de ${falta.map(([q])=>DE[q]).join(' i de ')}`+(falta.some(([,f])=>f&&f.h!==h)?'. El dibuix ha canviat des de l\'última revisió':'')}})}
 const validada=(id,F)=>estat(id,F).every(x=>x.e==='fet'||x.e==='no');
 // Què ha comprovat el programa, en paraules.
 function dibuix(id){const d=D().DIBUIX[id];if(!d)return null;const[t,terra,der,piv,cm,quiet,ajuda,per]=d,o=[];
  o.push(`${[...t].map((x,i)=>i?TIPUS[x].toLowerCase():TIPUS[x]).join(', ')}.`);o.push(terra>3?`Entra ${terra} mm a terra.`:'Toca el terra sense entrar-hi més de 3 mm.');
  if(piv)o.push(`El suport gira ${piv} graus al mateix lloc.`);if(der)o.push(`Un punt de contacte es mou ${der} mm${per?': '+per:''}.`);
  if(cm)o.push(`El centre de masses estimat surt de la base${ajuda?`, amb suport de ${ajuda.split('+').join(' i ')}`:quiet?', amb el cos estirat a terra':' mentre el cos es mou'}. No és un error per si sol.`);return o}
 const api={V,FIRMES,TIPUS,APART,estat,validada,dibuix,enAigua};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VUIT=api;
})(typeof window!=='undefined'?window:globalThis);
