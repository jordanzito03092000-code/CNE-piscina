// «Per a tu», «A casa» i «Aprèn»: la part educativa d'Exercicis per al nedador i la família. Els textos són a aprendre-dades.js.
// No prescriu res, no suma res i no desa res: ni què es mira, ni què es fa, ni les respostes. L'exercici assignat només surt si l'entrenador l'ha posat.
const Aprendre=(()=>{const D=APRENDRE,esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),per=id=>EX_FITXES.find(f=>f.id===id),$=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
let on='cat',petits=false,nivell=3,pla=[],pas=0,fil=null,rt=null,vius=[],torna=null;
const I={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',pausa:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z" fill="currentColor"/></svg>',
 lluna:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',ampolla:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 2.5h5v3l1.5 3v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-12l1.5-3zM8 13h8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'};
// ——— Animació en 3D. Els fitxers només es baixen quan es mira una animació, i es deixa anar la memòria en sortir-ne. ———
const M3D=['esquat','fletxa-paret','llibre-obert','lliscament-paret','punta-flex','dead-bug','bird-dog','gat-vaca','cercles-bracos','puntes-peu','aigua-fletxa','aigua-impuls','aigua-rotacio','aigua-batuda','aigua-alineacio'];
let motor;const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(Error(u));document.head.append(s)});
const carrega=()=>motor??=script('3d/three.min.js').then(()=>script('3d/OrbitControls.js')).then(()=>script('3d/giratori.js')).catch(e=>{motor=null;throw e});
const deixa=()=>{vius.forEach(v=>v.fi?.());vius=[]};
const NOM3={'aigua-fletxa':'La fletxa a l\'aigua','aigua-impuls':'L\'impuls a la paret','aigua-rotacio':'El cos gira a l\'aigua','aigua-batuda':'La batuda','aigua-alineacio':'El cos en línia'},nomDe=id=>NOM3[id]||per(id)?.nom||id;
const v3=(id,o={})=>M3D.includes(id)?`<div class="v3${o.baix?' baix':''}" data-v3="${id}"${o.cmp?' data-cmp="1"':''}><div class="v3m" aria-label="Animació: ${esc(nomDe(id))}"></div><p class="v3e" role="status">Carregant l'animació…</p>
 <div class="v3c"><button data-ap="v3p" aria-label="Pausa">${I.pausa}</button><button data-ap="v3v" aria-pressed="false">A poc a poc</button><button data-ap="v3k" aria-pressed="${!!o.cmp}">Veure l'error</button></div></div>`
 :`<div class="v3"><div class="v3m"><video src="ex3d/${id}-0.mp4" poster="ex3d/${id}-0.jpg" muted loop playsinline autoplay aria-label="Demostració: ${esc(nomDe(id))}"></video></div></div>`;
async function engega(e){for(const el of $$('[data-v3]',e)){const id=el.dataset.v3,msg=$('.v3e',el);const v={el,p:matchMedia('(prefers-reduced-motion: reduce)').matches};vius.push(v);el._v=v;
  try{await carrega();if(!el.isConnected)continue;const g=nouGiratori();g.base('3d/');g.en($('.v3m',el),k=>{if(k==='lliure')el.classList.add('girat')});await g.obre(id);if(!el.isConnected){g.fi();continue}v.g=g;v.fi=()=>{g.fi();v.g=null};msg.hidden=true;g.pausa(v.p);g.segueix();if(el.dataset.cmp)compara(el,true);boto(el)}
  catch(x){const f=per(id);$('.v3c',el).hidden=true;if(f){msg.hidden=true;$('.v3m',el).innerHTML=`<img src="ex3d/${id}-0.jpg" alt="${esc(f.nom)}">`}else msg.textContent='Ara no es pot veure l\'animació. Llegeix els passos.'}}}
const boto=el=>{const v=el._v,b=$('[data-ap="v3p"]',el);b.innerHTML=v.p?I.play:I.pausa;b.setAttribute('aria-label',v.p?'Reprodueix':'Pausa');b.disabled=!!v.k};
function compara(el,k){const v=el._v;v.k=k;const pila=v.g?.compara(k);$$('.v3x',el).forEach(x=>x.remove());if(k)$('.v3m',el).insertAdjacentHTML('beforeend','<span class="v3x">Ben fet</span><span class="v3x m">Error</span>');el.classList.toggle('pila',!!pila);$('[data-ap="v3k"]',el).setAttribute('aria-pressed',k);$('[data-ap="v3k"]',el).textContent=k?'Veure el moviment':'Veure l\'error';el.classList.toggle('cmp',k);boto(el)}
// ——— Què pot veure i què pot fer. Veure una fitxa no és tenir-ne permís. ———
const veu=f=>f&&f.grup!=='club'&&(!petits||(f.petits&&f.aut!=='prescriu'));
const posat=id=>pla.find(p=>p.ex===id),pot=f=>veu(f)&&(!f.aut||(posat(f.id)?.estat==='vigent'&&posat(f.id).mode==='sol'));
// ——— Llistes ———
const TABS=[['cat','Exercicis'],['casa','A casa'],['apren','Aprèn']];
const cap=()=>`<div class="pest tres" role="group" aria-label="Apartat">${TABS.map(([k,t])=>`<button data-ap="tab|${k}" aria-pressed="${on===k}">${t}</button>`).join('')}</div>`;
const MODE={sol:'El pots fer sol',supervisat:'Es fa amb l\'entrenador al costat',entrenador:'Es fa amb l\'entrenador al costat'},sol=p=>p.mode==='sol';
const perTu=()=>!pla.length?'':`<h2>Per a tu</h2><p class="nota">T'ho ha posat l'entrenador.</p><div class="ap-tu">${pla.map((p,i)=>`<button data-ap="tu|${i}"${p.estat==='pausat'?' class="pausa"':''}><img src="ex3d/${esc(p.ex)}-0.jpg" alt=""><span><b>${esc(p.nom)}</b><small>${p.estat==='pausat'?'En pausa. Parla amb l\'entrenador':esc(MODE[p.mode]||MODE.supervisat)}</small></span></button>`).join('')}</div>`;
const carta=t=>`<button class="ap-t" data-ap="tema|${t.id}"><b>${esc(t.t)}</b><span>${esc(t.c)}</span></button>`;
const apren=()=>`<p class="nota dalt">Entendre la natació, a poc a poc. Pots començar per on vulguis.</p>${D.grups.map(([k,t])=>`<h2>${t}</h2><div class="ap-l">${D.temes.filter(x=>x.g===k).map(carta).join('')}</div>`).join('')}
 <h2>De l'exercici a l'aigua</h2><p class="nota">El mateix gest, en sec i nedant.</p><div class="ap-l">${D.parelles.map(p=>`<button class="ap-t" data-ap="par|${p.id}"><b>${esc(p.t)}</b><span>${esc(D.graus[p.q][0])}</span></button>`).join('')}</div>
 <button class="ap-fam" data-ap="fam"><b>Per a la família</b><span>Què es pot fer a casa i quan s'ha de parar</span></button><p class="nota ap-e">${esc(D.estat)}</p>`;
const llista=r=>r.ex.map(per).filter(veu),oberta=r=>llista(r).length>1&&llista(r).every(pot);
const casa=()=>`<p class="avis">${esc(EX_AVIS)}</p><p class="nota dalt">Rutines curtes. Són opcionals: no sumen, no compten i no cal fer-les cada dia.</p><div class="ap-l">${D.rutines.filter(r=>llista(r).length>1).map(r=>{const l=llista(r),o=oberta(r);return`<button class="ap-t ap-r" data-ap="rut|${r.id}"><span class="ap-i">${l.map(f=>`<img src="ex3d/${f.id}-0.jpg" alt="" loading="lazy">`).join('')}</span><b>${esc(r.t)}</b><span>${esc(r.s)}</span><em${o?'':' class="perm"'}>${o?l.length+' exercicis':'Cal el permís de l\'entrenador'}</em></button>`}).join('')}</div><button class="ap-fam" data-ap="fam"><b>Per a la família</b><span>Què es pot fer a casa i quan s'ha de parar</span></button>`;
// ——— Pàgina sencera ———
const dlg=()=>$('#apx');
function pagina(t,h,peu=''){deixa();const d=dlg();d.innerHTML=`<div class="fh"><h2 id="apN">${t}</h2><button class="tanca" data-ap="tanca" aria-label="Tanca">✕</button></div><div class="cosf ap-c">${h}</div>${peu?`<div class="ap-peu">${peu}</div>`:''}`;if(!d.open)d.showModal();d.scrollTop=0;$('.tanca',d).blur();engega(d)}
const LLIURE='<p class="vis">Gira la figura amb el dit. La velocitat és per mirar el moviment, no marca el ritme de l\'exercici.</p>',llis=a=>`<ul class="ap-p">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
const semafor=()=>`<div class="ap-s"><section class="be"><h3>És normal</h3>${llis(D.normal)}</section><section class="mal"><h3>Atura't i avisa</h3>${llis(D.para)}</section></div>`;
const linia=e=>`<div class="ap-es"><p>${esc(e.n)}</p>${e.l.map(([n,b])=>`<div class="ap-f"><span>${n}</span><i>${b.map(([a,z,t,q])=>`<b class="q${q}" style="left:${a*100}%;width:${(z-a)*100}%">${esc(t)}</b>`).join('')}</i></div>`).join('')}</div>`;
let est='crol';const estils=()=>`<div class="ap-et" role="group" aria-label="Estil">${Object.entries(D.estils).map(([k,e])=>`<button data-ap="est|${k}" aria-pressed="${est===k}">${e.t}</button>`).join('')}</div>${linia(D.estils[est])}`;
function tema(id){const l=D.temes,i=l.findIndex(t=>t.id===id),t=l[i],s=l[(i+1)%l.length],v=t.v;torna=()=>tema(id);
 pagina(esc(t.t),`<p class="obj">${esc(t.c)}</p>${v.m?v3(v.m,{cmp:v.cmp})+LLIURE:v.estils?`<div class="ap-ev">${estils()}</div>`:v.semafor?semafor():`<div class="ap-ico">${I[v.ico]}</div>`}<h3>Queda't amb això</h3>${llis(t.p)}
 <details class="ap-m"${nivell>=3?' open':''}><summary>Vull saber-ne més</summary><p>${esc(t.m)}</p>${t.f?`<p><a href="${t.f}" target="_blank" rel="noopener">D'on surt</a></p>`:''}</details>`,`<button class="gris" data-ap="tema|${s.id}">Següent: ${esc(s.t)}</button>`)}
function parella(id){const p=D.parelles.find(x=>x.id===id),f=per(p.sec);torna=()=>parella(id);
 pagina(esc(p.t),`<div class="ap-2"><figure><figcaption>En sec</figcaption>${v3(p.sec)}<p>${esc(p.v[0])}</p></figure><figure><figcaption>A l'aigua</figcaption>${v3(p.aigua)}<p>${esc(p.v[1])}</p></figure></div>${LLIURE}
 <div class="ap-g g${p.q}"><b>${esc(D.graus[p.q][0])}</b><p>${esc(p.per)}</p><p>${esc(p.no)}</p></div>${veu(f)?`<button class="gris ample" data-ex="${f.id}">Veure la fitxa de «${esc(f.nom)}»</button>`:''}`)}
const familia=()=>pagina('Per a la família',D.familia.map(([t,l])=>`<section><h3>${esc(t)}</h3>${llis(l)}</section>`).join('')+semafor());
// ——— Rutina: un exercici darrere l'altre. Sense cronòmetre, sense compte i sense desar res. ———
function rutina(id,k=-1){const r=D.rutines.find(x=>x.id===id),l=llista(r);rt={id,k};
 if(k<0)return pagina(esc(r.t),`<p class="obj">${esc(r.s)}</p><ol class="ap-o">${l.map(f=>`<li><img src="ex3d/${f.id}-0.jpg" alt=""><span><b>${esc(f.nom)}</b><small>${esc(f.dosi)}</small>${pot(f)?'':'<em>Cal el permís de l\'entrenador</em>'}</span></li>`).join('')}</ol><p class="nota">Quantitats orientatives. Si l'entrenador te n'ha dit una altra, val la seva.</p><h3>Abans de començar</h3>${llis(D.abansRutina)}${oberta(r)?'':'<p class="avis">Aquesta rutina té exercicis que demanen permís. Els pots mirar. Per fer-los, parla amb l\'entrenador.</p>'}`,oberta(r)?`<button class="gran" data-ap="seg|">Som-hi</button>`:'');
 if(k>=l.length)return pagina('Fet',`<p class="obj">Ja està. Avui no cal fer-ne més.</p><p>Si has notat alguna cosa estranya, digues-ho a casa o a l'entrenador.</p>`,`<button class="gran" data-ap="tanca">Tanca</button>`);
 const f=l[k];pagina(esc(f.nom),`<p class="ap-n">${k+1} de ${l.length}</p>${v3(f.id)}<div class="dosi"><small>Quant</small><strong>${esc(f.dosi)}</strong><em>Orientatiu</em></div>${passos(f.com)}<div class="error sola"><div><b>Evita</b>${esc(f.no)}</div></div>`,`<button class="stop" data-ap="para|">Paro</button><button class="gran" data-ap="seg|">${k+1<l.length?'Següent':'Acaba'}</button>`)}
const passos=c=>`<ol class="ap-3">${c.map((x,i)=>`<li><b>${i+1}</b><span>${esc(x)}</span></li>`).join('')}</ol>`;
// ——— L'exercici que t'ha posat l'entrenador: mirar, entendre, saber parar i fer. ———
const PAS=['Mira','Com es fa','Què evites','Quan pares','Ara tu'];
function tu(i,k=0){const p=pla[i];if(!p)return;fil=i;pas=k;rt=null;const f=per(p.ex);
 if(p.estat==='pausat')return pagina(esc(p.nom),`<p class="obj">Aquest exercici està en pausa.</p><p>Ara no el facis. Parla amb l'entrenador i et dirà què fer.</p>`,`<button class="gran" data-ap="tanca">D'acord</button>`);
 const n=PAS.length,h=[()=>`<p class="obj">${esc(f?.obj||'')}</p>${v3(p.ex)}${LLIURE}<p class="nota">${esc(MODE[p.mode]||MODE.supervisat)}.</p>`,
  ()=>v3(p.ex)+passos(p.com||f.com),
  ()=>v3(p.ex,{cmp:1})+`<div class="error sola"><div><b>Evita</b>${esc(p.no||f.no)}</div></div><p>Si no te'n surts, para i demana ajuda. No passa res.</p>`,
  ()=>`${semafor()}<div class="ap-q"><h3>${esc(D.prova.q)}</h3>${D.prova.o.map((o,j)=>`<button data-ap="resp|${j}">${esc(o[0])}</button>`).join('')}<p role="status"></p></div>`,
  ()=>`<div class="dosi"><small>Quant</small><strong>${esc(DOSI.text(p.dosi))}</strong>${p.dosi?.resist?`<span>${esc(p.dosi.resist)}</span>`:''}<em>T'ho ha posat l'entrenador</em></div>${p.abans?.length?`<h3>Abans has de tenir</h3>${llis(p.abans)}`:''}${sol(p)?v3(p.ex)+passos(p.com||f.com)+(petits?'<p class="avis">Fes-lo amb un adult al costat.</p>':''):'<p class="avis">Aquest no el facis sol. El fareu junts a la piscina.</p>'}`][k]();
 pagina(esc(p.nom),`<div class="ap-b" role="img" aria-label="Pas ${k+1} de ${n}: ${PAS[k]}">${PAS.map((t,j)=>`<i${j<=k?' class="on"':''}></i>`).join('')}</div><p class="ap-n">${k+1}. ${PAS[k]}</p>${h}`,
  k===n-1?(sol(p)?`<button class="stop" data-ap="para|">Paro</button><button class="gran" data-ap="fet|">He acabat</button>`:`<button class="gran" data-ap="tanca">Entès</button>`):`${k?'<button class="gris" data-ap="enrere|">Enrere</button>':''}<button class="gran" data-ap="endavant|">${['Ja ho he vist','Entès','Entès','Ho tinc clar'][k]}</button>`)}
const para=()=>pagina('Has fet bé de parar',`<ol class="ap-3">${D.aturat.map((x,i)=>`<li><b>${i+1}</b><span>${esc(x)}</span></li>`).join('')}</ol><p class="ap-greu">${esc(D.greu)}</p><p class="nota">L'app no avisa ningú. Ho has de dir tu.</p>`,`<button class="gran" data-ap="tanca">Tanca</button>`);
function pinta(){const c=$('#exNed');if(!c||on==='cat')return false;c.className='ex3';c.innerHTML=`<h1 class="tex">Exercicis</h1>${cap()}${on==='casa'?casa():apren()}`;return true}
function clic(k,v){if(k==='tab'){on=v;Exercicis.pinta();return scrollTo(0,0)}if(k==='tanca'){dlg().close();return}if(k==='tema')return tema(v);if(k==='par')return parella(v);if(k==='fam')return familia();if(k==='rut')return rutina(v);if(k==='tu')return tu(+v);
 if(k==='seg')return rutina(rt.id,rt.k+1);if(k==='para')return para();if(k==='endavant')return tu(fil,pas+1);if(k==='enrere')return tu(fil,pas-1);
 if(k==='fet')return pagina('Fet',`<p class="obj">Molt bé. Ja està per avui.</p><p>No cal fer-ne més. Quan vegis l'entrenador, explica-li com ha anat.</p>`,`<button class="gran" data-ap="tanca">Tanca</button>`);
 if(k==='est'){est=v;$('.ap-ev').innerHTML=estils()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ap]');if(!b)return;const[k,v]=b.dataset.ap.split('|'),el=b.closest('.v3');
 if(k==='resp'){const o=D.prova.o[+v],q=b.closest('.ap-q');$$('button',q).forEach(x=>x.className=x===b?(o[1]?'be':'mal'):'');$('p',q).textContent=o[2];return}
 if(el){const w=el._v;if(!w?.g)return;if(k==='v3p'){w.p=!w.p;w.g.pausa(w.p);boto(el)}else if(k==='v3v'){w.l=!w.l;w.g.vel(w.l?.5:1);b.setAttribute('aria-pressed',w.l)}else if(k==='v3k')compara(el,!w.k);return}clic(k,v)});
$('#apx').addEventListener('close',()=>{deixa();$('#apx').innerHTML='';rt=null});
return{cap,perTu,pinta,seccions:()=>D.seccions,nedador(o={}){petits=!!o.petits;nivell=o.nivell||3;pla=Array.isArray(o.pla)?o.pla.filter(p=>p&&per(p.ex)):[];on='cat'},M3D}})();
