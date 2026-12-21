// Volum d'un entrenament escrit en el format del club: «5x400 AEL r30"», «400 suau», blocs amb #.
export function volum(text: string): number {
  let m = 0
  for (const linia of text.split('\n')) {
    const l = linia.split('|')[0].trim()
    if (!l || l.startsWith('#')) continue
    const x = l.match(/^(\d+)\s*[x×]\s*(\d+)/i)
    if (x) { m += Number(x[1]) * Number(x[2]); continue }
    const d = l.match(/^(\d{2,4})\b/)
    if (d) m += Number(d[1])
  }
  return m
}
