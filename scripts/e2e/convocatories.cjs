// Convocatòries individuals: l'entrenadora publica des de Competicions i cada família veu només la seva. Nedadors inventats. CAPTURES=carpeta.
const assert=require('assert'),{engega,mobil,chromium}=require('./servidor.cjs'),H='00000000-0000-0000-0000-0000000000',CAP=process.env.CAPTURES;
(async()=>{const srv=await engega(),b=await chromium.launch(),errs=[],ok=t=>console.log('  ✓ '+t);try{
 await srv.usuari(H+'f1','COORD','coord@example.com','entrenador','Coordinadora');await srv.sql(`insert into public.coach_access values('${H}f1',true)`);
 await srv.usuari(H+'a1','ONA','ona@example.com','nedador','Ona Fictícia','s1');await srv.usuari(H+'b1','POL','pol@example.com','nedador','Pol Inventat','s2');
 const avui=await srv.sql('select current_date'),any=+avui.slice(0,4);
 await srv.sql(`insert into public.club_data(id,data) values('resultats',${srv.lit({checked:avui,pool:'25 m',comps:[],swimmers:[{id:'s1',name:'Ona Fictícia',year:any-14,sex:'F'},{id:'s2',name:'Pol Inventat',year:any-14,sex:'M'}],marks:[],ranks:{season:'x',list:[]},gone:[]})}),('series','{"docs":[]}')`);
 // La fitxa ja enviada, com en un club de debò: la clau i l'edat no depenen de si l'app de l'entrenadora ha sincronitzat abans o després.
 await srv.sql(`insert into public.coach_sync(swimmer_key,name,year) values('s1','Ona Fictícia',${any-14}),('s2','Pol Inventat',${any-14})`);
 const ses=async m=>(await srv.atén(JSON.stringify({login:{email:m,password:'contrasenya1'}}))).data;
 const pag=async ample=>{const c=await mobil(b,srv,{ample}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());await p.goto(srv.url+'manifest.webmanifest');return p};
 const cap=async(p,n)=>{const o=await p.evaluate(()=>{const l=document.querySelector('#sheet[open]')||document.documentElement;return l.scrollWidth-l.clientWidth});assert(o<=0,`${n}: sobresurt ${o}px`);if(CAP)await p.screenshot({path:`${CAP}/${n}.png`})};
 const nedador=async(m,ample=390)=>{const p=await pag(ample);await p.evaluate(s=>{localStorage.setItem('sb-proves-auth-token',JSON.stringify(s));localStorage.setItem('cne-ned-intro-'+s.user.id,'1')},await ses(m));await p.goto(srv.url+'nedadors/');await p.waitForFunction(()=>!document.getElementById('appView').hidden&&!document.getElementById('calCard').hidden,null,{timeout:20000});await p.waitForTimeout(300);return p};
 const tanca=p=>p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())),comps=async p=>{await tanca(p);await p.evaluate(()=>document.querySelector('nav [data-v="competicions"]').click());await p.waitForTimeout(400);return p.locator('#nextComp').innerText()};
 // Abans de cap convocatòria: el calendari general hi és, com sempre.
 const ona=await nedador('ona@example.com');let t=await comps(ona);assert(/Encara no tens cap convocatòria/.test(t)&&/Calendari de competicions/.test(t),t);const n0=await ona.locator('#nextComp .cal-c').count();assert(n0>0,'el calendari general és buit');ok('Sense convocatòria, el calendari general es manté');
 // L'entrenadora publica per a una sola nedadora
 const e=await pag(390);await e.evaluate(s=>{localStorage.setItem('cne-entrenadors-auth',JSON.stringify(s));localStorage.setItem('cne-nedadors-sync','{"on":true,"name":"C"}')},await ses('coord@example.com'));await e.goto(srv.url);await e.waitForFunction(()=>typeof NOVETATS!=='undefined');await e.evaluate(()=>localStorage.setItem('cne-novetats-piscina',JSON.stringify(NOVETATS.LLISTA.map(x=>x.id))));await e.reload();await e.waitForFunction(()=>typeof NUVOL!=='undefined'&&NUVOL.estat==='ok');
 await e.evaluate(y=>{S.swimmers=[{id:'s1',fanId:'s1',name:'Ona Fictícia',year:y-14,sex:'F',group:'Infantil',refs:{}},{id:'s2',fanId:'s2',name:'Pol Inventat',year:y-14,sex:'M',group:'Infantil',refs:{}}];save();location.hash='#competicions'},any);
 const obre=async()=>{await e.waitForSelector('[data-cv-ev]');await e.click('[data-cv-ev] >> nth=0');await e.waitForSelector('#cvPub')};
 await obre();await cap(e,'editor');const nom=await e.locator('#sheet h3').first().innerText();
 await e.selectOption('#cvSt0','confirmada');await e.click('[data-cvrow="0"] summary');await e.fill('#cvH0','8:15 a la porta');await e.fill('#cvN0','<img src=x onerror=window.mal=1>');await cap(e,'editor-obert');await e.click('#cvPub');
 await e.waitForFunction(()=>!document.querySelector('#sheet').open||document.querySelector('#cvMsg')?.textContent,null,{timeout:10000});
 assert.equal(await srv.sql(`select string_agg(swimmer_key||':'||estat||':'||versio,',') from public.comp_convocatories`),'s1:confirmada:1');ok('Publica només la que ha triat');
 // Ona la veu a dalt, i no surt repetida a sota
 await ona.reload();await ona.waitForFunction(()=>!document.getElementById('calCard').hidden);await ona.waitForTimeout(300);
 assert(/confirmada/i.test(await ona.locator('#nextCard').innerText()));assert(/Confirmada: /.test(await ona.locator('#nouCard').innerText()),'no avisa');if(CAP){await tanca(ona);await cap(ona,'avui')}
 t=await comps(ona);assert(/8:15 a la porta/.test(t)&&!/Encara no tens/.test(t),t);assert(!(await ona.evaluate(()=>window.mal)),'el text de l\'entrenador s\'executa');
 const noms=await ona.$$eval('#nextComp .cal-t h3',l=>l.map(x=>x.textContent));assert.equal(noms.length,n0,'repetida o perduda: '+noms);assert.equal(noms[0],nom);await cap(ona,'competicions');ok('La família la veu, sense repetir-la al calendari');
 const pol=await nedador('pol@example.com',360);t=await comps(pol);assert(/Encara no tens cap convocatòria/.test(t)&&!/8:15/.test(t));await cap(pol,'competicions-360');ok('El company no la veu');
 // Canvi: amb una versió vella no es trepitja; després, descartada
 await obre();await srv.sql(`update public.comp_convocatories set versio=7`);await e.selectOption('#cvSt0','descartada');await e.click('#cvPub');await e.waitForFunction(()=>/Un altre entrenador/.test(document.querySelector('#cvMsg')?.textContent||''));assert.equal(await srv.sql('select estat from public.comp_convocatories'),'confirmada');ok('No trepitja el canvi d\'un altre entrenador');
 await e.evaluate(()=>document.querySelector('#sheet').close());await obre();await e.selectOption('#cvSt0','descartada');await e.click('#cvPub');await e.waitForFunction(()=>!document.querySelector('#sheet').open,null,{timeout:10000});
 await ona.evaluate(()=>document.querySelector('nav [data-v="inici"]').click());await comps(ona);await ona.waitForFunction(()=>/Una convocatòria descartada/.test(document.querySelector('#nextComp').innerText),null,{timeout:15000});t=await ona.locator('#nextComp').innerText();assert(/Una convocatòria descartada/.test(t)&&/Encara no tens cap/.test(t),t);assert.equal(await ona.locator('#nextComp .cal-c').count(),n0-1,'la descartada torna a sortir al calendari');ok('Descartada: surt a part');
 // Sense la taula al servidor, com abans
 await srv.sql('drop function public.convocatories_publica(jsonb);drop table public.comp_convocatories cascade');const q=await nedador('pol@example.com');t=await comps(q);assert(!/no es poden actualitzar/.test(t)&&/Calendari de competicions/.test(t),t);ok('Sense el SQL, l\'app va com abans');
 assert.deepEqual(errs,[],'errors a la pàgina');console.log('Convocatòries: tot correcte')}
 catch(x){console.error('HA FALLAT',x);process.exitCode=1}finally{await b.close();srv.para()}})();
