'use strict';
// ——— Relleus proposats (pestanya Competicions) ———
// Per a cada relleu del programa de proves de la normativa, proposa el millor equip amb les marques actuals:
// · Lliures: els 4 més ràpids (el més ràpid tanca, el segon surt).
// · Estils: la combinació de 4 nedadors diferents (esquena, braça, papallona, crol) amb la suma de temps més baixa.
// · Mixtos (X): 2 noies i 2 nois sempre que n'hi hagi prou.
// Temps de cada posta = millor marca (o temps d'inscripció) a la distància i estil del relleu, piscina de 25 m.
// Si el nedador no té aquesta distància, s'estima des de la seva distància més propera del mateix estil (≈),
// amb la mateixa corba per categoria que fa servir Ritmes. Si hi ha nedadors per a més d'un equip, es proposa A, B…
// Tocant un nedador el treus (no ve, lesionat…) i es recalcula; es desa només al mòbil (S.relayOut).
const RL_MEDLEY=['Esquena','Braça','Papallona','Lliure'];
const RL_NAME={Lliure:'Crol',Esquena:'Esq.','Braça':'Braça',Papallona:'Pap.'};

// Millor temps (en segons) de cada nedador per estil i distància: Map(clau nedador → Map('d|st' → {t,est})).
function rlBestIndex(){
 const best=analyse(allMarks()),idx=new Map();
 for(const b of best.values()){if(b.pool!=='25 m')continue;const t=Math.min(b.mark?.t||Infinity,b.entry||Infinity);if(!Number.isFinite(t))continue;
  const m=idx.get(b.sw.id)||idx.set(b.sw.id,new Map()).get(b.sw.id);m.set(b.d+'|'+b.st,t)}
 return idx;
}
// Temps d'un nedador a d metres d'un estil: exacte si en té marca, si no estimat des de la distància més propera.
function rlOwn(sw,idx){const own=new Map();[sw.fanId,sw.id].forEach(k=>{const m=k&&idx.get(k);if(m)m.forEach((t,key)=>{if(!own.has(key)||t<own.get(key))own.set(key,t)})});return own}
// Mateix estil, una altra distància (corba per categoria de Ritmes).
function rlSameStroke(sw,own,d,st){
 if(own.has(d+'|'+st))return {t:own.get(d+'|'+st),est:false};
 const opts=[...own].filter(([k])=>k.endsWith('|'+st)).map(([k,t])=>({d:Number(k.split('|')[0]),t}));
 const ref=sw.refs?.['25 m']?.[st];if(ref&&ref.t&&ref.d)opts.push({d:ref.d,t:ref.t});
 if(!opts.length)return null;
 opts.sort((a,b)=>Math.abs(Math.log(a.d/d))-Math.abs(Math.log(b.d/d)));const o=opts[0];
 if(o.d/d>8||d/o.d>8)return null; // massa lluny per estimar-ho bé
 return {t:o.t*distRatio('25 m',st,d,o.d,officialCat(sw.year)||'Absolut'),est:true};
}
// Relació entre estils (temps de l'estil ÷ temps de crol a la mateixa distància), calculada amb els nedadors del club que
// tenen totes dues marques: mediana per als petits (Prebenjamí-Benjamí) i per als grans. Si n'hi ha menys de 3, World Aquatics.
let RL_RATIO=null;
const rlYoung=sw=>['Prebenjamí','Benjamí'].includes(officialCat(sw.year));
function rlRatios(idx){const by={};const sws=new Map(allSwimmers().map(s=>[s.id,s]));
 for(const [id,m] of idx){const sw=sws.get(id);if(!sw)continue;const g=rlYoung(sw)?'y':'o';
  for(const [k,t] of m){const [d,st]=k.split('|');if(st==='Lliure'||!m.has(d+'|Lliure'))continue;
   for(const gg of [g,'all']){const kk=gg+'|'+st;(by[kk]=by[kk]||[]).push(t/m.get(d+'|Lliure'))}}}
 const med=a=>{const b=[...a].sort((x,y)=>x-y),n=b.length;return n%2?b[(n-1)/2]:(b[n/2-1]+b[n/2])/2};
 const out={};for(const k in by)if(by[k].length>=3)out[k]=med(by[k]);return out}
function rlRatio(sw,st,d){if(st==='Lliure')return 1;const r=RL_RATIO||{};
 return r[(rlYoung(sw)?'y':'o')+'|'+st]||r['all|'+st]||Math.exp(logTime('25 m',st,d)-logTime('25 m','Lliure',d))}
// Temps d'un nedador a d metres d'un estil: exacte si en té marca; si no, des d'una altra distància del mateix estil (≈);
// si no en té cap de l'estil, des dels altres estils amb la relació entre estils del club (≈). Si no té cap marca, null.
function rlLegTime(sw,d,st,idx){const own=rlOwn(sw,idx);
 const same=rlSameStroke(sw,own,d,st);if(same)return same;
 const ests=[];
 for(const st2 of ['Lliure','Esquena','Braça','Papallona','Estils']){if(st2===st)continue;const o=rlSameStroke(sw,own,d,st2);if(!o)continue;
  ests.push({t:o.t/rlRatio(sw,st2,d)*rlRatio(sw,st,d),w:st2==='Lliure'?2:1})}
 if(!ests.length)return null;
 const w=ests.reduce((a,x)=>a+x.w,0);return {t:ests.reduce((a,x)=>a+x.t*x.w,0)/w,est:true,cross:true};
}
const rlSexOk=(ev,team)=>{if(ev.sex!=='X')return true;const f=team.filter(x=>x.sw.sex==='F').length,m=team.filter(x=>x.sw.sex==='M').length;return f<=2&&m<=2};

// Relleu d'un sol estil: els 4 més ràpids (respectant 2+2 si és mixt). Ordre: 2n, 3r, 4t, 1r.
// Si no n'hi ha 4 amb temps, s'omple amb nedadors sense cap marca (és una proposta, no ha de quedar buida).
const rlLegStroke=ev=>/peus|batuda|kick/i.test(ev.name)?'Lliure':ev.stroke;
function rlFreeTeam(ev,pool){const st=rlLegStroke(ev);
 const c=pool.map(sw=>({sw,st,leg:rlLegTime(sw,ev.dist,st,RL_IDX)})).sort((a,b)=>(a.leg?.t??1e9)-(b.leg?.t??1e9));
 const team=[];for(const x of c){if(team.length===4)break;if(rlSexOk(ev,[...team,x]))team.push(x)}
 if(team.length<4||!team.some(x=>x.leg))return null;
 const timed=team.filter(x=>x.leg),rest=team.filter(x=>!x.leg);
 if(timed.length===4){const [a,b,cc,d]=timed;return [b,cc,d,a]}
 return [...timed.slice(1),...rest,timed[0]];
}
// Un equip d'estils: prova les combinacions dels 6 millors de cada estil i tria la suma més baixa.
function rlMedleyTeam(ev,pool){
 const per=RL_MEDLEY.map(st=>pool.map(sw=>({sw,st,leg:rlLegTime(sw,ev.dist,st,RL_IDX)})).filter(x=>x.leg).sort((a,b)=>a.leg.t-b.leg.t).slice(0,6));
 let best=null,bestT=Infinity;
 const go=(i,team,sum)=>{if(sum>=bestT)return;if(i===4){bestT=sum;best=[...team];return}
  for(const x of per[i]){if(team.some(y=>y.sw===x.sw))continue;team.push(x);if(rlSexOk(ev,team))go(i+1,team,sum+x.leg.t);team.pop()}};
 go(0,[],0);if(best)return best;
 // Sense prou marques per a les 4 postes: el millor de cada estil i, on falti, un nedador sense marca.
 const team=[];for(let i=0;i<4;i++){const x=per[i].find(y=>!team.some(z=>z.sw===y.sw)&&rlSexOk(ev,[...team,y]))||pool.map(sw=>({sw,st:RL_MEDLEY[i],leg:null})).find(y=>!team.some(z=>z.sw===y.sw)&&rlSexOk(ev,[...team,y]));if(!x)return null;team.push(x)}
 return team.some(x=>x.leg)?team:null;
}
let RL_IDX=new Map();
const RL_CTX=new Map();
function rlTeams(ev,swimmers){
 const out=[],used=new Set();
 for(let n=0;n<4;n++){const pool=swimmers.filter(s=>!used.has(s));
  const team=ev.stroke==='Estils'?rlMedleyTeam(ev,pool):rlFreeTeam(ev,pool);if(!team)break;
  team.forEach(x=>used.add(x.sw));out.push(team)}
 return out;
}
const rlSupported=ev=>ev.relay&&ev.legs===4&&['Lliure','Esquena','Braça','Papallona','Estils'].includes(ev.stroke);
const rlOut=eid=>new Set((S.relayOut||{})[eid]||[]);

function relaysHTML(e){
 const evs=(e.program?.events||[]).filter(ev=>ev.relay);if(!evs.length)return '';
 RL_IDX=rlBestIndex();RL_RATIO=rlRatios(RL_IDX);
 const out=rlOut(e.id),sws=S.swimmers.filter(s=>s.year);
 const blocks=[],count=new Map();
 const res=evs.filter(rlSupported).map(ev=>{const elig=sws.filter(s=>canSwim(ev,s));const teams=rlTeams(ev,elig.filter(s=>!out.has(s.id)));
  teams.forEach(tm=>tm.forEach(x=>count.set(x.sw.id,(count.get(x.sw.id)||0)+1)));RL_CTX.set(e.id+'|'+ev.n,{e,ev,elig,teams});return {ev,elig,teams}});
 for(const {ev,elig,teams} of res){
  const calc=elig.length>=1?`<button type="button" class="rl-calc" data-rl-calc="${esc(e.id)}|${ev.n}|-1">Calculadora ›</button>`:'';
  const head=`<div class="rl-h"><span><b>${esc(evLabel(ev))}</b> <span class="muted small">${ev.sex==='F'?'noies':ev.sex==='M'?'nois':'mixt'} · ${esc(ev.cats||'')}${/peus|batuda|kick/i.test(ev.name)?' · amb temps de crol':''}</span></span>${calc}</div>`;
  if(!teams.length){blocks.push(`<div class="rl-ev">${head}<p class="muted small" style="margin:2px 0 6px">${elig.length<4?elig.length===1?'Només 1 nedador pot nedar-lo.':`Només ${elig.length} nedadors poden nedar-lo.`:ev.sex==='X'&&(elig.filter(s=>s.sex==='F').length<2||elig.filter(s=>s.sex==='M').length<2)?'Mixt: calen 2 noies i 2 nois.':'Falten marques per completar l’equip.'}</p></div>`);continue}
  blocks.push(`<div class="rl-ev">${head}${teams.map((tm,i)=>{const full=tm.every(x=>x.leg),tot=tm.reduce((a,x)=>a+(x.leg?x.leg.t:0),0),est=tm.some(x=>x.leg?.est);
   return `<div class="rl-team"><button type="button" class="rl-th" data-rl-calc="${esc(e.id)}|${ev.n}|${i}" title="Obre a la calculadora"><span class="rl-l">${String.fromCharCode(65+i)}</span><span class="rl-tot">${est||!full?'≈':''}${fmtC(tot)}${full?'':' + ?'}</span><span class="rl-go" aria-hidden="true">›</span></button>${tm.map((x,j)=>`<button type="button" class="rl-r" data-rl-out="${esc(e.id)}|${esc(x.sw.id)}" title="Treu-lo de la proposta"><span class="rl-n">${j+1}</span>${ev.stroke==='Estils'?`<span class="rl-st">${RL_NAME[x.st]}</span>`:''}<span class="grow">${esc(x.sw.name)}${count.get(x.sw.id)>1?` <span class="pill">${count.get(x.sw.id)} relleus</span>`:''}</span><span class="tm">${x.leg?(x.leg.est?'≈':'')+fmtC(x.leg.t):'<span class="muted small">sense marca</span>'}</span></button>`).join('')}</div>`}).join('')}</div>`)}
 const skipped=evs.filter(ev=>!rlSupported(ev));
 const outSw=[...out].map(id=>S.swimmers.find(s=>s.id===id)).filter(Boolean);
 if(!blocks.length&&!skipped.length)return '';
 return `<details class="rl" data-k="rl-${esc(e.id)}"><summary>Relleus proposats <span class="muted small">· ${res.reduce((a,r)=>a+r.teams.length,0)} equips</span></summary>
 <p class="muted small" style="margin:0 0 4px">Amb les millors marques. Toca un nedador si no hi és. ≈ = estimat (d’una altra distància o d’altres estils).</p>
 ${outSw.length?`<div class="small rl-outs">Fora: ${outSw.map(s=>`<button type="button" class="tag" data-rl-out="${esc(e.id)}|${esc(s.id)}">${esc(s.name)} ✕</button>`).join(' ')}</div>`:''}
 ${blocks.join('')}${skipped.length?`<p class="muted small">Sense proposta: ${esc(skipped.map(evLabel).join(', '))}.</p>`:''}</details>`;
}
function bindRelays(redraw){
 $$('#main [data-rl-calc]').forEach(b=>b.onclick=()=>{const [eid,n,i]=b.dataset.rlCalc.split('|');relayCalc(eid+'|'+n,Number(i))});
 $$('#main [data-rl-out]').forEach(b=>b.onclick=()=>{const [eid,sid]=b.dataset.rlOut.split('|');S.relayOut=S.relayOut||{};const l=new Set(S.relayOut[eid]||[]);
  l.has(sid)?l.delete(sid):l.add(sid);S.relayOut[eid]=[...l];if(!l.size)delete S.relayOut[eid];save();redraw()});
}
// ——— Calculadora de relleus ———
// Tria el nedador de cada posta i l'app suma els temps. Es pot corregir el temps de cada posta (p. ex. el que fa ara a
// l'entrenament). Compara el total amb l'equip proposat A. No desa res: és per provar combinacions.
function relayCalc(key,teamIdx){const c=RL_CTX.get(key);if(!c)return;const {ev,elig,teams}=c;RL_IDX=rlBestIndex();RL_RATIO=rlRatios(RL_IDX);
 const strokes=ev.stroke==='Estils'?RL_MEDLEY:Array(4).fill(rlLegStroke(ev));
 const base=teams[teamIdx]||teams[0]||[];
 const legs=strokes.map((st,j)=>{const x=teamIdx>=0?base[j]:null;return {st,id:x?x.sw.id:'',t:x?.leg?x.leg.t:NaN,est:!!x?.leg?.est,edited:false}});
 const timeOf=(id,st)=>{const sw=elig.find(s=>s.id===id);return sw?rlLegTime(sw,ev.dist,st,RL_IDX):null};
 const ref=teams[0]&&teams[0].every(x=>x.leg)?teams[0].reduce((a,x)=>a+x.leg.t,0):NaN;
 const opts=(st,sel)=>{const l=elig.map(sw=>({sw,leg:rlLegTime(sw,ev.dist,st,RL_IDX)})).sort((a,b)=>(a.leg?.t??1e9)-(b.leg?.t??1e9));
  return `<option value="">— Tria —</option>`+l.map(x=>`<option value="${esc(x.sw.id)}"${x.sw.id===sel?' selected':''}>${esc(x.sw.name)}${x.leg?` · ${x.leg.est?'≈':''}${fmtC(x.leg.t)}`:' · sense marca'}</option>`).join('')};
 const tIn=t=>Number.isFinite(t)?fmtC(t):'';
 sheet(`${sheetHead('Calculadora de relleus')}<p class="muted small" style="margin:-6px 0 10px"><b>${esc(evLabel(ev))}</b> · ${ev.sex==='F'?'noies':ev.sex==='M'?'nois':'mixt'}${ev.sex==='X'?' (2 noies i 2 nois)':''}</p>
  <div id="rcLegs">${legs.map((l,j)=>`<div class="rc-leg"><div class="rc-top"><span class="rl-n">${j+1}</span><span class="rc-st">${ev.dist} m ${RL_NAME[l.st].toLowerCase()}</span></div>
   <div class="rc-row"><select data-rc-sw="${j}" aria-label="Nedador de la posta ${j+1}">${opts(l.st,l.id)}</select><input data-rc-t="${j}" class="rc-t" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="done" placeholder="0:00,00" aria-label="Temps de la posta ${j+1}" value="${esc(tIn(l.t))}"></div><div class="rc-note muted small" id="rcN${j}"></div></div>`).join('')}</div>
  <div class="rc-total"><span>Total</span><b id="rcTot">—</b></div><p class="small" id="rcCmp" style="margin:4px 0 0;text-align:right"></p><p class="small" id="rcWarn" style="margin:6px 0 0;color:#b42318;font-weight:600"></p>
  <p class="muted small" style="margin-top:10px">Pots canviar el temps de qualsevol posta. ≈ = estimat d’una altra distància o d’altres estils.</p>`,d=>{
  const paint=()=>{let tot=0,ok=true,est=false;
   legs.forEach((l,j)=>{const n=d.querySelector('#rcN'+j);n.textContent=l.edited?'Temps escrit a mà':l.est?'≈ estimat':'';if(Number.isFinite(l.t)){tot+=l.t;est=est||l.est}else ok=false});
   d.querySelector('#rcTot').textContent=ok?(est?'≈':'')+fmtC(tot):'—';
   const cmp=d.querySelector('#rcCmp');cmp.textContent=ok&&Number.isFinite(ref)?(Math.abs(tot-ref)<0.005?'Igual que l’equip A':`${fmtDiff(tot-ref)} respecte a l’equip A`):'';cmp.style.color=ok&&tot<ref-0.004?'var(--ok)':'';
   const ids=legs.map(l=>l.id).filter(Boolean),dup=ids.length!==new Set(ids).size;
   const sws=ids.map(id=>elig.find(s=>s.id===id)).filter(Boolean),f=sws.filter(s=>s.sex==='F').length,m=sws.filter(s=>s.sex==='M').length;
   d.querySelector('#rcWarn').textContent=dup?'Hi ha un nedador repetit.':ev.sex==='X'&&(f>2||m>2)?'Mixt: han de ser 2 noies i 2 nois.':''};
  d.querySelectorAll('[data-rc-sw]').forEach(sel=>sel.onchange=()=>{const j=Number(sel.dataset.rcSw),l=legs[j];
   // Segons la normativa: cap nedador repetit i, als mixtos, 2 noies i 2 nois. Si no es pot, avisa i no el deixa triar.
   const pick=elig.find(s=>s.id===sel.value);
   if(pick){const others=legs.filter((x,k)=>k!==j&&x.id).map(x=>elig.find(s=>s.id===x.id)).filter(Boolean);
    const dupAt=legs.findIndex((x,k)=>k!==j&&x.id===pick.id);
    const why=dupAt>=0?`${pick.name} ja neda la posta ${dupAt+1}.`:ev.sex==='X'&&pick.sex&&others.filter(s=>s.sex===pick.sex).length>=2?`Relleu mixt: ja hi ha 2 ${pick.sex==='F'?'noies':'nois'} (normativa: 2 noies i 2 nois).`:'';
    if(why){sel.value=l.id;const w=d.querySelector('#rcWarn');w.textContent='⚠️ '+why+' No s’ha canviat.';w.scrollIntoView({block:'nearest'});return}}
   l.id=sel.value;const r=l.id?timeOf(l.id,l.st):null;
   l.t=r?r.t:NaN;l.est=!!r?.est;l.edited=false;d.querySelector(`[data-rc-t="${j}"]`).value=tIn(l.t);paint()});
  d.querySelectorAll('[data-rc-t]').forEach(inp=>{inp.onfocus=()=>inp.select();inp.oninput=()=>{const j=Number(inp.dataset.rcT),l=legs[j];inp.value=digitsToTime(inp.value);const t=parseTime(inp.value);l.t=t;l.est=false;l.edited=Number.isFinite(t);paint()}});
  paint()})}
if(typeof module!=='undefined')module.exports={rlTeams,rlLegTime,rlSupported};
