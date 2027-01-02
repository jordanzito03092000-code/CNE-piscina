// Quines competicions i proves accepta el servidor quan un nedador diu què li agradaria nedar (comp_calendari, nedadors/concurrencia.sql).
// Surt del calendari públic de la federació: cap nedador. L'envia l'app dels entrenadors quan canvia.
(function(root){
 const ahir=s=>new Date(Date.parse(s+'T12:00:00Z')-864e5).toISOString().slice(0,10);
 // El mateix termini que diu la pantalla: el tancament d'inscripcions o, si no se sap, el dia abans.
 const files=(F,avui)=>(F?.events||[]).map(e=>({ev:e.id,fins:e.deadline?.close||ahir(e.start),proves:[...new Set((e.program?.events||[]).filter(v=>!v.relay).map(v=>v.dist+'|'+(v.stroke||v.name)))].sort()}))
  .filter(r=>r.proves.length&&r.fins>=avui).sort((a,b)=>a.ev<b.ev?-1:1);
 const api={files};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CALPROVES=api;
})(typeof self!=='undefined'?self:this);
