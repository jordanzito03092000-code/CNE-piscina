// CNE Nedadors, fase 3: reflexió després de la competició. Dictamen de privacitat de Nereu del 30/12/2026.
// Comprova: la reflexió no compartida no arriba al servidor ni es guarda al mòbil; la compartida la veu l'entrenador;
// els avisos de privacitat i d'urgències hi són; sense text als petits o si l'entrenador ho diu; el nedador l'esborra.
// Nedadors i dades inventats. Els textos porten una etiqueta HTML per comprovar que no s'executa.
const assert=require('assert'),{engega,mobil,chromium}=require('./servidor.cjs'),H='00000000-0000-0000-0000-0000000000',X=`"'><i data-inj>`,SECRET='Text-que-no-ha-de-sortir-7Q';
(async()=>{const srv=await engega({fins:'reflexions'}),b=await chromium.launch();const ok=t=>console.log('  ✓ '+t),errs=[];
 try{
  await srv.usuari(H+'f1','COORD','coord@example.com','entrenador','Coordinadora Prova');await srv.sql(`insert into public.coach_access values('${H}f1',true)`);
  await srv.usuari(H+'a1','ONA','ona@example.com','nedador','Ona Fictícia','ona-f');
  await srv.usuari(H+'b1','PAU','pau@example.com','nedador','Pau Inventat','pau-i');
  const d3=await srv.sql(`select current_date-3`),d40=await srv.sql(`select current_date-40`),avui=await srv.sql(`select current_date`);
  await srv.sql(`insert into public.club_data(id,data) values('resultats',${srv.lit({checked:avui,pool:'25 m',comps:[{id:'c0',title:'Trofeu Vell',date:d40,city:'Lloc'}],swimmers:[{id:'ona-f',name:'Ona Fictícia',year:2012,sex:'F'},{id:'pau-i',name:'Pau Inventat',year:2017,sex:'M'}],marks:[{c:'c0',s:'ona-f',d:100,st:'Lliure',t:69.5},{c:'c0',s:'pau-i',d:25,st:'Lliure',t:24.1}],ranks:{season:'2026-27',list:[]},gone:[]})}),
   ('series',${srv.lit({docs:[{ev:'fan-1',title:'Trofeu Inventat',date:d3,city:'Lloc',events:[{n:1,name:'100 lliures'},{n:2,name:'25 lliures'}],club:[{sid:'ona-f',n:1,heat:1,lane:4,entry:'1:09,50'},{sid:'pau-i',n:2,heat:1,lane:3,entry:'24,10'}]}]})});
   insert into public.comp_focus(swimmer_key,ev,txt) values('ona-f','fan-1','Sortir controlada i acabar fort')`);
  const espera=async(q,v,m)=>{for(let i=0;i<80&&await srv.sql(q)!==v;i++)await new Promise(r=>setTimeout(r,100));assert.equal(await srv.sql(q),v,m)};
  const N=`select count(*) from public.comp_reflections`;
  const ses=async m=>(await srv.atén(JSON.stringify({login:{email:m,password:'contrasenya1'}}))).data;
  const cos=[];// tot el que surt del navegador cap al servidor
  const obre=async m=>{const c=await mobil(b,srv),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());p.on('request',r=>cos.push(r.url()+' '+(r.postData()||'')));
   await p.goto(srv.url+'manifest.webmanifest');await p.evaluate(s=>{localStorage.setItem('sb-proves-auth-token',JSON.stringify(s));localStorage.setItem('cne-ned-intro-'+s.user.id,'1')},await ses(m));
   await p.goto(srv.url+'nedadors/');await p.waitForSelector('#appView:not([hidden])');
   await p.waitForFunction(()=>!document.getElementById('navCo').hidden&&document.getElementById('swList')?.children.length||!document.getElementById('nextCard').hidden||!document.getElementById('reflCard').hidden||!document.getElementById('reflList').hidden||document.getElementById('calCard')&&!document.getElementById('calCard').hidden,null,{timeout:20000});await p.waitForTimeout(300);return p};
  const toca=async(p,s,t='')=>{await p.waitForSelector(s,{state:'attached'});await p.evaluate(([s,t])=>{[...document.querySelectorAll(s)].find(e=>e.textContent.includes(t)).click()},[s,t]);await p.waitForTimeout(400)};
  const inj=async p=>assert.equal(await p.locator('[data-inj]').count(),0,'un text s\'ha convertit en codi');
  const guardat=p=>p.evaluate(()=>JSON.stringify({...localStorage})+JSON.stringify({...sessionStorage}));

  // Pilot: només qui l'entrenadora ha activat. Pau encara no.
  await srv.sql(`insert into public.swimmer_settings(swimmer_key,reflexio) values('ona-f',true)`);
  // Ona (Infantil): la targeta surt a Avui. Escriu i tria «No compartir amb el club».
  let p=await obre('ona@example.com');
  assert(/Trofeu Inventat/.test(await p.locator('#reflCard').innerText())&&!/Trofeu Vell/.test(await p.locator('#reflCard').innerText()),'només la competició recent');
  await toca(p,'[data-rfob]');const dl=await p.locator('#refl').innerText();
  assert(/Havíeu preparat:\s*Sortir controlada/.test(dl),'mostra el que havien preparat');
  assert(/Què has aconseguit fer del que havies preparat\?/.test(dl)&&/Què canviaries o milloraries la propera vegada\?/.test(dl)&&/Quina acció concreta vols treballar a partir d’ara\?/.test(dl),'les tres preguntes de Nereu');
  assert(/Ningú no ho veu si no ho envies/.test(dl)&&/entrenadors que et porten/.test(dl)&&/si compartiu el compte, també a casa/.test(dl)&&/no s’envia a Nereu ni a cap intel·ligència artificial/.test(dl)&&/si la llei ho obligués/.test(dl),'qui ho llegeix, dit amb precisió');
  assert(/no és un servei d’urgències/.test(dl)&&/110/.test(dl),'avís d\'urgències');assert(!/No surt mai del club/i.test(dl),'cap promesa que no es pugui complir');
  assert.equal(await p.locator('#refl textarea').count(),3,'a partir del nivell 3 pot escriure');
  await toca(p,'#refl [data-rfg="fet"] [data-rfv="part"]');await p.fill('#rfT1',SECRET);await p.fill('#rfT3',SECRET);
  await toca(p,'#refl [data-rftanca]');
  assert(!await p.evaluate(()=>document.getElementById('refl').open),'tanca');assert.equal(await p.locator('#refl').innerHTML(),'','no en queda res a la pantalla');
  await p.waitForTimeout(500);await espera(N,'0');
  assert(!cos.some(x=>x.includes(SECRET)),'la reflexió no compartida ha sortit del mòbil');assert(!(await guardat(p)).includes(SECRET),'la reflexió no compartida s\'ha guardat al mòbil');
  assert(!await p.locator('#reflCard').isHidden(),'la targeta continua, per si vol tornar-hi');ok('No compartir amb el club: no arriba al servidor ni es guarda');

  // Ara l'envia.
  await toca(p,'[data-rfob]');await toca(p,'#refl [data-rfg="fet"] [data-rfv="part"]');await toca(p,'#refl [data-rfg="millora"] [data-rfv="viratges"]');await toca(p,'#refl [data-rfg="millora"] [data-rfv="ritme"]');
  await toca(p,'#refl [data-rfg="accio"] [data-rfv="viratges"]');await p.fill('#rfT2','Els viratges '+X);await p.fill('#rfT3','Viratge a cada sèrie');await toca(p,'#refl [data-rfenv]');
  await espera(N,'1');await espera(`select fet||' '||array_to_string(millora,',')||' '||t2 from public.comp_reflections`,'part viratges,ritme Els viratges '+X);
  assert(!(await guardat(p)).includes('Els viratges'),'la reflexió enviada tampoc no es copia al mòbil');
  await p.waitForFunction(()=>document.getElementById('reflCard').hidden);
  await toca(p,'nav [data-v="competicions"]');assert(/Les teves reflexions[\s\S]*Trofeu Inventat[\s\S]*Una part[\s\S]*Els viratges, El ritme/.test(await p.locator('#reflList').innerText()));await inj(p);
  await toca(p,'nav [data-v="feedback"]');assert(/no és un servei d’urgències[\s\S]*110/.test(await p.locator('#v-feedback').innerText()),'avís d\'urgències a Com estàs');
  assert(/Nota sense nom/.test(await p.locator('#v-feedback').innerText())&&!/anònim/i.test(await p.locator('#v-feedback').innerText()),'les notes no es presenten com a anònimes');ok('Enviada: arriba al servidor, la pot veure i esborrar');

  // Entrenadora: la veu a la fitxa, amb el protocol a mà. Diu que Ona només triï opcions.
  const q=await obre('coord@example.com');await toca(q,'nav [data-v="cNed"]');await toca(q,'[data-sw]','Ona Fictícia');await q.waitForSelector('#fxRf');
  const fr=await q.locator('#fxRf').textContent();assert(/Trofeu Inventat/.test(fr)&&/Els viratges/.test(fr)&&/Viratge a cada sèrie/.test(fr)&&/110 o 872 000/.test(fr)&&/PAS/.test(fr),'reflexió i protocol: '+fr);await inj(q);
  await q.selectOption('#dvTx','0');await espera(`select reflexio_text::text from public.swimmer_settings where swimmer_key='ona-f'`,'false');ok('L\'entrenadora la llegeix i té el protocol a la vista');

  // Ona l'esborra i hi torna: ara només opcions.
  await toca(p,'nav [data-v="competicions"]');await toca(p,'[data-rfdel]');await espera(N,'0');
  await p.reload();await p.waitForFunction(()=>!document.getElementById('reflCard').hidden,null,{timeout:20000});await toca(p,'[data-rfob]');
  assert.equal(await p.locator('#refl textarea').count(),0,'l\'entrenadora ha dit només opcions');await toca(p,'#refl [data-rftanca]');ok('Esborrada; i sense text quan l\'entrenador ho decideix');

  // Pau (Benjamí): sense activar no en veu res. L'entrenadora l'activa des de la fitxa; aleshores, sense text lliure.
  let k=await obre('pau@example.com');assert(await k.locator('#reflCard').isHidden(),'sense activar, cap reflexió');
  await toca(q,'nav [data-v="cNed"]');await toca(q,'[data-sw]','Pau Inventat');await q.waitForSelector('#dvRf');assert.equal(await q.locator('#dvTx').count(),0,'el text només es tria si està activa');
  await q.selectOption('#dvRf','1');await espera(`select reflexio::text from public.swimmer_settings where swimmer_key='pau-i'`,'true');await q.waitForSelector('#dvTx');
  await k.reload();await k.waitForFunction(()=>!document.getElementById('reflCard').hidden,null,{timeout:20000});await toca(k,'[data-rfob]');
  assert.equal(await k.locator('#refl textarea').count(),0,'els petits no escriuen text lliure');assert(/el teu entrenador i qui faci servir aquest compte a casa/.test(await k.locator('#refl').innerText()));
  await toca(k,'#refl [data-rfg="fet"] [data-rfv="si"]');await toca(k,'#refl [data-rfenv]');await espera(N,'1');
  await espera(`select fet||coalesce(t1,'-') from public.comp_reflections`,'si-');
  await k.evaluate(()=>{});ok('Prova pilot: només qui activa l\'entrenadora; els petits només trien opcions');
  assert.deepEqual(errs,[],'errors a la pàgina');
  console.log('Reflexió: tot correcte')}
 catch(e){console.error('HA FALLAT',e,errs);process.exitCode=1}finally{await b.close();srv.para()}})();
