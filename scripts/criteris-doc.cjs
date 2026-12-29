// Escriu CRITERIS.md a partir de shared/criteris.js. node scripts/criteris-doc.cjs > CRITERIS.md
const C=require('../shared/criteris.js'),dia=d=>d?d.split('-').reverse().join('/'):'',val=c=>c.a?`\`${c.a[0]}\`, \`${c.a[1]}\``:'`'+JSON.stringify(c.v).replace(/"/g,'').replace(/\|/g,'\\|')+'`';
module.exports=()=>{const E=Object.entries(C.L),ap=E.filter(([,c])=>c.entrenador),no=E.filter(([,c])=>!c.entrenador),ci=E.filter(([,c])=>c.cient),t=(l,cap,f)=>`| ${cap.join(' | ')} |\n|${cap.map(()=>'---').join('|')}|\n${l.map(x=>`| ${f(x).join(' | ')} |`).join('\n')}\n`;
 return`# Criteris esportius

Aquest document surt de \`shared/criteris.js\`. No s'edita a mà: \`node scripts/criteris-doc.cjs > CRITERIS.md\`.

Tres coses que no es barregen. Que el club aprovi un criteri no el fa científic, i que un principi tingui estudis no vol dir que el número exacte estigui demostrat ni que funcioni amb els nostres nedadors.

## 1. Aprovats pel club

Decisions operatives del CNE. Orienten i avisen; no bloquegen res.

${t(ap,['Criteri','Valor','Entrenador','Nereu'],([,c])=>[c.n,val(c),dia(c.entrenador),c.nereu||'Pendent'])}
## 2. Amb fonament científic

Les fonts sostenen el principi, no els números.

${ci.map(([,c])=>`**${c.n}**\n\n${c.cient.map(f=>{const x=C.FONTS[f];return`- [${x.t}](${x.u}). ${x.diu} Límit: ${x.limit.replace(/^./,q=>q.toLowerCase())} Consultat: ${x.vist}.`}).join('\n')}\n`).join('\n')}
La resta de criteris no té cap estudi registrat aquí.

## 3. Pendents de validació empírica

${E.filter(([,c])=>c.dades).length?`Comprovats amb dades del CNE: ${E.filter(([,c])=>c.dades).map(([,c])=>c.n).join('; ')}.`:`Cap dels ${E.length} criteris no s'ha comprovat encara amb dades reals del CNE, tampoc els aprovats.`} Quan se'n comprovi un, s'hi afegeix el camp \`dades\` amb la mostra i la data.

## Com es registra i es compara el que s'ha nedat

Regles de qualitat de les dades, no llindars fisiològics. Nereu: ${C.REGISTRE.nereu}. Entrenador responsable: ${C.REGISTRE.entrenador?dia(C.REGISTRE.entrenador):'pendent'}.

${C.REGISTRE.l.map(x=>'- '+x).join('\n')}

## Planificació

Contrast de Nereu del ${dia(C.PLANIFICACIO.data)}.

### Decisions que ja aplica la vista prèvia

Entren en vigor quan l'entrenador responsable n'autoritzi la publicació.

${C.PLANIFICACIO.decidit.map(x=>`- ${x.t} **${x.estat}.**`).join('\n')}

### Pendent d'aprovar i de validar al CNE

Criteris operatius proposats per Nereu. No són prescripcions universals demostrades científicament, i l'app encara no en fa servir cap.

${C.PLANIFICACIO.pendent.map(x=>`- **${x.n}.** ${x.t}`).join('\n')}

### Marc científic

${C.PLANIFICACIO.fonts.map(f=>{const x=C.FONTS[f];return`- [${x.t}](${x.u}). ${x.diu} Límit: ${x.limit.replace(/^./,q=>q.toLowerCase())} Consultat: ${x.vist}.`}).join('\n')}

## Encara sense aprovar

Propostes de l'app. La pantalla diu que no estan validades.

${t(no,['Criteri','Valor','D\'on surt'],([,c])=>[c.n,val(c),c.font])}`};
if(require.main===module)process.stdout.write(module.exports());
