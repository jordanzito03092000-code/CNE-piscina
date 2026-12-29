// Pestanya «Exercicis»: biblioteca, fitxes, rutines guiades i el que l'entrenador tria per a cada nedador.
// El contingut és a exercicis-cataleg.js i els dibuixos a exercicis-dibuix.js. app.js hi connecta Supabase i els avisos amb connecta().
// Veure una fitxa no autoritza a fer-la: condicio() diu què falta, i una rutina no comença si un exercici imprescindible no la compleix.
// No desa si s'ha fet una rutina ni quantes: no hi ha ratxes ni recomptes. No toca mai el pla d'entrenament.
const Exercicis=(()=>{
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let sb=null,toast=()=>{};
const C=EXCAT,D=EXDIB,PRE=()=>!!window.EX_PREVIA,TAULA='exercise_plans';
let rol='nedador',petits=false,pla=[],ned=[],clau='',bloc='',filtres={},tab='cat',quin='',rut=null,obrir=false,nou={};
const co=()=>rol==='entrenador',arrel=()=>$(co()?'exCo':'exNed');
const fila=(k,id)=>pla.find(p=>p.kind===k&&p.ref===id&&(!co()||p.swimmer_key===quin));
// Què pot veure un nedador: signat (o vista prèvia), adequat a la seva edat i, si és d'assignar, posat per l'entrenador. Una rutina no prescriu els seus exercicis.
const edat=v=>v==='tots'||(v==='petits'?petits:v==='grans'?!petits:false);
const veuEx=e=>co()||((PRE()||C.signat('ex',e.id))&&(!!fila('ex',e.id)?(!petits||e.vis==='tots'):edat(e.vis)));
const signades=r=>PRE()||(C.signat('rut',r.id)&&r.fix.every(k=>C.signat('ex',C.peca(k).base)));
const veuRut=r=>co()||(signades(r)&&(!!fila('rut',r.id)||edat(r.vis)));
// Què falta per fer un exercici ara; '' si es pot. ent: l'entrenador és al costat. adult: hi ha un adult (petits).
function condicio(e,{ent=false,adult=false}={}){const f=fila('ex',e.base||e.id);
 if(!co()){if(!PRE()&&!C.signat('ex',e.base||e.id))return 'Encara no està validat';if(petits&&e.vis!=='tots')return 'No és per a la teva edat';
  if(e.ind==='prescriu'&&!f)return 'L\'entrenador te l\'ha de prescriure';if(e.dosiInd&&!f?.dose)return 'Falta la quantitat de l\'entrenador'}
 if(e.sup&&!ent)return 'Cal l\'entrenador al costat';
 if(e.ind==='autoritza'&&!ent){if(!f&&!co())return 'Sense l\'entrenador, cal la seva autorització';if(petits&&!adult)return 'Cal un adult al costat'}
 return ''}
const dosiDe=e=>fila('ex',e.id)?.dose||(co()||PRE()||C.signat('dosi',e.id)?e.dosi:'');
const xip=e=>{const[c,t]=C.acces(e);return `<span class="xa ${c}">${t}</span>`};
// L'accés d'una rutina és el del seu exercici fix més exigent.
const xipR=r=>r.vis==='assignat'?'<span class="xa presc">Prescrita i amb l\'entrenador</span>':r.b==='for'||r.fix.some(k=>C.peca(k).sup)?'<span class="xa sup">Amb l\'entrenador</span>':'<span class="xa casa">Un cop apresa</span>';
const perSignar='<span class="xa pend">Proposta, falta signar-la</span>';
// Minuts: estimació fins que la rutina s'ha provat amb cronòmetre.
const temps_=(r,seq)=>C.minuts(r,seq)+(C.VALIDAT.temps[r.id]?'':' (estimat, per provar)');
const rang=r=>{const l=r.tria?r.tria.def.length?r.tria.def:r.tria.de.slice(0,r.tria.min):[];return temps_(r,C.sequencia(r,l))};
const quants=r=>{const f=r.fix.length,t=r.tria;return t?(t.min===t.max?f+t.min:`${f+t.min}-${f+t.max}`):f};
const estat=(k,id)=>C.signat(k,id)?'<span class="xa casa">Validat</span>':'<span class="xa pend">Falta signar</span>';
const targeta=e=>`<button class="xc" data-xex="${e.id}"><span class="xd">${D.mini(e.id)}</span><b>${esc(e.nom)}</b>${xip(e)}${co()&&!C.signat('ex',e.id)?'<span class="xa pend">Pendent</span>':''}</button>`;
const targetaR=r=>{const k=C.totes(r);return `<button class="xr" data-xrut="${r.id}"><span class="xd">${D.mini(C.peca(k[Math.min(1,k.length-1)]).dib)}</span><span><b>${esc(r.nom)}</b><span class="sub">${quants(r)} exercicis · ${rang(r)}</span>${xipR(r)}</span></button>`};

// ——— Filtres ———
const F=[['obj','Objectiu',C.OBJ],['reg','Part del cos',C.REG],['mat','Material',C.MAT],['niv','Nivell',C.NIV],['ctx','On',{casa:'A casa',piscina:'Vora la piscina',gimnas:'Sala o gimnàs'}]];
const passa=e=>F.every(([k])=>!filtres[k]||[].concat(e[k]).map(String).includes(filtres[k]))&&(!filtres.sup||String(e.sup)===filtres.sup)&&(!filtres.ind||(e.ind||'cap')===filtres.ind)&&(!filtres.vis||e.vis===filtres.vis);
function htmlFiltres(base){const n=Object.values(filtres).filter(Boolean).length;
 const files=[...F,...(co()?[['sup','Supervisió',C.SUP],['ind','Permís individual',C.IND],['vis','Qui el veu',C.VIS]]:[])].map(([k,t,m])=>{const op=Object.entries(m).filter(([v])=>base.some(e=>[].concat(k==='ind'?e.ind||'cap':e[k]).map(String).includes(v)));return op.length<2?'':`<p class="q">${t}</p><div class="chips wrap">${op.map(([v,l])=>`<button class="chip" data-xf="${k}" data-xv="${v}" aria-pressed="${filtres[k]===v}">${l}</button>`).join('')}</div>`}).join('');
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
function cap(){if(!co())return `<div class="card"><h2>Exercicis</h2><p class="sub">Fora de l'aigua, per moure't millor i nedar amb més control. Aprèn-los primer amb l'entrenador. Que en vegis un no vol dir que ja el puguis fer sol.</p></div>`;
 const n=C.E.filter(e=>!C.signat('ex',e.id)).length;
 return `<div class="card"><h2>Exercicis</h2><p class="sub">${n?`${n} de ${C.E.length} fitxes esperen la signatura de Nereu i la teva. Els nedadors només veuen les signades.`:'Totes les fitxes estan validades.'}</p>${n?`<p class="xavis suau">Nereu hi ha donat un vistiplau condicionat. Falta: ${C.DICTAMEN.falta.map(x=>x[0].toLowerCase()+x.slice(1)).join('; ')}.</p>`:''}<div class="chips wrap" role="group" aria-label="Apartat">${[['cat','Catàleg'],['rut','Rutines'],['ned','Per nedador']].map(([v,l])=>`<button class="chip" data-xt="${v}" aria-pressed="${tab===v}">${l}</button>`).join('')}</div></div>`}

// ——— Entrenador: rutines i nedadors ———
const vistaRutines=()=>C.BLOCS.map(b=>`<h3 class="xs">${b.t}</h3>`+C.RUT.filter(r=>r.b===b.id).map(r=>`<div class="card">${targetaR(r)}<p class="sub">${esc(r.qui)}</p>${estat('rut',r.id)}</div>`).join('')).join('');
const peces=p=>p.items?.length?p.items.map(i=>C.EX[i]?.nom).filter(Boolean).join(', '):'';
const triaHtml=(r,l,mode)=>`<fieldset class="xtr"><legend class="q">${esc(C.falla(r,[])||`Pots afegir-hi${r.tria.max>1?' fins a '+r.tria.max:''}`)}</legend>${r.tria.de.map(k=>{const e=C.peca(k),m=mode==='ned'?condicio(e,{ent:true}):'';return `<label class="xok${m?' no':''}"><input type="checkbox" data-xsel="${k}"${l.includes(k)?' checked':''}${m?' disabled':''}><span class="xd">${D.mini(e.dib)}</span><span><b>${esc(e.nom)}</b>${[r.tria.cond?.[k],m].filter(Boolean).map(x=>`<span class="sub">${esc(x)}</span>`).join('')}</span></label>`}).join('')}${C.semblants(r,l)?`<p class="xavis suau">${esc(C.semblants(r,l))}</p>`:''}</fieldset>`;
function marca(r,l,k,si){l=l.filter(x=>x!==k);if(si&&l.length>=r.tria.max){toast(`Com a màxim, ${r.tria.max}`);return l}return si?[...l,k]:l}
function vistaNedadors(){const op=ned.map(n=>`<option value="${esc(n.k)}"${n.k===quin?' selected':''}>${esc(n.n)}</option>`).join(''),meu=pla.filter(p=>p.swimmer_key===quin);
 let h=`<div class="card"><label class="q" for="xNed">Nedador</label><select class="f" id="xNed"><option value="">Tria un nedador</option>${op}</select><p class="sub">Tria només el que li convé. No s'afegeix res al pla d'entrenament: si és càrrega de més, treu-la d'un altre lloc.</p></div>`;if(!quin)return h;
 const que=p=>{const e=C.EX[p.ref];return p.kind==='rut'?'Rutina':e.ind==='autoritza'?'Autoritzat per fer-lo sol':e.ind==='prescriu'?'Prescrit'+(e.sup?', amb l\'entrenador':''):C.acces(e)[1]};
 h+=`<div class="card"><h3>Què té ara</h3>${meu.length?`<ul class="list">${meu.map(p=>{const o=p.kind==='rut'?C.R[p.ref]:C.EX[p.ref];return o?`<li><span><b>${esc(o.nom)}</b><br><span class="sub">${que(p)}${p.dose?' · '+esc(p.dose):''}${p.kind==='rut'&&peces(p)?' · '+esc(peces(p)):''}</span></span><button class="btn" data-xtreu="${p.kind}:${p.ref}">Treu</button></li>`:''}).join('')}</ul>`:'<p class="empty">Encara res. Veu la biblioteca general.</p>'}</div>`;
 const esR=nou.v?.[0]==='r',sel=nou.v?(esR?C.R:C.EX)[nou.v.slice(2)]:null;
 const grup=(t,l,p)=>`<optgroup label="${t}">${l.filter(x=>!fila(p==='r'?'rut':'ex',x.id)).map(x=>`<option value="${p}:${x.id}"${nou.v===p+':'+x.id?' selected':''}>${esc(x.nom)}${p==='e'?` (${C.acces(x)[1].toLowerCase()})`:''}</option>`).join('')}</optgroup>`;
 h+=`<div class="card"><h3>Afegeix</h3><select class="f" id="xNou" aria-label="Rutina o exercici"><option value="">Tria una rutina o un exercici</option>${grup('Rutines',C.RUT,'r')}${grup('Exercicis',C.E,'e')}</select>`;
 if(sel){const l=esR?C.sequencia(sel,nou.s||[]).map(C.peca):[sel],pre=[...new Set(l.map(e=>e.pre).filter(x=>x!=='Cap.'))],
   falta=esR?l.filter(e=>e.ind==='prescriu'&&!fila('ex',e.base)):[],sols=esR?l.filter(e=>e.ind==='autoritza'&&!fila('ex',e.base)):[];
  h+=`${esR?`<p class="sub">${esc(sel.qui)}</p>${sel.tria?triaHtml(sel,nou.s||[]):''}`:sel.ind==='autoritza'?'<p class="xavis suau">Si l\'afegeixes, l\'autoritzes a fer-lo sense tu. A Prebenjamí i Benjamí, amb un adult al costat.</p>':sel.ind==='prescriu'?`<p class="xavis suau">És una prescripció per a aquest nedador${sel.sup?'. Continua fent-se amb tu al costat':''}.</p>`:''}${pre.length?`<p class="q">Abans ha de complir</p><ul class="xl">${pre.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}`+
   (falta.length?`<p class="xavis">La rutina no els prescriu. Fins que els afegeixis un per un, no podrà ${falta.some(e=>C.imprescindible(sel,nou.s||[],e.clau||e.id))?'començar la rutina':'fer-los'}: ${falta.map(e=>esc(e.nom)).join(', ')}.</p>`:'')+(sols.length&&sel.b!=='for'?`<p class="xavis suau">Sense tu al costat no la podrà començar si no l'autoritzes a fer: ${sols.map(e=>esc(e.nom)).join(', ')}.</p>`:'')+
   (!esR&&sel.vis!=='tots'?'<p class="sub">A Prebenjamí i Benjamí no els surt, encara que l\'afegeixis.</p>':'')+
   (esR?'':`<label class="q" for="xDosi">Quantitat per a aquest nedador${sel.dosiInd?'':' (opcional)'}</label><input type="text" id="xDosi" maxlength="80" value="${esc(nou.d||'')}" placeholder="${sel.dosiInd?'La decideixes tu':esc(sel.dosi)}">`)+
   `<label class="xok"><input type="checkbox" id="xVist"> He vist que ho fa bé i sense dolor.</label><button class="btn main" data-xposa>Afegeix</button>`}
 return h+'</div>'}
async function desa(op,p){const q=op==='posa'?sb.from(TAULA).upsert(p):sb.from(TAULA).delete().eq('swimmer_key',p.swimmer_key).eq('kind',p.kind).eq('ref',p.ref);const{error}=await q;
 if(error){toast('No s\'ha pogut desar. Torna-ho a provar.');return false}
 pla=pla.filter(x=>!(x.swimmer_key===p.swimmer_key&&x.kind===p.kind&&x.ref===p.ref));if(op==='posa')pla.push(p);toast(op==='posa'?'Afegit':'Tret');return true}

// ——— Fitxa ———
const fases=(id)=>`<div class="xf">${D.fases(id).map((f,i)=>`<figure class="${f.mal?'mal':''}">${f.svg}<figcaption><b>${f.mal?'Així no':i+1}</b> ${esc(f.c)}</figcaption></figure>`).join('')}</div>`;
const mov=id=>!D.movil(id)?'':`<div class="xmov" hidden data-mov="${id}"><svg role="img" aria-label="Moviment sencer"></svg><p></p></div><button class="btn" data-xmov aria-expanded="false">▶ Veure el moviment</button>`;
const llista=l=>`<ul class="xl">${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
function avisAcces(e){if(co())return'';const f=fila('ex',e.id),a=petits?', amb un adult al costat':'';
 if(e.ind==='prescriu')return `<p class="xavis">L'entrenador te l'ha posat a tu.${e.sup?' Fes-lo només amb ell al costat.':''}</p>`;
 if(e.sup)return '<p class="xavis">Fes-lo només amb l\'entrenador al costat.</p>';
 if(e.ind==='autoritza')return f?`<p class="xavis suau">L'entrenador t'ha autoritzat a fer-lo sol${a}.</p>`:'<p class="xavis">De moment, amb l\'entrenador al costat. Per fer-lo sol cal que t\'hi autoritzi.</p>';
 return '<p class="xavis suau">Fes-lo sol quan l\'entrenador te l\'hagi ensenyat.</p>'}
const variant=(e,k)=>{const x=C.peca(e.id+':'+k);return `<h3>${x.sup!==e.sup?'Per fer sol: ':''}${esc(x.nom)}</h3>${fases(x.dib)}<ol>${x.com.map(c=>`<li>${esc(c)}</li>`).join('')}</ol><p class="xpista">${esc(x.pista)}</p>`};
function fitxa(id){const e=C.EX[id];if(!e||!veuEx(e))return;const d=dosiDe(e),ok=C.signat('dosi',id);
 mostra(`<div class="xh"><h2 id="exDlgT">${esc(e.nom)}</h2><button class="xx" data-xtanca aria-label="Tanca">✕</button></div>
 <div class="xtags">${xip(e)}<span class="xa">${C.NIV[e.niv]}</span>${e.mat.map(m=>`<span class="xa">${C.MAT[m]}</span>`).join('')}</div>
 ${avisAcces(e)}
 <p class="xo">${esc(e.objectiu)}</p>${fases(id)}${mov(id)}
 <h3>Com es fa</h3><ol>${e.com.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p class="xpista">${esc(e.pista)}</p>
 ${Object.keys(e.var||{}).map(k=>variant(e,k)).join('')}
 <h3>Quant</h3><p>${d?esc(d):'Te la diu l\'entrenador.'}${d&&!ok&&!fila('ex',id)?.dose&&!e.dosiInd?' '+perSignar:''}</p>${C.descans(e)?`<p class="sub">${C.descans(e)} Para la sèrie abans de perdre la tècnica.</p>`:''}
 <h3>A l'aigua</h3><p>${esc(e.natacio)}</p>
 <h3>Vigila</h3>${llista(e.err)}
 <div class="xdos"><div><h3>Més fàcil</h3><p>${esc(e.facil)}</p></div><div><h3>Més endavant, si t'ho diu l'entrenador</h3><p>${esc(e.prog)}</p></div></div>
 ${e.pre!=='Cap.'?`<h3>Abans has de tenir</h3><p>${esc(e.pre)}</p>`:''}
 <p class="xpara"><b>Para.</b> ${e.stop?esc(e.stop)+' ':''}${esc(C.PARA.replace(/^Para /,'També '))}</p>
 ${co()?`<div class="xco"><h3>Per a l'entrenador</h3><p>Exercici: ${estat('ex',id)} Dosi: ${estat('dosi',id)}</p><p>Qui el veu: ${C.VIS[e.vis].toLowerCase()}. Permís: ${C.IND[e.ind||'cap'].toLowerCase()}. Supervisió: ${C.SUP[e.sup].toLowerCase()}.</p>${e.font.map(k=>{const f=C.FONTS[k];return `<div class="xfo"><b>${f.u?`<a href="${esc(f.u)}" target="_blank" rel="noopener">${esc(f.t)}</a>`:esc(f.t)}</b><p>${esc(f.diu)}</p><p class="sub">${esc(f.no)}</p></div>`}).join('')}</div>`:''}`)}
function mostra(h){const d=$('exDlg');ExMov.para();atura();d.innerHTML=h;if(!d.open)d.showModal();d.scrollTop=0}
function tanca(){ExMov.para();atura();rut=null;$('exDlg').close()}

// ——— Rutina guiada ———
let tic=0,seg=0,fi=0;
function atura(){clearInterval(tic);tic=0}
const mm=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function rutina(id){const r=C.R[id];if(!r||!veuRut(r))return;const f=co()?null:fila('rut',id),t=f?.items&&r.tria&&!C.falla(r,f.items)?f.items:null;
 rut={r,i:-1,triat:!!t,sel:t||(r.tria?r.tria.def.filter(k=>!condicio(C.peca(k),{ent:true})):[]),seq:[]};pas()}
// Què es pot fer ara de la rutina, amb l'entrenador al costat o sense. La força no s'ofereix mai sense ell.
const factible=c=>C.sequencia(rut.r,rut.sel).filter(k=>!condicio(C.peca(k),c));
const falten=c=>C.manca(rut.r,rut.sel,k=>!condicio(C.peca(k),c));
function comenca(ent){const c=ent?{ent:true}:{adult:true};if(C.falla(rut.r,rut.sel)||(!ent&&rut.r.b==='for')||falten(c).length)return;rut.seq=factible(c);if(!rut.seq.length)return;rut.i=0;pas()}
function pas(){const{r,i}=rut,n=rut.seq.length;
 const dalt=t=>`<div class="xh"><span class="sub" id="exDlgT">${esc(r.nom)}${t}</span><button class="xx" data-xtanca aria-label="Tanca">✕</button></div>`;
 if(i<0){const tot=C.sequencia(r,rut.sel),mal=C.falla(r,rut.sel),fa=falten({ent:true}),fs=falten({adult:true}),amb=fa.length?[]:factible({ent:true}),sol=r.b==='for'||fs.length?[]:factible({adult:true}),triar=r.tria&&!rut.triat,forca=sol.some(k=>C.peca(k).ind==='autoritza');
  const fila_=k=>{const e=C.peca(k),b=condicio(e,{ent:true}),s=b||condicio(e,{adult:true});return `<li class="${b?'no':''}"><span class="xd">${D.mini(e.dib)}</span><span>${esc(e.nom)}<span class="sub">${C.imprescindible(r,rut.sel,k)?'Obligatori':'Opcional'}${s?`. ${b?'Bloquejat. ':''}${esc(s)}`:''}</span></span></li>`},
   noms=l=>l.map(k=>C.peca(k).nom).join(', '),fora=l=>tot.filter(k=>!l.includes(k)),salta=l=>fora(l).length?`<p class="sub">No es farà: ${esc(noms(fora(l)))} (opcional).</p>`:'';
  const boto=(ent,t,m)=>`<button class="btn${m?' main':''} xw" data-xinici="${ent}"${mal?' disabled':''}>${t}</button>`,tots=sol.length===tot.length&&amb.length===tot.length;
  return mostra(dalt('')+`<h2>${esc(r.nom)}</h2><p class="sub">${esc(r.qui)}</p>${tot.length&&!mal?`<p class="sub">${amb.length} ${amb.length===1?'exercici':'exercicis'} · ${temps_(r,amb.length?amb:tot)}</p>`:''}${C.signat('rut',r.id)?'':`<p>${perSignar}</p>`}
  <p class="xavis suau">Terra que no rellisqui i espai al voltant. Només exercicis que l'entrenador ja t'ha ensenyat.</p>
  ${(triar?r.fix:tot).length?`<ol class="xseq">${(triar?r.fix:tot).map(fila_).join('')}</ol>`:''}${triar?(r.b==='for'?'<p class="sub">Trieu-ho amb l\'entrenador.</p>':'')+triaHtml(r,rut.sel,'ned'):''}<p class="xpara">${esc(C.PARA)}</p>`+
  (mal?boto(1,esc(mal),1):!amb.length?`<p class="xavis">Ara no la pots començar. ${fa.length?`Hi ha un exercici obligatori bloquejat: ${esc(noms(fa))}. Parla'n amb l'entrenador.`:'Falten permisos de l\'entrenador.'}</p>`:tots?boto(0,petits&&forca?'Hi ha un adult amb mi, comença':'Comença',1):boto(1,'L\'entrenador és aquí, comença',1)+salta(amb)+(sol.length?boto(0,`Comença ${petits&&forca?'amb un adult':'sense l\'entrenador'}`)+salta(sol):r.b==='for'?'':`<p class="xavis suau">Sense l'entrenador no la pots començar: ${esc(noms(fs))} ${fs.length>1?'són obligatoris':'és obligatori'}.</p>`)))}
 if(i>=n)return mostra(dalt('')+`<div class="xfi"><h2>Ja està</h2><p>Si alguna cosa t'ha fet mal o no t'ha sortit bé, explica-ho a l'entrenador.</p><p class="sub">No cal repetir-la ni afegir-hi res més.</p><button class="btn main xw" data-xtanca>Tanca</button></div>`);
 const e=C.peca(rut.seq[i]),d=dosiDe(e),t=e.t&&d?e.t:0,prop=d&&!C.signat('dosi',e.base)&&!fila('ex',e.base)?.dose&&!e.dosiInd;
 mostra(dalt(` · ${i+1} de ${n}`)+`<div class="xprog" aria-hidden="true">${rut.seq.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</div><h2>${esc(e.nom)}</h2>${fases(e.dib)}<p class="xpista">${esc(e.pista)}</p><p class="xq"><b>${d?esc(d):'La quantitat te la diu l\'entrenador'}</b>${prop?' '+perSignar:''}</p>${e.b==='for'?`<p class="sub">${C.descans(e)} Para la sèrie abans de perdre la tècnica.</p>`:''}
 <div class="xtemps"><output id="xTemps">${mm(t)}</output><button class="btn" data-xtemps="${t}">${t?'Temporitzador':'Cronòmetre'}</button></div>
 <details class="xmes"><summary>Com es fa</summary><ol>${e.com.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p class="sub">Més fàcil: ${esc(e.facil)}</p>${mov(e.dib)}</details>
 ${e.stop?`<p class="xpara"><b>Para.</b> ${esc(e.stop)}</p>`:''}
 <div class="xnav"><button class="btn" data-xpas="-1">Enrere</button><button class="btn main" data-xpas="1">${i===n-1?'Acaba':'Següent'}</button></div>`)}
function temps(b){const t=+b.dataset.xtemps,o=$('xTemps'),nom=t?'Temporitzador':'Cronòmetre';if(tic){atura();b.textContent='Continua';return}
 if(b.textContent!=='Continua')seg=t;const ini=Date.now()-(t?t-seg:seg)*1000;b.textContent='Pausa';
 tic=setInterval(()=>{const p=Math.floor((Date.now()-ini)/1000);seg=t?Math.max(0,t-p):p;o.textContent=mm(seg);if(t&&!seg){atura();b.textContent=nom;o.textContent='Fet';try{navigator.vibrate?.(200)}catch(e){}}},200)}

// ——— Tocs ———
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-xex],[data-xrut],[data-xb],[data-xf],[data-xf0],[data-xt],[data-xtanca],[data-xmov],[data-xpas],[data-xinici],[data-xtemps],[data-xposa],[data-xtreu]');if(!b)return;const x=b.dataset;
 if('xex'in x)return fitxa(x.xex);if('xrut'in x)return rutina(x.xrut);
 if('xb'in x){bloc=x.xb;filtres={};obrir=false;pinta();return scrollTo(0,0)}
 if('xf'in x){filtres[x.xf]=filtres[x.xf]===x.xv?'':x.xv;obrir=true;return pinta()}
 if('xf0'in x){filtres={};return pinta()}
 if('xt'in x){tab=x.xt;bloc='';filtres={};return pinta()}
 if('xtanca'in x)return tanca();
 if('xmov'in x){const m=b.previousElementSibling,o=m.hidden;m.hidden=!o;b.setAttribute('aria-expanded',o);b.textContent=o?'■ Amaga el moviment':'▶ Veure el moviment';return o?ExMov.engega(m):ExMov.para()}
 if('xinici'in x)return comenca(x.xinici==='1');
 if('xpas'in x){rut.i+=+x.xpas;return pas()}
 if('xtemps'in x)return temps(b);
 if('xtreu'in x){const[k,r]=x.xtreu.split(':');b.disabled=true;await desa('treu',{swimmer_key:quin,kind:k,ref:r});return pinta()}
 if('xposa'in x){const esR=nou.v[0]==='r',id=nou.v.slice(2),dose=esR?'':$('xDosi').value.trim();
  if(!$('xVist').checked)return toast('Marca que has vist que ho fa bé.');
  const r=C.R[id],items=esR&&r.tria?nou.s||[]:null;if(items&&C.falla(r,items))return toast(C.falla(r,items));
  if(!esR&&C.EX[id].dosiInd&&!dose)return toast('Escriu la quantitat per a aquest nedador.');
  b.disabled=true;if(await desa('posa',{swimmer_key:quin,kind:esR?'rut':'ex',ref:id,dose:dose||null,items}))nou={};pinta()}});
document.addEventListener('change',e=>{if(e.target.id==='xNed'){quin=e.target.value;nou={};pinta()}else if(e.target.id==='xNou'){const v=e.target.value,r=v[0]==='r'&&C.R[v.slice(2)];nou={v,s:r?.tria?[...r.tria.def]:null};pinta()}
 else if(e.target.dataset.xsel){const k=e.target.dataset.xsel,si=e.target.checked,d=$('exDlg');if(d.open&&rut){const y=d.scrollTop;rut.sel=marca(rut.r,rut.sel,k,si);pas();d.scrollTop=y}else{nou.s=marca(C.R[nou.v.slice(2)],nou.s,k,si);pinta()}}});
document.addEventListener('toggle',e=>{if(e.target.matches?.('.xfil'))obrir=e.target.open},true);
document.addEventListener('DOMContentLoaded',()=>document.getElementById('exDlg')?.addEventListener('close',ev=>{if(ev.target.open)return;ExMov.para();atura();rut=null}));

// Sense la taula (SQL no aplicat) o sense connexió, la biblioteca funciona igual i no hi ha res assignat.
async function carrega(){if(!sb||!navigator.onLine)return[];const q=sb.from(TAULA).select('swimmer_key,kind,ref,dose,items');try{const{data,error}=await(co()?q:q.eq('swimmer_key',clau));return error?[]:data||[]}catch(e){return[]}}
return {connecta(o){sb=o.sb;toast=o.toast},
 async nedador(o){rol='nedador';petits=!!o.petits;clau=o.clau||'';bloc='';filtres={};pla=[];pinta();if(clau){pla=await carrega();pinta()}},
 async entrenador(o){rol='entrenador';petits=false;bloc='';ned=o.ned||[];pinta();pla=await carrega();pinta()},pinta}})();
