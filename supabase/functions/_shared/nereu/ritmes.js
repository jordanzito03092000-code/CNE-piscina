// Fórmules de ritmes del CNE, compartides entre l'app (CNE Piscina) i el servidor de Nereu.
// Còpia exacta del bloc «Ritmes» d'app.js (de WA_BASE a zoneF). No les canviïs només aquí:
// la prova test-ritmes-shared.cjs comprova que donen els mateixos temps que l'app.
(function(root){
'use strict';
const WA_BASE={
 '25 m':{Home:{'50 Lliure':19.90,'100 Lliure':44.84,'200 Lliure':98.61,'400 Lliure':212.25,'800 Lliure':440.46,'1500 Lliure':846.88,'50 Esquena':22.11,'100 Esquena':48.16,'200 Esquena':105.12,'50 Braça':24.95,'100 Braça':55.28,'200 Braça':119.52,'50 Papallona':21.32,'100 Papallona':47.68,'200 Papallona':106.85,'100 Estils':49.28,'200 Estils':108.88,'400 Estils':234.81},
  Dona:{'50 Lliure':22.83,'100 Lliure':49.93,'200 Lliure':109.36,'400 Lliure':230.25,'800 Lliure':474.00,'1500 Lliure':908.24,'50 Esquena':25.23,'100 Esquena':54.02,'200 Esquena':117.33,'50 Braça':28.37,'100 Braça':62.36,'200 Braça':132.50,'50 Papallona':23.72,'100 Papallona':52.71,'200 Papallona':119.32,'100 Estils':55.11,'200 Estils':121.63,'400 Estils':255.48}},
 '50 m':{Home:{'50 Lliure':20.91,'100 Lliure':46.40,'200 Lliure':102.00,'400 Lliure':219.96,'800 Lliure':452.12,'1500 Lliure':870.67,'50 Esquena':23.55,'100 Esquena':51.60,'200 Esquena':111.92,'50 Braça':25.95,'100 Braça':56.88,'200 Braça':125.48,'50 Papallona':22.27,'100 Papallona':49.45,'200 Papallona':110.34,'200 Estils':112.69,'400 Estils':242.50},
  Dona:{'50 Lliure':23.61,'100 Lliure':51.71,'200 Lliure':112.23,'400 Lliure':234.18,'800 Lliure':484.12,'1500 Lliure':920.48,'50 Esquena':26.86,'100 Esquena':57.13,'200 Esquena':123.14,'50 Braça':29.16,'100 Braça':64.13,'200 Braça':137.55,'50 Papallona':24.43,'100 Papallona':54.60,'200 Papallona':121.81,'200 Estils':125.70,'400 Estils':263.65}}
};
const WA_CURVES={};
function waCurve(pool,stroke){const k=pool+'|'+stroke;if(WA_CURVES[k])return WA_CURVES[k];const B=WA_BASE[pool]||WA_BASE['25 m'];
 const pts=Object.keys(B.Home).filter(e=>e.endsWith(' '+stroke)&&B.Dona[e]).map(e=>{const d=Number(e.split(' ')[0]);return [Math.log(d),(Math.log(B.Home[e])+Math.log(B.Dona[e]))/2]}).sort((a,b)=>a[0]-b[0]);
 // Per sota de 50 m el rècord porta l'avantatge de la sortida de blocs: hi fem servir proporció directa (25 = 50 ÷ 2).
 if(stroke==='Lliure'&&pts.length)pts.unshift([Math.log(10),pts[0][1]-Math.log(5)]);
 return WA_CURVES[k]=pts}
function interp(pts,x){const n=pts.length;let i=0;if(x<=pts[0][0])i=0;else if(x>=pts[n-1][0])i=n-2;else while(pts[i+1][0]<x)i++;const [x0,y0]=pts[i],[x1,y1]=pts[i+1];return y0+(y1-y0)*(x-x0)/(x1-x0)}
function logTime(pool,stroke,d){const x=Math.log(d),free=waCurve(pool,'Lliure'),pts=waCurve(pool,stroke);if(stroke==='Lliure'||pts.length<2)return interp(free,x);
 const lo=pts[0][0],hi=pts[pts.length-1][0];if(x>=lo&&x<=hi)return interp(pts,x);const e=x<lo?lo:hi;return interp(pts,e)+interp(free,x)-interp(free,e)}
// Exponent k de cada tram per categoria i estil (T2 = T1 × (D2/D1)^k), calculat amb el rànquing per edats de la
// Federació Catalana de Natació, piscina de 25 m, temporada 2022/23 (competicions.natacio.cat): mediana del k individual de cada
// nedador que té marca a les dues distàncies del tram. Clau = distància curta del tram (50 = 50-100, 100 = 100-200... 800 = 800-1500).
// Només hi ha trams amb 30 nedadors o més. Si falta un tram: k del crol de la mateixa categoria; si tampoc n'hi ha, el de World Aquatics.
const FCN_K={"Absolut":{"Braça":{"50":1.1084,"100":1.1186},"Esquena":{"50":1.0774,"100":1.1132},"Estils":{"100":1.1139,"200":1.0916},"Lliure":{"50":1.1142,"100":1.1178,"200":1.081,"400":1.0511,"800":1.0238},"Papallona":{"50":1.1521,"100":1.1528}},"Aleví":{"Braça":{"50":1.1023,"100":1.0744},"Esquena":{"50":1.0759,"100":1.0678},"Estils":{"100":1.1026,"200":1.0744},"Lliure":{"50":1.1352,"100":1.1136,"200":1.0771,"400":1.0451,"800":1.0118},"Papallona":{"50":1.1925,"100":1.1307}},"Benjamí":{"Braça":{"50":1.1004,"100":1.0638},"Esquena":{"50":1.0813,"100":1.1166},"Estils":{"100":1.1046,"200":1.058},"Lliure":{"50":1.1879,"100":1.0891,"200":1.0853,"400":1.0262},"Papallona":{"50":1.1752,"100":1.1195}},"Infantil":{"Braça":{"50":1.114,"100":1.1027},"Esquena":{"50":1.0812,"100":1.1013},"Estils":{"100":1.1048,"200":1.0983},"Lliure":{"50":1.1311,"100":1.1327,"200":1.0908,"400":1.0609,"800":1.0159},"Papallona":{"50":1.1868,"100":1.1773}},"Júnior":{"Braça":{"50":1.1123,"100":1.1226},"Esquena":{"50":1.0824,"100":1.115},"Estils":{"100":1.113,"200":1.1064},"Lliure":{"50":1.1214,"100":1.1312,"200":1.0878,"400":1.0549,"800":1.019},"Papallona":{"50":1.1628,"100":1.1731}}};
const PACE_CATS=[['Benjamí','Benjamí'],['Aleví','Aleví'],['Infantil','Infantil'],['Júnior','Júnior'],['Absolut','Absolut']];
const catOfGroup=g=>/prebenj|benj/i.test(g||'')?'Benjamí':/alev/i.test(g||'')?'Aleví':/infan/i.test(g||'')?'Infantil':/j[uú]nior/i.test(g||'')?'Júnior':/absol|m[aà]ster/i.test(g||'')?'Absolut':'';
const SEG=[50,100,200,400,800,1500];
const waK=(pool,stroke,a,b)=>(logTime(pool,stroke,b)-logTime(pool,stroke,a))/Math.log(b/a);
function segK(pool,stroke,cat,i){const a=SEG[i],t=FCN_K[cat]||{};return t[stroke]?.[a]??t.Lliure?.[a]??waK(pool,stroke,a,SEG[i+1])}
// Logaritme del temps relatiu al 50: per sota de 50 m, proporcional (k = 1); per sobre de 1500, es continua amb el k de 800-1500.
function catLogT(pool,stroke,cat,d){const x=Math.log(d),L=SEG.map(Math.log);if(x<=L[0])return x-L[0];let y=0;
 for(let i=0;i<SEG.length-1;i++){const lo=L[i],hi=i===SEG.length-2?Infinity:L[i+1];if(x<=lo)break;y+=segK(pool,stroke,cat,i)*(Math.min(x,hi)-lo)}return y}
const distRatio=(pool,stroke,d,dref,cat='Absolut')=>Math.exp(catLogT(pool,stroke,cat,d)-catLogT(pool,stroke,cat,dref));
// Exponent equivalent (per explicar-ho): T2 = T1 × (D2/D1)^k
const localExp=(pool,stroke,d1,d2)=>(logTime(pool,stroke,d2)-logTime(pool,stroke,d1))/Math.log(d2/d1);
const ZONES=[['AEL','AEL',.75,'Aeròbic lleuger'],['AEM','AEM',.825,'Aeròbic mitjà'],['AEI','AEI',.85,'Aeròbic intens'],['VO2','VO₂',.95,'VO₂max'],['RP','RP',1,'Ritme de prova']];
const zoneF=z=>(ZONES.find(x=>x[0]===z)||[])[2]||0;
// Temps de sèrie = temps de referència × R(distància ÷ distància de referència) ÷ factor de zona.
const paceFor=(ref,dist,zone,pool='25 m',stroke='Lliure',cat='Absolut')=>ref&&ref.t>0&&zoneF(zone)?ref.t*distRatio(pool,stroke,dist,ref.d,cat)/zoneF(zone):NaN;
const api={WA_BASE,FCN_K,PACE_CATS,SEG,ZONES,catOfGroup,logTime,distRatio,localExp,zoneF,paceFor};
if(typeof module==='object'&&module.exports)module.exports=api;else root.CNE_RITMES=api;
})(typeof globalThis!=='undefined'?globalThis:this);
