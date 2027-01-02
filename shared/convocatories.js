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
   imp:p?.imp,dub:p?.dub,ini:p?.ini,planned:(p?.events||[]).map(e=>e.name),proves:(p?.events||[]).filter(e=>!/^\d+\s*x\s*\d/i.test(e.name)),
   rows:(d?.rows||[]).map(e=>({name:e.name||'Prova '+e.n,heat:e.heat,lane:e.lane,entry:e.entry}))};
 });
  // El calendari general, sense les que ja són al personal: ni les convocades ni les descartades.
 const general=(llista,rows,key=x=>x)=>{const jo=new Set((rows||[]).map(r=>key(r.ev)));return(llista||[]).filter(c=>!jo.has(key(c.id)))};

 // ——— La informació de la competició (taula comp_info): un registre per competició, el mateix per a tothom ———
 // info = {lloc, mapa, dies:{'2027-02-05':{conv:{h:'17:45',ok:1}, esc, ini, fi}}, material:[…], obs, docs:[{t,u}], avisos:[{d,t}], ent:['dia|grup|hora']}
 const HORES=[['conv','Convocatòria','Hora de ser a la piscina'],['esc','Escalfament','Neden una estona per preparar-se'],['ini','Inici de la competició','Comença la primera prova; la seva pot ser més tard'],['fi','Final aproximat','Pot allargar-se']];
 const MATERIAL=['Banyador de competició','Banyador de recanvi','Ulleres i unes de recanvi','Casquet del club','Tovallola o barnús','Xancletes','Samarreta del club','Aigua','Menjar lleuger'];
 const NOTA_RELLEUS='Els equips de relleus són confeccionats pels entrenadors tenint en compte els objectius esportius, les característiques dels nedadors, les proves individuals, la composició dels equips i les necessitats del club. La participació en els relleus pot variar entre competicions i, en alguns casos, confirmar-se el mateix dia. No participar en un relleu no implica una valoració negativa del nedador.';
 const suma=(d,n)=>{const x=new Date(d+'T12:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
 const dies=(a,b)=>{const o=[];for(let d=a;d<=(b||a)&&o.length<14;d=suma(d,1))o.push(d);return o};
 const esHora=h=>/^([01]\d|2[0-3]):[0-5]\d$/.test(h||'');
 // El que diu la fitxa de la FAN («Escalfament 08h00»). Només si és d'un dia i l'hora surt una sola vegada: és orientatiu fins que l'entrenador ho confirma.
 const horesFAN=e=>{const o={};if(!e||(e.end||e.start)!==e.start)return o;const t=(e.info||[]).join(' · ');
  for(const[k,r]of[['esc',/escalfament[^\d·]{0,12}(\d{1,2})\s*[h:.]\s*(\d{2})/gi],['ini',/inici[^\d·]{0,24}(\d{1,2})\s*[h:.]\s*(\d{2})/gi]]){const l=[...t.matchAll(r)];if(l.length!==1)continue;const h=l[0][1].padStart(2,'0')+':'+l[0][2];if(esHora(h))o[k]={h}}return o};
 // Les quatre hores d'un dia, sempre: confirmada («ok»), orientativa («ori») o pendent («pend»).
 const hores=(info,d,fan)=>{const x=info?.dies?.[d],f=x?{}:horesFAN(fan);return HORES.map(([k,t,que])=>{const v=x?.[k]||f[k],h=esHora(v?.h)?v.h:'';return{k,t,que,h,estat:!h?'pend':v.ok?'ok':'ori',fan:!x&&!!h}})};
 // Les hores d'un dia han d'anar en ordre: una hora mal escrita fa arribar tard una família.
 const ordre=x=>{const l=HORES.map(([k])=>x?.[k]?.h).filter(Boolean);return l.every((h,i)=>!i||l[i-1]<=h)};
 const url=u=>{try{const x=new URL(String(u).trim());return x.protocol==='https:'?x.href:''}catch{return''}};
 const perDir=t=>!t||/determinar|^pdt|pendent/i.test(t);
 const mapa=(info,lloc)=>url(info?.mapa)||(perDir(lloc)?'':'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(lloc));

 // ——— Relleus: cada fila porta les postes del seu nedador; l'equip és la suma de les files ———
 const estatRelleu=r=>(r?.relleus||[]).length?(r.relleus.some(x=>x.ok)?'confirmat':'pendent'):r?.relleu==='no'?'no':'pendent';
 const RELLEU={confirmat:'Participant confirmat',pendent:'Participació pendent de confirmar',no:'No inscrit en relleus'};
 const equips=rows=>{const m=new Map();for(const r of rows||[])if(r.estat!=='descartada')for(const x of r.relleus||[]){const k=x.n+'|'+x.e,t=m.get(k)||m.set(k,{n:x.n,name:x.name,e:x.e,ok:!!x.ok,legs:[]}).get(k);if(x.p>=0&&x.p<8)t.legs[x.p]=r.swimmer_key}
  return[...m.values()].map(t=>({...t,legs:Array.from(t.legs,x=>x||'')})).sort((a,b)=>a.n-b.n||a.e.localeCompare(b.e))};
 const postes=(equips,k)=>equips.flatMap(t=>t.legs.map((q,p)=>q===k?{n:t.n,name:t.name,e:t.e,p,...(t.ok?{ok:true}:{})}:null).filter(Boolean));

 // ——— Entrenament habitual: qui competeix no hi és esperat; per a la resta no canvia res ———
 // Mentre l'entrenador no tria quins entrenaments toca, són tots els dels dies de competició. Les que duren més d'una setmana (copes virtuals) no en toquen cap.
 const afecta=(info,r,s)=>Array.isArray(info?.ent)?info.ent.includes(s.id):s.d>=r.date&&s.d<=r.end_date&&suma(r.date,7)>r.end_date;
 const competeix=(rows,infos,k,s)=>(rows||[]).find(r=>r.swimmer_key===k&&r.estat!=='descartada'&&afecta(infos?.[r.ev],r,s))||null;
 // A les jornades i trofeus de la Federació Catalana hi va qui té la llicència catalana, no una categoria. Algunes es neden a Andorra i el calendari les marca com a FAN.
 const catalana=(ev,row)=>row?.org==='FCN'||(ev?.cats||[]).some(c=>/^(lliga catalana|fcn|campionats de catalunya)$/i.test(c))||/jornada lliga/i.test(row?.t||'')&&!/base/i.test(row.t);
 const api={actives,catalana,calendari,clau,general,HORES,MATERIAL,NOTA_RELLEUS,RELLEU,dies,esHora,horesFAN,hores,ordre,url,perDir,mapa,estatRelleu,equips,postes,afecta,competeix};
 if(typeof module!=='undefined')module.exports=api;else root.CONVOCATORIES=api;
})(globalThis);
