#!/usr/bin/env bash
# Totes les proves. «rapides» (segons) les passa també l'actualització automàtica; «totes» hi afegeix SQL i navegador.
cd "$(dirname "$0")/.."; q=${1:-totes}; D=$(mktemp -d); trap 'rm -rf "$D"' EXIT; pids=()
# Cada prova de navegador obre el seu servidor i el seu Chromium: quan n'hi ha massa alhora s'ofeguen i fallen per temps, no pel codi.
MAX=${MAX:-$(( $(nproc 2>/dev/null || echo 4) + 2 ))}
va(){ local n=$1; shift; while [ "$(jobs -rp | wc -l)" -ge "$MAX" ]; do wait -n; done; { if "$@" >"$D/$n" 2>&1; then echo ok; else echo ko; fi; } >"$D/$n.r" & pids+=($!); }
for f in *.js shared/*.js nedadors/*.js scripts/*.js; do node --check "$f" || exit 1; done
for t in scripts/test-*.cjs; do va "$(basename "$t" .cjs)" node "$t"; done
va test-minimes-check python3 scripts/test-minimes-check.py
if [ "$q" = totes ]; then va test-sql scripts/test-sql.sh
  PESA=' servidor academia aprendre fisic laboratori unitats '; for t in scripts/e2e/*.cjs; do n=$(basename "$t" .cjs); case "$PESA" in *" $n "*) ;; *) va "e2e-$n" node "$t";; esac; done
  # Les que dibuixen en 3D sense targeta gràfica van al final i menys alhora: a GitHub s'ofegaven i fallaven per temps. L'acadèmia és la més llarga i va a trossos.
  MAX=${MAX3D:-$(( ($(nproc 2>/dev/null || echo 4) + 1) / 2 ))}
  va e2e-academia-crol env AMPLE=390 PART=estils NOMES='crol|esquena' node scripts/e2e/academia.cjs; va e2e-academia-bra env AMPLE=390 PART=estils NOMES='bra|papa' node scripts/e2e/academia.cjs; va e2e-academia-habs env AMPLE=390 PART=habs node scripts/e2e/academia.cjs; va e2e-academia-vores env AMPLE=360,430 node scripts/e2e/academia.cjs
  for n in aprendre fisic laboratori unitats; do va "e2e-$n" node "scripts/e2e/$n.cjs"; done; fi
wait "${pids[@]}"; f=0; for r in "$D"/*.r; do n=$(basename "$r" .r); if [ "$(cat "$r")" = ok ]; then echo "✓ $n"; else f=1; echo "✗ $n"; cat "$D/$n"; fi; done; exit $f
