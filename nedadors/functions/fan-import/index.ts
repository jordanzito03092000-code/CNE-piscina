// Rep els resultats i les sèries que llegeix GitHub Actions i els desa en privat a Supabase.
// No hi ha cap contrasenya: GitHub signa un testimoni que diu quin repositori, branca i workflow fa la crida, i només s'accepta aquest.
// GET: dades anteriors i PDF desats. PUT ?file=x.pdf: desa un PDF. POST: desa resultats i sèries, i treu els PDF que ja no calen.
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5.9.6";

const ISS = "https://token.actions.githubusercontent.com";
const REPO_ID = "1472573843";
const WORKFLOW = "jordanzito03092000-code/CNE-piscina/.github/workflows/update-fan.yml@refs/heads/main";
const JWKS = createRemoteJWKSet(new URL(ISS + "/.well-known/jwks"));
const URL_ = Deno.env.get("SUPABASE_URL")!, KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const H = { apikey: KEY, authorization: "Bearer " + KEY };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const FILE = /^[\w.-]{1,150}\.pdf$/;

async function api(path: string, init: RequestInit = {}) {
  const r = await fetch(URL_ + path, { ...init, headers: { ...H, ...(init.headers as Record<string, string> ?? {}) } });
  if (!r.ok) throw new Error(`${path.split("?")[0]} ${r.status}`);
  return r;
}
const read = async () => {
  const rows = await (await api("/rest/v1/club_data?select=id,data")).json() as { id: string; data: unknown }[];
  return Object.fromEntries(rows.map((r) => [r.id, r.data])) as Record<string, any>;
};
const list = async () => (await (await api("/storage/v1/object/list/series", { method: "POST", headers: { "content-type": "application/json" }, body: '{"prefix":"","limit":1000}' })).json() as { name: string }[]).map((f) => f.name);

Deno.serve(async (req) => {
  try {
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer /i, "");
    const { payload: p } = await jwtVerify(token, JWKS, { issuer: ISS, audience: "cne-fan-import" });
    if (String(p.repository_id) !== REPO_ID || p.ref !== "refs/heads/main" || p.workflow_ref !== WORKFLOW) return json({ error: "no autoritzat" }, 403);
  } catch { return json({ error: "no autoritzat" }, 401); }
  try {
    if (req.method === "GET") return json({ ...(await read()), files: await list() });
    if (req.method === "PUT") {
      const name = new URL(req.url).searchParams.get("file") ?? "", body = await req.arrayBuffer();
      if (!FILE.test(name) || new TextDecoder().decode(body.slice(0, 5)) !== "%PDF-") return json({ error: "fitxer no vàlid" }, 400);
      await api("/storage/v1/object/series/" + encodeURIComponent(name), { method: "POST", headers: { "content-type": "application/pdf", "x-upsert": "true" }, body });
      return json({ ok: true });
    }
    if (req.method === "POST") {
      const b = await req.json(), prev = await read(), rows: unknown[] = [], now = new Date().toISOString();
      if (b.resultats) {
        const n = b.resultats.marks?.length ?? 0, old = prev.resultats?.marks?.length ?? 0;
        if (!Array.isArray(b.resultats.swimmers) || !Array.isArray(b.resultats.comps) || !n) return json({ error: "resultats buits" }, 422);
        // Si de cop en falten molts, segurament la web de la FAN ha fallat: es queden els que hi havia.
        if (n < old * 0.7) return json({ error: `massa pocs resultats (${n} de ${old})` }, 422);
        rows.push({ id: "resultats", data: b.resultats, updated_at: now });
      }
      if (b.series) {
        if (!Array.isArray(b.series.docs)) return json({ error: "sèries no vàlides" }, 422);
        rows.push({ id: "series", data: b.series, updated_at: now });
      }
      // Les baixes només es carreguen el primer cop; després es canvien a Supabase.
      if (Array.isArray(b.baixes) && !prev.baixes) rows.push({ id: "baixes", data: b.baixes, updated_at: now });
      if (!rows.length) return json({ error: "sense dades" }, 422);
      await api("/rest/v1/club_data?on_conflict=id", { method: "POST", headers: { "content-type": "application/json", prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows) });
      if (b.series) {
        const keep = new Set(b.series.docs.map((d: { file: string }) => String(d.file).split("/").pop()));
        const out = (await list()).filter((n) => !keep.has(n));
        if (out.length) await api("/storage/v1/object/series", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ prefixes: out }) });
      }
      return json({ ok: true, desat: rows.length });
    }
    return json({ error: "mètode no admès" }, 405);
  } catch (e) { console.error(String(e)); return json({ error: "error intern" }, 500); }
});
