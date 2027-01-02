# Criteris esportius

Aquest document surt de `shared/criteris.js`. No s'edita a mà: `node scripts/criteris-doc.cjs > CRITERIS.md`.

Tres coses que no es barregen. Que el club aprovi un criteri no el fa científic, i que un principi tingui estudis no vol dir que el número exacte estigui demostrat ni que funcioni amb els nostres nedadors.

## 1. Aprovats pel club

Decisions operatives del CNE. Orienten i avisen; no bloquegen res.

| Criteri | Valor | Entrenador | Nereu |
|---|---|---|---|
| Percentatge de velocitat de cada zona | `{AEL:0.75,AEM:0.825,AEI:0.85,VO2:0.95,RP:1}` | 28/12/2026 | v1.1, documents 02 a 05, dictamen del 28/12/2026 |
| Repeticions curtes d’aeròbic: es neden al ritme d’una marca més llarga | `{zones:[AEL,AEM,AEI],d:200}` | 28/12/2026 | v1.1, documents 02 a 05, dictamen del 28/12/2026 |
| Marge per donar per bo un ritme | `{RP:0.02,VEL:0.02,altres:0.03}` | 28/12/2026 | v1.1, documents 02 a 05, dictamen del 28/12/2026 |
| Pèrdua de ritme que fa saltar l’avís | `{RP:0.02,altres:0.03}` | 24/12/2026 | v1.1, documents 04 i 05 |
| Variació a partir de la qual el ritme és poc regular | `0.02` | 28/12/2026 | v1.1, document 05 |
| Mínim per ensenyar un ritme executat com a proposta de calibratge. Mai l’aprova | `{reps:3,dies:42}` | 28/12/2026 | Pendent |
| Recuperació mínima i màxima de cada zona, en proporció al temps nedat | `{AEL:[0.05,0.45],AEM:[0.05,0.4],AEI:[0.08,0.5],VO2:[0.3,1.6],RP:[0.1,8]}` | 28/12/2026 | v1.1, documents 02 a 05, dictamen del 28/12/2026 |
| Descans a la paret en velocitat pura, segons els metres al màxim | `{trams:[[15,30,60],[25,60,180],[50,120,300]],pura:50,llarg:[4,14]}` | 28/12/2026 | v1.1, dictamen i fonts del 28/12/2026 |

## 2. Amb fonament científic

Les fonts sostenen el principi, no els números.

**Descans a la paret en velocitat pura, segons els metres al màxim**

- [Toubekis i col·laboradors, 2005, Eur J Appl Physiol 93(5-6):694-700](https://pubmed.ncbi.nlm.nih.gov/15778899/). 8×25 al màxim amb 45 o 120 segons. Parat a la paret es manté millor la velocitat que nedant suau. Un 50 posterior surt un 2,4 % més ràpid amb 120 segons. Límit: 16 nedadors. No compara 60 segons ni altres distàncies. Consultat: resum.
- [Toubekis i col·laboradors, 2011, J Strength Cond Res 25(1)](https://doi.org/10.1519/JSC.0b013e3181b22a9a). 8×25 amb 120 segons. Parat o nedant molt suau (40 %) es manté millor que nedant al 60 %. Límit: 10 nedadors homes de competició, d’uns 18 anys. Cap infant. Consultat: resum.
- [Maglischo, 2012, Training Zones Revisited, Journal of Swimming Research 20(2)](https://lida.sport-iat.de/ta/Record/4037660). Proposta de zones segons el tipus de fibra muscular. Límit: és un article de criteri, no un estudi dels descansos. Consultat: fitxa bibliogràfica.

La resta de criteris no té cap estudi registrat aquí.

## 3. Pendents de validació empírica

Cap dels 34 criteris no s'ha comprovat encara amb dades reals del CNE, tampoc els aprovats. Quan se'n comprovi un, s'hi afegeix el camp `dades` amb la mostra i la data.

## Com es registra i es compara el que s'ha nedat

Regles de qualitat de les dades, no llindars fisiològics. Nereu: vistiplau del 29/12/2026. Entrenador responsable: 29/12/2026.

- L’execució té tres dimensions independents. Estructura: contínua o fraccionada; surt de les repeticions i no es pregunta, i només es marca si hi ha parades dins de la repetició. Distribució del ritme: constant, progressiva, regressiva o variable. Consigna: ritme prescrit, esforç màxim o lliure; la prevista surt de la zona.
- Una sortida llançada vol dir que el nedador ja es mou quan comença el crono. Es registra on comença. Els seus temps no s’equiparen als de paret ni als del pòdium.
- Només es dona per confirmat el que l’entrenador ha dit després de nedar. El previst, el que diu el text i el que surt de la zona no ho són.
- Per proposar un calibratge, les 3 repeticions en 6 setmanes han de tenir confirmats el material, la sortida, la distribució del ritme i la consigna. Les altres s’ensenyen a part i no compten. Sempre es diu de quantes sessions surten.
- L’entrenador pot confirmar una sessió tancada si se’n recorda. Queda escrit quan i qui ho ha fet. L’app no ho dedueix mai.
- Dues sèries de velocitat sota fatiga només es comparen si coincideixen estil, metres, esprint, piscina, repeticions previstes i fetes, sortida cada quant, estructura, material, sortida, distribució i consigna, tot confirmat. Dos valors desconeguts no són dues condicions iguals. En un esforç màxim la distribució és opcional: si consta en totes dues, ha de ser la mateixa; si no consta, la comparació és orientativa i no es presenta com una equivalència confirmada.
- El descans programat, el calculat i el tram suau són tres dades. L’app no mesura cap descans i no ho diu mai.
- Si s’ha nedat un altre estil, uns altres metres o amb un altre material, el ritme no es valora contra l’objectiu.
- Un test només està confirmat quan, en acabar o més tard, l’entrenador diu si s’ha complert el protocol. Haver triat les condicions abans de començar no és una confirmació. Amb desviacions es conserva i es veu, però no es compara. Cada anotació queda a l’historial.
- Que un test sigui vàlid i que una repetició serveixi per calibrar una zona són coses diferents. Un test màxim vàlid és una referència de rendiment segons el seu protocol i no calibra cap zona directament. Un test de ritme regular es pot proposar si se n’ha confirmat el protocol, i la zona la tria l’entrenador. Una consigna lliure o màxima tampoc calibra.
- La percepció d’esforç, de 0 a 10, és la valoració del nedador, encara que l’apunti l’entrenador. És voluntària. No té cap llindar ni dispara cap avís. Complir un ritme no demostra que s’hagi produït l’estímul buscat.

## Planificació

Contrast de Nereu del 29/12/2026.

### Decisions que ja aplica l'app

Publicades amb l'autorització de l'entrenador responsable del 29/12/2026.

- No hi ha cap ajust automàtic del volum. La regla que proposava baixar els quilòmetres si es feia menys del 93 % del pla s’ha tret. Es descriuen el volum previst, el registrat i la diferència, i es diu què no se sap. Fer menys metres dels previstos no vol dir necessàriament haver entrenat pitjor ni haver d’augmentar la càrrega després. **Decidit per Nereu.**
- Assistir a una sessió no vol dir haver-ne fet tots els metres. Els metres de cada nedador es proposen a partir del que s’ha registrat i els confirma l’entrenador. El que no se sap no es posa. **Demanat per Nereu.**
- Una adaptació prevista, com menys repeticions al carril lent, no és cap desviació: cada nedador es compara amb el que tenia previst. **Demanat per Nereu.**
- Previst, registrat, estimat i desconegut són quatre coses i surten amb el seu nom. **Demanat per Nereu.**
- Les zones són la intensitat prescrita o registrada. No confirmen la resposta fisiològica. **Demanat per Nereu.**
- Les respostes personals de «Com estàs» no s’envien a Nereu. L’esforç declarat en una sèrie i la mitjana del grup són dades diferents i no es barregen. Que hagin respost tres nedadors no garanteix l’anonimat. Qualsevol canvi el decideix expressament l’entrenador responsable. **Norma vigent, confirmada per Nereu.**

### Pendent d'aprovar i de validar al CNE

Criteris operatius proposats per Nereu. No són prescripcions universals demostrades científicament, i l'app encara no en fa servir cap.

- **Objectius de cicle.** Desenvolupament aeròbic, velocitat pura, sosteniment de velocitat, ritme específic de prova, eficiència tècnica, sortides i viratges, força i potència, recuperació i afinament, desenvolupament integral. Cada objectiu necessita un criteri d’èxit propi: variable, referència, valor objectiu si escau i protocol d’avaluació. Sense llindars universals. L’objectiu es veu a la setmana i a la sessió, però no totes les sessions l’han de treballar.
- **Prioritats per fase.** Orientació que l’entrenador pot canviar, no una regla. Base: capacitat de treball, eficiència i habilitats generals. Específica: factors que limiten la prova, ritme i sosteniment. Competitiva: execució, preparació de la competició i gestió de la fatiga. Èmfasi tècnic: l’habilitat triada i passar-la al nedar. En cada fase es mantenen les altres qualitats, i la tècnica hi és tot l’any.
- **Prioritats per categoria.** Prebenjamí i benjamí: habilitats, varietat, coordinació, tècnica i experiències positives. Aleví: consolidar estils, eficiència, velocitat i resistència progressiva. Infantil: més individualització segons maduració, nivell i perfil. Júnior i absolut: especialització progressiva. Ni percentatges, ni volums, ni durades de cicle només per l’edat.
- **Tipus de variant.** Adaptació prevista, adaptació durant l’execució i tasca alternativa amb un altre objectiu. Totes poden ser decisions correctes, però no s’analitzen com si fossin equivalents, i un canvi no sempre conserva l’estímul.
- **Motius d’una variant.** Nivell o perfil esportiu, maduració, especialitat, càrrega acumulada o recuperació, objectiu tècnic individual, competició propera, incidència durant la sessió, limitacions logístiques i altres. El comentari és opcional i mai cal posar-hi dades sensibles.
- **Propostes de reajustament.** Han de dir els fets i d’on surten, l’objectiu afectat, la interpretació, el que falta, l’alternativa si es justifica, les conseqüències i els límits. Decideix l’entrenador. Si falten dades, no són compatibles o no hi ha criteri aprovat, no es proposa res. Cap compensació automàtica de volum ni diagnòstic de fatiga.

### Marc científic

- [González-Ravé i col·laboradors, 2021, Int J Sports Physiol Perform 16(7):913-926](https://pubmed.ncbi.nlm.nih.gov/33952709/). Revisió de com reparteixen la intensitat, el volum i els cicles els nedadors d’alt nivell. El repartiment canvia segons si són velocistes, de mig fons o de fons, i els cicles acostumen a anar per onades. Límit: 9 estudis, 3 d’intervenció i 6 d’observació, amb nedadors molt entrenats. No diu com ha d’entrenar un infant, i demana més estudis sobre la planificació per blocs i la inversa. Consultat: resum, en dos repositoris.
- [Bergeron i col·laboradors, 2015, consens del COI sobre el desenvolupament esportiu dels joves, Br J Sports Med 49(13):843](https://bjsm.bmj.com/content/49/13/843). Recomana varietat, evitar l’especialització primerenca i mirar cada jove individualment, perquè creixen i maduren a ritmes molt diferents. Límit: és un consens d’experts. Els mateixos autors diuen que falten dades de cada esport i de cada etapa. Consultat: article web, llegit en part.

## Encara sense aprovar

Propostes de l'app. La pantalla diu que no estan validades.

| Criteri | Valor | D'on surt |
|---|---|---|
| Marge respecte a la velocitat crítica | `{alt:1.05,baix:0.9}` | proposta de l’app |
| Límit d’horari: metres per minut que s’estimen per categoria quan el grup no diu els seus | `[16,22,30,38,42,42]` | proposta de l’app |
| Repeticions mínimes per descriure la caiguda en velocitat sota fatiga | `{reps:3}` | proposta de l’app. No hi ha cap llindar de caiguda: falten dades del club |
| Diferència de ritme màxima dins d’un carril | `1.07` | proposta de l’app |
| Temps que no és nedar (explicacions, canvis i sortides) i ajust dels temps estimats segons el domini del grup | `{inici:60,blocs:30,explica:[60,60,45,30,30,30],entre:5,un:10,carrer:6,nivell:{solt:0.9,mig:1,apren:1.2}}` | proposta de l’app. Nereu l’accepta com a referència inicial editable (2/1/2027), no com a criteri validat: falta contrastar-la amb sessions reals del club |
| Durada de referència de la sessió segons l’edat | `[60,60,75,105,105,105]` | proposta de l’app |
| En quin ordre surten les propostes: seguretat i compatibilitat, objectiu principal, progressió, sessions del voltant, prova i estil, recursos i, al final, varietat | `shared/temporada.js`, `JER` | dictamen de Nereu sobre el planificador (2/1/2027), pendent de provar |
| Quants dies enrere es mira per dir quan es va fer la mateixa estructura. Informa; no descarta ni endarrereix cap proposta | `14` | referència editable a cada pla, no és cap criteri científic |
| Quines sessions van bé per a cada prova | `shared/propostes.js`, `PLA` | proposta de l’app |
| Hores de son recomanades segons l’edat, per avisar de les sessions de primera hora. No bloqueja res i no es demana a ningú quant dorm | `{fins:12,petits:[9,12],joves:[8,10]}` | consens de l’American Academy of Sleep Medicine, citat per Nereu al dictamen de les Metodologies 5, 6 i 7 (2/1/2027) com a orientació general de salut |
| Hora abans de la qual una sessió es considera de primera hora i surt l’avís | `8:00` | proposta de l’app |
| Minuts entre acabar l’entrenament i haver d’estar dormint per sota dels quals l’avís diu que va just | `120` | proposta de l’app |
| Setmanes d’un macrocicle per sota i per sobre de les quals la comparació de models ho diu | `{curt:6,llarg:10}` | proposta de l’app. Només ordena els arguments, no tria cap model |
| Dies abans d’una competició A en què s’avisa del treball en sec exigent. Orientatiu: cada pla el pot canviar | `2` | proposta de l’app. Només avisa: no canvia cap sessió. Nereu l’accepta com a orientatiu i configurable (setena entrega, 31/12/2026) |
| Com puja i baixa la càrrega dins d’un cicle | `{estable:[1],p21:[1,1.05,0.7],p31:[0.95,1,1.05,0.7]}` | proposta de l’app |
| Repartiment de metres per zona segons el tipus de sessió | `{AEL:[85,15,0,0,0],AEM:[48,45,7,0,0],AEI:[45,20,35,0,0],VO2:[60,15,5,20,0],RP:[72,14,4,0,10]}` | proposta de l’app |
| Duresa prevista de cada tipus de sessió | `{AEL:3,AEM:4,AEI:6,VO2:8,RP:7}` | proposta de l’app |
| Ordre i durada dels cicles | `shared/plan.js`, `propose` | proposta de l’app |
| Dies sense test abans i després d’una competició | `{A:[10,3],B:[4,3],C:[2,1]}` | proposta de l’app |
| Setmanes entre dos tests iguals | `{min:4,max:6}` | proposta de l’app |
| Quin test va amb cada cicle | `{base:[regular-10x100,control-400,vel-12x25],especific:[mrp-16x50,estil-8x50,max-6x100],competicio:[vel-12x25,estil-8x50],tecnica:[estil-8x50,vel-12x25]}` | proposta de l’app |
| Sortides dels protocols de test | `shared/control.js`, `PROTOCOLS` | proposta de l’app |
| Quan una marca és a prop de la mínima | `1.03` | proposta de l’app |
| Fins on es mira una mínima per proposar una prova | `1.06` | proposta de l’app |
| Proves per nedador si la normativa no posa límit | `3` | proposta de l’app |
| Curses de la mateixa prova i piscina que calen per descriure la seqüència de les últimes (no és cap tendència consolidada), i per mostrar-ne la dispersió (exploratori) | `{direccio:3,dispersio:8}` | proposta de l’app |
