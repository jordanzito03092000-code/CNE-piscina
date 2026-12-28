// Pestanya Inici: el resum del dia per a l'entrenador.
// Avisos (inscripcions que tanquen i sèries), propera competició, últims resultats del club,
// resum de l'app dels nedadors (si està connectada a Ajustos) i accessos ràpids.
function drawInici(){
 const t=todayISO(),evs=fanEvents();
 let h=typeof nouHTML==='function'?nouHTML():'';
 // 1. Avisos
 if(typeof calEstatHTML==='function')h+=calEstatHTML();
 const dls=upcomingDeadlines();
 if(dls.length)h+=`<section class="card alert" aria-label="Inscripcions"><h3>Inscripcions a punt de tancar</h3>${dls.map(e=>{const n=daysTo(e.deadline.close);return `<a class="list-row" href="#competicions" style="color:inherit;text-decoration:none"><div class="grow"><strong>${esc(e.title)}</strong><div class="muted small">${esc(e.deadline.platform.split(' ')[0])} · tanca ${dmy(e.deadline.close)}</div></div><span class="pill${n<=3?' urgent':''}">${n===0?'Avui':n===1?'Demà':n+' dies'}</span></a>`}).join('')}</section>`;
 if(typeof seriesAlertHTML==='function')h+=seriesAlertHTML(evs);
 if(typeof assistHTML==='function')h+=assistHTML();
 // 2. Propera competició
 const next=evs.filter(e=>(e.end||e.start)>=t).sort((a,b)=>a.start.localeCompare(b.start))[0];
 if(next){const n=daysTo(next.start),plan=S.plan?.[next.id]||{};const sws=Object.values(plan).filter(l=>l.length).length,proves=Object.values(plan).reduce((a,l)=>a+l.length,0);
  h+=`<section class="card"><h3>Propera competició</h3><div class="list-row"><div class="grow"><strong>${esc(next.title)}</strong><div class="muted small">${dmy(next.start)}${next.city?' · '+esc(next.city):''}</div></div><span class="pill${n<=3?' urgent':''}">${n<=0?'Avui':n===1?'Demà':'D-'+n}</span></div>
  <p class="muted small" style="margin:8px 0 10px">${sws?`${sws} nedadors previstos · ${proves} proves`:'Encara no has marcat cap prova prevista.'}</p><a class="btn ghost" href="#competicions" style="width:100%">Obre la competició</a></section>`}
 // 3. Últims resultats del club
 h+=entraHTML()+lastResultsHTML();
 // 4. App dels nedadors
 const st=typeof nsState==='function'?nsState():{};
 h+=`<section class="card" id="iniNed"><h3>App dels nedadors</h3>${st.on?'<p class="muted small">Carregant…</p>':'<p class="muted small" style="margin:0">Connecta-la a Ajustos per veure aquí el feedback dels nedadors.</p>'}</section>`;
 // 5. Accessos ràpids
 h+=`<section class="card"><h3>Accessos ràpids</h3><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><a class="btn ghost" href="#ritmes">Ritmes</a><a class="btn ghost" href="#entrenaments">Entrenaments</a><a class="btn ghost" href="#resultats">Resultats</a><button class="ghost" id="iniMark">＋ Marca</button></div></section>`;
 $('#main').innerHTML=h;
 if(typeof bindSeries==='function')try{bindSeries(drawInici)}catch(e){}
 $('#iniMark').onclick=()=>editMark();
 $$('#main [data-swi]').forEach(b=>b.onclick=()=>swimmerSheet(b.dataset.swi));
 if(st.on)fillNedadors();
}

// Darrera competició amb resultats del club: millors marques i les millores més grans.
function lastResultsHTML(){
 if(typeof allMarks!=='function')return'';const all=allMarks().filter(m=>m.t&&m.comp&&!m.comp.masters);if(!all.length)return'';
 const last=all.reduce((a,m)=>m.comp.date>a.comp.date?m:a).comp;
 const inComp=all.filter(m=>m.comp.id===last.id);const gains=[];
 for(const m of inComp){const prev=all.filter(o=>o.sw.id===m.sw.id&&o.pool===m.pool&&o.d===m.d&&o.st===m.st&&o.comp.date<m.comp.date).reduce((b,o)=>Math.min(b,o.t),Infinity);
  if(Number.isFinite(prev)&&m.t<prev)gains.push({m,g:prev-m.t,p:(prev-m.t)/prev})}
 gains.sort((a,b)=>b.p-a.p);const seen=new Set(),top=gains.filter(x=>!seen.has(x.m.sw.id)&&seen.add(x.m.sw.id)).slice(0,4);const swimmers=new Set(inComp.map(m=>m.sw.id)).size;
 return `<section class="card"><h3>Últims resultats</h3><div class="muted small" style="margin-bottom:8px">${esc(last.title)} · ${dmy(last.date)}</div>
  <p style="margin:0 0 8px"><strong>${swimmers}</strong> nedadors · <strong>${inComp.length}</strong> curses · <strong>${gains.length}</strong> millors marques personals</p>
  ${top.map(({m,g})=>`<button class="list-row" data-swi="${esc(m.sw.id)}" style="width:100%;background:none;border:0;text-align:left;color:inherit;font:inherit;padding-left:0;padding-right:0"><div class="grow"><strong>${esc(m.sw.name)}</strong><div class="muted small">${esc(evName(m.d,m.st))}${m.pool!=='25 m'?' (P50)':''} · ${fmtC(m.t)}</div></div><span class="pill">−${fmtC(g)} s</span></button>`).join('')}
  <a class="btn ghost" href="#resultats" style="width:100%;margin-top:10px">Tots els resultats</a></section>`}

// Resum de l'app dels nedadors (feedback dels últims dies, molèsties, energia baixa i notes anònimes noves).
async function fillNedadors(){const box=$('#iniNed');if(!box)return;
 try{const sb=await nsGet();const{data:{session}}=await sb.auth.getSession();if(!session){box.innerHTML='<h3>App dels nedadors</h3><p class="muted small" style="margin:0">Torna a entrar a Ajustos → App dels nedadors.</p>';return}
  const d2=new Date();d2.setDate(d2.getDate()-2);const since=d2.getFullYear()+'-'+String(d2.getMonth()+1).padStart(2,'0')+'-'+String(d2.getDate()).padStart(2,'0');
  const[p,f,n]=await Promise.all([sb.from('profiles').select('id,name,role'),sb.from('feedback').select('user_id,day,kind,energia,pain,txt').gte('day',since).order('day'),sb.from('anon_notes').select('id',{count:'exact',head:true}).eq('seen',false)]);
  if(!document.body.contains(box))return;
  const sws=(p.data||[]).filter(x=>x.role==='nedador'),name=id=>(sws.find(x=>x.id===id)||{}).name||'?';const fb=(f.data||[]).filter(x=>x.kind==='dia');
  const today=fb.filter(x=>x.day===todayISO());const al=[];
  for(const x of fb.filter(x=>x.pain&&sws.some(s=>s.id===x.user_id)))al.push(`<strong>${esc(name(x.user_id))}</strong>: molèstia a ${esc(x.pain)} (${dmy(x.day)})`);
  for(const s of sws){const mine=fb.filter(x=>x.user_id===s.id).slice(-2);if(mine.length===2&&mine.every(x=>x.energia<=2))al.push(`<strong>${esc(s.name)}</strong>: energia baixa dos dies seguits`)}
  const comments=fb.filter(x=>x.txt&&x.day===todayISO()).length,notes=n.count||0;
  box.innerHTML=`<h3>App dels nedadors</h3><p style="margin:0 0 6px"><strong>${today.length}/${sws.length}</strong> han respost avui${comments?` · ${comments} comentaris`:''}${notes?` · <span class="pill urgent">${notes} ${notes===1?'nota anònima nova':'notes anònimes noves'}</span>`:''}</p>
   ${al.map(a=>`<div class="muted small" style="padding:4px 0">${a}</div>`).join('')}
   <a class="btn ghost" href="nedadors/" style="width:100%;margin-top:10px">Obre l'app dels nedadors</a>`}
 catch(e){console.warn(e);box.innerHTML='<h3>App dels nedadors</h3><p class="muted small" style="margin:0">Sense connexió.</p>'}}
