import { assertEquals } from 'jsr:@std/assert@1'
import { interpretaTemps as t } from './temps.ts'

Deno.test('sèries de 25 i 50: els números sols són segons', () => {
  assertEquals(t('15', 25), 15)
  assertEquals(t('15,4', 25), 15.4)
  assertEquals(t(16.2, 25), 16.2)
  assertEquals(t('32.5', 50), 32.5)
  assertEquals(t('45', 50), 45)
})
Deno.test('sèries de 100 o més: «1.53» i «153» són minuts i segons', () => {
  assertEquals(t('1.53', 100), 113)
  assertEquals(t('153', 100), 113)
  assertEquals(t('1:53,5', 100), 113.5)
  assertEquals(t("1'53\"5", 100), 113.5)
  assertEquals(t('58.5', 100), 58.5)
  assertEquals(t('65.3', 100), 65.3)
  assertEquals(t('2.31', 200), 151)
  assertEquals(t('3.05', 200), 185)
  assertEquals(t('5:10', 400), 310)
})
Deno.test('els números ja són segons (base de dades, crono)', () => {
  assertEquals(t(111, 100), 111)
  assertEquals(t(106.8, 100), 106.8)
  assertEquals(t(1.53, 100), 113)
  assertEquals(t("1'30\"", 100), 90)
})
Deno.test('textos que no són temps', () => {
  assertEquals(t('ràpid', 100), null)
})
