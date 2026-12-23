import { expect, test } from 'vitest'
import { casillasDelMes, fechaLarga, mismoDia, nombreDelMes, posicionEnSemana, semanaDe } from '../src/dominio/fechas'

const miercoles = new Date(2026, 11, 23) // los meses empiezan en 0: 11 es diciembre

test('escribe la fecha y el mes en español', () => {
  expect(fechaLarga(miercoles)).toBe('Miércoles 23 de diciembre')
  expect(nombreDelMes(2026, 11)).toBe('Diciembre de 2026')
})

test('la semana empieza en lunes', () => {
  expect(posicionEnSemana(miercoles)).toBe(2)
  expect(posicionEnSemana(new Date(2026, 11, 27))).toBe(6)
  expect(semanaDe(miercoles).map((d) => d.getDate())).toEqual([21, 22, 23, 24, 25, 26, 27])
})

test('la semana puede cruzar de un año a otro', () => {
  const semana = semanaDe(new Date(2027, 0, 1))
  expect(mismoDia(semana[0]!, new Date(2026, 11, 28))).toBe(true)
  expect(mismoDia(semana[6]!, new Date(2027, 0, 3))).toBe(true)
})

test('el calendario deja los huecos correctos y respeta los años bisiestos', () => {
  const diciembre = casillasDelMes(2026, 11)
  expect(diciembre.filter((c) => c === null)).toHaveLength(1) // el 1 de diciembre de 2026 es martes
  expect(diciembre).toHaveLength(32)
  expect(casillasDelMes(2028, 1).filter(Boolean)).toHaveLength(29)
  expect(casillasDelMes(2027, 1)[0]).not.toBeNull() // febrero de 2027 empieza en lunes: sin huecos
})
