// Pestanya «Exercicis»: biblioteca, fitxes, rutines guiades i el que l'entrenador tria per a cada nedador.
// El contingut és a exercicis-cataleg.js i els dibuixos a exercicis-dibuix.js. app.js hi connecta Supabase i els avisos amb connecta().
// No desa si s'ha fet una rutina ni quantes: no hi ha ratxes ni recomptes. No toca mai el pla d'entrenament.
const Exercicis=(()=>{
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let sb=null,toast=()=>{};
const C=EXCAT,D=EXDIB,PRE=()=>!!window.EX_PREVIA,TAULA='exercise_plans';
let rol='nedador',petits=false,pla=[],ned=[],clau='',bloc='',filtres={},tab='cat',quin='',rut=null,obrir=false,nou={};
const co=()=>rol==='entrenador',arrel=()=>$(co()?'exCo':'exNed');
const fila=(k,id)=>pla.find(p=>p.kind===k&&p.ref===id&&(!co()||p.swimmer_key===quin));
// Què pot veure un nedador: signat (o vista prèvia), adequat als petits i, si només es prescriu, posat per l'entrenador.
const prescrit=id=>!!fila('ex',id)||pla.some(p=>p.kind==='rut'&&C.R[p.ref]?.ex.includes(id));
const veuEx=e=>co()||((PRE()||C.signat('ex',e.id))&&(!petits||e.petits)&&(e.acces!=='presc'||prescrit(e.id)));
const veuRut=r=>co()||((PRE()||C.signat('rut',r.id))&&(PRE()||r.ex.every(i=>C.signat('ex',i)))&&(!!fila('rut',r.id)||(r.acces!=='presc'&&(petits?r.petits:r.id!=='r-petits'&&r.id!=='r-joc'))));
const dosiDe=e=>fila('ex',e.id)?.dose||(co()||PRE()||C.signat('dosi',e.id)?e.dosi:'');
const xip=a=>`<span class="xa ${a}">${C.ACC[a]}</span>`;
const estat=(k,id)=>C.signat(k,id)?'<span class="xa casa">Validat</span>':'<span class="xa pend">Pendent de Nereu</span>';
const targeta=e=>`<button class="xc" data-xex="${e.id}"><span class="xd">${D.mini(e.id)}</span><b>${esc(e.nom)}</b>${xip(e.acces)}${co()&&!C.signat('ex',e.id)?'<span class="xa pend">Pendent</span>':''}</button>`;
const targetaR=r=>`<button class="xr" data-xrut="${r.id}"><span class="xd">${D.mini(r.ex[Math.min(1,r.ex.length-1)])}</span><span><b>${esc(r.nom)}</b><span class="sub">${r.ex.length} exercicis · uns ${r.min} min</span>${xip(r.acces)}</span></button>`;

// ——— Filtres ———
const F=[['obj','Objectiu',C.OBJ],['reg','Part del cos',C.REG],['mat','Material',C.MAT],['niv','Nivell',C.NIV],['ctx','On',{casa:'A casa',piscina:'Vora la piscina',gimnas:'Sala o gimnàs'}]];
const passa=e=>F.every(([k])=>!filtres[k]||[].concat(e[k]).map(String).includes(filtres[k]))&&(!filtres.acces||e.acces===filtres.acces);
function htmlFiltres(base){const n=Object.values(filtres).filter(Boolean).length;
 const files=[...F,...(co()?[['acces','Qui el pot fer',C.ACC]]:[])].map(([k,t,m])=>{const op=Object.entries(m).filter(([v])=>base.some(e=>[].concat(e[k]).map(String).includes(v)));return op.length<2?'':`<p class="q">${t}</p><div class="chips wrap">${op.map(([v,l])=>`<button class="chip" data-xf="${k}" data-xv="${v}" aria-pressed="${filtres[k]===v}">${l}</button>`).join('')}</div>`}).join('');
 return `<details class="card xfil"${obrir?' open':''}><summary>Filtra${n?` <span class="pill gold">${n}</span>`:''}</summary>${files}${n?'<button class="linkb" data-xf0>Treu els filtres</button>':''}</details>`}
function htmlLlista(base){const l=base.filter(passa);if(!l.length)return `<div class="card"><p class="empty">Cap exercici amb aquests filtres.</p></div>`;
 const subs=[...new Set(l.map(e=>e.sub||''))];return subs.map(s=>`${s?`<h3 class="xs">${s}</h3>`:''}<div class="xg">${l.filter(e=>(e.sub||'')===s).map(targeta).join('')}</div>`).join('')}

// ——— Biblioteca ———
function pinta(){const a=arrel();if(!a)return;const vis=C.E.filter(veuEx),b=C.BLOCS.find(x=>x.id===bloc);
 if(!vis.length){a.innerHTML='<div class="card"><h2>Exercicis</h2><p class="sub">Els entrenadors els estan revisant. Quan estiguin a punt, els trobaràs aquí.</p></div>';return}
 if(co()&&tab!=='cat'){a.innerHTML=cap()+(tab==='rut'?vistaRutines():vistaNedadors());return}
 if(!b){const meves=co()?[]:pla.filter(p=>p.kind==='rut'&&C.R[p.ref]).map(p=>C.R[p.ref]).filter(veuRut),meus=co()?[]:pla.filter(p=>p.kind==='ex'&&C.EX[p.ref]).map(p=>C.EX[p.ref]).filter(veuEx);
  a.innerHTML=cap()+(meves.length||meus.length?`<div class="card"><h2>Per a tu</h2><p class="sub">Ho ha triat el teu entrenador.</p>${meves.map(targetaR).join('')}${meus.length?`<div class="xg">${meus.map(targeta).join('')}</div>`:''}</div>`:'')+
   `<div class="xb">${C.BLOCS.map(x=>{const n=vis.filter(e=>e.b===x.id);return n.length?`<button class="xbl ${x.id}" data-xb="${x.id}"><span class="xd">${D.mini(({mob:'llibre-obert',act:'gambada-rotacio',for:'esquat',est:'dorsal-genolls'})[x.id])}</span><b>${x.t}</b><span class="sub">${x.s}</span></button>`:''}).join('')}</div>`+
   (petits?'':htmlFiltres(vis)+(Object.values(filtres).some(Boolean)||co()?htmlLlista(vis):''));return}
 const base=vis.filter(e=>e.b===bloc),rs=C.RUT.filter(r=>r.b===bloc&&veuRut(r));
 a.innerHTML=`<div class="card xcap ${b.id}"><button class="linkb" data-xb="">‹ Exercicis</button><h2>${b.t}</h2><p class="sub">${b.q}</p></div>`+
  (rs.length?`<div class="card"><h3>Rutines guiades</h3>${rs.map(targetaR).join('')}</div>`:'')+(petits?'':htmlFiltres(base))+htmlLlista(base)}
function cap(){if(!co())return `<div class="card"><h2>Exercicis</h2><p class="sub">Fora de l'aigua, per moure't millor i nedar amb més control. Aprèn-los primer amb l'entrenador.</p></div>`;
 const n=C.E.filter(e=>!C.signat('ex',e.id)).length;
 return `<div class="card"><h2>Exercicis</h2><p class="sub">${n?`${n} de ${C.E.length} fitxes esperen la revisió de Nereu i la teva. Els nedadors només veuen les signades.`:'Totes les fitxes estan validades.'}</p><div class="chips wrap" role="group" aria-label="Apartat">${[['cat','Catàleg'],['rut','Rutines'],['ned','Per nedador']].map(([v,l])=>`<button class="chip" data-xt="${v}" aria-pressed="${tab===v}">${l}</button>`).join('')}</div></div>`}

// ——— Entrenador: rutines i nedadors ———
const vistaRutines=()=>C.BLOCS.map(b=>`<h3 class="xs">${b.t}</h3>`+C.RUT.filter(r=>r.b===b.id).map(r=>`<div class="card">${targetaR(r)}<p class="sub">${esc(r.qui)}</p>${estat('rut',r.id)}</div>`).join('')).join('');
function vistaNedadors(){const op=ned.map(n=>`<option value="${esc(n.k)}"${n.k===quin?' selected':''}>${esc(n.n)}</option>`).join(''),meu=pla.filter(p=>p.swimmer_key===quin);
 let h=`<div class="card"><label class="q" for="xNed">Nedador</label><select class="f" id="xNed"><option value="">Tria un nedador</option>${op}</select><p class="sub">Tria només el que li convé. No s'afegeix res al pla d'entrenament: si és càrrega de més, treu-la d'un altre lloc.</p></div>`;if(!quin)return h;
 h+=`<div class="card"><h3>Què té ara</h3>${meu.length?`<ul class="list">${meu.map(p=>{const o=p.kind==='rut'?C.R[p.ref]:C.EX[p.ref];return o?`<li><span><b>${esc(o.nom)}</b><br><span class="sub">${p.kind==='rut'?'Rutina':'Exercici'} · ${C.ACC[o.acces]}${p.dose?' · '+esc(p.dose):''}</span></span><button class="btn" data-xtreu="${p.kind}:${p.ref}">Treu</button></li>`:''}).join('')}</ul>`:'<p class="empty">Encara res. Veu la biblioteca general.</p>'}</div>`;
 const sel=nou.v?(nou.v[0]==='r'?C.R[nou.v.slice(2)]:C.EX[nou.v.slice(2)]):null,esR=nou.v?.[0]==='r';
 const grup=(t,l,p)=>`<optgroup label="${t}">${l.filter(x=>!fila(p==='r'?'rut':'ex',x.id)).map(x=>`<option value="${p}:${x.id}"${nou.v===p+':'+x.id?' selected':''}>${esc(x.nom)} (${C.ACC[x.acces].toLowerCase()})</option>`).join('')}</optgroup>`;
 h+=`<div class="card"><h3>Afegeix</h3><select class="f" id="xNou" aria-label="Rutina o exercici"><option value="">Tria una rutina o un exercici</option>${grup('Rutines',C.RUT,'r')}${grup('Exercicis',C.E,'e')}</select>`;
 if(sel){const pre=esR?[...new Set(sel.ex.map(i=>C.EX[i].pre).filter(x=>x!=='Cap.'))]:[sel.pre].filter(x=>x!=='Cap.');
  h+=`${esR?`<p class="sub">${esc(sel.qui)}</p>`:''}${pre.length?`<p class="q">Abans ha de complir</p><ul class="xl">${pre.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}`+
   (esR?'':`<label class="q" for="xDosi">Quantitat per a aquest nedador${sel.acces==='presc'?'':' (opcional)'}</label><input type="text" id="xDosi" maxlength="80" value="${esc(nou.d||'')}" placeholder="${sel.acces==='presc'?'La decideixes tu':esc(sel.dosi)}">`)+
   `<label class="xok"><input type="checkbox" id="xVist"> He vist que ho fa bé i sense dolor.</label><button class="btn main" data-xposa>Afegeix</button>`}
 return h+'</div>'}
async function desa(op,p){const q=op==='posa'?sb.from(TAULA).upsert(p):sb.from(TAULA).delete().eq('swimmer_key',p.swimmer_key).eq('kind',p.kind).eq('ref',p.ref);const{error}=await q;
 if(error){toast('No s\'ha pogut desar. Torna-ho a provar.');return false}
 pla=pla.filter(x=>!(x.swimmer_key===p.swimmer_key&&x.kind===p.kind&&x.ref===p.ref));if(op==='posa')pla.push(p);toast(op==='posa'?'Afegit':'Tret');return true}

// ——— Fitxa ———
const fases=id=>`<div class="xf">${D.fases(id).map((f,i)=>`<figure class="${f.mal?'mal':''}">${f.svg}<figcaption><b>${f.mal?'Així no':i+1}</b> ${esc(f.c)}</figcaption></figure>`).join('')}</div>`;
const mov=id=>`<div class="xmov" hidden data-mov="${id}"><svg role="img" aria-label="Moviment sencer"></svg><p></p></div><button class="btn" data-xmov aria-expanded="false">▶ Veure el moviment</button>`;
const llista=l=>`<ul class="xl">${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
function fitxa(id){const e=C.EX[id];if(!e||!veuEx(e))return;const d=dosiDe(e),ok=C.signat('dosi',id);
 mostra(`<div class="xh"><h2 id="exDlgT">${esc(e.nom)}</h2><button class="xx" data-xtanca aria-label="Tanca">✕</button></div>
 <div class="xtags">${xip(e.acces)}<span class="xa">${C.NIV[e.niv]}</span>${e.mat.map(m=>`<span class="xa">${C.MAT[m]}</span>`).join('')}</div>
 ${e.acces==='sup'?'<p class="xavis">Fes-lo amb l\'entrenador al costat.</p>':e.acces==='presc'?'<p class="xavis">Només si l\'entrenador te l\'ha posat, i amb ell al davant.</p>':''}
 <p class="xo">${esc(e.objectiu)}</p>${fases(id)}${mov(id)}
 <h3>Com es fa</h3><ol>${e.com.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p class="xpista">${esc(e.pista)}</p>
 <h3>Quant</h3><p>${d?esc(d):'Te la diu l\'entrenador.'}${co()&&!ok?' <span class="xa pend">Proposta, pendent de Nereu</span>':''}</p>
 <h3>A l'aigua</h3><p>${esc(e.natacio)}</p>
 <h3>Vigila</h3>${llista(e.err)}
 <div class="xdos"><div><h3>Més fàcil</h3><p>${esc(e.facil)}</p></div><div><h3>Quan surti bé</h3><p>${esc(e.prog)}</p></div></div>
 ${e.pre!=='Cap.'?`<h3>Abans has de tenir</h3><p>${esc(e.pre)}</p>`:''}
 <p class="xpara"><b>Para.</b> ${e.stop?esc(e.stop)+' ':''}${esc(C.PARA.replace(/^Para /,'També '))}</p>
 ${co()?`<div class="xco"><h3>Per a l'entrenador</h3><p>Exercici: ${estat('ex',id)} Dosi: ${estat('dosi',id)}</p><p>${e.petits?'Surt també a Prebenjamí i Benjamí.':'No surt a Prebenjamí i Benjamí.'}</p>${e.font.map(k=>{const f=C.FONTS[k];return `<div class="xfo"><b>${f.u?`<a href="${esc(f.u)}" target="_blank" rel="noopener">${esc(f.t)}</a>`:esc(f.t)}</b><p>${esc(f.diu)}</p><p class="sub">${esc(f.no)}</p></div>`}).join('')}</div>`:''}`)}
function mostra(h){const d=$('exDlg');ExMov.para();atura();d.innerHTML=h;if(!d.open)d.showModal();d.scrollTop=0}
function tanca(){ExMov.para();atura();rut=null;$('exDlg').close()}

// ——— Rutina guiada ———
let tic=0,seg=0,fi=0;
function atura(){clearInterval(tic);tic=0}
const mm=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function rutina(id){const r=C.R[id];if(!r||!veuRut(r))return;rut={r,i:-1};pas()}
function pas(){const{r,i}=rut,n=r.ex.length;
 const dalt=t=>`<div class="xh"><span class="sub" id="exDlgT">${esc(r.nom)}${t}</span><button class="xx" data-xtanca aria-label="Tanca">✕</button></div>`;
 if(i<0)return mostra(dalt('')+`<h2>${esc(r.nom)}</h2><p class="sub">${n} exercicis · uns ${r.min} minuts</p>${r.acces==='casa'?'<p class="xavis suau">Fes-la quan l\'entrenador t\'hagi ensenyat els exercicis. Terra que no rellisqui i espai al voltant.</p>':`<p class="xavis">${r.acces==='sup'?'Aquesta rutina es fa amb l\'entrenador al costat.':'Rutina prescrita. Només amb l\'entrenador al davant.'}</p>`}<ol class="xseq">${r.ex.map(x=>`<li><span class="xd">${D.mini(x)}</span>${esc(C.EX[x].nom)}</li>`).join('')}</ol><p class="xpara">${esc(C.PARA)}</p><button class="btn main xw" data-xpas="1">${r.acces==='casa'?'Comença':'L\'entrenador és aquí, comença'}</button>`);
 if(i>=n)return mostra(dalt('')+`<div class="xfi"><h2>Ja està</h2><p>Si alguna cosa t'ha fet mal o no t'ha sortit bé, explica-ho a l'entrenador.</p><p class="sub">No cal repetir-la ni afegir-hi res més.</p><button class="btn main xw" data-xtanca>Tanca</button></div>`);
 const e=C.EX[r.ex[i]],d=dosiDe(e),t=e.t&&d?e.t:0;
 mostra(dalt(` · ${i+1} de ${n}`)+`<div class="xprog" aria-hidden="true">${r.ex.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</div><h2>${esc(e.nom)}</h2>${fases(e.id)}<p class="xpista">${esc(e.pista)}</p><p class="xq"><b>${d?esc(d):'La quantitat te la diu l\'entrenador'}</b></p>
 <div class="xtemps"><output id="xTemps">${mm(t)}</output><button class="btn" data-xtemps="${t}">${t?'Temporitzador':'Cronòmetre'}</button></div>
 <details class="xmes"><summary>Com es fa</summary><ol>${e.com.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p class="sub">Més fàcil: ${esc(e.facil)}</p>${mov(e.id)}</details>
 ${e.stop?`<p class="xpara"><b>Para.</b> ${esc(e.stop)}</p>`:''}
 <div class="xnav"><button class="btn" data-xpas="-1">Enrere</button><button class="btn main" data-xpas="1">${i===n-1?'Acaba':'Següent'}</button></div>`)}
function temps(b){const t=+b.dataset.xtemps,o=$('xTemps'),nom=t?'Temporitzador':'Cronòmetre';if(tic){atura();b.textContent='Continua';return}
 if(b.textContent!=='Continua')seg=t;const ini=Date.now()-(t?t-seg:seg)*1000;b.textContent='Pausa';
 tic=setInterval(()=>{const p=Math.floor((Date.now()-ini)/1000);seg=t?Math.max(0,t-p):p;o.textContent=mm(seg);if(t&&!seg){atura();b.textContent=nom;o.textContent='Fet';try{navigator.vibrate?.(200)}catch(e){}}},200)}

// ——— Tocs ———
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-xex],[data-xrut],[data-xb],[data-xf],[data-xf0],[data-xt],[data-xtanca],[data-xmov],[data-xpas],[data-xtemps],[data-xposa],[data-xtreu]');if(!b)return;const x=b.dataset;
 if('xex'in x)return fitxa(x.xex);if('xrut'in x)return rutina(x.xrut);
 if('xb'in x){bloc=x.xb;filtres={};obrir=false;pinta();return scrollTo(0,0)}
 if('xf'in x){filtres[x.xf]=filtres[x.xf]===x.xv?'':x.xv;obrir=true;return pinta()}
 if('xf0'in x){filtres={};return pinta()}
 if('xt'in x){tab=x.xt;bloc='';filtres={};return pinta()}
 if('xtanca'in x)return tanca();
 if('xmov'in x){const m=b.previousElementSibling,o=m.hidden;m.hidden=!o;b.setAttribute('aria-expanded',o);b.textContent=o?'■ Amaga el moviment':'▶ Veure el moviment';return o?ExMov.engega(m):ExMov.para()}
 if('xpas'in x){rut.i+=+x.xpas;return pas()}
 if('xtemps'in x)return temps(b);
 if('xtreu'in x){const[k,r]=x.xtreu.split(':');b.disabled=true;await desa('treu',{swimmer_key:quin,kind:k,ref:r});return pinta()}
 if('xposa'in x){const esR=nou.v[0]==='r',id=nou.v.slice(2),dose=esR?'':$('xDosi').value.trim();
  if(!$('xVist').checked)return toast('Marca que has vist que ho fa bé.');
  if(!esR&&C.EX[id].acces==='presc'&&!dose)return toast('Escriu la quantitat per a aquest nedador.');
  b.disabled=true;if(await desa('posa',{swimmer_key:quin,kind:esR?'rut':'ex',ref:id,dose:dose||null}))nou={};pinta()}});
document.addEventListener('change',e=>{if(e.target.id==='xNed'){quin=e.target.value;nou={};pinta()}else if(e.target.id==='xNou'){nou={v:e.target.value};pinta()}});
document.addEventListener('toggle',e=>{if(e.target.matches?.('.xfil'))obrir=e.target.open},true);
document.addEventListener('DOMContentLoaded',()=>document.getElementById('exDlg')?.addEventListener('close',()=>{ExMov.para();atura();rut=null}));

// Sense la taula (SQL no aplicat) o sense connexió, la biblioteca funciona igual i no hi ha res assignat.
async function carrega(){if(!sb||!navigator.onLine)return[];const q=sb.from(TAULA).select('swimmer_key,kind,ref,dose');try{const{data,error}=await(co()?q:q.eq('swimmer_key',clau));return error?[]:data||[]}catch(e){return[]}}
return {connecta(o){sb=o.sb;toast=o.toast},
 async nedador(o){rol='nedador';petits=!!o.petits;clau=o.clau||'';bloc='';filtres={};pla=[];pinta();if(clau){pla=await carrega();pinta()}},
 async entrenador(o){rol='entrenador';petits=false;ned=o.ned||[];pinta();pla=await carrega();pinta()},pinta}})();
