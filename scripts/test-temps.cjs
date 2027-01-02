// Temps de la sessió, adaptació i demanda (dictamen de Nereu del 2/1/2027). Noms i ritmes inventats.
const T=require('../shared/temps.js'),X=require('../shared/sessions.js'),V=require('../shared/valida.js'),as=require('assert'),prop=(a,b,m)=>as(Math.abs(a-b)<.01,`${m||''}: ${a} i havia de ser ${b}`);
const I=(r,d,o={})=>({r,d,z:'AEL',st:'Lliure',k:'nedar',t:'',nota:'',...o}),S=(i,o={})=>({n:'Prova',z:'AEL',b:[{n:'Principal',p:1,i}],...o});
// Una graella a mà: cada carril amb el temps que neda, la sortida i qui hi va.
const G=(s,c)=>new Map(s.b.flatMap(b=>b.i).map(i=>[i,c(i)])),F=(i,t,cd,n=1,q={})=>({r:i.r,t,cd,q:Array.from({length:n},()=>({te:t,t,...q}))}),un=(s,c,nv=3)=>T.temps(s,G(s,c),nv);
const zero=i=>({...i,ex:0});
// 1. Descans fix: nedar més la recuperació entre repeticions. Cicle de sortida: l'interval ja inclou nedar.
{const a=S([zero(I(10,100,{rest:20}))],{tps:{inici:0}}),x=un(a,i=>({fila:[F(i,70,90)]}));prop(x.total,10*70+9*20,'descans fix');prop(x.descans,180);
 const b=S([zero(I(10,100,{cdL:[90]}))],{tps:{inici:0}}),y=un(b,i=>({fila:[F(i,70,90)]}));prop(y.total,9*90+70,'cicle');prop(y.neda+y.descans,y.total)}
// 2. El nivell no toca un ritme escrit, un temps conegut ni cap descans. Un cicle no s'allarga encara que el grup vagi més lent, mentre hi càpiga.
{const d=(i,q,niv)=>{const s=S([zero(i)],{tps:{inici:0,niv}});return un(s,i=>({fila:[F(i,70,90,1,q)]}))};
 for(const[i,q]of[[I(8,100,{rest:20,rit:70}),{t:0}],[I(8,100,{rest:20,t:'ritme 1:10'}),{t:0}],[I(8,100,{rest:20}),{}]])prop(d(i,q,'solt').total,d(i,q,'apren').total,'temps conegut');
 const e=n=>d(I(8,100,{rest:20}),{t:0},n);prop(e('apren').neda,8*84);prop(e('solt').neda,8*63);prop(e('apren').descans,e('solt').descans,'descansos');
 const c=n=>d(I(8,100,{cdL:[90]}),{t:0},n);prop(c('apren').total,7*90+84);as.equal(c('apren').curts.length,0);const l=un(S([zero(I(8,100,{cdL:[75]}))],{tps:{inici:0,niv:'apren'}}),i=>({fila:[F(i,70,75,1,{t:0})]}));as.equal(l.curts.length,1,'avisa que no hi ha descans')}
// 3. Carrils alhora: el que acaba més tard, no la suma. Les sortides esglaonades no s'afegeixen a cada repetició si caben dins del descans.
{const s=S([zero(I(10,100,{cdL:[90]}))],{tps:{inici:0}}),x=un(s,i=>({fila:[F(i,70,90,5),F(i,80,100,5)]}));prop(x.total,9*100+80+4*5,'el carril lent');
 const u=S([zero(I(4,25,{rest:30,nota:'D’un en un'}))],{tps:{inici:0}}),y=un(u,i=>({fila:[F(i,20,50,6)]}));prop(y.total,3*60+20+50,'d’un en un');prop(y.espera,3*10+50);prop(y.descans,90)}
// 4. El descans i l'explicació de la sèrie següent passen alhora: compta el més llarg, no la suma.
{const s=S([zero(I(1,100,{rest:60})),{...I(1,100,{rest:60}),ex:45}],{tps:{inici:0}}),x=un(s,i=>({fila:[F(i,70,130)]}));prop(x.total,70+60+70);prop(x.junt,45);
 s.b[0].i[1].ex=90;prop(un(s,i=>({fila:[F(i,70,130)]})).total,70+90+70)}
// 5. Valors de partida i valors de l'entrenador.
{const s={n:'',z:'AEL',b:[{n:'Escalfament',i:[I(1,200,{z:''})]},{n:'Principal',p:1,i:[I(4,100,{rest:60})]}]},c=i=>({fila:[F(i,100,i.r>1?160:100)]}),x=un(s,c,0);prop(x.inici,60);prop(x.explica,60+30);
 as(T.posa(s,'blocs','2'));as(T.posa(s,'inici','-9'));as(T.posa(s,'ex','1,0:120'));const y=un(s,c,0);prop(y.inici,0);prop(y.explica,120+60);as(!T.posa(s,'niv','toString'));as(!T.posa(s,'pri','0,0:3'),'l’escalfament és protegit');as(!T.posa(s,'pri','1,0:9'))}
// 6. Tota la biblioteca: el total quadra amb les peces i amb la suma de les sèries.
const a=require('fs').readFileSync(__dirname+'/../app.js','utf8'),i0=a.indexOf('function parseTraining'),{L,parse}=new Function(require('fs').readFileSync(__dirname+'/../library-data.js','utf8')+a.slice(i0,a.indexOf('const metres=blocks'))+';return{L:[...NEW_LIBRARY,...BASE_LIBRARY,...CLUB_LIBRARY],parse:parseTraining}')();
const calcs=nv=>s=>V.durada(s,nv).total;let amb=0,tres=0;
for(const l of L){const s=X.deText(parse(l.text),l),nv=l.cats?.length?V.CAT.indexOf(l.cats[0]):4;if(nv<0)continue;const d=V.durada(s,nv);prop(d.total,d.inici+d.neda+d.descans+d.explica+d.espera,l.id);prop(d.total,d.inici+d.series.reduce((n,q)=>n+q.seg,0),l.id+' sèries');
 as(Object.values(d).every(v=>typeof v!=='number'||v>=0&&isFinite(v)),l.id);
 // 7. Si no hi cap: cada proposta és més curta, diu els metres, guarda l'essencial i no toca l'original, els descansos, l'escalfament ni la calma.
 const abans=JSON.stringify(s),seg=d.total*.85,P=T.adapta(s,calcs(nv),seg),T0=T.tasques(s);as.equal(JSON.stringify(s),abans,l.id);as(T0.some(t=>t.pri===1),l.id+': res d’essencial');
 const ess=q=>T.tasques(q).filter(t=>t.pri===1||t.prot).map(t=>[t.i.r,t.i.d,t.i.t,t.voltes,t.i.rest]),fi=q=>T.tasques(q).filter(t=>!t.b.p).map(t=>[t.i.r,t.i.d]);
 for(const q of P){amb++;as(q.seg<d.total&&q.canvis.length,l.id+q.id);prop(q.seg,calcs(nv)(q.s));as.equal(q.m,X.metres(q.s));as(q.m<X.metres(s));as.equal(q.cap,q.seg<=seg);as.deepEqual(fi(q.s),fi(s),l.id);for(const c of q.canvis)as(c.pri>1,l.id)}
 if(['reps','blocs','ajorna'].every(k=>P.some(q=>q.id===k)))tres++}
as(amb>50&&tres>=5,amb+' '+tres);
// La prioritat la canvia l'entrenador: una sèrie marcada com a essencial ja no es toca, i una d'opcional és la primera.
{const s=S([I(8,100,{rest:20}),I(8,50,{z:'',k:'peus',rest:15}),I(8,50,{z:'AEM',rest:15})]),c=calcs(3),t=c(s)-120,tocades=()=>T.adapta(s,c,t).find(q=>q.id==='reps')?.canvis.map(x=>x.i.k+x.i.z);
 as(T.posa(s,'pri','0,2:3'));as.equal(tocades()[0],'nedarAEM');T.posa(s,'pri','0,2:1');as.deepEqual(tocades(),['peus']);T.posa(s,'pri','0,1:1');as.deepEqual(T.adapta(s,c,t),[])}
// 8. Demanda: quatre dimensions separades, voluntàries. Cap suma, cap nota i cap efecte sobre els metres ni les zones.
{const s=S([I(8,100)]),f=JSON.stringify(X.classifica(s));as.equal(Object.keys(T.DIMS).length,4);T.valora(s,'pre','met',1);T.valora(s,'pre','tec',3);T.valora(s,'post','men',2);as.deepEqual(s.dm,{pre:{met:1,tec:3},post:{men:2}});as.equal(JSON.stringify(X.classifica(s)),f);
 T.valora(s,'pre','global',3);T.valora(s,'pre','met',9);as.deepEqual(s.dm.pre,{met:1,tec:3});T.valora(s,'post','men',0);as(!('post'in s.dm));T.valora(s,'pre','met',0);T.valora(s,'pre','tec',0);as(!('dm'in s));
 as(!/dm\b/.test(require('fs').readFileSync(__dirname+'/../nedadors/app.js','utf8').match(/S\.sync\?\.plan[^\n]*/g)?.join()||''))}
console.log('OK temps:',amb,'propostes');
