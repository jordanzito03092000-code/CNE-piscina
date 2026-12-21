// Interpreta un temps dit o escrit per l'entrenador segons la distància de la repetició.
// «15» en una sèrie de 25 són 15 s; «1.53» o «153» en una de 100 són 1:53; «1:05,3», «1'05"3» i «65.3» també valen.
// Criteri: el temps ha de ser plausible per a la distància (entre ~9 s i ~45 s cada 25 m, de velocistes a prebenjamins).
// Si les dues lectures són plausibles, a partir de 100 m guanya la de minuts (és com ho diu un entrenador: «u cinquanta-tres»).
// Els números (no text) ja són segons: venen de la base de dades o del crono.
export function interpretaTemps(v: string | number, dist: number): number | null {
  const lo = dist / 25 * 9, hi = dist / 25 * 45, ok = (t: number) => t >= lo && t <= hi
  if (typeof v === 'number' && Number.isFinite(v) && v > 0 && ok(v)) return v
  const s = String(v).trim().toLowerCase().replace(/[’'′]/g, ':').replace(/["″]/g, ',').replace(/\s*(s|seg\w*)$/, '').replace(/[:,]$/, '')
  let m = s.match(/^(\d{1,2}):(\d{1,2})(?:[.,](\d{1,2}))?$/)
  if (m) return +m[1] * 60 + +m[2] + (m[3] ? +`0.${m[3]}` : 0)
  const cands: number[] = []
  m = s.match(/^(\d{1,3})[.,](\d{1,2})$/)
  if (m) {
    cands.push(+`${m[1]}.${m[2]}`)
    if (m[2].length === 2 && +m[2] < 60) cands.push(+m[1] * 60 + +m[2])
  } else if (/^\d{1,4}$/.test(s)) {
    const n = +s
    cands.push(n)
    if (n >= 100 && n % 100 < 60) cands.push(Math.floor(n / 100) * 60 + (n % 100))
  } else return null
  const valids = cands.filter(ok)
  if (!valids.length) return cands[0] ?? null
  return dist >= 100 && valids.length > 1 ? valids[valids.length - 1] : valids[0]
}
