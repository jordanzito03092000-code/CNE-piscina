import { assertEquals } from 'jsr:@std/assert@1'
import { llegeixTemps } from './temps.ts'
const t = (v: string | number, d: number) => { const r = llegeixTemps(v, d); return 'segons' in r ? r.segons : r.opcions }

Deno.test('sèries de 25 i 50: els números sols són segons', () => {
  assertEquals(t('15', 25), 15)
  assertEquals(t('15,4', 25), 15.4)
  assertEquals(t(16.2, 25), 16.2)
  assertEquals(t('32.5', 50), 32.5)
})
Deno.test('sèries de 100 o més: «1.53» és 1:53', () => {
  assertEquals(t('1.53', 100), 113)
  assertEquals(t('1:53,5', 100), 113.5)
  assertEquals(t("1'53\"5", 100), 113.5)
  assertEquals(t("1'30\"", 100), 90)
  assertEquals(t('58.5', 100), 58.5)
  assertEquals(t('2.31', 200), 151)
  assertEquals(t(1.53, 100), 113)
  assertEquals(t(106.8, 100), 106.8)
})
Deno.test('si hi ha dubte, no tria: retorna les opcions per preguntar', () => {
  assertEquals(t('153', 100), ['2:33,0', '1:53,0'])   // 153 s o 1:53
  assertEquals(t(153, 100), ['2:33,0', '1:53,0'])     // també si el model el passa com a número
  assertEquals(t('45', 50), 45)
  assertEquals(t('45', 100), 45)
  assertEquals(t('5', 25), ['5,0'])                    // impossible
  assertEquals(t('ràpid', 100), [])
  assertEquals(t('3:30', 50), ['3:30,0'])              // massa lent per a 50
})
