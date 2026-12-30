# Privacitat de CNE Nedadors

Document de treball per a l'assessor de protecció de dades del club, d'acord amb la Llei 29/2021 qualificada de protecció de dades personals d'Andorra. Descriu què fa l'app avui i què afegiria la fase 3. **No és una opinió jurídica.** Les bases jurídiques, l'avaluació d'impacte i els textos legals els ha de decidir el club amb el seu assessor.

Estat: la fase 3 (reflexions) està preparada en una branca i provada amb dades inventades. No està activada a producció. Per activar-la cal la validació tècnica, l'aprovació del club i la revisió de l'assessor (dictamen de Nereu del 30/12/2026).

## Tractaments

| Tractament | Dades | Qui les escriu | Qui les llegeix | Base jurídica (per decidir) | Conservació actual |
|---|---|---|---|---|---|
| Compte | Nom, correu, nedador vinculat, qui ha donat el consentiment i quan | La família, en donar-se d'alta amb un codi del club | El mateix compte, els entrenadors que el porten, el coordinador | Consentiment del representant legal? | Fins que es dona de baixa |
| Marques i sèries | Resultats publicats per la Federació Andorrana de Natació | Procés automàtic | El mateix nedador i els entrenadors | Interès legítim del club? Dades ja públiques | Temporada |
| «Com estàs» | Energia, son, ànim, duresa, molèsties (on, des de quan, com), comentaris | El nedador i, als petits, també la família | Els entrenadors que el porten i el coordinador. La duresa arriba a la planificació només com a mitjana de grup amb tres respostes o més | **Pot incloure dades de salut (categoria especial)**. Consentiment explícit? | Sense termini definit: **cal decidir-lo** |
| Objectius propis | Prova i temps | El nedador | Ell i els entrenadors que el porten | Consentiment? | Fins a la baixa |
| Objectius acordats, comentaris, tècnica, assoliments | Text de l'entrenador i la percepció del nedador (Sí, A vegades, Encara no) | Entrenadors i nedador | El nedador (només el publicat) i els entrenadors que el porten | Interès legítim / execució de l'activitat esportiva? | Fins a la baixa |
| Assistència | Dies i estat | Entrenadors | Entrenadors. El nedador no veu faltes ni percentatge | Interès legítim? | Temporada |
| Notes sense nom | Categoria, dia, text | El nedador, sense compte | Només el coordinador | Vegeu la secció «Notes sense nom» | Fins que s'esborren |
| **Fase 3: reflexió** | Tres respostes breus i opcions | El nedador, **només si decideix enviar-la** | Els entrenadors que el porten i el coordinador | Consentiment? | 12 mesos (provisional) |

Cap d'aquestes dades s'envia a Nereu ni a cap model d'intel·ligència artificial. L'app dels nedadors no té analítica ni scripts de tercers (`scripts/test-reflexions-dades.cjs` ho comprova).

## Encarregats del tractament i allotjament

- **Supabase** (base de dades i comptes). Projecte a la regió `eu-west-3` (París, Unió Europea). Pla gratuït. **Cal revisar-ne el contracte d'encàrrec i com fa les còpies de seguretat.**
- **GitHub Pages** serveix els fitxers de l'app (no les dades). El repositori és públic i no conté dades de nedadors.
- **Google Fonts** serveix les lletres: el navegador es connecta a Google i li dona la seva adreça IP. Es podria evitar servint-les des del mateix web.
- **YouTube (sense galetes)**, només quan el nedador obre un vídeo d'exercicis.

Cal que l'assessor valori si hi ha transferències internacionals (Supabase i GitHub són empreses dels Estats Units).

## Qui veu què

- **Entrenadors:** només els nedadors dels grups que tenen assignats (`coach_access.grups`). Quan un nedador canvia de grup, l'entrenador anterior en perd l'accés immediatament (provat a `scripts/test-reflexions.sql`).
- **Coordinador:** ho veu tot (`coach_access.tot`). Nereu demana que aquest accés sigui justificat per les seves funcions, no indiscriminat. **Pendent de decidir:** si el coordinador ha de llegir les reflexions de nedadors que no entrena.
- **Famílies:** el compte el dona d'alta el representant legal i sovint el comparteix amb el nedador. Qui entra al compte veu tot el que hi ha escrit el nedador i tot el que li ha publicat l'entrenador. L'app ho diu al costat de cada camp de text i a la pàgina Privacitat. Comptes diferents (també germans) no es veuen entre ells.
- **Nedadors:** no es veuen entre ells ni es poden enviar missatges.

## Reflexió després de la competició (fase 3)

- **Prova pilot:** per defecte no la té ningú. L'entrenador l'activa nedador per nedador (`swimmer_settings.reflexio`), i el servidor no n'accepta cap de qui no la tingui activada. Si l'apaga, les ja enviades es mantenen fins que el nedador les esborri.
- Apareix a Avui els 10 dies després d'una competició on ha nedat. És voluntària: «Ara no» l'amaga.
- Les tres preguntes de Nereu, amb opcions per tocar. Text lliure (fins a 280 caràcters per resposta) a partir del nivell 3, i l'entrenador ho pot canviar per a cada nedador (`swimmer_settings.reflexio_text`). El servidor rebutja el text si l'entrenador ha dit que no. Nereu remarca que el nivell no determina el permís legal ni la maduresa.
- **No es comparteix per defecte.** El nedador tria «Envia-ho a l'entrenador» o «No compartir amb el club». La segona opció tanca sense guardar res: ni al servidor ni al mòbil (provat a `scripts/e2e/reflexio.cjs`, que mira totes les peticions del navegador i l'emmagatzematge local). Les reflexions enviades tampoc no es copien al mòbil.
- El nedador pot esborrar les que ha enviat. Cada enviament nou esborra les de més de 12 mesos. Si el compte es dona de baixa, s'esborren.
- **No es pot garantir** que desaparegui al moment de totes les còpies de seguretat del proveïdor. L'app no ho promet.
- Avís fix: «Aquesta app no és un servei d'urgències i ningú no la mira a tota hora.»

## L'avís automàtic (FLAG)

- **Què fa:** a «Com estàs», busca una llista fixa de paraules en català i castellà que poden indicar un cop, una agressió, insults o por (`FLAG` a `nedadors/app.js`). Si en troba, la fitxa de l'entrenador mostra «Revisa-ho amb calma».
- **On:** només al navegador de l'entrenador, en el moment de llegir. No es desa cap marca ni puntuació ni s'avisa ningú més.
- **Límits:** té falsos positius («un cop de peu a la paret») i se n'escapen moltes situacions (ironia, faltes d'ortografia, altres llengües, coses dites sense aquestes paraules). No diagnostica res ni substitueix la lectura de l'entrenador.
- **No s'aplica a les reflexions** fins que el club l'hagi revisat (`scripts/test-reflexions-dades.cjs` ho comprova).

## Notes sense nom

Abans es deien «anònimes». La taula `anon_notes` no guarda el compte ni el nom, però:

- s'envien amb la sessió iniciada, i els registres tècnics del proveïdor (adreça IP i sessió de cada petició) es conserven uns dies;
- en un club petit, el dia i el contingut poden permetre reconèixer qui l'ha escrita.

Per això ara l'app en diu «nota sense nom» i ho explica. Només les llegeix el coordinador.

## Protocol davant d'un contingut preocupant

Segons el Govern d'Andorra ([font oficial](https://www.govern.ad/ca/tematiques/familia-collectius-i-assumptes-socials/collectius/infancia-i-joventut/infancia/notificacio-d-una-situacio-de-risc-d-un-infant-o-adolescent), comprovada el 30/12/2026):

- **Possible abús sexual o maltractament físic:** Protocol d'Actuació Immediata (PAI), trucant directament a la Policia, al **110** o al **872 000**.
- **Situació de risc o desemparament:** Protocol de Notificació i Actuació Social (PAS), omplint el formulari que correspongui.

L'entrenador escolta, protegeix i deriva. No investiga, no interroga i no confronta possibles responsables. En una situació urgent no s'espera l'endemà ni la persona de referència. La fitxa de l'entrenador porta aquests passos al costat de les reflexions.

**Pendent del club:** nomenar la persona de referència i el suplent, posar el protocol per escrit i donar-lo a conèixer a tots els entrenadors.

## Drets

Accés, rectificació, supressió i retirada del consentiment: avui es demanen als entrenadors, que esborren el compte i totes les dades (`coach_delete_user`). Les reflexions, a més, les pot esborrar el mateix nedador.

## Pendent abans d'activar la fase 3

1. Revisió de l'assessor: bases jurídiques, autoritzacions dels representants legals, dades de salut de «Com estàs», necessitat d'una avaluació d'impacte, encarregats i transferències.
2. Termini de conservació de «Com estàs» i confirmació del de les reflexions.
3. Persona de referència, suplent i protocol escrit.
4. Decidir l'accés del coordinador a les reflexions.
5. Text definitiu de la pàgina Privacitat (avui diu que és provisional).
6. El botó «D'acord» o l'enviament d'una reflexió són accions informades, no un consentiment jurídic.
