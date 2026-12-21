// Format de temps del club: 1:53,5 · 44,2
export const fmt = (s: number) => {
  if (!Number.isFinite(s)) return '—'
  const t = Math.round(s * 10), mi = Math.floor(t / 600), se = Math.floor((t % 600) / 10), d = t % 10
  return mi ? `${mi}:${String(se).padStart(2, '0')},${d}` : `${se},${d}`
}
