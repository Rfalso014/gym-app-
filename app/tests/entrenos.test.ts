import './ayuda'
import { beforeEach, expect, test } from 'vitest'
import { bd, guardarAjustes, nuevoId } from '../src/datos/bd'
import { anotarPasado, añadirEjercicio, añadirSerie, cambiarPeso, completarSerie, dejarParaDespues, empezar, empezarLoDeHoy, leerDatos, quitarSerie, revisarObjetivos, saltarEjercicio, saltarSerie, terminar, ultimaVez } from '../src/datos/entrenar'
import { discosPorLado, mejorRacha, mejorSerie, rachaSemanas, textoSerie, volumen } from '../src/dominio/entrenos'
import { avance, insignias, retos } from '../src/dominio/logros'
import { explicarLogro, historialDeLogros, logroDe } from '../src/dominio/records'
import { avisoDe } from '../src/dominio/recordatorios'
import type { Objetivo, Rutina, Serie } from '../src/dominio/tipos'

const rutina: Rutina = { id: 'r', nombre: 'Pecho', dias: [1], ejercicios: [{ ejercicioId: 'press-banca', series: 3, reps: 10, peso: 30, descanso: 90 }, { ejercicioId: 'plancha', series: 1, reps: 45, peso: 0, descanso: 60 }] }
const serie = (c: Partial<Serie>): Serie => ({ id: nuevoId(), sesionId: 's', ejercicioId: 'press-banca', numero: 1, peso: 0, reps: 10, objetivo: 10, hecha: true, fecha: 1, ...c })
const series = (id: string) => bd.series.where('sesionId').equals(id).sortBy('numero')

beforeEach(async () => { await Promise.all(bd.tables.map((t) => t.clear())) })

test('«Empezar» del recordatorio abre la rutina de hoy, y ante la duda, Inicio', async () => {
  const martes = new Date(2026, 11, 29, 18), miercoles = new Date(2026, 11, 30, 18)
  await bd.rutinas.add(rutina)
  expect(await empezarLoDeHoy(miercoles)).toBe('/')
  expect(await bd.sesiones.count()).toBe(0)
  expect(await empezarLoDeHoy(martes)).toBe('/entrenar')
  expect(await empezarLoDeHoy(martes)).toBe('/entrenar') // pulsarlo dos veces no crea otro
  expect((await bd.sesiones.toArray()).map((s) => s.nombre)).toEqual(['Pecho'])
  await bd.sesiones.clear()
  await bd.rutinas.add({ ...rutina, id: 'r2' })
  expect(await empezarLoDeHoy(martes)).toBe('/') // hay dos: elige tú
})

test('discos por lado', () => {
  expect(discosPorLado(35, 20)).toEqual([5, 2.5])
  expect(discosPorLado(20, 20)).toEqual([])
  expect(discosPorLado(140, 20)).toEqual([25, 25, 10])
  expect(discosPorLado(15, 20)).toBeNull()
  expect(discosPorLado(33, 20)).toBeNull()
})

test('la mejor serie mira el peso y luego las repeticiones', () => {
  expect(mejorSerie([serie({ peso: 35, reps: 8 }), serie({ peso: 35, reps: 10 }), serie({ peso: 30, reps: 20 }), serie({ peso: 99, hecha: false }), serie({ peso: 80, reps: 0 })], 'peso')).toMatchObject({ peso: 35, reps: 10 })
  expect(mejorSerie([serie({ reps: 12 })], 'peso')).toBeUndefined()
  expect(mejorSerie([serie({ reps: 12 }), serie({ reps: 15 })], 'cuerpo')).toMatchObject({ reps: 15 })
})

test('escribe cada serie según su tipo', () => {
  expect(textoSerie({ peso: 32.5, reps: 10 }, 'peso')).toBe('32,5 kg × 10')
  expect(textoSerie({ peso: 0, reps: 12 }, 'cuerpo')).toBe('Peso corporal × 12')
  expect(textoSerie({ peso: 0, reps: 45 }, 'tiempo')).toBe('45 s')
})

test('recorrido completo: el segundo entrenamiento recuerda los pesos del primero y detecta el récord', async () => {
  const a = await anotarPasado(rutina, new Date(2026, 11, 15))
  const [s1] = (await series(a.id)).filter((s) => s.ejercicioId === 'press-banca')
  await bd.series.update(s1!.id, { peso: 32.5 })

  const b = await empezar(rutina)
  expect((await empezar()).id).toBe(b.id) // nunca hay dos en curso
  const nuevas = (await series(b.id)).filter((s) => s.ejercicioId === 'press-banca')
  expect(nuevas.map((s) => s.peso)).toEqual([32.5, 30, 30])
  expect(nuevas.every((s) => !s.hecha)).toBe(true)

  await bd.series.update(nuevas[0]!.id, { peso: 35 })
  await completarSerie({ ...nuevas[0]!, peso: 35 }, true)
  expect(await terminar(b.id)).toBe(true)
  const d = await leerDatos()
  const sesion = d.sesiones.find((s) => s.id === b.id)!
  expect(sesion.ejercicios.map((e) => e.ejercicioId)).toEqual(['press-banca']) // la plancha no se hizo
  expect(await series(b.id)).toHaveLength(1)
  expect(historialDeLogros(d.series, d.tipoDe).get(b.id)?.map((l) => explicarLogro(l, 'peso'))).toEqual(['2,5 kg más. Antes: 32,5 kg × 10'])
  expect((await ultimaVez('press-banca')).map((s) => s.peso)).toEqual([35])
  expect(volumen(await series(a.id), d.tipoDe)).toBe(925) // 325 + 300 + 300; la plancha no suma
})

test('un entrenamiento sin series hechas no se guarda como terminado', async () => {
  const s = await empezar(rutina)
  expect(await terminar(s.id)).toBe(false)
  expect((await bd.sesiones.get(s.id))?.fin).toBeUndefined()
})

test('añadir y quitar series mantiene la numeración, y el peso se copia a las vacías', async () => {
  const s = await empezar()
  await añadirEjercicio(s.id, 'sentadilla')
  await añadirEjercicio(s.id, 'sentadilla') // repetirlo no hace nada
  await añadirSerie(s, 'sentadilla')
  let l = await series(s.id)
  expect(l).toHaveLength(4)
  await quitarSerie(l[1]!)
  l = await series(s.id)
  expect(l.map((x) => x.numero)).toEqual([1, 2, 3])
  await completarSerie({ ...l[0]!, peso: 40 }, true)
  expect((await series(s.id)).slice(1).map((x) => x.peso)).toEqual([40, 40])
})

test('la racha cuenta semanas en meta y la actual no la rompe', () => {
  const dias = new Set(['2026-12-07', '2026-12-09', '2026-12-14', '2026-12-18', '2026-12-21'])
  const hoy = new Date(2026, 11, 23)
  expect(rachaSemanas(dias, 2, hoy)).toBe(2)
  expect(rachaSemanas(new Set([...dias, '2026-12-22']), 2, hoy)).toBe(3)
  expect(rachaSemanas(dias, 3, hoy)).toBe(0)
  expect(mejorRacha(dias, 1)).toBe(3)
  expect(mejorRacha(new Set(['2026-11-02', '2026-12-07']), 1)).toBe(1)
})

test('los objetivos avanzan al subir y al bajar, y se marcan al cumplirse', async () => {
  const o: Objetivo = { id: 'o', tipo: 'peso', inicio: 80, meta: 75, creado: 1 }
  expect(avance(o, 80)).toBe(0)
  expect(avance(o, 77.5)).toBe(0.5)
  expect(avance(o, 74)).toBe(1)
  expect(avance(o, 85)).toBe(0)
  expect(avance(o, undefined)).toBe(0)
  await bd.objetivos.add(o)
  await bd.medidas.add({ id: 'm', fecha: 5, peso: 74.9 })
  await revisarObjetivos()
  expect((await bd.objetivos.get('o'))?.logrado).toBeTypeOf('number')
})

test('insignias y retos parten de datos reales', async () => {
  await guardarAjustes({ metaSemanal: 2 })
  const hoy = new Date(2026, 11, 23)
  expect(insignias(await leerDatos()).every((i) => i.tiene === 0)).toBe(true)
  await anotarPasado(rutina, new Date(2026, 11, 15))
  await anotarPasado(rutina, new Date(2026, 11, 21))
  const d = await leerDatos()
  expect(insignias(d).find((i) => i.id === 'primero')).toMatchObject({ tiene: 1, hace: 1 })
  expect(retos(d, hoy).map((r) => r.id)).toEqual(['meta', 'volumen', 'pasos'])
  expect(retos(d, hoy)[0]).toMatchObject({ parte: 0.5, texto: 'Llevas 1. Te falta 1.' })
})

test('saltar: las series saltadas no se guardan y las demás se vuelven a numerar', async () => {
  const s = await empezar(rutina)
  const [una, dos, tres] = (await series(s.id)).filter((x) => x.ejercicioId === 'press-banca')
  await completarSerie(una!, true)
  await saltarSerie(dos!)
  await completarSerie(tres!, true)
  await dejarParaDespues(s.id, 'press-banca')
  expect((await bd.sesiones.get(s.id))!.ejercicios.map((e) => e.ejercicioId)).toEqual(['plancha', 'press-banca'])
  await saltarEjercicio(s.id, 'plancha')
  await terminar(s.id)
  expect((await series(s.id)).map((x) => [x.ejercicioId, x.numero])).toEqual([['press-banca', 1], ['press-banca', 2]])
  expect((await bd.sesiones.get(s.id))!.ejercicios.map((e) => e.ejercicioId)).toEqual(['press-banca'])
})

test('un ejercicio de pesas con el peso corporal: se recuerda, cuenta repeticiones y no copia kilos', async () => {
  const con: Rutina = { ...rutina, ejercicios: [{ ejercicioId: 'zancadas', series: 2, reps: 12, peso: 0, corporal: true, descanso: 60 }] }
  const uno = await empezar(con)
  const [a] = await series(uno.id)
  expect(textoSerie(a!, 'peso')).toBe('Peso corporal × 12')
  await completarSerie(a!, true)
  await terminar(uno.id)
  const dos = await empezar({ ...con, ejercicios: [{ ...con.ejercicios[0]!, corporal: undefined }] })
  const [b, c] = await series(dos.id)
  expect([b!.corporal, c!.corporal]).toEqual([true, true]) // como la última vez
  expect(logroDe({ ...b!, reps: 15 }, await bd.series.toArray(), 'peso')).toMatchObject({ tipo: 'reps' })
  await cambiarPeso(c!, 10)
  await completarSerie((await bd.series.get(c!.id))!, true)
  expect(await bd.series.get(b!.id)).toMatchObject({ peso: 0, corporal: true })
  // Sin la marca, 0 kilos sigue siendo «aún no lo he puesto»
  expect(textoSerie(serie({ reps: 8 }), 'peso')).toBe('0 kg × 8')
})

test('el recordatorio dice tu mensaje, o el normal si no hay', () => {
  const grupo = (id: string) => ({ press: 'Pecho', remo: 'Espalda', curl: 'Bíceps' } as const)[id]
  const con = (...e: [string, number][]) => ({ ejercicios: e.map(([ejercicioId, series]) => ({ ejercicioId, series })) as Rutina['ejercicios'] })
  expect(avisoDe([], grupo)).toBeUndefined()
  expect(avisoDe([{ nombre: 'Pecho', aviso: '  ', ...con(['press', 3]) }, { nombre: 'Brazos', ...con(['curl', 4]) }], grupo)).toEqual({ titulo: 'Hoy toca entrenar', texto: 'Pecho y Brazos', musculo: 'Bíceps' })
  expect(avisoDe([{ nombre: 'Espalda', aviso: '¡A por ella!', ...con(['curl', 3], ['remo', 2], ['remo', 2], ['borrado', 9]) }], grupo)).toEqual({ titulo: 'Hoy toca: Espalda', texto: '¡A por ella!', musculo: 'Espalda' })
})
