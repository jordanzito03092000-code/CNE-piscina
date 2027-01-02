// Connexió dolenta: crides que triguen, que no arriben i que arriben però sense resposta (el cas de peu de piscina). Dos mòbils d'entrenador i un de nedadora. Nedadors inventats.
// La sort és fixa (LLAVOR), perquè una fallada es pugui repetir.
const assert=require('assert'),{engega,mobil,chromium}=require('./servidor.cjs'),H='00000000-0000-0000-0000-0000000000',ok=t=>console.log('  ✓ '+t);
let s=+process.env.LLAVOR||7;const sort=()=>(s=(s*16807)%2147483647)/2147483647;
(async()=>{const srv=await engega(),b=await chromium.launch();const n={be:0,perdudes:0,senseResposta:0};let mala=false;
 // Embolcalla el servidor: 1 de cada 4 crides no hi arriba, i 1 de cada 6 s'aplica però la resposta es perd.
 const bo=srv.atén,xarxa={...srv,url:srv.url,atén:async t=>{if(!mala)return bo(t);await new Promise(f=>setTimeout(f,30+370*sort()));const d=sort(),ko={data:null,error:{message:'Failed to fetch'}};if(d<.25){n.perdudes++;return ko}const r=await bo(t);if(d<.42){n.senseResposta++;return ko}n.be++;return r}};
 try{
  await srv.usuari(H+'f1','COORD','coord@example.com','entrenador','Coordinadora');await srv.sql(`insert into public.coach_access values('${H}f1',true)`);await srv.usuari(H+'a1','ONA','ona@example.com','nedador','Ona Fictícia','ona-f');
  await srv.sql(`insert into public.club_data(id,data) values('resultats',${srv.lit({checked:'2026-12-28',pool:'25 m',comps:[],swimmers:[{id:'ona-f',name:'Ona Fictícia',year:2012,sex:'F'}],marks:[],ranks:{season:'2026-27',list:[]},gone:[]})}),('series','{"docs":[]}')`);
  const entra=async(mail,url)=>{const c=await mobil(b,{...xarxa,atén:t=>xarxa.atén(t)}),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('dialog',d=>d.accept());await p.goto(srv.url+'manifest.webmanifest');const ses=await bo(JSON.stringify({login:{email:mail,password:'contrasenya1'}}));
   await p.evaluate(s=>{localStorage.setItem('sb-proves-auth-token',JSON.stringify(s));localStorage.setItem('cne-entrenadors-auth',JSON.stringify(s));localStorage.setItem('cne-nedadors-sync','{"on":true,"name":"C"}');localStorage.setItem('cne-ned-intro-'+s.user.id,'1')},ses.data);await p.goto(srv.url+url);return p};
  const[A,B]=await Promise.all([entra('coord@example.com',''),entra('coord@example.com','')]);for(const p of[A,B])await p.waitForFunction(()=>typeof NUVOL!=='undefined'&&NUVOL.estat==='ok',null,{timeout:30000});
  mala=true;const nou=(p,k)=>p.evaluate(k=>{S.swimmers.push({id:uid(),name:'Persona '+k,year:2012,sex:'F',refs:{}});save()},k);
  for(let i=0;i<8;i++){await Promise.all([nou(A,'A'+i),nou(B,'B'+i)]);await Promise.all([A,B].map(p=>p.evaluate(()=>{NUVOL.sincronitza()})));await A.waitForTimeout(150)}
  // La pantalla no queda bloquejada mentre la xarxa va malament.
  await A.evaluate(()=>new Promise(f=>{if(location.hash==='#ritmes')return f();addEventListener('hashchange',()=>setTimeout(f,50),{once:true});location.hash='#ritmes'}));for(let i=0;i<10;i++){if(await A.locator('dialog[open]').count())await A.keyboard.press('Escape');/* la finestra de Novetats */await A.click('#time',{timeout:3000}).catch(()=>{});if(await A.evaluate(()=>document.activeElement?.id==='time'))break}await A.keyboard.type('10530',{delay:60});await A.waitForTimeout(600);// amb el cursor al camp, sincronitzar no el torna a pintar
  assert.match(await A.textContent('#out'),/AEL/);assert.equal(await A.evaluate(()=>S.swimmers.length>=8),true,'s\'ha perdut una fitxa nova mentre la xarxa fallava');
  const noms=p=>p.evaluate(()=>S.swimmers.map(x=>x.name).filter(x=>x.startsWith('Persona')).sort());
  for(let i=0;i<70;i++){await Promise.all([A,B].map(p=>p.evaluate(()=>NUVOL.sincronitza())));if(i>4&&(await Promise.all([A,B].map(p=>p.evaluate(()=>NUVOL.pendents())))).every(x=>!x)&&(await noms(A)).length===16&&(await noms(B)).length===16)break;await A.waitForTimeout(120)}
  assert(n.perdudes>5&&n.senseResposta>5,'la xarxa de prova ha de fallar de debò: '+JSON.stringify(n));mala=false;
  for(let i=0;i<4;i++)for(const p of[A,B]){await p.evaluate(()=>NUVOL.sincronitza());await p.waitForTimeout(150)}
  const vol=[...Array(8).keys()].flatMap(i=>['Persona A'+i,'Persona B'+i]).sort();assert.deepEqual(await noms(A),vol,'el mòbil A no té tot o ho té repetit');assert.deepEqual(await noms(B),vol,'el mòbil B no té tot o ho té repetit');
  assert.deepEqual(await Promise.all([A,B].map(p=>p.evaluate(()=>NUVOL.pendents()))),[0,0]);assert.deepEqual([...A.errs,...B.errs],[]);ok(`dos mòbils amb la xarxa malament (${n.perdudes} crides perdudes, ${n.senseResposta} sense resposta, ${n.be} bones): 16 fitxes a cada mòbil, cap perduda ni repetida`);
  // Nedadora: amb mala xarxa veu el que ja tenia, i els exercicis es poden obrir.
  const N=await entra('ona@example.com','nedadors/');await N.waitForSelector('#appView:not([hidden])',{timeout:30000});await N.waitForFunction(()=>localStorage.getItem('cne-ned-fitxa'),null,{timeout:20000});/* la còpia ja és al mòbil: abans s'esperaven 600 ms a ulls, i amb la màquina carregada no hi era */mala=true;await N.reload();await N.waitForSelector('#appView:not([hidden])',{timeout:30000});
  await N.waitForSelector('#exNed .carta',{state:'attached',timeout:20000});for(let i=0;i<4&&await N.locator('dialog[open]').count();i++)await N.keyboard.press('Escape');await N.evaluate(()=>document.querySelector('nav [data-v="videos"]').click());await N.locator('.carta:visible').first().click();await N.waitForSelector('#fx[open]');assert.match(await N.textContent('#fx'),/Què estic aprenent/);assert.deepEqual(N.errs,[]);
  await N.keyboard.press('Escape');await N.context().setOffline(true);await N.waitForTimeout(300);assert(await N.locator('#appView').isVisible());assert.match(await N.locator('#cat').textContent(),/Infantil/,'ha perdut la categoria');ok('nedadora: amb mala xarxa entra, veu la seva fitxa i obre els exercicis; si es talla, no surt del compte');
  // Primera vegada en aquest mòbil, sense còpia: les dues primeres lectures es perden. No l'ha de fer fora del compte; ho torna a demanar i entra.
  {const u=xarxa.atén,c={};mala=false;xarxa.atén=async t=>{const k=/"my_profile"/.test(t)?'perfil':/"profiles"/.test(t)?'compte':'';if(k&&(c[k]=(c[k]||0)+1)<=2)return{data:null,error:{message:'Failed to fetch'}};return u(t)};
   const P=await entra('ona@example.com','nedadors/');await P.waitForSelector('#appView:not([hidden])',{timeout:20000});await P.waitForFunction(()=>/Infantil/.test(document.getElementById('cat').textContent),null,{timeout:20000});assert(c.compte>=3&&c.perfil>=3,JSON.stringify(c));assert.deepEqual(P.errs,[]);xarxa.atén=u;ok('primera entrada amb la xarxa malament: insisteix i entra, sense tornar a demanar el compte')}
  // Si el perfil no arriba mai i el mòbil no en té còpia, no se sap l'edat: es veuen només els exercicis dels més petits. Amb còpia, la seva categoria.
  await srv.usuari(H+'a2','MAR','mar@example.com','nedador','Mar Inventada','mar-i');
  let tall=true;mala=false;const ant=xarxa.atén,prv=async t=>tall&&/my_profile|coach_sync/.test(t)?{data:null,error:{message:'Failed to fetch'}}:ant(t);xarxa.atén=prv;
  const M=await entra('mar@example.com','nedadors/');await M.waitForSelector('#exNed .carta',{state:'attached',timeout:20000});assert(await M.locator('#exNed [data-ex]').count()>5);
  const grans=p=>p.evaluate(()=>{const l=EX_FITXES;return[...document.querySelectorAll('#exNed [data-ex]')].map(x=>l.find(f=>f.id===x.dataset.ex)).filter(f=>f&&!f.petits).map(f=>f.id)});
  assert.deepEqual(await grans(M),[],'sense saber l\'edat, surten exercicis de grans');ok('sense perfil ni còpia, no surt cap exercici que no sigui per als més petits');
  console.log('xarxa: proves correctes')
 }catch(e){console.error('HA FALLAT',e,n);process.exitCode=1}finally{await b.close();srv.para()}})();
