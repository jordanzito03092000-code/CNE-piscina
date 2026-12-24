// Càlculs deterministes de Nereu (document 03 i 05 de la base de coneixement, paquet 1.0).
// El model no fa números de cap: crida l'eina «calcula», que fa servir aquestes funcions.
// Ritmes per zona: NO són aquí, són a ritmes.js (motor únic de l'app).
import { fmt } from './format.ts'
import { llegeixTemps } from './temps.ts'

const r2 = (x: number) => Math.round(x * 100) / 100
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`

// Temps en segons. Amb distància, fa servir les regles del club (llegeixTemps: «15» a 25 m = 15 s; dubtes → error).
export function segons(v: string | number, dist?: number): number {
  if (dist) {
    const l = llegeixTemps(v, dist)
    if ('dubte' in l) throw new Error(`CAL_CONFIRMAR: ${l.dubte}`)
    return l.segons
  }
  const s = String(v).trim().replace(/[’'′]/g, ':').replace(',', '.')
  const m = s.match(/^(\d{1,2}):(\d{1,2}(?:\.\d{1,2})?)$/)
  const t = m ? +m[1] * 60 + +m[2] : Number(s)
  if (!Number.isFinite(t) || t <= 0) throw new Error(`TEMPS_NO_VALID: «${v}»`)
  return t
}

// ── Volum amb expansió de grups (T04, T05) ─────────────────────────────────
// «3×(4×100+2×200)» = 2.400; «800+2.400+400+200» = 3.800; «4×50 (25 tècnica + 25 N) @ 1:15» = 200.
// El punt seguit de 3 xifres és separador de milers. Un parèntesi amb text és una descripció, no un grup.
function expr(s: string): number | null {
  let i = 0
  const sp = () => { while (s[i] === ' ') i++ }
  const num = (): number | null => {
    sp(); const m = s.slice(i).match(/^\d{1,3}(?:\.\d{3})+(?!\d)|^\d+/)
    if (!m) return null
    i += m[0].length; return Number(m[0].replace(/\./g, ''))
  }
  const factor = (): number | null => {
    sp()
    if (s[i] === '(') { i++; const v = suma(); sp(); if (v === null || s[i] !== ')') return null; i++; return v }
    return num()
  }
  const prod = (): number | null => {
    let v = factor(); if (v === null) return null
    for (;;) { sp(); if (!/[x×*]/i.test(s[i] ?? '')) return v; i++; const w = factor(); if (w === null) return null; v *= w }
  }
  const suma = (): number | null => {
    let v = prod(); if (v === null) return null
    for (;;) { sp(); if (s[i] !== '+') return v; i++; const w = prod(); if (w === null) return null; v += w }
  }
  const v = suma(); sp()
  return v !== null && i === s.length ? v : null
}
export function volumExpandit(text: string) {
  const linies: { linia: string; metres: number }[] = []
  for (const brut of text.split('\n')) {
    const l = brut.split('|')[0].trim()
    if (!l || l.startsWith('#') || /^total\b/i.test(l)) continue
    const cap = (l.match(/^[\d\s.x×*+()]+/i)?.[0] ?? '')
    let m: number | null = null
    // El tros més llarg que es pot llegir com a expressió (així «4×50 (25 tècnica…» dona 4×50).
    for (let n = cap.length; n > 0 && m === null; n--) m = expr(cap.slice(0, n).trim().replace(/[x×*+(]\s*$/i, '') || 'x')
    if (m) linies.push({ linia: l, metres: m })
  }
  return { metres: linies.reduce((a, b) => a + b.metres, 0), linies }
}

// ── Sortida cada X (T06, T10) ────────────────────────────────────────────────
// Descans real = sortida − temps nedat. Negatiu = inviable.
export function sortida(temps_s: number, sortida_s: number) {
  const descans = r2(sortida_s - temps_s)
  const viable = descans >= 0
  return { sortida: mmss(sortida_s), temps: fmt(temps_s), descans_s: descans, viable,
    avis: !viable ? 'Inviable: el nedador arriba després de la sortida següent.' : descans < 5 ? 'Molt just (menys de 5 s de descans).' : null,
    // Proposta (no regla aprovada): temps + 10 s, arrodonit a 5 s, com fa l'app a Ritmes (roundUp5).
    proposta_minima: !viable || descans < 5 ? mmss(Math.ceil((temps_s + 10) / 5) * 5) : null }
}

// ── Durada d'una sessió (T19) ────────────────────────────────────────────────
export function durada(metres: number, ritme100_s: number, minuts: number) {
  const nedant = metres / 100 * ritme100_s, disp = minuts * 60
  const nec = disp / (metres / 100)
  return { metres, ritme_per_100: mmss(ritme100_s), nomes_nedant: mmss(nedant), disponible: mmss(disp), viable: nedant <= disp,
    metres_maxims_nomes_nedant: Math.floor(disp / ritme100_s * 100 / 100) * 100,
    ritme_necessari_per_100: fmt(nec), ritme_necessari_s: r2(nec),
    nota: 'Només temps nedant: sense descansos, explicacions ni transicions.' }
}

// ── Estadístiques d'una sèrie (T03). Criteri del club (Jordan, 2026-12-24): desviació MOSTRAL (n − 1), la mateixa que l'app
// (shared/serie.js); amb 4-8 repeticions la poblacional fa semblar la sèrie més regular del que és.
// Deriva amb k; avís a partir del 3 % (2 % a ritme de prova). Provisional: revisar amb dades reals al cap d'un mes.
export const LLINDARS = { cv_pct: 2, deriva_pct: 3, deriva_rp_pct: 2 }
export function estadistiques(t: number[], k?: number, objectiu_s?: number, tolerancia_s?: number, zona?: string) {
  const n = t.length
  if (!n) throw new Error('SENSE_TEMPS')
  const mitjana = t.reduce((a, b) => a + b, 0) / n
  const ord = [...t].sort((a, b) => a - b)
  const mediana = n % 2 ? ord[(n - 1) / 2] : (ord[n / 2 - 1] + ord[n / 2]) / 2
  const sd = n > 1 ? Math.sqrt(t.reduce((a, x) => a + (x - mitjana) ** 2, 0) / (n - 1)) : 0
  const kk = Math.min(k ?? (n >= 4 ? 2 : 1), Math.floor(n / 2))
  const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length
  const deriva = n >= 2 && kk >= 1 ? 100 * (avg(t.slice(-kk)) - avg(t.slice(0, kk))) / avg(t.slice(0, kk)) : null
  const dins = objectiu_s !== undefined && tolerancia_s !== undefined ? t.filter((x) => Math.abs(x - objectiu_s) <= tolerancia_s).length : null
  return { n, mitjana: r2(mitjana), mediana: r2(mediana), millor: r2(ord[0]), pitjor: r2(ord[n - 1]), rang: r2(ord[n - 1] - ord[0]),
    desviacio: r2(sd), cv_pct: n > 1 ? r2(100 * sd / mitjana) : null, deriva_pct: deriva === null ? null : r2(deriva), k: kk,
    avis_regularitat: n > 1 && 100 * sd / mitjana > LLINDARS.cv_pct ? `CV per sobre del ${LLINDARS.cv_pct} %: ritme poc regular.` : null,
    avis_deriva: deriva !== null && deriva > (zona === 'RP' ? LLINDARS.deriva_rp_pct : LLINDARS.deriva_pct)
      ? `Pèrdua per sobre del ${zona === 'RP' ? LLINDARS.deriva_rp_pct : LLINDARS.deriva_pct} %${zona === 'RP' ? ' (ritme de prova)' : ''}: fatiga o sortida massa ràpida.` : null,
    compliment: dins === null ? null : `${dins}/${n}`,
    avis: n === 1 ? 'Amb una sola repetició no es pot valorar la regularitat.' : null }
}

// ── Percentatges (T02) i ritme mitjà teòric (T01) ─────────────────────────────
export const percentatges = (ref_s: number, t_s: number) => ({
  velocitat_relativa_pct: r2(100 * ref_s / t_s), empitjorament_pct: r2(100 * (t_s - ref_s) / ref_s), diferencia_s: r2(t_s - ref_s),
  nota: 'Percentatge de velocitat, no d\'esforç.' })
export const milloraMarca = (anterior_s: number, nova_s: number) => ({ millora_pct: r2(100 * (anterior_s - nova_s) / anterior_s), millora_s: r2(anterior_s - nova_s) })
export const ritmeMitja = (marca_s: number, distancia: number, tram: number) => ({
  ritme_mitja: fmt(marca_s / (distancia / tram)), segons: r2(marca_s / (distancia / tram)), tram,
  nota: 'Ritme mitjà teòric: no són els parcials reals de la cursa.' })
