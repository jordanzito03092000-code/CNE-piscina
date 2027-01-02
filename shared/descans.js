// Descans i horaris del grup, mirats des del pla: dies lliures, setmanes sense entrenament i sessions de primera hora. Càlculs purs, provats a scripts/test-descans.cjs.
// Només avisa. No bloqueja cap sessió, no demana a ningú quant dorm i no canvia cap dia. Criteri preventiu del dictamen de Nereu del 2/1/2027.
(function(root){
 const nod=typeof module!=='undefined'&&module.exports,CR=nod?require('./criteris.js'):root.CRITERIS,A=nod?require('./assist.js'):root.ASSIST;
 const min=t=>{const r=String(t||'').match(/^(\d\d?):(\d\d)$/);return r&&+r[1]<24&&+r[2]<60?+r[1]*60+ +r[2]:null},hm=n=>{n=((n%1440)+1440)%1440;return`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`};
 // ocupats: dates amb entrenament o competició. Cada setmana de dilluns a diumenge ha de deixar algun dia lliure. També es miren els dies seguits, perquè poden creuar dues setmanes.
 function setmana(mon,ocupats){const s=new Set(ocupats),ds=[0,1,2,3,4,5,6].map(n=>A.addDays(mon,n)),lliures=ds.filter(d=>!s.has(d));let seguits=0;if(!lliures.length){let d=mon;while(s.has(A.addDays(d,-1))&&seguits<60){d=A.addDays(d,-1);seguits++}seguits+=7;d=ds[6];while(s.has(A.addDays(d,1))&&seguits<90){d=A.addDays(d,1);seguits++}}return{lliures,seguits}}
 // Períodes sense natació estructurada dins del pla: dies seguits lliures, de llarg a curt. from i to inclosos.
 function pauses(ocupats,from,to,minim=7){const s=new Set(ocupats),o=[];let a='';for(let d=from;d<=to;d=A.addDays(d,1)){if(!s.has(d))a||=d;else if(a){o.push([a,A.addDays(d,-1)]);a=''}}if(a)o.push([a,to]);return o.map(([a,b])=>({a,b,n:Math.round((Date.parse(b)-Date.parse(a))/864e5)+1})).filter(x=>x.n>=minim).sort((x,y)=>y.n-x.n)}
 // ss: [{d,h,min}] ordenades. edats: anys dels nedadors del grup. marge: minuts entre llevar-se i l'aigua, o null si no s'ha dit.
 // Torna, per a cada sessió de primera hora, a quina hora haurien d'estar dormint i quan acaba l'entrenament del dia abans. Son i temps al llit no són el mateix.
 function primera(ss,edats,marge){const q=CR.v('descans.son'),lim=min(CR.v('descans.matinal')),petits=edats.some(e=>e<=q.fins),joves=edats.some(e=>e>q.fins&&e<19),h=petits?q.petits[0]:joves?q.joves[0]:null;
  return ss.filter(x=>min(x.h)!=null&&min(x.h)<lim).map(x=>{const ab=A.addDays(x.d,-1),v=ss.filter(y=>y.d===ab&&min(y.h)!=null).map(y=>min(y.h)+(y.min||0)).sort((a,b)=>b-a)[0]??null,lleva=marge==null?null:min(x.h)-marge,dorm=lleva==null||h==null?null:lleva-h*60;return{d:x.d,h:hm(min(x.h)),hores:h,lleva:lleva==null?'':hm(lleva),dorm:dorm==null?'':hm(dorm),abans:v==null?'':hm(v),just:dorm!=null&&v!=null&&1440+dorm-v<(CR.v('descans.vespre'))}})}
 const api={min,hm,setmana,pauses,primera};if(nod)module.exports=api;else root.DESCANS=api;
})(typeof self!=='undefined'?self:this);
