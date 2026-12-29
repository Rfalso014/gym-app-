import './ayuda'
import { beforeEach, expect, test } from 'vitest'
import { bd } from '../src/datos/bd'
import { crearCopia, leerCopia, restaurar } from '../src/datos/copia'
import { leerDatos } from '../src/datos/entrenar'
import { anotarMaximo } from '../src/datos/records'
import { insignias } from '../src/dominio/logros'
import { explicarLogro, historialDeLogros, logroDe, masRepeticiones, mejorMaximo, resumirLogros, subidasDeMaximo } from '../src/dominio/records'
import type { Ejercicio, Serie } from '../src/dominio/tipos'

let n = 0
const serie = (dia: number, numero: number, peso: number, reps: number, c: Partial<Serie> = {}): Serie => ({ id: `s${n++}`, sesionId: `d${dia}`, ejercicioId: 'press-banca', numero, peso, reps, objetivo: 10, hecha: true, fecha: dia, ...c })
const dice = (s: Serie, antes: Serie[], tipo: Ejercicio['tipo'] = 'peso') => { const l = logroDe(s, [...antes, s], tipo); return l && `${l.tipo}: ${explicarLogro(l, tipo)}` }

beforeEach(async () => { await Promise.all(bd.tables.map((t) => t.clear())) })

test('subir de 50 a 70 kg en una serie normal es récord de peso en serie', () => {
  expect(dice(serie(2, 1, 70, 5), [serie(1, 1, 50, 5)])).toBe('peso: 20 kg más. Antes: 50 kg × 5')
})

test('más repeticiones con el mismo peso es otro récord', () => {
  expect(dice(serie(2, 1, 50, 8), [serie(1, 1, 50, 5)])).toBe('reps: 3 repeticiones más con 50 kg. Antes: 50 kg × 5')
  expect(dice(serie(2, 1, 50, 6), [serie(1, 1, 50, 5)])).toContain('1 repetición más')
})

test('no es récord: la primera vez, repetir la marca, calentar con poco peso o hacer menos que con más kilos', () => {
  expect(dice(serie(1, 2, 60, 5), [serie(1, 1, 50, 5)])).toBeUndefined()
  expect(dice(serie(2, 1, 50, 5), [serie(1, 1, 50, 5)])).toBeUndefined()
  expect(dice(serie(2, 1, 20, 20), [serie(1, 1, 50, 5)])).toBeUndefined()
  expect(dice(serie(2, 1, 50, 6), [serie(1, 1, 50, 5), serie(1, 2, 60, 8)])).toBeUndefined()
  expect(dice(serie(2, 1, 70, 0), [serie(1, 1, 50, 5)])).toBeUndefined()
})

test('repetir en la serie 2 el récord de la serie 1 no lo cuenta dos veces', () => {
  const l = [serie(1, 1, 50, 5), serie(2, 1, 70, 5), serie(2, 2, 70, 5), serie(2, 3, 75, 3)]
  const logros = historialDeLogros(l, () => 'peso').get('d2')!
  expect(logros.map((x) => x.marca.peso)).toEqual([70, 75])
  expect(resumirLogros(logros).map((x) => explicarLogro(x, 'peso'))).toEqual(['25 kg más. Antes: 50 kg × 5'])
  // Mirar una serie suelta dice lo mismo que el historial
  expect(l.filter((s) => logroDe(s, l, 'peso')).map((s) => s.id)).toEqual(logros.map((x) => x.serie.id))
})

test('peso corporal, tiempo y cambios de peso a mitad de la serie', () => {
  expect(dice(serie(2, 1, 0, 12), [serie(1, 1, 0, 10)], 'cuerpo')).toBe('reps: 2 repeticiones más. Antes: Peso corporal × 10')
  expect(dice(serie(2, 1, 10, 5), [serie(1, 1, 0, 10)], 'cuerpo')).toBe('peso: 10 kg más. Antes: Peso corporal × 10')
  expect(dice(serie(2, 1, 0, 60), [serie(1, 1, 0, 45)], 'tiempo')).toBe('reps: 15 s más. Antes: 45 s')
  expect(dice(serie(2, 1, 50, 5, { cambios: [{ peso: 60, reps: 2 }] }), [serie(1, 1, 50, 5)])).toBe('peso: 10 kg más. Antes: 50 kg × 5')
  expect(masRepeticiones([serie(1, 1, 50, 12), serie(1, 2, 60, 12), serie(1, 3, 80, 3)], 'peso')).toMatchObject({ peso: 60, reps: 12 })
})

test('el máximo va aparte: no sale de las series ni las cambia, y solo cuenta si sube', async () => {
  expect(await anotarMaximo('press-banca', 100, 10)).toBeUndefined()
  expect(await anotarMaximo('press-banca', 95, 20)).toMatchObject({ peso: 100 })
  expect(await anotarMaximo('press-banca', 105, 30)).toMatchObject({ peso: 100 })
  await expect(anotarMaximo('press-banca', 0, 40)).rejects.toThrow()
  const d = await leerDatos()
  expect(d.series).toHaveLength(0)
  expect(mejorMaximo(d.maximos, 'press-banca')?.peso).toBe(105)
  expect(mejorMaximo(d.maximos, 'sentadilla')).toBeUndefined()
  expect(subidasDeMaximo(d.maximos).map((m) => [m.antes?.peso, m.maximo.peso])).toEqual([[undefined, 100], [100, 105]])
  expect(insignias(d).find((i) => i.id === 'maximo')).toMatchObject({ tiene: 1 })
})

test('los máximos van en la copia, y una copia antigua sin ellos se acepta', async () => {
  await anotarMaximo('sentadilla', 140, 10)
  const texto = await crearCopia()
  await bd.maximos.clear()
  await restaurar(leerCopia(texto))
  expect((await bd.maximos.toArray()).map((m) => m.peso)).toEqual([140])
  const { maximos: _, ...vieja } = JSON.parse(texto)
  expect(leerCopia(JSON.stringify(vieja)).maximos).toEqual([])
})
