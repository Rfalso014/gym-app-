import sharp from 'sharp'
import { expect, it } from 'vitest'
import { alAzar, claveDe, conModelo, MODELOS } from '../src/dominio/companero'
import { escena, figuraCara, figuraEntera, type Pose } from '../src/dominio/figura'
import { AJUSTES_INICIALES, BARBAS, BOCAS, CABEZAS, CARAS, CEJAS, COMPANERO_INICIAL, type Companero, CUELLOS, CUERPOS, DIBUJOS, esquemaAjustes, esquemaCompanero, FIGURAS, GESTOS, GRUPOS, MARCAS, NARICES, OJOS, PEINADOS, ROPA_ABAJO, ROPA_ARRIBA } from '../src/dominio/tipos'
import { animarWebp } from '../src/dominio/webp'

const POSES: Pose[] = [...GRUPOS, 'Normal', 'Descanso']

it('cualquier combinación se dibuja entera, sin huecos ni etiquetas a medias', () => {
  const variantes: Partial<Companero>[] = [
    ...MODELOS, ...CUERPOS.map((cuerpo) => ({ cuerpo })), ...PEINADOS.flatMap((peinado) => CABEZAS.map((cabeza) => ({ peinado, cabeza }))), ...BARBAS.map((barba) => ({ barba })), ...GESTOS.map((gesto) => ({ gesto })),
    ...OJOS.map((ojos) => ({ ojos, pestanas: true })), ...BOCAS.map((boca) => ({ boca })), ...CEJAS.map((cejas) => ({ cejas })), ...NARICES.map((nariz) => ({ nariz })), ...MARCAS.map((marca) => ({ marca })), ...DIBUJOS.map((dibujo) => ({ dibujo })),
    ...CARAS.map((cara) => ({ cara })), ...CUELLOS.map((cuello) => ({ cuello })), ...ROPA_ARRIBA.flatMap((arriba) => ROPA_ABAJO.map((abajo) => ({ arriba, abajo }))), { munequeras: false, guantes: true, cinturon: true, capa: true },
  ]
  for (const figura of FIGURAS) for (const v of variantes) {
    const quien = { ...COMPANERO_INICIAL, ...v, figura }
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

it('la clave de las imágenes cambia con el aspecto, pero no con el nombre', () => {
  const de = (c: Partial<Companero>) => claveDe({ ...COMPANERO_INICIAL, ...c })
  expect(de({})).toMatch(/^[0-9a-f]{8}$/)
  expect(de({ nombre: 'Rocky' })).toBe(de({}))
  expect(new Set([de({}), de({ pelo: 'Azul' }), de({ colorArriba: 'Verde' }), de({ colorExtras: 'Azul' }), de({ figura: 'Mujer' })]).size).toBe(5)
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
