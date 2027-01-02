// Constructor de blocs de treball en sec: filtra, ordena i calcula el temps. Funcions pures, provades a scripts/test-material.cjs.
// Proposa exercicis compatibles. No tria cap càrrega, cap volum ni cap descans: ho escriu l'entrenador, i el motor d'avisos (avisos-sec.js) mira el resultat.
(function(root){
 const nod=typeof module!=='undefined',D=nod?require('./dosi.js'):root.DOSI,M=nod?require('./material.js'):root.MATERIAL;
 // Moments de la sessió i de la setmana. obj: objectius que hi solen encaixar. no: què convé mirar. Cap no prohibeix res. PROPOSTA, pendent de Nereu i de l'entrenador responsable.
 const MOMENTS={
  activacio:{t:'Activació abans de l\'aigua',obj:['act','mob','tec'],mira:'Curt i fàcil. Ha de deixar amb ganes de nedar, no cansat.'},
  competicio:{t:'Preparació abans de competir',obj:['act','mob'],mira:'Només coses que ja s\'han fet molts cops. El dia de competir no s\'estrena res.'},
  fgeneral:{t:'Força general',obj:['fg','tec','iso','fm','hip'],mira:'Millor un dia sense sèries exigents just després. Força màxima i hipertròfia, només prescrites.'},
  fresist:{t:'Força-resistència',obj:['fr','iso'],mira:'Cansa. Abans de velocitat, sortides o viratges, pensa-ho dues vegades.'},
  potencia:{t:'Potència',obj:['pot'],mira:'Al principi, amb les cames fresques i descansos sencers.'},
  sortides:{t:'Específica de sortides i viratges',obj:['pot','fg','act','tec'],caps:['fcam','pot','pfro','ate','ftronc','mobtu'],hab:['impuls','gir','fletxa'],mira:'Es completa a la piscina: el salt en sec sol no ensenya a sortir.'},
  estil:{t:'Complementari segons l\'estil',obj:['fg','tec','iso','mob','act'],mira:'Tria l\'estil. La relació amb l\'aigua és una hipòtesi fins que es miri a l\'aigua.',estil:true},
  mobilitat:{t:'Mobilitat i flexibilitat',obj:['mob','flex'],mira:'Suau i sense forçar cap articulació. Els estiraments llargs, no just abans de nedar ràpid.'},
  calma:{t:'Tornada a la calma',obj:['mob','flex','auto'],mira:'Opcional. No accelera la recuperació de manera demostrada: serveix per acabar bé.'}};
 const AUT={sol:'Pel seu compte, un cop après',autoritza:'Amb autorització individual',entrenador:'Amb l\'entrenador',prescriu:'Prescrit i amb l\'entrenador'};
 // Segons per repetició que es fan servir per calcular el temps. És una estimació per organitzar la sessió, no un ritme d'execució.
 const SEG={rep:[3,5],contacte:[2,4],resp:[4,6],m:[1,2]},CANVI=60;
 // Dificultat pròpia de les variants que a la fitxa només en tenien una per a totes. Criteri de Claude, pendent de Nereu i de l'entrenador responsable.
 const DIFV={'flexions/inclinades':2,'flexions/genolls':2,'planxa-frontal/genolls':1,'planxa-lateral/genolls':1,'planxa-lateral/peus-superposats':3,'fletxa-terra/bracos':2,'fletxa-terra/cames':2,'salt-vertical/aprenentatge':2,'salt-horitzontal/aprenentatge':2,'t-i-w/T':1,'t-i-w/W':1,'desplacament-lateral/rapid':2,'flexio-escapular/paret':1};
 // Una fila per variant: cada una té el seu permís, la seva dosi i el seu material.
 function files(FITXES,BIO){return FITXES.flatMap(f=>{const b=BIO[f.id],vs=b.vars.length?b.vars:[null];return vs.map(v=>{const acc=(v&&f.vac?.[v.id]?.acc)||(f.aut==='prescriu'?'prescriu':f.grup==='club'?'entrenador':f.aut||'sol');return{ex:f.id,variant:v?v.id:'',nom:f.nom,vt:v?v.t:'',bio:b,obj:v?.apt||b.apt,dif:(v&&(f.vac?.[v.id]?.dif||DIFV[f.id+'/'+v.id]))||b.dif,acc,dosi:D.deVariant(b,v?v.id:''),estat:f.estat||''}})})}
 // f: {obj, tipus:[material que es vol fer servir], reg (una regió o unes quantes), pat, dif (com a molt), cap, hab, estil, acc, moment}. Un filtre buit no filtra.
 function filtra(L,f={},inv=M.CLUB){const mo=MOMENTS[f.moment];return L.map(r=>({...r,mat:M.mira(r.ex,r.variant,inv)})).filter(r=>{const b=r.bio,te=t=>r.mat.parts.some(p=>p.tipus===t);
   if(f.obj&&!r.obj.includes(f.obj)||f.reg?.length&&![].concat(f.reg).includes(b.reg)||f.pat&&b.pat!==f.pat&&!b.sec.includes(f.pat)||f.dif&&r.dif>f.dif||f.cap&&!b.caps.includes(f.cap)||f.acc&&r.acc!==f.acc)return false;
   if(f.hab&&!b.transf.some(t=>t.h===f.hab)||f.estil&&!b.transf.some(t=>t.e===f.estil))return false;
   if(f.tipus?.length&&!(r.mat.sense?f.tipus.includes('cap'):r.mat.parts.every(p=>f.tipus.includes(p.tipus)||M.TIPUS[p.tipus].entorn)&&f.tipus.some(te)))return false;
   if(mo&&!r.obj.some(o=>mo.obj.includes(o)))return false;if(mo?.caps&&!b.caps.some(c=>mo.caps.includes(c))&&!b.transf.some(t=>mo.hab.includes(t.h)))return false;if(mo?.estil&&!b.transf.length)return false;return true})}
 const ll=a=>a==null?null:Array.isArray(a)?a:[a],a0=a=>a[0],a1=a=>a[a.length-1];
 // Temps d'un exercici, de menys a més, en segons. Si l'entrenador no ha escrit la dosi, es calcula amb el rang general de l'objectiu i es diu (base: 'orientacio').
 // Cada camp que falta surt del rang general, sense barrejar unitats: si la dosi és en segons, no es completa amb repeticions.
 function temps(i,obj){const P=D.PERFILS[obj];if(!P)return null;const u=i.u||(i.dosi&&!i.dosi.presc?i.dosi.u:P.us[0]),escrit=ll(i.q)&&ll(i.ser),d=i.dosi&&!i.dosi.presc&&(i.bio?.obj||obj)===obj?i.dosi:null,q=ll(i.q)||d?.q||(P.us.includes(u)?P.q:null);if(!q)return null;
  const ser=ll(i.ser)||d?.ser||P.ser,des=ll(i.des)||d?.des||P.des||[15,30],per=i.per||i.dosi?.per||'total',F={costat:2,cama:2,peu:2,'braç':2,sentit:2,'posició':2,'cama i sentit':4}[per]||1,s=u==='s'?[1,1]:u==='min'?[60,60]:SEG[u]||SEG.rep,m=(s0,q0,k,r)=>s0*q0*F*k+Math.max(0,s0-1)*r;
  return{min:Math.round(m(a0(ser),a0(q),s[0],a0(des))),max:Math.round(m(a1(ser),a1(q),s[1],a1(des))),base:escrit?'escrit':d?'fitxa':'orientacio'}}
 const minuts=s=>Math.ceil(s/60);
 // Un bloc: suma els temps i un minut per canviar d'exercici. diu: si hi cap, si hi pot cabre o si no.
 function bloc(items,dispo){const t=items.map(i=>temps(i,i.perfil));if(t.some(x=>!x))return{falta:'la quantitat d\'algun exercici'};const c=Math.max(0,items.length-1)*CANVI,min=t.reduce((s,x)=>s+x.min,c),max=t.reduce((s,x)=>s+x.max,c);return{min,max,estimat:t.some(x=>x.base!=='escrit'),diu:!dispo?'':max<=dispo*60?'hi cap':min<=dispo*60?'segons el que escriguis':'no hi cap',text:items.length?`Entre ${minuts(min)} i ${minuts(max)} min`:''}}
 // Ordre d'un bloc: primer el que demana estar fresc. És el criteri habitual, i l'entrenador el pot canviar.
 const ORDRE=['mob','act','pot','tec','fm','fg','hip','fr','iso','auto','flex'],ordena=l=>[...l].sort((a,b)=>ORDRE.indexOf(a.perfil)-ORDRE.indexOf(b.perfil));
 // Una combinació per començar: patrons diferents, un exercici de cada fitxa i cap que no càpiga en el temps. Tria exercicis, no dosis: ser, q, des i resist queden buits.
 // objs: per a quins objectius es vol el bloc, per ordre d'importància.
 function proposa(L,f,dispo,inv=M.CLUB,objs){const os=objs?.length?objs:[f.obj].filter(Boolean),tria=[],perque=[];if(!os.length)return{items:[],perque:['Tria almenys un objectiu.']};
  const cand=os.map(o=>filtra(L,{...f,obj:o},inv).filter(r=>r.mat.hiHa===true||r.mat.sense).sort((a,b)=>(b.obj[0]===o)-(a.obj[0]===o)||a.dif-b.dif||(b.bio.transf.length-a.bio.transf.length)));
  let canvi=true;while(canvi){canvi=false;os.forEach((o,n)=>{const r=cand[n].find(r=>!tria.some(t=>t.ex===r.ex||t.bio.pat===r.bio.pat))||cand[n].find(r=>!tria.some(t=>t.ex===r.ex||t.bio.pat===r.bio.pat&&t.perfil===o));if(!r)return;const i={...r,perfil:o,ser:null,q:null,des:null,resist:''},b=bloc([...tria,i],dispo);if((b.min+b.max)/2>dispo*60)return cand[n].splice(cand[n].indexOf(r),1),canvi=true,0;tria.push(i);canvi=true})}
  if(L.some(r=>os.some(o=>r.obj.includes(o))&&M.demana(r.ex,r.variant).cal.some(c=>c.tipus==='espai'))&&inv.some(m=>m.tipus==='espai'&&m.te!==true))perque.push('Els llançaments no es proposen fins que confirmis que hi ha una zona seca, buida i lluny de l\'aigua.');
  os.forEach((o,n)=>{if(!tria.some(t=>t.perfil===o))perque.push(`No hi ha cap exercici de ${D.PERFILS[o].t.toLowerCase()} que hi encaixi amb aquests filtres i aquest temps.`)});return{items:ordena(tria),perque}}
 // Altres maneres de treballar el mateix: mateix patró de moviment i mateix objectiu, a la mateixa zona. Sense ordre de progrés: la llista va de més senzilla a més complexa d'aprendre, i tria l'entrenador.
 function germans(L,i){const b=L.find(r=>r.ex===i.ex)?.bio;if(!b)return[];return L.filter(r=>r.bio.reg===b.reg&&r.bio.pat===b.pat&&r.obj.includes(i.perfil)).sort((x,y)=>(y.ex===i.ex)-(x.ex===i.ex)||x.dif-y.dif)}
 const C={germans,MOMENTS,AUT,SEG,files,filtra,temps,bloc,ordena,proposa,minuts};if(nod)module.exports=C;else root.CONSTRUCTOR_SEC=C;
})(typeof self!=='undefined'?self:this);
