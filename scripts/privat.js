#!/usr/bin/env node
// Dades amb noms de nedadors (resultats, sèries i PDF marcats): viuen a Supabase, mai al repositori ni a la web.
// Ús (només dins de GitHub Actions): node scripts/privat.js baixa  →  els scripts llegeixen i escriuen .privat/  →  node scripts/privat.js puja
// La funció fan-import accepta la crida perquè GitHub la signa (id-token), sense cap contrasenya desada.
'use strict';
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),DIR=process.env.CNE_PRIVAT||path.join(ROOT,'.privat'),PDF=path.join(DIR,'series');
global.window=global.window||{};require('../nedadors/config.js');
const FN=process.env.CNE_FN||window.CNE_SB.url+'/functions/v1/fan-import';
const f=n=>path.join(DIR,n+'.json'),readJ=n=>{try{return JSON.parse(fs.readFileSync(f(n),'utf8'))}catch{return null}};
async function token(){
  if(process.env.CNE_TOKEN)return process.env.CNE_TOKEN;
  const u=process.env.ACTIONS_ID_TOKEN_REQUEST_URL;if(!u)throw new Error('Només funciona dins de GitHub Actions');
  const r=await fetch(u+'&audience=cne-fan-import',{headers:{authorization:'Bearer '+process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}});if(!r.ok)throw new Error('id-token '+r.status);return (await r.json()).value}
async function call(method,q,body,type){
  for(let i=0;;i++){const r=await fetch(FN+q,{method,headers:{authorization:'Bearer '+await token(),...(type?{'content-type':type}:{})},body}).catch(e=>({ok:false,status:e.message,text:async()=>''}));
    if(r.ok)return r.json();const t=await r.text();if(i>=2||r.status>=400&&r.status<500)throw new Error(`fan-import ${method} ${r.status} ${t.slice(0,200)}`);await new Promise(k=>setTimeout(k,4000*(i+1)))}}
async function main(){
  const que=process.argv[2];
  if(que==='baixa'){
    const d=await call('GET','');fs.mkdirSync(PDF,{recursive:true});
    for(const n of ['resultats','series','baixes'])if(d[n])fs.writeFileSync(f(n),JSON.stringify(d[n]));
    // Primera vegada: parteix dels fitxers que fins ara eren públics.
    const js=(n,k)=>{try{const s=fs.readFileSync(path.join(ROOT,n),'utf8');fs.writeFileSync(f(k),s.slice(s.indexOf('{'),s.lastIndexOf('}')+1))}catch{}};
    if(!d.resultats)js('resultats-data.js','resultats');if(!d.series)js('series-data.js','series');
    if(!d.baixes)try{fs.writeFileSync(f('baixes'),JSON.stringify(require('./baixes.js')))}catch{}
    fs.writeFileSync(f('fitxers'),JSON.stringify(d.files||[]));
    console.log(`Baixat: ${d.resultats?.marks?.length||0} marques i ${d.files?.length||0} PDF desats.`);
  }else if(que==='puja'){
    const series=readJ('series'),nous=fs.existsSync(PDF)?fs.readdirSync(PDF):[];
    for(const n of nous)await call('PUT','?file='+encodeURIComponent(n),fs.readFileSync(path.join(PDF,n)),'application/pdf');
    const r=await call('POST','',JSON.stringify({resultats:readJ('resultats'),series,baixes:readJ('baixes')}),'application/json');
    console.log(`Pujat: ${r.desat} conjunts i ${nous.length} PDF nous.`);
  }else throw new Error('Ús: privat.js baixa | puja');
}
main().catch(e=>{console.error(e.message);process.exit(1)});
