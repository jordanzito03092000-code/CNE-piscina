// Novetats de les dues apps. Cada persona només veu les seves, i una sola vegada; després les pot rellegir amb la campana.
// Quan es publica una cosa nova: s'afegeix a dalt de LLISTA (frases curtes, què hi guanya qui ho llegeix) i es puja la versió dels sw.js.
// per: 'piscina' (entrenadors, CNE Piscina), 'coach' (entrenadors, app dels nedadors), 'gran', 'petit'.
(function(root){
 const LLISTA=[
  {id:'2026-12-26-classificacions',d:'2026-12-26',per:['piscina','gran'],t:'Classificacions de Catalunya i Espanya',x:{piscina:'Veus qui té el temps, qui l’ha de repetir i a qui li falta poc, amb els dies que queden per fer la marca a cada campionat.',gran:'A la teva fitxa veus els campionats on tens el temps o hi ets a prop, i quants dies queden per fer la marca.'},v:{piscina:'#resultats',gran:'perfil'},b:'Mira-ho'},
  {id:'2026-12-26-feedback',d:'2026-12-26',per:['coach'],t:'«Com estàs», d’un cop d’ull',x:'A Avui veus amb qui cal parlar, a qui vigilar i qui està bé. Toca un nom per llegir-ne la resposta i marca-la com a parlada.',v:'cAvui',b:'Mira-ho'},
  {id:'2026-12-26-calendari-nedadors',d:'2026-12-26',per:['piscina','coach','gran','petit'],t:'El calendari de competicions',x:{piscina:'Els nedadors veuen les competicions del pla del seu grup. Les A i les B hi surten com a importants. Els entrenaments no els veuen.',coach:'Cada nedador veu les competicions del seu grup, amb les importants destacades. Els entrenaments no els veu.',gran:'A Inici tens totes les competicions que venen. Les importants porten una estrella.',petit:'A Inici tens les competicions que venen. Les que tenen una estrella són les importants!'},v:{piscina:'#planificacio/comps'},b:{piscina:'Marca les importants'}},
  {id:'2026-12-26-sessions',d:'2026-12-26',per:['piscina'],t:'La setmana i els entrenaments, en una pantalla',x:'Tota la setmana en una graella. Toca un dia i tria un entrenament de la biblioteca, amb ritmes, sortides i carrils. Si no n’hi ha prou, Nereu en prepara.',v:'#planificacio/set',b:'Obre la setmana'},
  {id:'2026-12-26-calendari',d:'2026-12-26',per:['piscina'],t:'Les competicions de la FAN, a la planificació',x:'Ja hi ha tota la temporada: Lliga Base, Open Andbank, trofeus d’Andorra i campionats. S’actualitza sola quan la FAN canvia el calendari.',v:'#planificacio/comps',b:'Obre les competicions del pla'},
  {id:'2026-12-26-avisos',d:'2026-12-26',per:['piscina','coach','gran','petit'],t:'Ara t’avisem de les novetats',x:{piscina:'Quan l’app tingui una cosa nova, t’ho direm aquí. A Inici també veuràs els resultats i les preferències que han arribat.',coach:'Quan l’app tingui una cosa nova, t’ho direm aquí.',gran:'Quan hi hagi una cosa nova, t’ho direm aquí. A Inici veuràs si tens resultats, tècnica o assoliments nous.',petit:'Quan hi hagi una cosa nova, t’ho direm aquí. Si tens una medalla nova, també!'}},
  {id:'2026-12-26-fitxa',d:'2026-12-26',per:['coach','gran','petit'],t:{coach:'La fitxa de cada nedador',gran:'La teva fitxa',petit:'La teva fitxa'},x:{coach:'Obre un nedador per valorar-ne la tècnica, posar-li un objectiu per a cada competició i afegir-li assoliments. No veu l’esborrany fins que el valides.',gran:'Hi tens les marques, els entrenaments, la tècnica i les proves que pots nedar. Pots dir quines vols nedar per sobre de tot.',petit:'Mira les teves medalles i el que estàs aprenent, i tria quines proves t’agradaria nedar.'},v:{coach:'cNed',gran:'perfil',petit:'perfil'},b:{coach:'Obre els nedadors',gran:'Obre la meva fitxa',petit:'Obre la meva fitxa'}},
  {id:'2026-12-26-preferencies',d:'2026-12-26',per:['piscina'],t:'Què vol nedar cadascú',x:'A cada competició, al costat de cada prova, veuràs si el nedador la vol per sobre de tot, li és igual o prefereix no nedar-la.',v:'#competicions',b:'Obre les competicions'},
  {id:'2026-12-25-planificacio',d:'2026-12-25',per:['piscina'],t:'Planificació de la temporada',x:'Un pla per a cada grup, amb cicles, competicions importants i afinament, comparat amb el que s’ha entrenat de debò.',v:'#planificacio',b:'Obre la planificació'},
  {id:'2026-12-25-assistencia',d:'2026-12-25',per:['piscina'],t:'Assistència i grups',x:'Passa llista des d’Inici amb un toc. Els dies sense llista queden pendents i no compten com a falta.',v:'#assistencia',b:'Obre l’assistència'}];
 const tria=(v,qui)=>v&&typeof v==='object'?v[qui]:v;
 const per=(qui,l=LLISTA)=>l.filter(n=>n.per.includes(qui)).map(n=>({id:n.id,d:n.d,t:tria(n.t,qui),x:tria(n.x,qui),v:tria(n.v,qui),b:tria(n.b,qui)}));
 // vistes: ids ja vistos, o null si és el primer cop. Qui estrena l'app no ha de llegir novetats antigues.
 const noves=(qui,vistes,estrena,l)=>vistes?per(qui,l).filter(n=>!vistes.includes(n.id)):estrena?[]:per(qui,l);
 // Coses noves d'un nedador entre l'última visita (a) i ara (b). Cada empremta és {clau:text}; només compta el que s'afegeix o canvia.
 const canvis=(a,b)=>a?Object.entries(b).filter(([k,v])=>v&&a[k]!==v).map(([k])=>k):[];
 const llegeix=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},desa=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const api={LLISTA,per,noves,canvis,llegeix,desa};
 if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),MES=['de gener','de febrer','de març','d’abril','de maig','de juny','de juliol','d’agost','de setembre','d’octubre','de novembre','de desembre'];
 function obre(llista,{titol='Novetats',vesA}={}){let d=document.getElementById('novetats');if(!d){d=document.createElement('dialog');d.id='novetats';d.setAttribute('aria-labelledby','nvT');document.body.append(d)}
  d.innerHTML=`<h2 id="nvT">${titol}</h2><div class="nv-l">${llista.map((n,i)=>`<div class="nv"><h3>${esc(n.t)}</h3><p>${esc(n.x)}</p>${n.v?`<button type="button" data-nv="${i}">${esc(n.b)}</button>`:''}<small>${+n.d.slice(8)} ${MES[+n.d.slice(5,7)-1]}</small></div>`).join('')||'<p>Encara no hi ha cap novetat.</p>'}</div><button type="button" class="nv-ok" data-nvok autofocus>D’acord</button>`;
  d.onclick=e=>{const b=e.target.closest('button');if(e.target===d||b?.dataset.nvok!=null)return d.close();if(b?.dataset.nv){d.close();vesA(llista[+b.dataset.nv].v)}};
  if(!d.open)d.showModal();d.scrollTop=0;d.querySelector('.nv-l').scrollTop=0}
 // En entrar: ensenya només les que no ha vist.
 function comprova({qui,clau,estrena,vesA}){const k='cne-novetats-'+clau,v=llegeix(k),n=noves(qui,v,estrena);desa(k,LLISTA.map(x=>x.id));n.splice(3);// la resta es pot llegir a la campana
  if(n.length&&!document.querySelector('dialog[open]'))obre(n,{titol:n.length===1?'Hi ha una novetat':'Hi ha novetats',vesA});return n.length}
 // L'iPhone deixa l'app oberta molts dies: si surt una versió nova, ho diu i s'actualitza amb un toc. Mai sola, per no perdre res a mig escriure.
 function versio(){const sw=navigator.serviceWorker;if(!sw)return;let tenia=!!sw.controller,ult=Date.now();
  sw.addEventListener('controllerchange',()=>{if(!tenia){tenia=true;return}if(document.getElementById('nvVersio'))return;const b=document.createElement('div');b.id='nvVersio';b.setAttribute('role','status');b.innerHTML='<span>Hi ha una versió nova de l’app.</span><button type="button">Actualitza</button>';b.querySelector('button').onclick=()=>location.reload();document.body.append(b)});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-ult>6e5){ult=Date.now();sw.getRegistration().then(r=>r&&r.update()).catch(()=>{})}})}
 root.NOVETATS={...api,obre,comprova,versio};
})(typeof self!=='undefined'?self:this);
