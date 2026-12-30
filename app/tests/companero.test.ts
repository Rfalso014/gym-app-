import sharp from 'sharp'
import { expect, it } from 'vitest'
import { alAzar, type Aspecto, claveDe, conModelo, conNivel, MODELOS, nivelDe, NIVELES, textoNivel } from '../src/dominio/companero'
import { escena, figuraCara, figuraEntera, type Pose } from '../src/dominio/figura'
import { contorno } from '../src/dominio/trazos'
import { AJUSTES_INICIALES, BARBAS, BOCAS, CABEZAS, CARAS, CEJAS, COMPANERO_INICIAL, type Companero, CUELLOS, DIBUJOS, esquemaAjustes, esquemaCompanero, FIGURAS, GESTOS, GRUPOS, MARCAS, NARICES, OJOS, PEINADOS, ROPA_ABAJO, ROPA_ARRIBA } from '../src/dominio/tipos'
import { animarWebp } from '../src/dominio/webp'

const POSES: Pose[] = [...GRUPOS, 'Normal', 'Descanso']

it('cualquier combinación se dibuja entera, sin huecos ni etiquetas a medias', () => {
  const variantes: Partial<Aspecto>[] = [
    ...MODELOS, ...NIVELES.map((_, nivel) => ({ nivel })), ...[-1, -0.5, 0.5, 1, 2, 3].flatMap((anchura) => [0, 3.4, 7].flatMap((nivel) => ROPA_ARRIBA.map((arriba) => ({ anchura, nivel, arriba })))), ...PEINADOS.flatMap((peinado) => CABEZAS.map((cabeza) => ({ peinado, cabeza }))), ...BARBAS.map((barba) => ({ barba })), ...GESTOS.map((gesto) => ({ gesto })),
    ...OJOS.map((ojos) => ({ ojos, pestanas: true })), ...BOCAS.map((boca) => ({ boca })), ...CEJAS.map((cejas) => ({ cejas })), ...NARICES.map((nariz) => ({ nariz })), ...MARCAS.map((marca) => ({ marca })), ...DIBUJOS.map((dibujo) => ({ dibujo })),
    ...CARAS.map((cara) => ({ cara })), ...CUELLOS.map((cuello) => ({ cuello })), ...ROPA_ARRIBA.flatMap((arriba) => ROPA_ABAJO.map((abajo) => ({ arriba, abajo }))), { munequeras: false, guantes: true, cinturon: true, capa: true },
  ]
  for (const figura of FIGURAS) for (const v of variantes) {
    const quien = { ...COMPANERO_INICIAL, nivel: 4, anchura: 0, ...v, figura }
    for (const dibujo of [figuraCara(quien), escena(quien, 'Pecho'), ...POSES.map((p) => figuraEntera(quien, p))]) {
      expect(dibujo).not.toMatch(/undefined|NaN|\[object/)
      const abiertas: string[] = []
      for (const [, cierra, nombre, sola] of dibujo.matchAll(/<(\/?)(\w+)[^>]*?(\/?)>/g)) {
        if (cierra) expect(abiertas.pop()).toBe(nombre)
        else if (!sola) abiertas.push(nombre!)
      }
      expect(abiertas).toEqual([])
    }
  }
})

it('el borde blanco copia cada pieza del dibujo y solo usa blanco', () => {
  const borde = contorno(figuraEntera({ ...COMPANERO_INICIAL, nivel: 3, anchura: 0 }, 'Bíceps'))
  expect(new Set([...borde.matchAll(/ fill="([^"]+)"/g)].map((m) => m[1]))).toEqual(new Set(['#fff', 'none', '#04281a'])) // el último es la sombra del suelo
  expect(borde).not.toMatch(/(fill="[^"]*"[^>]*){2}/)
})

it('la clave de las imágenes cambia con el aspecto, pero no con el nombre', () => {
  const de = (c: Partial<Aspecto>) => claveDe({ ...COMPANERO_INICIAL, nivel: 0, anchura: 0, ...c })
  expect(de({})).toMatch(/^[0-9a-f]{8}$/)
  expect(de({ nombre: 'Rocky' })).toBe(de({}))
  expect(new Set([de({}), de({ pelo: 'Azul' }), de({ colorArriba: 'Verde' }), de({ colorExtras: 'Azul' }), de({ figura: 'Mujer' }), de({ nivel: 1 }), de({ anchura: 1 })]).size).toBe(7)
})

it('empieza delgado y crece con los días entrenados', () => {
  expect([0, 2, 3, 7, 8, 119, 120, 500].map(nivelDe)).toEqual([0, 0, 1, 1, 2, 6, 7, 7])
  expect(textoNivel(0)).toBe('Te faltan 3 días de entreno para el nivel 2')
  expect(textoNivel(7)).toBe('Te falta 1 día de entreno para el nivel 3')
  expect(textoNivel(120)).toBe('¡Nivel máximo!')
  // Lo que guardó la 1.10 (un cuerpo elegido a mano) ya no cuenta
  expect(claveDe(conNivel({ ...COMPANERO_INICIAL, cuerpo: 'Enorme' } as Companero, 3))).toBe(claveDe(conNivel(COMPANERO_INICIAL, 3)))
})

it('«Sorpréndeme» y las personas preparadas dan un aspecto válido y conservan el nombre', () => {
  const actual = { ...COMPANERO_INICIAL, nombre: 'Rocky', pelo: 'Azul' as const }
  for (const n of [0, 0.5, 0.999]) expect(esquemaCompanero.parse(alAzar(actual, () => n))).toMatchObject({ nombre: 'Rocky' })
  for (const m of MODELOS) expect(esquemaCompanero.parse(conModelo(actual, m))).toMatchObject({ ...m, nombre: 'Rocky' })
})

it('una copia anterior, sin compañero, recibe el de fábrica', () => {
  const { companero, ...antiguos } = AJUSTES_INICIALES
  expect(esquemaAjustes.parse(antiguos).companero).toEqual(companero)
})

it('la animación WebP conserva todas sus imágenes, en orden', async () => {
  const colores = ['#ff0000', '#00ff00', '#0000ff']
  const sueltas = await Promise.all(colores.map(async (background) => new Uint8Array(await sharp({ create: { width: 48, height: 24, channels: 3, background } }).webp().toBuffer())))
  const animada = animarWebp(sueltas, 48, 24, 100)
  expect(await sharp(animada, { pages: -1 }).metadata()).toMatchObject({ format: 'webp', pages: 3, width: 48, pageHeight: 24, delay: [100, 100, 100], loop: 0 })
  const segunda = await sharp(animada, { page: 1 }).raw().toBuffer()
  expect(segunda[1]).toBeGreaterThan(240)
  expect(segunda[0]).toBeLessThan(15)
  expect(() => animarWebp([new Uint8Array(40)], 48, 24, 100)).toThrow('no es WebP')
})
