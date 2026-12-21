// Interpreta un temps dit o escrit per l'entrenador segons la distància de la repetició.
// «15» en una sèrie de 25 són 15 s; «1.53» en una de 100 és 1:53; «1:05,3», «1'05"3» i «65.3» també valen.
// Plausible = entre ~9 s i ~45 s cada 25 m (de velocistes a prebenjamins).
// Regla del club (Jordan, 2026-12-21): no s'introdueixen dades aproximades. Si hi ha dues lectures possibles
// o cap no és plausible, NO es tria: es retorna el dubte perquè Nereu ho pregunti a l'entrenador.
import { fmt } from './format.ts'

export type Lectura = { segons: number } | { dubte: string; opcions: string[] }

export function llegeixTemps(v: string | number, dist: number): Lectura {
  const lo = dist / 25 * 9, hi = dist / 25 * 45, ok = (t: number) => t >= lo && t <= hi
  // Un número passa per les mateixes regles que un text: el model pot convertir el «153» de l'entrenador en 153.
  const s = String(v).trim().toLowerCase().replace(/[’'′]/g, ':').replace(/["″]/g, ',').replace(/\s*(s|seg\w*)$/, '').replace(/[:,]$/, '')
  let m = s.match(/^(\d{1,2}):(\d{1,2})(?:[.,](\d{1,2}))?$/)
  if (m) {
    const t = +m[1] * 60 + +m[2] + (m[3] ? +`0.${m[3]}` : 0)
    return ok(t) ? { segons: t } : { dubte: `«${v}» és molt ${t < lo ? 'ràpid' : 'lent'} per a ${dist} m`, opcions: [fmt(t)] }
  }
  const cands: number[] = []
  m = s.match(/^(\d{1,3})[.,](\d{1,2})$/)
  if (m) {
    cands.push(+`${m[1]}.${m[2]}`)
    if (m[2].length === 2 && +m[2] < 60) cands.push(+m[1] * 60 + +m[2])
  } else if (/^\d{1,4}$/.test(s)) {
    const n = +s
    cands.push(n)
    if (n >= 100 && n % 100 < 60) cands.push(Math.floor(n / 100) * 60 + (n % 100))
  } else return { dubte: `«${v}» no s'entén com a temps`, opcions: [] }
  const valids = cands.filter(ok)
  if (valids.length === 1) return { segons: valids[0] }
  if (valids.length > 1) return { dubte: `«${v}» pot ser ${valids.map(fmt).join(' o ')}`, opcions: valids.map(fmt) }
  return { dubte: `«${v}» no és un temps possible per a ${dist} m`, opcions: cands.map(fmt) }
}
