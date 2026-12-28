'use strict';
// ——— Proposta de proves per a una competició (Competicions → Proposta de proves) ———
// Per a cada nedador, les proves que més li convenen (càlculs a shared/tria.js) i el motiu. L'entrenador accepta o canvia:
// queda a S.plan com a «previstes», igual que tocant-les a «Proves que pot nedar». No inscriu ningú a Clupik.
const TR_OBERT=new Set();let trCat='',trDesfes=null;
const trHref=id=>'#competicions/'+encodeURIComponent(id);
function trDades(e){const mk=clMarques(),sets=minSets(),out=new Set(S.relayOut?.[e.id]||[]),proper=fanEvents().filter(x=>x.program?.events?.length&&x.start>e.start);
 return S.swimmers.filter(s=>s.year&&TRIA.individuals(e,s).length).map(sw=>{const k=nsKey(sw),cat=officialCat(sw.year),ms=[...(mk.get(k)||[]),...(sw.id!==k?mk.get(sw.id)||[]:[])];
  const r=TRIA.proposa(e,{id:k,year:sw.year,sex:sw.sex,cat},{marques:ms,sets,prefs:PRIVAT.prefs(e.id,k),objectiu:(d,st)=>PRIVAT.objectiu(k,d,st,'25 m'),properes:proper});
  const ind=new Set(r.proves.map(x=>x.ev.n)),pla=(S.plan?.[e.id]?.[sw.id]||[]).filter(n=>ind.has(n)),prop=r.proves.filter(x=>x.tria).map(x=>x.ev.n);
  return{sw,k,cat,...r,pla,prop,ns:pla.length?pla:prop,fora:out.has(sw.id)}})}
const trTe=(x,k)=>x.proves.some(p=>x.ns.includes(p.ev.n)&&p.motius.some(m=>k.includes(m.k)));
const trCurt=s=>s.short||s.name;
function trMotiu(m){const s=m.set;return{
 data:()=>['data','↻',`Cal repetir-la: va fer ${fmtC(m.vell.t)}${m.vell.pool==='50'?' (50 m)':''}, però ${m.vell.date?'fora de dates':'sense data'} per a ${esc(trCurt(s))}`],
 prop:()=>['prop','~',`A ${fmtC(m.falta)} s de la mínima: ${esc(trCurt(s))}`],cami:()=>['','·',`A ${fmtC(m.falta)} s de la mínima: ${esc(trCurt(s))}`],
 ok:()=>['ok','✓',`Ja té la mínima: ${esc(trCurt(s))}`],ultima:()=>['ult','!',`Última jornada amb aquesta prova abans del ${clDia(s.to)}`],
 vol:()=>['vol','★','La vol nedar'],no:()=>['no','✕','Prefereix no nedar-la'],nova:()=>['','○',m.estil?'Encara no té cap marca en aquest estil':'Encara no hi té marca'],
 objectiu:()=>['vol','◆',`A ${fmtC(m.falta)} s del seu objectiu`]}[m.k]()}
const trMarca=p=>p.marca?fmtC(p.marca):p.altra?fmtC(p.altra)+' (50 m)':'sense marca';
const trMot=p=>p.motius.map(m=>{const[c,i,t]=trMotiu(m);return`<li class="${c}"><i aria-hidden="true">${i}</i>${t}</li>`}).join('');
function trNedador(e,x){const id=x.sw.id,acc=x.pla.length>0,sel=x.proves.filter(p=>x.ns.includes(p.ev.n)),alt=x.proves.filter(p=>!x.ns.includes(p.ev.n)),mes=x.pla.length>x.limit.n;
 if(x.fora)return`<section class="card tr-n fora"><div class="tr-h"><div><strong>${esc(x.sw.name)}</strong><small>${esc(x.cat)} · No ve</small></div><button class="ghost" data-trfora="${esc(id)}">Sí que ve</button></div></section>`;
 const j=TRIA.justes(e,x.ns);
 return`<section class="card tr-n${acc?' acc':''}"><div class="tr-h"><div><strong>${esc(x.sw.name)}</strong><small>${esc(x.cat)}${acc?` · ✓ ${x.pla.length===1?'1 prevista':x.pla.length+' previstes'}`:''}</small></div>${acc?`<button class="ghost" data-trtreu="${esc(id)}">Treu-les</button>`:sel.length?`<button class="btn" data-tracc="${esc(id)}" aria-label="Accepta la proposta de ${esc(x.sw.name)}">Accepta</button>`:''}</div>
 ${sel.map(p=>`<div class="tr-p"><div><strong>${esc(evLabel(p.ev))}</strong><span>${trMarca(p)}</span></div>${p.motius.length?`<ul>${trMot(p)}</ul>`:''}</div>`).join('')||'<p class="muted" style="margin:8px 0 0">Cap prova no destaca. Tria-les tu mateix.</p>'}
 ${j.map(([a,b,m])=>`<p class="tr-w">Poc descans: ${esc(evLabel(a))} i ${esc(evLabel(b))} van ${m?'amb una sola prova entremig':'seguides'}.</p>`).join('')}${mes?`<p class="tr-w">${x.limit.norma?`El reglament permet ${x.limit.n} proves per sessió`:`Són més de ${x.limit.n} proves en un dia`}.</p>`:''}
 <details data-tro="${esc(id)}"${TR_OBERT.has(id)?' open':''}><summary>Canvia les proves</summary><div class="tr-t">${x.proves.map(p=>`<button type="button" data-trp="${esc(id)}|${p.ev.n}" aria-pressed="${x.ns.includes(p.ev.n)}"><span>${esc(evLabel(p.ev))}</span><small>${trMarca(p)}</small></button>`).join('')}</div>${alt.some(p=>p.motius.some(m=>m.k!=='nova'))?`<div class="tr-a">${alt.filter(p=>p.motius.some(m=>m.k!=='nova')).map(p=>`<div class="tr-p"><div><strong>${esc(evLabel(p.ev))}</strong></div><ul>${trMot(p)}</ul></div>`).join('')}</div>`:''}<button class="link" data-trfora="${esc(id)}">No ve a aquesta competició</button></details></section>`}
// En obrir l'app directament aquí, la clau dels nedadors (nedadors-sync.js) encara no s'ha carregat.
addEventListener('DOMContentLoaded',()=>{const r=route();if(r.tab==='competicions'&&r.arg)render()});
function drawTria(id){if(typeof nsKey!=='function')return;const e=fanEvents().find(x=>x.id===id);$('#title').textContent='Proposta de proves';
 if(!e?.program?.events?.length){$('#main').innerHTML='<a class="as-back" href="#competicions">‹ Competicions</a><p class="empty">Aquesta competició encara no té programa de proves.</p>';return}
 const X=trDades(e),cats=[...new Set(X.map(x=>x.cat))].sort((a,b)=>CATS.indexOf(a)-CATS.indexOf(b));if(!cats.includes(trCat))trCat='';
 const O=X.filter(x=>!trCat||x.cat===trCat),ve=O.filter(x=>!x.fora),q=x=>x.fora?9:trTe(x,['data'])?0:trTe(x,['prop'])?1:trTe(x,['cami','vol','objectiu'])?2:3,L=[...O].sort((a,b)=>q(a)-q(b)||a.sw.name.localeCompare(b.sw.name,'ca')),pend=ve.filter(x=>!x.pla.length&&x.prop.length);
 const senseAny=S.swimmers.filter(s=>!s.year),n=k=>ve.filter(x=>trTe(x,k)).length,cl=e.deadline?.close;
 $('#main').innerHTML=`<div class="as-top"><a class="as-back" href="#competicions">‹ Competicions</a></div><section class="card"><h3>${esc(e.title)}</h3><p class="muted small" style="margin:2px 0 0">${dmyY(e.start)}${e.city?' · '+esc(e.city):''}</p>${cl&&daysTo(cl)>=0?`<div class="cl-q${daysTo(cl)<=7?' ara':''}"><b>${daysTo(cl)===0?'Avui':daysTo(cl)===1?'Demà':`D’aquí a ${daysTo(cl)} dies`}</b> tanquen les inscripcions, ${clDia(cl)}</div>`:''}
 <div class="cl-3"><div class="data"><b>${n(['data'])}</b><span>↻ Cal repetir</span></div><div class="prop"><b>${n(['prop'])}</b><span>~ Mínima a prop</span></div><div class="ult"><b>${n(['ultima'])}</b><span>! Última jornada</span></div></div>
 ${pend.length?`<button class="btn tr-all" data-trtot>Accepta les ${pend.length} propostes</button>`:ve.some(x=>x.pla.length)?'<button class="btn tr-all" data-trcopia>Copia la llista per a Clupik</button>':''}<p class="muted small" style="margin:8px 0 0">El nedador veu les proves acceptades com a previstes. No l’inscriu a Clupik.</p>${senseValidar('proves')}</section>
 ${S.swimmers.length?`<div class="chips" style="margin:0 0 12px"><button class="chip" data-trcat="" aria-pressed="${!trCat}">Tots</button>${cats.map(c=>`<button class="chip" data-trcat="${c}" aria-pressed="${c===trCat}">${c}</button>`).join('')}</div>`:'<p class="empty">Afegeix els nedadors a Ajustos per veure la proposta.</p>'}${L.map(x=>trNedador(e,x)).join('')}
 ${pend.length&&ve.some(x=>x.pla.length)?'<button class="ghost tr-all" data-trcopia>Copia la llista per a Clupik</button>':''}${senseAny.length?`<p class="muted small">Falta l’any de naixement de ${esc(senseAny.map(s=>s.name).join(', '))}.</p>`:''}
 <details class="prog" style="margin-top:12px"><summary>Com es fa la proposta</summary><ul class="cl-u"><li>Primer, les marques que cal repetir i les mínimes a prop (fins a un 6 %, i pesen més les de menys d’un 3 %), sobretot si no hi ha cap més jornada amb aquella prova a temps.</li><li>Després, el que el nedador vol nedar i el seu objectiu. No es proposa mai una prova que prefereix no nedar.</li><li>Als més petits no es miren mínimes: es busca que provin tots els estils. A infantil s’hi afegeix com a molt una prova nova, i a júnior i absolut cap.</li><li>Fins a 3 proves, sense passar del límit del reglament i evitant dues de seguides. El descans es calcula amb l’ordre del programa, perquè encara no hi ha horaris.</li><li>Les marques són de piscina de 25 m. Només es compten les jornades que ja tenen programa.</li></ul></details>`;
 const refes=()=>{const y=scrollY;drawTria(id);scrollTo(0,y)};
 const desa=(msg,fn)=>{const abans=JSON.stringify([S.plan?.[id]||{},S.relayOut?.[id]||null]);fn();save();refes();if(!msg)return;toast(msg);const t=$('#toast'),b=document.createElement('button');b.type='button';b.textContent='Desfés';b.onclick=()=>{const[p,o]=JSON.parse(abans);S.plan[id]=p;S.relayOut=S.relayOut||{};if(o)S.relayOut[id]=o;else delete S.relayOut[id];save();t.classList.remove('show');if(route().arg===id)refes()};t.append(b);clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),6000)};
 // Posa les proves individuals d'un nedador sense tocar els relleus que ja tingués previstos.
 const posa=(x,ns)=>{const p=planOf(id),ind=new Set(x.proves.map(q=>q.ev.n)),l=[...(p[x.sw.id]||[]).filter(n=>!ind.has(n)),...ns];if(l.length)p[x.sw.id]=l;else delete p[x.sw.id]};
 $('#main').ontoggle=null;$$('#main [data-tro]').forEach(d=>d.ontoggle=()=>d.open?TR_OBERT.add(d.dataset.tro):TR_OBERT.delete(d.dataset.tro));
 $$('#main button').forEach(b=>b.onclick=()=>{const d=b.dataset,un=k=>X.find(x=>x.sw.id===k);
  if('trcat'in d){trCat=d.trcat;refes()}
  else if(d.tracc){const x=un(d.tracc);desa(`Previst: ${x.sw.name}`,()=>posa(x,x.prop))}
  else if(d.trtreu){const x=un(d.trtreu);desa('Proves tretes',()=>posa(x,[]))}
  else if('trtot'in d)desa(`${pend.length} propostes acceptades`,()=>pend.forEach(x=>posa(x,x.prop)));
  else if(d.trp){const i=d.trp.lastIndexOf('|'),x=un(d.trp.slice(0,i)),n=+d.trp.slice(i+1);desa('',()=>posa(x,x.ns.includes(n)?x.ns.filter(q=>q!==n):[...x.ns,n]));$$('#main [data-trp]').find(q=>q.dataset.trp===d.trp)?.focus({preventScroll:true})}
  else if(d.trfora){const x=un(d.trfora);TR_OBERT.delete(x.sw.id);desa(x.fora?`${x.sw.name} torna a comptar`:`${x.sw.name} no ve. També surt dels relleus`,()=>{S.relayOut=S.relayOut||{};const l=new Set(S.relayOut[id]||[]);if(x.fora)l.delete(x.sw.id);else{l.add(x.sw.id);posa(x,[])}S.relayOut[id]=[...l];if(!l.size)delete S.relayOut[id]})}
  else if('trcopia'in d){const t=e.title+'\n\n'+X.filter(x=>x.pla.length&&!x.fora).map(x=>`${x.sw.name} (${x.sw.year})\n`+x.proves.filter(p=>x.pla.includes(p.ev.n)).map(p=>`  P${p.ev.n} ${evLabel(p.ev)}: ${p.marca?fmtC(p.marca):'NT'}`).join('\n')).join('\n\n');
   Promise.resolve().then(()=>navigator.clipboard.writeText(t)).then(()=>toast('Llista copiada'),()=>sheet(`${sheetHead('Llista per a Clupik')}<textarea readonly rows="14" style="width:100%">${esc(t)}</textarea>`))}})}
