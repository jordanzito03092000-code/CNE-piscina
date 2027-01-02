'use strict';
// ——— Dades privades del club: resultats, sèries, PDF de sèries i preferències dels nedadors ———
// Porten noms de menors: només són a Supabase i cal el compte d'entrenador (Ajustos).
// Aquest mòbil en guarda l'última còpia perquè l'app funcioni sense connexió; «Desconnecta» l'esborra.
const PRIVAT=(()=>{
 const K='cne-privat-v1',CN='cne-privat-pdf';
 let d=BOVEDA.get(K)||{};
 const desa=()=>{if(!BOVEDA.set(K,d))console.warn('No s’han pogut desar els resultats al mòbil')};
 // El client de Supabase es carrega després que aquest fitxer.
 const llest=new Promise(ok=>document.readyState==='complete'?ok():addEventListener('load',()=>ok(),{once:true}));
 const connectat=()=>BOVEDA.obert();
 async function client(){await llest;if(!nsState().on||!BOVEDA.obert())return null;const sb=await nsGet();const{data:{session}}=await sb.auth.getSession();return session?sb:null}
 // Resultats i sèries que han canviat. club_pull (acces.sql) només torna els nedadors que porta aquest entrenador.
 async function dadesClub(sb){const r=await sb.rpc('club_pull',{p_have:d.at||{}});if(!r.error||r.error.code!=='PGRST202')return r;
  const v=await sb.from('club_data').select('id,updated_at').in('id',['resultats','series']);if(v.error)return v;
  const ids=v.data.filter(x=>d.at?.[x.id]!==x.updated_at).map(x=>x.id);return ids.length?sb.from('club_data').select('id,data,updated_at').in('id',ids):{data:[]}}
 // L'accés es comprova al servidor cada vegada. Per esborrar-ho tot calen dues respostes clares: el compte és vàlid o ja no existeix, i no és d'entrenador.
 async function comprovaAcces(sb){const u=await sb.auth.getUser();
  if(u.error){if(u.error.code==='user_not_found'||u.error.code==='user_banned'){await BOVEDA.revoca();return false}throw u.error}
  if(u.data.user.id!==BOVEDA.compte())return false;
  const r=await sb.from('profiles').select('role').eq('id',u.data.user.id).maybeSingle();if(r.error)throw r.error;
  if(r.data?.role!=='entrenador'){await BOVEDA.revoca();return false}BOVEDA.confirma();return true}
 // Si a un entrenador se li treu un grup, el servidor ja no li dona res d'aquells nedadors. Aquí se'n treuen també les còpies del mòbil.
 async function ajustaAcces(sb){const r=await sb.rpc('access_mine');if(r.error){if(r.error.code==='PGRST202')return;throw r.error}
  const a=r.data,sig=JSON.stringify(a);if(sig===d.acc)return;
  if(!a.tot){const n=NUVOL.nomes(a.qui);window.assistNomes?.(a.grups);window.planNomes?.(a.grups);if(n)toast(`Ja no portes ${n===1?'un nedador':n+' nedadors'}. S’han tret les seves dades d’aquest mòbil.`)}
  if(d.acc||!a.tot)d.at={};d.acc=sig;desa()}
 // Torna 'entra' (cal el compte), 'nou' o 'igual'. Si no hi ha connexió, falla.
 async function actualitza(){
  const sb=await client();if(!sb)return 'entra';if(!await comprovaAcces(sb))return 'entra';await ajustaAcces(sb);
  const[v,p,g,q,cl]=await Promise.all([dadesClub(sb),sb.from('event_prefs').select('*'),sb.from('goals').select('user_id,event,time'),sb.from('profiles').select('id,swimmer_id').eq('role','nedador'),sb.rpc('calendari_veu')]);if(v.error)throw v.error;
  let nou=false;for(const x of v.data){d[x.id]=x.data;(d.at=d.at||{})[x.id]=x.updated_at;nou=true}
  if(!p.error&&JSON.stringify(p.data)!==JSON.stringify(d.prefs||[])){d.prefs=p.data;nou=true}
  if(!cl.error&&JSON.stringify(cl.data)!==JSON.stringify(d.cal||{})){d.cal=cl.data;nou=true}
  // Objectius que s'han posat els nedadors a CNE Nedadors, per a Classificacions.
  if(!g.error&&!q.error){const m=new Map(q.data.map(x=>[x.id,x.swimmer_id])),l=g.data.filter(x=>m.get(x.user_id)).map(x=>({k:m.get(x.user_id),ev:x.event,t:+x.time}));if(JSON.stringify(l)!==JSON.stringify(d.objectius||[])){d.objectius=l;nou=true}}
  if(!connectat())return 'entra';
  if(nou)desa();return nou?'nou':'igual'}
 // Bloquejat per temps: quan torna la connexió i el servidor confirma el compte i el rol, s'obre sol. Si ja no és d'entrenador, comprovaAcces ho esborra tot.
 async function reobre(){if(BOVEDA.motiu!=='caducat'||!navigator.onLine)return;try{await llest;const sb=await nsGet(),{data:{session}}=await sb.auth.getSession();if(session&&await comprovaAcces(sb))location.reload()}catch(e){console.warn(e)}}
 if(BOVEDA.motiu==='caducat'){addEventListener('online',reobre);document.addEventListener('visibilitychange',()=>{if(!document.hidden)reobre()});reobre()}
 async function pdf(file){const name=String(file).split('/').pop(),clau='/privat/'+encodeURIComponent(name)+'?h='+(d.series?.docs.find(x=>x.file===file)?.hash||'');let c=null;
  try{c=await caches.open(CN);const r=await c.match(clau);if(r)return r.blob()}catch{}
  const sb=await client();if(!sb)return null;const{data,error}=await sb.storage.from('series').download(name);if(error)return null;
  try{for(const k of await c.keys())if(new URL(k.url).pathname===clau.split('?')[0])await c.delete(k);await c.put(clau,new Response(data,{headers:{'content-type':'application/pdf'}}))}catch{}
  return data}
 // Preferències que ha marcat el nedador per a una competició: {'100|Lliure':'v'|'i'|'n'}
 const prefs=(ev,key)=>d.prefs?.find(x=>x.ev===ev&&x.swimmer_key===key)?.prefs||{};
 // Les que la família encara no ha tornat a mirar des que va canviar el programa. L'entrenador ho ha de saber abans de comptar-hi.
 const pendents=(ev,key)=>{const c=d.cal?.[ev],x=d.prefs?.find(x=>x.ev===ev&&x.swimmer_key===key);return c&&x?Object.keys(x.prefs).filter(k=>!c.proves.includes(k)||(x.revs?.[k]?.v??1)<c.versio):[]};
 const OBJ={Lliure:'lliures',Esquena:'esquena','Braça':'braça',Papallona:'papallona',Estils:'estils'};
 const objectiu=(key,dist,st,pool)=>d.objectius?.find(x=>x.k===key&&x.ev===`${dist} ${OBJ[st]||st}${String(pool).startsWith('50')?' (P50)':''}`)?.t||null;
 return{actualitza,pdf,prefs,pendents,objectiu,connectat,get acces(){return d.acc?JSON.parse(d.acc):null},get resultats(){return d.resultats},get preferencies(){return d.prefs||[]},get series(){return d.series}}})();
const prefKey=ev=>ev.dist+'|'+(ev.stroke||ev.name);
