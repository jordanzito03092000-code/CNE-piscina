// Classificacions: accés als campionats de Catalunya (FCN) i d'Espanya (RFEN). Qui té el temps, què falta i fins quan.
// Dades a minimes-data.js (scripts/minimes-extract.py), estat de cada normativa a minimes-estat.js i càlculs a shared/classif.js.
// minimaFor() també la fa servir la fitxa del nedador.
const MIN_CATS=['Aleví','Infantil','Júnior','Absolut'];
const minSets=()=>(typeof MINIMES_DATA==='object'&&MINIMES_DATA.sets)||[];
const minPast=s=>!!s.date&&s.date<todayISO();
const minPoolKey=pool=>pool&&pool!=='25 m'&&String(pool)!=='25'?'50':'25';
const minEvOrder=k=>{const [d,st]=k.split('|');return STROKES.findIndex(x=>x[0]===st)*10000+Number(d)};

// Columna de la taula que toca a un nedador (sexe + any). Si n'hi ha més d'una (p. ex. Absolut i Sub-20), la més fàcil.
function minCol(set,sw){
 if(!sw||!sw.year||!sw.sex)return -1;const y=Number(sw.year);let best=-1,bt=-1;
 set.cols.forEach((c,i)=>{if(c.sex===sw.sex&&c.ranges.some(([a,b])=>y>=a&&y<=b)){const any=Object.values(set.times['25'])[0][i];if(any>bt){bt=any;best=i}}});
 return best;
}
function minTime(set,col,d,st,pool){const r=set.times[minPoolKey(pool)]?.[`${d}|${st}`];return r?r[col]:null}

// Millor marca de cada nedador/prova (cache curta per no recalcular-ho a cada crida).
let _minBest=null,_minBestAt=0;
function minBestMap(){if(!_minBest||Date.now()-_minBestAt>3000){_minBest=analyse(allMarks());_minBestAt=Date.now()}return _minBest}
const minBestT=b=>b?(b.entry||b.mark?.t||null):null;

// Per a la fitxa: mínimes de la propera competició de cada federació que li toca. diff = millor marca − mínima (≤0 = feta).
function minimaFor(sw,d,st,pool='25 m'){
 if(!sw)return [];const b=minBestMap().get(`${sw.id}|${pool}|${d}|${st}`);const best=minBestT(b);const out=[];
 ['FCN','RFEN'].forEach(org=>{
  const cat=officialCat(sw.year);
  const sets=minSets().filter(s=>s.org===org&&!minPast(s)&&s.cat===cat).sort((a,b)=>(a.date||'9').localeCompare(b.date||'9'));
  for(const s of sets){const c=minCol(s,sw);if(c<0)continue;const t=minTime(s,c,d,st,pool);if(t==null)continue;
   out.push({name:s.short,org,t,diff:best!=null?Math.round((best-t)*100)/100:null,set:s.id,date:s.date||''});break}
 });
 return out.filter(x=>x.diff!=null);
}

// ——— Classificacions ———
const CL=CLASSIF,CL_ORG={FCN:'Catalunya',RFEN:'Espanya'};
const clObert=new Set();// nedadors desplegats: 'campionat|nedador'
const clMarques=()=>{const o=new Map();for(const m of allMarks()){const l=o.get(m.sw.id)||o.set(m.sw.id,[]).get(m.sw.id);if(m.t)l.push({d:m.d,st:m.st,pool:m.pool,t:m.t,date:m.comp.date});if(m.entry)l.push({d:m.d,st:m.st,pool:m.pool,t:m.entry,date:''})}return o};
const clEstat=s=>(typeof MINIMES_ESTAT==='object'&&MINIMES_ESTAT.sets?.[s.id])||null;
const clDia=d=>dmyY(d).replace(/ \d{4}$/,'');
// Llicència: la marca l'entrenador (la FAN no la publica). Sense marcar, queda «per confirmar».
// Es desa al compte amb els plans (PLA.lic), i la veuen tots els entrenadors. Sense connexió queda al mòbil i s'envia després.
const clClau=id=>{const s=S.swimmers.find(x=>x.id===id);return s?nsKey(s):id};// la mateixa a tots els mòbils
const clLic=(sw,org)=>window.PLA?.lic?.get(clClau(sw),org)||'';
const clProva=x=>evName(x.d,x.st);
const clPct=r=>((r-1)*100).toFixed(1).replace('.',',')+' %';
const CL_E={ok:['ok','✓','Té el temps'],data:['data','↻','Cal repetir-la'],prop:['prop','~','A prop'],lluny:['lluny','·','Encara lluny']};
// Les quatre referències en una línia: com més a la dreta, més ràpid. Cada una té color, forma i text.
const clForma={marca:(x,y)=>`<circle cx="${x}" cy="${y}" r="7" class="cl-b"/>`,obj:(x,y)=>`<path d="M${x} ${y-8}l8 8-8 8-8-8z" class="cl-g"/>`,prev:(x,y)=>`<path d="M${x} ${y-7}l8 14h-16z" class="cl-l"/>`,min:(x,y)=>`<rect x="${x-3}" y="${y-13}" width="6" height="26" rx="3" class="cl-v"/>`};
const clIco=k=>`<svg class="cl-i" viewBox="0 0 28 28" aria-hidden="true">${clForma[k](14,14)}</svg>`;
function clProvaHTML(x,obj,set){const P=[['prev',x.prev],['min',x.min],['obj',obj],['marca',x.t]].filter(p=>p[1]),ts=P.map(p=>p[1]),lo=Math.min(...ts),hi=Math.max(...ts),pd=(hi-lo)*.06||.5,W=320,X=t=>14+(hi+pd-t)/(hi-lo+2*pd)*(W-28),e=CL_E[x.estat];
 const val=(k,n,t)=>`<div>${clIco(k)}<span><b>${t?fmtC(t):'—'}</b><small>${n}</small></span></div>`;
 return`<div class="cl-p"><div class="cl-ph"><strong>${esc(clProva(x))}</strong><span class="mm ${e[0]}">${e[1]} ${e[2]}</span></div>
 <svg class="cl-t" viewBox="0 0 ${W} 32" role="img" aria-label="${esc(clProva(x))}: marca ${fmtC(x.t)}, mínima ${fmtC(x.min)}"><line x1="6" x2="${W-6}" y1="16" y2="16"/>${P.map(([k,t])=>clForma[k](X(t).toFixed(1),16)).join('')}</svg>
 <div class="cl-vs">${val('marca','Millor marca',x.t)}${val('min','Mínima',x.min)}${val('obj',obj?'Objectiu':'Sense objectiu',obj)}${val('prev',x.prev?'Mínima 25-26':set.prev?'No hi era':'Sense dada',x.prev)}</div>
 <p class="muted small">${x.estat==='ok'?`Compta: feta el ${dmyY(x.date)}, ${fmtC(-x.falta)} s per sota.`:x.estat==='data'?`${x.date?`La va fer el ${dmyY(x.date)}, fora de les dates que compten (del ${dmyY(set.from)} al ${dmyY(set.to)}).`:'És el temps d’una inscripció i no en sabem la data. Cal comprovar-la.'}${x.val2?` La millor dins de dates: ${fmtC(x.val2.t)} en piscina de ${x.val2.pool} m, a ${fmtC(Math.max(0,x.val2.t-x.val2.min))} s de la mínima.`:''}`:`Li falten ${fmtC(x.falta)} s (un ${clPct(x.r)}).${x.val?'':' Aquesta marca és fora de dates.'}${x.millor?` Té ${fmtC(x.millor.t)}, però fora de dates.`:''}`} Piscina de ${x.pool} m.</p></div>`}
function clNedador(set,sw,r){const k=set.id+'|'+sw.id,ok=r.files.filter(x=>x.estat==='ok'),l=clLic(sw.id,set.org),ins=clLic(sw.id,'INS:'+set.id)==='s',ps=CL.passos(set,r,l,ins,todayISO()),e=CL_E[r.estat],p=r.files[0],tot=S.clTot===k,F=tot?r.files:r.files.filter((x,i)=>i<3||x.estat==='ok');
 const G=typeof PRIVAT==='object'&&PRIVAT.objectiu||(()=>null);
 return`<details class="cl-n" data-cl="${esc(k)}"${clObert.has(k)?' open':''}><summary><span class="cl-s ${e[0]}">${e[1]}</span><span class="cl-nm"><strong>${esc(sw.name)}</strong><small>${ok.length?ok.map(x=>esc(clProva(x))).join(', '):r.estat==='data'?`${esc(clProva(p))}: temps fet, però ${p.date?'fora de dates':'sense data'}`:`${esc(clProva(p))}, a ${fmtC(p.falta)} s`}</small>${ok.length?`<small class="cl-lic ${ins?'s':l}">${ins?'✓ Inscripció confirmada':l==='s'?'✓ Compleix els requisits':l==='n'?'✕ Li falta la llicència':'? Llicència per confirmar'}</small>`:''}</span></summary>
 <div class="cl-b0">${F.map(x=>clProvaHTML(x,G(sw.id,x.d,x.st,x.pool),set)).join('')}${r.files.length>F.length?`<button class="ghost" data-cltot="${esc(k)}">Totes les proves (${r.files.length})</button>`:''}
 <ol class="cl-ps"><li class="${ps.minima}">${ps.minima==='si'?'Ha fet la mínima':'Encara no ha fet la mínima'}</li><li class="${ps.req}">${ps.req==='si'?'Compleix els requisits que podem comprovar':'Requisits: '+esc(ps.falta.join(', '))}</li><li class="${ps.ins}">${ps.ins==='si'?'Inscripció confirmada per vosaltres':ps.ins==='tard'?`Sense confirmar, i el termini va acabar el ${clDia(set.close)}`:`Inscripció sense confirmar${set.close?', fins al '+clDia(set.close):''}`}</li></ol>${ps.req!=='no'||ins?`<button class="ghost" data-clins="${esc(sw.id)}|${esc(set.id)}|${ins?'':'s'}">${ins?'Treu la confirmació':'La inscripció ja està feta'}</button>`:''}
 <div class="cl-ll"><span>Té llicència ${set.org}?</span><div class="seg" role="group" aria-label="Llicència ${set.org}">${[['s','Sí'],['n','No'],['','No ho sé']].map(([v,n])=>`<button type="button" data-cllic="${esc(sw.id)}|${set.org}|${v}" aria-pressed="${l===v}">${n}</button>`).join('')}</div></div><button class="link" data-sw="${esc(sw.id)}">Totes les marques de ${esc(sw.name.split(' ')[0])}</button></div></details>`}
function clTaula(s){const f=k=>s.cols.map((c,i)=>({c,i})).filter(x=>x.c.sex===k),cap=x=>x.c.ranges.map(([a,b])=>a===b?a:a<=0?`≤${b}`:b>=9999?`${a}+`:`${a}-${String(b).slice(2)}`).join(', ');
 const keys=Object.keys(s.times['50']).sort((a,b)=>minEvOrder(a)-minEvOrder(b));
 return ['F','M'].map(sx=>`<h4>${sx==='F'?'Noies':'Nois'}</h4><table class="mtable"><thead><tr><th class="mpool">50 m<small>25 m</small></th>${f(sx).map(x=>`<th>${esc(x.c.label)}<small>${cap(x)}</small></th>`).join('')}</tr></thead><tbody>${keys.map(k=>{const[d,st]=k.split('|');return`<tr><td>${esc(evName(d,st))}</td>${f(sx).map(x=>`<td>${fmtC(s.times['50'][k][x.i])}<small>${fmtC(s.times['25'][k]?.[x.i])}</small></td>`).join('')}</tr>`}).join('')}</tbody></table>`).join('')}
// Un intent fallit no invalida les mínimes que ja teníem, però s'ha de veure. Un dia sol pot ser la web de la federació; avisa si ha fallat l'últim intent o si fa més de 3 dies.
const clVella=(e,avui)=>!!e?.int&&(e.res==='error'||!e.ok||CL.dies(e.ok,avui)>3);
const CL_RES={igual:'sense canvis',nova:'primera lectura d’aquesta versió',canvi:'el PDF ha canviat',treta:'la normativa ja no hi és',error:'la web no ha respost'};
const clFont=e=>e?`<ul class="cl-u cl-font"><li>Última consulta correcta: ${e.ok?dmyY(e.ok):'sense data guardada'}.</li><li>Últim intent: ${e.int?`${dmyY(e.int)}, ${CL_RES[e.res]||'sense resultat'}`:'sense data guardada'}.</li><li>Versió del document: ${esc((e.h||'').slice(0,8))||'desconeguda'}${e.pub?`, publicada el ${dmyY(e.pub)}`:', sense data de publicació'}${e.des?`. La tenim des del ${dmyY(e.des)}`:''}.</li><li>Revisió humana: ${e.rev?'pendent':e.rh?`feta el ${dmyY(e.rh)}`:'cap de registrada'}.</li></ul>`:'';
function clCampionat(s,sws,mk,avui){const fs=CL.fase(s,avui),R=sws.map(sw=>({sw,r:CL.mira(s,sw,mk.get(sw.id)||[])})).filter(x=>x.r&&x.r.files.length&&(officialCat(x.sw.year)===s.cat||['ok','data','prop'].includes(x.r.estat)));
 const sense=sws.filter(w=>officialCat(w.year)===s.cat&&w.sex&&!R.some(x=>x.sw===w)),falten=sws.filter(w=>officialCat(w.year)===s.cat&&!w.sex);
 const n=k=>R.filter(x=>x.r.estat===k),O=['ok','data','prop','lluny'],est=clEstat(s),q=s.to?CL.dies(avui,s.to):null;
 R.sort((a,b)=>O.indexOf(a.r.estat)-O.indexOf(b.r.estat)||b.r.files.filter(x=>x.estat==='ok').length-a.r.files.filter(x=>x.estat==='ok').length||a.r.files[0].r-b.r.files[0].r);
 const veu=R.filter(x=>x.r.estat!=='lluny'),lluny=n('lluny');
 return`<section class="card cl-c"><h3>${esc(s.name)}</h3><div class="muted small">${s.date?dmyY(s.date):'Sense data'}${s.place?' · '+esc(s.place):''} · ${esc(s.cat)}</div>
 ${fs==='obert'?`<div class="cl-q${q<=30?' ara':''}"><b>${q===0?'Últim dia':q===1?'Queda 1 dia':`Queden ${q} dies`}</b> per fer la marca, fins al ${clDia(s.to)}</div>`:`<div class="cl-q fet"><b>${fs==='fet'?'Ja s’ha nedat':'Ja no compten marques noves'}</b>${fs==='tancat'?`. Inscripcions fins al ${clDia(s.close)}`:''}</div>`}
 ${!est?.rev&&clVella(est,avui)?`<div class="cl-q ara"><b>${est?.res==='error'?'L’última consulta ha fallat.':'Fa dies que no es comprova.'}</b> ${est?.ok?`La normativa es va poder llegir per última vegada el ${dmyY(est.ok)}.`:'No consta cap consulta correcta amb data.'} Es mostra l’última dada bona.</div>`:''}
 ${est?.rev?`<div class="cl-q ara"><b>Pendent de revisar:</b> ${esc(est.rev)} Es mostra l’última dada bona.</div>`:''}
 <div class="cl-3">${[['ok','Tenen el temps'],['data','Cal repetir'],['prop','A prop']].map(([k,l])=>`<div class="${k}"><b>${n(k).length}</b><span>${CL_E[k][1]} ${l}</span></div>`).join('')}</div>
 ${veu.length?veu.map(x=>clNedador(s,x.sw,x.r)).join(''):'<p class="muted" style="margin:12px 0 0">Ara mateix cap nedador del club hi és a prop.</p>'}
 ${sense.length?`<p class="muted small"><b>Encara sense marca:</b> ${sense.map(w=>esc(w.name)).join(', ')}.</p>`:''}${falten.length?`<p class="muted small"><b>Falta saber si són nois o noies:</b> ${falten.map(w=>esc(w.name)).join(', ')}.</p>`:''}
 ${lluny.length?`<details class="prog" data-clx="l|${s.id}"${clObert.has('l|'+s.id)?' open':''}><summary>Encara lluny (${lluny.length})</summary>${lluny.map(x=>clNedador(s,x.sw,x.r)).join('')}</details>`:''}
 <details class="prog" data-clx="i|${s.id}"${clObert.has('i|'+s.id)?' open':''}><summary>Com s’hi entra</summary><ul class="cl-u"><li>${esc(s.crit||'')}</li><li>Compten les marques del ${dmyY(s.from)} al ${dmyY(s.to)}, amb cronometratge electrònic${s.org==='RFEN'?' o semiautomàtic':''}.</li><li>Inscripcions fins al ${dmyY(s.close)}.</li><li>${esc(s.lic||'')}</li></ul><p class="muted small">${est?.rev?'Pendent de revisar':fs==='fet'?'Caducada':est?.rh?'Revisada per una persona':'Llegida pel programa, sense revisió humana registrada'}. Llegida de la <a href="${esc(s.url)}" target="_blank" rel="noopener">normativa ${esc(s.org)} 2026-27</a> el ${dmyY(MINIMES_DATA.checked)}. ${s.prev?`Mínima anterior: <a href="${esc(s.prev.url)}" target="_blank" rel="noopener">normativa 2025-26</a>, mateixa edat, només orientativa.`:'De la temporada 2025-26 no hi ha cap referència verificada.'}</p>${clFont(est)}</details>
 <details class="prog" data-clx="t|${s.id}"${clObert.has('t|'+s.id)?' open':''}><summary>Taula de mínimes</summary>${clTaula(s)}</details></section>`}
function drawMinimes(){
 S.mOrg=S.mOrg||'FCN';const avui=todayISO(),sws=allSwimmers();
 if(!MIN_CATS.includes(S.mCat)){const n=MIN_CATS.map(c=>sws.filter(s=>officialCat(s.year)===c).length);S.mCat=MIN_CATS[n.indexOf(Math.max(...n))]||'Infantil'}
 $('#main').innerHTML=`
 ${segHTML('rView',[['marques','Marques'],['millors','Millors'],['minimes','Classificacions']],'minimes').replace('class="seg"','class="seg big"')}
 ${segHTML('mOrg',[['FCN','Catalunya'],['RFEN','Espanya']],S.mOrg)}
 <div class="chips" id="mCat" style="margin:10px 0">${MIN_CATS.map(c=>`<button class="chip" data-v="${c}" aria-pressed="${c===S.mCat}">${c}</button>`).join('')}</div>
 <div class="cl-ley">${[['marca','Millor marca'],['obj','Objectiu'],['prev','Mínima 25-26 (orientativa)'],['min','Mínima']].map(([k,n])=>`<span>${clIco(k)}${n}</span>`).join('')}</div>
 <div id="mList"></div>`;
 bindSeg('rView',v=>{S.rView=v;save();drawResults()});
 bindSeg('mOrg',v=>{S.mOrg=v;save();paintMinimes()});
 $('#mCat').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.mCat=b.dataset.v;$$('#mCat button').forEach(x=>x.setAttribute('aria-pressed',x===b));save();paintMinimes()};
 $('#mList').addEventListener('toggle',e=>{const k=e.target.dataset?.cl||e.target.dataset?.clx;if(k)e.target.open?clObert.add(k):clObert.delete(k)},true);
 $('#mList').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.sw)swimmerSheet(d.sw);
  if(d.cltot){S.clTot=d.cltot;paintMinimes()}
  if(d.clins!=null){const[id,s,v]=d.clins.split('|');PLA.lic.posa(clClau(id),'INS:'+s,v);paintMinimes()}
  if(d.cllic!=null){const[id,org,v]=d.cllic.split('|');PLA.lic.posa(clClau(id),org,v);paintMinimes()}};
 paintMinimes();
}
function paintMinimes(){const el=$('#mList'),avui=todayISO(),sws=allSwimmers(),mk=clMarques();
 const sets=minSets().filter(s=>s.org===S.mOrg&&s.cat===S.mCat).sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')),ara=sets.filter(s=>CL.fase(s,avui)!=='fet'),fets=sets.filter(s=>CL.fase(s,avui)==='fet');
 if(!sets.length){el.innerHTML=`<p class="empty">${S.mOrg==='FCN'&&S.mCat==='Aleví'?'A Catalunya els alevins no tenen mínimes: s’hi entra per rànquing. Encara no tenim cap font oficial per calcular-lo.':'No hi ha mínimes per a aquesta categoria.'}</p>`;return}
 el.innerHTML=(sws.length?'':'<p class="empty">Entra amb el teu compte d’entrenador a Ajustos per veure qui té les mínimes.</p>')+ara.map(s=>clCampionat(s,sws,mk,avui)).join('')+(fets.length?`<details class="prog cl-fets" data-clx="fets"${clObert.has('fets')?' open':''}><summary>Campionats ja nedats (${fets.length})</summary>${fets.map(s=>clCampionat(s,sws,mk,avui)).join('')}</details>`:'')}
