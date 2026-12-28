# Registre de canvis

Els canvis que veuen els usuaris també són a `shared/novetats.js`.

## Sense publicar (branca `consolidacio`)

### Seguretat i privacitat
- Els noms i les marques només es carreguen amb compte i s'esborren del mòbil en sortir.
- Permisos per entrenador i grup, i codis d'invitació que caduquen als 14 dies. SQL preparat, no aplicat.
- `anon` perd els permisos de taula que no necessita. SQL preparat, no aplicat.
- Prova que cap text escrit per algú o vingut d'un altre web no s'executa a la pantalla.
- Polítiques d'exercicis de producció afegides al repositori, amb prova.

### Dades
- Sincronització amb versions entre mòbils i entrenadors. SQL preparat, no aplicat.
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
