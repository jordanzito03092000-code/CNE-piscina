# CNE Piscina i CNE Nedadors

Guia per a qui treballi en aquest repositori. Com està fet: [ARCHITECTURE.md](ARCHITECTURE.md). Què ve després: [ROADMAP.md](ROADMAP.md). Què ha canviat: [CHANGELOG.md](CHANGELOG.md).

## Què és

- **CNE Piscina** (arrel): app dels entrenadors del Club Natació Escaldes. Ritmes, competicions, resultats, assistència, planificació, entrenaments en directe, tests i Nereu.
- **CNE Nedadors** (`nedadors/`): app dels nedadors, la majoria menors, i de les seves famílies.

Són webs sense compilació: HTML, CSS i JavaScript servits per GitHub Pages, amb les dades privades a Supabase.

## Regles que no es negocien

1. **El repositori és públic.** Cap nom, marca, correu ni dada de cap nedador al codi, a les proves, a les captures, als commits ni als documents. Els noms de les proves són inventats.
2. **Res a producció sense el sí de l'entrenador responsable.** Es treballa en una branca. `main` és el que veuen els usuaris. El mateix val per al SQL de Supabase.
3. **Cap recomanació esportiva es presenta com a validada** si no l'han contrastat Nereu i l'entrenador responsable. L'estat és a `shared/criteris.js` i la pantalla el diu.
4. **Decideix l'entrenador.** L'app proposa. No aprova sessions, no canvia plans, resultats ni fitxes sense una confirmació.
5. **Càlculs i criteris, separats.** Una fórmula va al seu mòdul de `shared/`. Un número que és una decisió d'entrenador va a `shared/criteris.js`, i després es regenera [CRITERIS.md](CRITERIS.md).
6. **No s'inventen dades.** Si falta una marca, un parcial o una assistència, es diu que falta. Una estimació porta escrit que ho és.
7. **Els nedadors no veuen mai l'entrenament ni el tipus de sessió.** Sí el calendari de competicions.
8. **Les respostes de «Com estàs» no surten d'aquí:** ni a Nereu ni a cap model extern.
9. La veu està suspesa: no s'hi treballa.
10. No s'esborren dades, ni es reescriu l'historial, ni es fan migracions destructives sense permís explícit.

## Com es treballa

```
scripts/proves.sh rapides   # càlculs i fitxers, segons
scripts/proves.sh totes     # hi afegeix SQL i navegador, cap a un minut
node scripts/test-X.cjs     # una de sola
```

Cal Node 22, Postgres i Playwright amb Chromium. Les proves no toquen Supabase: aixequen un Postgres temporal.

- Si una prova falla, s'arregla la causa. No es treu ni se salta.
- Fitxer nou de l'app: s'afegeix a l'`index.html` i a la llista `FILES` del `sw.js` que toqui. `test-publicable` ho comprova.
- Cada publicació: puja la versió de `CACHE` als `sw.js` i afegeix una entrada a `shared/novetats.js`.
- `controls.json` té els controls que aturen la publicació. Només es marquen com a fets quan ho estan de veritat.
- Text que ve d'una persona o d'un altre web: sempre amb `esc()` abans d'anar a la pantalla. `e2e/injeccio.cjs` ho comprova.
- `fan-data.js`, `fan-estat.js`, `inscripcions.ics` i `minimes-estat.js` els genera el workflow. No s'editen a mà.
- Els passos d'un objectiu (`swimmer_goals.steps`) s'identifiquen per `id`, mai pel text ni per la posició.
- Taula nova a Supabase: amb RLS, sense permisos per a `anon`, amb la seva prova SQL i el fitxer per desfer-la.
- No es fa push de cap clon o branca anterior a la neteja de l'historial del 2 de gener de 2027 (n'hi va haver una altra el 26 de desembre de 2026).

## Estil

- Tot en català: codi, comentaris, pantalles i commits. «Viratges», mai «virats».
- Poc text i clar. Pensat per a un mòbil, amb les mans molles i a peu de piscina. S'ha de veure bé a 360, 390 i 430 px.
- Es respecta el disseny que hi ha. Sense marcs ni llibreries noves si no cal.
