import { expect, test } from 'vitest'
import { mejorSerie, textoSerie, volumen } from '../src/dominio/entrenos'
import { seriesPorMusculo } from '../src/dominio/progreso'
import { esquemaSerie } from '../src/dominio/tipos'

const base = { id: 'a', sesionId: 's', ejercicioId: 'e', numero: 1, peso: 35, reps: 6, objetivo: 10, hecha: true, fecha: 1000 }

test('una serie con cambio de peso se escribe, suma y compite por partes', () => {
  const s = { ...base, cambios: [{ peso: 40, reps: 2 }] }
  expect(textoSerie(s, 'peso')).toBe('35 kg × 6 + 40 kg × 2')
  expect(volumen([s], () => 'peso')).toBe(35 * 6 + 40 * 2)
  expect(mejorSerie([s], 'peso')).toMatchObject({ id: 'a', peso: 40, reps: 2 })
})

test('las series guardadas antes de la 1.4.0 siguen siendo válidas', () => {
  expect(esquemaSerie.parse(base)).toEqual(base)
})

test('series por músculo: solo las hechas y dentro del periodo', () => {
  const series = [base, { ...base, id: 'b' }, { ...base, id: 'c', hecha: false }, { ...base, id: 'd', fecha: 1 }, { ...base, id: 'f', ejercicioId: 'x' }]
  expect(seriesPorMusculo(series, (id) => (id === 'x' ? 'Espalda' : 'Pecho'), 500)).toEqual([['Pecho', 2], ['Espalda', 1]])
})
