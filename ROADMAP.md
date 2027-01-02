# Full de ruta

Cada fase acaba amb proves i amb el vistiplau de l'entrenador responsable. No hi ha dates: l'ordre el marca el que cal per a la següent.

## 1. Consolidar

- [x] Dades personals només amb compte
- [x] Permisos per entrenador i grup, amb marxa enrere
- [x] Sincronització amb versions
- [x] Proves de càlculs, permisos i navegador a cada canvi
- [x] Criteris separats dels càlculs, amb estat de validació
- [x] Fusionar a `main`
- [x] Aplicar el SQL a producció i comprovar-ho
- [ ] Font de Pages a «GitHub Actions», i entorn «autoritzacio» amb l'entrenador responsable com a revisor. Fins llavors una prova fallida no atura la publicació **(cal aprovació)**
- [ ] `nedadors/concurrencia.sql` i la branca `consolidacio-p0` **(cal aprovació)**
- [ ] Protegir `main` **(cal aprovació)**
- [ ] Activar la protecció de contrasenyes filtrades a Supabase, si el pla ho permet **(cal aprovació)**
- [ ] Commits antics amb dades: resposta de GitHub Support

## 2. Validar criteris

Nereu contrasta i l'entrenador responsable aprova, en aquest ordre:

1. Zones, marges i recuperacions, perquè tot el que es proposa en depèn. **Aprovat pel club el 28 de desembre.** Els estudis sostenen que cal distingir el descans parat del suau, no els minuts exactes: vegeu [CRITERIS.md](CRITERIS.md).
2. Referències de cada grup: les posa l'entrenador a «Dates i volum del pla». L'app ja no porta topalls per edat.
3. Cicles i calendari de tests.
4. Proves per competició i quines sessions van bé per a cada prova.

També els 16 entrenaments de la biblioteca marcats «per validar».

## 2b. Metodologia CNE

Coneixement aplicable, amb el mateix contingut per a entrenadors, nedadors i famílies, a diferent profunditat. En branca, sense publicar.

- [x] Tres primeres unitats escrites: energia i adaptació, tria i dosi dels exercicis, preparació mental
- [ ] Dictamen de Nereu i signatura de l'entrenador responsable, fitxa per fitxa
- [ ] Prova de comprensió amb nedadors, sense puntuar ni desar
- [x] Correccions del dictamen de Nereu del 2/1/2027 i unitat d'aprenentatge motor i pedagogia
- [x] Unitat de biomecànica i hidrodinàmica, ampliada amb el dictamen sobre la segona entrega; pendent de dictamen
- [x] Correccions del dictamen sobre la tercera entrega (2/1/2027) i unitat de planificació; pendents de dictamen
- [x] Correccions del dictamen sobre la quarta entrega (2/1/2027) i unitat de rendiment; pendent de dictamen
- [x] Unitat de salut, recuperació i desenvolupament integral (2/1/2027); pendent de dictamen
- [ ] Revisió de la unitat de salut per professionals: metge, nutricionista, psicòleg i fisioterapeuta
- [x] Unitat d'especificitat competitiva (2/1/2027); pendent de dictamen
- [x] Correccions dels dictàmens sobre les entregues cinquena, sisena i setena i del LAB v2.4 (2/1/2027); pendents que Nereu les confirmi
- [ ] Model 3D de les arribades
- [ ] Decidir si es desen els cicles comptats: és una dada nova de menors
- [ ] El club ha de dir qui és el referent de protecció dels menors, el circuit i la confidencialitat
- [x] Correccions del dictamen del CNE LAB sobre les metodologies 5, 6 i 7 (2/1/2027); pendents de dictamen
- [ ] Provar a la piscina els protocols nous: viratge, sortida i saber si ha après el gest
- [x] Metodologies 13 (vídeo i tecnologia) i 15 (acadèmia d'entrenadors i famílies): en branca, pendents de Nereu i de l'entrenador responsable
- [ ] Metodologies 8, 9, 10 i 14: completar les unitats que ja hi ha. L'11 espera revisió professional
- [ ] Laboratori de vídeo amb menors: no, fins que hi hagi permisos i referent de protecció
- [ ] Provar a la piscina els tres protocols nous. Falten el grup i les condicions

## 2c. Direcció esportiva

Una peça cada vegada, amb el vistiplau de Nereu i de l'entrenador responsable abans de passar a la següent.

- [x] Fil de la temporada, «Per què avui» i registre de decisions. En branca, sense publicar
- [x] Prioritat A, B o C per nedador i competició, amb objectiu i indicador. En branca. Falta llegir-hi les seves proves i explicar-les amb `UNITATS_COACH.prova`
- [x] Propostes diàries que llegeixin el fil: aigua, físic i combinat. En branca. Falta que el volum del complement depengui de l'objectiu
- [x] Previst, proposta, confirmat, fet, resposta i ajust, i replanificar una setmana. En branca
- [x] Motor de l'Acadèmia a la tasca, el dia complet, comparar models de periodització i avisos de descans. En branca, pendent de Nereu
- [x] Canvi de data, resposta del grup i criteris de cada proposta, amb cinc casos inventats per a Nereu. En branca
- [x] Dictamen del planificador: set estats, ordre de les propostes, absències, etapes, sis dimensions, pla de físic i vuit perspectives, amb cinc planificacions inventades noves. En branca, pendent de Nereu
- [x] Sis preguntes per bloc, les mateixes que la fitxa de traspàs. En branca
- [ ] Provar-ho amb un grup real i en un iPhone
- [ ] Acadèmia amb un sol índex: cerca, relacions entre fitxes i les àrees que falten
- [ ] Nereu contrasta el fil amb el que hi ha posat, sense dades personals **(cal aprovació)**

## 3. Unir la feina i el rendiment

- Validació amb dades reals: relacionar prescrit, executat, descans, condicions i calibratge (vegeu «Dades per validar els criteris» a [ARCHITECTURE.md](ARCHITECTURE.md)). Cap llindar fisiològic nou sense contrast previ amb Nereu.
- Abans d'analitzar: sessions de més enllà de les 30 del mòbil. Condicions de cada sèrie com a camps, amb els ajustos de Nereu: publicat el 29 de desembre de 2026.
- **Planificació, fase 1** (pla, directe i llista units; temporada sencera; una sola xifra de metres): publicada el 29 de desembre de 2026.
- `nedadors/setmanes.sql`, abans de donar accés a un entrenador amb només alguns grups **(cal aprovació)**.
- Metres de cada nedador visibles per a tots els entrenadors del grup: cal una columna a `assist_marks` **(cal aprovació)**.
- Planificació, fases següents, cadascuna quan Nereu i l'entrenador n'aprovin els criteris (vegeu «Planificació» a [CRITERIS.md](CRITERIS.md)): objectiu del cicle visible a la setmana i a la sessió, tipus i motius de variant, panell de càrrega, propostes de reajustament i Nereu llegint el pla. No han d'endarrerir el pilot.
- Càrrega real per nedador: metres i duresa del que ha fet, no del que estava previst.
- Veure junts, per nedador, assistència, càrrega, tests i marques.
- Revisar els llindars amb dades reals del club, criteri per criteri, i apuntar-ho al camp `dades`.
- Velocitat sota fatiga: recollir sèries i decidir després si cal un llindar de caiguda.

Condició: prou setmanes de llistes, sessions en directe i tests. Sense dades no se'n treuen conclusions.

**Exercicis en 3D**, publicats el 30 de desembre de 2026. Falta:

- Prova de comprensió amb nedadors de diferents categories i repàs de les animacions per part de Nereu.
- Signatura de les quantitats per l'entrenador responsable (`nedadors/exercicis-validacions.js`).
- Dotzena entrega (branca `sistema-fisic`, sense publicar): estils i habilitats revisats, 3D que es gira a totes les fitxes, ondulacions verticals i comparació d'observacions. Falta el dictamen de Nereu, la validació pràctica de l'entrenador i, per al seguiment real, el permís del club i de les famílies.
- Preparació física (branca `sistema-fisic`, sense publicar): aplicat el dictamen de Nereu sobre la quarta entrega. Falta que miri les animacions corregides en moviment i les propostes de les tandes C i D (material del club), dir quantes unitats de cada material hi ha i la tensió real de cada goma, provar la demostració en un iPhone, i que l'entrenador responsable signi permisos i dosis. El constructor ja és dins de la planificació, també a la branca.
- Fase 7 (mateixa branca): validar amb Nereu els textos d'«Aprèn», les rutines curtes, la taula que lliga cada tipus d'aigua amb el físic i la proposta conjunta. Provar les animacions en un iPhone.
- Fase 8 (mateixa branca): diverses sessions per dia, objectius, variants per nedador i acadèmia en 3D. Falta que Nereu miri els estils, les habilitats i els errors en moviment, que confirmi A10, A12, A13 i A14, i provar-ho tot, també la veu, en un iPhone.
- Permís i prescripció individual dins de l'app, que necessiten SQL **(cal aprovació)**.

**En estudi, quan els controls crítics estiguin tancats:**

1. Traspàs d'un grup entre entrenadors: objectius, treball recent i decisions pendents, amb permís limitat en el temps i sense dades de benestar. Cal una data de caducitat a `coach_access` **(SQL, cal aprovació)**.
2. Discrepàncies en resultats oficials: el resultat original, la font, el motiu i l'històric de revisió. No se sobreescriu mai el que diu la federació.
3. Mapa d'experiència competitiva per estil, distància i piscina: què ha nedat i què no. Sense rànquings de potencial ni recomanacions d'especialització.

## 4. Nereu amb la base de coneixement

- Seccions aprovades, amb versió, a disposició de les propostes.
- Cada resposta diu de quin document i de quins fets surt.
- Permisos mínims, sense dades de benestar i sense escriure res sense confirmació.

## Deute tècnic

- Els fitxers SQL s'apliquen a mà. Cal passar-los a migracions numerades ara que `acces` i `nuvol` ja són a producció.
- `nedadors/app.js` és un sol fitxer. Es partirà per pantalles quan s'hi hagi de tocar, no abans.
- `propostes`, `control` i els cicles de `plan` encara porten criteris a dins. Són al registre, però el valor no s'hi ha mogut.
- Branques antigues ja fusionades, per esborrar quan s'aprovi.

## Fora d'abast

Veu, contingut per a màsters i qualsevol decisió esportiva automàtica.
