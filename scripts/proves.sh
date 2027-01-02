#!/usr/bin/env bash
# Totes les proves. «rapides» (segons) les passa també l'actualització automàtica; «totes» hi afegeix SQL i navegador.
cd "$(dirname "$0")/.."; q=${1:-totes}; D=$(mktemp -d); trap 'rm -rf "$D"' EXIT
# Cada prova de navegador obre el seu servidor i el seu Chromium: quan n'hi ha massa alhora s'ofeguen i fallen per temps, no pel codi.
MAX=${MAX:-$(( $(nproc 2>/dev/null || echo 4) + 2 ))}
va(){ local n=$1; shift; while [ "$(jobs -rp | wc -l)" -ge "$MAX" ]; do wait -n; done; { if "$@" >"$D/$n" 2>&1; then echo ok; else echo ko; fi; } >"$D/$n.r" & }
for f in *.js shared/*.js nedadors/*.js scripts/*.js; do node --check "$f" || exit 1; done
for t in scripts/test-*.cjs; do va "$(basename "$t" .cjs)" node "$t"; done
va test-minimes-check python3 scripts/test-minimes-check.py
if [ "$q" = totes ]; then va test-sql scripts/test-sql.sh; va test-copia scripts/test-copia.sh; va prova-alhora node scripts/prova-alhora.cjs; for t in scripts/e2e/*.cjs; do [ "$(basename "$t")" = servidor.cjs ] || va "e2e-$(basename "$t" .cjs)" node "$t"; done; fi
wait; f=0; for r in "$D"/*.r; do n=$(basename "$r" .r); if [ "$(cat "$r")" = ok ]; then echo "✓ $n"; else f=1; echo "✗ $n"; cat "$D/$n"; fi; done; exit $f
