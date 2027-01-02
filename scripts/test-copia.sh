#!/usr/bin/env bash
# Assaig sencer de la migració: còpia, aplicar, treballar-hi, desfer, perdre dades, restaurar i comprovar l'empremta. En un Postgres temporal, amb dades inventades.
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=$(ls -d /usr/lib/postgresql/*/bin | tail -1); D=$(mktemp -d); PORT=${PORT:-54997}
RUN=(); if [ "$(id -u)" = 0 ]; then chown postgres "$D"; RUN=(runuser -u postgres --); fi
trap '"${RUN[@]}" "$BIN/pg_ctl" -D "$D/db" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$D"' EXIT
"${RUN[@]}" "$BIN/initdb" -D "$D/db" -U postgres -A trust >/dev/null; "${RUN[@]}" "$BIN/pg_ctl" -D "$D/db" -o "-p $PORT -k $D -c listen_addresses='' -c fsync=off" -w start >/dev/null
p(){ psql -h "$D" -p "$PORT" -U postgres -v ON_ERROR_STOP=1 -qAt "$@"; }
for f in scripts/sql/stub-supabase.sql nedadors/supabase.sql scripts/sql/exercicis-prod.sql nedadors/assistencia.sql nedadors/planificacio.sql nedadors/perfil.sql nedadors/acces.sql nedadors/nuvol.sql nedadors/desenvolupament.sql nedadors/convocatories.sql nedadors/competicions.sql scripts/sql/abans-concurrencia.sql; do p -f $f >/dev/null; done
p -f scripts/sql/empremta.sql >"$D/e1"; p -f scripts/sql/copia-concurrencia.sql >"$D/copia.sql"
p -f nedadors/concurrencia.sql >/dev/null; { echo "set cne.reobre_escriptures='si';"; cat nedadors/concurrencia.down.sql; } >"$D/down.sql"; p -f "$D/down.sql" >/dev/null
p -f scripts/sql/empremta.sql >"$D/e2"; diff "$D/e1" "$D/e2" || { echo 'HA FALLAT: desfer la migració no torna al punt de partida'; exit 1; }
# El pitjor cas: s'ha perdut tot.
p -c "delete from public.swimmer_goals; delete from public.event_prefs; drop function public.goal_percep(bigint,int,text); drop policy \"entrenadors\" on public.swimmer_goals; revoke all on public.event_prefs from authenticated"
p -f "$D/copia.sql" >/dev/null; p -f scripts/sql/empremta.sql >"$D/e3"; diff "$D/e1" "$D/e3" || { echo 'HA FALLAT: la còpia no ho torna tot'; exit 1; }
p -f "$D/copia.sql" >/dev/null; p -f scripts/sql/empremta.sql | diff "$D/e1" - || { echo 'HA FALLAT: restaurar dues vegades canvia alguna cosa'; exit 1; }
# I es pot tornar a aplicar sobre el que s'ha restaurat.
p -f nedadors/concurrencia.sql >/dev/null; p -f scripts/sql/despres-concurrencia.sql; p -F ' | ' -f scripts/sql/permisos.sql >"${PERMISOS:-$D/perm}"
{ echo "set cne.clau='previ';"; cat scripts/sql/inventari-nedador.sql; } >"$D/inv.sql"; p -f "$D/inv.sql" | grep -v '|0$' | sort | tr '\n' ' ' | grep -qx 'event_prefs|1 swimmer_goal_log|[0-9]* swimmer_goals|3 ' || { echo "HA FALLAT: l'inventari"; p -f "$D/inv.sql"; exit 1; }
echo 'Còpia, marxa enrere i restauració: correctes'
