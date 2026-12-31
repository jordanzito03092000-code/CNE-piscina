// La part física d'una sessió: ordre amb l'aigua, temps, objectius, adaptacions i avisos. I que el catàleg generat és al dia.
const assert=require('assert'),{execFileSync}=require('child_process'),F=require('../shared/fisic.js'),X=require('../shared/sessions.js'),K=require('../shared/sec-cataleg.js'),ok=t=>console.log('  ✓ '+t);
execFileSync('node',[__dirname+'/gen-sec-cataleg.cjs','--comprova']);ok('el catàleg dels entrenadors és al dia');
const cat=K.f?K:K.SEC_CATALEG,fitxa=id=>{const f=cat.f.find(f=>f.id===id);return f?{f,b:cat.b[id]}:null},cx={fitxa,permis:f=>({autoritzacio:!!f.per.autoritzacio,prescripcio:!!f.per.prescripcio,supervisio:f.per.supervisio||''}),nom:i=>fitxa(i.ex).f.nom,nedador:k=>({a:'Ona F.'}[k]),avui:'2027-01-12'};
const I=(r,d,z,o={})=>({r,d,z,st:'Lliure',k:'nedar',t:'',nota:'',ref:0,mrp:0,mat:'',...o}),W={n:'Velocitat inventada',z:'VEL',b:[{n:'Escalfament',i:[I(1,400,'',{k:'suau'})]},{n:'Principal',p:1,i:[I(8,25,'VEL')]},{n:'Calma',i:[I(1,200,'',{k:'suau'})]}]};
const it=(ex,o={})=>({ex,variant:fitxa(ex).b.vars[0]?.id||'',perfil:fitxa(ex).b.apt[0],u:'rep',per:'total',ser:3,q:8,des:60,...o}),B=(n,pos,items,o={})=>({id:n,n,fmt:'series',int:'',pos,items,...o}),fis=(...b)=>({...F.nou(),blocs:b});
const m0=JSON.stringify(W),mt=X.metres(W);
assert.deepEqual([F.tipus(W,null),F.tipus(null,fis(B('x',0,[]))),F.tipus(W,fis(B('x',0,[]))),F.tipus(null,null)],['aigua','fisic','combinada','']);
assert.equal(F.tipus({b:[]},F.nou()),'');ok('aigua, físic i combinada surten del que hi ha posat');
{const f=fis(B('Act',0,[it('esquat')]),B('Mig',2,[it('esquat')]),B('Força',null,[it('esquat')])),S=F.sequencia(W,f);
 assert.deepEqual(S.map(x=>x.t==='aigua'?x.m:x.bloc.n),['Act',600,'Mig',200,'Força']);assert.equal(S.filter(x=>x.t==='aigua').reduce((s,x)=>s+x.m,0),mt);ok('sec, aigua, sec, aigua i sec: l’ordre és lliure i els metres no canvien');
 assert.deepEqual(F.sequencia({b:W.b.slice(0,1)},f).map(x=>x.t),['sec','aigua','sec','sec']);assert.deepEqual(F.sequencia(null,f).map(x=>x.t),['sec','sec','sec']);ok('si l’aigua s’escurça o es treu, cap bloc es perd')}
assert.equal(X.metres(F.nou()),0);
{const t=(o,n=2)=>F.temps(B('x',0,Array.from({length:n},()=>it('esquat')),o));
 assert.deepEqual([t({fmt:'emom',min:8}).min,t({fmt:'emom',min:8}).estimat],[480,false]);assert.equal(t({fmt:'amrap'}).falta,'els minuts');
 assert.deepEqual([t({fmt:'estacions',feina:40,desEx:20,voltes:3,des:60}).min,t({fmt:'estacions',feina:40,desEx:20,voltes:3,des:60}).estimat],[3*2*60+2*60,false]);assert.equal(t({fmt:'estacions'}).falta,'els segons de feina a cada estació');
 const c=t({fmt:'circuit',voltes:3,des:60,desEx:15});assert(c.min>0&&c.max>=c.min&&!c.estimat);assert(t({fmt:'circuit'}).estimat);const s=t({});assert(s.min>0);assert(F.temps(B('x',0,[it('esquat',{q:null})])).estimat!==false);ok('temps per a sèries, circuit, estacions, EMOM i AMRAP, i diu quan és una estimació')}
{const f=fis(B('Força',null,[it('esquat',{ind:{a:{no:1},b:{q:5}}})]));const i=f.blocs[0].items[0];assert.equal(F.per(i,'a').no,true);assert.deepEqual([F.per(i,'b').q,F.per(i,'b').ser,F.per(i,'c').q,F.per(i,'c').propi],[5,3,8,false]);const t=F.text(f,W,cx);assert(/AIGUA:.*800 m/.test(t)&&/Ona F\.: no el fa/.test(t)&&t.indexOf('AIGUA')<t.indexOf('FÍSIC'));ok('cada nedador fa el del grup amb els seus canvis')}
{const f=fis(B('x',null,[it('esquat')])),o=F.objectius(W,f);assert.deepEqual([o.mana,o.pral.de,o.pral.k],['aigua','aigua','VEL']);assert.equal(F.objectius(W,{...f,mana:'sec'}).pral.de,'sec');assert.equal(F.objectius(null,f).pral.de,'sec');ok('l’objectiu principal el diu l’entrenador')}
{const dur=()=>it('esquat',{perfil:fitxa('esquat').b.apt.includes('fr')?'fr':fitxa('esquat').b.apt[0],demanda:'elevada',rel:'exigent',q:15}),R=l=>l.map(x=>x.regla);
 const ab=F.avisos(fis(B('Abans',0,[dur()])),W,cx),de=F.avisos(fis(B('Després',null,[dur()])),W,cx);assert(R(ab.mira).includes('A08'),'força exigent abans de la velocitat: '+R(ab.mira));assert(!R(de.mira).includes('A08'));ok('força exigent abans de la velocitat: avisa. Després, no');
 const g=F.avisos(fis(B('Act',0,[it('esquat',{demanda:'baixa'})])),{...W,b:[]},cx);assert(Array.isArray(g.assignar));for(const l of Object.values(ab))for(const a of l)assert(a.msg&&!/undefined|null/.test(a.msg+a.det),a.msg)}
{const f=fis(B('x',null,[{...it('esquat'),ser:null,q:null}]),B('y',null,[],{fmt:'emom'}));assert.deepEqual(F.pendent(f.blocs[0]).length,2);assert.deepEqual(F.pendent(f.blocs[1]),['els exercicis','els minuts']);assert.equal(F.dosi(f.blocs[0].items[0]).includes('null'),false);ok('diu què falta escriure i no ho omple')}
assert.equal(JSON.stringify(W),m0);ok('la sessió d’aigua no es modifica mai');
assert(F.esFis(F.clau('Infantil2'))&&!F.esFis('Infantil2')&&F.cat('Infantil2~fis')==='Infantil2');
for(const f of cat.f)assert(cat.b[f.id],'sense bio: '+f.id);console.log('Físic: proves correctes');
