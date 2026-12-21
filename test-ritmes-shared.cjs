// Comprova que shared/ritmes.js dona exactament els mateixos temps que el bloc de ritmes d'app.js.
// Ús: node test-ritmes-shared.cjs
const fs=require('fs'),vm=require('vm'),path=require('path');
const shared=require('./shared/ritmes.js');
const src=fs.readFileSync(path.join(__dirname,'app.js'),'utf8').split('\n');
const s=src.findIndex(l=>l.startsWith('const WA_BASE')),e=src.findIndex(l=>l.startsWith('const zoneF'));
if(s<0||e<0)throw new Error("No trobo el bloc de ritmes a app.js");
const ctx={};vm.createContext(ctx);
vm.runInContext(src.slice(s,e+1).join('\n')+'\n;this.distRatio=distRatio;this.zoneF=zoneF;this.logTime=logTime;',ctx);
let n=0,bad=0;
for(const pool of ['25 m','50 m'])for(const stroke of ['Lliure','Esquena','Braça','Papallona','Estils'])
 for(const cat of ['Benjamí','Aleví','Infantil','Júnior','Absolut'])for(const dref of [50,100,200,400])
  for(const d of [25,50,75,100,150,200,300,400,500,800,1000,1500])for(const z of ['AEL','AEM','AEI','VO2','RP']){
   const t=dref*0.65;const a=t*ctx.distRatio(pool,stroke,d,dref,cat)/ctx.zoneF(z);const b=shared.paceFor({t,d:dref},d,z,pool,stroke,cat);
   n++;if(!(Math.abs(a-b)<1e-9)){bad++;if(bad<5)console.log('DIFERENT',pool,stroke,cat,dref,d,z,a,b)}}
console.log(bad?`✗ ${bad} de ${n} càlculs no coincideixen`:`✓ ${n} càlculs idèntics a app.js`);process.exit(bad?1:0);
