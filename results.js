'use strict';
// ——— Pestanya Resultats ———
// Marques oficials dels nedadors del club a les competicions de la FAN (privades, vegeu privat.js; s'actualitzen soles)
// i marques afegides a mà en aquest mòbil (S.manual). La millor marca de cada prova té en compte també els temps
// d'inscripció de les sèries: si el temps d'inscripció és millor que cap resultat, es mostra com a millor marca.
const RD_BUIT={comps:[],swimmers:[],marks:[],checked:''};
let RD=PRIVAT.resultats||RD_BUIT;
// L'iPhone manté l'app oberta en segon pla: en obrir-la o tornar-hi es mira si a Supabase hi ha resultats o sèries nous i es repinta.
let rdFetchedAt=0;
async function refreshResults(force){
 if(!force&&Date.now()-rdFetchedAt<5*60e3)return false;
 try{const r=await PRIVAT.actualitza();
  if(r==='entra'){if(force)toast('Entra amb el teu compte d’entrenador a Ajustos.');return false}
  rdFetchedAt=Date.now();
  if(r==='nou'){aplicaPrivat();try{syncFanSwimmers()}catch(e){console.warn(e)}if(['resultats','inici','competicions'].includes(route().tab)&&!document.activeElement?.matches('input,select,textarea'))render()}
  if(force)toast(r==='nou'?'Resultats actualitzats.':'Ja tens els resultats més nous.');
  return r==='nou'}
 catch(e){console.warn(e);if(force)toast('Sense connexió: es mostren els últims resultats desats.');return false}}
function aplicaPrivat(){RD=PRIVAT.resultats||RD_BUIT;if(typeof setSeries==='function')setSeries(PRIVAT.series)}
// Sense el compte d'entrenador no hi ha resultats: són dades de menors i ja no són a la web pública.
const entraHTML=()=>PRIVAT.connectat()?'':`<section class="card alert"><h3>Entra per veure els resultats</h3><p style="margin:0 0 10px">Els resultats dels nedadors ja no són públics. Entra una vegada amb el teu compte d’entrenador i quedaran també en aquest mòbil per quan no hi hagi cobertura.</p><button class="btn" data-entra style="width:100%">Entra</button></section>`;
document.addEventListener('click',e=>{if(e.target.closest('[data-entra]')){$('#settingsBtn').click();setTimeout(()=>{$('#nsEmail')?.scrollIntoView({block:'center'});$('#nsEmail')?.focus()},80)}});
// Temps amb centèsimes: 2:23,40 · 39,29
const fmtC=s=>{if(!Number.isFinite(s))return '—';const c=Math.round(s*100),m=Math.floor(c/6000),sec=Math.floor(c%6000/100),cc=String(c%100).padStart(2,'0');return m?`${m}:${String(sec).padStart(2,'0')},${cc}`:`${sec},${cc}`};
const fmtDiff=d=>(d<0?'−':'+')+fmtC(Math.abs(d));
const evName=(d,st)=>`${d} ${({Lliure:'lliures',Esquena:'esquena','Braça':'braça',Papallona:'papallona',Estils:'estils'})[st]||st}`;
const dmyY=s=>{const d=D(s);return `${d.getDate()} ${MON3[d.getMonth()]} ${d.getFullYear()}`};
const R_STROKES=[['','Tots'],['Lliure','Crol'],['Esquena','Esquena'],['Braça','Braça'],['Papallona','Papallona'],['Estils','Estils']];
// Categories oficials per any de naixement (normativa Lligues Catalanes FCN / Lliga Andorrana FAN 2026-27, iguals per a noies i nois).
// Edat = any en què acaba la temporada (setembre-agost) − any de naixement. 2026-27: Prebenjamí 2018-2019, Benjamí 2016-2017,
// Aleví 2014-2015, Infantil 2012-2013, Júnior 2009-2011, Absolut 2008 i anteriors. Màster (FAN): 25 anys o més l'any en què comença la temporada.
const OFFICIAL_AGES=[['Prebenjamí',0,9],['Benjamí',10,11],['Aleví',12,13],['Infantil',14,15],['Júnior',16,18],['Absolut',19,200]];
const seasonEnd=(iso=todayISO())=>{const [y,m]=iso.split('-').map(Number);return m>=9?y+1:y};
function officialCat(year,iso){if(!year)return '';const a=seasonEnd(iso)-Number(year);return (OFFICIAL_AGES.find(([,lo,hi])=>a>=lo&&a<=hi)||[''])[0]}
const isMasterAge=(year,iso)=>!!year&&seasonEnd(iso)-1-Number(year)>=25;
const catLabel=(year)=>{const c=officialCat(year);return c?c+(isMasterAge(year)?' · edat màster':''):''};
// Confirmació de l'any: documents de la FAN on surt amb aquest any i proves per anys on encaixa.
function yearProof(s){if(!s.docs)return '';const n=s.docs.length,ok=(s.okDocs||[]).length,bad=(s.badDocs||[]).length;
 return bad?`Any a revisar: surt a ${n} documents, però ${bad} proves no hi quadren`:`Any confirmat a ${n} documents de la FAN${ok?` (${ok} amb proves per anys)`:''}`}
// Les fitxes de nedadors (pestanya Ritmes) s'omplen soles amb les dades dels resultats: nom, any, sexe, categoria i,
// si no en té, una referència de ritme per estil (la millor marca de 100 m, o la distància més propera).
// Baixes del club (RD.gone): s'esborren del mòbil la fitxa, les marques a mà, les proves previstes i els relleus.
// Es queden a S.fanSeen perquè no tornin a aparèixer.
function removeGone(){const gone=new Set(RD.gone||[]);if(!gone.size||!S.swimmers)return;
 const isG=s=>gone.has(s.fanId)||gone.has(String(s.id).replace(/^fan-/,''));
 const out=S.swimmers.filter(isG);const ids=new Set(out.map(s=>s.id));
 const nMan=(S.manual||[]).filter(m=>gone.has(m.s)||ids.has(m.s)).length;
 if(!out.length&&!nMan)return;
 S.swimmers=S.swimmers.filter(s=>!isG(s));S.manual=(S.manual||[]).filter(m=>!gone.has(m.s)&&!ids.has(m.s));
 for(const ev of Object.values(S.plan||{}))for(const id of ids)delete ev[id];
 for(const k of Object.keys(S.relayOut||{}))S.relayOut[k]=S.relayOut[k].filter(id=>!ids.has(id));
 S.fanSeen=[...new Set([...(S.fanSeen||[]),...gone])];save()}
// Fitxes duplicades: una fitxa feta a mà (p. ex. «Nom Cognom») i la de la FAN de la mateixa persona
// («Nom Cognom Segon»). Si tots els noms de la fitxa a mà surten al nom de la FAN, és el mateix any i només hi ha un candidat,
// s'ajunten: es queda la fitxa de la FAN amb les referències de ritme, marques a mà, proves previstes i relleus de totes dues.
const nameToks=n=>fold(n).replace(/[^a-z ]/g,' ').split(/\s+/).filter(Boolean);
function mergeDupes(){let n=0;
 for(const m of [...S.swimmers]){if(m.fanId||!m.year)continue;const mt=nameToks(m.name);if(mt.length<2)continue;
  const c=RD.swimmers.filter(f=>f.year===Number(m.year)&&mt.every(t=>nameToks(f.name).includes(t)));if(c.length!==1)continue;const f=c[0];
  let t=S.swimmers.find(x=>x.fanId===f.id);
  if(!t){m.fanId=f.id;m.name=f.name;if(!m.sex&&f.sex)m.sex=f.sex;n++;continue}
  // Referències: mana la de la fitxa a mà (la va posar l'entrenador) si la de la FAN és automàtica.
  for(const [pool,byS] of Object.entries(m.refs||{}))for(const [st,r] of Object.entries(byS||{})){t.refs=t.refs||{};t.refs[pool]=t.refs[pool]||{};const o=t.refs[pool][st];if(!o||o.src==='FAN')t.refs[pool][st]=r}
  if(!t.sex&&m.sex)t.sex=m.sex;if(m.group&&!t.group)t.group=m.group;
  const mk='man-'+fold(m.name).replace(/[^a-z0-9]+/g,'-');
  (S.manual||[]).forEach(x=>{if(x.s===m.id||x.s===mk){x.s=f.id;x.name=f.name;x.year=f.year}});
  for(const ev of Object.values(S.plan||{}))if(ev[m.id]){ev[t.id]=[...new Set([...(ev[t.id]||[]),...ev[m.id]])];delete ev[m.id]}
  for(const k of Object.keys(S.relayOut||{}))S.relayOut[k]=[...new Set(S.relayOut[k].map(id=>id===m.id?t.id:id))];
  if(S.swimmer===m.id)S.swimmer=t.id;
  S.swimmers=S.swimmers.filter(x=>x!==m);n++}
 return n}
function syncFanSwimmers(){
 removeGone();
 if(!RD.swimmers.length)return 0;S.fanSeen=S.fanSeen||[];const best=analyse(allMarks());let added=0;
 for(const f of RD.swimmers){
  let s=S.swimmers.find(x=>x.fanId===f.id)||S.swimmers.find(x=>!x.fanId&&fold(x.name).replace(/[^a-z ]/g,'')===fold(f.name).replace(/[^a-z ]/g,''));
  if(!s){if(S.fanSeen.includes(f.id))continue;s={id:'fan-'+f.id,name:f.name,refs:{}};S.swimmers.push(s);added++}
  if(!S.fanSeen.includes(f.id))S.fanSeen.push(f.id);
  s.fanId=f.id;if(!s.year&&f.year)s.year=f.year;if(!s.sex&&f.sex)s.sex=f.sex;
  const cat=officialCat(s.year);if(cat&&(!s.group||OFFICIAL_AGES.some(o=>o[0]===s.group)))s.group=cat;
  s.refs=s.refs||{};
  for(const [st] of STROKES){if(s.refs['25 m']?.[st])continue;
   const opts=[...best.values()].filter(b=>b.sw.id===f.id&&b.st===st&&b.pool==='25 m'&&b.mark).sort((a,b)=>Math.abs(Math.log(a.d/100))-Math.abs(Math.log(b.d/100)));
   if(opts[0]&&opts[0].d>=50){(s.refs['25 m']=s.refs['25 m']||{})[st]={t:opts[0].mark.t,d:opts[0].d,src:'FAN'}}}
 }
 mergeDupes();save();return added;
}
const R_DIST={Lliure:[25,50,100,200,400,800,1500],Esquena:[25,50,100,200],'Braça':[25,50,100,200],Papallona:[25,50,100,200],Estils:[100,200,400]};

// Totes les marques juntes (oficials + manuals), amb nedador i competició.
function allMarks(){
 const sw=new Map(RD.swimmers.map(s=>[s.id,s])),cp=new Map(RD.comps.map(c=>[c.id,c]));
 const off=RD.marks.map(m=>({...m,pool:RD.pool||'25 m',sw:sw.get(m.s),comp:cp.get(m.c)})).filter(m=>m.sw&&m.comp);
 const man=(S.manual||[]).map(m=>{const s=sw.get(m.s)||{id:m.s,name:m.name,year:m.year||null,sex:m.sex||''};
  return {...m,sw:s,comp:{id:'man-'+m.id,title:m.compTitle,date:m.date,city:'',manual:true},status:''}});
 return [...off,...man];
}
function manualSwimmers(){const ids=new Set(RD.swimmers.map(s=>s.id));const out=new Map();(S.manual||[]).forEach(m=>{if(!ids.has(m.s))out.set(m.s,{id:m.s,name:m.name,year:m.year||null,sex:m.sex||''})});return [...out.values()]}
const allSwimmers=()=>[...RD.swimmers,...manualSwimmers()].sort((a,b)=>a.name.localeCompare(b.name,'ca'));

// Per a cada nedador i prova (piscina + distància + estil): ordre cronològic, millor marca personal (MMP) en cada moment
// i millor marca actual (tenint en compte els temps d'inscripció).
function analyse(marks){
 const groups=new Map();
 marks.forEach(m=>{const k=`${m.sw.id}|${m.pool}|${m.d}|${m.st}`;(groups.get(k)||groups.set(k,[]).get(k)).push(m)});
 const best=new Map();
 for(const [k,list] of groups){
  list.sort((a,b)=>a.comp.date.localeCompare(b.comp.date));
  let prev=Infinity,top=null;
  for(const m of list){if(!m.t){m.pb=false;continue}
   const ref=Math.min(prev,m.entry||Infinity);
   m.pb=Number.isFinite(ref)&&m.t<ref; // millora la seva millor marca (o el temps d'inscripció)
   m.first=!Number.isFinite(ref);
   prev=Math.min(prev,m.t);if(!top||m.t<top.t)top=m}
  // Temps d'inscripció millor que qualsevol resultat (marca feta en una competició que no és de la FAN).
  const ent=list.filter(m=>m.entry).sort((a,b)=>a.entry-b.entry)[0];
  const b={key:k,sw:list[0].sw,pool:list[0].pool,d:list[0].d,st:list[0].st,mark:top,n:list.filter(m=>m.t).length};
  if(ent&&(!top||ent.entry<top.t)){b.entry=ent.entry;b.entryComp=ent.comp}
  if(top)top.isBest=!b.entry;
  if(top||b.entry)best.set(k,b);
 }
 return best;
}

function drawResults(){
 S.rView=S.rView||'marques';
 if(S.rView==='minimes'&&typeof drawMinimes==='function'){drawMinimes();return}
 const sws=allSwimmers(),comps=[...RD.comps].reverse();
 $('#main').innerHTML=`${entraHTML()}
 ${segHTML('rView',[['marques','Marques'],['millors','Millors marques'],...(typeof drawMinimes==='function'?[['minimes','Mínimes']]:[])],S.rView).replace('class="seg"','class="seg big"')}
 <input type="search" class="search" id="rQ" placeholder="Cerca: nedador, competició, 200 lliures…" value="${esc(S.rQ||'')}" aria-label="Cerca resultats">
 <div class="chips" id="rStroke" style="margin-bottom:10px">${R_STROKES.map(([v,l])=>`<button class="chip" data-v="${v}" aria-pressed="${v===(S.rStroke||'')}">${l}</button>`).join('')}</div>
 <div class="row field">
  <div><select id="rSw" aria-label="Nedador"><option value="">Tots els nedadors</option>${sws.map(s=>`<option value="${esc(s.id)}"${s.id===S.rSw?' selected':''}>${esc(s.name)}</option>`).join('')}</select></div>
  <div><select id="rCat" aria-label="Categoria"><option value="">Totes les categories</option>${OFFICIAL_AGES.map(([c])=>`<option${c===S.rCat?' selected':''}>${c}</option>`).join('')}</select></div>
 </div>
 <div class="row field">
  <div><select id="rDist" aria-label="Distància"><option value="">Totes les distàncies</option>${[25,50,100,200,400,800,1500].map(d=>`<option value="${d}"${String(d)===String(S.rDist||'')?' selected':''}>${d} m</option>`).join('')}</select></div>
 </div>
 <div class="field" id="rCompWrap"${S.rView==='millors'?' hidden':''}><select id="rComp" aria-label="Competició"><option value="">Totes les competicions</option>${comps.map(c=>`<option value="${esc(c.id)}"${c.id===S.rComp?' selected':''}>${esc(c.title)} · ${dmyY(c.date)}</option>`).join('')}</select></div>
 <div id="rList"></div>
 <p class="muted small" style="margin:14px 4px">Resultats oficials de la FAN (fan.ad), llegits dels PDF de resultats i de sèries. Última revisió: ${RD.checked?dmyY(RD.checked):'—'} (es revisa cada hora). <button class="link" id="rRefresh" style="min-height:32px">Actualitza ara</button> <b>MMP</b> = millora la seva millor marca o el temps d’inscripció. Piscina de 25 m.</p>
 <button class="fab" id="rNew">＋ Marca</button>`;
 bindSeg('rView',v=>{S.rView=v;save();drawResults()});
 $('#rQ').oninput=e=>{S.rQ=e.target.value;save();paintResults()};
 $('#rStroke').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.rStroke=b.dataset.v;$$('#rStroke button').forEach(x=>x.setAttribute('aria-pressed',x===b));save();paintResults()};
 $('#rSw').onchange=e=>{S.rSw=e.target.value;save();paintResults()};
 $('#rCat').onchange=e=>{S.rCat=e.target.value;save();paintResults()};
 $('#rDist').onchange=e=>{S.rDist=e.target.value;save();paintResults()};
 $('#rComp').onchange=e=>{S.rComp=e.target.value;save();paintResults()};
 $('#rNew').onclick=()=>editMark();
 $('#rRefresh').onclick=()=>refreshResults(true);
 paintResults();
}

function filtered(){
 const all=allMarks();const best=analyse(all);
 const q=fold(S.rQ||'').split(/\s+/).filter(Boolean);
 const match=(m)=>(!S.rSw||m.sw.id===S.rSw)&&(!S.rCat||officialCat(m.sw.year)===S.rCat)&&(!S.rStroke||m.st===S.rStroke)&&(!S.rDist||String(m.d)===String(S.rDist))&&
  (!q.length||q.every(w=>fold(`${m.sw.name} ${m.comp?.title||''} ${m.comp?.city||''} ${evName(m.d,m.st)} ${m.d}m ${strokeName(m.st)} ${m.sw.year||''}`).includes(w)));
 return {all,best,match};
}

function markRow(m,showName=true,showComp=false){
 const delta=m.t&&m.entry?m.t-m.entry:null;
 const badges=[m.pb?'<span class="rb pb">MMP</span>':'',m.isBest?'<span class="rb best" title="Millor marca actual">★</span>':'',m.status==='DSQ'?'<span class="rb dsq">Desqualificat</span>':'',m.manual||m.comp?.manual?'<span class="rb">a mà</span>':''].join('');
 return `<div class="rrow"${m.id&&m.comp?.manual?` data-man="${esc(m.id)}"`:''}>
  <div class="grow">${showName?`<button class="link rname" data-sw="${esc(m.sw.id)}">${esc(m.sw.name)}</button>`:''}
   <div class="rmeta">${esc(evName(m.d,m.st))}${m.pool&&m.pool!=='25 m'?' · P50':''}${showComp?` · ${esc(m.comp.title)} · ${dmyY(m.comp.date)}`:''}${m.rank?` · ${m.rank}a posició`:''}</div>
   ${delta!=null?`<div class="rmeta">Inscripció ${fmtC(m.entry)} · <span class="${delta<0?'up':'down'}">${fmtDiff(delta)}</span></div>`:''}</div>
  <div class="rtime">${m.t?fmtC(m.t):'—'}${m.pts?`<small>${m.pts} pts</small>`:''}<div>${badges}</div></div></div>`;
}

function paintResults(){
 const {all,best,match}=filtered();const el=$('#rList');
 if(S.rView==='millors'){
  const rows=[...best.values()].filter(b=>match({...b,comp:b.mark?.comp||b.entryComp}));
  if(!rows.length){el.innerHTML='<p class="empty">Cap marca amb aquests filtres.</p>';bindRows();return}
  const by=new Map();rows.forEach(b=>{(by.get(b.sw.id)||by.set(b.sw.id,[]).get(b.sw.id)).push(b)});
  const order=[...STROKES.map(s=>s[0])];
  el.innerHTML=[...by.values()].sort((a,b)=>a[0].sw.name.localeCompare(b[0].sw.name,'ca')).map(list=>{const s=list[0].sw;
   list.sort((a,b)=>order.indexOf(a.st)-order.indexOf(b.st)||a.d-b.d);
   return `<section class="card"><div class="rhead"><button class="link rname big" data-sw="${esc(s.id)}">${esc(s.name)}</button><span class="muted small">${esc(officialCat(s.year))}${s.year?' · '+s.year:''}${s.sex?' · '+(s.sex==='F'?'F':'M'):''}</span></div>
    ${list.map(b=>`<div class="rrow"><div class="grow"><b>${esc(evName(b.d,b.st))}</b>${b.pool!=='25 m'?' <span class="rb">P50</span>':''}
     <div class="rmeta">${b.entry?`Temps d’inscripció · ${esc(b.entryComp.title)}`:`${esc(b.mark.comp.title)} · ${dmyY(b.mark.comp.date)}`}${b.n>1?` · ${b.n} marques`:''}</div></div>
     <div class="rtime">${fmtC(b.entry||b.mark.t)}${b.entry?'<small>inscripció</small>':b.mark.pts?`<small>${b.mark.pts} pts</small>`:''}</div></div>`).join('')}</section>`}).join('');
  bindRows();return;
 }
 const list=all.filter(m=>match(m)&&(!S.rComp||m.comp.id===S.rComp));
 if(!list.length){el.innerHTML='<p class="empty">Cap marca amb aquests filtres.</p>';bindRows();return}
 const by=new Map();list.forEach(m=>{(by.get(m.comp.id)||by.set(m.comp.id,[]).get(m.comp.id)).push(m)});
 const groups=[...by.values()].sort((a,b)=>b[0].comp.date.localeCompare(a[0].comp.date));
 el.innerHTML=`<p class="muted small" style="margin:0 4px 8px">${list.filter(m=>m.t).length} marques · ${groups.length} competicions · ${list.filter(m=>m.pb).length} MMP</p>`+
  groups.map(g=>{const c=g[0].comp;g.sort((a,b)=>a.sw.name.localeCompare(b.sw.name,'ca')||STROKES.findIndex(s=>s[0]===a.st)-STROKES.findIndex(s=>s[0]===b.st)||a.d-b.d);
   return `<section class="card"><div class="rhead"><div><h3>${esc(c.title)}</h3><div class="muted small">${dmyY(c.date)}${c.city?' · '+esc(c.city):''}</div></div>${c.url?`<a class="pdf" href="${esc(c.url)}" target="_blank" rel="noopener">PDF</a>`:''}</div>
    ${g.map(m=>markRow(m,!S.rSw,false)).join('')}</section>`}).join('');
 bindRows();
}
function bindRows(){
 $$('#rList [data-sw]').forEach(b=>b.onclick=()=>swimmerSheet(b.dataset.sw));
 $$('#rList [data-man]').forEach(r=>r.onclick=e=>{if(e.target.closest('[data-sw]'))return;const m=(S.manual||[]).find(x=>x.id===r.dataset.man);if(m)editMark(m)});
}

// Fitxa d'un nedador: millors marques i evolució de cada prova.
function swimmerSheet(id){
 const all=allMarks();const best=analyse(all);const s=allSwimmers().find(x=>x.id===id);if(!s)return;
 const mine=[...best.values()].filter(b=>b.sw.id===id).sort((a,b)=>STROKES.findIndex(x=>x[0]===a.st)-STROKES.findIndex(x=>x[0]===b.st)||a.d-b.d);
 const hist=k=>all.filter(m=>`${m.sw.id}|${m.pool}|${m.d}|${m.st}`===k&&m.t).sort((a,b)=>b.comp.date.localeCompare(a.comp.date));
 sheet(`${sheetHead(esc(s.name))}<p style="margin:-6px 0 4px"><span class="badge gold">${esc(catLabel(s.year)||'Sense categoria')}</span></p>
  <p class="muted small" style="margin:0 0 12px" title="${esc(yearProof(s))}">${s.year||''}${s.sex?' · '+(s.sex==='F'?'Femení':'Masculí'):''}${s.docs&&!(s.badDocs||[]).length?' · any confirmat ✓':''}</p>
  ${typeof evolutionHTML==='function'?evolutionHTML(id):''}
  <h3 class="sec">Millors marques</h3>
  ${mine.map(b=>`<details class="prog"><summary><span class="sumrow"><span>${esc(evName(b.d,b.st))}${b.pool!=='25 m'?' (P50)':''}</span><b>${fmtC(b.entry||b.mark.t)}</b></span></summary>
   ${b.entry?`<div class="rmeta" style="margin-bottom:6px">Millor marca = temps d’inscripció a ${esc(b.entryComp.title)}.</div>`:''}
   ${hist(b.key).map(m=>markRow(m,false,true)).join('')}</details>`).join('')||'<p class="empty">Encara no té marques.</p>'}
  <button class="ghost" id="swAdd" style="width:100%;margin-top:12px">＋ Afegeix una marca a mà</button>`,d=>{$('#swAdd').onclick=()=>{d.close();editMark({s:id,name:s.name,year:s.year,sex:s.sex})};if(typeof bindEvolution==='function')bindEvolution($('#sheetBody'))});
}

// Marca afegida a mà (competicions fora de la FAN, piscina de 50 m...). Es desa només en aquest mòbil.
function editMark(m={}){
 const sws=allSwimmers();const st=m.st||'Lliure';
 sheet(`${sheetHead(m.id?'Edita la marca':'Nova marca')}<form id="mkForm">
  <div class="field"><label for="mkSw">Nedador</label><select id="mkSw"><option value="">Nou nedador…</option>${sws.map(s=>`<option value="${esc(s.id)}"${s.id===m.s?' selected':''}>${esc(s.name)}</option>`).join('')}</select></div>
  <div class="row field" id="mkNewSw"${m.s?' hidden':''}><div style="flex:2"><label for="mkName">Nom i cognoms</label><input id="mkName" value="${esc(m.s?'':m.name||'')}"></div><div><label for="mkYear">Any</label><input id="mkYear" inputmode="numeric" maxlength="4" value="${esc(m.year||'')}"></div></div>
  <div class="field"><label for="mkComp">Competició</label><input id="mkComp" required placeholder="Ex.: 3a jornada Lliga FCN" value="${esc(m.compTitle||'')}"></div>
  <div class="row field"><div><label for="mkDate">Data</label><input id="mkDate" type="date" required value="${esc(m.date||todayISO())}"></div><div><label for="mkPool">Piscina</label><select id="mkPool">${['25 m','50 m'].map(p=>`<option${p===(m.pool||'25 m')?' selected':''}>${p}</option>`).join('')}</select></div></div>
  <div class="row field"><div><label for="mkSt">Estil</label><select id="mkSt">${STROKES.map(([v,l])=>`<option value="${v}"${v===st?' selected':''}>${l}</option>`).join('')}</select></div><div><label for="mkD">Distància</label><select id="mkD"></select></div></div>
  <div class="field"><label for="mkT">Temps oficial</label><input id="mkT" class="time-in" inputmode="numeric" autocomplete="off" placeholder="2:23,40" value="${m.t?esc(fmtC(m.t)):''}"><div class="hint">${TIME_HINT}</div></div>
  <button style="width:100%">Desa</button>${m.id?'<button type="button" class="ghost" id="mkDel" style="width:100%;margin-top:10px">Esborra la marca</button>':''}</form>`,d=>{
  const fillD=()=>{const s=$('#mkSt').value;$('#mkD').innerHTML=R_DIST[s].map(x=>`<option${x===Number(m.d||100)?' selected':''}>${x}</option>`).join('')};fillD();
  $('#mkSt').onchange=fillD;
  $('#mkSw').onchange=e=>{$('#mkNewSw').hidden=!!e.target.value};
  $('#mkT').oninput=e=>{const v=e.target.value;if(/^\d+$/.test(v.replace(/[:,]/g,'')))e.target.value=digitsToTime(v)};
  $('#mkForm').onsubmit=e=>{e.preventDefault();const t=parseTime($('#mkT').value);if(!Number.isFinite(t)){toast('Revisa el temps.');return}
   let sid=$('#mkSw').value,name,year=null,sex='';
   if(sid){const s=sws.find(x=>x.id===sid);name=s.name;year=s.year;sex=s.sex}
   else{name=$('#mkName').value.trim();if(!name){toast('Escriu el nom del nedador.');return}year=Number($('#mkYear').value)||null;sid='man-'+fold(name).replace(/[^a-z0-9]+/g,'-')}
   const item={id:m.id||uid(),s:sid,name,year,sex,compTitle:$('#mkComp').value.trim(),date:$('#mkDate').value,pool:$('#mkPool').value,st:$('#mkSt').value,d:Number($('#mkD').value),t,entry:null,pts:null,rank:null,manual:true};
   S.manual=S.manual||[];const i=S.manual.findIndex(x=>x.id===item.id);if(i>=0)S.manual[i]=item;else S.manual.push(item);save();d.close();toast('Marca desada.');drawResults()};
  if(m.id)$('#mkDel').onclick=()=>{if(!confirm('Esborrar aquesta marca?'))return;S.manual=(S.manual||[]).filter(x=>x.id!==m.id);save();d.close();drawResults()};
 });
}
if(typeof module!=='undefined')module.exports={analyse,fmtC,officialCat};
