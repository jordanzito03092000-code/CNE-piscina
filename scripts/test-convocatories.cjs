const assert=require('node:assert/strict'),C=require('../shared/convocatories.js');
const td='2027-01-01',base={date:'2027-02-01',end_date:'2027-02-02',title:'Prova fictícia'};
const rows=[{...base,ev:'a',estat:'prevista'},{...base,ev:'b',estat:'confirmada'},{...base,ev:'c',estat:'descartada'},{...base,ev:'d',estat:'confirmada',date:'2026-12-01',end_date:'2026-12-02'}];
const p=[{ev:'a',imp:1,events:[{name:'100 m'}]},{ev:'no-convocada',events:[{name:'50 m'}]}],s=[{ev:'b',rows:[{n:2,heat:3,lane:4}]},{ev:'no-convocada',rows:[{n:1}]}];
assert.deepEqual(C.calendari([],p,s,td),[]);
const l=C.calendari(rows,p,s,td);assert.deepEqual(l.map(x=>x.id),['a','b']);
assert.equal(l[0].imp,1);assert.deepEqual(l[0].planned,['100 m']);assert.equal(l[1].rows[0].lane,4);
assert.deepEqual(C.actives(rows,'2027-02-03'),[]);
const snap={events:[{id:'fan-1'}],calendar:{rows:[{id:'cal-1'}]}};
assert.equal(C.clau('fan-1',snap,()=>true),'cal-1');
assert.equal(C.clau('fan-1',{...snap,events:[...snap.events,{id:'fan-2'}]},()=>true),'fan-1');
assert.equal(C.calendari([{...base,ev:'cal-1',estat:'prevista'}],[{ev:'fan-1',events:[{name:'50 m'}]}],[],td,x=>C.clau(x,snap,()=>true))[0].planned[0],'50 m');
const gen=[{id:'fan-1'},{id:'b'},{id:'altra'}];
assert.deepEqual(C.general(gen,[{ev:'cal-1',estat:'confirmada'},{ev:'b',estat:'descartada'}],x=>C.clau(x,snap,()=>true)).map(x=>x.id),['altra']);
assert.deepEqual(C.general(gen,[]).length,3);
// Hores: la FAN només dona orientatives, i només si no hi ha dubte
const fan={start:'2027-02-01',end:'2027-02-01',info:['Escalfament: 09h00','Inici competició 10h00']};
assert.deepEqual(C.hores({},'2027-02-01',fan).map(h=>h.estat+h.h),['pend','ori09:00','ori10:00','pend']);
assert.deepEqual(C.hores({dies:{'2027-02-01':{ini:{h:'10:30',ok:1}}}},'2027-02-01',fan).map(h=>h.estat+h.h),['pend','pend','ok10:30','pend']);
assert.deepEqual(C.horesFAN({...fan,end:'2027-02-02'}),{});assert.deepEqual(C.horesFAN({...fan,info:['Escalfament 08h00','Escalfament 15h00']}),{});
assert(C.ordre({conv:{h:'08:00'},ini:{h:'09:00'}})&&!C.ordre({conv:{h:'10:00'},ini:{h:'09:00'}}));
assert.equal(C.url('javascript:alert(1)'),'');assert.equal(C.url('http://a.cat'),'');assert.equal(C.mapa({},'lloc per determinar'),'');assert(C.mapa({},'Encamp').startsWith('https://'));
// Relleus: d'equips a files i de files a equips
const T=[{n:3,name:'4x50',e:'A',ok:true,legs:['a','b','','d']}],R=['a','b','d'].map(k=>({swimmer_key:k,estat:'confirmada',relleus:C.postes(T,k)}));
assert.deepEqual(C.equips(R),T);assert.equal(C.estatRelleu(R[0]),'confirmat');assert.equal(C.estatRelleu({relleus:[{ok:true},{}]}),'confirmat');assert.equal(C.estatRelleu({relleu:'no'}),'no');assert.equal(C.estatRelleu({}),'pendent');
// Entrenament afectat
const cr=[{...base,ev:'x',swimmer_key:'a',estat:'confirmada'}],se={id:'2027-02-01|g|18:15',d:'2027-02-01'};
assert(C.competeix(cr,{},'a',se));assert(!C.competeix(cr,{},'b',se));assert(!C.competeix(cr,{x:{ent:[]}},'a',se));assert(!C.competeix([{...cr[0],estat:'descartada'}],{},'a',se));assert(!C.competeix([{...cr[0],end_date:'2027-02-12'}],{},'a',se));
// Competicions de la Federació Catalana: hi va qui té llicència
for(const[e,r,v]of[[{cats:['Competició nacional','Lliga Catalana']},null,true],[null,{org:'FCN',t:'Trofeu inventat'},true],[null,{org:'FAN',t:'4a jornada Lliga'},true],[{cats:['Campionats de Catalunya','FCN']},null,true],[{cats:['Competició nacional','FAN']},{org:'FAN',t:'Lliga Base, 2a jornada: esquena'},false],[{cats:['Campionats Espanya']},null,false],[null,undefined,false]])assert.equal(C.catalana(e,r),v,JSON.stringify([e,r]));
console.log('Convocatòries: només les pròpies publicades i actives, proves i sèries correctes');
