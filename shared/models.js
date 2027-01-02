// Maneres d'ordenar un macrocicle, per comparar-les. Càlculs purs, provats a scripts/test-models.cjs.
// Cap és la bona i cap no s'aplica sola. Diu què hi va a favor i en contra amb el que se sap del pla, i què falta saber. No toca metres, sessions ni afinament.
// Textos i repartiment de capacitats: proposta de Claude, pendent de Nereu i de l'entrenador responsable. Fitxa: pla|models.
(function(root){
 const nod=typeof module!=='undefined'&&module.exports,D=nod?require('./direccio.js'):root.DIRECCIO;
 // f: què es desenvolupa i què es manté al principi, al mig i al final del macrocicle.
 const M={
  gradual:{com:'Del que és més general al que s’assembla més a la prova.',f:[[['aer','efi'],['vel','svi','for']],[['sos','svi'],['aer','vel','for']],[['rit','svi'],['vel','efi']]],va:['Una competició principal i temps per arribar-hi.'],ull:'Si la velocitat desapareix al principi, costa recuperar-la. Per això es manté.'},
  inversa:{com:'Comença per la qualitat amb pocs metres i els va allargant.',f:[[['vel','efi'],['for','svi']],[['rit','svi'],['vel','aer']],[['rit','sos'],['vel','efi']]],va:['Grups amb poques hores d’aigua.','Proves curtes.'],ull:'Demana tècnica estable a velocitat alta des del primer dia.'},
  blocs:{com:'Poques prioritats alhora, molt concentrades, una darrere l’altra.',f:[[['aer'],['vel','efi']],[['sos'],['vel','svi']],[['rit'],['vel','svi']]],va:['Nedadors amb anys d’entrenament i competicions separades.'],ull:'El que no es treballa es pot perdre. Amb poca experiència, concentrar tant té menys sentit.'},
  ondulant:{com:'Les mateixes capacitats tot el temps i canvia l’accent cada setmana.',f:[[['aer','vel'],['efi','svi','rit']],[['rit','aer'],['vel','efi','svi']],[['rit','vel'],['aer','svi','efi']]],va:['Competicions seguides.','Setmanes irregulars.'],ull:'Sense un accent clar cada setmana, acaba sent una mica de tot.'},
  mixt:{com:'Una part comuna per a tothom i una d’específica segons cadascú.',f:[[['aer','svi'],['vel','efi']],[['rit','svi'],['aer','vel','for']],[['rit','svi'],['vel','efi']]],va:['Edats i proves molt diferents al mateix grup.'],ull:'La part específica s’ha d’escriure. Si no, tothom fa la comuna.'},
  habilitats:{com:'Mana el que han d’aprendre. La càrrega hi va al darrere.',f:[[['efi','svi'],['aer']],[['svi','efi'],['aer','vel']],[['efi','svi'],['rit']]],va:['Nedadors que encara construeixen els quatre estils.'],ull:'Cal dir com sabràs que ho han après, no només que ho han practicat.'}};
 const MIN=(nod?require('./criteris.js'):root.CRITERIS).v('models.setmanes');
 // x: {setm, comps (amb A o B dins del macrocicle), dies (per setmana), edats:[anys], exp: 1..3 o null, tec: 1..3 o null}. null = no se sap.
 function compara(x){const falta=[x.exp==null&&'l’experiència del grup',x.tec==null&&'el nivell tècnic del grup',!x.comps&&'quina competició orienta el macrocicle'].filter(Boolean),petits=x.edats.length&&Math.max(...x.edats)<=12,barreja=x.edats.length&&Math.max(...x.edats)-Math.min(...x.edats)>=5;
  const fets={gradual:[x.setm>=MIN.llarg&&x.comps===1&&['+',`Hi ha ${x.setm} setmanes i una competició principal.`],x.setm<MIN.curt&&['-',`Amb ${x.setm} setmanes, cada part queda molt curta.`],x.comps>2&&['-',`Hi ha ${x.comps} competicions A o B pel mig.`]],
   inversa:[x.dies&&x.dies<=3&&['+',`El grup entrena ${x.dies} dies per setmana.`],x.tec===1&&['-','Has dit que la tècnica encara està en construcció.']],
   blocs:[x.exp===3&&['+','Has dit que fa molts anys que entrenen.'],(petits||x.exp===1)&&['-',petits?'El grup és d’alevins o més petits.':'Has dit que és el primer any que entrenen.'],x.comps>2&&['-',`Hi ha ${x.comps} competicions A o B: poc espai entre blocs.`]],
   ondulant:[x.comps>2&&['+',`Hi ha ${x.comps} competicions A o B en ${x.setm} setmanes.`]],
   mixt:[barreja&&['+',`Hi ha ${Math.max(...x.edats)-Math.min(...x.edats)} anys entre el més petit i el més gran.`]],
   habilitats:[petits&&['+','El grup és d’alevins o més petits.'],x.tec===1&&['+','Has dit que la tècnica encara està en construcció.'],x.tec===3&&['-','Has dit que la tècnica ja aguanta la fatiga.']]};
  return{falta,l:Object.entries(M).map(([k,q])=>({k,n:D.MOD[k],com:q.com,va:q.va,ull:q.ull,mes:fets[k].filter(y=>y&&y[0]==='+').map(y=>y[1]),menys:fets[k].filter(y=>y&&y[0]==='-').map(y=>y[1])}))}}
 // cicles: [{id,name,q}] d'un macrocicle, en ordre, sense els de transició. Diu com quedarien les capacitats de cada un. Un que ja en té no es toca.
 const fase=(i,n)=>n===1?1:Math.min(2,Math.floor(i*3/n)),te=q=>!!(q?.cap?.length||q?.man?.length||q?.ajo?.length);
 const esbos=(k,cicles)=>!M[k]?[]:cicles.map((c,i)=>{const[cap,man]=M[k].f[n2(i,cicles.length)];return{id:c.id,nom:c.name,cap,man,ja:te(c.q)}});
 const n2=(i,n)=>n===2?[0,2][i]:fase(i,n);
 const api={M,compara,esbos};if(nod)module.exports=api;else root.MODELS=api;
})(typeof self!=='undefined'?self:this);
