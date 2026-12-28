// Estadístiques d'una sèrie (mateixes per a CNE Piscina i Nereu). Temps en segons.
(function(root){
'use strict';
const C=typeof module==='object'&&module.exports?require('./criteris.js'):root.CRITERIS;
const ok=a=>(a||[]).filter(t=>Number.isFinite(t)&&t>0);
// Mitjana de les repeticions.
function mean(times){const a=ok(times);return a.length?a.reduce((s,t)=>s+t,0)/a.length:NaN}
// Variabilitat = coeficient de variació (desviació típica ÷ mitjana). Mesura la regularitat: en aeròbic, < 2 % és bon control del ritme.
function cv(times){const a=ok(times);if(a.length<2)return NaN;const m=mean(a);const v=a.reduce((s,t)=>s+(t-m)**2,0)/(a.length-1);return Math.sqrt(v)/m}
// % MMP = velocitat de la mitjana respecte a la millor marca portada a la distància de la rep (mmpAtDist, en segons).
// Es compara amb el factor de zona: AEL 75 %, AEM 82,5 %, AEI 85 %, VO2 95 %, RP 100 %.
function pctMMP(times,mmpAtDist){const m=mean(times);return Number.isFinite(m)&&mmpAtDist>0?mmpAtDist/m:NaN}
// Pèrdua de rendiment = mitjana de les 2 últimes reps ÷ mitjana de les 2 primeres − 1 (amb 3 reps, 1 i 1).
// Dues reps a cada punta perquè una sola rep dolenta (un viratge fallat) no ho distorsioni. > 3 % = avís per mirar-ho, no una prova de fatiga.
function drop(times){const a=ok(times);if(a.length<3)return NaN;const n=a.length>=4?2:1;return mean(a.slice(-n))/mean(a.slice(0,n))-1}
function stats(times,mmpAtDist){return {n:ok(times).length,mean:mean(times),cv:cv(times),pct:pctMMP(times,mmpAtDist),drop:drop(times),best:Math.min(...ok(times)),worst:Math.max(...ok(times))}}
// Llindars per pintar: verd / taronja.
const P=C.v('serie.perdua'),FLAGS={cv:C.v('serie.regularitat'),drop:P.altres};
// La pèrdua que es tolera depèn de la zona: a ritme de prova, menys.
const maxDrop=z=>P[z]??P.altres;
const api={mean,cv,pctMMP,drop,stats,FLAGS,maxDrop};
if(typeof module==='object'&&module.exports)module.exports=api;else root.CNE_SERIE=api;
})(typeof self!=='undefined'?self:this);
