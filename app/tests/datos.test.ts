import './ayuda'
import { beforeEach, expect, test } from 'vitest'
import { bd, guardarAjustes, leerAjustes } from '../src/datos/bd'
import { crearCopia, leerCopia, restaurar } from '../src/datos/copia'
import { CATALOGO, filtrar } from '../src/dominio/catalogo'
import { leerNumero, num, reloj } from '../src/dominio/numeros'
import { esquemaEjercicio, GRUPOS } from '../src/dominio/tipos'

beforeEach(async () => { await Promise.all(bd.tables.map((t) => t.clear())) })

test('el catálogo es válido, sin repetidos y cubre los diez grupos', () => {
  for (const e of CATALOGO) expect(esquemaEjercicio.safeParse(e).success, e.nombre).toBe(true)
  expect(new Set(CATALOGO.map((e) => e.id)).size).toBe(CATALOGO.length)
  for (const g of GRUPOS) expect(CATALOGO.filter((e) => e.grupo === g).length, g).toBeGreaterThanOrEqual(3)
  for (const e of CATALOGO) expect(e.secundarios, e.nombre).not.toContain(e.grupo)
})

test('busca sin tildes, por palabras sueltas y por grupo', () => {
  expect(filtrar(CATALOGO, 'TRICEPS', null).map((e) => e.id)).toEqual(['extension-polea'])
  expect(filtrar(CATALOGO, 'banca press', 'Pecho').map((e) => e.id)).toEqual(['press-banca'])
  expect(filtrar(CATALOGO, 'zzz', null)).toEqual([])
})

test('lee y escribe números a la española', () => {
  expect(leerNumero(' 32,5 ')).toBe(32.5)
  for (const malo of ['', 'abc', '1e5', '-3', '1,2,3']) expect(leerNumero(malo), malo).toBeUndefined()
  expect(num(6240)).toBe('6.240')
  expect(num(32.5)).toBe('32,5')
  expect(reloj(65)).toBe('1:05')
  expect(reloj(3700)).toBe('1:01:40')
})

test('dos cambios de ajustes a la vez no se pisan', async () => {
  await Promise.all([guardarAjustes({ metaSemanal: 5 }), guardarAjustes({ nombre: 'Prueba' })])
  expect(await leerAjustes()).toMatchObject({ metaSemanal: 5, nombre: 'Prueba', descanso: 90 })
})

test('la copia devuelve lo mismo, fotos incluidas', async () => {
  const bytes = new Uint8Array([255, 216, 0, 1, 2, 254])
  await bd.rutinas.add({ id: 'r', nombre: 'A', dias: [0], ejercicios: [] })
  await bd.fotos.add({ id: 'f', tipo: 'progreso', fecha: 1, imagen: new Blob([bytes], { type: 'image/jpeg' }) })
  const texto = await crearCopia()
  await bd.rutinas.clear()
  await bd.fotos.clear()
  await bd.rutinas.add({ id: 'otra', nombre: 'B', dias: [], ejercicios: [] })
  await restaurar(leerCopia(texto))
  expect((await bd.rutinas.toArray()).map((r) => r.id)).toEqual(['r'])
  expect(leerCopia(await crearCopia()).fotos).toEqual(leerCopia(texto).fotos)
})

test('una copia dañada se rechaza', () => {
  expect(() => leerCopia('hola')).toThrow('no es una copia')
  expect(() => leerCopia('{"app":"otra"}')).toThrow('dañada')
})
