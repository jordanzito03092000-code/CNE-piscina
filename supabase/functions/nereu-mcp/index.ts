// Nereu · servidor MCP del C.N. Escaldes (connector de ChatGPT).
// Transport: Streamable HTTP. Autenticació: OAuth 2.1 de Supabase Auth; cada crida s'executa amb el compte
// que ha autoritzat ChatGPT i passa per RLS. Les eines són les de ../_shared/nereu/eines.ts (les mateixes que l'app).
import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createMcpHandler, McpServer } from 'npm:@modelcontextprotocol/server@2.6.0'
import { pipeline } from 'npm:@supabase/middleware@1'
import { fromSupabaseUrl, withOAuthProtectedResource, withSupabase } from 'npm:@supabase/server@1.10.0'
import { einesPer, INSTRUCCIONS } from '../_shared/nereu/eines.ts'

const URL_SB = Deno.env.get('SUPABASE_URL') ?? ''
const txt = (o: unknown) => ({ content: [{ type: 'text' as const, text: typeof o === 'string' ? o : JSON.stringify(o, null, 1) }] })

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
      const s = new McpServer({ name: 'nereu-cne', version: '0.2.0' }, { instructions: INSTRUCCIONS + '\nAra mateix les dades són FICTÍCIES (entorn de proves).' })
      for (const e of einesPer('mcp')) {
        s.registerTool(e.nom, {
          title: e.titol, description: e.descripcio, inputSchema: e.esquema,
          annotations: { readOnlyHint: e.lectura, destructiveHint: !!e.destructiva, openWorldHint: false },
        }, async (a: Record<string, unknown>) => {
          const r = await e.fn(rpc, a) as Record<string, unknown>
          return r && typeof r === 'object' && 'error' in r && Object.keys(r).length === 1
            ? { ...txt(String(r.error)), isError: true } : txt(r)
        })
      }
      return s
    })
    try {
      return await handler.fetch(req)
    } catch (e) {
      return Response.json({ error: String((e as Error).message ?? e) }, { status: 500 })
    }
  },
))
