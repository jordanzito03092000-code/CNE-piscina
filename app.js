// CNE Piscina · mode piscina per al mòbil. Funciona sense connexió.
// Les dades arriben del PC en un fitxer («paquet») i tornen al PC en un fitxer de «resultats».
'use strict';
const KEY='cne-piscina-v1';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const fmt=(s,cent=true)=>{if(!Number.isFinite(s)||s<0)return '—';const c=Math.round(s*(cent?100:1));if(!cent)return `${Math.floor(c/60)}:${String(c%60).padStart(2,'0')}`;const m=Math.floor(c/6000),sec=Math.floor(c%6000/100),cc=String(c%100).padStart(2,'0');return m?`${m}:${String(sec).padStart(2,'0')},${cc}`:`${sec},${cc}`};
const STROKES=['Lliure','Esquena','Braça','Papallona','Estils'];
const RPE=[[0,'Repòs'],[1,'Molt suau'],[2,'Suau'],[3,'Moderat'],[4,'Una mica dur'],[5,'Dur'],[6,'Dur +'],[7,'Molt dur'],[8,'Molt dur +'],[9,'Gairebé màxim'],[10,'Màxim']];
const ATT=[['','Sense marcar','st-none'],['present','Present','st-present'],['absent','Absent','st-absent'],['justified','Justificada','st-justified']];
const FALLBACK_FACTORS={AEL:75,AEM:82.5,AEI:85,VO2:95,RP:100};
const emptyRes=()=>({attendance:{},load:{},marks:[],skills:{},counts:[]});
let S;try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch{S={}}
S.res??=emptyRes();S.ui??={tab:'crono',group:'',pool:'25 m'};
let storageOk=true;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));storageOk=true}catch{storageOk=false;toast('No s’ha pogut desar al mòbil. Envia els resultats al PC com més aviat millor.')}}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),2600)}
function ask(text){return new Promise(r=>{const d=$('#confirm');$('#confirmText').textContent=text;d.returnValue='';d.onclose=()=>r(d.returnValue==='yes');d.showModal()})}
const swimmers=()=>(S.pkg?.swimmers||[]).filter(s=>!S.ui.group||s.group===S.ui.group);
const swName=id=>(S.pkg?.swimmers||[]).find(s=>s.id===id)?.name||'—';
const factor=z=>((S.pkg?.factors||FALLBACK_FACTORS)[z]||0)/100;
let wakeLock=null;async function keepAwake(on){try{if(on&&'wakeLock' in navigator&&!wakeLock){wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>wakeLock=null)}if(!on&&wakeLock){await wakeLock.release();wakeLock=null}}catch{}}
let audio=null;function beep(f=880,ms=120){try{audio??=new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.value=.25;o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+ms/1000)}catch{}}

// ——— Paquet del PC ———
function validPackage(p){return p&&p.type==='cne-piscina-paquet'&&Array.isArray(p.swimmers)}
function readFile(input,cb){const f=input.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{cb(JSON.parse(rd.result))}catch{toast('Aquest fitxer no es pot llegir.')}input.value=''};rd.readAsText(f)}
function loadPackage(p){if(!validPackage(p)){toast('No és un fitxer del PC per al mode piscina.');return}S.pkg=p;if(S.ui.group&&!p.swimmers.some(s=>s.group===S.ui.group))S.ui.group='';save();render();toast(`Carregat: ${p.swimmers.length} nedadors.`)}
function demoPackage(){const g=['Benjamí','Aleví','Infantil'],names=['Anna','Biel','Carla','Dani','Emma','Fèlix','Gina','Hugo','Iris'];
 const sw=names.map((n,i)=>({id:'demo'+i,name:n+' (exemple)',group:g[i%3],sex:i%2?'Home':'Dona',year:2014-i%3*2}));const refs={};sw.forEach((s,i)=>{refs[s.id]={'25 m':{Lliure:{t:62+i*3,d:100,label:'exemple'},Esquena:{t:72+i*3,d:100,label:'exemple'}},'50 m':{}}});
 return {type:'cne-piscina-paquet',v:1,created:new Date().toISOString(),demo:true,swimmers:sw,refs,factors:FALLBACK_FACTORS,durations:{'Benjamí':60,'Aleví':90,'Infantil':105},
  sessions:[{id:'ds1',date:today(),group:'Aleví',name:'Sessió d’exemple',metres:2400,blocks:[{name:'Escalfament',items:[{reps:1,dist:300,zone:null,kind:'suau',rest:'',desc:'suau',note:''}]},{name:'Principal',items:[{reps:8,dist:100,zone:'AEL',kind:'nedar',rest:'20"',desc:'crol',note:'Respiració cada 3'},{reps:6,dist:50,zone:'AEI',kind:'nedar',rest:'30"',desc:'esquena',note:''}]},{name:'Calma',items:[{reps:1,dist:200,zone:null,kind:'suau',rest:'',desc:'suau',note:''}]}]}],
  skillLevels:[{id:'n3',name:'Nivell 3 · Paret i subaquàtic',cat:'Benjamí',items:[['n3a','Viratge de tombarella en crol'],['n3b','Viratge d’esquena reglamentari'],['n3c','Sortida des del podi']]}],skills:{}}}

// ——— Estructura ———
const TABS=[['crono','Crono','<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6M12 2v3"/>'],['serie','Sèrie','<path d="M3 7c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>'],['llista','Llista','<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>'],['tecnica','Tècnica','<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21l1.5-7L2 9.3l7-.8z"/>'],['envia','Envia','<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>']];
function render(){
 $('#dayLabel').textContent=new Date().toLocaleDateString('ca',{weekday:'long',day:'numeric',month:'long'});
 const groups=[...new Set((S.pkg?.swimmers||[]).map(s=>s.group).filter(Boolean))];
 $('#groupPick').innerHTML=S.pkg?`<label class="sr-only" for="grp">Grup</label><select id="grp"><option value="">Tots els grups</option>${groups.map(g=>`<option ${g===S.ui.group?'selected':''}>${esc(g)}</option>`).join('')}</select>`:'';
 if($('#grp'))$('#grp').onchange=e=>{S.ui.group=e.target.value;save();render()};
 $('#tabs').innerHTML=TABS.map(([k,l,ic])=>`<button type="button" data-tab="${k}" ${S.ui.tab===k?'aria-current="page"':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg>${l}</button>`).join('');
 $$('#tabs button').forEach(b=>b.onclick=()=>{if(crono.running&&b.dataset.tab!=='crono'){toast('El cronòmetre continua en marxa.')}S.ui.tab=b.dataset.tab;save();render();$('#main').focus({preventScroll:true});scrollTo(0,0)});
 $('#tabs').hidden=!S.pkg;
 if(!S.pkg)return drawWelcome();
 ({crono:drawCrono,serie:drawSerie,llista:drawLlista,tecnica:drawTecnica,envia:drawEnvia})[S.ui.tab||'crono']();
}
function drawWelcome(){
 $('#main').innerHTML=`<section class="card"><h2>Benvingut al mode piscina</h2><p>Per començar, carrega el fitxer que prepara el PC a <strong>CNE Manager → Resum → Mode piscina</strong>. Envia’l al mòbil per AirDrop, correu o OneDrive i obre’l aquí.</p>
 <label class="file"><input type="file" id="pkgFile" accept=".json,application/json"><span>Obre el fitxer del PC</span></label>
 <p class="muted" style="margin-top:14px">Les dades queden només en aquest mòbil fins que les tornis a enviar al PC.</p>
 <button type="button" class="ghost" id="demo" style="width:100%">Prova-ho amb dades d’exemple</button></section>`;
 $('#pkgFile').onchange=e=>readFile(e.target,loadPackage);$('#demo').onclick=()=>loadPackage(demoPackage());
}

// ——— Crono ———
const crono={setup:{dist:100,stroke:'Lliure',stagger:0,sel:[]},running:false,t0:0,lanes:{},taps:[],raf:0,finished:false};
const laps=()=>Math.max(1,Math.round(crono.setup.dist/parseInt(S.ui.pool)));
function drawCrono(){
 if(crono.running||crono.finished)return crono.finished?drawCronoResults():drawCronoRun();
 const st=crono.setup,list=swimmers();st.sel=st.sel.filter(id=>list.some(s=>s.id===id));
 $('#main').innerHTML=`<section class="card"><h2>Cronòmetre</h2>
 <label>Distància</label><div class="chips" role="group" aria-label="Distància">${[25,50,100,200,400,800,1500].map(d=>`<button type="button" class="chip" data-dist="${d}" aria-pressed="${st.dist===d}">${d}</button>`).join('')}</div>
 <div class="grid2" style="margin-top:12px"><div><label for="cStroke">Estil</label><select id="cStroke">${STROKES.map(s=>`<option ${s===st.stroke?'selected':''}>${s}</option>`).join('')}</select></div>
 <div><label for="cPool">Piscina</label><select id="cPool">${['25 m','50 m'].map(p=>`<option ${p===S.ui.pool?'selected':''}>${p}</option>`).join('')}</select></div></div>
 <div style="margin-top:12px"><label for="cStag">Sortides</label><select id="cStag">${[[0,'Tots alhora'],[5,'Cada 5 s'],[10,'Cada 10 s'],[15,'Cada 15 s']].map(([v,t])=>`<option value="${v}" ${v===st.stagger?'selected':''}>${t}</option>`).join('')}</select></div></section>
 <section class="card"><div class="row" style="justify-content:space-between"><h2 style="flex:0 1 auto">Qui neda</h2><button type="button" class="ghost" id="selAll" style="flex:0 0 auto;min-height:40px">${st.sel.length?'Cap':'Tots'}</button></div>
 <div class="chips">${list.map(s=>`<button type="button" class="chip" data-sw="${esc(s.id)}" aria-pressed="${st.sel.includes(s.id)}">${esc(s.name)}</button>`).join('')||'<p class="muted">No hi ha nedadors en aquest grup.</p>'}</div>
 <p class="muted">Fins a 8 nedadors. Toca el nom de cada nedador a cada paret per anotar el parcial.</p></section>
 <button type="button" class="big" id="cGo" ${st.sel.length?'':'disabled'}>Comença · ${st.dist} m ${esc(st.stroke.toLowerCase())}</button>`;
 $$('[data-dist]').forEach(b=>b.onclick=()=>{st.dist=Number(b.dataset.dist);drawCrono()});
 $('#cStroke').onchange=e=>st.stroke=e.target.value;$('#cPool').onchange=e=>{S.ui.pool=e.target.value;save()};$('#cStag').onchange=e=>st.stagger=Number(e.target.value);
 $$('[data-sw]').forEach(b=>b.onclick=()=>{const id=b.dataset.sw,i=st.sel.indexOf(id);if(i>=0)st.sel.splice(i,1);else if(st.sel.length<8)st.sel.push(id);else toast('Màxim 8 nedadors per sortida.');drawCrono()});
 $('#selAll').onclick=()=>{st.sel=st.sel.length?[]:list.slice(0,8).map(s=>s.id);drawCrono()};
 $('#cGo').onclick=startCrono;
}
function startCrono(){const st=crono.setup;crono.lanes={};st.sel.forEach((id,i)=>crono.lanes[id]={splits:[],offset:i*st.stagger,done:false});crono.taps=[];crono.t0=performance.now();crono.running=true;crono.finished=false;keepAwake(true);beep(1046,220);drawCronoRun()}
const elapsed=()=>(performance.now()-crono.t0)/1000;
function drawCronoRun(){
 const n=laps();
 $('#main').innerHTML=`<div class="clock-big" id="cClock" aria-hidden="true">0,00</div>
 <div class="lanes">${Object.keys(crono.lanes).map(id=>`<button type="button" class="lane" data-lane="${esc(id)}"><span class="nm">${esc(swName(id))}</span><span class="tm" data-tm>0,00</span><span class="lp" data-lp>0/${n} · ${n>1?'toca a cada paret':'toca en arribar'}</span></button>`).join('')}</div>
 <div class="row" style="margin-top:14px"><button type="button" class="ghost" id="cUndo">Desfés l’últim toc</button><button type="button" id="cStop">Atura</button></div>
 <p class="sr-only" id="cLive" aria-live="polite"></p>`;
 $$('[data-lane]').forEach(b=>b.onclick=()=>lapTap(b.dataset.lane));
 $('#cUndo').onclick=()=>{const last=crono.taps.pop();if(!last)return;const L=crono.lanes[last];L.splits.pop();L.done=false;paintLanes()};
 $('#cStop').onclick=async()=>{if(Object.values(crono.lanes).some(l=>!l.done)&&!await ask('Hi ha nedadors sense acabar. Vols aturar el cronòmetre?'))return;finishCrono()};
 cancelAnimationFrame(crono.raf);const tick=()=>{if(!crono.running)return;paintLanes();crono.raf=requestAnimationFrame(tick)};tick();
}
function paintLanes(){const t=elapsed(),n=laps();const c=$('#cClock');if(c)c.textContent=fmt(t);
 Object.entries(crono.lanes).forEach(([id,L])=>{const b=document.querySelector(`[data-lane="${CSS.escape(id)}"]`);if(!b)return;const own=t-L.offset,last=L.splits.at(-1);
  b.classList.toggle('wait',own<0);b.classList.toggle('done',L.done);
  b.querySelector('[data-tm]').textContent=own<0?`Surt en ${Math.ceil(-own)}`:fmt(L.done?last:own);
  b.querySelector('[data-lp]').textContent=L.done?`Arribada · ${L.splits.length>1?'últim parcial '+fmt(last-L.splits.at(-2)):'final'}`:`${L.splits.length}/${n}${last!==undefined?' · '+fmt(last-(L.splits.at(-2)||0)):''}`})}
// Evita dobles tocs: entre dues parets han de passar almenys MIN_LAP segons.
var MIN_LAP=1.5;
function lapTap(id){const L=crono.lanes[id],t=elapsed()-L.offset;if(L.done||t<MIN_LAP||t-(L.splits.at(-1)||0)<MIN_LAP)return;L.splits.push(Math.round(t*100)/100);crono.taps.push(id);if(L.splits.length>=laps()){L.done=true;beep(660,160);$('#cLive').textContent=`${swName(id)}: ${fmt(t)}`}else beep(990,50);
 if(navigator.vibrate)navigator.vibrate(30);paintLanes();if(Object.values(crono.lanes).every(l=>l.done))setTimeout(finishCrono,400)}
function finishCrono(){crono.running=false;crono.finished=true;cancelAnimationFrame(crono.raf);keepAwake(false);drawCronoResults()}
function drawCronoResults(){
 const st=crono.setup,lap=parseInt(S.ui.pool);
 const rows=Object.entries(crono.lanes).map(([id,L])=>{const fin=L.done?L.splits.at(-1):null;const lapsT=L.splits.map((s,i)=>s-(L.splits[i-1]||0));
  return `<div class="result"><input type="checkbox" data-keep="${esc(id)}" ${fin?'checked':''} ${fin?'':'disabled'} aria-label="Desa la marca de ${esc(swName(id))}"><div style="flex:1"><strong>${esc(swName(id))}</strong><div class="tm">${fin?fmt(fin):'Sense acabar'}</div>
  ${lapsT.length>1?`<div class="splits">Parcials de ${lap} m: ${lapsT.map(x=>fmt(x)).join(' · ')}</div>`:''}${fin&&st.dist>=100?`<div class="splits">Mitjana per 100 m: ${fmt(fin/st.dist*100)}</div>`:''}</div></div>`}).join('');
 $('#main').innerHTML=`<section class="card"><h2>${st.dist} m ${esc(st.stroke.toLowerCase())} · ${esc(S.ui.pool)}</h2>${rows}</section>
 <label for="cNote">Nota (opcional)</label><input type="text" id="cNote" placeholder="Ex.: test de 100 m, sortida de dins l’aigua">
 <div class="row" style="margin-top:14px"><button type="button" class="ghost" id="cDiscard">Descarta</button><button type="button" id="cSave">Desa les marques</button></div>`;
 $('#cDiscard').onclick=async()=>{if(await ask('Vols descartar aquests temps?')){crono.finished=false;drawCrono()}};
 $('#cSave').onclick=()=>{const note=$('#cNote').value.trim();let n=0;$$('[data-keep]:checked').forEach(c=>{const L=crono.lanes[c.dataset.keep];
  S.res.marks.push({id:uid(),swimmer:c.dataset.keep,date:today(),distance:st.dist,stroke:st.stroke,pool:S.ui.pool,seconds:L.splits.at(-1),splits:L.splits,notes:'Mode piscina'+(note?' · '+note:'')});n++});
  save();crono.finished=false;toast(n?`${n} marques desades. Envia-les al PC des d’«Envia».`:'No s’ha desat cap marca.');drawCrono()};
}

// ——— Sèrie ———
const serie={session:null,item:null,stroke:null,run:null,lib:false};
const strokeOf=txt=>{const t=(txt||'').toLowerCase();return /esquena/.test(t)?'Esquena':/braça|braza/.test(t)?'Braça':/papallona|dofí/.test(t)?'Papallona':/estils/.test(t)?'Estils':/crol|lliure/.test(t)?'Lliure':null};
const restSec=r=>{if(!r)return 0;const s=String(r).replace(/["”]/g,'').trim();if(s.includes(':')){const [m,x]=s.split(':');return Number(m)*60+Number(x)}if(s.includes("'"))return Number(s.replace("'",''))*60;return Number(s.replace(',','.'))||0};
function itemLabel(i){if(!i.dist)return i.text||'';return `${i.reps>1?i.reps+'×':''}${i.dist}${i.zone?' '+(i.zone==='VO2'?'VO₂max':i.zone):''}${i.desc?' '+i.desc:''}${i.rest?' · r'+i.rest:''}`}
function parseLine(line){const [body,...np]=line.split('|');const m=body.trim().match(/^(?:(\d+)\s*[x×]\s*)?(\d+)\s*(?:m\b)?\s*(.*)$/i);if(!m)return null;let words=m[3],rest='',send=null;const sm=words.match(/(?:@|\bc\/|\bsortida\s*)\s*(\d{1,2}:\d{2}|\d{2,3})"?/i);if(sm){send=restSec(sm[1]);words=words.replace(sm[0],'')}const r=words.match(/\br\s*([\d'":,.]+)/i);if(r){rest=r[1];words=words.replace(r[0],'')}
 const zm=words.match(/\b(REC|AEL|AEM|AEI|VO2(?:MAX)?|RP|TEC|VEL)\b/i);let zone=null;if(zm){zone=zm[1].toUpperCase().replace('MAX','');words=words.replace(zm[0],'')}
 const low=words.toLowerCase();return {reps:Number(m[1]||1),dist:Number(m[2]),zone,rest,send,kind:/peus|kick/.test(low)?'peus':/pull/.test(low)?'pull':/tècnica|exercici/.test(low)?'tècnica':/suau|calma/.test(low)?'suau':'nedar',desc:words.replace(/\s+/g,' ').trim(),note:np.join('|').trim()}}
function targetFor(id,i,stroke){const f=factor(i.zone);if(!f||!i.dist||['peus','pull','tècnica'].includes(i.kind))return null;const ref=S.pkg.refs?.[id]?.[S.ui.pool]?.[stroke];return ref?ref.t*(i.dist/ref.d)/f:null}
function drawSerie(){
 if(serie.item)return drawItem();
 if(serie.lib&&!serie.session)return drawLibrary();
 const all=(S.pkg.sessions||[]).filter(x=>!S.ui.group||x.group===S.ui.group);
 if(!serie.session){const t=today();
  $('#main').innerHTML=`<section class="card"><h2>Sèrie del dia</h2>${all.length?all.map(x=>`<button type="button" class="item" data-ses="${esc(x.id)}"><strong>${esc(x.name)}</strong><small>${x.date===t?'Avui':esc(x.date.split('-').reverse().join('/'))} · ${esc(x.group)} · ${x.metres} m</small></button>`).join(''):'<p class="muted">No hi ha sessions dels propers dies per a aquest grup. Desa-les al PC (Entrenaments) i torna a preparar el fitxer.</p>'}</section>
  <button type="button" class="item" id="libOpen"><strong>Biblioteca d’entrenaments</strong><small>${(S.pkg.library||[]).length?`${S.pkg.library.length} entrenaments · busca’n un i fes-lo servir amb el rellotge`:'Encara no hi és: torna a preparar el fitxer al PC'}</small></button>
  <section class="card"><h2>Escriu l’entrenament</h2><label for="wText">Una sèrie per línia. Pots posar blocs amb #</label><textarea id="wText" rows="6" placeholder="# Escalfament&#10;300 suau&#10;# Principal&#10;8x100 AEL crol r20&#10;6x50 VEL @1:00&#10;# Calma&#10;200 suau">${esc(S.ui.wText||'')}</textarea><button type="button" id="wGo" class="big" style="margin-top:10px">Rellotge d’entrenament</button></section>
  <section class="card"><h2>Sèrie ràpida</h2><label for="qLine">Escriu una sèrie</label><input type="text" id="qLine" placeholder="Ex.: 8x100 AEL crol r20" autocomplete="off"><button type="button" id="qGo" style="width:100%;margin-top:10px">Calcula els ritmes</button></section>`;
  $$('[data-ses]').forEach(b=>b.onclick=()=>{serie.session=all.find(x=>x.id===b.dataset.ses);drawSerie()});
  $('#libOpen').onclick=()=>{serie.lib=true;drawSerie()};
  $('#wText').oninput=e=>{S.ui.wText=e.target.value;save()};$('#wGo').onclick=()=>{const blocks=parseWorkout($('#wText').value);if(!blocks.some(b=>b.items.some(i=>i.dist))){toast('Escriu almenys una sèrie, per exemple 8x100 AEL r20.');return}planWorkout({name:'Entrenament escrit',group:S.ui.group,blocks})};
  $('#qGo').onclick=()=>{const it=parseLine($('#qLine').value);if(!it||!it.dist){toast('Escriu-la com 8x100 AEL r20".');return}serie.item=it;serie.stroke=strokeOf(it.desc)||'Lliure';drawSerie()};return}
 const x=serie.session;
 $('#main').innerHTML=`<button type="button" class="ghost" id="sBack" style="margin-bottom:12px">← ${x.lib?'Biblioteca':'Sessions'}</button><section class="card"><h2>${esc(x.name)}</h2><p class="muted">${x.lib?esc([x.typeLabel,x.style].filter(Boolean).join(' · ')):esc(x.group)} · ${x.metres} m · toca una sèrie per veure’n els ritmes.</p><button type="button" class="big" id="wSes" style="margin:6px 0 10px">Rellotge d’entrenament</button>
 ${x.blocks.map((b,bi)=>`<div class="blk">${esc(b.name)}</div>${b.items.map((i,ii)=>`<button type="button" class="item" data-it="${bi}-${ii}"><strong>${esc(itemLabel(i))}</strong>${i.note?`<small>${esc(i.note)}</small>`:''}</button>`).join('')}`).join('')}</section>`;
 $('#sBack').onclick=()=>{serie.session=null;drawSerie()};
 $('#wSes').onclick=()=>planWorkout(x);
 if(x.lib){const e=document.createElement('button');e.type='button';e.className='ghost';e.id='libEdit';e.style.cssText='width:100%;margin:0 0 10px';e.textContent='Copia’l per editar-lo';$('#wSes').after(e);e.onclick=()=>{S.ui.wText=x.text;save();serie.session=null;serie.lib=false;drawSerie();toast('Copiat a «Escriu l’entrenament». Canvia’l i toca el rellotge.');setTimeout(()=>{$('#wText')?.focus()},50)}}
 $$('[data-it]').forEach(b=>b.onclick=()=>{const [bi,ii]=b.dataset.it.split('-').map(Number);serie.item=x.blocks[bi].items[ii];serie.stroke=strokeOf(serie.item.desc+' '+x.name)||'Lliure';drawSerie()});
}
function drawItem(){
 const i=serie.item,list=swimmers(),rest=restSec(i.rest);
 const rows=list.map(s=>({s,t:targetFor(s.id,i,serie.stroke)}));const ts=rows.map(r=>r.t).filter(Number.isFinite);
 const sendoff=ts.length?Math.ceil((Math.max(...ts)+rest)/5)*5:(i.dist?Math.ceil(((i.dist/100)*90+rest)/5)*5:60);
 $('#main').innerHTML=`<button type="button" class="ghost" id="iBack" style="margin-bottom:12px">← ${serie.session?'Sessió':'Sèrie del dia'}</button>
 <section class="card"><h2>${esc(itemLabel(i))}</h2>${i.note?`<p class="muted">${esc(i.note)}</p>`:''}
 <div class="grid2"><div><label for="iStroke">Estil de referència</label><select id="iStroke">${STROKES.map(s=>`<option ${s===serie.stroke?'selected':''}>${s}</option>`).join('')}</select></div><div><label for="iSend">Sortida cada</label><input type="text" id="iSend" inputmode="numeric" value="${fmt(sendoff,false)}"></div></div>
 ${factor(i.zone)&&!['peus','pull','tècnica'].includes(i.kind)?`<table class="targets"><thead><tr><th scope="col">Nedador</th><th scope="col" style="text-align:right">Temps per ${i.dist} m</th></tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${esc(r.s.name)}</th><td class="r">${r.t?fmt(r.t):'<span class="muted">sense referència</span>'}</td></tr>`).join('')}</tbody></table>
 <p class="muted">Temps = referència × (${i.dist} ÷ distància de referència) ÷ ${String(factor(i.zone)*100).replace('.',',')}%. Referència: objectiu o millor marca de ${esc(serie.stroke.toLowerCase())} en piscina de ${esc(S.ui.pool)}.</p>`:'<p class="muted">Aquesta sèrie no té ritme per percentatge (tècnica, peus, pull, suau o velocitat).</p>'}</section>
 <section class="card"><h2>Rellotge de sortides</h2><svg class="paceclock" viewBox="0 0 200 200" role="img" aria-label="Rellotge de segons"><circle cx="100" cy="100" r="94" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="3"/>${[...Array(12)].map((_,k)=>{const a=k*30*Math.PI/180;return `<line x1="${100+80*Math.sin(a)}" y1="${100-80*Math.cos(a)}" x2="${100+90*Math.sin(a)}" y2="${100-90*Math.cos(a)}" stroke="var(--text)" stroke-width="${k%3?2:4}"/><text x="${100+66*Math.sin(a)}" y="${100-66*Math.cos(a)+5}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">${k*5||60}</text>`}).join('')}<line id="hand" x1="100" y1="100" x2="100" y2="16" stroke="#d9a400" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="#d9a400"/></svg>
 <div id="runBox" style="margin-top:12px"></div></section>`;
 $('#iBack').onclick=()=>{stopRun();serie.item=null;drawSerie()};
 $('#iStroke').onchange=e=>{serie.stroke=e.target.value;drawItem()};
 drawRunBox(i);
 cancelAnimationFrame(serie.raf);const tick=()=>{const h=$('#hand');if(!h)return;const now=Date.now()/1000%60;h.setAttribute('transform',`rotate(${now*6} 100 100)`);if(serie.run)paintRun();serie.raf=requestAnimationFrame(tick)};tick();
}
const sendSec=()=>{const v=($('#iSend')?.value||'').trim();if(v.includes(':')){const [m,s]=v.split(':');return Number(m)*60+Number(s)}return Number(v)};
function drawRunBox(i){const box=$('#runBox');
 if(!serie.run){box.innerHTML=`<button type="button" class="big" id="rGo">Comença la sèrie (${i.reps}×)</button><p class="muted">Sortida al toc. Sona un avís als 5 últims segons de cada sortida. Mantén el mòbil amb so.</p>`;
  $('#rGo').onclick=()=>{const s=sendSec();if(!(s>=10&&s<=1200)){toast('Revisa la sortida: ha d’estar entre 0:10 i 20:00.');return}serie.run={t0:performance.now(),every:s,reps:i.reps,last:-1};keepAwake(true);beep(1046,250);drawRunBox(i)};return}
 box.innerHTML=`<div class="countdown" id="rCount" aria-hidden="true"></div><p style="text-align:center;font-weight:700" id="rRep"></p><button type="button" class="ghost" id="rStop" style="width:100%">Atura la sèrie</button>`;
 $('#rStop').onclick=()=>{stopRun();drawRunBox(i)};
}
function paintRun(){const r=serie.run,t=(performance.now()-r.t0)/1000,rep=Math.floor(t/r.every);if(rep>=r.reps){stopRun();toast('Sèrie acabada.');beep(523,400);drawRunBox(serie.item);return}
 const left=r.every-(t%r.every),c=$('#rCount');if(!c)return;c.textContent=fmt(left,false);c.classList.toggle('go',t%r.every<2);$('#rRep').textContent=`Repetició ${rep+1} de ${r.reps}`;
 const sec=Math.ceil(left);if(sec<=5&&sec!==r.lastBeep){r.lastBeep=sec;beep(sec===1?1046:880,sec===1?250:90)}if(rep!==r.last){r.last=rep;r.lastBeep=null}}
function stopRun(){serie.run=null;keepAwake(false)}

// ——— Llista ———
function drawLlista(){
 const d=today(),att=S.res.attendance[d]||{},L=S.res.load[d]||{min:{},rpe:{}},list=swimmers();
 const groups=[...new Set(list.map(s=>s.group).filter(Boolean))];
 $('#main').innerHTML=`<section class="card"><h2>Llista d’avui</h2><p class="muted">Toca per canviar: sense marcar → present → absent → justificada. En acabar, anota l’esforç (0-10) de cada present.</p>
 ${list.map(s=>{const v=att[s.id]||'',a=ATT.find(x=>x[0]===v);const e=L.rpe?.[s.id];return `<div class="att"><span class="nm">${esc(s.name)}</span><button type="button" class="${a[2]}" data-att="${esc(s.id)}">${a[1]}</button><label class="sr-only" for="rpe-${esc(s.id)}">Esforç de ${esc(s.name)}</label><select id="rpe-${esc(s.id)}" data-rpe="${esc(s.id)}" ${v==='present'?'':'disabled'}><option value="">RPE</option>${RPE.map(([n,t])=>`<option value="${n}" ${e&&e.r===n?'selected':''}>${n} · ${t}</option>`).join('')}</select></div>`}).join('')||'<p class="muted">No hi ha nedadors en aquest grup.</p>'}</section>
 ${groups.length?`<section class="card"><h2>Durada de la sessió</h2><div class="grid2">${groups.map(g=>`<div><label for="dur-${esc(g)}">${esc(g)} (min)</label><input type="number" id="dur-${esc(g)}" data-dur="${esc(g)}" min="10" max="300" step="5" value="${L.min?.[g]||S.pkg.durations?.[g]||60}"></div>`).join('')}</div></section>`:''}`;
 $$('[data-att]').forEach(b=>b.onclick=()=>{const id=b.dataset.att,cur=(S.res.attendance[d]||{})[id]||'',next=ATT[(ATT.findIndex(x=>x[0]===cur)+1)%ATT.length][0];S.res.attendance[d]??={};if(next)S.res.attendance[d][id]=next;else delete S.res.attendance[d][id];if(next!=='present'&&S.res.load[d]?.rpe?.[id])delete S.res.load[d].rpe[id];save();drawLlista()});
 $$('[data-rpe]').forEach(sel=>sel.onchange=()=>{const id=sel.dataset.rpe,s=list.find(x=>x.id===id);S.res.load[d]??={min:{},rpe:{}};const day=S.res.load[d];if(sel.value==='')delete day.rpe[id];else day.rpe[id]={r:Number(sel.value),m:Number(day.min[s.group]||S.pkg.durations?.[s.group]||60)};save()});
 $$('[data-dur]').forEach(inp=>inp.onchange=()=>{const v=Math.round(Number(inp.value));if(!(v>=10&&v<=300)){toast('La durada ha d’estar entre 10 i 300 minuts.');drawLlista();return}S.res.load[d]??={min:{},rpe:{}};const day=S.res.load[d];day.min[inp.dataset.dur]=v;Object.entries(day.rpe).forEach(([id,e])=>{if(list.find(x=>x.id===id)?.group===inp.dataset.dur)e.m=v});save()});
}

// ——— Tècnica ———
const tec={sw:'',type:'cicles',n:0,dist:25,stroke:'Lliure',level:''};
const skillState=(id,k)=>{const r=S.res.skills[id]?.[k];if(r)return r.s;return S.pkg.skills?.[id]?.[k]?.s||''};
const LEVEL_BY_CAT={'Prebenjamí':'n1','Benjamí':'n3','Aleví':'n4'};
function drawTecnica(){
 const list=swimmers();if(!list.some(s=>s.id===tec.sw))tec.sw=list[0]?.id||'';const s=list.find(x=>x.id===tec.sw);
 const levels=S.pkg.skillLevels||[];if(s&&!levels.some(l=>l.id===tec.level))tec.level=(levels.find(l=>l.id===LEVEL_BY_CAT[s.group])||levels.at(-1)||{}).id||'';
 const lv=levels.find(l=>l.id===tec.level);const todays=S.res.counts.filter(c=>c.swimmer===tec.sw&&c.date===today());
 $('#main').innerHTML=list.length?`<section class="card"><label for="tSw">Nedador</label><select id="tSw">${list.map(x=>`<option value="${esc(x.id)}" ${x.id===tec.sw?'selected':''}>${esc(x.name)}</option>`).join('')}</select></section>
 <section class="card"><h2>Comptador</h2><div class="chips" role="group" aria-label="Què compto">${[['cicles','Cicles per llargada'],['ondulacions','Ondulacions a la paret']].map(([k,t])=>`<button type="button" class="chip" data-type="${k}" aria-pressed="${tec.type===k}">${t}</button>`).join('')}</div>
 <div class="counter"><button type="button" class="ghost" id="tMinus" aria-label="Resta un">−</button><div class="n" id="tN" aria-live="polite">${tec.n}</div><button type="button" id="tPlus" aria-label="Suma un">+</button></div>
 <div class="grid2"><div><label for="tStroke">Estil</label><select id="tStroke">${STROKES.map(x=>`<option ${x===tec.stroke?'selected':''}>${x}</option>`).join('')}</select></div><div><label for="tDist">${tec.type==='cicles'?'Llargada (m)':'Després de'}</label><select id="tDist">${(tec.type==='cicles'?[[25,'25 m'],[50,'50 m']]:[[0,'Sortida'],[1,'Viratge']]).map(([v,t])=>`<option value="${v}" ${v===tec.dist?'selected':''}>${t}</option>`).join('')}</select></div></div>
 <button type="button" id="tSave" style="width:100%;margin-top:12px">Desa ${tec.type==='cicles'?'els cicles':'les ondulacions'}</button>
 ${todays.length?`<p class="muted" style="margin-top:10px">Avui: ${todays.map(c=>`${c.value} ${c.type==='cicles'?'cicles/'+c.dist+' m':'ondulacions'} ${c.stroke.toLowerCase()}`).join(' · ')}</p>`:''}</section>
 ${lv?`<section class="card"><h2>Habilitats</h2><label for="tLv">Nivell</label><select id="tLv">${levels.map(l=>`<option value="${l.id}" ${l.id===tec.level?'selected':''}>${esc(l.name)}</option>`).join('')}</select>
 <div style="margin-top:8px">${lv.items.map(([k,t])=>{const st=skillState(tec.sw,k);return `<div class="skill"><span>${esc(t)}</span><button type="button" class="cell ${st}" data-sk="${k}" aria-label="${esc(t)}: ${st==='assolit'?'assolit':st==='proces'?'en procés':'sense valorar'}">${st==='assolit'?'✓ Assolit':st==='proces'?'En procés':'—'}</button></div>`}).join('')}</div></section>`:''}`:'<section class="card"><p class="muted">No hi ha nedadors en aquest grup.</p></section>';
 if(!list.length)return;
 $('#tSw').onchange=e=>{tec.sw=e.target.value;tec.n=0;tec.level='';drawTecnica()};
 $$('[data-type]').forEach(b=>b.onclick=()=>{tec.type=b.dataset.type;tec.n=0;tec.dist=tec.type==='cicles'?parseInt(S.ui.pool):0;drawTecnica()});
 $('#tPlus').onclick=()=>{tec.n++;$('#tN').textContent=tec.n;if(navigator.vibrate)navigator.vibrate(15)};$('#tMinus').onclick=()=>{tec.n=Math.max(0,tec.n-1);$('#tN').textContent=tec.n};
 $('#tStroke').onchange=e=>tec.stroke=e.target.value;$('#tDist').onchange=e=>tec.dist=Number(e.target.value);
 $('#tSave').onclick=()=>{if(!tec.n){toast('El comptador és a zero.');return}S.res.counts.push({id:uid(),swimmer:tec.sw,date:today(),type:tec.type,value:tec.n,dist:tec.dist,stroke:tec.stroke});save();toast('Desat.');tec.n=0;drawTecnica()};
 if($('#tLv'))$('#tLv').onchange=e=>{tec.level=e.target.value;drawTecnica()};
 $$('[data-sk]').forEach(b=>b.onclick=()=>{const k=b.dataset.sk,cur=skillState(tec.sw,k),next=cur===''?'proces':cur==='proces'?'assolit':'';S.res.skills[tec.sw]??={};S.res.skills[tec.sw][k]={s:next,d:today()};save();drawTecnica()});
}

// ——— Envia ———
function counts(){const r=S.res;return {marks:r.marks.length,att:Object.values(r.attendance).reduce((n,d)=>n+Object.keys(d).length,0),rpe:Object.values(r.load).reduce((n,d)=>n+Object.keys(d.rpe||{}).length,0),skills:Object.values(r.skills).reduce((n,d)=>n+Object.keys(d).length,0),counts:r.counts.length}}
function drawEnvia(){
 const c=counts(),total=c.marks+c.att+c.rpe+c.skills+c.counts;
 $('#main').innerHTML=`<section class="card"><h2>Envia al PC</h2>
 ${[['Marques',c.marks],['Assistència',c.att],['Esforç (RPE)',c.rpe],['Habilitats',c.skills],['Comptatges de tècnica',c.counts]].map(([l,n])=>`<div class="stat"><span>${l}</span><strong>${n}</strong></div>`).join('')}
 <button type="button" class="big" id="eSend" style="margin-top:14px" ${total?'':'disabled'}>Envia el fitxer al PC</button>
 <p class="muted">S’obre el menú de compartir de l’iPhone: tria AirDrop cap al PC, el correu o OneDrive. Al PC, obre CNE Manager → Resum → «Importa els resultats del mòbil».</p>
 ${S.exported?`<p class="muted">Últim enviament: ${new Date(S.exported).toLocaleString('ca')}.</p>`:''}</section>
 <section class="card"><h2>Dades</h2><p class="muted">Fitxer del PC carregat el ${new Date(S.pkg.created).toLocaleDateString('ca')}${S.pkg.demo?' (dades d’exemple)':''} · ${S.pkg.swimmers.length} nedadors.</p>
 <label class="file" style="margin-bottom:10px"><input type="file" id="ePkg" accept=".json,application/json"><span>Carrega un fitxer nou del PC</span></label>
 <button type="button" class="ghost" id="eClear" style="width:100%" ${total?'':'disabled'}>Comença un dia nou (esborra els resultats enviats)</button></section>`;
 $('#eSend').onclick=sendResults;$('#ePkg').onchange=e=>readFile(e.target,p=>{if(validPackage(p)){S.pkg=p;save();render();toast('Fitxer del PC actualitzat. Els resultats es mantenen.')}else toast('No és un fitxer del PC per al mode piscina.')});
 $('#eClear').onclick=async()=>{if(!S.exported){toast('Encara no has enviat aquests resultats al PC.');return}if(await ask('Esborrar els resultats d’aquest mòbil? Fes-ho només si ja els has importat al PC.')){S.res=emptyRes();S.exported=null;save();drawEnvia()}};
}
async function sendResults(){
 const data={type:'cne-piscina-resultats',v:1,exported:new Date().toISOString(),...S.res};const name=`cne-piscina-resultats-${today()}.json`;
 const file=new File([JSON.stringify(data)],name,{type:'application/json'});
 try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Resultats del mode piscina'})}else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},800)}
  S.exported=Date.now();save();drawEnvia();toast('Fitxer preparat. Quan l’hagis importat al PC, ja pots començar un dia nou.')}
 catch(e){if(e&&e.name!=='AbortError')toast('No s’ha pogut compartir el fitxer.')}
}
// ——— Biblioteca d'entrenaments (ve del PC dins del paquet) ———
const LIB_TYPES=[['','Tots'],['AEL','AEL'],['AEM','AEM'],['AEI','AEI'],['VO2','VO₂max'],['RP','RP']];
const libFold=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
function libForGroup(l,g){if(!g)return true;if(l.group)return l.group===g;if(Array.isArray(l.cats)&&l.cats.length)return l.cats.includes(g);return true}
function drawLibrary(){
 const lib=S.pkg.library||[];S.ui.libQ??='';S.ui.libT??='';S.ui.libAll??=false;
 $('#main').innerHTML=`<button type="button" class="ghost" id="lBack" style="margin-bottom:12px">← Sèrie del dia</button>
 <section class="card"><h2>Biblioteca d’entrenaments</h2>
 ${lib.length?`<label for="lQ">Busca</label><input type="search" id="lQ" value="${esc(S.ui.libQ)}" placeholder="Ex.: crol, 5×400, tècnica" autocomplete="off">
 <div class="chips" role="group" aria-label="Tipus" style="margin:10px 0">${LIB_TYPES.map(([v,n])=>`<button type="button" class="chip" data-lt="${v}" aria-pressed="${S.ui.libT===v}">${n}</button>`).join('')}</div>
 <label class="check"><input type="checkbox" id="lAll" ${S.ui.libAll?'checked':''}> Mostra els de tots els grups</label>
 <p class="muted" id="lCount" role="status"></p><div id="lList"></div>`:'<p class="muted">La biblioteca encara no és al mòbil. Al PC, ves a Resum, toca «Prepara el fitxer per al mòbil» i torna a carregar el fitxer aquí.</p>'}</section>`;
 $('#lBack').onclick=()=>{serie.lib=false;drawSerie()};if(!lib.length)return;
 const list=()=>{const q=libFold(S.ui.libQ).replace(/×/g,'x'),g=S.ui.libAll?'':S.ui.group;
  const res=lib.filter(l=>libForGroup(l,g)&&(!S.ui.libT||l.type===S.ui.libT)&&(!q||libFold(l.name+' '+l.style+' '+l.text).replace(/×/g,'x').includes(q)));
  $('#lCount').textContent=res.length?`${res.length} entrenament${res.length===1?'':'s'}${g?` per a ${g}`:''}`:'Cap entrenament amb aquests filtres.';
  $('#lList').innerHTML=res.map(l=>`<button type="button" class="item" data-lib="${esc(l.id)}"><strong>${esc(l.name)}</strong><small>${esc([LIB_TYPES.find(t=>t[0]===l.type)?.[1]||l.type,l.style,l.metres+' m',l.source==='Club'?'del club':''].filter(Boolean).join(' · '))}</small></button>`).join('');
  $$('[data-lib]').forEach(b=>b.onclick=()=>{const l=lib.find(x=>x.id===b.dataset.lib);serie.session={...l,lib:true,typeLabel:LIB_TYPES.find(t=>t[0]===l.type)?.[1]||l.type,group:S.ui.group||l.group||''};drawSerie()})};
 $('#lQ').oninput=e=>{S.ui.libQ=e.target.value;save();list()};
 $$('[data-lt]').forEach(b=>b.onclick=()=>{S.ui.libT=b.dataset.lt;save();$$('[data-lt]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));list()});
 $('#lAll').onchange=e=>{S.ui.libAll=e.target.checked;save();list()};list();
}
// ——— Rellotge d'entrenament ———
// Segueix tot l'entrenament: cada repetició té una hora de sortida. El crono corre des de l'última sortida.
// 5 s abans de sortir el fons es posa groc amb un avís cada segon; en sortir es posa verd amb un avís llarg.
const W={on:false,plan:null,steps:[],dep:[],end:0,paused:null,raf:0,lastC:-2,lastBeep:null,gap:30,lead:10};
function parseWorkout(text){const blocks=[];let cur=null;String(text||'').split(/\r?\n/).forEach(raw=>{const line=raw.trim();if(!line)return;if(line.startsWith('#')){cur={name:line.replace(/^#+\s*/,'')||'Bloc',items:[]};blocks.push(cur);return}if(!cur){cur={name:'Entrenament',items:[]};blocks.push(cur)}const it=parseLine(line);cur.items.push(it&&it.dist?it:{reps:0,dist:0,text:line})});return blocks}
const mmss=s=>{s=Math.max(0,Math.floor(s));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
const roundUp5=s=>Math.ceil(s/5)*5;
// Temps estimat d'una repetició (sense descans) per al grup.
function estimateSwim(i,group){
 const stroke=strokeOf(i.desc)||'Lliure',list=(S.pkg?.swimmers||[]).filter(s=>!group||s.group===group);
 const ts=list.map(s=>targetFor(s.id,i,stroke)).filter(Number.isFinite);if(ts.length)return Math.max(...ts);
 const per100=list.map(s=>{const r=S.pkg.refs?.[s.id]?.[S.ui.pool]?.[stroke]||S.pkg.refs?.[s.id]?.[S.ui.pool]?.Lliure;return r?r.t/r.d*100:null}).filter(Number.isFinite).sort((a,b)=>a-b);
 const kids=list.some(s=>['Prebenjamí','Benjamí'].includes(s.group));
 let p100=per100.length?per100[Math.floor(per100.length/2)]:(kids?115:95);
 const f=factor(i.zone)||(i.zone==='VEL'?1:.75);p100=p100/f;
 const mult={peus:1.35,pull:1.05,'tècnica':1.25,suau:1}[i.kind]||1;
 return i.dist/100*p100*mult;
}
function defaultSend(i,group){if(i.send)return i.send;const r=restSec(i.rest);return roundUp5(estimateSwim(i,group)+(r||(i.reps>1?15:20)))}
function planWorkout(session){
 const items=[];session.blocks.forEach(b=>b.items.forEach(i=>{if(i.dist&&i.reps)items.push({block:b.name,item:i,send:defaultSend(i,session.group||S.ui.group)})}));
 W.plan={name:session.name,items};drawPlan();
}
function planTotal(){return W.plan.items.reduce((n,p,k)=>n+p.send*p.item.reps+(k?W.gap:0),0)+W.lead}
function drawPlan(){
 const P=W.plan;
 $('#main').innerHTML=`<button type="button" class="ghost" id="pBack" style="margin-bottom:12px">← Torna</button>
 <section class="card"><h2>${esc(P.name)}</h2><p class="muted">Revisa la sortida de cada sèrie. L’he calculat amb el ritme del nedador més lent del grup més el descans, arrodonit a 5 s. La pots canviar.</p>
 ${P.items.map((p,k)=>`${k===0||P.items[k-1].block!==p.block?`<div class="blk">${esc(p.block)}</div>`:''}<div class="plan-row"><div><strong>${esc(itemLabel(p.item))}</strong>${p.item.note?`<small>${esc(p.item.note)}</small>`:''}</div><div><label for="ps-${k}" class="sr-only">Sortida de ${esc(itemLabel(p.item))}</label><input type="text" inputmode="numeric" id="ps-${k}" data-ps="${k}" value="${mmss(p.send)}"></div></div>`).join('')}
 <div class="grid2" style="margin-top:12px"><div><label for="pGap">Pausa entre sèries</label><select id="pGap">${[0,15,30,45,60,90,120].map(v=>`<option value="${v}" ${v===W.gap?'selected':''}>${v?mmss(v):'Sense pausa'}</option>`).join('')}</select></div><div><label for="pLead">Compte enrere inicial</label><select id="pLead">${[5,10,20,30].map(v=>`<option value="${v}" ${v===W.lead?'selected':''}>${v} s</option>`).join('')}</select></div></div>
 <p class="muted" id="pTot" style="margin-top:10px"></p></section>
 <button type="button" class="big" id="pGo">Comença</button>
 <p class="muted" style="margin-top:10px">Per sentir els avisos, treu el mode silenci de l’iPhone i puja el volum. La pantalla no s’apagarà mentre el rellotge funcioni.</p>`;
 const tot=()=>{$('#pTot').textContent=`Durada aproximada: ${mmss(planTotal())} · ${W.plan.items.reduce((n,p)=>n+p.item.reps*p.item.dist,0)} m`};tot();
 $('#pBack').onclick=()=>{W.plan=null;drawSerie()};
 $$('[data-ps]').forEach(inp=>inp.onchange=()=>{const v=restSec(inp.value);const p=P.items[Number(inp.dataset.ps)];if(v>=5&&v<=3600){p.send=v;inp.value=mmss(v)}else{toast('Escriu la sortida com 1:40.');inp.value=mmss(p.send)}tot()});
 $('#pGap').onchange=e=>{W.gap=Number(e.target.value);tot()};$('#pLead').onchange=e=>{W.lead=Number(e.target.value);tot()};
 $('#pGo').onclick=startWorkout;
}
function startWorkout(){
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}
 const steps=[];W.plan.items.forEach((p,pi)=>{for(let r=1;r<=p.item.reps;r++)steps.push({pi,r})});
 const t0=performance.now()+W.lead*1000,dep=[];steps.forEach((st,k)=>{if(!k){dep.push(t0);return}const prev=steps[k-1];dep.push(dep[k-1]+W.plan.items[prev.pi].send*1000+(st.pi!==prev.pi?W.gap*1000:0))});
 const last=steps.at(-1);W.steps=steps;W.dep=dep;W.end=dep.at(-1)+W.plan.items[last.pi].send*1000;W.paused=null;W.lastC=-2;W.lastBeep=null;W.on=true;
 keepAwake(true);beep(660,120);
 const el=document.createElement('div');el.id='wclock';el.className='wclock';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Rellotge d’entrenament');
 el.innerHTML=`<div class="w-top"><span id="wBlock"></span><span id="wProg"></span></div>
 <div class="w-mid"><div class="w-item" id="wItem"></div><div class="w-big" id="wBig" aria-hidden="true">0:00</div><div class="w-sub" id="wSub"></div><div class="w-next" id="wNext"></div></div>
 <div class="w-ctl"><button type="button" id="wPrev" aria-label="Torna a començar aquesta repetició">⟲</button><button type="button" id="wPause">Pausa</button><button type="button" id="wSkip" aria-label="Avança a la sortida següent">⏭</button><button type="button" id="wExit">Surt</button></div>
 <p class="sr-only" id="wLive" aria-live="assertive"></p>`;
 document.body.append(el);document.body.classList.add('w-open');
 $('#wPause').onclick=togglePause;$('#wPrev').onclick=()=>shiftFrom(currentIndex(),performance.now());$('#wSkip').onclick=()=>{const n=currentIndex()+1;if(n<W.dep.length)shiftFrom(n,performance.now()+5000)};
 $('#wExit').onclick=async()=>{if(await ask('Vols sortir del rellotge d’entrenament?'))stopWorkout()};
 $('#wPause').focus();cancelAnimationFrame(W.raf);const tick=()=>{if(!W.on)return;paintWorkout();W.raf=requestAnimationFrame(tick)};tick();
}
const nowW=()=>W.paused??performance.now();
function currentIndex(){const n=nowW();let c=-1;for(let k=0;k<W.dep.length;k++){if(W.dep[k]<=n)c=k;else break}return c}
// Mou la sortida k (i totes les següents) perquè k surti a l'hora t.
function shiftFrom(k,t){if(k<0)k=0;const d=t-W.dep[k];for(let j=k;j<W.dep.length;j++)W.dep[j]+=d;W.end+=d;W.lastC=Math.min(W.lastC,k-1);W.lastBeep=null}
function togglePause(){if(W.paused===null){W.paused=performance.now();$('#wPause').textContent='Continua'}else{const d=performance.now()-W.paused;W.dep=W.dep.map(x=>x+d);W.end+=d;W.paused=null;$('#wPause').textContent='Pausa'}}
function paintWorkout(){
 const n=nowW(),c=currentIndex(),el=$('#wclock');if(!el)return;
 if(c>=0&&n>=W.end){finishWorkout();return}
 const next=c+1,hasNext=next<W.dep.length,rem=(hasNext?W.dep[next]:W.end)-n;
 const st=W.steps[Math.max(c,0)],p=W.plan.items[st.pi];
 const phase=W.paused!==null?'pause':c>=0&&n-W.dep[c]<2000?'go':hasNext&&rem<=5000?'ready':'run';
 if(el.dataset.phase!==phase)el.dataset.phase=phase;
 $('#wBlock').textContent=c<0?W.plan.name:p.block;
 $('#wProg').textContent=c<0?'':`${c+1}/${W.steps.length}`;
 $('#wItem').textContent=c<0?'Prepara’t':itemLabel(p.item);
 $('#wBig').textContent=c<0?mmss(Math.ceil(rem/1000)):mmss((n-W.dep[c])/1000);
 $('#wSub').textContent=c<0?`Primera sortida: ${itemLabel(W.plan.items[0].item)}`:`Repetició ${st.r} de ${p.item.reps} · sortida cada ${mmss(p.send)}`;
 const nst=hasNext?W.steps[next]:null;
 $('#wNext').textContent=W.paused!==null?'En pausa':hasNext?(nst.pi!==st.pi||c<0?`Següent: ${itemLabel(W.plan.items[nst.pi].item)} · surt en ${mmss(Math.ceil(rem/1000))}`:`Surt en ${mmss(Math.ceil(rem/1000))}`):`Última repetició · acaba en ${mmss(Math.ceil(rem/1000))}`;
 if(W.paused!==null)return;
 if(c!==W.lastC){if(c>=0&&W.lastC!==-2||c>=0&&n-W.dep[c]<1500){beep(1320,650);if(navigator.vibrate)navigator.vibrate([200,80,200]);$('#wLive').textContent=`Sortida. ${itemLabel(p.item)}, repetició ${st.r} de ${p.item.reps}.`}W.lastC=c;W.lastBeep=null}
 if(hasNext&&rem<=5000){const sec=Math.ceil(rem/1000);if(sec>=1&&sec!==W.lastBeep){W.lastBeep=sec;beep(880,110)}}
}
function finishWorkout(){const el=$('#wclock');el.dataset.phase='end';const total=(W.end-W.dep[0])/1000;
 el.querySelector('.w-mid').innerHTML=`<div class="w-item">Entrenament acabat</div><div class="w-big">${mmss(total)}</div><div class="w-sub">${W.steps.length} sortides · ${W.plan.items.reduce((n,p)=>n+p.item.reps*p.item.dist,0)} m</div>`;
 $('#wPause').disabled=true;$('#wPrev').disabled=true;$('#wSkip').disabled=true;$('#wExit').onclick=stopWorkout;$('#wExit').textContent='Tanca';
 W.on=false;cancelAnimationFrame(W.raf);keepAwake(false);beep(523,300);setTimeout(()=>beep(784,500),320)}
function stopWorkout(){W.on=false;cancelAnimationFrame(W.raf);keepAwake(false);$('#wclock')?.remove();document.body.classList.remove('w-open');drawPlan()}

document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&(crono.running||serie.run||W.on))keepAwake(true)});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
render();
