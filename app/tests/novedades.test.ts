import { describe, expect, it } from 'vitest'
import { edad, textoDias } from '../src/dominio/fechas'
import { avance, valorActual } from '../src/dominio/logros'
import { CATALOGO } from '../src/dominio/catalogo'
import { rutinasDeInicio } from '../src/dominio/plantillas'
import { resumenWidgets } from '../src/dominio/widgets'
import { AJUSTES_INICIALES, esquemaAjustes, esquemaRutina } from '../src/dominio/tipos'

describe('edad', () => {
  const hoy = new Date(2026, 11, 24)
  it('cuenta los años cumplidos', () => {
    expect(edad('1998-12-24', hoy)).toBe(28)
    expect(edad('1998-12-25', hoy)).toBe(27)
    expect(edad('2026-12-01', hoy)).toBe(0)
  })
  it('sin fecha, o con una imposible, no inventa nada', () => {
    expect(edad(undefined, hoy)).toBeUndefined()
    expect(edad('2030-01-01', hoy)).toBeUndefined()
    expect(edad('0201-01-01', hoy)).toBeUndefined()
  })
})

it('escribe los días de una rutina', () => {
  expect(textoDias([0, 3])).toBe('Lun y jue')
  expect(textoDias([])).toBe('Sin día fijo')
  expect(textoDias([0, 1, 2, 3, 4, 5, 6])).toBe('Todos los días')
})

describe('rutinas de inicio', () => {
  it('reparte todos los días pedidos, una rutina por día, con ejercicios que existen', () => {
    for (let n = 1; n <= 7; n++) {
      const lista = rutinasDeInicio(n, 'Ganar fuerza', () => crypto.randomUUID())
      expect(new Set(lista.flatMap((r) => r.dias)).size).toBe(n)
      expect(lista.flatMap((r) => r.dias)).toHaveLength(n)
      for (const r of lista) {
        esquemaRutina.parse(r)
        for (const e of r.ejercicios) expect(CATALOGO.some((c) => c.id === e.ejercicioId), e.ejercicioId).toBe(true)
      }
    }
  })
  it('el propósito cambia las repeticiones, menos en ejercicios de tiempo', () => {
    const [completo] = rutinasDeInicio(1, 'Ganar fuerza', () => 'x')
    expect(completo!.ejercicios.map((e) => e.reps)).toEqual([5, 5, 5, 5, 30])
  })
})

it('una meta de medida avanza al bajar y usa la última anotación de esa medida', () => {
  const o = { id: 'o', tipo: 'medida', medida: 'cintura', inicio: 90, meta: 80, creado: 0 } as const
  const d = { sesiones: [], series: [], maximos: [], pasos: [], ajustes: AJUSTES_INICIALES, tipoDe: () => 'peso' as const, medidas: [{ id: '1', fecha: 1, cintura: 90 }, { id: '2', fecha: 2, cintura: 85 }, { id: '3', fecha: 3, peso: 70 }] }
  expect(valorActual(o, d, new Date())).toBe(85)
  expect(avance(o, 85)).toBe(0.5)
  expect(avance(o, 95)).toBe(0)
})

it('los ajustes de una copia antigua, sin los campos nuevos, se aceptan', () => {
  const { tema, companero, sonidoAlarma, bienvenida, ...antiguos } = AJUSTES_INICIALES
  expect(esquemaAjustes.parse(antiguos)).toMatchObject({ tema, companero, sonidoAlarma, bienvenida })
})

it('el resumen de los widgets reparte las rutinas por día y muestra la primera meta sin lograr', () => {
  const hoy = new Date(2026, 11, 24, 10) // jueves
  const d = {
    sesiones: [{ id: 's', nombre: 'x', inicio: new Date(2026, 11, 21, 9).getTime(), fin: new Date(2026, 11, 21, 10).getTime(), ejercicios: [] }],
    series: [], maximos: [], medidas: [{ id: '1', fecha: 1, peso: 82 }], pasos: [{ dia: '2026-12-24', sensor: 900, manual: 1200 }], ajustes: AJUSTES_INICIALES, tipoDe: () => 'peso' as const,
  }
  const rutina = (nombre: string, dias: number[]) => ({ id: nombre, nombre, dias, ejercicios: [{ ejercicioId: 'press-banca', series: 3, reps: 10, peso: 20, descanso: 90 }] })
  const meta = { tipo: 'peso', inicio: 84, meta: 80 } as const
  const r = resumenWidgets(d, [rutina('Pecho', [0, 3]), rutina('Cardio', [3])] as never, [{ ...meta, id: 'a', creado: 1, logrado: 5 }, { ...meta, id: 'b', creado: 2 }], () => CATALOGO[0]!, hoy)
  expect(r.rutinas.map((x) => x?.nombre)).toEqual(['Pecho', undefined, undefined, 'Pecho y Cardio', undefined, undefined, undefined])
  expect(r.rutinas[3]!.musculo).toBe('Pecho')
  expect(r.rutinas[3]!.detalle).toMatch(/^2 ejercicios, unos \d+ min$/)
  expect(r).toMatchObject({ enCurso: false, entrenados: ['2026-12-21'], pasos: { dia: '2026-12-24', total: 1200, manual: true }, meta: { nombre: 'Peso corporal', valor: '82 kg', texto: 'Meta: 80 kg', parte: 0.5 } })
})
