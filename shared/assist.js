// Assistència: càlculs purs (sense pantalla ni xarxa). Provats a scripts/test-assist.cjs.
(function(root){
 const pad=n=>String(n).padStart(2,'0');
 const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
 const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
 const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return iso(d)};
 const wd=s=>(parse(s).getDay()+6)%7; // 0 = dilluns
 // L'horari guarda la data d'inici de cada versió: canviar-lo no toca els dies passats.
 const slotsOn=(g,day)=>{let r=null;for(const x of g.sched||[])if(x.from<=day&&(!r||x.from>=r.from))r=x;return r?r.slots:[]};
 const current=g=>(g.sched||[]).reduce((a,x)=>!a||x.from>=a.from?x:a,null)?.slots||[];
 const setSlots=(g,slots,today)=>{const s=(g.sched||[]).filter(x=>x.from<today);s.push({from:today,slots});return s};
 // Sessions entre dues dates: les de l'horari més les ja registrades (encara que l'horari hagi canviat aquell dia).
 function sessions(groups,recs,from,to){
  const out=[],byGD={};for(const r of Object.values(recs))(byGD[r.g+'|'+r.d]=byGD[r.g+'|'+r.d]||[]).push(r);
  for(const g of groups)for(let d=from;d<=to;d=addDays(d,1)){
   const rs=byGD[g.id+'|'+d]||[],sl=g.deleted?[]:slotsOn(g,d).filter(x=>x.d===wd(d));
   for(const r of rs)out.push({id:r.id,g,d,t:r.t,min:r.min,r});
   const free=sl.filter(x=>!rs.some(r=>r.t===x.t)).sort((a,b)=>a.t.localeCompare(b.t));
   // Una llista desada amb l'hora antiga ocupa el lloc d'una franja nova del mateix dia.
   const moved=rs.filter(r=>!sl.some(x=>x.t===r.t)).length;
   for(const x of free.slice(moved))out.push({id:`${d}|${g.id}|${x.t}`,g,d,t:x.t,min:x.min,r:null});
  }
  return out.sort((a,b)=>(a.d+a.t).localeCompare(b.d+b.t))}
 const started=(s,now)=>s.d+s.t<=iso(now)+pad(now.getHours())+':'+pad(now.getMinutes());
 // Cada nedador té els seus dies ({k,n,days:[0..6]}). Sense dies indicats surt a totes les llistes, perquè no se'n perdi cap.
 const due=(g,day)=>(g.members||[]).filter(m=>!m.days||m.days.includes(wd(day)));
 // fora(k,s): aquell dia competeix. No se l'espera a l'entrenament i no li compta com a falta.
 const MAI=()=>false;
 const pending=(list,now,fora=MAI)=>list.filter(s=>!s.r&&started(s,now)&&(due(s.g,s.d).some(m=>!fora(m.k,s))||!s.g.members.length));
 const count=l=>{const c={p:0,a:0,j:0};for(const x of Object.values(l||{}))c[x.s]++;return c};
 // justCounts: si les justificades baixen el percentatge. Es mostren sempre a part.
 const pct=(c,justCounts)=>{const n=c.p+c.a+(justCounts?c.j:0);return n?Math.round(c.p/n*100):null};
 // Qui ve un dia que no li toca (x) es compta a part: ni puja ni baixa el percentatge.
 function stats(list,members,justCounts,fora=MAI){
  const done=list.filter(s=>s.r&&s.r.done),per=members.map(m=>{const f=done.map(s=>{const x=s.r.l[m.k];return x&&x.s!=='p'&&fora(m.k,s)?null:x}).filter(Boolean),v=f.filter(x=>!x.x).map(x=>x.s),c={p:0,a:0,j:0};v.forEach(x=>c[x]++);return{...m,c,v,ex:f.length-v.length,cp:done.filter(s=>s.r.l[m.k]?.s!=='p'&&fora(m.k,s)).length,pc:pct(c,justCounts)}});
  const tot=per.reduce((a,x)=>({p:a.p+x.c.p,a:a.a+x.c.a,j:a.j+x.c.j}),{p:0,a:0,j:0});
  return{per:per.sort((a,b)=>(a.pc??101)-(b.pc??101)||a.n.localeCompare(b.n,'ca')),pc:pct(tot,justCounts),n:done.length,m:done.reduce((a,s)=>a+(s.r.m||0),0),noM:done.filter(s=>s.r.m==null).length}}
 // Ajunta el que arriba del servidor amb el del mòbil. El que hi ha pendent d'enviar no es trepitja mai.
 function merge(local,remote){for(const r of remote){const l=local[r.id];if(l&&(l.dirty||l.srv))continue;local[r.id]=r}return local}
 const api={iso,addDays,wd,slotsOn,current,setSlots,sessions,started,due,pending,count,pct,stats,merge};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ASSIST=api;
})(typeof self!=='undefined'?self:this);
