// Convocatòria i informació d'una competició: un sol editor, compartit entre Competicions i Planificació. Només desa quan es publica.
// Cada cosa viu en un sol lloc (nedadors/competicions.sql): la informació comuna a comp_info, qui hi va i les seves postes de relleu a
// comp_convocatories, i les proves individuals a S.plan, com sempre. Canviar un equip no toca mai cap prova individual.

// ——— Còpia al mòbil: l'assistència i el directe han de saber qui competeix encara que no hi hagi cobertura ———
window.CONV=(()=>{const K='cne-conv-v1',C=CONVOCATORIES;let D={rows:[],infos:{},...BOVEDA.get(K)},busy=false;
 const clau=id=>C.clau(id,{...FAN_SNAPSHOT,events:fanEvents()},calMateixa);
 async function carrega(){if(busy||!BOVEDA.obert()||!nsState().on||!navigator.onLine)return;busy=true;
  try{const sb=await nsGet();const{data:{session}}=await sb.auth.getSession();if(!session)return;
   const d=new Date();d.setDate(d.getDate()-130);const[r,i]=await Promise.all([sb.from('comp_convocatories').select('*').gte('end_date',d.toISOString().slice(0,10)),sb.from('comp_info').select('*')]);
   if(r.error||i.error)throw r.error||i.error;
   const n={rows:(r.data||[]).map(({hora,notes,updated_at,...x})=>x),infos:Object.fromEntries((i.data||[]).map(x=>[x.ev,{ent:x.info.ent}]))};
   if(JSON.stringify(n)===JSON.stringify(D))return;D=n;BOVEDA.set(K,D);
   if(['inici','competicions'].includes(route().tab)&&!route().arg&&!document.querySelector('dialog[open]')){const y=scrollY;render();scrollTo(0,y)}}
  catch(e){console.warn('Convocatòries: es fa servir la còpia del mòbil',e.message)}finally{busy=false}}
 const competeix=(k,s)=>C.competeix(D.rows,D.infos,k,s);
 // Dels nedadors d'un grup, els que aquell dia competeixen en lloc d'entrenar.
 const foraDe=(g,d,ks)=>{const e=D.rows.filter(r=>r.estat!=='descartada'&&ks.includes(r.swimmer_key));return e.filter(r=>{const l=D.infos[r.ev]?.ent;return Array.isArray(l)?l.some(id=>id.startsWith(d+'|'+g+'|')):C.afecta(null,r,{d})}).map(r=>r.swimmer_key)};
 const resum=e=>{const k=clau(e.id),l=D.rows.filter(r=>r.ev===k&&r.estat!=='descartada');return l.length?`<p class="muted small cv-r">${l.length===1?'1 convocat':l.length+' convocats'} · ${(n=>n===1?'1 confirmat':n+' confirmats')(l.filter(r=>r.estat==='confirmada').length)}</p>`:''};
 // Les del calendari anual que encara no són al web de la FAN (Lliga Base, campionats) i les creades a mà.
 const altres=all=>{const t=todayISO(),m=new Map();for(const r of FAN_SNAPSHOT.calendar?.rows||[])if(r.org!=='INT'&&r.e>=t&&!all.some(e=>calMateixa(r,e)))m.set(r.id,r);
  for(const r of D.rows)if(r.ev.startsWith('own-')&&r.end_date>=t&&!m.has(r.ev))m.set(r.ev,{id:r.ev,t:r.title,d:r.date,e:r.end_date,place:r.city});return[...m.values()].sort((a,b)=>a.d.localeCompare(b.d))};
 const altresHTML=all=>{if(!BOVEDA.obert())return'';const L=altres(all),f=r=>`<div class="cv-al"><div><strong>${esc(r.t)}</strong><div class="muted small">${dmy(r.d)}${r.e>r.d?' al '+dmy(r.e):''} · ${esc(r.place||'Lloc pendent')}</div>${resum(r)}</div><button type="button" class="ghost" data-cv-al="${esc(r.id)}" aria-label="Convoca per a ${esc(r.t)}">Convoca</button></div>`;
  return`<section class="card" id="cvAltres"><h3>Més competicions</h3><p class="muted small" style="margin:0">Les del calendari anual que encara no tenen fitxa a la FAN, i les que crees tu.</p>${L.slice(0,4).map(f).join('')}${L.length>4?`<details class="cv-d" data-k="cv-altres"><summary>${L.length-4} més</summary>${L.slice(4).map(f).join('')}</details>`:''}<button type="button" class="ghost" id="cvNova" style="width:100%;margin-top:12px">＋ Nova competició</button></section>`};
 const lliga=all=>{const L=altres(all);$$('#main [data-cv-al]').forEach(b=>b.onclick=()=>{const r=L.find(x=>x.id===b.dataset.cvAl);if(r)obrirConvocatoria(r)});const n=$('#cvNova');if(n)n.onclick=()=>nova()};
 // Una competició que no és a cap calendari. No es desa fins que es convoca algú.
 const nova=c=>sheet(sheetHead(c?'Canvia la competició':'Nova competició')+`<form id="cvNou"><div class="field"><label for="cvNT">Nom</label><input id="cvNT" required maxlength="160" value="${esc(c?.title||'')}"></div><div class="row field"><div><label for="cvND">Comença</label><input id="cvND" type="date" required value="${esc(c?.date||'')}"></div><div><label for="cvNE">Acaba</label><input id="cvNE" type="date" value="${esc(c?.end_date||'')}"></div></div><div class="field"><label for="cvNL">Piscina i població</label><input id="cvNL" maxlength="200" value="${esc(c?.city||'')}"></div><p class="muted small">La família no la veu fins que hi convoques el seu nedador.</p><button style="width:100%">Continua</button></form>`,()=>{$('#cvNou').onsubmit=e=>{e.preventDefault();
   const d=$('#cvND').value,f=$('#cvNE').value||d,t=$('#cvNT').value.trim();if(!t||f<d||f>C.dies(d,f).at(-1))return toast('Revisa el nom i les dates.');$('#sheet').close();obrirConvocatoria({id:c?.ev||'own-'+uid(),t,d,e:f,lloc:$('#cvNL').value.trim()})}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)carrega()});addEventListener('online',carrega);setTimeout(carrega,2500);
 return{carrega,competeix,foraDe,resum,altresHTML,lliga,nova,clau}})();

window.obrirConvocatoria=async function(candidat,membres){
 if(!BOVEDA.obert()||!nsState().on)return toast('Connecta el teu compte d’entrenador a Ajustos.');
 const C=CONVOCATORIES,e={ev:CONV.clau(candidat.id),title:String(candidat.title||candidat.t).slice(0,160),date:candidat.start||candidat.d,
  end_date:candidat.end||candidat.e||candidat.start||candidat.d,city:[candidat.place,candidat.city].filter(Boolean).join(' · ')||candidat.lloc||''};e.city=e.city.slice(0,200);
 const fan=fanEvents().find(x=>x.id===candidat.id)||null,prog=(fan||(FAN_SNAPSHOT.calendar?.rows||[]).find(r=>r.id===e.ev)||{}).program?.events||[],pid=fan?fan.id:e.ev,cata=C.catalana(fan,(FAN_SNAPSHOT.calendar?.rows||[]).find(r=>r.id===e.ev));
 // La llicència és la mateixa que es marca a Classificacions (PLA.lic): una sola dada. Al servidor la desa i la llegeix el coordinador.
 const LI={s:'✓ Llicència catalana',n:'Sense llicència catalana','':'Llicència per confirmar'},lic=k=>window.PLA?.lic?.get(k,'FCN')||'',ambLic=()=>K.filter(k=>lic(k)==='s').length;
 const allowed=membres?new Set(membres.map(x=>x.k)):null,sws=[...S.swimmers],K=sws.map(nsKey),nom=k=>sws[K.indexOf(k)]?.name||'Nedador d’un altre grup';
 if(!sws.length||allowed&&!K.some(k=>allowed.has(k)))return toast('No hi ha nedadors en aquest grup.');
 let sb,actual,desat;
 try{sb=await nsGet();const[r,i]=await Promise.all([sb.from('comp_convocatories').select('*').eq('ev',e.ev),sb.from('comp_info').select('*').eq('ev',e.ev)]);if(r.error||i.error)throw r.error||i.error;
  actual=new Map((r.data||[]).map(x=>[x.swimmer_key,x]));desat=i.data?.[0]||null}
 catch(err){console.warn(err);return toast('No es poden carregar les convocatòries. Comprova la connexió i que el servei estigui disponible.')}
 const info=desat?.info||{},dies=C.dies(e.date,e.end_date),brut=()=>JSON.stringify(recull())!==inici;
 // Estat de l'editor. El que s'escriu en un camp es llegeix de la pantalla en publicar.
 const E={tab:'qui',teams:C.equips([...actual.values()]),no:new Set([...actual.values()].filter(r=>r.relleu==='no').map(r=>r.swimmer_key)),
  pr:new Map(K.map((k,i)=>{const s=sws[i],l=S.plan?.[pid]?.[s.id]||S.plan?.[e.ev]?.[s.id]||[];return[k,new Set(l.filter(n=>prog.some(v=>v.n===n&&!v.relay)))]})),
  mat:new Set(info.material||[]),docs:structuredClone(info.docs||[]),avisos:structuredClone(info.avisos||[]),ent:null};
 const ops=[['','Sense convocar'],['prevista','Prevista'],['confirmada','Confirmada'],['descartada','Descartada']];
 const opts=(v,old=false)=>ops.filter(([k])=>k||!old).map(([k,t])=>'<option value="'+k+'"'+(v===k?' selected':'')+'>'+t+'</option>').join('');
 const cat=s=>s.year?PROVES.cat(s.year,e.date):'Sense categoria',cats=[...new Set(sws.map(cat))];
 const indiv=s=>prog.filter(v=>!v.relay&&(canSwim(v,s)||E.pr.get(nsKey(s)).has(v.n)));
 const txtPr=(k,s)=>{const l=prog.filter(v=>E.pr.get(k).has(v.n));return l.length?l.map(evLabel).join(', '):prog.some(v=>!v.relay)?'Cap prova assignada':''};
 const fila=(s,i)=>{const k=K[i],a=actual.get(k),I=indiv(s);return`<div class="list-row" data-cvrow="${i}" data-cat="${esc(cat(s))}"><div class="grow"><strong>${esc(s.name)}</strong><label class="sr" for="cvSt${i}">Participació de ${esc(s.name)}</label><select id="cvSt${i}">${opts(a?.estat||'',!!a)}</select>${cata?`<button type="button" class="chip cv-li" data-cvli="${i}" aria-pressed="${lic(k)==='s'}" aria-label="Llicència catalana de ${esc(s.name)}">${LI[lic(k)]}</button>`:''}<div class="muted small" id="cvP${i}" style="margin-top:6px">${esc(txtPr(k,s))}</div>
  <details class="cv-d"><summary class="muted small">Proves i observacions</summary>${I.length?`<span class="lbl">Proves individuals</span><div class="tr-t cv-pr">${I.map(v=>`<button type="button" data-cvpr="${i}|${v.n}" aria-pressed="${E.pr.get(k).has(v.n)}"><span>${esc(evLabel(v))}</span><small>Prova ${v.n}</small></button>`).join('')}</div>`:`<p class="muted small">${s.year?prog.length?'El programa no té cap prova individual per a la seva edat.':'Encara no hi ha programa de proves. La família veurà «Pendent de confirmar».':'Falta l’any de naixement per saber quines proves pot nedar.'}</p>`}
  <label for="cvH${i}" style="margin-top:10px">Si té un horari diferent</label><input id="cvH${i}" maxlength="120" placeholder="Només per a aquest nedador" value="${esc(a?.hora||'')}"><label for="cvN${i}" style="margin-top:10px">Observacions per a la família</label><textarea id="cvN${i}" class="cv-n" maxlength="500" rows="2">${esc(a?.notes||'')}</textarea></details></div></div>`};
 const dia=d=>{const H=C.hores(info,d,fan);return`<div class="cv-dia" data-cvdia="${d}">${dies.length>1?`<h4>${esc(dmy(d))}</h4>`:''}${H.map(h=>`<div class="cv-h"><label for="cvT${d}${h.k}">${h.t}</label><input type="time" id="cvT${d}${h.k}" data-cvh="${h.k}" value="${h.h}"><select data-cvo="${h.k}" aria-label="${h.t}: confirmat o orientatiu"><option value="">Orientatiu</option><option value="1"${h.estat==='ok'?' selected':''}>Confirmat</option></select></div>`).join('')}${H.some(h=>h.fan)?'<p class="muted small" style="margin:0">Hores de la fitxa de la FAN. Revisa-les i confirma-les.</p>':''}</div>`};
 const docsFAN=(fan?.links||[]).filter(l=>l.kind!=='resultats');
 sheet(sheetHead('Convocatòria')+`<h3>${esc(e.title)}</h3><p class="muted small">${esc([dmy(e.date)+(e.end_date>e.date?' al '+dmy(e.end_date):''),e.city].filter(Boolean).join(' · '))}${e.ev.startsWith('own-')?' <button type="button" class="link" id="cvCanvia">Canvia</button>':''}</p>
 <div class="seg cv-tabs" role="group" aria-label="Apartat">${[['qui','Nedadors'],['rel','Relleus'],['hor','Horaris'],['inf','Informació']].map(([k,t])=>`<button type="button" data-cvt="${k}" aria-pressed="${k==='qui'}">${t}</button>`).join('')}</div>
 <div data-cvp="qui"><p class="muted small">Tria qui hi va i quines proves neda. La família veu l’estat; confirmar no fa la inscripció federativa.</p>
  <label for="cvCat">Mostra</label><select id="cvCat"><option value="">Tots</option>${cata?`<option value="*l"${ambLic()?' selected':''}>Amb llicència catalana (${ambLic()})</option>`:''}${allowed?`<option value="*g"${cata&&ambLic()?'':' selected'}>Aquest grup</option>`:''}${cats.map(c=>'<option>'+esc(c)+'</option>').join('')}</select>${cata?'<p class="muted small" id="cvLiT" style="margin:8px 0 0"></p>':''}<label for="cvBulk" style="margin-top:12px">Estat per als nedadors visibles</label><div class="row"><select id="cvBulk">${opts('prevista',true)}</select><button type="button" class="ghost" id="cvApply">Aplica</button></div>
  <div id="cvRows">${sws.map(fila).join('')}</div></div>
 <div data-cvp="rel" hidden></div>
 <div data-cvp="hor" hidden><div class="field"><label for="cvL">Piscina i adreça</label><input id="cvL" maxlength="200" value="${esc(info.lloc||e.city)}"></div><div class="field"><label for="cvM">Enllaç del mapa (opcional)</label><input id="cvM" type="url" inputmode="url" maxlength="500" placeholder="Si no n’hi ha, es busca l’adreça" value="${esc(info.mapa||'')}"></div>
  ${dies.map(dia).join('')}<p class="muted small">Sense hora, la família llegeix «Pendent de confirmar».</p><div id="cvEnt"></div></div>
 <div data-cvp="inf" hidden><span class="lbl">Què cal portar</span><div class="chips wrap" id="cvMat">${[...new Set([...C.MATERIAL,...E.mat])].map(m=>`<button type="button" class="chip" data-cvm="${esc(m)}" aria-pressed="${E.mat.has(m)}">${esc(m)}</button>`).join('')}</div><div class="row" style="margin:10px 0 16px"><input id="cvMx" maxlength="80" placeholder="Una altra cosa" aria-label="Una altra cosa per portar"><button type="button" class="ghost" id="cvMa" style="flex:0 0 auto">Afegeix</button></div>
  <div class="field"><label for="cvO">Observacions per a tothom</label><textarea id="cvO" class="cv-n" maxlength="1000" rows="3">${esc(info.obs||'')}</textarea></div>
  <div class="field"><span class="lbl">Documents</span>${docsFAN.length?`<p class="muted small" style="margin:0 0 8px">De la FAN, surten sols: ${esc(docsFAN.map(l=>l.kindName||l.label).join(', '))}.</p>`:''}<div id="cvDocs"></div></div>
  <div class="field"><label for="cvA">Avís nou</label><textarea id="cvA" class="cv-n" maxlength="500" rows="2" placeholder="El veuran les famílies dels convocats, amb la data d’avui"></textarea><div id="cvAv"></div></div></div>
 <div class="cv-peu"><p id="cvMsg" role="status" class="muted small"></p><button id="cvPub" style="width:100%">Publica els canvis</button></div>`,d=>{
  const p=k=>d.querySelector(`[data-cvp="${k}"]`),msg=t=>{$('#cvMsg').textContent=t};
  const tab=k=>{E.tab=k;d.querySelectorAll('[data-cvp]').forEach(x=>x.hidden=x.dataset.cvp!==k);d.querySelectorAll('[data-cvt]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.cvt===k));if(k==='rel')pintaRel();if(k==='hor')pintaEnt()};
  d.querySelectorAll('[data-cvt]').forEach(b=>b.onclick=()=>tab(b.dataset.cvt));
  // Nedadors
  const filtra=()=>{const v=$('#cvCat').value;for(const q of d.querySelectorAll('[data-cvrow]')){q.hidden=v==='*l'?lic(K[q.dataset.cvrow])!=='s':v==='*g'?!allowed.has(K[q.dataset.cvrow]):!!v&&q.dataset.cat!==v;q.style.display=q.hidden?'none':''}};
  $('#cvCat').onchange=filtra;filtra();
  // La llicència es desa en tocar-la. La fila no desapareix fins que es torna a triar el filtre: així un toc per error es pot desfer.
  const pintaLi=()=>{if(!cata)return;const n=ambLic(),o=$('#cvCat').querySelector('[value="*l"]');o.textContent=`Amb llicència catalana (${n})`;$('#cvLiT').textContent=n?'En una competició catalana compta la llicència, no la categoria. Per marcar-ne més, mostra «Tots» i toca la llicència.':'En una competició catalana compta la llicència, no la categoria. Encara no n’hi ha cap de marcada: toca la de cada nedador que la tingui tramitada. Es desa sola.'};pintaLi();
  d.querySelectorAll('[data-cvli]').forEach(b=>b.onclick=()=>{const k=K[b.dataset.cvli];PLA.lic.posa(k,'FCN',lic(k)==='s'?'n':'s');b.textContent=LI[lic(k)];b.setAttribute('aria-pressed',lic(k)==='s');pintaLi()});
  $('#cvApply').onclick=()=>{for(const q of d.querySelectorAll('[data-cvrow]'))if(!q.hidden)$('#cvSt'+q.dataset.cvrow).value=$('#cvBulk').value};
  d.querySelectorAll('[data-cvpr]').forEach(b=>b.onclick=()=>{const[i,n]=b.dataset.cvpr.split('|').map(Number),s=E.pr.get(K[i]);s.has(n)?s.delete(n):s.add(n);b.setAttribute('aria-pressed',s.has(n));$('#cvP'+i).textContent=txtPr(K[i],sws[i])});
  if($('#cvCanvia'))$('#cvCanvia').onclick=()=>{if(brut()&&!confirm('Hi ha canvis sense publicar. Vols continuar i perdre’ls?'))return;d.close();CONV.nova(e)};
  // Relleus
  const relEvs=()=>[...prog.filter(v=>v.relay),...E.teams.filter(t=>!prog.some(v=>v.n===t.n&&v.relay)).filter((t,i,l)=>l.findIndex(x=>x.n===t.n)===i).map(t=>({n:t.n,name:t.name,relay:true,legs:t.legs.length||4,fora:1}))];
  const pot=(v,s)=>v.fora||canSwim(v,s);
  // Qui ja no està convocat surt dels equips.
  const neteja=()=>{const A=actius();for(const t of E.teams)t.legs=t.legs.map(k=>A.includes(k)?k:'');return A};
  const pintaRel=()=>{const A=neteja(),R=relEvs(),sense=A.filter(k=>!E.teams.some(t=>t.legs.includes(k)));
   p('rel').innerHTML=`<p class="muted small">Només hi surten els convocats. Canviar un equip no toca les proves individuals. Cada família veu el relleu del seu nedador, sense els noms dels companys.</p>${!A.length?'<p class="empty">Primer convoca els nedadors.</p>':!R.length?'<p class="empty">El programa encara no té relleus. La família veurà «Pendent de confirmar», si no indiques a sota que no en neda cap.</p>':''}
   ${A.length?R.map(v=>{const T=E.teams.filter(t=>t.n===v.n),el=A.filter(k=>{const s=sws[K.indexOf(k)];return s&&pot(v,s)}),dup=new Set(T.flatMap(t=>t.legs).filter((k,i,l)=>k&&l.indexOf(k)!==i)),st=j=>v.stroke==='Estils'&&v.legs===4?RL_NAME[RL_MEDLEY[j]]:'';
    return`<div class="cv-rel"><div class="cv-rh"><strong>${esc(v.fora?v.name:evLabel(v))}</strong><span class="muted small">Prova ${esc(v.n)} · ${v.sex==='F'?'noies':v.sex==='M'?'nois':'mixt'}${v.cats?' · '+esc(v.cats):''}</span></div>
    ${T.map(t=>{const ti=E.teams.indexOf(t),q=t.legs.filter(Boolean).map(k=>sws[K.indexOf(k)]?.sex),mix=v.sex==='X'&&(q.filter(x=>x==='F').length>2||q.filter(x=>x==='M').length>2);return`<div class="cv-eq"><div class="cv-rh"><strong>Equip ${esc(t.e)}</strong><button type="button" class="chip" data-cvok="${ti}" aria-pressed="${t.ok}">${t.ok?'✓ Confirmat':'Pendent'}</button></div>${t.legs.map((k,j)=>`<div class="cv-leg"><span class="rl-n">${j+1}</span>${st(j)?`<span class="rl-st">${st(j)}</span>`:''}<select data-cvleg="${ti}|${j}" aria-label="Posta ${j+1} de l’equip ${esc(t.e)}"><option value="">Tria</option>${[...new Set([...el,...(k?[k]:[])])].map(x=>`<option value="${esc(x)}"${x===k?' selected':''}>${esc(nom(x))}</option>`).join('')}</select></div>`).join('')}${t.legs.some(k=>dup.has(k))?'<p class="err">Hi ha un nedador repetit en aquest relleu.</p>':''}${mix?'<p class="err">Mixt: 2 noies i 2 nois.</p>':''}<button type="button" class="link" data-cvdel="${ti}">Treu l’equip</button></div>`}).join('')}
    <div class="row">${!T.length&&rlSupported(v)&&el.length>=4?`<button type="button" class="ghost" data-cvprop="${v.n}">Proposa equips</button>`:''}${el.length?`<button type="button" class="ghost" data-cvadd="${v.n}">Afegeix un equip</button>`:'<p class="muted small" style="margin:0">Cap convocat el pot nedar.</p>'}</div></div>`}).join(''):''}
   ${sense.length?`<div class="cv-rel"><strong>Sense relleu (${sense.length})</strong><p class="muted small" style="margin:2px 0 8px">Mentre no tanquis els equips, la família llegeix «Participació pendent de confirmar».</p>${sense.map(k=>`<div class="cv-rh" style="padding:4px 0"><span>${esc(nom(k))}</span><button type="button" class="chip" data-cvno="${esc(k)}" aria-pressed="${E.no.has(k)}">${E.no.has(k)?'No en neda':'Pendent'}</button></div>`).join('')}${sense.some(k=>!E.no.has(k))?'<button type="button" class="ghost" id="cvTanca" style="width:100%;margin-top:8px">Equips tancats: la resta no en neda cap</button>':''}</div>`:''}`;
   const q=(s,f)=>p('rel').querySelectorAll(s).forEach(b=>{const fn=()=>{f(b);const y=$('#sheetBody').scrollTop,y2=d.scrollTop;pintaRel();$('#sheetBody').scrollTop=y;d.scrollTop=y2};if(b.matches('select'))b.onchange=fn;else b.onclick=fn});
   const lletra=n=>{const u=E.teams.filter(t=>t.n===n).map(t=>t.e);return[...'ABCDEFGH'].find(x=>!u.includes(x))},ev=n=>R.find(v=>v.n===n);
   q('[data-cvok]',b=>{const t=E.teams[b.dataset.cvok];t.ok=!t.ok});q('[data-cvdel]',b=>E.teams.splice(+b.dataset.cvdel,1));
   q('[data-cvleg]',b=>{const[t,j]=b.dataset.cvleg.split('|').map(Number);E.teams[t].legs[j]=b.value;E.no.delete(b.value)});
   q('[data-cvadd]',b=>{const v=ev(+b.dataset.cvadd),l=lletra(v.n);if(l)E.teams.push({n:v.n,name:v.name,e:l,ok:false,legs:Array(v.legs||4).fill('')})});
   q('[data-cvprop]',b=>{const v=ev(+b.dataset.cvprop),out=rlOut(pid);RL_IDX=rlBestIndex();RL_RATIO=rlRatios(RL_IDX);const T=rlTeams(v,A.map(k=>sws[K.indexOf(k)]).filter(s=>s?.year&&canSwim(v,s)&&!out.has(s.id)));
    if(!T.length)toast('Falten marques o nedadors per proposar un equip.');T.forEach((tm,i)=>E.teams.push({n:v.n,name:v.name,e:'ABCDEFGH'[i],ok:false,legs:tm.map(x=>nsKey(x.sw))}));T.flat().forEach(x=>E.no.delete(nsKey(x.sw)))});
   q('[data-cvno]',b=>{const k=b.dataset.cvno;E.no.has(k)?E.no.delete(k):E.no.add(k)});q('#cvTanca',()=>sense.forEach(k=>E.no.add(k)))};
  // Entrenaments habituals d'aquells dies
  const pintaEnt=()=>{const L=entrenos();$('#cvEnt').innerHTML=`<span class="lbl" style="margin-top:16px">Entrenament habitual</span>${L.length?`<p class="muted small" style="margin:0 0 6px">L’entrenament no se suspèn. Els convocats no hi són esperats i no els compta com a falta.</p>${L.map(x=>`<label class="as-chk"><input type="checkbox" data-cvent="${esc(x.id)}"${E.ent.has(x.id)?' checked':''}><span>${esc(x.g.name)}, ${dmy(x.d)} ${esc(x.t)}</span><span class="muted small">${x.fora} a competició, ${x.hi} ${x.hi===1?'entrena':'entrenen'}</span></label>`).join('')}<p class="muted small">Desmarca un entrenament si els convocats també hi han d’anar.</p>`:`<p class="muted small" style="margin:0">${actius().length?'Cap convocat té entrenament habitual aquests dies.':'Convoca els nedadors per veure quins entrenaments toca.'}</p>`}`;
   $('#cvEnt').querySelectorAll('[data-cvent]').forEach(c=>c.onchange=()=>c.checked?E.ent.add(c.dataset.cvent):E.ent.delete(c.dataset.cvent))};
  // Informació
  const pintaMat=()=>$('#cvMat').querySelectorAll('[data-cvm]').forEach(b=>b.onclick=()=>{const m=b.dataset.cvm;E.mat.has(m)?E.mat.delete(m):E.mat.add(m);b.setAttribute('aria-pressed',E.mat.has(m))});pintaMat();
  $('#cvMa').onclick=()=>{const m=$('#cvMx').value.trim();if(!m)return;if(!E.mat.has(m)){E.mat.add(m);const b=[...$('#cvMat').children].find(x=>x.dataset.cvm===m)||$('#cvMat').appendChild(Object.assign(document.createElement('button'),{type:'button',className:'chip',textContent:m}));b.dataset.cvm=m;b.setAttribute('aria-pressed',true);pintaMat()}$('#cvMx').value=''};
  const pintaDocs=()=>{$('#cvDocs').innerHTML=E.docs.map((x,i)=>`<div class="cv-doc"><input data-cvdt="${i}" maxlength="80" placeholder="Nom, per exemple: Autorització" aria-label="Nom del document" value="${esc(x.t)}"><input data-cvdu="${i}" type="url" inputmode="url" maxlength="500" placeholder="https://" aria-label="Enllaç del document" value="${esc(x.u)}"><button type="button" class="link" data-cvdx="${i}">Treu</button></div>`).join('')+(E.docs.length<8?'<button type="button" class="ghost" id="cvDa" style="width:100%">Afegeix un enllaç</button>':'');
   $('#cvDocs').querySelectorAll('input').forEach(c=>c.oninput=()=>{const t=c.dataset.cvdt;E.docs[t??c.dataset.cvdu][t!=null?'t':'u']=c.value.trim()});$('#cvDocs').querySelectorAll('[data-cvdx]').forEach(b=>b.onclick=()=>{E.docs.splice(+b.dataset.cvdx,1);pintaDocs()});if($('#cvDa'))$('#cvDa').onclick=()=>{E.docs.push({t:'',u:''});pintaDocs()}};pintaDocs();
  const pintaAv=()=>{$('#cvAv').innerHTML=E.avisos.map((x,i)=>`<div class="list-row"><div class="grow"><span class="muted small">${dmy(x.d)}</span><div>${esc(x.t)}</div></div><button type="button" class="link" data-cvax="${i}">Treu</button></div>`).join('');$('#cvAv').querySelectorAll('[data-cvax]').forEach(b=>b.onclick=()=>{E.avisos.splice(+b.dataset.cvax,1);pintaAv()})};pintaAv();
  // Sortir sense publicar: es demana abans de perdre res.
  const guarda=ev=>{if(ev.type==='cancel'||ev.target===d||ev.target.closest?.('[data-close]'))if($('#cvPub')&&brut()&&!confirm('Hi ha canvis sense publicar. Vols sortir i perdre’ls?')){ev.preventDefault();ev.stopImmediatePropagation()}};
  for(const t of['click','cancel'])d.addEventListener(t,guarda,true);d.addEventListener('close',()=>{for(const t of['click','cancel'])d.removeEventListener(t,guarda,true)},{once:true});

  $('#cvPub').onclick=async()=>{msg('');neteja();const btn=$('#cvPub'),x=recull();
   for(const y of Object.values(x.info.dies||{}))if(!C.ordre(y)){tab('hor');return msg('Revisa les hores: no van en ordre.')}
   if(E.docs.some(q=>!q.t||!C.url(q.u))){tab('inf');return msg('Cada document necessita un nom i un enllaç que comenci per https://.')}
   if(x.info.mapa&&!C.url(x.info.mapa)){tab('hor');return msg('L’enllaç del mapa ha de començar per https://.')}
   if(E.teams.some(t=>{const l=E.teams.filter(q=>q.n===t.n).flatMap(q=>q.legs).filter(Boolean);return new Set(l).size!==l.length})){tab('rel');return msg('Hi ha un nedador repetit en un mateix relleu.')}
   if(E.teams.some(t=>t.ok&&t.legs.some(k=>!k))){tab('rel');return msg('Un equip confirmat ha de tenir totes les postes.')}
   const rows=x.rows.filter(r=>{const a=actual.get(r.swimmer_key);return!a||Object.keys(r).some(k=>k!=='versio'&&JSON.stringify(r[k])!==JSON.stringify(a[k]&&k==='relleus'?C.postes(C.equips([a]),a.swimmer_key):a[k]))}),canviInfo=JSON.stringify(x.info)!==JSON.stringify(JSON.parse(inici).info),canviPr=JSON.stringify(x.pr)!==JSON.stringify(JSON.parse(inici).pr),n=actius().length;
   if(!rows.length&&!canviInfo&&!canviPr)return msg('No hi ha canvis per publicar.');
   if(canviInfo&&!n&&!rows.length)return msg('Convoca algú abans de publicar la informació.');
   const sl=cata?actius().filter(k=>K.includes(k)&&lic(k)!=='s').length:0,av=sl?`${sl===1?'Un convocat no té':sl+' convocats no tenen'} la llicència catalana marcada.\n\n`:'';
   if(!confirm(av+(canviInfo?`Publicar la competició a ${n===1?'una família':n+' famílies'}?`:rows.length===1?'Publicar el canvi a una família?':rows.length?`Publicar els canvis a ${rows.length} famílies?`:'Publicar les proves noves?')))return;
   btn.disabled=true;btn.textContent='Publicant…';
   const{error}=rows.length||canviInfo?await sb.rpc('competicio_publica',{p_ev:e.ev,p_info:canviInfo?x.info:null,p_versio:desat?.versio||0,p_rows:rows}):{};btn.disabled=false;btn.textContent='Publica els canvis';
   if(error){console.warn(error);return msg(/CONFLICTE_CONVOCATORIA/.test(error.message)?'Un altre entrenador ha fet canvis. Tanca i torna a obrir abans de publicar.':/NOMES_COORDINADOR/.test(error.message)?'Hi ha convocats d’altres grups: els horaris i la informació comuna els publica el coordinador.':'No s’ha publicat res. Comprova la connexió o els permisos.')}
   // Les proves individuals són a S.plan, com quan s'assignen des de Competicions. Els relleus que hi pogués haver no es toquen.
   if(canviPr){const pl=planOf(pid);sws.forEach((s,i)=>{const ind=new Set(prog.filter(v=>!v.relay).map(v=>v.n)),l=[...(pl[s.id]||[]).filter(n=>!ind.has(n)),...[...E.pr.get(K[i])].sort((a,b)=>a-b)];if(l.length)pl[s.id]=l;else delete pl[s.id]});if(pid!==e.ev&&S.plan[e.ev])delete S.plan[e.ev];save();nsSync(false)}
   if(d.open&&$('#cvPub')===btn)d.close();toast('Publicat a CNE Nedadors.');CONV.carrega()};
 });
 // ——— Lectura de l'editor ———
 function actius(){return[...K.filter((k,i)=>['prevista','confirmada'].includes($('#cvSt'+i).value)),...[...actual.values()].filter(a=>!K.includes(a.swimmer_key)&&a.estat!=='descartada').map(a=>a.swimmer_key)]}
 function entrenos(){const A=new Set(actius()),L=ASSIST.sessions(window.assistGrups?.()||[],{},e.date,e.end_date).map(s=>{const du=ASSIST.due(s.g,s.d),f=du.filter(m=>A.has(m.k)).length;return{...s,fora:f,hi:du.length-f}}).filter(s=>s.fora);
  // La primera vegada es marquen els que toquen segons el que hi ha publicat; després mana el que toca l'entrenador.
  E.vist??=new Set();E.ent??=new Set(Array.isArray(info.ent)?info.ent:[]);for(const s of L)if(!E.vist.has(s.id)){E.vist.add(s.id);if(C.afecta(info,e,s))E.ent.add(s.id)}return L}
 function recull(){const A=new Set(actius()),T=E.teams.map(t=>({...t,legs:t.legs.map(k=>A.has(k)?k:'')}));
  const rows=sws.map((s,i)=>{const k=K[i],estat=$('#cvSt'+i).value;if(!estat)return null;const rel=C.postes(T,k);return{...e,swimmer_key:k,estat,hora:$('#cvH'+i).value.trim(),notes:$('#cvN'+i).value.trim(),relleus:rel,relleu:A.has(k)&&!rel.length&&E.no.has(k)?'no':'pendent',versio:actual.get(k)?.versio||0}}).filter(Boolean);
  // Convocats que no són a la llista d'aquest mòbil: només se'ls actualitza el relleu, si ha canviat.
  for(const a of actual.values())if(!K.includes(a.swimmer_key)){const{updated_at,...r}=a,rel=C.postes(T,a.swimmer_key);rows.push({...r,relleus:rel,relleu:rel.length?'pendent':r.relleu})}
  const D={};for(const b of document.querySelectorAll('[data-cvdia]')){const o={};for(const c of b.querySelectorAll('[data-cvh]'))if(C.esHora(c.value))o[c.dataset.cvh]={h:c.value,...(b.querySelector(`[data-cvo="${c.dataset.cvh}"]`).value?{ok:1}:{})};D[b.dataset.cvdia]=o}
  const L=entrenos(),def=L.every(s=>E.ent.has(s.id)===C.afecta(null,e,s)),av=$('#cvA').value.trim(),lloc=$('#cvL').value.trim(),mapa=$('#cvM').value.trim();
  return{rows,pr:K.map(k=>[...E.pr.get(k)].sort((a,b)=>a-b)),info:{dies:D,...(lloc&&lloc!==e.city?{lloc}:{}),...(mapa?{mapa}:{}),...(E.mat.size?{material:[...E.mat]}:{}),...(v=>v?{obs:v}:{})($('#cvO').value.trim()),...(E.docs.length?{docs:E.docs.map(x=>({...x}))}:{}),...(av||E.avisos.length?{avisos:[...(av?[{d:todayISO(),t:av}]:[]),...E.avisos].slice(0,10)}:{}),...(def?{}:{ent:L.filter(s=>E.ent.has(s.id)).map(s=>s.id)})}}}
 const inici=JSON.stringify(recull());
};
