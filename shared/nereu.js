// Nereu escrit: llegeix les dades que l'entrenador ja té autoritzades i les separa en fets, inferències i hipòtesis.
// Tot es calcula al mòbil: cap nom ni cap dada surt a cap model extern. No canvia mai res: només proposa. Provat a scripts/test-nereu.cjs.
(function(root){
 const R=typeof module!=='undefined'&&module.exports?require('./ritmes.js'):root.RITMES,V=typeof module!=='undefined'&&module.exports?require('./diferencia.js'):root.DIFERENCIA,K=typeof module!=='undefined'&&module.exports?require('./control.js'):root.CONTROL;
 const dies=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5),n1=(v,d=1)=>(Math.round(v*10**d)/10**d).toFixed(d).replace('.',','),pc=v=>n1(Math.abs(v)*100)+' %';
 const tm=s=>{const c=Math.round(s*100),m=Math.floor(c/6000),x=Math.floor(c%6000/100),y=String(c%100).padStart(2,'0');return m?`${m}:${String(x).padStart(2,'0')},${y}`:`${x},${y}`};
 const ASP={estrategia:'repartir l’esforç',sortida:'la sortida',viratges:'els viratges i el subaquàtic',ritme:'mantenir el ritme',final:'l’últim tram'},TIPUS={estrategia:'RP',sortida:'VEL',viratges:'TEC',ritme:'RP',final:'AEI'};
 // d: {nom,avui,marques:[{d,st,pool,t,date,sp,nom}],assist,sessions:[{date,pct,estat}],tests,deb,obj,minimes:[{nom,prova,falta,estat,req}],lib:[{id,name,type,ok}]}
 function nedador(d){const F=[],I=[],H=[],X=[],P=[],any=(d.marques||[]).filter(m=>m.t>0&&m.date&&dies(m.date,d.avui)<=365&&dies(m.date,d.avui)>=0),G=new Map(),senyals={};
  for(const m of any)(G.get(m.nom)||G.set(m.nom,[]).get(m.nom)).push(m);
  const proves=[...G.values()].map(l=>l.sort((a,b)=>a.date.localeCompare(b.date))).sort((a,b)=>b.length-a.length);
  if(!any.length)X.push('No hi ha cap marca de l’últim any');
  for(const l of proves.slice(0,3)){const a=l[0],z=l.at(-1),b=l.reduce((x,m)=>m.t<x.t?m:x);F.push(l.length===1?`${a.nom}: ${tm(a.t)}, una sola marca en un any`:`${a.nom}: de ${tm(a.t)} a ${tm(z.t)} en ${l.length} curses. La millor, ${tm(b.t)}`);
   if(l.length>=3){const v=V.llegeix(l);if(v.ultimes){F.push(`${a.nom}: ${V.TXT.ultimes(v.ultimes)}`);if(v.ultimes.s>=0)senyals.noBaixa=1;senyals.tend=1}if(v.dispersio)F.push(`${a.nom}: ${V.TXT.dispersio(v.dispersio)[0].toLowerCase()+V.TXT.dispersio(v.dispersio).slice(1)}`)}
   const p=[...l].reverse().find(m=>R.trams(m)&&m.d>=100),q=p&&R.trams(p);if(q&&q.pas===50&&q.l.length>=3){const r=q.l.slice(1),cai=r.at(-1)/r[0]-1,so=q.l[0]/(r.reduce((s,x)=>s+x,0)/r.length);F.push(`${p.nom} del ${p.date.split('-').reverse().join('/')}: ${q.l.map(x=>n1(x)).join(' · ')}`);
    // Només la diferència observada. Cap llindar no diu si és una caiguda o si ha sortit massa ràpid: ho interpreta l'entrenador (dictamen de Nereu del 2/1/2027).
    F.push(`En aquella cursa, l’últim 50 va ser un ${pc(cai)} més ${cai>0?'lent':'ràpid'} que el segon, i el primer, un ${pc(1-so)} més ${so<1?'ràpid':'lent'} que la mitjana dels altres`);senyals.sp=1}}
  if(proves.length&&proves.every(l=>l.length<3))X.push('Calen tres curses de la mateixa prova per descriure cap a on van');
  const as=d.assist;if(!as||as.n<8)X.push('Falten llistes d’assistència per valorar-la'+(as?.n?` (n’hi ha ${as.n})`:''));else{F.push(`Assistència: ${as.pc} % (${as.p} de ${as.n} sessions)`);if(as.pc<60&&senyals.noBaixa)H.push('En les últimes tres curses els temps no baixen i ve a menys del 60 % dels entrenaments. Pot ser que hi faltin hores d’aigua, abans que un altre tipus d’entrenament')}
  const se=(d.sessions||[]).filter(s=>s.pct!=null);if(se.length>=3)F.push(`Ha fet ${se.length} sessions cronometrades, amb un ${Math.round(se.reduce((n,s)=>n+s.pct,0)/se.length)} % dels metres amb dada`);
  const ev=K.evolucio(d.tests||[]);if(!ev.length)X.push('Encara no té cap test de control');for(const g of ev.slice(0,3)){const u=g.ult||g.tests.at(-1),nm=K.PROTOCOLS.find(p=>p.id===g.c.p)?.n||`${g.c.r}×${g.c.d}`;F.push(`${nm} (${g.c.pool}): mitjana ${tm(u.s.mitjana)}${g.tests.length>1?`, ${g.tests.length} vegades en les mateixes condicions`:''}`);
   if(g.canvi!=null){F.push(`${nm}: ${pc(g.canvi)} ${g.canvi<0?'més ràpid':g.canvi>0?'més lent':'de diferència'} que l’anterior${g.provisional?' (falta confirmar el protocol)':''}`);if(g.canvi<0)senyals.testRapid=1}}
  if(senyals.testRapid&&senyals.noBaixa)H.push('L’últim test va sortir més ràpid i a la cursa no es veu. Pot ser un dia bo, o la sortida, els viratges o el repartiment: mira els debriefings');
  const de=[...(d.deb||[])].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5),cp={};for(const x of de)for(const[k,v]of Object.entries(x.asp||{}))if(v===1)cp[k]=(cp[k]||0)+1;const tec=Object.entries(cp).sort((a,b)=>b[1]-a[1]);
  if(!de.length)X.push('Sense cap debriefing de cursa');else{const ob=de.filter(x=>x.prio&&!x.fet);if(ob.length)F.push(`Prioritat marcada per l’entrenador: ${ob[0].prio}${ob[0].accio?`. Acció: ${ob[0].accio}`:''}`);if(tec.length)(tec[0][1]>=2?I:F).push(`${tec[0][1]===1?'En un debriefing':`En ${tec[0][1]} dels últims ${de.length} debriefings`} surt per millorar ${ASP[tec[0][0]]}`)}
  for(const o of (d.obj||[]).filter(o=>!o.fet).slice(0,3)){const b=(d.marques||[]).filter(m=>m.t>0&&m.d===o.d&&m.st===o.st&&m.pool===o.pool).reduce((x,m)=>!x||m.t<x.t?m:x,null);F.push(b?`Objectiu ${o.nom}: ${tm(o.t)}. ${b.t<=o.t?'Ja l’ha fet':`Li falten ${tm(b.t-o.t)} s (${pc(b.t/o.t-1)})`}`:`Objectiu ${o.nom}: ${tm(o.t)}, sense cap marca encara`)}
  for(const m of (d.minimes||[]).slice(0,3))F.push(`${m.nom}, ${m.prova}: ${m.falta<=0?m.estat==='ok'?'té la mínima':'té el temps, però fora de dates':`a ${tm(m.falta)} s de la mínima`}${m.falta<=0?m.req==='si'?' i compleix els requisits comprovables':'. Els requisits per participar no estan tots confirmats':''}`);
  if(senyals.tend)X.push(V.TXT.poques,V.TXT.nota);if(senyals.sp)X.push('Els parcials d’una cursa no diuen sols si va sortir massa ràpid: hi compten la prova, el pla de cursa, la sortida i els viratges');
  // Propostes: una o dues, sempre de la biblioteca validada, amb el motiu a la vista.
  const mot=tec[0]?[TIPUS[tec[0][0]],`per treballar ${ASP[tec[0][0]]}, que surt als debriefings`]:null;
  if(mot)P.push({tipus:mot[0],per:mot[1],...tria(d.lib,mot[0])});if(!ev.length)P.push({test:1,per:'Fes un test de control ara i repeteix-lo d’aquí a 4 o 6 setmanes en les mateixes condicions'});
  const proves_=F.length;return{fets:F,inferencies:I,hipotesis:H,falta:X,propostes:P,prou:any.length>=3||proves_>=4}}
 // Primer els validats pels entrenadors o del club. Si no n'hi ha cap, es diu.
 function tria(lib,tipus){const l=(lib||[]).filter(x=>x.type===tipus),v=l.filter(x=>x.ok);return{lib:v.slice(0,3),senseValidar:v.length?0:l.length}}
 // Un grup: què es repeteix, qui no té dades i què convé posar al proper microcicle.
 function grup(l,lib){const F=[],I=[],H=[],X=[],P=[],cp={},as=l.filter(d=>d.assist?.n>=8);for(const d of l){const v=new Set();for(const x of [...(d.deb||[])].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3))for(const[k,n]of Object.entries(x.asp||{}))if(n===1)v.add(k);for(const k of v)(cp[k]??=[]).push(d.nom)}
  F.push(`${l.length} nedadors`);if(as.length){F.push(`Assistència mitjana: ${Math.round(as.reduce((n,d)=>n+d.assist.pc,0)/as.length)} % (${as.length} amb prou llistes)`);const b=as.filter(d=>d.assist.pc<60);if(b.length)F.push(`Per sota del 60 %: ${b.map(d=>d.nom).join(', ')}`)}else X.push('Falten llistes d’assistència');
  const t=Object.entries(cp).sort((a,b)=>b[1].length-a[1].length)[0];if(t&&t[1].length>1){I.push(`${t[1].length} nedadors comparteixen la mateixa prioritat, ${ASP[t[0]]}: ${t[1].join(', ')}`);P.push({tipus:TIPUS[t[0]],per:`per treballar ${ASP[t[0]]} amb tot el grup`,...tria(lib,TIPUS[t[0]])})}
  const sd=l.filter(d=>!d.deb?.length).length,st=l.filter(d=>!d.tests?.length).length;if(sd)X.push(`${sd} de ${l.length} no tenen cap debriefing`);if(st)X.push(`${st} de ${l.length} no tenen cap test de control`);return{fets:F,inferencies:I,hipotesis:H,falta:X,propostes:P,prou:as.length>0||!!t}}
 const pla=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 // Què es demana. noms: [{k,n}]. Torna {que,qui,no}.
 function entén(txt,noms=[]){const t=' '+pla(txt).replace(/[^a-z0-9ñ× ]/g,' ').replace(/\s+/g,' ')+' ';if(!t.trim())return{no:'Escriu una pregunta.'};const c=noms.map(x=>{const p=pla(x.n).split(/\s+/);return{x,s:p.filter(w=>w.length>1&&t.includes(' '+w+' ')).length*2+(t.includes(' '+p[0]+' ')?1:0)}}).filter(y=>y.s>=3).sort((a,b)=>b.s-a.s),emp=c.length>1&&c[1].s===c[0].s;
  if(emp)return{no:`Hi ha més d’un nedador amb aquest nom: ${c.filter(y=>y.s===c[0].s).map(y=>y.x.n).join(', ')}. Escriu també el cognom.`};
  const que=/(canvia|modifica|esborra|elimina|borra|cambia|posa) .*(marca|resultat|temps|planifica|fitxa)/.test(t)?'canvi':/minim|classific|campionat/.test(t)?'minimes':/desvia|compli|s ha fet|incompli|cumpli/.test(t)?'compliment':/incoher|contradic|repassa|revisa/.test(t)?'coherencia':/propos|que (li )?poso|que entren|adapt|planifica/.test(t)?'proposta':/tecnic|priorit|viratge|sortida/.test(t)?'tecnica':/progres|evoluc|millor|com va|com esta|resum/.test(t)?'progres':'';
  return{que:que||(c.length?'progres':''),qui:c[0]?.x.k||null}}
 const api={nedador,grup,entén,tria,ASP,TIPUS,tm};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NEREU=api;
})(typeof self!=='undefined'?self:this);
