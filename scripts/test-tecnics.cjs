// Exercicis tècnics amb l'entrenador i comparació d'observacions: cap quantitat posada per l'app, cap causa afirmada i cap conclusió si falten dades.
const a=require('assert'),T=require('../shared/tecnics.js'),X=require('../shared/transferencia.js'),AC=require('../nedadors/academia-dades.js'),TE=require('../shared/tecnica.js');
const o=T.de('ondulacio-vertical');a.equal(o.vars.length,5);a.equal(o.err.length,5);a.match(o.tipus,/sempre amb l'entrenador/);a.match(o.seg.join(' '),/Boca i nas sempre fora.*respirar lliurement.*recupera un suport segur.*Sense llast, apnea, hiperventilació ni reptes de permanència/);a(!/\d/.test(JSON.stringify(o)),'cap dosi a la fitxa');
a.deepEqual(T.text([{id:'ondulacio-vertical',v:'paret'}]),['Ondulacions verticals (amb la paret): quantitat per decidir']);a.deepEqual(T.neta([{id:'inventat'},null,{id:'ondulacio-vertical',v:'volar',nota:'x'.repeat(400)}]),[{id:'ondulacio-vertical',v:'paret',nota:'x'.repeat(160)}]);a.deepEqual(T.neta('res'),[]);
// Cada cadena porta a un moviment que existeix i diu el seu límit.
a.equal(X.L.length,5);for(const x of X.L){a(TE.M[x.id]&&(AC.estils[x.id]||[...AC.habs,...AC.surts,...AC.tecs].some(h=>h.id===x.id)),x.id);for(const k of['ex','c','h','w','i','limit'])a(x[k],x.id+' '+k)}
const C={tasca:'a',piscina:'25',material:'cap',moment:'inici',metode:'crono',qui:'A'},c=(a1,b1,m='t',q={})=>X.compara({cond:C,v:a1},{cond:{...C,...q},v:b1},m);
let r=c([4.62,4.58,4.66],[4.49,4.55,4.51]);a(r.ok);a.equal(r.d.toFixed(2),'-0.11');a.match(r.txt,/4,62 s abans i 4,51 s ara \(−0,11 s\)/);
a.match(c([4.6,4.9],[4.7,4.72]).txt,/no és més gran que la que hi ha entre els intents/);a.match(c([4.6],[4.5]).txt,/un sol intent/);
r=c([4.6],[4.5],'t',{metode:'vídeo'});a(!r.ok&&r.d===undefined);a.match(r.txt,/No són comparables: ha canviat com es mesura/);
r=c([4.6],[4.5],'t',{qui:''});a(!r.ok);a.match(r.txt,/No es pot valorar: falta saber qui ho mira/);a(!X.compara({cond:C,v:[]},{cond:C,v:[1]},'t').ok);a(!X.compara(null,null,'t').ok);
a.match(c([0],[2],'o').txt,/Abans, no es veu\. Ara, gairebé sempre/);a.match(X.CAUSA,/no diu per què/);for(const d of X.DEMO){const q=X.compara(d.a,d.b,d.mes);a(q.causa)}a.deepEqual(X.DEMO.map(d=>X.compara(d.a,d.b,d.mes).ok),[true,false,false]);
// Res no es desa ni s'envia, i l'app dels nedadors no porta cap d'aquestes dues peces.
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');a(!/localStorage|fetch\(|\.from\(|\.rpc\(/.test(fs.readFileSync(path.join(R,'shared/transferencia.js'),'utf8')));for(const f of['nedadors/index.html','nedadors/sw.js'])a(!/transferencia\.js|tecnics\.js/.test(fs.readFileSync(path.join(R,f),'utf8')),f);
console.log('tècnics i transferència: proves correctes');
