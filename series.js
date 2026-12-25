'use strict';
// ——— Sèries de les competicions (pestanya Competicions) ———
// Les sèries (privades, vegeu privat.js; s'actualitzen soles amb la FAN) porten, per a cada PDF de sèries / llistat de sortida / inscrits,
// les proves (hora, sèries, inscrits) i les files del C.N. Escaldes (sèrie, carril, temps d'inscripció).
// Els PDF es guarden a Supabase i, un cop vistos, en aquest mòbil, així es poden obrir, desar o compartir des del mòbil.
// Comprovacions: inscripcions previstes (marcades a «Proves que pot nedar») que no surten a les sèries,
// inscrits que no surten a les sèries, nedadors que podrien nedar i no tenen cap prova, i el límit de proves.
let SD=(typeof PRIVAT!=='undefined'&&PRIVAT.series)||{docs:[]};
function setSeries(d){SD=d||{docs:[]};pdfBlobs.clear()}
const SER_NAME={Lliure:'lliure',Esquena:'esquena','Braça':'braça',Papallona:'papallona',Estils:'estils'};
const serDocs=id=>SD.docs.filter(d=>d.ev===id);
const startDoc=id=>serDocs(id).filter(d=>d.kind!=='inscrits').sort((a,b)=>(b.changed||'').localeCompare(a.changed||''))[0]||null;
const inscritsDoc=id=>serDocs(id).find(d=>d.kind==='inscrits')||null;
const serEvLabel=ev=>{const sx=ev.sex==='F'?'fem.':ev.sex==='M'?'masc.':ev.sex==='X'?'mixt':'';
 const what=ev.stroke?SER_NAME[ev.stroke]||ev.stroke:(ev.what||ev.name).toLowerCase();return `${ev.relay?ev.legs+'×'+ev.dist:ev.dist||''} ${what}${sx?' '+sx:''}`.trim()};
const nameKey=t=>fold(t).replace(/[^a-z ]/g,' ').split(/\s+/).filter(Boolean).sort().join(' ');
// Nedador de l'app que correspon a una fila de les sèries (mateixa identitat que la pestanya Resultats, o el nom).
function serSwimmer(r){if(r.relay)return null;return S.swimmers.find(s=>r.sid&&(s.fanId===r.sid||s.id==='fan-'+r.sid))||S.swimmers.find(s=>nameKey(s.name)===nameKey(r.nm))||null}
// Prova del programa de la normativa ↔ prova de les sèries.
const sameEvent=(p,ev)=>!!p.relay===!!ev.relay&&p.dist===ev.dist&&(p.stroke||'')===(ev.stroke||'')&&(p.sex==='X'||ev.sex==='X'||!ev.sex||p.sex===ev.sex)&&(!p.stroke?fold(p.name).replace(/[^a-z]/g,'').includes(fold(ev.what).replace(/[^a-z]/g,'').slice(0,8)):true);
function seriesEventsFor(doc,p){const byN=doc.events.find(ev=>ev.n===p.n&&sameEvent(p,ev));return byN?[byN]:doc.events.filter(ev=>sameEvent(p,ev))}
// Inscripcions previstes per competició (es marquen tocant les proves a «Proves que pot nedar»).
const planOf=id=>(S.plan=S.plan||{},S.plan[id]=S.plan[id]||{});
function togglePlan(evId,swId,n){const p=planOf(evId);const l=p[swId]=p[swId]||[];const i=l.indexOf(n);if(i>=0)l.splice(i,1);else l.push(n);if(!l.length)delete p[swId];save()}
const isPlanned=(evId,swId,n)=>!!S.plan?.[evId]?.[swId]?.includes(n);
const limitOf=e=>{for(const l of e.program?.limits||[]){const m=fold(l).match(/(\d+)\s+proves?\s+individuals?/);if(m)return Number(m[1])}return null};
const lane=r=>r.heat!=null?`S${r.heat} · C${r.lane}`:'';

function serAnalyse(e,doc){
 const rows=doc.club.map(r=>({...r,sw:serSwimmer(r),ev:doc.events.find(x=>x.n===r.n)}));
 const ind=rows.filter(r=>!r.relay),rel=rows.filter(r=>r.relay);
 const people=new Map();for(const r of ind){const k=r.sw?r.sw.id:'n:'+nameKey(r.nm);const o=people.get(k)||{name:r.sw?r.sw.name:r.nm,sw:r.sw,rows:[]};o.rows.push(r);people.set(k,o)}
 const out={rows,ind,rel,people,missingPlan:[],extraPlan:[],missingIns:[],noEntry:[],over:[],limit:limitOf(e)};
 // Previstes que no surten a les sèries.
 const plan=S.plan?.[e.id]||{},prog=e.program?.events||[];
 for(const [swId,ns] of Object.entries(plan)){const sw=S.swimmers.find(s=>s.id===swId);if(!sw)continue;
  for(const n of ns){const p=prog.find(x=>x.n===n);if(!p)continue;const evs=seriesEventsFor(doc,p);
   const ok=p.relay?rel.some(r=>evs.some(ev=>ev.n===r.n)):ind.some(r=>r.sw===sw&&evs.some(ev=>ev.n===r.n));
   if(!ok)out.missingPlan.push({sw,p})}}
 if(Object.keys(plan).length)for(const r of ind){if(!r.sw||!plan[r.sw.id])continue;const ns=plan[r.sw.id];if(!ns.some(n=>{const p=prog.find(x=>x.n===n);return p&&seriesEventsFor(doc,p).some(ev=>ev.n===r.n)}))out.extraPlan.push(r)}
 // Llistat d'inscrits de la FAN contra les sèries.
 const ins=inscritsDoc(e.id);
 if(ins&&ins!==doc)for(const r of ins.club){const evI=ins.events.find(x=>x.n===r.n);if(!evI)continue;
  const found=doc.club.some(x=>(r.relay?x.relay:nameKey(x.nm)===nameKey(r.nm))&&(()=>{const evS=doc.events.find(y=>y.n===x.n);return evS&&evS.dist===evI.dist&&evS.stroke===evI.stroke&&!!evS.relay===!!evI.relay&&(evS.sex===evI.sex||evS.sex==='X'||evI.sex==='X')})());
  if(!found)out.missingIns.push({r,ev:evI})}
 // Nedadors del club que podrien nedar alguna prova i no surten a les sèries.
 if(prog.length){const inSeries=new Set(ind.map(r=>r.sw?.id).filter(Boolean)),names=new Set(ind.map(r=>nameKey(r.nm)));
  for(const sw of S.swimmers){if(!sw.year||inSeries.has(sw.id)||names.has(nameKey(sw.name)))continue;if(prog.some(p=>!p.relay&&canSwim(p,sw)))out.noEntry.push(sw)}}
 if(out.limit)for(const p of people.values())if(p.rows.length>out.limit)out.over.push(p);
 return out;
}

function serRowsByEvent(a){const by=new Map();for(const r of a.rows){const l=by.get(r.n)||[];l.push(r);by.set(r.n,l)}
 return [...by.entries()].sort((x,y)=>x[0]-y[0]).map(([n,rs])=>{const ev=rs[0].ev||{n,name:''};
  return `<div class="ser-ev"><div class="ser-h"><b>P${n}</b> ${esc(serEvLabel(ev))}${ev.time?` <span class="muted">· ${esc(ev.time)}</span>`:''}<span class="muted small"> · ${ev.entries} inscrits${ev.heats?`, ${ev.heats} sèr.`:''}</span></div>
  ${rs.sort((x,y)=>(x.heat||0)-(y.heat||0)||(x.lane||0)-(y.lane||0)).map(r=>`<div class="ser-r"><span class="ln">${esc(lane(r))}</span><span class="grow">${esc(r.sw?r.sw.name:r.nm)}</span><span class="tm">${esc(r.entry||'')}</span></div>`).join('')}</div>`}).join('')}
function serRowsBySwimmer(a){return [...a.people.values()].sort((x,y)=>x.name.localeCompare(y.name,'ca')).map(p=>
 `<div class="ser-ev"><div class="ser-h"><b>${esc(p.name)}</b> <span class="muted small">· ${p.rows.length} ${p.rows.length===1?'prova':'proves'}${a.limit&&p.rows.length>a.limit?' <span class="warn">(més del límit)</span>':''}</span></div>
 ${p.rows.sort((x,y)=>x.n-y.n).map(r=>`<div class="ser-r"><span class="ln">P${r.n}${r.ev?.time?' · '+esc(r.ev.time):''}</span><span class="grow">${esc(r.ev?serEvLabel(r.ev):'')} <span class="muted small">${esc(lane(r))}</span></span><span class="tm">${esc(r.entry||'')}</span></div>`).join('')}</div>`).join('')
 +(a.rel.length?`<div class="ser-ev"><div class="ser-h"><b>Relleus</b></div>${a.rel.map(r=>`<div class="ser-r"><span class="ln">P${r.n}${r.ev?.time?' · '+esc(r.ev.time):''}</span><span class="grow">${esc(r.ev?serEvLabel(r.ev):'')} <span class="muted small">${esc(r.nm)} · ${esc(lane(r))}</span></span><span class="tm">${esc(r.entry||'')}</span></div>`).join('')}</div>`:'')}

function checksHTML(e,a){const L=[];
 const plan=S.plan?.[e.id]||{},planned=Object.values(plan).reduce((s,l)=>s+l.length,0);
 if(a.missingPlan.length)L.push(`<div class="chk bad"><b>Previstes que no surten a les sèries (${a.missingPlan.length})</b>${a.missingPlan.map(x=>`<div>${esc(x.sw.name)} · ${esc(x.p.relay?x.p.name:evLabel(x.p))}</div>`).join('')}</div>`);
 else if(planned)L.push(`<div class="chk ok">Les ${planned} inscripcions previstes surten totes a les sèries.</div>`);
 if(a.missingIns.length)L.push(`<div class="chk bad"><b>Al llistat d’inscrits però no a les sèries (${a.missingIns.length})</b>${a.missingIns.map(x=>`<div>${esc(x.r.nm)} · ${esc(serEvLabel(x.ev))}</div>`).join('')}</div>`);
 if(a.over.length)L.push(`<div class="chk bad"><b>Més de ${a.limit} proves individuals</b>${a.over.map(p=>`<div>${esc(p.name)} · ${p.rows.length} proves</div>`).join('')}</div>`);
 if(planned&&a.extraPlan.length)L.push(`<div class="chk info"><b>A les sèries però no marcades com a previstes (${a.extraPlan.length})</b>${a.extraPlan.map(r=>`<div>${esc(r.sw.name)} · ${esc(r.ev?serEvLabel(r.ev):'P'+r.n)}</div>`).join('')}</div>`);
 if(a.noEntry.length)L.push(`<details class="chk info"><summary><b>Nedadors del club sense cap prova (${a.noEntry.length})</b></summary><div class="muted small">Per any i sexe podrien nedar alguna prova, però no surten a les sèries.</div>${a.noEntry.map(s=>`<div>${esc(s.name)} <span class="muted small">${s.year}</span></div>`).join('')}</details>`);
 if(!planned&&e.program?.events?.length)L.push(`<p class="muted small" style="margin:6px 0 0">Per comprovar que no falta ningú, marca a «Proves que pot nedar» les proves on has inscrit cada nedador.</p>`);
 return L.join('')}

function seriesHTML(e){
 const doc=startDoc(e.id);
 if(!doc){const l=e.links.find(k=>k.kind==='series'||k.kind==='sortida');
  return l?`<div class="ser-box"><b>Sèries publicades a la FAN.</b> <span class="muted small">L’app les llegirà a la propera actualització (cada matí i cada tarda).</span></div>`:''}
 const a=serAnalyse(e,doc),n=daysTo(e.start),soon=n>=-1&&n<=7,fresh=daysTo(doc.changed)>=-2;
 const total=doc.events.reduce((s,x)=>s+x.entries,0),bad=a.missingPlan.length+a.missingIns.length+a.over.length;
 const kindTxt=doc.kind==='sortida'?'Llistat de sortida':'Sèries';
 const name=doc.file.split('/').pop();
 return `<details class="ser" data-k="ser-${esc(e.id)}"${soon?' open':''}><summary>${kindTxt} del club <span class="muted small">· ${a.people.size} nedadors, ${a.ind.length} proves${a.rel.length?`, ${a.rel.length} relleus`:''}</span>${fresh?` <span class="badge gold">${doc.first===doc.changed?'Noves':'Actualitzades'}</span>`:''}${bad?` <span class="pill urgent">${bad} a revisar</span>`:''}</summary>
 <div class="ser-actions"><button class="btn ghost sm" data-view="${esc(doc.file)}" data-name="${esc(name)}" data-title="${esc(e.title)}">Obre el PDF</button><button class="btn ghost sm" data-pdf="${esc(doc.file)}" data-name="${esc(name)}">Desa o comparteix</button></div>
 <p class="muted small" style="margin:6px 0">${doc.events.length} proves · ${total} inscripcions en total · ${doc.kb} kB · llegit el ${dmy(doc.changed)}${doc.hlRows?` · <span class="hl-note">files del club marcades en groc al PDF</span>`:''}</p>
 ${checksHTML(e,a)}
 ${segHTML('serv-'+e.id,[['p','Per prova'],['n','Per nedador']],S.serView||'p').replace('class="seg"','class="seg ser-seg"')}
 <div class="ser-list">${(S.serView||'p')==='n'?serRowsBySwimmer(a):serRowsByEvent(a)}</div>
 <p class="muted small">S = sèrie · C = carril · temps d’inscripció (NT = sense temps).</p></details>`}

// Avís a dalt de Competicions quan hi ha sèries noves o coses a revisar.
function seriesAlertHTML(events){const t=todayISO();const L=[];
 for(const e of events){if((e.end||e.start)<t)continue;const doc=startDoc(e.id);if(!doc)continue;const a=serAnalyse(e,doc);const bad=a.missingPlan.length+a.missingIns.length+a.over.length;
  if(daysTo(e.start)<=7||bad)L.push(`<div class="list-row"><div class="grow"><strong>${esc(e.title)}</strong><div class="muted small">${dmy(e.start)} · ${a.people.size} nedadors, ${a.ind.length} proves</div></div>${bad?`<span class="pill urgent">${bad} a revisar</span>`:`<button class="pill" data-view="${esc(doc.file)}" data-name="${esc(doc.file.split('/').pop())}" data-title="${esc(e.title)}">PDF</button>`}</div>`)}
 return L.length?`<section class="card" aria-label="Sèries"><h3>Sèries publicades</h3>${L.join('')}</section>`:''}

// Desa o comparteix el PDF (WhatsApp, Fitxers...). El fitxer es carrega abans perquè l'iPhone obri el menú al moment.
const pdfBlobs=new Map();
function preloadPdfs(){for(const b of $$('#main [data-pdf],#main [data-view]')){const f=b.dataset.pdf||b.dataset.view;if(!pdfBlobs.has(f))pdfBlobs.set(f,PRIVAT.pdf(f).catch(()=>null))}}
async function sharePdf(file,name){
 let blob=pdfBlobs.get(file);blob=blob&&typeof blob.then==='function'?await blob:blob;
 if(!blob){try{blob=await PRIVAT.pdf(file)}catch{}}
 if(!blob){toast('No s’ha pogut obrir el PDF. Prova-ho amb connexió.');return}
 const f=new File([blob],name,{type:'application/pdf'});
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return}}catch(err){if(err.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
// Visor de PDF dins l'app (pdf.js). A l'iPhone, una app d'inici que obre un PDF propi el mostra a pantalla
// completa sense botó per tornar; així el PDF s'obre en una finestra amb «Tanca» i funciona també sense cobertura.
let pdfLib=null;
const loadPdfLib=()=>pdfLib||(pdfLib=import('./lib/pdfjs/pdf.min.mjs').then(m=>{m.GlobalWorkerOptions.workerSrc=new URL('lib/pdfjs/pdf.worker.min.mjs',location.href).href;return m}));
async function viewPdf(file,name,title){
 let dlg=$('#pdfView');
 if(!dlg){dlg=document.createElement('dialog');dlg.id='pdfView';document.body.appendChild(dlg)}
 dlg.innerHTML=`<div class="pv-top"><button class="pv-close" data-pv-close>‹ Tanca</button><div class="pv-title">${esc(title||name)}</div><button class="pv-btn" data-pv-zoom="-1" aria-label="Allunya">−</button><button class="pv-btn" data-pv-zoom="1" aria-label="Apropa">+</button><button class="pv-btn" data-pv-share aria-label="Desa o comparteix"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg></button></div><div class="pv-pages"><p class="muted pv-msg">Carregant el PDF…</p></div>`;
 dlg.showModal();document.body.classList.add('pv-on');
 const close=()=>{dlg.close()};dlg.onclose=()=>{document.body.classList.remove('pv-on');dlg.innerHTML=''};
 dlg.querySelector('[data-pv-close]').onclick=close;
 dlg.querySelector('[data-pv-share]').onclick=()=>sharePdf(file,name);
 const box=dlg.querySelector('.pv-pages');let zoom=1,pdf=null,gen=0;
 const draw=async()=>{const my=++gen;const w=box.clientWidth-16,dpr=Math.min(window.devicePixelRatio||1,3);box.innerHTML='';
  for(let i=1;i<=pdf.numPages;i++){if(my!==gen)return;const pg=await pdf.getPage(i);const v0=pg.getViewport({scale:1});const css=w*zoom/v0.width;const v=pg.getViewport({scale:css*dpr});
   const c=document.createElement('canvas');c.width=Math.floor(v.width);c.height=Math.floor(v.height);c.style.width=Math.floor(v.width/dpr)+'px';c.style.height=Math.floor(v.height/dpr)+'px';box.appendChild(c);
   await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise}};
 $$('#pdfView [data-pv-zoom]').forEach(b=>b.onclick=()=>{const z=Math.min(3,Math.max(1,zoom+Number(b.dataset.pvZoom)*0.5));if(z!==zoom&&pdf){zoom=z;draw()}});
 try{const lib=await loadPdfLib();let blob=pdfBlobs.get(file);blob=blob&&typeof blob.then==='function'?await blob:blob;
  if(!blob)blob=await PRIVAT.pdf(file);if(!blob)throw new Error('sense PDF');
  pdf=await lib.getDocument({data:new Uint8Array(await blob.arrayBuffer())}).promise;await draw()}
 catch(err){console.warn(err);box.innerHTML=`<p class="pv-msg">No s’ha pogut obrir el PDF${navigator.onLine?'':' (sense connexió)'}. <button class="link" data-pv-share2>Desa o comparteix</button></p>`;const b=box.querySelector('[data-pv-share2]');if(b)b.onclick=()=>sharePdf(file,name)}
}
function bindSeries(redraw){
 $$('#main [data-view]').forEach(b=>b.onclick=()=>viewPdf(b.dataset.view,b.dataset.name,b.dataset.title));
 $$('#main [data-pdf]').forEach(b=>b.onclick=()=>sharePdf(b.dataset.pdf,b.dataset.name));
 $$('#main .ser-seg').forEach(g=>g.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;S.serView=b.dataset.v;save();redraw()});
 $$('#main [data-plan]').forEach(b=>b.onclick=()=>{const [ev,sw,n]=b.dataset.plan.split('|');togglePlan(ev,sw,Number(n));redraw()});
 preloadPdfs();
}
if(typeof module!=='undefined')module.exports={serEvLabel,sameEvent,limitOf};
