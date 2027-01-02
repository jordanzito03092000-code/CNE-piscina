// El pla de preparació física de cada cicle, amb entitat pròpia i coordinat amb l'aigua. Càlculs purs, provats a scripts/test-pla-fisic.cjs.
// Es desa al cicle: p.m[].fp = {o: objectiu, d:{0..6:{t: tipus, l:'abans'|'despres'|'apart', m:'aigua'|'sec'}}}. Diu què es busca cada dia; els exercicis i les dosis es posen al dia, amb els permisos i les restriccions de sempre.
// Un tipus de sessió surt del que es demana (resistència, velocitat, descans, suport), mai del nom de l'exercici: una esquat pot ser aprenentatge, força o potència.
// Textos de Claude, pendents de Nereu i de l'entrenador responsable.
(function(root){
 const T={
  patro:{t:'Aprenentatge de patrons',f:['tec'],ob:'Aprendre a moure’s bé amb control, sense pressa.',q:'Un gest nou, poques repeticions seguides i molta correcció.'},
  fg:{t:'Força general',f:['fg'],ob:'Fer força amb bona tècnica en gestos variats.',q:'Resistència que es controla de principi a final i descans suficient.'},
  fm:{t:'Força màxima',f:['fm'],ob:'Fer molta força amb poques repeticions.',q:'Resistència alta, individual, amb tècnica comprovada.',cal:'Prescrita a cadascú i amb l’entrenador al davant.',du:1},
  fr:{t:'Força-resistència',f:['fr'],ob:'Mantenir la força i la forma més estona.',q:'Més repeticions o menys descans, sense perdre la forma.',du:1},
  pot:{t:'Potència',f:['pot'],ob:'Fer força de pressa.',q:'Intenció de velocitat màxima, poques repeticions i descans complet. Sense això no és potència, encara que l’exercici ho sembli.',cal:'Prescrita a cadascú i amb l’entrenador al davant.',du:1},
  mob:{t:'Mobilitat',f:['mob','flex'],ob:'Arribar amb control a les posicions que necessita.',q:'Recorregut actiu, sense dolor.'},
  iso:{t:'Control postural',f:['iso'],ob:'Aguantar i controlar la posició mentre es mou.',q:'Posicions que es poden mantenir respirant.'},
  comb:{t:'Combinada amb l’aigua',f:['pot','fg','tec'],ob:'Posar un gest en sec al costat del gest d’aigua que s’hi assembla.',q:'La transferència és una hipòtesi: mira els dos indicadors per separat.'}};
 const L={abans:'Abans de nedar',despres:'Després de nedar',apart:'En una sessió a part'},M={aigua:'L’aigua',sec:'El físic'},DIES=['Dilluns','Dimarts','Dimecres','Dijous','Divendres','Dissabte','Diumenge'];
 // Per a què serveix abans i per a què després. Depèn de què mana aquell dia.
 const PER={abans:{aigua:'Curt i fàcil: prepara per nedar. Que no cansi.',sec:'El físic es fa fresc i l’aigua es neda amb una mica de cansament. Baixa el que demanes a l’aigua.'},despres:{aigua:'L’aigua es neda fresca i el físic es fa amb cansament. Tria gestos que dominin.',sec:'Si el físic mana, després de nedar no és el millor lloc. Mira si hi cap abans o un altre dia.'},apart:{aigua:'Hi ha temps entremig. Mira com arriben a l’aigua.',sec:'Hi ha temps entremig. Mira com arriben al físic.'}};
 const EX=['AEI','VO2','RP','MRP','VEL'],QUAL=['VEL','RP'];
 const neteja=q=>{const o={},d={};const t=String(q?.o||'').trim().slice(0,160);if(t)o.o=t;for(const[n,x]of Object.entries(q?.d||{}))if(+n>=0&&+n<=6&&T[x?.t])d[n]={t:x.t,l:L[x.l]?x.l:'despres',m:M[x.m]?x.m:'aigua'};if(Object.keys(d).length)o.d=d;return Object.keys(o).length?o:null};
 // El que surt al dia, si l'entrenador no hi ha escrit res. null: el cicle no té pla de físic propi.
 const text=(m,n)=>{if(!m?.fp?.d)return null;const x=m.fp.d[n];return x?`${T[x.t].t}, ${L[x.l].toLowerCase()}`:''};
 // dies: [{n,z,t}] de la setmana, en ordre. Torna què convé mirar cada dia. No canvia res.
 function mira(fp,dies){const o=[];dies.forEach((y,i)=>{const x=fp?.d?.[y.n];if(!x)return;const q=T[x.t],d=dies[i+1],c=[],xd=d&&d.n===y.n+1?d:null,tx=[];
   tx.push(PER[x.l][x.m]);if(q.cal)c.push(q.cal);
   if(QUAL.includes(y.z)&&x.l==='abans'&&q.du&&x.m==='aigua')c.push('L’aigua demana velocitat i abans hi ha un físic exigent. Canvia l’ordre o digues que mana el físic.');
   if(x.t==='pot'&&x.l==='despres')c.push('Després de nedar és més difícil fer força de pressa. Si el que vols és potència, mira si pot anar abans.');
   if(xd&&QUAL.includes(xd.z)&&['fm','fr'].includes(x.t))c.push('L’endemà hi ha velocitat o ritme de prova. Mira com arriben.');
   const s=fp.d[y.n+1];if(s&&q.du&&T[s.t].du)c.push('Dos dies seguits de físic exigent.');
   o.push({n:y.n,t:q.t,l:L[x.l],m:M[x.m],ob:q.ob,q:q.q,per:tx,av:c})});return o}
 // Com es diu el que hi ha posat de debò en un bloc. L'exercici no ho decideix. i: {perfil, vel, ser, q, des, resist}
 function classifica(i){const p=i.perfil;if(p==='pot'&&!i.vel)return{t:'',d:'Diu potència, però no s’hi demana velocitat màxima. Falta escriure-ho o és una altra cosa.'};if(p==='fm'&&!String(i.resist||'').trim())return{t:'',d:'Diu força màxima, però no hi ha cap resistència escrita.'};const k=Object.keys(T).find(k=>T[k].f[0]===p);return{t:k?T[k].t:'',d:''}}
 const api={T,L,M,DIES,PER,neteja,text,mira,classifica};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PLA_FISIC=api;
})(typeof self!=='undefined'?self:this);
