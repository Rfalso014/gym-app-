import './ayuda'
import { beforeEach, expect, test } from 'vitest'
import { escala } from '../src/componentes/Grafica'
import { bd } from '../src/datos/bd'
import { guardarManual, guardarSensor } from '../src/datos/pasos'
import { totalPasos } from '../src/dominio/logros'
import { meses, pasosPorDia, semanas } from '../src/dominio/progreso'

beforeEach(() => bd.pasos.clear())

test('el eje usa números redondos y nunca se queda sin marcas', () => {
  expect(escala(0, 1, 1)).toEqual([0, 1])
  expect(escala(0, 8200)).toEqual([0, 5000, 10000])
  for (const [a, b] of [[35, 37.5], [80, 80], [0, 0], [0.5, 0.7], [72.35, 72.4]] as const) {
    const e = escala(a, b)
    expect(e[0]!).toBeLessThanOrEqual(a)
    expect(e.at(-1)!).toBeGreaterThanOrEqual(b)
    expect(e.length).toBeLessThan(8)
  }
})

test('las semanas empiezan en lunes y los meses cruzan el año', () => {
  const s = semanas(3, new Date(2027, 0, 2))
  expect(s.map((x) => x.nombre)).toEqual(['14 dic', '21 dic', '28 dic'])
  expect(s[0]!.hasta).toBe(s[1]!.desde)
  expect(meses(2, new Date(2027, 0, 31)).map((x) => x.nombre)).toEqual(['Dic', 'Ene'])
})

test('los pasos: lo escrito manda, el sensor no se pierde y sin medición no hay 0', async () => {
  await guardarSensor([{ dia: '2026-12-21', pasos: 4000 }, { dia: '2026-12-22', pasos: null }])
  await guardarSensor([{ dia: '2026-12-21', pasos: 10 }]) // Android borró su registro
  expect(await bd.pasos.get('2026-12-21')).toMatchObject({ sensor: 4000 })
  expect(await bd.pasos.get('2026-12-22')).toBeUndefined()
  await guardarManual('2026-12-21', 9000)
  expect(totalPasos(await bd.pasos.get('2026-12-21'))).toBe(9000)
  await guardarManual('2026-12-21', undefined)
  expect(totalPasos(await bd.pasos.get('2026-12-21'))).toBe(4000)
  await guardarManual('2026-12-20', 5)
  await guardarManual('2026-12-20', undefined)
  expect(await bd.pasos.get('2026-12-20')).toBeUndefined()
  expect(pasosPorDia(await bd.pasos.toArray(), [new Date(2026, 11, 21), new Date(2026, 11, 22)]).map((p) => p.valor)).toEqual([4000, undefined])
})
