import { assertEquals } from 'jsr:@std/assert@1'
import { durada, estadistiques, milloraMarca, percentatges, ritmeMitja, segons, sortida, volumExpandit } from './calculs.ts'

Deno.test('T01 ritme mitjà de 200 en 2:20 = 35,00 per 50', () => assertEquals(ritmeMitja(140, 200, 50).segons, 35))
Deno.test('T02 velocitat relativa 90,91 %, empitjorament 10 %', () => {
  const p = percentatges(30, 33); assertEquals([p.velocitat_relativa_pct, p.empitjorament_pct], [90.91, 10])
})
Deno.test('T03 estadístiques 30,2 30,5 31,1', () => {
  const s = estadistiques(['30,2', '30,5', '31,1'].map((x) => segons(x)))
  assertEquals([s.n, s.mitjana, s.millor, s.pitjor, s.rang], [3, 30.6, 30.2, 31.1, 0.9])
})
Deno.test('T04 3×(4×100+2×200) = 2.400', () => assertEquals(volumExpandit('3×(4×100+2×200)').metres, 2400))
Deno.test('T05 800+2.400+400+200 = 3.800', () => assertEquals(volumExpandit('800+2.400+400+200').metres, 3800))
Deno.test('Exemple del document 04 = 1.600', () => assertEquals(volumExpandit('400 N suau\n4×50 (25 tècnica + 25 N) @ 1:15\n8×100 crol AEM @ 1:40\n4×25 (15 MAX + 10 suau) @ 1:00\n100 N suau\nTotal 1.600 m.').metres, 1600))
Deno.test('Format del club 8x100 AEI r20"', () => assertEquals(volumExpandit('# Principal\n8x100 AEI r20" | regular\n400 suau').metres, 1200))
Deno.test('T06 sortida 1:15 amb temps 1:20: inviable', () => {
  const s = sortida(80, 75); assertEquals([s.viable, s.descans_s, s.proposta_minima], [false, -5, '1:30'])
})
Deno.test('T10 4×100 cada 1:15 amb 1:05: viable, 10 s', () => assertEquals(sortida(65, 75).descans_s, 10))
Deno.test('T19 4 km a 1:40 en 45 min: 66:40, inviable', () => {
  const d = durada(4000, 100, 45); assertEquals([d.nomes_nedant, d.viable, d.metres_maxims_nomes_nedant, d.ritme_necessari_per_100], ['66:40', false, 2700, '1:07,5'])
})
Deno.test('Desviació mostral (com l\'app) i deriva amb k', () => {
  const s = estadistiques([30, 31, 32, 33], 2); assertEquals([s.desviacio, s.deriva_pct, s.k], [1.29, 6.56, 2])
  assertEquals(typeof s.avis_deriva, 'string')
  // Llindar 3 % en aeròbic i 2 % a ritme de prova: una pèrdua del 2,5 % només avisa a RP.
  const t = [40, 40, 41, 41]
  assertEquals(estadistiques(t, 2, undefined, undefined, 'AEI').avis_deriva, null)
  assertEquals(typeof estadistiques(t, 2, undefined, undefined, 'RP').avis_deriva, 'string')
})
Deno.test('Compliment amb tolerància', () => assertEquals(estadistiques([30, 30.4, 31.2], undefined, 30.2, 0.3).compliment, '2/3'))
Deno.test('Millora de marca positiva si és més ràpida', () => assertEquals(milloraMarca(70, 68.6).millora_pct, 2))
Deno.test('Temps dubtós amb distància: error', () => { let e = ''; try { segons('153', 100) } catch (x) { e = String(x) }; assertEquals(e.includes('CAL_CONFIRMAR'), true) })
