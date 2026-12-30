import { describe, expect, it } from 'vitest'
import { CATALOGO } from '../src/dominio/catalogo'
import { DIBUJOS } from '../src/dominio/dibujosMaquinas'
import { explicar } from '../src/dominio/explicaciones/indice'
import { ejerciciosDe, MAQUINAS, maquinaDe } from '../src/dominio/maquinas'

const de = (nombre: string) => CATALOGO.find((e) => e.nombre === nombre)!

describe('explicaciones', () => {
  it('todos los ejercicios de la app tienen la suya, completa', () => {
    for (const e of CATALOGO) {
      const x = explicar(e)
      expect(x, e.nombre).toBeDefined()
      expect(x!.pasos.length, e.nombre).toBeGreaterThanOrEqual(2)
      expect(x!.errores.length, e.nombre).toBeGreaterThanOrEqual(2)
      for (const frase of [...x!.pasos, ...x!.errores, ...x!.version, x!.respira]) expect(frase, e.nombre).toMatch(/^[A-ZÁÉÍÓÚ].*\.$/)
    }
  })

  it('los básicos conservan sus propios pasos', () => {
    const x = explicar(de('Jalón al pecho'))!
    expect(x.pasos).toEqual(de('Jalón al pecho').instrucciones)
    expect(x.antes).toBeUndefined() // sus pasos ya cuentan la preparación
  })

  // Nombres que contienen palabras de otra familia: son los que se pueden confundir
  it.each([
    ['Press de pantorrillas en prensa', 'La pantorrilla'],
    ['Encogimiento de hombros con barra', 'Entre el cuello y los hombros'],
    ['Encogimiento inverso en polea', 'La parte baja del abdomen'],
    ['Extensión de cadera en máquina', 'El glúteo'],
    ['Curl femoral sentado en máquina', 'La parte de atrás del muslo'],
    ['Estiramiento de isquiotibiales', 'La parte de atrás del muslo'],
    ['Curl de bíceps en sentadilla con mancuernas', 'El bíceps'],
    ['Elevación lateral de cadera en paralelas', 'La parte baja del abdomen'],
  ])('%s trabaja donde debe', (nombre, nota) => expect(explicar(de(nombre))!.nota).toBe(nota))

  it('dice lo que cambia en cada versión', () => {
    expect(explicar(de('Press inclinado a un brazo en polea'))!.version).toEqual(['Trabaja un brazo y después el otro, con las mismas repeticiones.', 'Usa un banco inclinado, entre 30 y 45 grados.'])
    expect(explicar(de('Press de pecho inclinado en máquina'))!.version).toEqual([]) // la máquina ya viene inclinada
  })
})

describe('máquinas', () => {
  it('cada una tiene dibujo, ajustes y ejercicios', () => {
    expect(Object.keys(DIBUJOS).sort()).toEqual(MAQUINAS.map((m) => m.id).sort())
    for (const m of MAQUINAS) {
      expect(ejerciciosDe(m).length, m.nombre).toBeGreaterThan(0)
      expect(m.ajustes.length, m.nombre).toBeGreaterThanOrEqual(3)
      for (const { x, y } of m.ajustes) expect(x >= 10 && x <= 215 && y >= 10 && y <= 190, m.nombre).toBe(true) // dentro del dibujo
    }
  })

  it('cada ejercicio va a su máquina, y los de barra a ninguna', () => {
    expect(maquinaDe(de('Jalón al pecho'))?.id).toBe('polea-alta')
    expect(maquinaDe(de('Prensa de piernas en multipower'))?.id).toBe('multipower')
    expect(maquinaDe(de('Press de pantorrillas en prensa'))?.id).toBe('prensa')
    expect(maquinaDe(de('Aducción de cadera sentado en máquina'))?.id).toBe('aductores')
    expect(maquinaDe(de('Curl en polea'))?.id).toBe('poleas')
    expect(maquinaDe(de('Press de banca'))).toBeUndefined()
  })
})
