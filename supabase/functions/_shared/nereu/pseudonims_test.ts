import { assert, assertEquals } from 'jsr:@std/assert@1'
import { pseudonims } from './pseudonims.ts'

const ned = [
  { id: '1a2b0000-0000-4000-8000-000000000001', nom: 'Carla Puig Serra', any_naixement: 2015, categoria: 'Aleví' },
  { id: '9f3c0000-0000-4000-8000-000000000002', nom: 'Pol Vidal', any_naixement: 2014, categoria: 'Aleví' },
  { id: '7e110000-0000-4000-8000-000000000003', nom: 'Pol Martí', any_naixement: 2013, categoria: 'Infantil' },
]
Deno.test('el text de l\'entrenador no conserva cap nom', () => {
  const p = pseudonims(ned)
  const t = p.text('Ritmes AEI per a la Carla i per a Carla Puig Serra; i el Pol Vidal?')
  assert(!/Carla|Puig|Vidal/i.test(t), t)
  const [c, v] = Object.keys(p.visible)
  assertEquals(t, `Ritmes AEI per a la ${c} i per a ${c}; i el ${v}?`)
})
Deno.test('un nom de pila repetit no arriba al model: surten els candidats (T12)', () => {
  const t = pseudonims(ned).text('el Pol')
  assert(!t.includes('Pol') && /NOM_AMBIGU\(N\w+\|N\w+\)/.test(t), t)
})
Deno.test('els resultats de les eines perden nom i any de naixement', () => {
  const p = pseudonims(ned)
  const out = JSON.stringify(p.dades([{ ...ned[0], grups: ['Aleví'] }, { nedador: 'Pol Vidal', nedador_id: ned[1].id, temps: 61.2 }]))
  assert(!/Carla|Puig|Vidal|2015/.test(out), out)
  const [c, v] = Object.keys(p.visible)
  assert(out.includes(c) && out.includes(v), out)
})
Deno.test('l\'app rep el nom curt per tornar-lo a posar', () => {
  assertEquals(Object.values(pseudonims(ned).visible)[0], 'Carla P.')
})
Deno.test('ids consecutius donen pseudònims curts i diferents', () => {
  const ids = Array.from({ length: 40 }, (_, i) => ({ id: `10000000-0000-4000-8000-0000000001${String(i).padStart(2, '0')}`, nom: `Prova${i} X` }))
  const a = Object.keys(pseudonims(ids).visible)
  assertEquals(new Set(a).size, 40)
  assert(a.every((x) => /^N[0-9A-Z]{4,5}$/.test(x)), a.join(' '))
})
Deno.test('el model pot fer servir el pseudònim com a nedador_id', () => {
  const p = pseudonims(ned), al = Object.keys(p.visible)[0]
  assertEquals(p.args({ nedador_id: al.toLowerCase(), zona: 'AEI' }), { nedador_id: ned[0].id, zona: 'AEI' })
  assertEquals(p.args({ nedador_id: ned[1].id }).nedador_id, ned[1].id)
})
