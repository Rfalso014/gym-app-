import { expect, it } from 'vitest'
import { anguloSiguiente, antesYDespues, pesoCerca, porMes, tiempoEntre } from '../src/dominio/fotos'
import type { Angulo, Foto, Medida } from '../src/dominio/tipos'

const dia = (mes: number, d: number) => new Date(2026, mes - 1, d, 10).getTime()
const foto = (id: string, fecha: number, angulo?: Angulo): Foto => ({ id, tipo: 'progreso', fecha, angulo, imagen: new Blob() })

it('compara la primera y la última del mismo lado, nunca lados distintos', () => {
  expect(antesYDespues([foto('a', dia(1, 1), 'Frente'), foto('b', dia(6, 1), 'Lado')])).toBeUndefined()
  expect(antesYDespues([foto('a', dia(1, 1), 'Frente'), foto('b', dia(1, 1) + 1000, 'Frente')])).toBeUndefined()
  const lista = [foto('c', dia(5, 1), 'Lado'), foto('a', dia(1, 1), 'Frente'), foto('b', dia(4, 1), 'Lado'), foto('d', dia(3, 1), 'Frente'), foto('e', dia(2, 1), 'Frente')]
  expect(antesYDespues(lista)?.map((f) => f.id)).toEqual(['a', 'd'])
  // Las de antes de la 1.11 no tienen lado: se comparan entre ellas
  expect(antesYDespues([foto('y', dia(2, 1)), foto('x', dia(1, 1))])?.map((f) => f.id)).toEqual(['x', 'y'])
})

it('solo usa un peso anotado cerca de la foto', () => {
  const medidas = [{ id: '1', fecha: dia(1, 1), peso: 80 }, { id: '2', fecha: dia(1, 9), peso: 79 }, { id: '3', fecha: dia(1, 10), cintura: 90 }] as Medida[]
  expect(pesoCerca(medidas, dia(1, 10))?.peso).toBe(79)
  expect(pesoCerca(medidas, dia(1, 5))).toBeUndefined()
})

it('dice el tiempo entre dos fotos', () => {
  expect([1, 13, 14, 59, 90, 800].map((n) => tiempoEntre(0, n * 86_400_000))).toEqual(['1 día', '13 días', '2 semanas', '8 semanas', '2 meses', '2 años'])
})

it('propone el lado que falta hoy y agrupa por mes', () => {
  const hoy = new Date(2026, 5, 3, 12)
  expect(anguloSiguiente([foto('a', dia(5, 1), 'Frente')], hoy)).toBe('Frente')
  expect(anguloSiguiente([foto('a', dia(6, 3), 'Frente')], hoy)).toBe('Lado')
  expect(porMes([foto('a', dia(5, 1)), foto('b', dia(6, 3)), foto('c', dia(6, 9))]).map((m) => [m.mes, m.fotos.map((f) => f.id)])).toEqual([['Junio de 2026', ['c', 'b']], ['Mayo de 2026', ['a']]])
})
