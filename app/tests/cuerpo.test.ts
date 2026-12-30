import { expect, it } from 'vitest'
import { anchuraDe, cuerpoDe, formaDe, mesesEntre, nombreCuerpo, pesoDelMes, textoForma } from '../src/dominio/cuerpo'
import { AJUSTES_INICIALES, type Medida } from '../src/dominio/tipos'

const f = (a: number, m: number, d: number) => new Date(a, m - 1, d)
const medida = (fecha: Date, m: Partial<Medida>): Medida => ({ id: String(+fecha), fecha: +fecha, ...m })
const perdida = (dias: string[], hoy: Date, desde?: string) => formaDe(dias, hoy, desde).perdida

it('cuenta meses enteros, no semanas ni días', () => {
  expect(mesesEntre(f(2026, 1, 15), f(2026, 2, 14))).toBe(0)
  expect(mesesEntre(f(2026, 1, 15), f(2026, 2, 15))).toBe(1)
  expect(mesesEntre(f(2025, 11, 30), f(2026, 3, 1))).toBe(3)
})

it('pierde un paso por cada mes sin entrenar, con un máximo de cuatro', () => {
  expect(perdida([], f(2026, 6, 1))).toBe(0) // quien no ha empezado no pierde nada
  const dias = ['2026-01-10']
  expect([f(2026, 2, 9), f(2026, 2, 10), f(2026, 3, 9), f(2026, 3, 10), f(2026, 12, 1)].map((h) => perdida(dias, h))).toEqual([0, 1, 1, 2, 4])
})

it('al volver recupera un paso por cada mes entrenando', () => {
  const dias = ['2026-01-10', '2026-04-10'] // tres meses parado
  expect(perdida(dias, f(2026, 4, 10))).toBe(3)
  expect(perdida(dias, f(2026, 5, 9))).toBe(3)
  const sigue = [...dias, '2026-04-25', '2026-05-12', '2026-06-02', '2026-06-11', '2026-07-10']
  expect(perdida(sigue.slice(0, 4), f(2026, 5, 12))).toBe(2)
  expect(perdida(sigue.slice(0, 6), f(2026, 6, 11))).toBe(1)
  expect(formaDe(sigue, f(2026, 7, 10))).toEqual({ perdida: 0, sinEntrenar: 0 })
})

it('lo de antes de encenderlo no cuenta', () => {
  expect(perdida(['2026-01-10'], f(2026, 6, 1), '2026-05-20')).toBe(0)
  expect(perdida(['2026-01-10'], f(2026, 6, 20), '2026-05-20')).toBe(1)
})

it('el peso que cuenta es el primero de cada mes', () => {
  const lista = [medida(f(2026, 5, 3), { peso: 80 }), medida(f(2026, 5, 28), { peso: 78 }), medida(f(2026, 6, 4), { peso: 77 }), medida(f(2026, 6, 20), { peso: 74 }), medida(f(2026, 6, 25), { altura: 170 })]
  expect(pesoDelMes(lista, f(2026, 6, 30))).toBe(77)
  expect(pesoDelMes(lista.slice(0, 2), f(2026, 6, 1))).toBe(78)
  expect(pesoDelMes([], f(2026, 6, 1))).toBeUndefined()
})

it('dice si es delgado o gordito, y la complexión lo corrige', () => {
  expect([50, 65, 80, 95, 110].map((kg) => anchuraDe(kg, 172))).toEqual([-1, 0, 1, 2, 3])
  expect(anchuraDe(80, 172, 'Delgada')).toBe(0)
  expect(anchuraDe(50, 172, 'Ancha')).toBe(0)
  expect([-1, 0, 1, 2, 3].map((n) => nombreCuerpo(n, 'Mujer'))).toEqual(['Delgada', 'Ni delgada ni gordita', 'Un poco gordita', 'Gordita', 'Muy gordita'])
})

it('si deja de entrenar, cada complexión cambia a su manera y el nivel no se pierde', () => {
  const dias = new Set(Array.from({ length: 50 }, (_, i) => `2026-0${1 + Math.floor(i / 25)}-${String(1 + (i % 25)).padStart(2, '0')}`))
  const de = (complexion: 'Delgada' | 'Media' | 'Ancha', hoy: Date, mas = {}) => cuerpoDe({ ...AJUSTES_INICIALES, complexion, ...mas }, [], dias, hoy)
  expect(de('Ancha', f(2026, 3, 1))).toMatchObject({ nivel: 5, yo: { nivel: 5, anchura: 0 } })
  expect(de('Delgada', f(2026, 12, 1))).toMatchObject({ nivel: 5, yo: { nivel: 0, anchura: -1 } })
  expect(de('Ancha', f(2026, 12, 1))).toMatchObject({ nivel: 5, yo: { nivel: 2.6, anchura: 2.4 } })
  expect(de('Ancha', f(2026, 12, 1), { pierdeForma: false }).yo).toMatchObject({ nivel: 5, anchura: 0 })
  expect(textoForma(de('Media', f(2026, 3, 25)).forma).texto).toBe('Llevas 1 mes sin entrenar. Cambia un poco cada mes.')
})

it('sin los dos datos, o con menos de 18 años, no dice nada', () => {
  const m = [medida(f(2026, 6, 1), { peso: 95, altura: 172 })], hoy = f(2026, 6, 2)
  expect(cuerpoDe(AJUSTES_INICIALES, m, new Set(), hoy).anchura).toBe(2)
  expect(cuerpoDe({ ...AJUSTES_INICIALES, nacimiento: '2010-01-01' }, m, new Set(), hoy).anchura).toBeUndefined()
  expect(cuerpoDe(AJUSTES_INICIALES, [medida(f(2026, 6, 1), { peso: 95 })], new Set(), hoy).anchura).toBeUndefined()
})
