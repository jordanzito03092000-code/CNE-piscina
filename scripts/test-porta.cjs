// Cap publicació amb controls crítics pendents ni sense revisor. node scripts/test-porta.cjs
const as=require('assert'),{decideix:d}=require('./porta.cjs'),ok=[{critic:true,estat:'fet',que:'a'},{critic:false,estat:'pendent',que:'b'}],b={font:'workflow',controls:ok,revisors:1};
as.equal(d({...b,fitxers:['fan-data.js','minimes-estat.js']}).tipus,'dades');as.equal(d({...b,fitxers:['fan-data.js','app.js']}).tipus,'codi');as.equal(d({...b,fitxers:null}).tipus,'codi','si no se sap què hi ha publicat, cal autorització');as.equal(d({...b,fitxers:[]}).tipus,'res');
as(d({...b,fitxers:['app.js'],controls:[{critic:true,estat:'pendent',que:'SQL'}]}).error.includes('SQL'));as(d({...b,fitxers:['app.js'],revisors:0}).error);as.equal(d({...b,font:'legacy',fitxers:['app.js']}).tipus,'res');
for(const c of require('../controls.json'))as(c.id&&c.que&&c.qui&&typeof c.critic==='boolean'&&['fet','pendent'].includes(c.estat),JSON.stringify(c));
// El workflow publica el commit provat, i la publicació depèn de les tres coses.
const y=require('fs').readFileSync(__dirname+'/../.github/workflows/publica.yml','utf8'),p=y.slice(y.indexOf('\n  publica:'));as(/needs: \[proves, porta, autoritza\]/.test(p)&&/ref: \$\{\{ needs\.proves\.outputs\.sha \}\}/.test(p)&&!/ref: main/.test(y));
console.log('OK porta de publicació');
