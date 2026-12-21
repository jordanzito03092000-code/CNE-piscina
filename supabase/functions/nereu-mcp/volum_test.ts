// deno test --allow-all volum_test.ts  (prova del càlcul de volum)
import { volum } from './volum.ts'
Deno.test('volum: format del club', () => {
  const t = '# Escalfament\n400 suau lliure\n4x50 estils r15"\n# Principal\n5x400 AEL r30" | Mateixa sensació\n# Calma\n300 suau'
  if (volum(t) !== 400 + 200 + 2000 + 300) throw new Error('volum incorrecte: ' + volum(t))
})
Deno.test('volum: × i majúscules', () => { if (volum('8×100 AEI r20"\n10X50 VEL') !== 1300) throw new Error('x') })
