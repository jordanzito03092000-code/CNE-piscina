import { assertEquals } from 'jsr:@std/assert@1'
import { blocParlat, numero, sortidaParlada, tempsRepParlat } from './bloc.ts'

Deno.test('números dits', () => {
  assertEquals(numero('quinze'), 15)
  assertEquals(numero('vint-i-cinc'), 25)
  assertEquals(numero('treinta y cinco'), 35)
  assertEquals(numero('20'), 20)
  assertEquals(numero('hola'), null)
})

Deno.test('T10: sortides dites', () => {
  assertEquals(sortidaParlada('cada minut quinze'), 75)
  assertEquals(sortidaParlada('Cada un minut i quinze.'), 75)
  assertEquals(sortidaParlada('cada minuto quince'), 75)
  assertEquals(sortidaParlada('cada 1:15'), 75)
  assertEquals(sortidaParlada('cada 1 15'), 75)
  assertEquals(sortidaParlada('cada dos minuts'), 120)
  assertEquals(sortidaParlada('cada minut vint-i-cinc'), 85)
  assertEquals(sortidaParlada('cada cinquanta'), 50)
  assertEquals(sortidaParlada('cada dia'), null)
  assertEquals(sortidaParlada('sense sortida'), null)
})

Deno.test('T10: bloc i temps de la repetició', () => {
  assertEquals(blocParlat('4 de 100 crol'), { reps: 4, distancia: 100 })
  assertEquals(blocParlat('8x50 esquena'), { reps: 8, distancia: 50 })
  assertEquals(blocParlat('la Carla ha fet 32,4'), null)
  assertEquals(tempsRepParlat('4 de 100 crol, els fa a 1:20'), '1:20')
  assertEquals(tempsRepParlat('los hace en 1:20'), '1:20')
  assertEquals(tempsRepParlat('4 de 100'), null)
})
