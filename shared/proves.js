// De les normatives als entrenaments: quines proves pot nedar cadascú, què ha de preparar i una sessió per a cada categoria.
// Càlculs purs (sense pantalla ni xarxa). Provats a scripts/test-proves.cjs.
(function(root){
 const CATS=['Prebenjamí','Benjamí','Aleví','Infantil','Júnior','Absolut'],nivell=c=>Math.max(0,CATS.indexOf(c));
 const dies=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5),nomSt=s=>s==='Lliure'?'crol':s.toLowerCase();
 // Categoria oficial de la temporada que comença l'any Y (setembre): prebenjamí Y-7/Y-8, benjamí Y-9/Y-10...
 const cat=(any,d)=>{if(!any)return'';const e=(+d.slice(5,7)>=8?+d.slice(0,4):d.slice(0,4)-1)-any;return e<9?'Prebenjamí':e<11?'Benjamí':e<13?'Aleví':e<15?'Infantil':e<18?'Júnior':'Absolut'};
 const pot=(ev,s)=>(ev.sex==='X'||!s.sex||ev.sex===s.sex)&&ev.years.some(([a,b])=>(a==null||s.year>=a)&&s.year<=b);

 // Una prova del programa → què s'ha de preparar. Famílies: hab (habilitats), v (fins a 50), c (75-100), m (150-200), l (300 o més), e (estils).
 function focus(ev){const n=ev.name.toLowerCase(),d=ev.dist,st=ev.stroke;
  if(/servei/.test(n))return null;
  if(ev.relay)return{rel:1,peus:/peus/.test(n),legs:ev.legs,d,st:st||'Lliure',k:`${ev.legs}x${d}|${st}|${/peus/.test(n)?'p':''}`,nom:`${ev.legs}×${d} ${/peus/.test(n)?'peus ':''}${nomSt(st||'Lliure')}`};
  if(/viratge/.test(n))return{fam:'hab',h:'viratge',d,st:'Lliure',k:'hab|viratge',nom:'Viratge i lliscament'};
  if(/subaqu|sortida|lliscament/.test(n))return st==='Esquena'?{fam:'hab',h:'esquena',d,st,k:'hab|esquena',nom:`${d} m subaquàtic d’esquena`}:{fam:'hab',h:'sortida',d,st:'Papallona',k:'hab|sortida',nom:`Sortida i ${d} m subaquàtics`};
  if(!st)return null;
  return{fam:st==='Estils'&&d<=200?'e':d<=50?'v':d<=100?'c':d<=200?'m':'l',d,st,k:d+'|'+st,nom:d+' '+nomSt(st)}}

 // Hàbit: el que el nedador s'ha d'endur automatitzat, segons la distància i segons l'estil.
 const H={v:'Primers i últims 5 metres sense respirar. Mantenir la velocitat, l’alineació i el control tècnic fins a tocar.',c:'Sortir amb control i mantenir la llargada de braçada quan arriba el cansament.',m:'Repartir l’esforç: el tercer quart es neda amb més atenció, perquè és on es perd més temps.',l:'Tots els 50 iguals. Respirar des de la primera braçada i no sortir massa ràpid.',e:'Canviar d’estil sense pausa a la paret i sortir ja nedant l’estil següent.',hab:'Fletxa ben tancada: una mà sobre l’altra, colzes estesos i cap entre els braços.'};
 // Els petits no entrenen sense respirar ni per metres sota l'aigua, encara que la prova de la Lliga Base ho demani.
 const HPET={...H,v:'Respiració lliure. Mantenir la velocitat, l’alineació i el control tècnic fins a tocar.'},SBQ=5;
 // Nom del bloc d'entrenament. La denominació oficial de la prova (f.nom) només surt quan es parla de la prova.
 const HN={sortida:'sortida i transició a la superfície',esquena:'ondulació dorsal i transició a la superfície',viratge:'tombarella i lliscament dorsal'};
 const HS={Lliure:'Colze alt i girar el cap sense aixecar-lo.',Esquena:'Maluc alt i comptar les braçades des de les banderes.',Braça:'Acabar la cama i lliscar abans de tornar a estirar.',Papallona:'Dos batecs per cicle i braços relaxats per sobre de l’aigua.',Estils:'Cuidar l’estil més fluix: és on hi ha més temps per guanyar.'};
 const HH={sortida:'Batecs amb els dos peus alhora, des del tronc, i sortir a respirar sempre que calgui. Del podi, només qui ja n’ha après; si no, impuls des de la paret.',esquena:'Empenta per sota de l’aigua, d’esquena, i batecs amb els peus junts. Sortir a respirar sempre que calgui.',viratge:'Tombarella, com a habilitat general: no és el viratge de braça. Respirar quan calgui abans de girar i sortir en fletxa d’esquena.'};

 // Quin tipus de sessió encaixa amb cada família.
 const FIT={AEL:{hab:2,v:1.2,c:1,m:1,l:1,e:1.6},AEM:{hab:.4,v:.4,c:1,m:1.8,l:2,e:1.4},AEI:{hab:0,v:.3,c:1.2,m:2,l:2,e:1},VO2:{hab:0,v:.6,c:1.8,m:2,l:1.4,e:1.2},RP:{hab:2,v:2,c:2,m:1.4,l:1,e:1.4}};

 // Proves que cal preparar el dia d: les competicions amb programa de les 8 setmanes següents, o la primera que vingui.
 const vigents=(C,d)=>{const f=C.filter(c=>c.d>d&&c.prog?.length&&c.pr!=='X').sort((a,b)=>a.d.localeCompare(b.d)),p=f.filter(c=>dies(d,c.d)<=56);return p.length?p:f.slice(0,1)};
 function opcions(sws,C,d,z,us){const M=new Map();
  for(const c of vigents(C,d)){const w=dies(d,c.d)/7;
   // Júnior i absolut s'especialitzen: pesen les proves on ja tenen marca i es poden repetir més. Els petits toquen de tot.
   for(const s of sws){const cp=s.prior?.(c.id)||c.pr;if(cp==='X')continue;const ja=new Set(),gran=nivell(cat(s.year,d))>3;for(const ev of c.prog){if(!pot(ev,s))continue;const f=focus(ev);if(!f||f.rel||ja.has(f.k))continue;ja.add(f.k);
     let o=M.get(f.k);if(!o)M.set(f.k,o={f,c,qui:new Set(),vol:new Set(),no:new Set(),q:0});
     if(o.qui.has(s.k))continue;o.qui.add(s.k);const pf=s.prefs?.(c.id)?.[ev.dist+'|'+(ev.stroke||ev.name)],pla=s.previst?.(c.id)?.includes(ev.n);
     if(pf==='v')o.vol.add(s.k);if(pf==='n')o.no.add(s.k);
     o.q+=(pla?1.6:1)+(pf==='v'?1.5:pf==='n'?-1:0)+({A:1.2,B:.6}[cp]||0)+Math.max(0,1.2-w/6)+(gran&&s.marques?.[f.k]?1.2:0)-(us?.[s.k]?.[f.k]||0)*(gran?.8:1.6)-(us?.[s.k]?.[f.st]||0)*(gran?.2:.7)}}}
  return[...M.values()].map(o=>({...o,q:o.q/sws.length+(FIT[z]||FIT.AEL)[o.f.fam]})).sort((a,b)=>b.q-a.q||a.f.k.localeCompare(b.f.k))}

 // Setmana sencera: cada dia, un focus per categoria, sense repetir prova ni estil si n'hi ha d'altres per treballar.
 // Qui no pot nedar la prova triada (per any o per sexe) forma un altre subgrup amb una que sí que pot nedar.
 function setmana(ds,sws,C,tria={}){const us={},out={};
  for(const x of ds){out[x.d]=[];if(x.off)continue;const hi=sws.filter(s=>s.year&&(!s.days?.length||s.days.includes(x.n)));
   for(const ct of CATS){let G=hi.filter(s=>cat(s.year,x.d)===ct),n=0;
    while(G.length&&n<3){const id=ct+(n||''),op=opcions(G,C,x.d,x.z,us);if(!op.length){out[x.d].push({id,cat:ct,qui:G,op:[]});break}
     const t=tria[x.d]?.[id],o=op.find(q=>q.f.k===t)||op[0],qui=G.filter(s=>o.qui.has(s.k));
     for(const s of qui){const u=us[s.k]??={};u[o.f.k]=(u[o.f.k]||0)+1;u[o.f.st]=(u[o.f.st]||0)+1}
     out[x.d].push({id,cat:ct,qui,o,op,man:o.f.k===t});G=G.filter(s=>!o.qui.has(s.k));n++}}}
  return out}
 const relleus=(g,d)=>{const c=g.o?.c;if(!c||dies(d,c.d)>28)return[];const M=new Map();for(const ev of c.prog)if(ev.relay&&g.qui.some(s=>pot(ev,s))){const f=focus(ev);if(f)M.set(f.k,f)}return[...M.values()]};

 // Metres per minut de sessió, comptant pauses i explicacions: sostre orientatiu perquè els petits no facin el volum dels grans.
 const RIT=(typeof module!=='undefined'&&module.exports?require('./criteris.js'):root.CRITERIS).v('sessio.metres_minut');
 const fase=(d,c)=>{const w=dies(d,c)/7;return w<=2?2:w<=5?1:0},FASE=['Crear l’hàbit','Acostar-lo a la prova','Assajar la prova'];
 // Sessió en el format de la biblioteca. x: dia del pla (z, m, min). f: focus. nv: 0 prebenjamí ... 5 absolut.
 function sessio({cat:ct,f,ph,z,m,min,rel=[]}){const nv=nivell(ct),pet=nv<2,al=nv===2,M=Math.max(400,Math.round(Math.min(m,min*RIT[nv])/50)*50),B=[],g=M>=2600,HX=pet?HPET:H;let tot=0;
  const st=nomSt(f.st),pap=f.st==='Papallona',bl=n=>{const l=[];B.push([n,l]);return(r,d,t,q,nota)=>{if(r<1)return;l.push(`${r>1?r+'x':''}${d} ${t}${q?' r'+q:''}${nota?' | '+nota:''}`);tot+=r*d}};
  const R=(share,d,lo,hi)=>Math.min(hi,Math.max(lo,Math.round(M*share/d)));
  // Els petits no fan zones altes: es converteixen en velocitat curta amb descans llarg o en nedar aeròbic suau.
  const Z=pet?{VO2:'VEL',RP:'VEL',AEI:'AEM'}[z]||z:al&&z==='VO2'?'AEI':z;
  let a=bl('Escalfament');if(pet){a(1,nv&&M>=1200?200:100,'crol i esquena suau');a(4,25,'peus','15"','Cames llargues i peus relaxats')}else{a(1,g?al?300:400:200,'suau, crol i esquena');a(4,50,'progressius','15"');if(nv>2&&g)a(4,50,'peus','15"')}
  a=bl('Tècnica');
  if(f.st==='Estils'){a(R(.12,pet?25:50,4,8),pet?25:50,'TEC estils','20"','Un estil a cada repetició. '+HS.Estils)}
  else a(R(.12,pap||pet?25:50,4,8),pap||pet?25:50,`TEC ${st}`,pet?'20"':'15"',HS[f.st]);
  if(f.fam==='hab'||nv<4&&(f.fam==='v'||pap))a(f.fam==='hab'?0:4,25,`${pap?'batecs de papallona':'sortida i nedar '+st}`,'30"','Fletxa ben tancada i batecs fins a les banderes');
  a=bl(f.fam==='hab'?'Habilitat: '+HN[f.h]:`Principal: ${f.nom}`);
  const pa=(d,t)=>pap&&d>(nv<3?25:50)?`${t} (meitat papallona, meitat crol)`:t;
  if(f.fam==='hab'){const L=Math.min(f.d,SBQ);
   if(f.h==='viratge'){a(8,25,'tombarella i lliscament','30"','Entrar des de les banderes, tombarella i fletxa d’esquena. '+SBQ+' m és el límit, no un objectiu. '+HH.viratge+' D’un en un, amb l’entrenador mirant.');a(4,25,'VEL crol amb viratge',"1'",'Respiració lliure')}
   else{a(8,25,f.h==='esquena'?'empenta, subaquàtic d’esquena i nedar':'sortida, subaquàtic i nedar',ph?"1'":'45"',`Màxim ${L} m sota l’aigua, que és un límit i no un objectiu, i la resta suau. ${HH[f.h]} D’un en un, amb l’entrenador mirant i descans complet.`);a(4,25,f.h==='esquena'?'peus esquena':'peus de papallona','20"','Mateix ritme de batecs')}}
  else if(Z==='AEL'){a(R(.3,f.fam==='v'||pet?50:100,3,pet?8:16),f.fam==='v'||pet?50:100,pa(f.fam==='v'||pet?50:100,`AEL ${st}`),'15"','Comptar braçades: les mateixes a totes');}
  else if(Z==='AEM'){const d=pet?50:f.fam==='l'?al||!g?200:400:f.fam==='m'?al||!g?100:200:f.fam==='e'?100:al?50:100;a(R(.38,d,pet?4:3,pet?10:14),d,pa(d,`AEM ${st}`),d>=200?'20"':'15"',HX[f.fam]);if(f.fam==='v'||f.fam==='c')a(pet?4:6,25,`VEL ${st}`,'45"','Ràpid i ben nedat')}
  else if(Z==='AEI'){const d=f.fam==='v'?50:f.fam==='c'?al?50:100:f.fam==='m'?al?100:150:f.fam==='e'?al?50:100:al?100:200;a(Math.min(Math.floor([0,0,900,1500,2000,2000][nv]/d),R(.32,d,4,24)),d,pa(d,`AEI ${st}`),d>=150?'20"':'15"',HX[f.fam])}
  else if(Z==='VO2'){const d=f.fam==='v'?50:f.fam==='c'?75:f.fam==='l'?200:100;a(Math.min(Math.floor([0,0,0,900,1200,1200][nv]/d),R(.25,d,4,16)),d,pa(d,`VO2 ${st}`),d===200?"1'30\"":d===50?'45"':"1'",'Esforç alt sense perdre la tècnica. Si es trenca, s’acaba el bloc')}
  else if(pet){const d=25;a(ph===2?6:8,d,`VEL ${st}`,"1'",'Ràpid i amb descans llarg. '+HX[f.fam]);if(f.d>25)a(ph===2?3:2,Math.min(f.d,75),`${st} com a la cursa`,"1'30\"",f.d>50?'Mateix ritme de principi a fi':'De la sortida a tocar la paret')}
  else{const mx=[0,0,500,800,1000,1000][nv],q=(d,s=.18)=>Math.max(4,Math.min(Math.floor(mx/d),R(s,d,4,24)));
   if(f.fam==='v'){a(q(25,.09),25,`RP ${st}`,'45"','Freqüència de prova. '+H.v);if(f.d>25)a(ph===2?4:3,50,`RP ${st}`,"2'",'Des del podi, com a la cursa')}
   else if(f.fam==='c'){if(ph===2){a(4,25,`RP ${st}`,'10"','100 trencat: quatre 25 seguits a ritme de prova');a(1,100,'suau, crol o esquena','1\'');a(2,50,`RP ${st}`,"2'",'Ritme del segon 50')}else a(Math.min(q(50),Math.floor(mx*.6/50)),50,`RP ${st}`,ph?'30"':'45"','Ritme del segon 50. '+H.c)}
   else if(f.fam==='m'){if(ph===2){a(4,50,`RP ${st}`,'10"','200 trencat a ritme de prova');a(1,200,'suau','1\'');a(2,100,`RP ${st}`,"2'",H.m)}else a(q(50,.22),50,`RP ${st}`,ph?'20"':'30"','Ritme de la prova. '+H.m)}
   else if(f.fam==='l'){const d=ph?100:50;a(Math.min(Math.floor([0,0,800,1200,1600,1600][nv]/d),R(.3,d,6,24)),d,`RP ${st}`,ph?'15"':'10"',H.l)}
   else{a(q(50,.18),50,'RP estils: canvis d’estil','30"','Papallona-esquena, esquena-braça i braça-crol. '+H.e);if(ph===2)a(2,f.d,'RP estils',"3'",'Com a la cursa, amb els tres viratges')}}
  if(rel.length){a=bl('Relleus');const p=rel.find(r=>r.peus);if(p)a(4,25,`peus ${nomSt(p.st)}`,'30"',p.st==='Esquena'?'Sense planxa: braços estirats i una mà sobre l’altra':'Tocar la paret amb la planxa');else{const r=rel[0];a(4,25,`${nomSt(r.st)==='estils'?'l’estil que li toca al relleu':nomSt(r.st)}, presa de relleu`,'45"','Els peus no deixen el podi fins que el company toca')}}
  // Complement: aeròbic suau fins als metres del dia, sempre en crol o esquena per no carregar l'estil principal.
  const calma=pet?50:nv>2&&M>=2000?200:100;let falta=M-tot-calma;
  if(falta>=100){a=bl('Complement');if(!pet&&falta>=600){const n=Math.min(6,Math.floor(falta*.3/50));a(n,50,'pull crol','15"','Respirar cada 3');falta-=n*50}
   // Als petits, trossos curts i variats en lloc d'una sèrie llarga.
   if(pet&&falta>=500){const u=Math.min(8,Math.floor(falta*.25/50));a(u,50,f.st==='Esquena'?'crol tranquil':'esquena tranquil·la','20"');const w=Math.min(12,Math.floor(falta*.25/25/2)*2);a(w,25,'peus amb planxa, un estil cada vegada','15"');falta-=u*50+w*25;const e=Math.min(4,Math.floor(falta*.35/100));a(e,100,'estils, 25 de cada','30"');falta-=e*100}
   const d=pet?50:falta>=1200?200:100,n=Math.floor(falta/d);a(n,d,`AEL ${f.st==='Lliure'?'esquena i crol':'crol'}`,pet?'20"':'15"');falta-=n*d}
  a=bl('Calma');a(1,calma+Math.max(0,Math.floor(falta/50)*50),'suau');
  return{text:B.filter(b=>b[1].length).map(([n,l])=>'# '+n+'\n'+l.join('\n')).join('\n'),m:tot,sostre:M<Math.round(m/50)*50}}

 // Aguanta o li falta velocitat? Compara dues marques seves del mateix estil amb la corba de la seva categoria. marques: {'100|Lliure':t}. rati(st,a,b) = temps(b)/temps(a).
 function perfil(marques,f,rati){if(!f||f.fam==='hab'||f.st==='Estils')return null;const L=Object.entries(marques||{}).map(([k,t])=>{const[d,st]=k.split('|');return{d:+d,st,t}}).filter(x=>x.st===f.st&&x.d>=50).sort((a,b)=>a.d-b.d);if(L.length<2)return null;
  const i=L.findIndex(x=>x.d>=f.d),b=L[i<1?i<0?L.length-1:1:i],a=L[L.indexOf(b)-1],q=b.t/(a.t*rati(f.st,a.d,b.d))-1;
  return{a,b,q,tipus:q>.025?'aguantar':q<-.025?'velocitat':'equilibri'}}
 const api={CATS,cat,pot,focus,H,HPET,HN,HS,HH,vigents,opcions,setmana,relleus,fase,FASE,sessio,perfil,RIT,dies};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PROVES=api;
})(typeof self!=='undefined'?self:this);
