// Substitueix lib/supabase.js a les proves: mateixa interfície, però parla amb el Postgres local (servidor.cjs) amb els permisos de debò.
window.supabase={createClient(url,key,o={}){
 const K=o.auth?.storageKey||'sb-proves-auth-token',ls=localStorage,cbs=[],get=()=>{try{return JSON.parse(ls.getItem(K))}catch{return null}};
 const xarxa=()=>{if(!navigator.onLine)throw Object.assign(new TypeError('Failed to fetch'),{})};
 const crida=async q=>{try{xarxa();return JSON.parse(await window.__sb(JSON.stringify({...q,ses:get()?.access_token||null})))}catch(e){return{data:null,error:{message:e.message}}}};
 const from=t=>{const q={t,op:'select',cols:'*',f:[],ord:[]},b={select(c='*',x){if(q.op==='select'){q.cols=c;Object.assign(q,x)}else q.ret=c;return b},order(c,x){q.ord.push([c,x?.ascending!==false]);return b},limit(n){q.lim=n;return b},maybeSingle(){q.un=1;return b},single(){q.un=2;return b},
   insert(v){q.op='insert';q.v=v;return b},upsert(v,x){q.op='upsert';q.v=v;q.oc=x?.onConflict;return b},update(v){q.op='update';q.v=v;return b},delete(){q.op='delete';return b},then(a,z){return crida({q}).then(a,z)}};
  for(const f of ['eq','neq','gte','lte','gt','lt','in','is','not'])b[f]=(c,v,w)=>{q.f.push([f,c,v,w]);return b};return b};
 const surt=ev=>{ls.removeItem(K);cbs.forEach(f=>setTimeout(()=>f(ev,null)))};
 return{from,rpc:(fn,a={})=>{const p=crida({rpc:fn,a});p.maybeSingle=()=>p;return p},storage:{from:()=>({download:async()=>({data:null,error:{message:'no'}}),createSignedUrl:async()=>({data:null,error:{message:'no'}})})},
  auth:{async signInWithPassword(x){const r=await crida({login:x});if(r.error)return{data:{},error:r.error};ls.setItem(K,JSON.stringify(r.data));return{data:{user:r.data.user,session:r.data},error:null}},
   async signUp(x){const r=await crida({alta:x});if(r.error)return{data:{},error:r.error};ls.setItem(K,JSON.stringify(r.data));return{data:{session:r.data},error:null}},
   async getSession(){const s=get();if(s&&navigator.onLine){const r=await crida({viu:1});if(!r.error&&!r.data){surt('SIGNED_OUT');return{data:{session:null},error:null}}}return{data:{session:get()},error:null}},
   async getUser(){const r=await crida({qui:1});return r.error?{data:{user:null},error:r.error}:{data:{user:r.data},error:null}},
   async signOut(){try{await crida({surt:1})}catch{}surt('SIGNED_OUT');return{error:null}},onAuthStateChange(f){cbs.push(f);return{data:{subscription:{unsubscribe(){}}}}}}}}};
