// Genera l'SQL per importar un paquet de coneixement de Nereu (Markdown) a esport.knowledge_entries.
// Ús: node importa-coneixement.cjs <carpeta del paquet> <versió, p. ex. 1.0> > importa.sql
// - Cada secció «## » d'un document és una entrada (la part d'abans del primer ## és «Introducció»).
// - Entren com a ESBORRANY: no arriben al model fins que un entrenador les aprova a l'app.
// - Si la secció ja existeix (mateix document i títol), s'actualitza: l'anterior queda a l'historial.
// - 00_README i 08_PROVES no són coneixement per al model: no s'importen.
// El contingut del paquet NO es desa al repositori (és públic): es guarda a la carpeta privada del projecte i a la base de dades.
const fs = require('fs'), path = require('path')
const [dir, versio] = process.argv.slice(2)
if (!dir || !/^\d+\.\d+$/.test(versio || '')) { console.error('Ús: node importa-coneixement.cjs <carpeta> <versió>'); process.exit(1) }
const AREA = { '01': 'identitat', '02': 'metodologia', '03': 'fisiologia', '04': 'entrenaments', '05': 'analisi', '06': 'planificacio', '07': 'veu' }
const SEMPRE = new Set(['01'])   // la identitat i les restriccions essencials van sempre al model
const q = (s) => "'" + String(s).replace(/'/g, "''") + "'"
const out = ['begin;']
for (const f of fs.readdirSync(dir).filter((f) => /^\d{2}_[A-Z_]+\.md$/.test(f)).sort()) {
  const num = f.slice(0, 2), doc = f.replace(/\.md$/, '')
  if (!AREA[num]) continue
  const text = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '')
  const linies = text.split('\n')
  const titolDoc = (linies.find((l) => l.startsWith('# ')) || doc).replace(/^#\s+/, '')
  const seccions = []; let cur = { titol: 'Introducció', cos: [] }
  for (const l of linies) {
    if (l.startsWith('# ')) continue
    if (l.startsWith('## ')) { seccions.push(cur); cur = { titol: l.slice(3).trim(), cos: [] }; continue }
    cur.cos.push(l)
  }
  seccions.push(cur)
  seccions.forEach((s, i) => {
    const cos = s.cos.join('\n').replace(/^Versió .*$/m, '').trim()
    if (cos.length < 3) return
    const titol = `${titolDoc} · ${s.titol}`.slice(0, 120)
    out.push(`insert into esport.knowledge_entries (area, title, body, doc, doc_version, section_order, always_on, status, tags, proposed_via)
values (${q(AREA[num])}, ${q(titol)}, ${q(cos)}, ${q(doc)}, ${q(versio)}, ${i}, ${SEMPRE.has(num)}, 'esborrany', array[${q('paquet-' + versio)}], 'app')
on conflict (doc, title) where deleted_at is null and doc is not null
do update set body = excluded.body, doc_version = excluded.doc_version, section_order = excluded.section_order,
  always_on = excluded.always_on, status = 'esborrany', approved_by = null, approved_at = null, version = esport.knowledge_entries.version + 1;`)
  })
}
out.push('commit;')
process.stdout.write(out.join('\n') + '\n')
