#!/usr/bin/env bash
# Assaig dels tres procediments de recuperació i de la supressió (nedadors/CONCURRENCIA.md, SUPRESSIO.md). Postgres temporal, nedadors inventats.
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=${PGBIN:-$(ls -d /usr/lib/postgresql/*/bin | sort -V | tail -1)}; D=$(mktemp -d); PORT=${PORT:-54997}
RUN=(); if [ "$(id -u)" = 0 ]; then chown postgres "$D"; RUN=(runuser -u postgres --); fi
trap '"${RUN[@]}" "$BIN/pg_ctl" -D "$D/db" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$D"' EXIT
"${RUN[@]}" "$BIN/initdb" -D "$D/db" -U postgres -A trust >/dev/null; "${RUN[@]}" "$BIN/pg_ctl" -D "$D/db" -o "-p $PORT -k $D -c listen_addresses='' -c fsync=off" -w start >/dev/null
export PGOPTIONS='-c client_min_messages=warning'; DB=postgres; p(){ psql -h "$D" -p "$PORT" -U postgres -d "$DB" -v ON_ERROR_STOP=1 -qAt "$@"; }
mal(){ echo "HA FALLAT: $1"; exit 1; }
# amb «posa» davant d'un fitxer: el que s'escriuria a la mateixa pestanya de l'SQL Editor
amb(){ { echo "$1"; cat "$2"; } >"$D/tmp.sql"; p -f "$D/tmp.sql"; }
val(){ [ "$(p -c "$1")" = "$2" ] || { echo "  $1"; echo "  esperava: $2"; echo "  és:       $(p -c "$1")"; mal "$3"; }; }
no(){ if "${@:2}" >/dev/null 2>"$D/err"; then mal "havia de negar-s'hi: $1"; fi; grep -q "$1" "$D/err" || { cat "$D/err"; mal "esperava $1"; }; }
E=scripts/sql/empremta.sql; EC=scripts/sql/empremta-completa.sql; C=scripts/sql/copia-concurrencia.sql
for f in scripts/sql/stub-supabase.sql nedadors/supabase.sql scripts/sql/exercicis-prod.sql nedadors/assistencia.sql nedadors/planificacio.sql nedadors/perfil.sql nedadors/acces.sql nedadors/nuvol.sql nedadors/desenvolupament.sql nedadors/convocatories.sql nedadors/competicions.sql scripts/sql/abans-concurrencia.sql; do p -f $f >/dev/null; done

# ── A. Abans i després de la migració ──
p -f $E >"$D/e1"; p -f $C >"$D/copia0.sql"
p -f nedadors/concurrencia.sql >/dev/null; p -f nedadors/supressio.sql >/dev/null
p -f "$D/copia0.sql"; no MIGRACIO_APLICADA p -f scripts/sql/torna-definicions.sql
val "select has_table_privilege('authenticated','public.swimmer_goals','insert,update,delete')" f "recuperar la còpia obre permisos"
p -f nedadors/supressio.down.sql; amb "set cne.reobre_escriptures='si';" nedadors/concurrencia.down.sql >/dev/null
p -f $E >"$D/e2"; diff "$D/e1" "$D/e2" || mal 'desfer la migració no torna al punt de partida'
p -c "drop function public.goal_percep(bigint,int,text); drop policy \"entrenadors\" on public.swimmer_goals; revoke all on public.event_prefs from authenticated"; p -f scripts/sql/torna-definicions.sql
p -f $E | diff "$D/e1" - || mal 'les definicions no tornen'
p -f nedadors/concurrencia.sql >/dev/null; p -f nedadors/supressio.sql >/dev/null; p -f scripts/sql/despres-concurrencia.sql
echo '  ✓ còpia, marxa enrere i definicions; amb la migració aplicada, la còpia no reobre res'

# ── Un club petit, treballant ──
U=00000000-0000-0000-0000-0000000000
p >/dev/null <<SQL
insert into public.invites(code,role,name,swimmer_id) values('F','entrenador','Cap',null),('C','entrenador','Ex',null),('A','nedador','Ona','ona-f'),('B','nedador','Biel','biel-i'),('M','nedador','Mar','mar-v');
insert into auth.users(id,raw_user_meta_data) values('${U}f1','{"code":"F"}'),('${U}c1','{"code":"C"}'),('${U}a1','{"code":"A"}'),('${U}b1','{"code":"B"}'),('${U}d1','{"code":"M"}');
insert into public.assist_groups(id,name,members) values('g1','U','[{"k":"ona-f","n":"Ona"},{"k":"biel-i","n":"Biel"},{"k":"mar-v","n":"Mar"}]');
insert into public.coach_access(user_id,tot) values('${U}f1',true),('${U}c1',true) on conflict(user_id) do update set tot=true;
insert into public.comp_calendari(ev,fins,proves,font_at) values('e',current_date+20,'{100|Lliure,50|Esquena}',now()-interval '1 day');
insert into public.coach_sync(swimmer_key,name) values('biel-i','Biel'),('mar-v','Mar');insert into public.sync_docs(kind,owner,id,data) values('ned','00000000-0000-0000-0000-000000000000','mar-v','{"n":"Mar"}');
insert into public.assist_sessions(id,group_id,day,time) values('s1','g1',current_date,'18:00');insert into public.assist_marks(session_id,swimmer_key,name,status) values('s1','mar-v','Mar','p'),('s1','ona-f','Ona','p');
insert into public.club_data(id,data) values('resultats','{"swimmers":[{"id":"ona-f","name":"Ona"},{"id":"mar-v","name":"Mar"}],"marks":[{"s":"ona-f","t":1},{"s":"mar-v","t":2}],"ranks":{"season":"x","list":[{"s":"mar-v"}]},"gone":[]}'),('series','{"docs":[{"ev":"x","club":[{"sid":"mar-v"},{"sid":"ona-f"}]}]}'),('baixes','["antic"]');
set role authenticated;select set_config('request.jwt.claims','{"sub":"${U}f1"}',false);
select public.goal_crea(gen_random_uuid(),k,'proces',t,null,null,'["Un d''apòstrof \\\\ i <b> & \\"cometes\\"","Dos"]',null) from (values('ona-f','O1'),('ona-f','O2'),('ona-f','O3'),('biel-i','B1'),('mar-v','M1')) v(k,t);
select public.goal_confirma(id,steps->0->>'id',true,0) from public.swimmer_goals where title in('O1','O2','O3');
select set_config('request.jwt.claims','{"sub":"${U}a1"}',false);select public.pref_posa('e','100|Lliure','v',0,1),public.pref_posa('e','50|Esquena','n',0,1);
reset role;
SQL
p -f $C >"$D/copia1.sql"; val "select to_regclass('copia.files') is not null" t x
T0=$(p -c "select now()"); createdb -h "$D" -p "$PORT" -U postgres -T postgres vell    # fa de còpia de tota la base, com la de Supabase
p -f "$D/copia1.sql"; val "select count(*) from copia.files f join public.swimmer_goals g on f.taula='swimmer_goals' and f.j=to_jsonb(g)" "$(p -c 'select count(*) from public.swimmer_goals')" 'la còpia no és idèntica'
g(){ p -c "select id from public.swimmer_goals where title='$1'"; }; O1=$(g O1); O2=$(g O2); O3=$(g O3); B1=$(g B1); M1=$(g M1); P0(){ p -c "select steps->0->>'id' from public.swimmer_goals where id=$1"; }
# Després de la còpia la gent continua: l'Ona respon. I la Mar marxa del club: s'esborra el seu compte.
p >/dev/null -c "set role authenticated;select set_config('request.jwt.claims','{\"sub\":\"${U}a1\"}',false);select public.goal_percep($O1,'$(P0 $O1)','mig',0);" -c "select public.pref_posa('e','50|Esquena','i',1,1)"
p -c "delete from auth.users where id='${U}d1'"; val "select count(*) from public.swimmer_goals where id=$M1" 0 'el compte esborrat deixa objectius'

# ── B. Procediment 1: files perdudes ──
p -c "delete from public.swimmer_goals where id=$O3"                                                # esborrat des de l'administració: consta
p -c "begin; alter table public.swimmer_goals disable trigger user; alter table public.event_prefs disable trigger user; delete from public.swimmer_goals where id=$B1; delete from public.event_prefs where swimmer_key='ona-f'; alter table public.swimmer_goals enable trigger user; alter table public.event_prefs enable trigger user; commit"   # una pèrdua, sense rastre
p -f $EC >"$D/a"; p -f scripts/sql/recupera-perdudes.sql >"$D/r"; p -f $EC | diff "$D/a" - || mal 'només mirar ja ha canviat alguna cosa'
[ "$(cut -d'|' -f3 "$D/r" | sort | uniq -c | tr -s ' ' | tr '\n' ';')" = " 1 NO: consta com a eliminat. Si va ser un error, posa'l a cne.inclou; 1 NO: nedador suprimit; 2 es recupera;" ] || { cat "$D/r"; mal 'la llista de perdudes'; }
p -c "create table public._o as select to_jsonb(g) j from public.swimmer_goals g where id in ($O1,$O2)"
amb "set cne.fes='si';" scripts/sql/recupera-perdudes.sql >/dev/null
val "select (g.steps->0->>'id'=(f.j#>>'{steps,0,id}'))::text||(g.steps->0->>'t'=(f.j#>>'{steps,0,t}'))||(g.steps->0->>'er') from public.swimmer_goals g join copia.files f on f.taula='swimmer_goals' and (f.j->>'id')::bigint=g.id where g.id=$B1" truetrue1 'B1 no torna com era'
val "select prefs::text||(revs->'50|Esquena'->>'r')||(revs->'50|Esquena'->>'v') from public.event_prefs where swimmer_key='ona-f'" '{"100|Lliure": "v", "50|Esquena": "n"}21' 'les preferències no tornen'
val "select count(*) from public.swimmer_goals where id in ($M1,$O3)" 0 'ha tornat un nedador suprimit o un objectiu eliminat'; val "select count(*) from public._o join public.swimmer_goals g on _o.j=to_jsonb(g)" 2 'ha tocat files que ja hi eren'
amb "set cne.fes='si';set cne.inclou='$O3, $M1';" scripts/sql/recupera-perdudes.sql >/dev/null; val "select (select steps->0->>'e' from public.swimmer_goals where id=$O3)||(select count(*) from public.swimmer_goals where id=$M1)" true0 'un eliminat per error torna; la suprimida, ni demanant-ho'
p -f $EC >"$D/a"; amb "set cne.fes='si';" scripts/sql/recupera-perdudes.sql >/dev/null; p -f $EC | diff "$D/a" - || mal 'repetir-ho canvia alguna cosa'
echo '  ✓ 1. files perdudes: tornen amb les respostes; ni els suprimits ni el que consta com a eliminat'

# ── C. Procediment 2: valors alterats ──
p -c "update public.swimmer_goals set steps=jsonb_set(steps,'{0,e}','null'),title='Un altre títol' where id=$O2" -c "update public.event_prefs set prefs=prefs||'{\"100|Lliure\":\"n\"}' where swimmer_key='ona-f'"
p -f $EC >"$D/a"; p -F '~' -f scripts/sql/recupera-valors.sql >"$D/r"; p -f $EC | diff "$D/a" - || mal 'només mirar ja ha canviat alguna cosa'
[ "$(cut -d'~' -f1 "$D/r" | sed "s/$(P0 $O1)/P/;s/$(P0 $O2)/P/" | sort | tr '\n' ' ')" = "$(printf '%s\n' "goal:$O1:P:n" "goal:$O2:P:e" "goal:$O2:title" 'pref:ona-f:e:100|Lliure' | sort | tr '\n' ' ')" ] || { cat "$D/r"; mal 'les diferències'; }
grep -q "^goal:$O1:.*compte del nedador" "$D/r" && grep -q "^goal:$O2:title~O2~Un altre títol~.*administració" "$D/r" || { cat "$D/r"; mal 'qui ho va canviar'; }
amb "set cne.tria='goal:$O2:$(P0 $O2):e; goal:$O2:title; pref:ona-f:e:100|Lliure';" scripts/sql/recupera-valors.sql >/dev/null
val "select title||(steps->0->>'e')||(steps->0->>'er') from public.swimmer_goals where id=$O2" O2true3 'O2 no queda corregit, o la revisió no puja'; val "select prefs->>'100|Lliure' from public.event_prefs where swimmer_key='ona-f'" v 'la preferència'
val "select steps->0->>'n' from public.swimmer_goals where id=$O1" mig 'ha trepitjat la resposta posterior de la nedadora'
no CODI_DESCONEGUT amb "set cne.tria='goal:999:title';" scripts/sql/recupera-valors.sql
echo '  ✓ 2. valors alterats: només els triats, amb revisió i històric; el que s'\''ha fet després es queda'

# ── D. Procediment 3: sencera ──
p -f $EC >"$D/a"; p -f scripts/sql/restaura-completa.sql >"$D/r"; p -f $EC | diff "$D/a" - || mal 'només mirar ja ha canviat alguna cosa'; grep -q 'files de suprimits que no tornen|1' "$D/r" || { cat "$D/r"; mal 'no compta la suprimida'; }
ER=$(p -c "select steps->0->>'er' from public.swimmer_goals where id=$O2")
amb "set cne.restaura='si';" scripts/sql/restaura-completa.sql >/dev/null
val "select count(*) from copia.files f left join public.swimmer_goals g on g.id=(f.j->>'id')::bigint where f.taula='swimmer_goals' and (g.id is null or (select jsonb_agg(x-'nr'-'er') from jsonb_array_elements(g.steps) x) is distinct from (select jsonb_agg(case when x->>'e'='false' then x||'{\"e\":null,\"ed\":null}' else x end-'nr'-'er') from jsonb_array_elements(f.j->'steps') x) or g.status<>f.j->>'status')" 1 'només ha de faltar la de la suprimida'
val "select (select (steps->0->>'er')::int from public.swimmer_goals where id=$O2)>$ER" t 'una pantalla vella hi podria escriure'; val "select has_table_privilege('authenticated','public.swimmer_goals','insert,update,delete')" f 'reobre permisos'; val "select count(*) from public.suprimits_que_hi_son()" 0 'ha tornat algú suprimit'
val "select count(*)>0 from copia.abans_goals" t 'no desa el que hi havia'
echo '  ✓ 3. sencera: com a la còpia, sense reobrir permisos ni tornar suprimits, i guardant el que hi havia'

# ── E. Supressió demanada ──
inv(){ amb "set cne.clau='$1';set cne.nom='$2';" scripts/sql/inventari-nedador.sql | grep -v '|0$' | sort | tr '\n' ' '; }
p -c "set role authenticated" -c "do \$\$ begin perform public.suprimeix_nedador('ona-f'); raise exception 'HI ARRIBA'; exception when insufficient_privilege then null; end \$\$"
p -c "select * from public.suprimeix_nedador('mar-v')" >/dev/null; [ "$(inv mar-v Mar)" = 'club_data|2 ' ] || { inv mar-v Mar; mal 'en queden dades'; }     # només la llista de baixes, a dos llocs: és el que impedeix que torni
val "select (data ? 'mar-v')::text||(data ? 'antic') from public.club_data where id='baixes'" truetrue 'la llista de baixes'; val "select (data->'gone' ? 'mar-v')::text||jsonb_array_length(data->'swimmers')||jsonb_array_length(data->'marks')||jsonb_array_length(data#>'{ranks,list}') from public.club_data where id='resultats'" true110 'els resultats'
val "select jsonb_array_length(data#>'{docs,0,club}') from public.club_data where id='series'" 1 'les sèries'; val "select count(*) from public.assist_marks where swimmer_key='ona-f'" 1 'ha tocat algú altre'
p -c "select * from public.suprimeix_nedador('mar-v')" >/dev/null; val "select count(*) from public.suprimits" 2 'repetir-la'; p -c "insert into public.coach_sync(swimmer_key,name) values('mar-v','Mar')"; val "select lloc||files from public.suprimits_que_hi_son()" coach_sync1 'una reimportació ha de sortir'; p -c "delete from public.coach_sync where swimmer_key='mar-v'"
echo '  ✓ supressió: no en queda res a la base, no torna sola i, si algú la torna a pujar, es veu'

# ── F. Tota la base torna a una còpia d'abans de la supressió i de treure l'accés a un entrenador ──
p -c "update public.coach_access set tot=false where user_id='${U}c1'"; p -f $C >"$D/copia2.sql"
DB=vell; p -c "insert into public.swimmer_goals(swimmer_key,kind,title) select 'mar-v','proces','Vell' where not exists (select 1 from public.swimmer_goals where swimmer_key='mar-v')"; val "select (select tot from public.coach_access where user_id='${U}c1')::text||(select count(*) from public.profiles where swimmer_id='mar-v')" true1 'la còpia vella ho havia de tornar'
p -f "$D/copia2.sql"; no FALTA_LA_DATA p -f scripts/sql/tanca-despres.sql; amb "set cne.copia_base='$T0';" scripts/sql/tanca-despres.sql >"$D/r"; [ "$(wc -l <"$D/r")" = 3 ] || { cat "$D/r"; mal 'què cal tornar a tancar'; }
amb "set cne.copia_base='$T0';set cne.fes='si';" scripts/sql/tanca-despres.sql >/dev/null
val "select (select tot from public.coach_access where user_id='${U}c1')::text||(select count(*) from public.profiles where swimmer_id='mar-v')||(select count(*) from public.swimmer_goals where swimmer_key='mar-v')||(select tot from public.coach_access where user_id='${U}f1')||(select count(*) from public.suprimits_que_hi_son())" false00true0 'una còpia de tota la base ha reobert accessos o ha tornat una suprimida'
val "select count(*)>0 from public.swimmer_goals where swimmer_key='ona-f'" t 'ha esborrat de més'
echo '  ✓ còpia de tota la base: es tornen a tancar accessos, comptes i supressions'
p -F ' | ' -f scripts/sql/permisos.sql >"${PERMISOS:-$D/perm}"
echo "Còpia, recuperació i supressió: correctes (Postgres $(p -c 'show server_version' | cut -d' ' -f1))"
