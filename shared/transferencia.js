// De l'exercici en sec a l'evolució a l'aigua: què es miraria i com es compararia. Només per a l'entrenador, a CNE Piscina.
// PROPOSTA de Claude, pendent de Nereu i de l'entrenador responsable. No desa cap observació: el seguiment real demana el permís del club i de les famílies.
// Comparar dues observacions no diu mai per què han canviat. Si falta una condició, no es pot valorar; si n'hi ha una de diferent, es diu quina.
(function(root){
 // id: destí del visor en 3D. mes: 't' temps en segons, 'o' observació amb paraules.
 const L=[
  {id:'sortida',ex:'Exercicis de força de cames',c:'Producció de força de les extremitats inferiors',h:'Sortida',w:'La mateixa sortida, amb senyal i descansant del tot',i:'Temps als 5 i als 10 metres',mes:'t',limit:'El temps també depèn de la reacció, de l\'entrada i de l\'ondulació.'},
  {id:'crol',ex:'Mobilitat i control escapular',c:'Pujar el braç amb l\'omòplat que l\'acompanya',h:'Entrada de crol',w:'Crol tranquil, vist de cara i des de dalt',i:'Alineació de la mà amb l\'espatlla en el moment d\'entrar',mes:'o',limit:'L\'alçada del colze o la mà entrant recta no diuen, soles, si l\'agafada és bona.'},
  {id:'superficie',ex:'Exercicis de core',c:'Mantenir el tronc sense arquejar-lo',h:'Fletxa',w:'Impuls a la paret i lliscament, sense batuda',i:'Alineació després de l\'impuls',mes:'o',limit:'La fondària i la força de l\'impuls també la canvien.'},
  {id:'ondulacio',ex:'Mobilitat de turmells',c:'Allargar el peu sense forçar-lo',h:'Batuda',w:'Batuda amb la mateixa posició i el mateix material',i:'Control, continuïtat i orientació dels peus',mes:'o',limit:'Tenir més mobilitat no vol dir batre millor.'},
  {id:'ondulacio-vertical',ex:'Ondulació vertical, amb l\'entrenador',c:'Fer passar l\'ona del tronc als peus',h:'Papallona i ondulació sota l\'aigua',w:'Ondulació horitzontal curta, amb aire de sobres',i:'Continuïtat de l\'ona horitzontal',mes:'o',limit:'Cap estudi que coneguem demostra que passi del vertical a l\'horitzontal.'}];
 const COND=[['tasca','la tasca'],['piscina','la piscina'],['material','el material'],['moment','el moment de la sessió'],['metode','com es mesura'],['qui','qui ho mira']],ESC=['No es veu','A vegades','Gairebé sempre'];
 const CAUSA='Encara que millori, no diu per què: també hi compten créixer, entrenar a l\'aigua, el descans i la pràctica de la mateixa prova.';
 const mig=l=>{const s=[...l].sort((a,b)=>a-b),n=s.length;return n%2?s[n>>1]:(s[n/2-1]+s[n/2])/2},coma=(v,d=2)=>v.toFixed(d).replace('.',',');
 // a i b: {d:'2027-01-10', cond:{tasca:'…',…}, v:[…]}. Torna {ok, falten, canvien, txt, causa}.
 function compara(a,b,mes){const buit=x=>x==null||x==='',falten=COND.filter(([k])=>buit(a?.cond?.[k])||buit(b?.cond?.[k])).map(c=>c[1]),vals=x=>Array.isArray(x?.v)?x.v.filter(Number.isFinite):[],va=vals(a),vb=vals(b);
  if(!va.length||!vb.length)return{ok:false,falten,canvien:[],txt:'No es pot valorar: falta una de les dues observacions.',causa:CAUSA};
  if(falten.length)return{ok:false,falten,canvien:[],txt:`No es pot valorar: falta saber ${falten.join(', ')}.`,causa:CAUSA};
  const canvien=COND.filter(([k])=>String(a.cond[k]).trim().toLowerCase()!==String(b.cond[k]).trim().toLowerCase()).map(c=>c[1]);if(canvien.length)return{ok:false,falten,canvien,txt:`No són comparables: ha canviat ${canvien.join(', ')}.`,causa:CAUSA};
  const x=mig(va),y=mig(vb),sol=va.length<2||vb.length<2?' Amb un sol intent, pot ser casualitat.':'';
  if(mes==='o')return{ok:true,falten,canvien,txt:(x===y?`Igual que abans: ${ESC[Math.round(y)].toLowerCase()}.`:`Abans, ${ESC[Math.round(x)].toLowerCase()}. Ara, ${ESC[Math.round(y)].toLowerCase()}.`)+sol,causa:CAUSA};
  const r=l=>Math.max(...l)-Math.min(...l),d=y-x,var_=Math.max(r(va),r(vb));return{ok:true,falten,canvien,d,txt:`Mediana: ${coma(x)} s abans i ${coma(y)} s ara (${d>0?'+':d<0?'−':''}${coma(Math.abs(d))} s).`+(var_&&Math.abs(d)<=var_?' La diferència no és més gran que la que hi ha entre els intents d\'un mateix dia.':'')+sol,causa:CAUSA}}
 // Exemple amb una persona inventada, per veure com es llegiria. No és cap dada real.
 const C0={tasca:'Sortida de 10 metres',piscina:'25 m',material:'Cap',moment:'Després d\'escalfar',metode:'Crono a mà',qui:'Entrenador A'};
 const DEMO=[{t:'Mateixes condicions',mes:'t',a:{d:'2027-01-12',cond:C0,v:[4.62,4.58,4.66]},b:{d:'2027-03-09',cond:C0,v:[4.49,4.55,4.51]}},{t:'Una condició diferent',mes:'t',a:{d:'2027-01-12',cond:C0,v:[4.62,4.58,4.66]},b:{d:'2027-03-09',cond:{...C0,metode:'Vídeo'},v:[4.4,4.43,4.41]}},{t:'Falta una dada',mes:'t',a:{d:'2027-01-12',cond:C0,v:[4.62,4.58]},b:{d:'2027-03-09',cond:{...C0,material:''},v:[4.5,4.52]}}];
 const api={L,COND,ESC,CAUSA,DEMO,mig,coma,compara};
 if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
 root.TRANSFERENCIA=api;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),dia=d=>d.split('-').reverse().join('/');let dl;
 function obre(id){if(!dl){dl=document.createElement('dialog');dl.className='va';dl.id='transfer';document.body.append(dl);dl.addEventListener('click',e=>{if(e.target.closest('[data-tx]'))dl.close()})}
  const l=[...L].sort((a,b)=>(b.id===id)-(a.id===id));
  dl.innerHTML=`<div class="va-c"><h2>De l'exercici a l'aigua</h2><button type="button" class="va-x" data-tx aria-label="Tanca">✕</button></div><p>Un exercici treballa una capacitat. Si ajuda a nedar, s'ha de veure a l'aigua, mirant el mateix abans i després.</p><p class="va-n"><b>Proposta pendent de validar.</b> Aquí no es desa cap dada de cap nedador.</p>
  ${l.map(x=>`<details${x===l[0]?' open':''}><summary>${esc(x.h)}</summary><ol class="va-l"><li><b>Exercici</b>${esc(x.ex)}</li><li><b>Capacitat</b>${esc(x.c)}</li><li><b>Habilitat</b>${esc(x.h)}</li><li><b>Tasca a l'aigua</b>${esc(x.w)}</li><li><b>Què s'observa</b>${esc(x.i)}</li><li><b>Evolució de cadascú</b>${x.mes==='t'?'El mateix temps, mesurat igual, abans i després':`Abans i després, amb tres paraules: ${ESC.map(t=>t.toLowerCase()).join(', ')}`}</li></ol><p class="va-n">${esc(x.limit)}</p><button type="button" class="ghost" data-aigua="${x.id}">Mira el moviment en 3D</button></details>`).join('')}
  <h3>Quan es poden comparar dues observacions?</h3><p>Quan són iguals ${COND.map(c=>c[1]).join(', ')}.</p><p class="va-n">Exemple amb una persona inventada:</p>${DEMO.map(x=>{const r=compara(x.a,x.b,x.mes);return`<div class="tx-d${r.ok?'':' no'}"><b>${esc(x.t)}</b><span>${dia(x.a.d)}: ${x.a.v.map(v=>coma(v)).join(' · ')} s</span><span>${dia(x.b.d)}: ${x.b.v.map(v=>coma(v)).join(' · ')} s</span><p>${esc(r.txt)}</p></div>`}).join('')}<p class="avis-tx">${esc(CAUSA)}</p>`;dl.showModal();dl.scrollTop=0}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-transfer]');if(b)obre(b.dataset.transfer)});
})(typeof self!=='undefined'?self:this);
