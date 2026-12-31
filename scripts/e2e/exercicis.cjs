// Exercicis en 3D: què veu cadascú, fitxa, reproductor, imatges ampliades i mides de mòbil. Nedadors inventats.
const assert=require('assert'),{engega,mobil,chromium}=require('./servidor.cjs'),{FITXES:F}=require('../../nedadors/exercicis-dades.js'),H='00000000-0000-0000-0000-0000000000';
(async()=>{const srv=await engega(),b=await chromium.launch(),errs=[],falten=[],ok=t=>console.log('  ✓ '+t);
 try{
  await srv.usuari(H+'a1','ONA','ona@example.com','nedador','Ona Fictícia','ona-f');await srv.usuari(H+'b1','MAR','mar@example.com','nedador','Mar Inventada','mar-i');await srv.usuari(H+'c1','PAU','pau@example.com','entrenador','Pau Inventat',null);
  const avui=await srv.sql('select current_date');
  await srv.sql(`insert into public.club_data(id,data) values('resultats',${srv.lit({checked:avui,pool:'25 m',comps:[],swimmers:[{id:'ona-f',name:'Ona Fictícia',year:2012,sex:'F'},{id:'mar-i',name:'Mar Inventada',year:2018,sex:'F'}],marks:[],ranks:{season:'2026-27',list:[]},gone:[]})}),('series','{"docs":[]}')`);
  const obre=async(m,v,ample=390)=>{const c=await mobil(b,srv,{ample}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()===404&&/ex3d|exercicis/.test(r.url()))falten.push(r.url())});await p.goto(srv.url+'manifest.webmanifest');
   const s=(await srv.atén(JSON.stringify({login:{email:m,password:'contrasenya1'}}))).data;await p.evaluate(s=>{localStorage.setItem('sb-proves-auth-token',JSON.stringify(s));localStorage.setItem('cne-ned-intro-'+s.user.id,'1')},s);
   await p.goto(srv.url+'nedadors/');await p.waitForSelector('#appView:not([hidden])');await p.waitForSelector(`#${v==='cEx'?'exCo':'exNed'} .carta`,{state:'attached',timeout:20000});
   // En acabar de carregar, l'app va a la primera pantalla: s'espera abans de canviar de pestanya, també amb la màquina carregada.
   await p.waitForFunction(c=>c?document.querySelector('#navCo .on,#navCo [aria-current]'):!document.getElementById('nextCard').hidden,v==='cEx',{timeout:20000});await p.waitForTimeout(500);
   await p.evaluate(v=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelector(`nav [data-v="${v}"]`).click()},v);await p.waitForSelector('.ex3 .carta:visible');return p};
  const ids=p=>p.$$eval('.carta',l=>l.filter(e=>e.offsetParent).map(e=>e.dataset.ex)),
   cap=(p,s='document.documentElement')=>p.evaluate(s=>{const e=s==='document.documentElement'?document.documentElement:document.querySelector(s);return e.scrollWidth<=e.clientWidth},s);

  for(const ample of[360,390,430]){const p=await obre('ona@example.com','videos',ample),l=await ids(p);
   assert.deepEqual([...l].sort(),F.filter(f=>f.grup!=='club').map(f=>f.id).sort(),'el nedador veu les 33 fitxes i cap de l\'entrenador');
   assert(await cap(p),'el catàleg surt de la pantalla a '+ample);assert.equal(await p.locator('.ex3 .pest [data-et]').count(),0,'sense apartat d\'entrenador');
   await p.locator(`.carta[data-ex="${l[0]}"]`).click();await p.waitForSelector('#fx[open]');assert(await cap(p,'#fx'),'la fitxa surt de la pantalla a '+ample);
   if(ample===390){const f=F.find(x=>x.id===l[0]),t=await p.locator('#fx').innerText();
    assert(t.includes(f.dosi)&&/orientativa/i.test(t)&&/entrenador te'ls ha ensenyat/.test(t)&&['Què és?','Per a què serveix?','Com ho faig?','Què he d\'evitar?','Quan he de parar?','Ho puc fer sol?'].every(q=>t.includes(q)),'quantitat orientativa i avís');assert(!/Quantitat validada/.test(t),'cap quantitat surt validada sense signatura');
    await p.click('[data-ea="1"]');assert.equal(await p.getAttribute('[data-ea="1"]','aria-pressed'),'true');await p.click('[data-evel="0.5"]');assert.equal(await p.getAttribute('[data-evel="0.5"]','aria-pressed'),'true');
    await p.click('[data-evel="0.25"]');assert.equal(await p.getAttribute('[data-evel="0.25"]','aria-pressed'),'true');
    // La barra i els passos aturen el vídeo i mantenen el moment en canviar d'angle (si el navegador de proves pot llegir el vídeo).
    const pot=await p.evaluate(()=>new Promise(ok=>{const v=document.querySelector('.demo video.on');ok(!!(v&&v.duration))}));if(pot){await p.click('[data-epas="1"]');await p.waitForTimeout(400);const t=await p.evaluate(()=>document.querySelector('.demo video.on').currentTime);assert(t>.5,'el pas 2 mou el vídeo');await p.click('[data-ea="0"]');await p.waitForTimeout(1200);assert(Math.abs(await p.evaluate(()=>document.querySelector('.demo video.on').currentTime)-t)<.1,'el canvi d\'angle manté el moment');await p.click('[data-epau]')}else console.log('  · sense còdec de vídeo: la barra no s\'ha pogut provar aquí');
    assert.equal(await p.locator('.tec').count(),0,'el nedador no veu la part tècnica');await p.click('[data-epau]');await p.click('[data-egran]');assert(await p.locator('.visor.gran').isVisible());await p.click('[data-egran]');assert.equal(await p.locator('.visor.gran').count(),0);
    await p.locator('.amp').first().click();await p.waitForSelector('#lupa[open]');await p.click('#lupa [data-eln="1"]');await p.click('#lupa [data-elt]');await p.locator('#fx .nav button').last().click();assert.equal(await p.locator('#fxN').evaluate(e=>e.firstChild.textContent),F.find(x=>x.id===l[1]).nom);
    await p.click('[data-etanca]');assert(!(await p.locator('#fx').isVisible()));
    assert.equal(await p.locator('.arees button').count(),8,'els set apartats educatius i «Totes»');await p.click('[data-earea="cor"]');assert.equal((await ids(p)).length,0);assert.match(await p.locator('#exNed').innerText(),/Encara no hi ha cap exercici validat/);await p.click('[data-earea="mob"]');const k=await ids(p);assert(k.length&&k.length<33&&k.includes('gat-vaca'),'l\'apartat redueix la llista');await p.click('[data-eregio="core"]');assert((await ids(p)).length<k.length);assert.equal(await p.locator('.fils').count(),0,'els filtres tècnics són de l\'entrenador');ok('Nedador: 33 fitxes, fitxa, angles, pausa, pantalla completa i filtres')}
   await p.context().close()}
  const q=await obre('mar@example.com','videos'),l=await ids(q);assert.deepEqual([...l].sort(),F.filter(f=>f.grup!=='club'&&f.petits&&f.aut!=='prescriu').map(f=>f.id).sort());
  ok('Petits: '+l.length+' fitxes, les de la seva edat');
  const c=await obre('pau@example.com','cEx');assert.equal((await ids(c)).length,33);await c.click('.pest [data-et="club"]');assert.equal((await ids(c)).length,23);assert(await cap(c));
  await c.locator('.carta').first().click();await c.waitForSelector('#fx[open]');await c.click('.tec summary');{const t=await c.locator('.tec').innerText();for(const x of[/pendent que la confirmi/,/Posició i suports/i,/Autorització individual/i,/La prescripció no substitueix la supervisió/,/falta la teva|Nereu/i])assert(x.test(t),x+'')}await c.selectOption('.dform [name=perfil]','fm');assert(/no és compatible/.test(await c.locator('.dres').innerText()));assert(await cap(c,'#fx'));await c.click('[data-etanca]');
  // Totes les fitxes, amb la part tècnica oberta: es pinten senceres i caben a la pantalla.
  for(const f of F){await c.click(`.pest [data-et="${f.grup==='club'?'club':'casa'}"]`);await c.locator(`.carta[data-ex="${f.id}"]`).click();await c.click('.tec summary');const t=await c.locator('.tec').innerText();assert(!/undefined|\[object|null/.test(t),f.id+': '+(t.match(/.*(undefined|\[object|null).*/)||[''])[0]);assert(await cap(c,'#fx'),f.id+' surt de la pantalla');await c.click('[data-etanca]')}
  await c.click('.pest [data-et="club"]');
  await c.click('.mes summary');await c.selectOption('[data-efil=est]','sortida');const es=await ids(c);assert(es.includes('salt-vertical')&&es.length<23,'filtre per estil');ok('Entrenador: 33 i 23 fitxes');
  assert(!srv.crides.includes('exercises'),'ja no es llegeix la taula antiga');
  assert.deepEqual(falten,[],'fitxers que falten');assert.deepEqual(errs,[],'errors a la pàgina');console.log('Exercicis: tot correcte')}
 catch(e){console.error('HA FALLAT',e);process.exitCode=1}finally{await b.close();srv.para()}})();
