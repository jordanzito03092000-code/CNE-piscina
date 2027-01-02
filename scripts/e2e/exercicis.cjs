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
   await p.waitForFunction(c=>c?document.querySelector('#navCo .on,#navCo [aria-current]'):!document.getElementById('calCard').hidden,v==='cEx',{timeout:20000});await p.waitForTimeout(500);
   await p.evaluate(v=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelector(`nav [data-v="${v}"]`).click()},v);await p.waitForSelector('.ex3 .carta:visible');return p};
  const ids=p=>p.$$eval('.carta',l=>l.filter(e=>e.offsetParent).map(e=>e.dataset.ex)),
   cap=(p,s='document.documentElement')=>p.evaluate(s=>{const e=s==='document.documentElement'?document.documentElement:document.querySelector(s);return e.scrollWidth<=e.clientWidth},s);

  for(const ample of[360,390,430]){const p=await obre('ona@example.com','videos',ample),l=await ids(p);
   assert.deepEqual([...l].sort(),F.filter(f=>f.grup!=='club').map(f=>f.id).sort(),'el nedador veu les 33 fitxes i cap de l\'entrenador');
   assert(await cap(p),'el catàleg surt de la pantalla a '+ample);assert.equal(await p.locator('.ex3 .pest').count(),0,'sense apartat d\'entrenador');
   await p.locator(`.carta[data-ex="${l[0]}"]`).click();await p.waitForSelector('#fx[open]');assert(await cap(p,'#fx'),'la fitxa surt de la pantalla a '+ample);
   if(ample===390){const f=F.find(x=>x.id===l[0]),t=await p.locator('#fx').innerText();
    assert(t.includes('Te la diu l’entrenador')&&!t.includes(f.dosi)&&!(f.det&&t.includes(f.det))&&/entrenador te'ls ha ensenyat/.test(t),'sense signatura, la quantitat la diu l\'entrenador');assert(!/Quantitat validada/.test(t),'cap quantitat surt validada sense signatura');
    await p.click('[data-ea="1"]');assert.equal(await p.getAttribute('[data-ea="1"]','aria-pressed'),'true');await p.click('[data-evel="0.5"]');assert.equal(await p.getAttribute('[data-evel="0.5"]','aria-pressed'),'true');
    await p.click('[data-epau]');await p.click('[data-egran]');assert(await p.locator('.visor.gran').isVisible());await p.click('[data-egran]');assert.equal(await p.locator('.visor.gran').count(),0);
    await p.locator('.amp').first().click();await p.waitForSelector('#lupa[open]');await p.click('#lupa [data-eln="1"]');await p.click('#lupa [data-elt]');await p.locator('#fx .nav button').last().click();assert.equal(await p.locator('#fxN').evaluate(e=>e.firstChild.textContent),F.find(x=>x.id===l[1]).nom);
    await p.click('[data-etanca]');assert(!(await p.locator('#fx').isVisible()));
    await p.locator('.filtres button').nth(1).click();const k=await ids(p);assert(k.length&&k.length<33,'el filtre redueix la llista');ok('Nedador: 33 fitxes, fitxa, angles, pausa, pantalla completa i filtres')}
   await p.context().close()}
  const q=await obre('mar@example.com','videos'),l=await ids(q);assert.deepEqual([...l].sort(),F.filter(f=>f.grup!=='club'&&f.petits&&f.aut!=='prescriu').map(f=>f.id).sort());
  ok('Petits: '+l.length+' fitxes, les de la seva edat');
  const c=await obre('pau@example.com','cEx');assert.equal((await ids(c)).length,33);await c.click('.pest [data-et="club"]');assert.equal((await ids(c)).length,23);assert(await cap(c));
  await c.locator('.carta').first().click();await c.waitForSelector('#fx[open]');ok('Entrenador: 33 i 23 fitxes');
  assert(!srv.crides.includes('exercises'),'ja no es llegeix la taula antiga');
  assert.deepEqual(falten,[],'fitxers que falten');assert.deepEqual(errs,[],'errors a la pàgina');console.log('Exercicis: tot correcte')}
 catch(e){console.error('HA FALLAT',e);process.exitCode=1}finally{await b.close();srv.para()}})();
