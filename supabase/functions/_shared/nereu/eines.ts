// Eines de Nereu: UNA sola definició per al servidor MCP (ChatGPT) i per a l'assistent de l'app (nereu-xat).
// Cada eina només crida funcions SQL public.nereu_* amb la sessió de qui pregunta; els permisos els decideix la base de dades.
import { z } from 'npm:zod@^4.3.6'
import './ritmes.js'
import './serie.js'
import { volum } from './volum.ts'
import { llegeixTemps } from './temps.ts'

// deno-lint-ignore no-explicit-any
const G = globalThis as any
const R = G.CNE_RITMES, S = G.CNE_SERIE

export type Rpc = (f: string, args?: Record<string, unknown>) => Promise<unknown>
export type Via = 'mcp' | 'app'
export type Eina = {
  nom: string
  titol: string
  descripcio: string
  esquema: z.ZodObject
  lectura: boolean            // només llegeix
  destructiva?: boolean
  vies: Via[]                 // on es pot fer servir
  fn: (rpc: Rpc, a: Record<string, unknown>) => Promise<unknown>
}

export const ZONES = ['REC', 'TEC', 'AEL', 'AEM', 'AEI', 'VO2', 'RP', 'VEL', 'MIX'] as const
export const ESTILS = ['Lliure', 'Esquena', 'Braça', 'Papallona', 'Estils', 'Mix'] as const
export const CATS = ['Prebenjamí', 'Benjamí', 'Aleví', 'Infantil', 'Júnior', 'Absolut'] as const
const AREES = ['metodologia', 'nomenclatura', 'zones', 'preferencies', 'planificacio', 'objectius', 'analisi', 'decisions'] as const

export { fmt } from './format.ts'
import { fmt } from './format.ts'
const pct = (x: number) => Number.isFinite(x) ? +(x * 100).toFixed(1) : null
const AMBDUES: Via[] = ['mcp', 'app']
type Fila = Record<string, unknown>

async function ritme(rpc: Rpc, nedador_id: string, zona: string, distancia: number, estil: string) {
  const mm = (await rpc('nereu_millors_marques', { p_nedador: nedador_id })) as Fila[]
  const ned = ((await rpc('nereu_nedadors', {})) as Fila[]).find((n) => n.id === nedador_id)
  const del = mm.filter((m) => m.estil === estil && m.piscina === '25 m')
  if (!del.length) return { error: `No hi ha cap marca oficial de ${estil} en piscina de 25 m per a aquest nedador.` }
  const ref = del.reduce((a, b) => Math.abs(Math.log(Number(b.distancia) / distancia)) < Math.abs(Math.log(Number(a.distancia) / distancia)) ? b : a)
  const cat = ['Benjamí', 'Aleví', 'Infantil', 'Júnior', 'Absolut'].includes(String(ned?.categoria)) ? String(ned?.categoria) : (ned?.categoria === 'Prebenjamí' ? 'Benjamí' : 'Absolut')
  const t = R.paceFor({ t: Number(ref.temps), d: Number(ref.distancia) }, distancia, zona, '25 m', estil, cat)
  // MMP portada a la distància de la sèrie (sense factor de zona): per al % MMP de l'anàlisi.
  const mmpDist = Number(ref.temps) * R.distRatio('25 m', estil, distancia, Number(ref.distancia), cat)
  return { nedador: ned?.nom, nedador_id, categoria_k: cat, referencia: `${ref.distancia} ${estil} en ${fmt(Number(ref.temps))} (${ref.data})`,
    zona, factor: R.zoneF(zona), serie: `${distancia} m`, temps_objectiu: fmt(t), segons: +t.toFixed(1), mmp_a_la_distancia: +mmpDist.toFixed(2) }
}

export const EINES: Eina[] = [
  { nom: 'qui_soc', titol: 'Compte i permisos', lectura: true, vies: ['mcp'],
    descripcio: 'Mostra amb quin compte treballa Nereu i quins permisos té (llegir, escriure esborranys, publicar).',
    esquema: z.object({}), fn: (rpc) => rpc('nereu_whoami') },

  { nom: 'llista_nedadors', titol: 'Llista de nedadors', lectura: true, vies: AMBDUES,
    descripcio: 'Nedadors amb categoria oficial i grups. Es pot filtrar per categoria o grup. Fes-la servir per obtenir el nedador_id.',
    esquema: z.object({ categoria: z.enum(CATS).optional(), grup: z.string().max(60).optional() }),
    fn: (rpc, a) => rpc('nereu_nedadors', { p_categoria: a.categoria ?? null, p_grup: a.grup ?? null }) },

  { nom: 'millors_marques', titol: 'Millors marques', lectura: true, vies: AMBDUES,
    descripcio: 'Millors marques personals oficials (MMP) d\'un nedador.',
    esquema: z.object({ nedador_id: z.guid() }), fn: (rpc, a) => rpc('nereu_millors_marques', { p_nedador: a.nedador_id }) },

  { nom: 'historial_resultats', titol: 'Historial de resultats', lectura: true, vies: AMBDUES,
    descripcio: 'Resultats d\'un nedador, del més recent al més antic, amb millor_marca=true quan va millorar la marca anterior.',
    esquema: z.object({ nedador_id: z.guid(), estil: z.enum(ESTILS).optional(), distancia: z.number().int().optional() }),
    fn: (rpc, a) => rpc('nereu_historial', { p_nedador: a.nedador_id, p_estil: a.estil ?? null, p_distancia: a.distancia ?? null }) },

  { nom: 'evolucio', titol: 'Evolució esportiva', lectura: true, vies: AMBDUES,
    descripcio: 'Resum per prova: primera marca, millor marca, millora en segons i en % i nombre de curses.',
    esquema: z.object({ nedador_id: z.guid() }),
    fn: async (rpc, a) => {
      const h = (await rpc('nereu_historial', { p_nedador: a.nedador_id })) as Fila[]
      const per: Record<string, { primera: number; millor: number; data_millor: string; curses: number }> = {}
      for (const r of [...h].reverse()) {
        if (r.estat !== 'oficial') continue
        const k = `${r.distancia} ${r.estil} (${r.piscina})`, t = Number(r.temps)
        const e = per[k] ??= { primera: t, millor: t, data_millor: String(r.data), curses: 0 }
        e.curses++
        if (t < e.millor) { e.millor = t; e.data_millor = String(r.data) }
      }
      return Object.entries(per).map(([prova, e]) => ({ prova, primera: fmt(e.primera), millor: fmt(e.millor), data_millor: e.data_millor,
        curses: e.curses, millora_s: +(e.primera - e.millor).toFixed(2), millora_pct: +((1 - e.millor / e.primera) * 100).toFixed(1) }))
    } },

  { nom: 'calendari', titol: 'Calendari de competicions', lectura: true, vies: AMBDUES,
    descripcio: 'Competicions des d\'una data (per defecte avui).',
    esquema: z.object({ des_de: z.iso.date().optional(), fins: z.iso.date().optional() }),
    fn: (rpc, a) => rpc('nereu_calendari', { p_des_de: a.des_de ?? new Date().toISOString().slice(0, 10), p_fins: a.fins ?? null }) },

  { nom: 'cerca_entrenaments', titol: 'Biblioteca d\'entrenaments', lectura: true, vies: AMBDUES,
    descripcio: 'Cerca a la biblioteca per text, zona, estil, categoria i volum. Retorna el text complet de cada sessió.',
    esquema: z.object({ text: z.string().max(60).optional(), zona: z.enum(ZONES).optional(), estil: z.enum(ESTILS).optional(),
      categoria: z.enum(CATS).optional(), volum_min: z.number().int().optional(), volum_max: z.number().int().optional(),
      limit: z.number().int().min(1).max(20).default(5) }),
    fn: (rpc, a) => rpc('nereu_entrenaments', { p_text: a.text ?? null, p_zona: a.zona ?? null, p_estil: a.estil ?? null,
      p_categoria: a.categoria ?? null, p_volum_min: a.volum_min ?? null, p_volum_max: a.volum_max ?? null, p_limit: a.limit ?? 5 }) },

  { nom: 'calcula_ritmes', titol: 'Ritmes individualitzats', lectura: true, vies: AMBDUES,
    descripcio: 'Temps per repetició amb les fórmules del club: millor marca × R(distància) ÷ factor de zona (AEL 0,75 · AEM 0,825 · AEI 0,85 · VO2 0,95 · RP 1), amb els k de la FCN per categoria. Funciona amb qualsevol marca oficial del mateix estil (no cal tenir marca a la distància de la sèrie). Fes-la servir sempre per donar ritmes; no els calculis tu.',
    esquema: z.object({ nedador_id: z.guid(), zona: z.enum(['AEL', 'AEM', 'AEI', 'VO2', 'RP']), distancia_serie: z.number().int().min(25).max(1500),
      estil: z.enum(['Lliure', 'Esquena', 'Braça', 'Papallona', 'Estils']).default('Lliure') }),
    fn: (rpc, a) => ritme(rpc, String(a.nedador_id), String(a.zona), Number(a.distancia_serie), String(a.estil ?? 'Lliure')) },

  { nom: 'analitza_serie', titol: 'Analitza una sèrie', lectura: true, vies: AMBDUES,
    descripcio: 'Analitza els temps d\'una sèrie d\'un nedador amb els criteris del club (serie.js): mitjana, regularitat (CV, bo < 2 %), % de la MMP i pèrdua entre les 2 primeres i les 2 últimes (alerta > 3 %). Compara amb el ritme objectiu de la zona. Passa els temps de l\'entrenador TAL COM els diu, com a text (p. ex. "15", "1.53", "1:05,3"); els de temps_sessio, com a números (segons). L\'eina els interpreta segons la distància (en sèries de 25 o 50, «15» són segons; en sèries de 100 o més, «1.53» és 1:53).',
    esquema: z.object({ nedador_id: z.guid(), zona: z.enum(['AEL', 'AEM', 'AEI', 'VO2', 'RP']), distancia: z.number().int().min(25).max(1500),
      estil: z.enum(['Lliure', 'Esquena', 'Braça', 'Papallona', 'Estils']).default('Lliure'), temps: z.array(z.union([z.string().max(12), z.number().positive()])).min(2).max(60) }),
    fn: async (rpc, a) => {
      const obj = await ritme(rpc, String(a.nedador_id), String(a.zona), Number(a.distancia), String(a.estil ?? 'Lliure')) as Fila
      const ll = (a.temps as (string | number)[]).map((x) => llegeixTemps(x, Number(a.distancia)))
      const dubtes = ll.map((r, i) => 'dubte' in r ? { rep: i + 1, ...r } : null).filter(Boolean)
      // No s'analitza res amb dades dubtoses: Nereu ho ha de preguntar a l'entrenador.
      if (dubtes.length) return { cal_confirmar: dubtes, instruccio: 'NO analitzis ni suposis res. Pregunta a l\'entrenador quin és el temps correcte de cada repetició dubtosa.' }
      const t = ll.map((r) => (r as { segons: number }).segons)
      const st = S.stats(t as number[], Number(obj.mmp_a_la_distancia))
      const dif = obj.segons ? +(st.mean - Number(obj.segons)).toFixed(1) : null
      return { temps_interpretats: (t as number[]).map(fmt), objectiu: obj.temps_objectiu ?? null, reps: st.n, mitjana: fmt(st.mean),
        respecte_objectiu: dif === null ? null : dif > 0 ? `${fmt(dif)} s més lent que l'objectiu` : dif < 0 ? `${fmt(-dif)} s més ràpid que l'objectiu` : 'just a l\'objectiu',
        cv_pct: pct(st.cv), cv_alerta: st.cv > S.FLAGS.cv, pct_mmp: pct(st.pct), perdua_pct: pct(st.drop), perdua_alerta: st.drop > S.FLAGS.drop,
        millor: fmt(st.best), pitjor: fmt(st.worst) }
    } },

  { nom: 'temps_sessio', titol: 'Temps d\'una sessió', lectura: true, vies: AMBDUES,
    descripcio: 'Sessions d\'entrenament registrades (de tot el grup, no cal indicar cap nedador) i els seus temps per sèrie i nedador (mode entrenament en directe). Sense sessio_id, retorna les sessions dels últims 14 dies i els temps de la més recent. Per analitzar una sèrie, passa els temps_s (com a temps) i el nedador_id a analitza_serie.',
    esquema: z.object({ sessio_id: z.guid().optional() }),
    fn: async (rpc, a) => {
      if (a.sessio_id) return rpc('nereu_temps_sessio', { p_sessio: a.sessio_id })
      const sessions = (await rpc('nereu_sessions', {})) as Fila[]
      const ultima = sessions.find((x) => Number(x.reps_registrades) > 0)
      return { sessions, temps_ultima_sessio: ultima ? await rpc('nereu_temps_sessio', { p_sessio: ultima.id }) : [] }
    } },

  { nom: 'consulta_memoria', titol: 'Memòria tècnica del club', lectura: true, vies: AMBDUES,
    descripcio: 'Criteris aprovats pels entrenadors del club (metodologia, nomenclatura, zones, planificació, decisions). Consulta-la abans de proposar res.',
    esquema: z.object({ text: z.string().max(60).optional(), area: z.enum(AREES).optional(), categoria: z.enum(CATS).optional() }),
    fn: (rpc, a) => rpc('nereu_memoria', { p_text: a.text ?? null, p_area: a.area ?? null, p_categoria: a.categoria ?? null }) },

  { nom: 'proposa_memoria', titol: 'Proposa un criteri', lectura: false, vies: AMBDUES,
    descripcio: 'Proposa un criteri nou per a la memòria tècnica. Queda com a ESBORRANY fins que un entrenador l\'aprova. Mai noms de nedadors.',
    esquema: z.object({ area: z.enum(AREES), titol: z.string().min(3).max(120), text: z.string().min(3).max(4000), categories: z.array(z.enum(CATS)).max(6).default([]) }),
    fn: async (rpc, a) => ({ id: await rpc('nereu_proposa_memoria', { p_area: a.area, p_titol: a.titol, p_text: a.text, p_categories: a.categories ?? [] }), estat: 'esborrany' }) },

  { nom: 'desa_esborrany_entrenament', titol: 'Desa un esborrany d\'entrenament', lectura: false, vies: AMBDUES,
    descripcio: 'Crea o edita un ESBORRANY d\'entrenament (no es publica). Format del club: una sèrie per línia («8x100 AEI r20" | consigna»), blocs amb #. El volum es calcula sol. Per adaptar-ne un d\'existent, crea un esborrany nou amb el text adaptat.',
    esquema: z.object({ titol: z.string().min(3).max(120), text: z.string().min(3).max(8000), zona: z.enum(ZONES), estil: z.enum(ESTILS),
      categories: z.array(z.enum(CATS)).max(6).default([]), id: z.guid().optional(), versio: z.number().int().optional() }),
    fn: async (rpc, a) => {
      const v = volum(String(a.text))
      if (v < 100 || v > 15000) return { error: `El volum calculat (${v} m) no és realista. Una sèrie per línia, p. ex. «8x100 AEI r20"».` }
      return rpc('nereu_desa_esborrany', { p_titol: a.titol, p_text: a.text, p_volum_m: v, p_zona: a.zona, p_estil: a.estil,
        p_categories: a.categories ?? [], p_id: a.id ?? null, p_versio: a.versio ?? null })
    } },

  // Només ChatGPT: a l'app, publicar és un botó de l'entrenador, no una eina del model.
  { nom: 'prepara_accio', titol: 'Prepara una acció sensible', lectura: false, vies: ['mcp'],
    descripcio: 'Primer pas per publicar o arxivar un esborrany. Retorna un id que caduca en 15 minuts i s\'ha de confirmar amb confirma_accio.',
    esquema: z.object({ accio: z.enum(['publica_entrenament', 'arxiva_entrenament']), id: z.guid(), resum: z.string().min(5).max(500) }),
    fn: (rpc, a) => rpc('nereu_prepara_accio', { p_accio: a.accio, p_id: a.id, p_resum: a.resum }) },

  { nom: 'confirma_accio', titol: 'Confirma una acció sensible', lectura: false, destructiva: true, vies: ['mcp'],
    descripcio: 'Executa una acció preparada, NOMÉS després que l\'entrenador l\'hagi confirmat a la conversa. Si Nereu no pot publicar, queda pendent que un entrenador l\'aprovi a l\'app.',
    esquema: z.object({ accio_id: z.guid() }),
    fn: async (rpc, a) => (await rpc('nereu_confirma', { p_accio_id: a.accio_id })) === 'feta' ? 'Fet: acció executada.' : 'Pendent: l\'acció queda a l\'espera que un entrenador l\'aprovi des de l\'app.' },
]

export const einesPer = (via: Via) => EINES.filter((e) => e.vies.includes(via))

export const INSTRUCCIONS = `Ets Nereu, l'assistent tècnic esportiu del Club Natació Escaldes. Respon en l'idioma de l'entrenador (català o castellà, el mateix de la seva última pregunta), curt i clar.
Ajudes els entrenadors amb dades esportives: nedadors, marques, resultats, calendari, entrenaments, ritmes i sèries.
Fes servir sempre les eines per a dades i càlculs (ritmes, sèries, volum): no t'inventis cap número ni facis càlculs de cap.
No introdueixis mai dades aproximades: si no estàs segur d'una dada (un temps, quin nedador, la distància, la zona o l'estil), digues quin és el dubte i pregunta-la a l'entrenador abans de calcular o desar res.
Zones: el factor és un % de VELOCITAT, per tant temps de sèrie = marca ÷ factor (sempre més lent que la marca). Per explicar un ritme, crida calcula_ritmes i explica'l amb la seva referència.
Quan l'entrenador digui un criteri o una norma del club («als benjamins no...», «recorda que...»), proposa'l amb proposa_memoria i digues que queda com a esborrany per aprovar.
No decideixes per l'entrenador: proposes i expliques el perquè en 1-3 frases (fisiologia, metodologia, planificació).
La periodització la decideix l'entrenador: no imposis cap patró de setmanes.
Tot el que crees és un ESBORRANY. No tens accés (ni l'has de demanar) a dades de salut, benestar, notes privades ni contactes dels nedadors, que són menors.`
