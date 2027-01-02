// Edat i mala connexió: si no arriba la fitxa, no surten exercicis per a més grans. Nedadors inventats.
const assert=require('assert'),{engega,mobil,chromium}=require('./servidor.cjs'),H='00000000-0000-0000-0000-0000000000',ok=t=>console.log('  ✓ '+t);
(async()=>{const srv=await engega(),b=await chromium.launch();
 try{
  await srv.usuari(H+'f1','COORD','coord@example.com','entrenador','Coordinadora');await srv.usuari(H+'a1','ONA','ona@example.com','nedador','Ona Fictícia','ona-f');
  await srv.sql(`insert into public.club_data(id,data) values('resultats',${srv.lit({checked:'2026-12-28',pool:'25 m',comps:[],swimmers:[{id:'ona-f',name:'Ona Fictícia',year:2012,sex:'F'}],marks:[],ranks:{season:'2026-27',list:[]},gone:[]})}),('series','{"docs":[]}')`);
  let tall=true;const bo=srv.atén,atén=async t=>tall&&/my_profile|coach_sync/.test(t)?{data:null,error:{message:'Failed to fetch'}}:bo(t);
  const c=await mobil(b,{...srv,atén}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(srv.url+'manifest.webmanifest');const ses=await bo(JSON.stringify({login:{email:'ona@example.com',password:'contrasenya1'}}));
  await p.evaluate(s=>{localStorage.setItem('sb-proves-auth-token',JSON.stringify(s));localStorage.setItem('cne-ned-intro-'+s.user.id,'1')},ses.data);
  const obre=async()=>{await p.goto(srv.url+'nedadors/');await p.waitForSelector('#exNed .carta',{state:'attached',timeout:20000});await p.waitForTimeout(800);return p.evaluate(()=>{const v=[...new Set([...document.querySelectorAll('#exNed [data-ex]')].map(x=>x.dataset.ex))];return{n:v.length,grans:EX_FITXES.filter(f=>v.includes(f.id)&&!f.petits).length,cat:document.querySelector('#cat').textContent}})};
  let r=await obre();assert(r.n>5);assert.equal(r.grans,0,'sense saber l\'edat, surten exercicis de grans');ok('sense fitxa ni còpia, només els exercicis per als més petits');
  tall=false;r=await obre();assert(r.grans>0);assert.match(r.cat,/Infantil/);ok('amb la fitxa, els de la seva categoria');
  // La còpia es desa al final de la càrrega: abans de tallar la connexió cal que hi sigui.
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('cne-ned-fitxa'))?.prof,null,{timeout:20000});
  tall=true;r=await obre();assert(r.grans>0);assert.match(r.cat,/Infantil/);ok('si després falla, val la còpia del mateix compte');
  assert.deepEqual(errs,[]);console.log('edat: proves correctes')
 }catch(e){console.error('HA FALLAT',e);process.exitCode=1}finally{await b.close();srv.para()}})();
