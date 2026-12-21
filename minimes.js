// Mínimes de Catalunya (FCN) i d'Espanya (RFEN) per categoria: taules i qui del club les té.
// Dades a minimes-data.js (scripts/minimes-extract.py). minimaFor() també la fa servir la fitxa del nedador.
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

// Estat d'un nedador davant d'una competició: proves fetes i la que té més a prop.
function minStatus(set,sw){
 const c=minCol(set,sw);if(c<0)return null;const done=[],near=[];
 for(const b of minBestMap().values()){if(b.sw.id!==sw.id)continue;const t=minTime(set,c,b.d,b.st,b.pool);const best=minBestT(b);if(t==null||best==null)continue;
  const diff=best-t;(diff<=0?done:near).push({d:b.d,st:b.st,diff,best,t})}
 near.sort((a,b)=>a.diff/a.t-b.diff/b.t);done.sort((a,b)=>minEvOrder(`${a.d}|${a.st}`)-minEvOrder(`${b.d}|${b.st}`));
 return {done,near,col:c};
}

function drawMinimes(){
 S.mOrg=S.mOrg||'FCN';S.mSex=S.mSex||'F';S.mPool=S.mPool||'25';
 if(!MIN_CATS.includes(S.mCat)){const counts=MIN_CATS.map(c=>allSwimmers().filter(s=>officialCat(s.year)===c).length);S.mCat=MIN_CATS[counts.indexOf(Math.max(...counts))]||'Infantil'}
 $('#main').innerHTML=`
 ${segHTML('rView',[['marques','Marques'],['millors','Millors marques'],['minimes','Mínimes']],'minimes').replace('class="seg"','class="seg big"')}
 ${segHTML('mOrg',[['FCN','Catalunya'],['RFEN','Espanya']],S.mOrg)}
 <div class="chips" id="mCat" style="margin:10px 0">${MIN_CATS.map(c=>`<button class="chip" data-v="${c}" aria-pressed="${c===S.mCat}">${c}</button>`).join('')}</div>
 <div class="row field"><div>${segHTML('mSex',[['F','Noies'],['M','Nois']],S.mSex)}</div><div>${segHTML('mPool',[['25','25 m'],['50','50 m']],S.mPool)}</div></div>
 <div id="mList" style="margin-top:14px"></div>
 <p class="muted small" style="margin:14px 4px">Normatives oficials 2026-27 de la FCN i de la RFEN. A cada temps, a sota en petit, la mínima equivalent de l’altra piscina. Cada marca del club es compara amb la taula de la seva piscina.</p>`;
 bindSeg('rView',v=>{S.rView=v;save();drawResults()});
 bindSeg('mOrg',v=>{S.mOrg=v;save();paintMinimes()});
 bindSeg('mSex',v=>{S.mSex=v;save();paintMinimes()});
 bindSeg('mPool',v=>{S.mPool=v;save();paintMinimes()});
 $('#mCat').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.mCat=b.dataset.v;$$('#mCat button').forEach(x=>x.setAttribute('aria-pressed',x===b));save();paintMinimes()};
 paintMinimes();
}

function paintMinimes(){
 const el=$('#mList');
 const sets=minSets().filter(s=>s.org===S.mOrg&&s.cat===S.mCat).sort((a,b)=>minPast(a)-minPast(b)||(a.date||'9').localeCompare(b.date||'9'));
 if(!sets.length){el.innerHTML=`<p class="empty">${S.mOrg==='FCN'&&S.mCat==='Aleví'?'A Catalunya els alevins no tenen mínimes: entren per rànquing.':'No hi ha mínimes per a aquesta categoria.'}</p>`;return}
 const sws=allSwimmers().filter(s=>s.sex===S.mSex);
 el.innerHTML=sets.map(s=>{
  const past=minPast(s);
  const st=sws.map(sw=>({sw,r:minStatus(s,sw)})).filter(x=>x.r&&(x.r.done.length||(officialCat(x.sw.year)===S.mCat&&x.r.near.length)))
   .sort((a,b)=>b.r.done.length-a.r.done.length||(a.r.near[0]?a.r.near[0].diff/a.r.near[0].t:9)-(b.r.near[0]?b.r.near[0].diff/b.r.near[0].t:9));
  const who=st.length?st.map(({sw,r})=>`<div class="mmrow"><button class="link rname" data-sw="${esc(sw.id)}">${esc(sw.name)}</button>
    <div class="mmchips">${r.done.map(x=>`<span class="mm ok">✓ ${esc(evName(x.d,x.st))}</span>`).join('')}${!r.done.length&&r.near[0]?`<span class="mm near">${esc(evName(r.near[0].d,r.near[0].st))} · a ${fmtC(r.near[0].diff)} s</span>`:''}</div></div>`).join('')
   :'<p class="muted small" style="margin:4px 0">Cap nedador del club amb marques per comparar.</p>';
  const cols=s.cols.map((c,i)=>({c,i})).filter(x=>x.c.sex===S.mSex);
  const P=S.mPool==='50'?'50':'25',O=P==='50'?'25':'50';
  const keys=Object.keys(s.times[P]).sort((a,b)=>minEvOrder(a)-minEvOrder(b));
  const table=`<table class="mtable"><thead><tr><th class="mpool">${P} m<small>${O} m</small></th>${cols.map(x=>`<th>${esc(x.c.label)}<small>${x.c.ranges.map(([a,b])=>a===b?a:a<=0?`≤${b}`:b>=9999?`${a}+`:`${a}-${String(b).slice(2)}`).join(', ')}</small></th>`).join('')}</tr></thead>
   <tbody>${keys.map(k=>{const [d,stl]=k.split('|');return `<tr><td>${esc(evName(d,stl))}</td>${cols.map(x=>`<td>${fmtC(s.times[P][k][x.i])}${s.times[O]?.[k]?`<small>${fmtC(s.times[O][k][x.i])}</small>`:''}</td>`).join('')}</tr>`}).join('')}</tbody></table>`;
  return `<section class="card${past?' mpast':''}"><div class="rhead"><div><h3>${esc(s.name)}</h3><div class="muted small">${s.date?dmyY(s.date):''}${s.place?' · '+esc(s.place):''}${past?' · <b>ja s’ha fet</b>':''}</div></div><a class="pdf" href="${esc(s.url)}" target="_blank" rel="noopener">PDF</a></div>
   ${who}
   <details class="prog" data-set="${esc(s.id)}"${(S.mOpen||[]).includes(s.id)?' open':''}><summary>Taula de mínimes</summary>${table}</details></section>`}).join('');
 $$('#mList [data-sw]').forEach(b=>b.onclick=()=>swimmerSheet(b.dataset.sw));
 $$('#mList details[data-set]').forEach(d=>d.ontoggle=()=>{const o=new Set(S.mOpen||[]);d.open?o.add(d.dataset.set):o.delete(d.dataset.set);S.mOpen=[...o];save()});
}
