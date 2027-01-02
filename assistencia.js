// Assistència i grups: llista per sessió, avís de pendents a Inici, estadístiques i horaris.
// Es desa sempre al mòbil i s'envia a Supabase quan hi ha connexió i s'ha entrat com a entrenador (Ajustos).
{
const A=ASSIST,AKEY='cne-assist-v1',DIES=['Dilluns','Dimarts','Dimecres','Dijous','Divendres','Dissabte','Diumenge'],EST={p:'Present',a:'Absent',j:'Justificat'};
const ORDRE=['Prebenjamí','Benjamí','Aleví','Infantil','Júnior','Absolut','Màster'];
const JUST_BAIXA=true; // les justificades baixen el percentatge (pendent que en Jordan ho confirmi)
const HIST=120;
let D=BOVEDA.get(AKEY);D={groups:{},sess:{},...D};
let errors=[],sensePlaca=false,draft=null,grp='',timer=null,busy=false,again=false,state='';
const desa=()=>{const ok=BOVEDA.set(AKEY,D);sensePlaca=!ok&&BOVEDA.obert();if(!ok)toast('No s’ha pogut desar al mòbil.');return ok};
const canvia=()=>{const ok=desa();clearTimeout(timer);timer=setTimeout(sincronitza,1200);return ok};
const grups=()=>Object.values(D.groups).filter(g=>!g.deleted).sort((a,b)=>a.name.localeCompare(b.name,'ca'));
const totes=(a=-HIST,b=0)=>{const t=todayISO();return A.sessions(Object.values(D.groups),D.sess,A.addDays(t,a),A.addDays(t,b))};
// Qui competeix aquell dia (convocatories.js): no se l'espera a l'entrenament. El grup entrena igualment.
const comp=(k,s)=>window.CONV?.competeix(k,s)||null,enComp=s=>s.g.deleted?[]:A.due(s.g,s.d).filter(m=>comp(m.k,s));
const pendents=()=>A.pending(totes(),new Date(),comp);
const perEnviar=()=>[...Object.values(D.groups),...Object.values(D.sess)].filter(x=>x.dirty).length;
const conflictes=()=>[...Object.values(D.groups).filter(x=>x.srv).map(x=>['g',x]),...Object.values(D.sess).filter(x=>x.srv).map(x=>['s',x])];
const quan=d=>{const t=todayISO();return d===t?'Avui':d===A.addDays(t,-1)?'Ahir':d===A.addDays(t,1)?'Demà':dmy(d)};
const href=(v,id)=>'#assistencia/'+v+(id?'/'+encodeURIComponent(id):'');
const faltenDies=g=>g.members.filter(m=>!m.days).length,CURT=['Dl','Dt','Dc','Dj','Dv','Ds','Dg'];
const met=n=>Number(n).toLocaleString('ca')+' m';
// En Jordan dona els horaris com «de 18.15 a 20.00»: es guarda l’hora d’inici i els minuts.
const aMin=t=>{const[h,m]=t.split(':');return h*60+ +m},fi=(t,min)=>{const x=(aMin(t)+Number(min))%1440;return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0')};
const fila=s=>{const c=s.r&&s.r.done?A.count(s.r.l):null;
 const p=s.r&&!s.r.done?'<span class="pill">No es va fer</span>':c?`<span class="pill as-ok">${c.p} de ${c.p+c.a+c.j}</span>`:A.started(s,new Date())?'<span class="pill urgent">Pendent</span>':`<span class="pill">${s.t}</span>`;
 return `<a class="list-row as-link" href="${href('llista',s.id)}"><div class="grow"><strong>${esc(s.g.name)}</strong><div class="muted small">${quan(s.d)} · ${s.t} a ${fi(s.t,s.min)}${(n=>n?` · ${n} a competició`:'')(enComp(s).length)}</div></div>${p}</a>`};

// Els metres previstos surten de la planificació del grup; si no n'hi ha, dels metres habituals del grup.
// Del directe a la llista: qui hi era i els metres confirmats surten de l'entrenament en directe. L'entrenador només ha de revisar i desar.
// Si el grup té dues sessions el mateix dia, és la que començava més a prop.
window.assistSessio=(g,d,at)=>{const h=new Date(at),mi=h.getHours()*60+h.getMinutes();return totes(A.addDays(d,0)===todayISO()?0:-HIST,0).filter(s=>s.g.id===g&&s.d===d).sort((a,b)=>Math.abs(aMin(a.t)-mi)-Math.abs(aMin(b.t)-mi))[0]||null};
window.assistDesDirecte=c=>{const s=window.assistSessio(c.pla.g,c.date,c.startedAt);if(!s)return'';draft=null;return href('llista',s.id)};
const delDirecte=s=>{const o={},L=(window.liveLlista?.(s.g.id,s.d)||[]).filter(c=>window.assistSessio(s.g.id,s.d,c.at)?.id===s.id);
 for(const c of L){for(const k of c.abs)o[k]??={s:'a'};for(const q of c.qui){const a=o[q.k];o[q.k]={s:'p',n:q.n,m:q.m==null?a?.m??null:(a?.m||0)+q.m}}}
 const p=Object.values(o).filter(x=>x.s==='p'),am=p.filter(x=>x.m!=null);return L.length?{l:o,n:p.length,nm:am.length,m:am.length?Math.round(am.reduce((t,x)=>t+x.m,0)/am.length):null,cats:[...new Set(L.map(c=>c.ct))]}:null};
const senseMetres=(l,dir)=>Object.entries(l).filter(([k,x])=>x.s==='p'&&dir.l[k]?.m==null).length;
const tocaAvui=s=>window.planDia?.(s.g.id,s.d)||null,previst=s=>tocaAvui(s)?.m??s.g.m;
// Per a la planificació: grups, i metres fets per dia (m null = hi ha llista però algun dia sense metres).
window.assistGrups=grups;
// Accés retirat (privat.js): fora els grups que ja no porta i les seves llistes. Un grup que encara no ha sortit del mòbil es conserva.
window.assistNomes=ids=>{const G=new Set(ids);for(const g of Object.values(D.groups))if(g.v>0&&!G.has(g.id)){delete D.groups[g.id];for(const s of Object.values(D.sess))if(s.g===g.id)delete D.sess[s.id]}desa()};
// Recompte d'un nedador: vingudes, faltes, justificades i dies extra, de les llistes ja passades.
window.assistDe=(k,des,fins)=>{const c={p:0,a:0,j:0},r={ex:0};for(const s of Object.values(D.sess)){const x=s.done&&(!des||s.d>=des&&s.d<=(fins||des))&&s.l?.[k];if(!x||x.s!=='p'&&comp(k,s))continue;if(x.x)r.ex++;else if(x.s in c)c[x.s]++}return{...c,...r,n:c.p+c.a+c.j,pc:ASSIST.pct(c,JUST_BAIXA)}};
window.assistNouGrup=name=>{const id='g-'+uid();D.groups[id]={id,name,sched:[],m:null,members:[],deleted:false,v:0,dirty:Date.now()};canvia();return id};
// Metres per minut que ha fet el grup, de les últimes sessions amb metres i durada. És una observació, no una recomanació.
window.assistRitme=g=>{const l=Object.values(D.sess).filter(s=>s.g===g&&s.done&&s.m>0&&s.min>0).sort((a,b)=>a.d<b.d?1:-1).slice(0,12).map(s=>Math.round(s.m/s.min)).sort((a,b)=>a-b);return l.length?{n:l.length,min:l[0],max:l.at(-1),mig:l[l.length>>1]}:null};
window.assistFets=g=>{const o={};for(const s of Object.values(D.sess)){if(s.g!==g)continue;const x=o[s.d]??={m:0,no:true};if(s.done){x.no=false;x.m=x.m==null||s.m==null?null:x.m+s.m}}return o};
// Qui hi és un dia, si ja s'ha passat llista.
window.assistPresents=(g,d)=>{const l=Object.values(D.sess).filter(s=>s.g===g&&s.d===d&&s.done&&s.l);if(!l.length)return null;return new Set(l.flatMap(s=>Object.entries(s.l).filter(([,v])=>(v.s||v)==='p').map(([k])=>k)))};

// ——— Inici ———
window.assistHTML=()=>{
 if(!BOVEDA.obert())return '';
 if(!grups().length)return `<section class="card"><h3>Assistència</h3><p class="muted small" style="margin:0 0 10px">Crea els grups i l’horari, i l’app t’avisarà quan quedi una llista per passar.</p><a class="btn ghost" href="${href('grups')}">Crea els grups</a></section>`;
 const pe=pendents().reverse(),avui=totes(0,0).filter(s=>s.r||!A.started(s,new Date())),cf=conflictes().length;
 return `${cf?`<section class="card alert"><h3>Canvis de dos entrenadors</h3><p class="muted small">Cal triar quina versió és la bona.</p><a class="btn ghost" href="${href('conflictes')}">Revisa-ho</a></section>`:''}
 ${pe.length?`<section class="card alert"><h3>Pendent de passar llista</h3><p class="muted small" style="margin:0">No compten com a absència fins que passis llista.</p>${pe.slice(0,5).map(fila).join('')}${pe.length>5?`<a class="btn ghost" href="${href('sessions')}">Totes les pendents (${pe.length})</a>`:''}</section>`:''}
 <section class="card"><h3>Assistència</h3>${avui.map(fila).join('')||`<p class="muted small" style="margin:0 0 4px">${pe.length?'':'Llistes al dia. '}Avui no queda cap sessió més.</p>`}<div class="as-two"><a class="btn ghost" href="${href('estadistiques')}">Estadístiques</a><a class="btn ghost" href="${href('grups')}">Grups i horaris</a><a class="btn ghost" href="${href('sessions')}">Sessions</a></div>${estat()}</section>`};
const estat=()=>{const n=perEnviar();return n&&state!=='local'?`<p class="muted small" style="margin:10px 0 0">${n===1?'1 canvi desat':n+' canvis desats'} al mòbil, per enviar.</p>`:''};

// ——— Pantalles ———
const V={
 sessions(){const l=totes().reverse(),p=A.pending(l,new Date(),comp),f=l.filter(s=>s.r);
  return ['Sessions',`${p.length?`<section class="card alert"><h3>Pendents</h3>${p.map(fila).join('')}</section>`:''}<section class="card"><h3>Fetes</h3><p class="muted small" style="margin:0">Toca una sessió per rectificar-la.</p>${f.map(fila).join('')||'<p class="muted">Encara no hi ha cap llista.</p>'}</section>`]},
 llista(id){const s=totes(-HIST,14).find(x=>x.id===id);if(!s)return ['Llista','<p class="muted">Aquesta sessió ja no és a l’horari.</p>'];
  const dir=delDirecte(s);if(draft?.id!==id){draft={id,l:s.r?.done?structuredClone(s.r.l):Object.fromEntries(A.due(s.g,s.d).filter(m=>!comp(m.k,s)).map(m=>[m.k,{n:m.n,s:dir?.l[m.k]?.s||'p'}])),
   // Sense cap dada, els metres queden per dir: que hagin vingut no vol dir que s'hagi fet tot el previst.
   m:s.r?.m??null};
   if(dir&&!s.r?.done)for(const[k,x]of Object.entries(dir.l))if(x.s==='p'&&!draft.l[k]&&s.g.members.some(q=>q.k===k))draft.l[k]={n:x.n,s:'p',x:true};
   // La mitjana del directe només es posa sola si hi ha els metres confirmats de tots els presents.
   if(draft.m==null&&dir?.m!=null&&senseMetres(draft.l,dir)===0)draft.m=dir.m}
  const pv=s.r?.pm??previst(s)??0;
  const c=A.count(draft.l),tots=Object.keys(draft.l).sort((a,b)=>draft.l[a].n.localeCompare(draft.l[b].n,'ca')),ks=tots.filter(k=>!draft.l[k].x),ex=tots.filter(k=>draft.l[k].x),noHi=s.g.members.filter(m=>!draft.l[m.k]).sort((a,b)=>a.n.localeCompare(b.n,'ca')),aComp=noHi.filter(m=>comp(m.k,s)),altres=noHi.filter(m=>!comp(m.k,s)),feta=A.started(s,new Date());
  return ['Passar llista',`<h2 class="as-h">${esc(s.g.name)}</h2><p class="muted" style="margin:0 0 8px">${quan(s.d)} · ${s.t} a ${fi(s.t,s.min)}${s.r?(s.r.done?' · ja registrada':' · marcada com a no feta'):''}</p>${(p=>p?`<p class="muted small" style="margin:0 0 8px">Pla: ${esc(p.t)}, ${met(p.m)} ${p.z}</p>`:'')(tocaAvui(s))}
  <div class="as-sum"><span class="as-ok"><b>${c.p}</b> presents</span><span class="as-no"><b>${c.a}</b> absents</span><span class="as-ju"><b>${c.j}</b> justificats</span></div>
  ${dir?`<p class="as-dir">${s.r?.done?'La llista ja estava passada. ':''}Del directe (${esc(dir.cats.join(', '))}): ${dir.n===1?'1 present':dir.n+' presents'}${ks.some(k=>!dir.l[k])?'. Els que no hi surten, revisa’ls':''}.</p>`:''}
  <section class="card">${ks.length?'<p class="muted small" style="margin:0 0 6px">Toca el nom de qui falta, o tria l’estat.</p>':s.g.members.length?`<p class="muted">${aComp.length?'Tots els que toquen competeixen.':'Avui no toca a cap nedador d’aquest grup.'}</p>`:`<p class="muted">Aquest grup encara no té nedadors.</p><a class="btn ghost" href="${href('grup',s.g.id)}">Afegeix-n’hi</a>`}
  ${ks.map(k=>`<div class="as-sw"><button type="button" class="as-n" data-tog="${esc(k)}">${esc(draft.l[k].n)}${dir?.l[k]?`<small>Directe${dir.l[k].m!=null?' · '+met(dir.l[k].m):dir.l[k].s==='a'?' · no hi era':''}</small>`:''}</button><div class="as-seg" role="group" aria-label="${esc(draft.l[k].n)}">${['p','a','j'].map(e=>`<button type="button" class="${e}" data-st="${e}" data-k="${esc(k)}" aria-pressed="${draft.l[k].s===e}" aria-label="${EST[e]}">${{p:'Hi és',a:'Falta',j:'Justif.'}[e]}</button>`).join('')}</div></div>`).join('')}
  ${ks.length?'<button type="button" class="ghost as-w" data-all style="margin-top:12px">Tots presents</button>':''}</section>
  ${aComp.length?`<section class="card" id="asComp"><h3>A la competició</h3><p class="muted small" style="margin:0 0 6px">${esc([...new Set(aComp.map(m=>comp(m.k,s).title))].join(' · '))}. No compta com a falta. Si algú ha vingut igualment, toca’l.</p><div class="chips wrap">${aComp.map(m=>`<button type="button" class="ghost" data-ex="${esc(m.k)}" aria-pressed="false">${esc(m.n)}</button>`).join('')}</div></section>`:''}
  ${ex.length||altres.length?`<section class="card"><h3>Avui no els toca</h3><p class="muted small" style="margin:0 0 6px">Si algú ha vingut igualment, toca’l. Compta com a dia extra i no canvia el seu percentatge.</p><div class="chips wrap">${ex.map(k=>`<button type="button" data-ex="${esc(k)}" aria-pressed="true">✓ ${esc(draft.l[k].n)}</button>`).join('')}${altres.map(m=>`<button type="button" class="ghost" data-ex="${esc(m.k)}" aria-pressed="false">${esc(m.n)}</button>`).join('')}</div></section>`:''}
  ${feta?`<section class="card"><h3>Metres fets</h3><p class="muted small" style="margin:0 0 8px">Previstos: ${met(pv)}.${dir?dir.m!=null?` En directe, ${met(dir.m)} de mitjana de ${dir.nm===1?'1 nedador':dir.nm+' nedadors'} amb els metres confirmats.${(n=>n?` ${n===1?'D’1 present no en':`De ${n} presents no en`} sabem els metres.`:'')(senseMetres(draft.l,dir))}`:' Al directe no s’han confirmat els metres.':''}</p>${draft.m==null?`<p style="margin:0 0 8px"><b>Sense apuntar.</b> Si no ho saps, deixa-ho així.</p><div class="as-two">${pv?`<button type="button" class="ghost" data-mf="${pv}">Com el previst</button>`:''}<button type="button" class="ghost" data-mf="${dir?.m??(pv||3000)}">Posa’ls</button></div>`:`<div class="as-step"><button type="button" class="ghost" data-m="-100" aria-label="100 metres menys">−</button><b>${met(draft.m)}</b><button type="button" class="ghost" data-m="100" aria-label="100 metres més">+</button></div><button type="button" class="link" data-mf="">No ho sé</button>`}</section>`:''}
  ${tots.length?`<button type="button" class="as-w as-save" data-save>${s.r?.done?'Desa els canvis':'Desa la llista'}</button>`:''}
  ${feta&&s.r?.done!==false?'<button type="button" class="ghost as-w" data-no style="margin-top:22px">Aquesta sessió no es va fer</button>':''}`]},
 estadistiques(){const gs=grups(),g=gs.find(x=>x.id===grp)||gs[0];if(!g)return V.grups();
  const l=totes(-27,0).filter(s=>s.g.id===g.id),st=A.stats(l,g.members,JUST_BAIXA,comp),p=A.pending(l,new Date(),comp).length;
  return ['Estadístiques',`<div class="chips wrap" style="margin-bottom:12px">${gs.map(x=>`<button type="button" class="${x===g?'':'ghost'}" data-grp="${esc(x.id)}" aria-pressed="${x===g}">${esc(x.name)}</button>`).join('')}</div>
  <section class="card"><h3>Últimes 4 setmanes</h3><div class="as-sum"><span><b>${st.pc==null?'—':st.pc+' %'}</b> assistència</span><span><b>${st.n}</b> ${st.n===1?'sessió':'sessions'} amb llista</span><span><b>${(st.m/1000).toLocaleString('ca',{maximumFractionDigits:1})}</b> km</span></div>
  ${p?`<p class="muted small" style="margin:0">${p===1?'1 sessió pendent':p+' sessions pendents'} de llista, fora del càlcul.</p>`:''}${st.noM?`<p class="muted small" style="margin:0">${st.noM===1?'Falten els metres d’1 sessió':'Falten els metres de '+st.noM+' sessions'}.</p>`:''}</section>
  <section class="card"><h3>Per nedador</h3><p class="muted small" style="margin:0">Sobre els dies que toca a cadascú, de menys a més assistència. P present, A absent, J justificat.</p>${st.per.map(x=>`<div class="as-per"><div><strong>${esc(x.n)}</strong><strong>${x.pc==null?'Sense dades':x.pc+' %'}</strong></div><div class="as-bar"><span style="width:${x.pc||0}%"></span></div><div class="muted small">${x.c.p} ${x.c.p===1?'present':'presents'}, ${x.c.a} ${x.c.a===1?'absència':'absències'}, ${x.c.j} ${x.c.j===1?'justificada':'justificades'}${x.ex?`, ${x.ex} ${x.ex===1?'dia extra':'dies extra'}`:''}${x.cp?`, ${x.cp} a competició`:''}</div><div class="as-dots">${x.v.slice(-10).map(k=>`<span class="${k}">${k.toUpperCase()}</span>`).join('')}</div></div>`).join('')||'<p class="muted">Aquest grup no té nedadors.</p>'}</section>`]},
 grups(){return ['Grups i horaris',`<section class="card"><p class="muted small" style="margin:0">Les sessions es creen soles a partir de l’horari.</p>${grups().map(g=>{const s=A.current(g);return `<a class="list-row as-link" href="${href('grup',g.id)}"><div class="grow"><strong>${esc(g.name)}</strong><div class="muted small">${[...new Set(s.map(x=>x.d))].sort().map(d=>DIES[d].slice(0,2).toLowerCase()).join(', ')||'Sense horari'} · ${g.members.length} nedadors</div>${faltenDies(g)?`<div class="small as-falta">${faltenDies(g)} sense dies indicats</div>`:''}</div><span class="pill">Edita</span></a>`}).join('')}</section><button type="button" class="ghost as-w" data-newg>Afegeix un grup</button>`]},
 grup(id){const g=D.groups[id];if(!g||g.deleted)return V.grups();const sl=A.current(g),dins=new Set(g.members.map(m=>m.k));
  const tots=new Map(g.members.map(m=>[m.k,{k:m.k,n:m.n,c:''}]));for(const s of S.swimmers){const k=nsKey(s);tots.set(k,{k,n:s.name,c:s.group||''})}
  const dg=[...new Set(sl.map(x=>x.d))].sort(),per=new Map(g.members.map(m=>[m.k,m]));
  const ll=[...tots.values()].sort((a,b)=>dins.has(b.k)-dins.has(a.k)||(ORDRE.indexOf(a.c)-ORDRE.indexOf(b.c))||a.n.localeCompare(b.n,'ca'));
  return ['Edita el grup',`<section class="card"><div class="field"><label for="asName">Nom del grup</label><input id="asName" data-f="name" maxlength="60" value="${esc(g.name)}"></div><div class="field"><label for="asM">Metres previstos per sessió</label><input id="asM" data-f="m" inputmode="numeric" value="${g.m??''}"></div></section>
  <section class="card"><h3>Horari</h3>${sl.map((x,i)=>`<div class="as-slot"><select id="asD${i}" data-sl="${i}" data-sf="d" aria-label="Dia">${DIES.map((d,n)=>`<option value="${n}"${n===x.d?' selected':''}>${d}</option>`).join('')}</select><input id="asT${i}" type="time" data-sl="${i}" data-sf="t" aria-label="Hora d’inici" value="${esc(x.t)}"><input id="asX${i}" type="time" data-sl="${i}" data-sf="fi" aria-label="Hora de final" value="${fi(x.t,x.min)}"><button type="button" class="ghost" data-sdel="${i}" aria-label="Treu ${DIES[x.d]}">×</button></div>`).join('')||'<p class="muted small">Encara no hi ha cap dia.</p>'}
  <button type="button" class="ghost as-w" data-sadd>Afegeix un dia</button>${sl.length===1?'<button type="button" class="ghost as-w" data-slv style="margin-top:8px">Repeteix-ho de dilluns a divendres</button>':''}<p class="muted small" style="margin:10px 0 0">Dia, hora d’inici i hora de final. Els canvis valen a partir d’avui.</p></section>
  <section class="card"><h3>Nedadors (${g.members.length})</h3><p class="muted small" style="margin:0 0 6px">Marca qui és del grup i els dies que ve. Només sortirà a la llista aquells dies.</p>${dg.length&&faltenDies(g)?`<button type="button" class="ghost as-w" data-mtots>${faltenDies(g)} sense dies: posa’ls tots els dies</button>`:''}${ll.map(m=>`<label class="as-chk"><input type="checkbox" data-mem="${esc(m.k)}" data-mn="${esc(m.n)}"${dins.has(m.k)?' checked':''}><span>${esc(m.n)}</span><span class="muted small">${esc(m.c)}</span></label>${dg.length?`<div class="as-days" role="group" aria-label="Dies de ${esc(m.n)}"${dins.has(m.k)?'':' hidden'}>${dg.map(d=>`<button type="button" class="ghost" data-md="${d}" data-k="${esc(m.k)}" aria-label="${DIES[d]}" aria-pressed="${!!per.get(m.k)?.days?.includes(d)}">${CURT[d]}</button>`).join('')}</div>`:''}`).join('')||'<p class="muted small">Afegeix primer els nedadors a Ajustos.</p>'}</section>
  <button type="button" class="ghost as-w" data-gdel>Esborra el grup</button>`]},
 conflictes(){const c=conflictes();return ['Canvis per revisar',c.map(([k,x],i)=>{const o=x.srv,r=y=>k==='g'?`${y.name}, ${y.members.length} nedadors`:!y.done?'No es va fer':(q=>`${q.p} presents, ${q.a} absents, ${q.j} justificats${y.m!=null?', '+met(y.m):''}`)(A.count(y.l));
   const dif=k==='s'&&x.done&&o.done?[...new Set([...Object.keys(x.l),...Object.keys(o.l)])].filter(n=>x.l[n]?.s!==o.l[n]?.s).map(n=>`${(x.l[n]||o.l[n]).n}: ${EST[x.l[n]?.s]||'no hi surt'} / ${EST[o.l[n]?.s]||'no hi surt'}`):[];
   return `<section class="card"><h3>${esc(k==='g'?'Grup '+x.name:`${D.groups[x.g]?.name||'Sessió'}, ${quan(x.d)} ${x.t}`)}</h3><p><strong>La teva:</strong> ${esc(r(x))}</p><p><strong>La de l’altre entrenador:</strong> ${esc(r(o))}</p>${dif.length?`<p class="muted small">Diferències (teva / seva): ${esc(dif.join('; '))}</p>`:''}<div class="as-two"><button type="button" class="ghost" data-cf="${i}" data-w="meva">La teva</button><button type="button" class="ghost" data-cf="${i}" data-w="seva">La seva</button></div></section>`}).join('')||'<p class="muted">No hi ha res per revisar.</p>']}
};
const lloc=()=>{const[,v,id]=location.hash.replace(/^#/,'').split('/');return[v&&Object.hasOwn(V,v)?v:'sessions',id?decodeURIComponent(id):'']};
window.drawAssist=()=>{const[v,id]=lloc();if(v!=='llista')draft=null;const[t,h]=V[v](id);$('#title').textContent=t;
 const torna=v==='grup'?href('grups'):'#inici';$('#main').innerHTML=`<div class="as-top"><a class="as-back" href="${torna}">‹ ${v==='grup'?'Grups':'Inici'}</a></div>${h}`};
const pinta=()=>{if(route().tab==='assistencia')drawAssist()};

// Desar una sessió. Es pot rectificar sempre des de Sessions.
function registra(s,rec,txt){const old=D.sess[s.id];if(old&&old.srv){toast('Primer revisa el canvi de l’altre entrenador.');location.hash=href('conflictes');return}
 D.sess[s.id]={id:s.id,g:s.g.id,d:s.d,t:s.t,min:s.min,pm:s.r?.pm??previst(s)??null,...rec,v:old?.v||0,dirty:Date.now()};draft=null;if(canvia())toast(txt);location.hash='#inici'}
document.getElementById('main').addEventListener('click',e=>{if(route().tab!=='assistencia')return;const b=e.target.closest('button');if(!b)return;const d=b.dataset,[,id]=lloc(),g=D.groups[id];
 if(d.tog){const x=draft.l[d.tog];x.s=x.s==='p'?'a':'p';pinta()}
 else if(d.st){draft.l[d.k].s=d.st;pinta()}
 else if('all'in d){for(const x of Object.values(draft.l))x.s='p';pinta()}
 else if(d.ex){if(draft.l[d.ex])delete draft.l[d.ex];else{const s=totes(-HIST,14).find(x=>x.id===draft.id),m=s?.g.members.find(x=>x.k===d.ex);if(m)draft.l[m.k]={n:m.n,s:'p',x:true}}pinta()}
 else if(d.md){const m=g.members.find(x=>x.k===d.k);if(!m)return;const dia=Number(d.md),n=(m.days||[]).includes(dia)?m.days.filter(x=>x!==dia):[...(m.days||[]),dia].sort();if(n.length)m.days=n;else delete m.days;b.setAttribute('aria-pressed',n.includes(dia));g.dirty=Date.now();canvia()}
 else if('mtots'in d){const dg=[...new Set(A.current(g).map(x=>x.d))].sort();for(const m of g.members)if(!m.days)m.days=[...dg];g.dirty=Date.now();canvia();pinta()}
 else if('slv'in d){const x=A.current(g)[0];horari(g,[0,1,2,3,4].map(n=>({...x,d:n})))}
 else if('mf'in d){draft.m=d.mf===''?null:+d.mf;pinta()}
 else if(d.m){draft.m=Math.min(15000,Math.max(0,draft.m+Number(d.m)));pinta()}
 else if('save'in d||'no'in d){const s=totes(-HIST,14).find(x=>x.id===draft.id);if(!s)return;
  if('no'in d)registra(s,{done:false,m:null,l:{}},'Sessió marcada com a no feta.');
  else registra(s,{done:true,m:A.started(s,new Date())?draft.m:null,l:draft.l},'Llista desada.')}
 else if(d.grp){grp=d.grp;pinta()}
 else if('newg'in d){const n='g-'+uid();D.groups[n]={id:n,name:'Grup nou',sched:[],m:3000,members:[],deleted:false,v:0,dirty:Date.now()};canvia();location.hash=href('grup',n)}
 else if('sadd'in d){const sl=structuredClone(A.current(g)),u=sl[sl.length-1];sl.push({d:u?(u.d+1)%7:0,t:u?.t||'18:00',min:u?.min||75});horari(g,sl)}
 else if(d.sdel){horari(g,A.current(g).filter((_,i)=>i!==Number(d.sdel)))}
 else if('gdel'in d){if(!confirm('Vols esborrar aquest grup? Les llistes ja passades es conserven.'))return;g.deleted=true;g.dirty=Date.now();canvia();location.hash=href('grups')}
 else if(d.cf){const[k,x]=conflictes()[Number(d.cf)],o=x.srv,m=k==='g'?D.groups:D.sess;if(d.w==='seva')m[x.id]=o;else{x.v=o.v;delete x.srv;x.dirty=Date.now()}canvia();if(conflictes().length)pinta();else location.hash='#inici'}
});
function horari(g,sl){const vist=new Set();if(sl.some(x=>{const k=x.d+x.t;if(vist.has(k))return true;vist.add(k)})){toast('Ja hi ha una sessió aquell dia a la mateixa hora.');pinta();return}g.sched=A.setSlots(g,sl,todayISO());g.dirty=Date.now();canvia();pinta()}
document.getElementById('main').addEventListener('change',e=>{if(route().tab!=='assistencia')return;const el=e.target,d=el.dataset,g=D.groups[lloc()[1]];if(!g)return;
 if(d.f==='name'){const v=el.value.trim();if(!v){el.value=g.name;return}g.name=v}
 else if(d.f==='m'){const v=parseInt(el.value.replace(/\D/g,''),10);if(!(v>=0&&v<=15000)){el.value=g.m??'';toast('Escriu els metres, fins a 15.000.');return}g.m=v}
 else if(d.sl){const sl=structuredClone(A.current(g)),x=sl[Number(d.sl)];if(d.sf==='d')x.d=parseInt(el.value,10);else{if(!/^\d{2}:\d{2}$/.test(el.value)){pinta();return}
   const ini=d.sf==='t'?el.value:x.t,min=d.sf==='t'?x.min:aMin(el.value)-aMin(x.t);if(!(min>=1&&min<=300)){toast('L’hora de final ha de ser després de la d’inici.');pinta();return}x.t=ini;x.min=min}horari(g,sl);return}
 else if(d.mem){g.members=el.checked?[...g.members,{k:d.mem,n:d.mn.slice(0,80)}]:g.members.filter(m=>m.k!==d.mem);const h=el.closest('section').querySelector('h3');h.textContent=`Nedadors (${g.members.length})`;const dd=el.closest('label').nextElementSibling;if(dd?.classList.contains('as-days')){dd.hidden=!el.checked;dd.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'))}}
 else return;
 g.dirty=Date.now();canvia()});

// ——— Sincronització ———
const net=({dirty,srv,...x})=>x;
async function sincronitza(){
 if(typeof nsState!=='function'||!nsState().on){state='local';return}if(busy){again=true;return}busy=true;
 try{const sb=await nsGet();const{data:{session}}=await sb.auth.getSession();if(!session){state='local';return}
  const mal=[];for(const[k,m]of[['g',D.groups],['s',D.sess]])for(const x of Object.values(m)){if(!x.dirty||x.srv)continue;const marca=x.dirty;
   const{data,error}=await sb.rpc('assist_push',{p_kind:k,p_row:net(x),p_base:x.v||0});if(error){if(DESAT.xarxa(error)||/PGRST/.test(error.code||''))throw error;mal.push({n:k==='g'?'grup '+x.name:`llista del ${dmy(x.d)}`,t:DESAT.motiu(error)});console.warn('Assistència, '+x.id,error.message);continue}
   const y=m[x.id];if(!y)continue;
   if(data.result==='conflicte')y.srv=data.server;else{y.v=data.v;if(y.dirty===marca)delete y.dirty;else again=true}desa()}
  const{data,error}=await sb.rpc('assist_pull',{p_since:A.addDays(todayISO(),-HIST)});if(error)throw error;
  A.merge(D.groups,data.groups);A.merge(D.sess,data.sessions);desa();state='ok';errors=mal}
 catch(e){state=/PGRST202|assist_/.test((e&&(e.code+' '+e.message))||'')?'local':DESAT.xarxa(e)||!navigator.onLine?'sense':'error';console.warn('Assistència: no s’ha pogut sincronitzar',e)}
 finally{busy=false;if(typeof NUVOL!=='undefined'){NUVOL.pinta();if(errors.length||['error','sense'].includes(state))NUVOL.reintenta()}const t=route().tab,v=lloc()[0];if(t==='inici'&&!document.querySelector('dialog[open]'))drawInici();else if(t==='assistencia'&&v!=='llista'&&v!=='grup')drawAssist();if(again){again=false;clearTimeout(timer);timer=setTimeout(sincronitza,1500)}}}
(window.CUES??=[]).push({nom:'Assistència',pendents:perEnviar,conflictes:()=>conflictes().length,error:()=>sensePlaca?'Assistència: el mòbil no té espai. L’últim canvi només és a la pantalla, no tanquis l’app':errors.length?`Assistència: ${errors[0].n} ${errors[0].t}${errors.length>1?` i ${errors.length-1} més`:''}`:state==='error'&&navigator.onLine?'Assistència: no s’ha pogut enviar':'',sincronitza});
addEventListener('online',sincronitza);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sincronitza()});
setTimeout(sincronitza,2500);
if(['assistencia','inici'].includes(route().tab))render();
}
