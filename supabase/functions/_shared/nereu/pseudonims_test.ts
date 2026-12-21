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
  assertEquals(t, 'Ritmes AEI per a la N1A2B i per a N1A2B; i el N9F3C?')
})
Deno.test('un nom de pila repetit no es canvia sol (seria ambigu)', () => {
  assert(pseudonims(ned).text('el Pol').includes('Pol'))
})
Deno.test('els resultats de les eines perden nom i any de naixement', () => {
  const p = pseudonims(ned)
  const out = JSON.stringify(p.dades([{ ...ned[0], grups: ['Aleví'] }, { nedador: 'Pol Vidal', nedador_id: ned[1].id, temps: 61.2 }]))
  assert(!/Carla|Puig|Vidal|2015/.test(out), out)
  assert(out.includes('N1A2B') && out.includes('N9F3C'))
})
Deno.test('l\'app rep el nom curt per tornar-lo a posar', () => {
  assertEquals(pseudonims(ned).visible['N1A2B'], 'Carla P.')
})
