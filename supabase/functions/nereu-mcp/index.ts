// Nereu · servidor MCP del C.N. Escaldes (PROVA DE CONCEPTE, dades fictícies).
// Transport: Streamable HTTP. Autenticació: OAuth 2.1 de Supabase Auth; cada crida s'executa amb el compte
// que ha autoritzat ChatGPT i passa per RLS. El servidor no té cap clau secreta ni fa consultes lliures:
// només crida les funcions public.nereu_* (vegeu supabase/migrations/20261221120100_nereu_api.sql).
import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createMcpHandler, McpServer } from 'npm:@modelcontextprotocol/server@2.6.0'
import { pipeline } from 'npm:@supabase/middleware@1'
import { fromSupabaseUrl, withOAuthProtectedResource, withSupabase } from 'npm:@supabase/server@1.10.0'
import { z } from 'npm:zod@^4.3.6'
import './ritmes.js'
import { volum } from './volum.ts'

// deno-lint-ignore no-explicit-any
const R = (globalThis as any).CNE_RITMES
const URL_SB = Deno.env.get('SUPABASE_URL') ?? ''

const INSTRUCCIONS = `Ets Nereu, l'assistent tècnic esportiu del Club Natació Escaldes. Respon sempre en català.
Ajudes els entrenadors amb dades esportives: nedadors, marques, resultats, calendari, entrenaments i ritmes.
No decideixes per l'entrenador: proposes i expliques el perquè (fisiologia, metodologia, planificació).
Tot el que crees és un ESBORRANY. Per publicar, primer crida prepara_accio i després confirma_accio
només si l'entrenador ho ha confirmat explícitament a la conversa.
No tens accés (ni l'has de demanar) a dades de salut, benestar, notes privades ni contactes dels nedadors, que són menors.
Ara mateix les dades són FICTÍCIES (entorn de proves).`

const txt = (o: unknown) => ({ content: [{ type: 'text' as const, text: typeof o === 'string' ? o : JSON.stringify(o, null, 1) }] })
const err = (m: string) => ({ content: [{ type: 'text' as const, text: m }], isError: true })
const ZONES = ['REC', 'TEC', 'AEL', 'AEM', 'AEI', 'VO2', 'RP', 'VEL', 'MIX'] as const
const ESTILS = ['Lliure', 'Esquena', 'Braça', 'Papallona', 'Estils', 'Mix'] as const
const CATS = ['Prebenjamí', 'Benjamí', 'Aleví', 'Infantil', 'Júnior', 'Absolut'] as const

const fmt = (s: number) => {
  if (!Number.isFinite(s)) return '—'
  const t = Math.round(s * 10), mi = Math.floor(t / 600), se = Math.floor((t % 600) / 10), d = t % 10
  return mi ? `${mi}:${String(se).padStart(2, '0')},${d}` : `${se},${d}`
}

Deno.serve(pipeline(
  [withOAuthProtectedResource(), withSupabase({ auth: 'user', issuer: fromSupabaseUrl(URL_SB) })],
  // deno-lint-ignore no-explicit-any
  async (req: Request, { supabase }: any) => {
    const rpc = async (f: string, args: Record<string, unknown> = {}) => {
      const { data, error } = await supabase.rpc(f, args)
      if (error) throw new Error(error.message)
      return data
    }
    const handler = createMcpHandler(() => {
      const s = new McpServer({ name: 'nereu-cne', version: '0.1.0' }, { instructions: INSTRUCCIONS })
      const ro = { readOnlyHint: true, destructiveHint: false, openWorldHint: false }

      s.registerTool('qui_soc', {
        title: 'Compte i permisos', description: 'Mostra amb quin compte treballa Nereu i quins permisos té (llegir, escriure esborranys, publicar).',
        inputSchema: z.object({}), annotations: ro,
      }, async () => txt(await rpc('nereu_whoami')))

      s.registerTool('llista_nedadors', {
        title: 'Llista de nedadors', description: 'Fa servir-ho per saber quins nedadors hi ha, amb any, categoria oficial i grups. Es pot filtrar per categoria o grup.',
        inputSchema: z.object({ categoria: z.enum(CATS).optional(), grup: z.string().max(60).optional() }), annotations: ro,
      }, async ({ categoria, grup }) => txt(await rpc('nereu_nedadors', { p_categoria: categoria ?? null, p_grup: grup ?? null })))

      s.registerTool('millors_marques', {
        title: 'Millors marques', description: 'Millors marques personals oficials d\'un nedador (id de llista_nedadors).',
        inputSchema: z.object({ nedador_id: z.guid() }), annotations: ro,
      }, async ({ nedador_id }) => txt(await rpc('nereu_millors_marques', { p_nedador: nedador_id })))

      s.registerTool('historial_resultats', {
        title: 'Historial de resultats', description: 'Resultats d\'un nedador, del més recent al més antic, amb millor_marca=true quan va millorar la marca anterior.',
        inputSchema: z.object({ nedador_id: z.guid(), estil: z.enum(ESTILS).optional(), distancia: z.number().int().optional() }), annotations: ro,
      }, async ({ nedador_id, estil, distancia }) => txt(await rpc('nereu_historial', { p_nedador: nedador_id, p_estil: estil ?? null, p_distancia: distancia ?? null })))

      s.registerTool('evolucio', {
        title: 'Evolució esportiva', description: 'Resum de l\'evolució per prova: primera marca, millor marca, millora en segons i en % i nombre de curses.',
        inputSchema: z.object({ nedador_id: z.guid() }), annotations: ro,
      }, async ({ nedador_id }) => {
        const h = (await rpc('nereu_historial', { p_nedador: nedador_id })) as Array<Record<string, unknown>>
        const per: Record<string, { primera: number; data_primera: string; millor: number; data_millor: string; curses: number }> = {}
        for (const r of [...h].reverse()) {
          if (r.estat !== 'oficial') continue
          const k = `${r.distancia} ${r.estil} (${r.piscina})`, t = Number(r.temps)
          const e = per[k] ??= { primera: t, data_primera: String(r.data), millor: t, data_millor: String(r.data), curses: 0 }
          e.curses++
          if (t < e.millor) { e.millor = t; e.data_millor = String(r.data) }
        }
        return txt(Object.entries(per).map(([prova, e]) => ({ prova, ...e, primera_txt: fmt(e.primera), millor_txt: fmt(e.millor),
          millora_s: +(e.primera - e.millor).toFixed(2), millora_pct: +((1 - e.millor / e.primera) * 100).toFixed(1) })))
      })

      s.registerTool('calendari', {
        title: 'Calendari de competicions', description: 'Competicions des d\'una data (per defecte avui).',
        inputSchema: z.object({ des_de: z.iso.date().optional(), fins: z.iso.date().optional() }), annotations: ro,
      }, async ({ des_de, fins }) => txt(await rpc('nereu_calendari', { p_des_de: des_de ?? new Date().toISOString().slice(0, 10), p_fins: fins ?? null })))

      s.registerTool('cerca_entrenaments', {
        title: 'Biblioteca d\'entrenaments', description: 'Cerca a la biblioteca per text, zona (AEL, AEM, AEI, VO2, RP, VEL, TEC, REC), estil, categoria i volum.',
        inputSchema: z.object({ text: z.string().max(60).optional(), zona: z.enum(ZONES).optional(), estil: z.enum(ESTILS).optional(),
          categoria: z.enum(CATS).optional(), volum_min: z.number().int().optional(), volum_max: z.number().int().optional(),
          limit: z.number().int().min(1).max(50).default(10) }), annotations: ro,
      }, async (a) => txt(await rpc('nereu_entrenaments', { p_text: a.text ?? null, p_zona: a.zona ?? null, p_estil: a.estil ?? null,
        p_categoria: a.categoria ?? null, p_volum_min: a.volum_min ?? null, p_volum_max: a.volum_max ?? null, p_limit: a.limit })))

      s.registerTool('calcula_ritmes', {
        title: 'Ritmes individualitzats', description: 'Calcula el temps per repetició amb les fórmules del club: millor marca × R(distància) ÷ factor de zona (AEL 0,75 · AEM 0,825 · AEI 0,85 · VO2 0,95 · RP 1), amb els k de la FCN per categoria.',
        inputSchema: z.object({ nedador_id: z.guid(), zona: z.enum(['AEL', 'AEM', 'AEI', 'VO2', 'RP']), distancia_serie: z.number().int().min(25).max(1500),
          estil: z.enum(['Lliure', 'Esquena', 'Braça', 'Papallona', 'Estils']).default('Lliure') }), annotations: ro,
      }, async ({ nedador_id, zona, distancia_serie, estil }) => {
        const mm = (await rpc('nereu_millors_marques', { p_nedador: nedador_id })) as Array<Record<string, unknown>>
        const ned = ((await rpc('nereu_nedadors', {})) as Array<Record<string, unknown>>).find((n) => n.id === nedador_id)
        const del = mm.filter((m) => m.estil === estil && m.piscina === '25 m')
        if (!del.length) return err(`No hi ha cap marca oficial de ${estil} en piscina de 25 m per a aquest nedador.`)
        const ref = del.reduce((a, b) => Math.abs(Math.log(Number(b.distancia) / distancia_serie)) < Math.abs(Math.log(Number(a.distancia) / distancia_serie)) ? b : a)
        const cat = ['Benjamí', 'Aleví', 'Infantil', 'Júnior', 'Absolut'].includes(String(ned?.categoria)) ? String(ned?.categoria) : (ned?.categoria === 'Prebenjamí' ? 'Benjamí' : 'Absolut')
        const t = R.paceFor({ t: Number(ref.temps), d: Number(ref.distancia) }, distancia_serie, zona, '25 m', estil, cat)
        return txt({ nedador: ned?.nom, categoria_k: cat, referencia: `${ref.distancia} ${estil} en ${fmt(Number(ref.temps))} (${ref.data})`,
          zona, factor: R.zoneF(zona), serie: `${distancia_serie} m`, temps_objectiu: fmt(t), segons: +t.toFixed(1) })
      })

      s.registerTool('desa_esborrany_entrenament', {
        title: 'Desa un esborrany d\'entrenament', description: 'Crea o edita un ESBORRANY d\'entrenament de Nereu (no es publica). Format: una sèrie per línia («8x100 AEI r20" | consigna»), blocs amb #. El volum es calcula sol.',
        inputSchema: z.object({ titol: z.string().min(3).max(120), text: z.string().min(3).max(8000), zona: z.enum(ZONES), estil: z.enum(ESTILS),
          categories: z.array(z.enum(CATS)).max(6).default([]), id: z.guid().optional(), versio: z.number().int().optional() }),
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
      }, async (a) => {
        const v = volum(a.text)
        if (v < 100 || v > 15000) return err(`El volum calculat (${v} m) no és realista. Revisa el format: una sèrie per línia, p. ex. «8x100 AEI r20"».`)
        return txt(await rpc('nereu_desa_esborrany', { p_titol: a.titol, p_text: a.text, p_volum_m: v, p_zona: a.zona, p_estil: a.estil,
          p_categories: a.categories, p_id: a.id ?? null, p_versio: a.versio ?? null }))
      })

      s.registerTool('prepara_accio', {
        title: 'Prepara una acció sensible', description: 'Primer pas per publicar un esborrany (o arxivar-lo). No fa res encara: retorna un id que caduca en 15 minuts i que s\'ha de confirmar amb confirma_accio.',
        inputSchema: z.object({ accio: z.enum(['publica_entrenament', 'arxiva_entrenament']), id: z.guid(), resum: z.string().min(5).max(500) }),
        annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
      }, async (a) => txt(await rpc('nereu_prepara_accio', { p_accio: a.accio, p_id: a.id, p_resum: a.resum })))

      s.registerTool('confirma_accio', {
        title: 'Confirma una acció sensible', description: 'Executa una acció preparada, NOMÉS després que l\'entrenador l\'hagi confirmat a la conversa. El servidor comprova els permisos: si Nereu no pot publicar, l\'acció queda pendent que un entrenador l\'aprovi a l\'app.',
        inputSchema: z.object({ accio_id: z.guid() }),
        annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
      }, async ({ accio_id }) => {
        const r = await rpc('nereu_confirma', { p_accio_id: accio_id })
        return txt(r === 'feta' ? 'Fet: acció executada.' : 'Pendent: l\'acció queda a l\'espera que un entrenador l\'aprovi des de l\'app.')
      })
      return s
    })
    try {
      return await handler.fetch(req)
    } catch (e) {
      return Response.json({ error: String((e as Error).message ?? e) }, { status: 500 })
    }
  },
))
