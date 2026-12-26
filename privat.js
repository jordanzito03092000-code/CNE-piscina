'use strict';
// ——— Dades privades del club: resultats, sèries, PDF de sèries i preferències dels nedadors ———
// Porten noms de menors: només són a Supabase i calen el compte d'entrenador (Ajustos → App dels nedadors).
// Aquest mòbil en guarda l'última còpia perquè l'app funcioni sense connexió; «Desconnecta» l'esborra.
const PRIVAT=(()=>{
 const K='cne-privat-v1',CN='cne-privat-pdf';
 let d={};try{d=JSON.parse(localStorage.getItem(K))||{}}catch{}
 const desa=()=>{try{localStorage.setItem(K,JSON.stringify(d))}catch(e){console.warn('No s’han pogut desar els resultats al mòbil',e)}};
 // El client de Supabase es carrega després que aquest fitxer.
 const llest=new Promise(ok=>document.readyState==='complete'?ok():addEventListener('load',()=>ok(),{once:true}));
 const connectat=()=>{try{return !!JSON.parse(localStorage.getItem('cne-nedadors-sync'))?.on}catch{return false}};
 async function client(){await llest;if(!nsState().on)return null;const sb=await nsGet();const{data:{session}}=await sb.auth.getSession();return session?sb:null}
 // Torna 'entra' (cal el compte), 'nou' o 'igual'. Si no hi ha connexió, falla.
 async function actualitza(){
  const sb=await client();if(!sb)return 'entra';
  const[v,p,g,q]=await Promise.all([sb.from('club_data').select('id,updated_at').in('id',['resultats','series']),sb.from('event_prefs').select('swimmer_key,ev,prefs'),sb.from('goals').select('user_id,event,time'),sb.from('profiles').select('id,swimmer_id').eq('role','nedador')]);if(v.error)throw v.error;
  let nou=false;const ids=v.data.filter(x=>d.at?.[x.id]!==x.updated_at).map(x=>x.id);
  if(ids.length){const r=await sb.from('club_data').select('id,data,updated_at').in('id',ids);if(r.error)throw r.error;
   for(const x of r.data){d[x.id]=x.data;(d.at=d.at||{})[x.id]=x.updated_at}nou=true}
  if(!p.error&&JSON.stringify(p.data)!==JSON.stringify(d.prefs||[])){d.prefs=p.data;nou=true}
  // Objectius que s'han posat els nedadors a CNE Nedadors, per a Classificacions.
  if(!g.error&&!q.error){const m=new Map(q.data.map(x=>[x.id,x.swimmer_id])),l=g.data.filter(x=>m.get(x.user_id)).map(x=>({k:m.get(x.user_id),ev:x.event,t:+x.time}));if(JSON.stringify(l)!==JSON.stringify(d.objectius||[])){d.objectius=l;nou=true}}
  if(!connectat())return 'entra';
  if(nou)desa();return nou?'nou':'igual'}
 async function pdf(file){const name=String(file).split('/').pop(),clau='/privat/'+encodeURIComponent(name)+'?h='+(d.series?.docs.find(x=>x.file===file)?.hash||'');let c=null;
  try{c=await caches.open(CN);const r=await c.match(clau);if(r)return r.blob()}catch{}
  const sb=await client();if(!sb)return null;const{data,error}=await sb.storage.from('series').download(name);if(error)return null;
  try{for(const k of await c.keys())if(new URL(k.url).pathname===clau.split('?')[0])await c.delete(k);await c.put(clau,new Response(data,{headers:{'content-type':'application/pdf'}}))}catch{}
  return data}
 function oblida(){d={};try{localStorage.removeItem(K);caches.delete(CN)}catch{}}
 // Preferències que ha marcat el nedador per a una competició: {'100|Lliure':'v'|'i'|'n'}
 const prefs=(ev,key)=>d.prefs?.find(x=>x.ev===ev&&x.swimmer_key===key)?.prefs||{};
 const OBJ={Lliure:'lliures',Esquena:'esquena','Braça':'braça',Papallona:'papallona',Estils:'estils'};
 const objectiu=(key,dist,st,pool)=>d.objectius?.find(x=>x.k===key&&x.ev===`${dist} ${OBJ[st]||st}${String(pool).startsWith('50')?' (P50)':''}`)?.t||null;
 return{actualitza,pdf,oblida,prefs,objectiu,connectat,get resultats(){return d.resultats},get preferencies(){return d.prefs||[]},get series(){return d.series}}})();
const prefKey=ev=>ev.dist+'|'+(ev.stroke||ev.name);
