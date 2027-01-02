// Convocar per llicència catalana: a les competicions de la FCN, el filtre de partida és la llicència i no la categoria. Nedadors inventats. CAPTURES=carpeta.
const assert=require('assert'),{engega,mobil,chromium}=require('./servidor.cjs'),H='00000000-0000-0000-0000-0000000000',CAP=process.env.CAPTURES;
const mes=(d,n)=>{const x=new Date(d+'T12:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
(async()=>{const srv=await engega(),b=await chromium.launch(),errs=[],ok=t=>console.log('  ✓ '+t);try{
 const avui=await srv.sql('select current_date'),any=+avui.slice(0,4);
 await srv.usuari(H+'f1','COORD','coord@example.com','entrenador','Coordinadora');await srv.sql(`insert into public.coach_access values('${H}f1',true);insert into public.club_data(id,data) values('resultats',${srv.lit({checked:avui,pool:'25 m',comps:[],swimmers:[],marks:[],ranks:{season:'x',list:[]},gone:[]})}),('series','{"docs":[]}')`);
 const ses=(await srv.atén(JSON.stringify({login:{email:'coord@example.com',password:'contrasenya1'}}))).data;
 const files=[['cal-prova-fcn','Trofeu català de prova','FCN'],['cal-prova-fan','Trofeu andorrà de prova','FAN']].map(([id,t,org],i)=>({id,t,org,d:mes(avui,2+i*5),e:mes(avui,2+i*5),place:'Piscina Inventada'}));
 const c=await mobil(b,srv,{ample:360}),e=await c.newPage();e.setDefaultTimeout(12000);e.on('pageerror',x=>errs.push(x.stack));let avis='';e.on('dialog',d=>{avis=d.message();d.accept()});
 await e.addInitScript(r=>{addEventListener('DOMContentLoaded',()=>{if(typeof FAN_SNAPSHOT!=='undefined')FAN_SNAPSHOT.calendar.rows.push(...r)},true)},files);
 await e.goto(srv.url+'manifest.webmanifest');await e.evaluate(s=>{localStorage.setItem('cne-entrenadors-auth',JSON.stringify(s));localStorage.setItem('cne-nedadors-sync','{"on":true,"name":"C"}')},ses);await e.goto(srv.url);await e.waitForFunction(()=>typeof NOVETATS!=='undefined');await e.evaluate(()=>localStorage.setItem('cne-novetats-piscina',JSON.stringify(NOVETATS.LLISTA.map(x=>x.id))));await e.reload();await e.waitForFunction(()=>typeof NUVOL!=='undefined'&&NUVOL.estat==='ok'&&window.PLA);
 // Tres categories diferents: la llicència no en depèn.
 await e.evaluate(y=>{S.swimmers=[['Ona Fictícia',11,'Aleví'],['Pol Inventat',14,'Infantil'],['Mar Inventada',17,'Júnior']].map(([name,a,group],i)=>({id:'s'+i,name,year:y-a,sex:'F',group,refs:{}}));save();location.hash='#competicions'},any);
 const obre=async id=>{await e.waitForSelector(`[data-cv-al="${id}"]`,{state:'attached'});await e.evaluate(i=>document.querySelector(`[data-cv-al="${i}"]`).click(),id);await e.waitForSelector('#cvPub')},tanca=()=>e.evaluate(()=>document.querySelector('#sheet').close()),visibles=()=>e.$$eval('[data-cvrow]',l=>l.filter(x=>!x.hidden).map(x=>+x.dataset.cvrow));
 const cap=async n=>{const o=await e.evaluate(()=>{const l=document.querySelector('#sheet[open] #sheetBody')||document.documentElement;return l.scrollWidth-l.clientWidth});assert(o<=0,`${n}: sobresurt ${o}px`);if(CAP)await e.screenshot({path:`${CAP}/${n}.png`})};
 await obre('cal-prova-fcn');assert.deepEqual(await visibles(),[0,1,2]);assert(/Encara no n’hi ha cap/.test(await e.locator('#cvLiT').innerText()));await cap('lic-buit');
 await e.click('[data-cvli="0"]');await e.click('[data-cvli="2"]');await e.click('[data-cvli="1"]');await e.click('[data-cvli="1"]');assert.equal(await e.locator('[data-cvli="1"]').innerText(),'Sense llicència catalana');assert(/\(2\)/.test(await e.locator('#cvCat').innerText()));ok('Sense cap marcada surten tots, i es marquen amb un toc');
 await tanca();await obre('cal-prova-fcn');assert.deepEqual(await visibles(),[0,2]);await cap('lic-filtre');ok('Després, d’entrada només els que tenen llicència, de qualsevol categoria');
 await e.selectOption('#cvBulk','prevista');await e.click('#cvApply');assert.equal(await e.inputValue('#cvSt1'),'');
 await e.selectOption('#cvCat','');await e.selectOption('#cvSt1','prevista');await e.click('#cvPub');await e.waitForFunction(()=>!document.querySelector('#sheet').open);assert(/Un convocat no té la llicència catalana marcada/.test(avis),avis);assert.equal(await srv.sql('select count(*) from public.comp_convocatories'),'3');ok('Convoca tots els visibles d’un cop i avisa si algú no la té marcada');
 assert.equal(await e.evaluate(()=>PLA.lic.get(nsKey(S.swimmers[0]),'FCN')+clLic('s0','FCN')),'ss');ok('És la mateixa llicència que a Classificacions');
 await obre('cal-prova-fan');assert.deepEqual(await visibles(),[0,1,2]);assert.equal(await e.locator('[data-cvli],[value="*l"]').count(),0);ok('Les competicions de la FAN queden com estaven');
 assert.deepEqual(errs,[],'errors a la pàgina');console.log('Llicència catalana: tot correcte')}
 catch(x){console.error('HA FALLAT',x,errs);process.exitCode=1}finally{await b.close();srv.para()}})();
