# Registre de canvis

Els canvis que veuen els usuaris també són a `shared/novetats.js`.

## Pendent de publicar · CNE Nedadors, Exercicis

Branca `exercicis-redisseny`. Nereu hi ha donat un vistiplau metodològic condicionat (29/12/2026). No es publica fins que es comprovin les il·lustracions, la pràctica i l'accés, se signi i l'entrenador responsable ho autoritzi.

- Biblioteca nova en quatre blocs: mobilitat a casa, activació, preparació física i estiraments. 44 fitxes i 12 rutines guiades amb temporitzador opcional. Substitueix les 28 fitxes anteriors.
- Il·lustracions noves per fases, amb la postura anterior, la fletxa del moviment i, on cal, l'error.
- Tercera revisió de Nereu: la dominada ensenya com es lliga la goma a la barra i com es treu, amb l'entrenador.
- Segona revisió de Nereu: 17 il·lustracions corregides, amb vistes des de dalt o de cara on cal, punts de contacte en verd i extremitats contràries en taronja. Descansos de força segons l'exigència.
- Visibilitat, permís individual i supervisió, per separat. Veure una fitxa no autoritza a fer-la. La força sense l'entrenador demana la seva autorització i, als petits, un adult al costat.
- Una rutina no prescriu ni autoritza res. Cada exercici surt com a obligatori o opcional: si un d'obligatori està bloquejat, la rutina no comença i diu quin és; si és opcional, avisa que no es farà. Set rutines deixen triar entre uns límits. Les durades són estimacions fins que es cronometrin.
- L'entrenador tria rutines i exercicis per a cada nedador. No s'afegeix res al pla ni es desa si s'ha fet.
- Fitxa, dosi i rutina se signen per separat a `VALIDAT`. Sense les dues signatures, el nedador no les veu.
- SQL: `nedadors/exercicis.sql` (marxa enrere: `exercicis.down.sql`). Sense el SQL la biblioteca funciona, però no es pot triar res per a un nedador. La taula antiga `exercises` no es toca i l'app ja no la llegeix.

## 2026-12-29 · CNE Nedadors, fase 2

Criteri contrastat amb Nereu. Necessita `nedadors/desenvolupament.sql` a Supabase (marxa enrere: `desenvolupament.down.sql`). Sense el SQL, l'app funciona igual que a la fase 1.

- Objectius acordats de procés o de resultat, un o dos alhora, amb passos i data de revisió. Es veuen per separat el que diu el nedador (Sí, A vegades, Encara no), el que confirma l'entrenador i el resultat mesurat a partir de les marques.
- Comentaris de l'entrenador: es poden desar sense publicar i retirar. El nedador només veu l'últim publicat, a Avui.
- L'entrenador tria el nivell de l'app i si es veuen les mínimes. Si no en tria cap, mana la categoria. El nivell no és cap valoració.
- Els objectius assolits surten als assoliments. El nedador no escriu text lliure nou.

## 2026-12-29 · CNE Nedadors, fase 1

Nereu en dona el vistiplau metodològic i l'entrenador responsable, el sí. Sense canvis a Supabase.

- Pestanyes noves: Avui, Progrés, Competicions, Com estàs i Exercicis. La fitxa del nedador ja no és una pàgina a part: marques, resultats, tècnica, assoliments i entrenaments són a Progrés; el calendari i la tria de proves, a Competicions. L'entrenador continua veient la fitxa sencera.
- Avui: el que treballa ara (validat per l'entrenador), l'objectiu que s'ha posat el nedador, la propera competició amb l'objectiu de l'entrenador, un sol progrés descriptiu i «Com estàs», voluntari. Les targetes sense res a dir no surten.
- Nivells de l'app segons la categoria (Descobreix, Hàbits, Progrés, Rendiment, Avançat): configuren què es veu, no classifiquen el nedador. Mínimes i classificacions, plegades i des d'Infantil. Prebenjamí i Benjamí veuen què cal portar a la competició.
- La capçalera es fa petita fora d'Avui. Els enllaços antics porten al lloc nou.

## 2026-12-29 · Planificació, fase 1

Publicat amb l'autorització de l'entrenador responsable. Sense canvis a Supabase.

- L'entrenament del dia es comença en directe des de la planificació, amb el dia, el grup, la categoria, els nedadors i els carrils. Cada carril té les seves repeticions i la seva sortida.
- Fer menys repeticions en un carril lent, si ja era el previst, no surt com a desviació.
- En acabar es proposen els metres de cada nedador i l'entrenador els confirma. La llista d'assistència surt preparada.
- Passar llista ja no apunta els metres del pla com a fets. Si no se sap, queda sense apuntar.
- Metres, zones i estils surten d'un sol càlcul. Els entrenaments posats manen i el que és estimat pel cicle surt a part.
- S'ha tret la proposta automàtica de baixar els quilòmetres per sota del 93 % del pla.
- Una temporada sencera d'entrenaments es pot desar. Abans, a partir d'uns dos mesos el servidor rebutjava el pla sense que ningú ho veiés.
- Els errors d'enviament es veuen a la capçalera, a Ajustos i a la planificació, i un no atura els altres.
- «Torna al pla del cicle» ja no treu els entrenaments del dia.
- Un canvi fet mentre la mateixa fitxa s'estava enviant ja no es dona per enviat: queda pendent i arriba després.
- En desconnectar el compte s'espera l'enviament que hi hagi en marxa. Abans podia dir que quedaven canvis per enviar quan ja s'estaven enviant.

## 2026-12-29 · CNE Nedadors, fase 0

Nereu en dona el vistiplau metodològic i l'entrenador responsable, el sí.

- Fora l'objectiu que suggeria l'app (98 % de la millor marca). L'objectiu el decideix el nedador amb l'entrenador.
- El nedador veu els dies que ha vingut a nedar, sense faltes ni percentatge. L'entrenador ho continua veient tot.
- Fora les medalles automàtiques per nombre de millors marques: no es guardaven, es calculaven. Les millors marques continuen descrites (MMP). Es mantenen els assoliments de l'entrenador i la tècnica assolida.
- «Com estàs» queda plegat si avui ja s'ha respost, amb el balanç a la vista. Es pot tornar a respondre.
- La mínima oficial surt plegada i a part, fora del gràfic personal.
- Fora la targeta «Properament» de vídeos.

## 2026-12-29

Nereu en dona el vistiplau metodològic i l'entrenador responsable, el sí.

- Cada sèrie pot registrar material (també combinat), com se surt, la distribució del ritme i la consigna. En una sortida llançada, també on comença el crono. L'estructura surt de les repeticions. Es posa a la planificació i es confirma o es canvia en acabar la sèrie, per a tothom o per a un nedador. El previst i el real es desen a part.
- «Sense material» i «material no registrat» són coses diferents. El que només diu el text surt com a «del text».
- Descans programat, descans calculat i tram suau, cadascun pel seu nom. El que no consta no surt.
- Per proposar un calibratge només compten les repeticions amb totes les condicions confirmades. Les altres surten a part.
- Una sessió tancada es pot mirar des de la fitxa del nedador i confirmar-ne les condicions. Queda escrit quan i qui.
- Les sèries sense cronometrar també es confirmen, a la pantalla final. Un botó ho fa amb totes les que tenen condicions previstes i s'han fet.
- Si s'ha nedat un altre estil o uns altres metres, es pot dir, i el ritme no es valora.
- Velocitat sota fatiga: només es compara amb una altra sèrie si tot està confirmat i és igual, també la recuperació. Si no, es diu per què.
- L'esforç segons el nedador, de 0 a 10, voluntari.
- Tests: en acabar es diu si s'ha complert el protocol, o quins canvis hi ha hagut. També es pot fer després, i cada anotació es conserva. Un test amb desviacions no es compara. Un test màxim és una referència de rendiment i no calibra cap zona.
- Les sessions d'abans no canvien: no tenen res registrat.
- Correcció: en directe, una sèrie amb material escrit al text ensenyava un ritme que la planificació no posava. Ara cap dels dos en posa.

## 2026-12-28 (nit)

Nereu en dona el vistiplau metodològic i l'entrenador responsable, el sí.

- Un sol ordre de ritmes a la planificació, l'entrenament en directe i la biblioteca: el que l'entrenador escriu a la sèrie («ritme 1:20»), el calibrat vigent i el teòric de la marca. La referència desada a mà a Ritmes ja no passa davant d'una marca; només compta si no n'hi ha cap, i surt com a estimada.
- Un calibratge només s'aplica a la mateixa zona, distància, estil i piscina, sense material, sortint de paret i a ritme constant. El d'un 100 AEM no passa a un 100 AEI.
- La proposta de calibratge diu de quantes sessions surten les repeticions. Continua demanant-ne tres en sis setmanes i no s'aprova mai sola.
- Velocitat pura i velocitat sota fatiga, separades. Sota fatiga, en directe es veu quant cau cada repetició respecte de la millor, quantes se n'han fet i què va passar l'última vegada amb la mateixa sèrie. Sense llindar ni nota.
- El temps parat a la paret i el tram suau es registren a part.
- Un sprint de més de 50 m demana revisar l'objectiu abans de comptar com a velocitat pura.
- Un entrenament ja fet no es torna a calcular mai: es valora amb l'objectiu que es va desar. Si és d'abans i no en té cap de desat, ho diu i no en posa cap.
- Cada objectiu desa de quin calibratge surt, i cada calibratge, de quines sessions.
- `CRITERIS.md`: criteris aprovats pel club, amb fonament científic i pendents de validació empírica.

## 2026-12-28 (vespre)

- Nereu ha contrastat els criteris signats: sis de validats.
- Velocitat: l'avís de descans va segons els metres al màxim (fins a 15, 25 i 50) i no segons el temps nedat. L'entrenador els pot marcar a cada sèrie, o escriure «màx 15 m» a la biblioteca. Més de 50 m, com abans.
- Una sèrie de velocitat es pot marcar «amb fatiga»: el descans curt és buscat i l'app no n'avisa.
- La planificació, l'entrenament en directe i la biblioteca surten de la mateixa marca: la millor, o la que l'entrenador ha desat a mà a Ritmes. Abans, en directe es quedava la primera que havia posat l'app.
- Ritme teòric, calibrat i executat, separats. El calibrat el desa l'entrenador, amb font, data i historial, i no toca cap marca.
- El ritme executat ja no canvia sol el de la planificació quan és més lent: s'ensenya i es pot calibrar.
- L'objectiu de cada sèrie en directe queda desat: un canvi posterior no canvia el que ja s'ha nedat.
- A velocitat i als tests al màxim, anar més ràpid no surt com a desviació.
- Els avisos de descans diuen on comença el marge i parlen d'orientació.
- Correcció: si faltava la marca d'un estil, l'entrenament en directe i la biblioteca posaven el ritme del crol. Ara diuen que no n'hi ha.

## 2026-12-28

### Ritmes i recuperacions signats

- Ritmes AEL, AEM i AEI de menys de 200 m: surten del ritme del 200 i no de la marca de 50 o de 100.
- Velocitat: el descans mínim passa de dues a quatre vegades el temps nedat. Els entrenaments que no hi arriben porten avís i no es canvien sols.
- L'entrenador responsable signa sis criteris. La regularitat passa a validada; els altres esperen Nereu.
- Correcció: a la planificació, un 25 VO₂ sortia amb el temps d'un 50.

### Seguretat i privacitat
- Els noms i les marques només es carreguen amb compte i s'esborren del mòbil en sortir.
- Permisos per entrenador i grup, i codis d'invitació que caduquen als 14 dies.
- `anon` perd els permisos de taula que no necessita.
- Prova que cap text escrit per algú o vingut d'un altre web no s'executa a la pantalla.
- Polítiques d'exercicis de producció afegides al repositori, amb prova.

### Dades
- Sincronització amb versions entre mòbils i entrenadors.
- El calendari de la FAN diu si és vigent i quins canvis cal revisar.

### Entrenament
- Motor de ritmes que diferencia parcials reals i estimacions, i validador d'entrenaments.
- Entrenament en directe amb bloqueig, recuperació i compliment.
- Tests de control, calendari de tests, debriefings i objectius.
- Nereu escrit respon el que es demana i proposa entrenaments del mateix estil i prova.
- Criteris esportius en un registre únic. L'app diu quan una proposta no està validada.

### Correccions
- L'avís de pèrdua a ritme de prova surt al 2 %, com estava aprovat. Sortia al 3 %, com en aeròbic.
- Les publicacions fan cua i no se'n cancel·la cap a mitges.

### Projecte
- `CLAUDE.md`, `ARCHITECTURE.md`, `ROADMAP.md` i aquest registre.
- Proves automàtiques a cada canvi de `main` i de la branca de desenvolupament.

## 2026-12-26
- Proposta de proves per competició i classificacions de la FCN i la RFEN.
- Graella setmanal, propostes per dia i 16 entrenaments nous per validar.
- Calendari de competicions per als nedadors, sense entrenaments.
- Lectura ràpida de «Com estàs» i avisos de novetats.

## 2026-12-25
- Fitxa del nedador, assistència i planificació de temporada.
- Els resultats i les sèries surten de la web pública i passen a Supabase.
- «Com estàs»: balanç físic i psicològic.
