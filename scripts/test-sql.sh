#!/usr/bin/env bash
# Prova totes les migracions i els permisos en un Postgres temporal, amb nedadors inventats. No toca Supabase.
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=$(ls -d /usr/lib/postgresql/*/bin | tail -1); D=$(mktemp -d); PORT=${PORT:-54999}
RUN=(); if [ "$(id -u)" = 0 ]; then chown postgres "$D"; RUN=(runuser -u postgres --); fi
trap '"${RUN[@]}" "$BIN/pg_ctl" -D "$D/db" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$D"' EXIT
"${RUN[@]}" "$BIN/initdb" -D "$D/db" -U postgres -A trust >/dev/null
"${RUN[@]}" "$BIN/pg_ctl" -D "$D/db" -o "-p $PORT -k $D -c listen_addresses='' -c fsync=off" -w start >/dev/null
q(){ psql -h "$D" -p "$PORT" -U postgres -v ON_ERROR_STOP=1 -qAt -d "$1" -f "$2" >"$D/out" 2>"$D/err" || { cat "$D/err" >&2; echo "HA FALLAT: $2" >&2; exit 1; }; grep -h 'OK$' "$D/out" || true; }
nova(){ createdb -h "$D" -p "$PORT" -U postgres "$@"; }
# Cada prova corre en una còpia neta.
N=0; prova(){ N=$((N+1)); nova "c$N" -T prod; q "c$N" "$1"; }
# 1. Com producció avui.
nova prod; for f in scripts/sql/stub-supabase.sql nedadors/supabase.sql scripts/sql/exercicis-prod.sql nedadors/assistencia.sql nedadors/planificacio.sql nedadors/perfil.sql; do q prod "$f"; done
for t in scripts/test-assistencia.sql scripts/test-planificacio.sql scripts/test-perfil.sql; do prova "$t"; done
# 2. Un entrenador que ja existia abans d'acces.sql ha de seguir veient-ho tot.
q prod scripts/sql/abans-acces.sql; q prod nedadors/acces.sql; q prod nedadors/nuvol.sql
prova scripts/test-acces.sql; prova scripts/test-nuvol.sql
# Fase 2 de CNE Nedadors: objectius, comentaris i nivell. Es pot desfer i tornar a posar.
q prod nedadors/desenvolupament.sql; prova scripts/test-desenvolupament.sql; prova scripts/test-acces.sql; q prod nedadors/desenvolupament.down.sql; prova scripts/test-acces.sql; q prod nedadors/desenvolupament.sql; prova scripts/test-desenvolupament.sql
q prod nedadors/convocatories.sql; prova scripts/test-convocatories.sql
# Informació de la competició i relleus: aplicar, desfer i tornar a aplicar sense perdre les convocatòries.
q prod nedadors/competicions.sql; prova scripts/test-competicions.sql; prova scripts/test-convocatories.sql; q prod nedadors/competicions.down.sql; prova scripts/test-convocatories.sql; q prod nedadors/competicions.sql; prova scripts/test-competicions.sql; q prod nedadors/competicions.down.sql
# Dos mòbils alhora i permisos amb comptes ficticis: aplicar, desfer i tornar a aplicar.
q prod scripts/sql/abans-concurrencia.sql; q prod nedadors/concurrencia.sql; q prod scripts/sql/despres-concurrencia.sql; prova scripts/test-concurrencia.sql; prova scripts/test-acces.sql; prova scripts/sql/anada-i-tornada.sql
enrere(){ { echo "set cne.reobre_escriptures='si';"; cat nedadors/concurrencia.down.sql; } >"$D/enrere.sql"; q prod "$D/enrere.sql"; }
enrere; q prod scripts/sql/despres-concurrencia.sql; q prod scripts/sql/treu-concurrencia.sql; prova scripts/test-desenvolupament.sql; prova scripts/test-acces.sql; q prod nedadors/concurrencia.sql; prova scripts/test-concurrencia.sql; enrere
q prod nedadors/convocatories.down.sql
# Proposta encara no aplicada: les files de setmana, i la marxa enrere.
q prod nedadors/setmanes.sql; prova scripts/test-setmanes.sql; prova scripts/test-acces.sql; q prod nedadors/setmanes.down.sql; prova scripts/test-acces.sql
# Proposta encara no aplicada: preparació física, i la marxa enrere. Amb REGISTRE=fitxer, hi desa cada intent, l'esperat i l'obtingut.
q prod nedadors/preparacio.sql; q prod nedadors/preparacio-cataleg.sql; q prod nedadors/preparacio-cataleg.sql; prova scripts/test-preparacio.sql; prova scripts/registre-preparacio.sql; [ -z "${REGISTRE:-}" ] || grep '^{' "$D/out" >"$REGISTRE"; prova scripts/test-acces.sql; q prod nedadors/preparacio.down.sql; prova scripts/test-acces.sql; q prod nedadors/preparacio.sql; q prod nedadors/preparacio-cataleg.sql; prova scripts/test-preparacio.sql; q prod nedadors/preparacio.down.sql
# 3. Es pot desfer i tornar a posar. Mentre hi hagi l'històric d'objectius, desenvolupament.down.sql s'hi nega.
if (q prod nedadors/desenvolupament.down.sql) 2>/dev/null; then echo "ha esborrat amb històric" >&2; exit 1; fi; q prod scripts/sql/treu-historic.sql
q prod nedadors/desenvolupament.down.sql; q prod nedadors/nuvol.down.sql; q prod nedadors/acces.down.sql; for t in scripts/test-assistencia.sql scripts/test-planificacio.sql scripts/test-perfil.sql; do prova "$t"; done; q prod nedadors/acces.sql; q prod nedadors/nuvol.sql; q prod nedadors/desenvolupament.sql; prova scripts/test-desenvolupament.sql
echo "SQL: migracions, permisos i marxa enrere correctes"
