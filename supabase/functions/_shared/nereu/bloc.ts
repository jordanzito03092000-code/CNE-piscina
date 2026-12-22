// Protocol de veu (07, T10): «4 de 100» obre un bloc i «cada minut quinze» és la sortida d'aquest bloc.
// El servidor ho llegeix i fa el càlcul; el model només ho diu. Si falta el temps de la repetició, no s'inventa: es pregunta.

const UNITATS: Record<string, number> = {
  zero: 0, un: 1, u: 1, una: 1, uno: 1, dos: 2, dues: 2, tres: 3, quatre: 4, cuatro: 4, cinc: 5, cinco: 5, sis: 6, seis: 6,
  set: 7, siete: 7, vuit: 8, ocho: 8, nou: 9, nueve: 9, deu: 10, diez: 10, onze: 11, once: 11, dotze: 12, doce: 12,
  tretze: 13, trece: 13, catorze: 14, catorce: 14, quinze: 15, quince: 15, setze: 16, dieciseis: 16, disset: 17, diecisiete: 17,
  divuit: 18, dieciocho: 18, dinou: 19, diecinueve: 19,
}
const DESENES: Record<string, number> = { vint: 20, veinte: 20, veinti: 20, trenta: 30, treinta: 30, quaranta: 40, cuarenta: 40, cinquanta: 50, cincuenta: 50 }
const net = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

// «quinze» → 15, «vint-i-cinc» → 25, «treinta y cinco» → 35, «veinticinco» → 25, «20» → 20.
export function numero(s: string): number | null {
  const t = net(s).trim()
  if (/^\d{1,2}$/.test(t)) return +t
  if (t in UNITATS) return UNITATS[t]
  if (t in DESENES) return DESENES[t]
  const m = t.match(/^(vint|veinti|trenta|treinta|quaranta|cuarenta|cinquanta|cincuenta)(?:-i-|-|\s+y\s+|\s+i\s+)?(\w+)$/)
  if (m && m[2] in UNITATS && UNITATS[m[2]] < 10) return DESENES[m[1]] + UNITATS[m[2]]
  return null
}

const PARAULA = '(\\d{1,2}|[a-zñ]+(?:-i-[a-z]+|\\s+y\\s+[a-z]+)?)'

// Sortida dita en paraules o xifres després de «cada»: «cada minut quinze», «cada un minut i quinze», «cada 1:15», «cada 1 15»,
// «cada minuto quince», «cada dos minuts», «cada cinquanta». Retorna segons o null.
export function sortidaParlada(text: string): number | null {
  const t = net(text)
  const c = t.match(/\bcada\s+(.+)$/)
  if (!c) return null
  const r = c[1].replace(/[.!?]+$/, '').trim()
  let m = r.match(/^(\d{1,2})[:'.,](\d{2})\b/) ?? r.match(/^(\d{1,2})\s+(\d{2})\b/)
  if (m && +m[2] < 60) return +m[1] * 60 + +m[2]
  m = r.match(new RegExp(`^(?:(un|uno|una|dos|tres|quatre|cuatro|\\d)\\s+)?minut(?:s|o|os)?(?:\\s+(?:i|y))?(?:\\s+${PARAULA})?(?:\\s+segon\\w*|\\s+segund\\w*)?$`))
  if (m) {
    const min = m[1] ? numero(m[1]) : 1, seg = m[2] ? numero(m[2]) : 0
    return min !== null && seg !== null && seg < 60 ? min * 60 + seg : null
  }
  m = r.match(new RegExp(`^${PARAULA}(?:\\s+segon\\w*|\\s+segund\\w*)?$`))
  if (m) { const s = numero(m[1]); return s !== null && s >= 10 ? s : null }
  return null
}

// Bloc dit: «4 de 100 crol», «4x100», «8 por 50». Retorna repeticions i distància.
export function blocParlat(text: string): { reps: number; distancia: number } | null {
  const m = net(text).match(/\b(\d{1,2})\s*(?:x|×|de|por)\s*(25|50|75|100|150|200|300|400|500|800|1000|1500)\b/)
  return m ? { reps: +m[1], distancia: +m[2] } : null
}

// Temps de la repetició dit amb el bloc: «els fa a 1:20», «a 1.20», «en 1'20», «los hace en 1:20».
export function tempsRepParlat(text: string): string | null {
  const m = net(text).match(/\b(?:fa|fan|hace|hacen|a|en|nedant a|nadando a)\s+(\d{1,2}[:'.,]\d{2}(?:[.,]\d)?|\d{2}[.,]\d)\b/)
  return m ? m[1] : null
}
