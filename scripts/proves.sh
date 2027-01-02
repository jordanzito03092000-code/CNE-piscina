#!/usr/bin/env bash
# Totes les proves. «rapides» (segons) les passa també l'actualització automàtica; «totes» hi afegeix SQL i navegador.
cd "$(dirname "$0")/.."; q=${1:-totes}; D=$(mktemp -d); trap 'rm -rf "$D"' EXIT
# Cada prova de navegador obre el seu servidor i el seu Chromium: quan n'hi ha massa alhora s'ofeguen i fallen per temps, no pel codi.
MAX=${MAX:-$(( $(nproc 2>/dev/null || echo 4) + 2 ))}
va(){ local n=$1; shift; while [ "$(jobs -rp | wc -l)" -ge "$MAX" ]; do wait -n; done; { if "$@" >"$D/$n" 2>&1; then echo ok; else echo ko; fi; } >"$D/$n.r" & }
for f in *.js shared/*.js nedadors/*.js scripts/*.js; do node --check "$f" || exit 1; done
for t in scripts/test-*.cjs; do va "$(basename "$t" .cjs)" node "$t"; done
va test-minimes-check python3 scripts/test-minimes-check.py
# Les que dibuixen en 3D sense targeta gràfica ocupen tots els nuclis: van al final, de dues en dues i amb un píxel per punt. L'acadèmia, a trossos.
if [ "$q" = totes ]; then va test-sql scripts/test-sql.sh; va test-copia scripts/test-copia.sh; va prova-alhora node scripts/prova-alhora.cjs
  for t in scripts/e2e/*.cjs; do n=$(basename "$t" .cjs); case $n in servidor|academia|aprendre|exercicis|fisic|laboratori) ;; *) va "e2e-$n" node "$t";; esac; done
  wait; MAX=${MAX3D:-2}; export DPR=1; A="node scripts/e2e/academia.cjs"
  va e2e-academia-crol env AMPLE=390 PART=estils NOMES='crol|esquena' $A; va e2e-academia-bra env AMPLE=390 PART=estils NOMES='bra|papa' $A
  va e2e-academia-habs env AMPLE=390 PART=habs $A; va e2e-academia-vores env AMPLE=360,430 $A
  for n in aprendre exercicis fisic laboratori; do va "e2e-$n" node "scripts/e2e/$n.cjs"; done
fi
wait; f=0; for r in "$D"/*.r; do n=$(basename "$r" .r); if [ "$(cat "$r")" = ok ]; then echo "✓ $n"; else f=1; echo "✗ $n"; cat "$D/$n"; fi; done; exit $f
