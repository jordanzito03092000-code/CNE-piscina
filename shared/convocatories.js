// Només una convocatòria publicada pot sortir com a competició del nedador. El calendari general es mostra a part.
(function(root){
 const actives=(rows,td)=>(rows||[]).filter(r=>['prevista','confirmada'].includes(r.estat)&&r.end_date>=td)
   .sort((a,b)=>a.date.localeCompare(b.date)||a.ev.localeCompare(b.ev));
 // La clau del PDF anual és estable quan es publica després la mateixa competició al web.
 // Només es relacionen els dos identificadors si la correspondència és única en tots dos sentits.
 const clau=(ev,snapshot,match)=>{
  const E=snapshot?.events||[],R=snapshot?.calendar?.rows||[],e=E.find(x=>x.id===ev);
  if(!e||!match)return ev;const l=R.filter(r=>match(r,e));
  return l.length===1&&E.filter(x=>match(l[0],x)).length===1?l[0].id:ev;
 };
 const calendari=(rows,plans,series,td,key=x=>x)=>actives(rows,td).map(r=>{
  const p=(plans||[]).find(p=>key(p.ev)===key(r.ev)),d=(series||[]).find(d=>key(d.ev)===key(r.ev));
  return {id:r.ev,title:r.title,date:r.date,end:r.end_date,city:r.city||'',estat:r.estat,hora:r.hora||'',notes:r.notes||'',
   imp:p?.imp,dub:p?.dub,ini:p?.ini,planned:(p?.events||[]).map(e=>e.name),
   rows:(d?.rows||[]).map(e=>({name:e.name||'Prova '+e.n,heat:e.heat,lane:e.lane,entry:e.entry}))};
 });
  // El calendari general, sense les que ja són al personal: ni les convocades ni les descartades.
 const general=(llista,rows,key=x=>x)=>{const jo=new Set((rows||[]).map(r=>key(r.ev)));return(llista||[]).filter(c=>!jo.has(key(c.id)))};
 const api={actives,calendari,clau,general};
 if(typeof module!=='undefined')module.exports=api;else root.CONVOCATORIES=api;
})(globalThis);
