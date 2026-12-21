// Pseudònims per als nedadors (menors): el model mai rep noms ni anys de naixement.
type Fila = Record<string, unknown>
// ── Pseudònims ────────────────────────────────────────────────────────────────
// N + 4 caràcters d'un hash de l'id: estable entre converses, sense cap dada personal
// (un hash i no l'inici de l'id perquè els ids consecutius no donin pseudònims gairebé iguals).
const hash = (s: string) => { let h = 0x811c9dc5; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0; return h.toString(36).toUpperCase().padStart(7, '0').slice(1) }
export function pseudonims(nedadors: Fila[]) {
  const perId = new Map<string, string>(), perAlies = new Map<string, string>(), visible: Record<string, string> = {}, perNom: [RegExp, string][] = []
  const usats = new Set<string>()
  const nomsPila = new Map<string, number>(), ambigus = new Map<string, string[]>()
  for (const n of nedadors) { const p = String(n.nom).split(' ')[0].toLowerCase(); nomsPila.set(p, (nomsPila.get(p) ?? 0) + 1) }
  for (const n of nedadors) {
    const id = String(n.id), net = hash(id) + id.replace(/-/g, '').toUpperCase()
    let a = 'N' + net.slice(0, 4), k = 4
    while (usats.has(a)) a = 'N' + net.slice(0, ++k)
    usats.add(a); perId.set(id, a); perAlies.set(a, id)
    const parts = String(n.nom).trim().split(/\s+/)
    visible[a] = parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : parts[0]
    const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    perNom.push([new RegExp(`\\b${esc(String(n.nom))}\\b`, 'giu'), a])
    // El nom de pila sol només si és únic al club.
    if (nomsPila.get(parts[0].toLowerCase()) === 1) perNom.push([new RegExp(`(?<![\\p{L}])${esc(parts[0])}(?![\\p{L}])`, 'giu'), a])
    else ambigus.set(parts[0], [...(ambigus.get(parts[0]) ?? []), a])
  }
  // Nom de pila repetit (T12): el model no rep el nom, rep els candidats i ha de preguntar quin és. Cap escriptura fins aclarir-ho.
  for (const [nom, cands] of ambigus) {
    const esc = nom.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    perNom.push([new RegExp(`(?<![\\p{L}])${esc}(?![\\p{L}])`, 'giu'), `NOM_AMBIGU(${cands.join('|')})`])
  }
  const text = (s: string) => perNom.reduce((t, [re, a]) => t.replace(re, a), s)
  // Treu noms i anys de naixement de qualsevol resultat d'eina.
  const dades = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(dades)
    if (v && typeof v === 'object') {
      const o: Fila = {}
      const id = String((v as Fila).id ?? (v as Fila).nedador_id ?? '')
      for (const [k, x] of Object.entries(v as Fila)) {
        if (k === 'any_naixement') continue
        if (k === 'nom' || k === 'nedador') { o[k] = perId.get(id) ?? (typeof x === 'string' ? text(x) : x); continue }
        o[k] = dades(x)
      }
      return o
    }
    return typeof v === 'string' ? text(v) : v
  }
  // El model pot fer servir el pseudònim com a nedador_id: aquí es torna a convertir en l'id real.
  const id = (v: unknown) => typeof v === 'string' ? perAlies.get(v.trim().toUpperCase()) ?? v : v
  const args = (a: Record<string, unknown>) => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, k === 'nedador_id' ? id(v) : v]))
  return { text, dades, visible, args, aliesDe: (id: string) => perId.get(id) }
}

