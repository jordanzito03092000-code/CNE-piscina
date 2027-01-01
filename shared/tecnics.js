// Exercicis tècnics a l'aigua que només es fan amb l'entrenador. S'afegeixen a un entrenament com a nota: no sumen metres ni minuts, i la quantitat l'escriu l'entrenador.
// Textos de Claude, pendents de Nereu i de l'entrenador responsable.
(function(root){
 const L=[{id:'ondulacio-vertical',nom:'Ondulacions verticals',tipus:'Exercici tècnic aquàtic, sempre amb l\'entrenador',
  vars:[['paret','Amb la paret'],['aletes','Amb aletes, com a material, si ho veus adequat'],['creuats','Braços creuats davant del pit'],['alcats','Braços mig alçats'],['fletxa','Fletxa, la més avançada']],
  obj:['Coordinar l\'ondulació de papallona i de sota l\'aigua.','Passar l\'ona del tronc al maluc, als genolls i als turmells.','Controlar el cos en fletxa.','Fer una batuda simètrica i fluida, que no surti només dels genolls.'],
  err:['Genolls massa doblegats','Cames de bicicleta','Una cama fa menys que l\'altra','Les cames es mouen sense una ondulació corporal coordinada','Lumbar massa arquejada'],
  seg:['Aigua fonda, amb tu al costat i la vora a prop.','Boca i nas sempre fora, per respirar lliurement. Si no ho pot mantenir, para i recupera un suport segur.','Sense llast, apnea, hiperventilació ni reptes de permanència.','Para si fa mal l\'esquena, si li costa respirar o si es cansa.'],
  trans:'Té relació amb papallona, sortides, viratges i ondulació sota l\'aigua. La transferència s\'ha de comprovar després, nedant en horitzontal.'}];
 const de=id=>L.find(x=>x.id===id),varT=(x,v)=>x.vars.find(q=>q[0]===v)?.[1]||x.vars[0][1];
 // El que arriba d'una sessió desada: només exercicis i maneres que existeixen, i el text curt.
 const neta=l=>(Array.isArray(l)?l:[]).filter(t=>t&&de(t.id)).map(t=>({id:t.id,v:de(t.id).vars.some(q=>q[0]===t.v)?t.v:de(t.id).vars[0][0],nota:String(t.nota??'').slice(0,160)}));
 const text=l=>neta(l).map(t=>`${de(t.id).nom} (${varT(de(t.id),t.v).toLowerCase()}): ${t.nota.trim()||'quantitat per decidir'}`);
 const api={L,de,varT,neta,text};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TECNICS=api;
})(typeof self!=='undefined'?self:this);
