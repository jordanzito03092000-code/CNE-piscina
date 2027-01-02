// Pestanya «Exercicis»: catàleg i fitxes amb animacions en 3D. El contingut és a exercicis-dades.js i les imatges a ex3d/.
// Veure una fitxa no autoritza a fer l'exercici: la fitxa diu què cal. No desa qui la mira ni toca el pla d'entrenament.
// Els dos angles d'un exercici són dos vídeos amb la mateixa línia de temps: en canviar d'angle es manté la fase.
const Exercicis=(()=>{const AVIS=EX_AVIS,TEMES=EX_TEMES,FITXES=EX_FITXES,$=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let id='',angle=0,vel=1,parat=matchMedia('(prefers-reduced-motion: reduce)').matches,pest='casa',tema='',llista=[],rol='nedador',petits=false,lup=0;const desats={},per=x=>FITXES.find(f=>f.id===x);
// El vídeo es baixa sencer i es mostra com a blob: així va igual a l'iPhone i sense connexió.
const img=n=>`ex3d/${n}.jpg`;
const video=k=>desats[k]??=fetch(`ex3d/${k}.mp4`).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(new Blob([b],{type:'video/mp4'}))).catch(()=>{delete desats[k];return `ex3d/${k}.mp4`});
const vid=a=>$(`.demo video[data-evi="${a}"]`),actiu=()=>vid(angle);
const mou=v=>{v.playbackRate=vel;v.play().catch(e=>{if(e.name==='NotAllowedError'&&v===actiu()){parat=true;pinta2()}})};
async function carrega(a){const x=id,v=vid(a);if(!v||v.dataset.ok)return;v.dataset.ok=1;const u=await video(`${x}-${a}`);if(!v.isConnected)return;v.defaultPlaybackRate=vel;v.src=u;v.load()}
function llest(v){if(+v.dataset.evi!==angle)return;if(v._fase!=null){const t=v._fase;v._fase=null;if(Math.abs(v.currentTime-t)>.04){v.addEventListener('seeked',()=>mostra(v),{once:true});v.currentTime=t;return}}mostra(v)}
function mostra(v){if(+v.dataset.evi!==angle)return;$$('.demo video').forEach(o=>{o.classList.toggle('on',o===v);if(o!==v)o.pause()});if(!parat)mou(v)}
function gira(a){if(a===angle)return;const v=actiu(),t=v&&v.readyState?v.currentTime:0;angle=a;pinta2();const n=vid(a);n._fase=t;$('.demo img').src=img(`${id}-${a}`);if(!v?.classList.contains('on'))$('.demo img').hidden=false;
 if(n.readyState>=2)llest(n);else carrega(a)}
function pinta2(){const f=per(id);$$('#fx [data-ea]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ea===angle));$$('#fx [data-evel]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.evel===vel));$$('#fx [data-epau]').forEach(b=>{b.innerHTML=parat?ICO.play:ICO.pausa;b.setAttribute('aria-label',parat?'Reprodueix':'Pausa')});$('.demo img').alt=`${f.nom}, vist ${f.angles[angle].toLowerCase()}`}
const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,ICO={play:ic('<path d="M7 4.5v15l13-7.5z" fill="currentColor"/>'),pausa:ic('<path d="M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z" fill="currentColor"/>'),gran:ic('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),lupa:ic('<path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.4 15.4 20 20M10.5 7.8v5.4M7.8 10.5h5.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>')};
const PERMIS={autoritza:'Cal el permís de l\'entrenador',prescriu:'Només si te\'l posa l\'entrenador'};
const etiq=f=>PERMIS[f.aut]&&!(f.grup==='club'&&f.aut==='autoritza')?PERMIS[f.aut]:f.grup==='club'?'Amb l\'entrenador al costat':'Un cop après';
const imatges=f=>[...f.com.map((c,n)=>[`${f.id}-f${n+1}`,`${n+1}. ${c}`]),...(f.senseNo?[]:[[`${f.id}-no`,`Evita: ${f.no}`]])];
const foto=(f,n,alt)=>`<button class="amp" data-el="${n}" aria-label="Amplia la imatge ${n<3?n+1:'de l\'error'}"><img src="${img(imatges(f)[n][0])}" alt="${esc(alt)}" loading="lazy">${ICO.lupa}</button>`;
// Una quantitat que l'entrenador no ha signat no s'ensenya al nedador ni a la família: la diu l'entrenador. Ell sí que veu la referència.
const quant=f=>rol==='entrenador'||DOSI_SIGNADA[f.id]?f.dosi:'Te la diu l’entrenador',signa=f=>rol!=='entrenador'&&!DOSI_SIGNADA[f.id]?'Depèn de tu i del dia. Si no te l’ha dit, pregunta-l’hi abans de començar':f.dosi.startsWith('La posa')?'Sense dosi general: la decideix l\'entrenador':DOSI_SIGNADA[f.id]?'Quantitat validada per l\'entrenador':'Referència inicial orientativa, acceptada per Nereu. Falta la teva signatura. El nedador no la veu';
// Què surt a cadascú: el repertori de l'entrenador no arriba al nedador, i als petits tampoc el que es prescriu o no és per a la seva edat.
const veu=f=>rol==='entrenador'||(f.grup!=='club'&&(!petits||(f.petits&&f.aut!=='prescriu')));
function condicions(f){const r=[];r.push(AVIS);
 if(f.grup==='club')r.push(f.id==='brac-creuat'?'Només si l\'entrenador te\'l posa. Un cop comprovat, el pots fer sol.':'Es fa amb l\'entrenador al costat.');else if(f.aut==='autoritza')r.push('Per fer-lo sol, l\'entrenador t\'ha de donar permís.');else if(f.aut==='prescriu')r.push('Només si l\'entrenador te\'l posa a tu.');
 if(['mob','est'].includes(f.temes[0]))r.push('És opcional. No cal fer-lo cada dia.');if(f.grup!=='club')r.push('Els més petits, amb un adult al costat.');return r}
function obre(x){const f=per(x);if(!f||!veu(f))return;id=x;const i=llista.indexOf(f),n=llista.length,d=$('#fx');angle=0;const g=i<0?null:[llista[(i+n-1)%n],llista[(i+1)%n]];
 d.innerHTML=`<div class="fh"><h2 id="fxN">${esc(f.nom)}${f.sub?`<small>${esc(f.sub)}</small>`:''}</h2><button class="tanca" data-etanca aria-label="Tanca">✕</button></div>
 <div class="visor"><div class="marc"><div class="demo"><img src="${img(x+'-0')}" alt="">${[0,1].map(a=>`<video data-evi="${a}" muted loop playsinline preload="auto" aria-label="Demostració de ${esc(f.nom)}, ${esc(f.angles[a].toLowerCase())}"></video>`).join('')}</div>
 <button class="gr" data-egran aria-label="Pantalla completa">${ICO.gran}</button></div>
 <div class="ctl"><div class="seg2" role="group" aria-label="Angle">${f.angles.map((t,a)=>`<button data-ea="${a}">${esc(t)}</button>`).join('')}</div><div class="seg2 rep" role="group" aria-label="Reproducció"><button class="pau" data-epau></button><button data-evel="0.5">0,5×</button><button data-evel="1">1×</button></div></div></div>
 <div class="dosi"><small>Quant</small><strong>${esc(quant(f))}</strong>${f.det&&quant(f)===f.dosi?`<span>${esc(f.det)}</span>`:''}<em>${esc(signa(f))}</em></div>
 <p class="vis">La velocitat del vídeo és per mirar el moviment. No marca el ritme de l'exercici.</p>
 <div class="cosf"><p class="obj">${esc(f.obj)}</p>
 <h3>Com es fa</h3><ol class="passos">${f.com.map((c,n)=>`<li>${foto(f,n,'')}<div><b>${n+1}</b>${esc(c)}</div></li>`).join('')}</ol>
 <div class="error${f.senseNo?' sola':''}">${f.senseNo?'':foto(f,3,'')}<div><b>Evita</b>${esc(f.no)}</div></div>
 <p class="lleg"><span><i style="background:#1f7fd6"></i>Dreta</span><span><i style="background:#f08a1c"></i>Esquerra</span></p><p class="nota">Les fletxes indiquen la direcció aproximada.${f.nota?' '+esc(f.nota):''}</p>
 <h3>Abans de fer-lo</h3><div class="cond"><p><b>${esc(f.on)}.</b> ${esc(f.si)}</p>${condicions(f).map(c=>`<p>${esc(c)}</p>`).join('')}</div>
 ${f.dif?`<h3>Què canvia</h3><p class="dif">Variant de «${f.origN.map(esc).join('» i «')}». ${esc(f.dif)}</p>`:''}
 <details><summary>Més informació</summary><dl>${[['A l\'aigua',f.aigua],['Més fàcil',f.facil],['Abans has de tenir',f.pre==='Cap.'?'':f.pre],['Para també si notes',f.para],['D\'on surt',f.font]].filter(r=>r[1]).map(r=>`<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl></details>
 ${g&&n>1?`<div class="nav"><button data-ex="${g[0].id}">‹ ${esc(g[0].nom)}</button><button data-ex="${g[1].id}">${esc(g[1].nom)} ›</button></div>`:''}</div>`;
 if(!d.open)d.showModal();d.scrollTop=0;$$('.demo video').forEach(v=>{v.addEventListener('loadeddata',()=>llest(v));v.addEventListener('click',()=>pausa())});pinta2();carrega(0).then(()=>setTimeout(()=>id===x&&d.open&&carrega(1),600))}
function pausa(){parat=!parat;pinta2();const v=actiu();if(parat)v.pause();else mou(v)}
function gran(s){const v=$('.visor');if(!v)return;s??=!v.classList.contains('gran');v.classList.toggle('gran',s);const b=$('[data-egran]');b.innerHTML=s?'✕':ICO.gran;b.setAttribute('aria-label',s?'Tanca la pantalla completa':'Pantalla completa')}
function lupa(n){const f=per(id),I=imatges(f);lup=(n+I.length)%I.length;const d=$('#lupa');d.innerHTML=`<button class="tanca" data-elt aria-label="Tanca">✕</button><img src="${img(I[lup][0])}" alt="${esc(I[lup][1])}"><p>${esc(I[lup][1])}</p><div class="nav"><button data-eln="-1" aria-label="Imatge anterior">‹</button><button data-eln="1" aria-label="Imatge següent">›</button></div>`;if(!d.open)d.showModal()}
const carta=f=>`<button class="carta" data-ex="${f.id}"><img src="${img(f.id+'-0')}" alt="" loading="lazy"><b>${esc(f.nom)}</b><span>${esc(quant(f))}</span><em class="${f.aut&&f.grup!=='club'?'perm':''}">${esc(etiq(f))}</em></button>`;
function cataleg(){const tots=FITXES.filter(f=>veu(f)&&(pest==='club'?f.grup==='club':f.grup!=='club')),te=TEMES.map(([k,t])=>[k,t,tots.filter(f=>f.temes.includes(k)).length]).filter(x=>x[2]);if(tema&&!te.some(x=>x[0]===tema))tema='';llista=tots.filter(f=>!tema||f.temes.includes(tema));
 const g=(t,s,l)=>l.length?`<h2>${t}</h2><p class="nota">${s}</p><div class="graella">${l.map(carta).join('')}</div>`:'';
 return `${pest==='casa'?`<p class="avis">${esc(AVIS)}</p>`:'<p class="nota dalt">Els nedadors no veuen aquest repertori. Es fa amb tu al costat.</p>'}<div class="filtres" role="group" aria-label="Objectiu"><button data-ef="" aria-pressed="${!tema}">Tots</button>${te.map(([k,t,n])=>`<button data-ef="${k}" aria-pressed="${tema===k}">${t} <i>${n}</i></button>`).join('')}</div>
 ${pest==='casa'?g('Sol, un cop après','Sense gomes, barres ni pes.',llista.filter(f=>f.grup==='sol'))+g('Versió senzilla per a casa','Objectiu semblant, però no el mateix efecte.',llista.filter(f=>f.grup==='casa')):`<div class="graella">${llista.map(carta).join('')}</div>`}`}
const cap=()=>rol==='entrenador'?`<div class="pest" role="group" aria-label="Apartat"><button data-et="casa">Nedadors</button><button data-et="club">Entrenador</button></div>${pest==='casa'?'<p class="nota dalt">El que veuen els nedadors. Els petits, només el que és per a la seva edat.</p>':''}`:'';
function pinta(){const c=$(rol==='entrenador'?'#exCo':'#exNed');if(!c)return;c.className='ex3';c.innerHTML=`<h1 class="tex">Exercicis</h1>${cap()}${cataleg()}`;$$('.pest button',c).forEach(b=>b.setAttribute('aria-pressed',b.dataset.et===pest))}
document.addEventListener('click',e=>{if(e.target.id==='lupa')return e.target.close();const b=e.target.closest('.ex3 button');if(!b)return;const x=b.dataset;
 if(x.et){pest=x.et;pinta();scrollTo(0,0)}else if('ef'in x){tema=x.ef;const s=$('.filtres').scrollLeft;pinta();$('.filtres').scrollLeft=s}else if(x.ex)obre(x.ex);else if('etanca'in x)$('#fx').close();else if(x.ea)gira(+x.ea);else if('epau'in x)pausa();
 else if(x.evel){vel=+x.evel;pinta2();$$('.demo video').forEach(v=>{v.defaultPlaybackRate=vel;v.playbackRate=vel})}else if('egran'in x)gran();else if(x.el)lupa(+x.el);else if('elt'in x)$('#lupa').close();else if(x.eln)lupa(lup+ +x.eln)});
document.addEventListener('keydown',e=>{if($('#lupa').open&&e.key.startsWith('Arrow'))lupa(lup+(e.key==='ArrowLeft'?-1:1))});
$('#fx').addEventListener('cancel',e=>{if($('.visor.gran')){e.preventDefault();gran(false)}});$('#fx').addEventListener('close',()=>{$$('.demo video').forEach(v=>v.pause());$('#fx').innerHTML=''});
return{nedador(o={}){rol='nedador';petits=!!o.petits;pest='casa';tema='';pinta()},entrenador(){rol='entrenador';petits=false;pinta()}}})();
