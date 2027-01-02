// Decideix si el commit provat es pot publicar. No publica res. Ho crida .github/workflows/publica.yml; proves: test-porta.cjs.
const DADES=new Set(['fan-data.js','fan-estat.js','inscripcions.ics','minimes-estat.js']);
// fitxers: el que canvia respecte al que hi ha publicat; null si no se sap.
function decideix({font,fitxers,controls,revisors}){
 if(font!=='workflow')return{tipus:'res',nota:'GitHub Pages publica directament des de la branca: cap prova ni autorització ho pot aturar. Canvia-ho a Settings → Pages → Source: GitHub Actions.'};
 if(fitxers&&!fitxers.length)return{tipus:'res',nota:'Ja és el que hi ha publicat.'};
 if(fitxers&&fitxers.every(f=>DADES.has(f)))return{tipus:'dades',nota:'Només dades de la FAN i de les normatives.'};
 const p=controls.filter(c=>c.critic&&c.estat!=='fet');
 if(p.length)return{error:'Controls crítics pendents: '+p.map(c=>c.que).join(' · ')};
 if(!(revisors>0))return{error:'L’entorn «autoritzacio» no té cap revisor obligatori. Sense això ningú no autoritza la publicació.'};
 return{tipus:'codi',nota:'Hi ha canvis de codi: espera l’autorització de l’entrenador responsable.'}}
module.exports={decideix,DADES};
if(require.main===module){const{execFileSync}=require('child_process'),fs=require('fs'),e=process.env;let f=null;
 if(/^[0-9a-f]{40}$/.test(e.PUBLICAT||''))try{f=execFileSync('git',['diff','--name-only',e.PUBLICAT,'HEAD'],{encoding:'utf8'}).split('\n').filter(Boolean)}catch{}
 const r=decideix({font:e.FONT,fitxers:f,controls:JSON.parse(fs.readFileSync('controls.json','utf8')),revisors:+e.REVISORS||0});
 if(r.error){console.log('::error::'+r.error);process.exit(1)}console.log('::notice::'+r.nota);if(e.GITHUB_OUTPUT)fs.appendFileSync(e.GITHUB_OUTPUT,`tipus=${r.tipus}\n`)}
