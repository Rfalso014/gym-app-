// Crea en tu teléfono las imágenes de tu compañero para los avisos y los widgets, que no entienden SVG.
// Se hacen aquí porque hay millones de aspectos posibles: no cabrían ya hechas dentro de la app.
import { registerPlugin } from '@capacitor/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import { bd, leerAjustes } from '../datos/bd'
import { useEjercicios } from '../datos/usar'
import { leerCompanero } from '../datos/companero'
import { type Aspecto, claveDe } from '../dominio/companero'
import { musculoPrincipal } from '../dominio/entrenos'
import { escena, figuraCara, figuraEntera, type Pose, VISTA_CARA, vistaDe } from '../dominio/figura'
import { animarWebp } from '../dominio/webp'
import css from '../tema/figura.css?raw'
import { enAndroid } from './telefono'

/** El otro lado está en Java: RetratosPlugin.java. Los archivos se llaman «clave_tipo_pose». */
const Retratos = registerPlugin<{
  lista(): Promise<{ nombres: string[] }>
  guardar(o: { nombre: string; datos: string }): Promise<void>
  /** Borra los de otros aspectos y vuelve a pintar los widgets */
  terminar(o: { clave: string }): Promise<void>
  pintar(): Promise<void>
}>('Retratos')

const VUELTA = 4000, IMAGENES = 40, EMPIEZA = 2400 // ms: empieza apretando, para que en Android 11 se vea el músculo
const VIDEO = { ancho: 480, alto: 240 }

/** Fotografía un dibujo en un momento de su animación y lo pone en el lienzo. */
async function pintar(lienzo: OffscreenCanvasRenderingContext2D, dibujo: string, vista: string, ms: number) {
  const { width, height } = lienzo.canvas
  // Parada y con retraso negativo, una animación enseña justo ese instante
  const parada = `.figura.foto:not(.a):not(.b) *{animation-play-state:paused!important;animation-delay:-${ms}ms!important}`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="figura foto" width="${width}" height="${height}" viewBox="${vista}"><style>${css}${parada}</style>${dibujo}</svg>`
  const imagen = new Image()
  imagen.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  await imagen.decode()
  lienzo.clearRect(0, 0, width, height)
  lienzo.drawImage(imagen, 0, 0, width, height)
}

function lienzoDe(ancho: number, alto: number, alpha = true) {
  const lienzo = new OffscreenCanvas(ancho, alto).getContext('2d', { alpha, willReadFrequently: true })
  if (!lienzo) throw new Error('Este teléfono no puede crear las imágenes.')
  return lienzo
}
const aWebp = async (lienzo: OffscreenCanvasRenderingContext2D, quality: number) => new Uint8Array(await (await lienzo.canvas.convertToBlob({ type: 'image/webp', quality })).arrayBuffer())

/** Quita los bordes vacíos: así se ve más grande en el widget. */
function recortar(lienzo: OffscreenCanvasRenderingContext2D): OffscreenCanvasRenderingContext2D {
  const { width, height } = lienzo.canvas
  const { data } = lienzo.getImageData(0, 0, width, height)
  let [x0, y0, x1, y1] = [width, height, 0, 0]
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3]! > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  if (x1 < x0) return lienzo
  const corto = lienzoDe(x1 - x0 + 1, y1 - y0 + 1)
  corto.drawImage(lienzo.canvas, -x0, -y0)
  return corto
}

async function hacer(quien: Aspecto, tipo: Tipo, pose: Pose, seguir: () => boolean): Promise<Uint8Array | undefined> {
  if (tipo === 'aviso') {
    const lienzo = lienzoDe(VIDEO.ancho, VIDEO.alto, false), dibujo = escena(quien, pose)
    const imagenes: Uint8Array[] = []
    for (let i = 0; i < IMAGENES; i++) {
      if (!seguir()) return undefined
      await pintar(lienzo, dibujo, '0 0 400 200', ((EMPIEZA + (i * VUELTA) / IMAGENES) % VUELTA) + 8 * VUELTA)
      imagenes.push(await aWebp(lienzo, 0.6))
    }
    return animarWebp(imagenes, VIDEO.ancho, VIDEO.alto, VUELTA / IMAGENES)
  }
  if (tipo === 'cara') {
    const lienzo = lienzoDe(192, 192, false)
    await pintar(lienzo, `<path d="M-999-999h1998v1998h-1998z" fill="#bfe3cd"/>${figuraCara(quien)}`, VISTA_CARA, 0)
    return aWebp(lienzo, 0.9)
  }
  // Con margen a los lados: los brazos más fuertes se salen de la vista normal. Lo que sobra se recorta.
  const [x, y, ancho, alto] = vistaDe(pose).split(' ').map(Number) as [number, number, number, number], margen = 70
  const lienzo = lienzoDe(760, Math.round((760 * alto) / (ancho + margen * 2)))
  await pintar(lienzo, figuraEntera(quien, pose), `${x - margen} ${y} ${ancho + margen * 2} ${alto}`, EMPIEZA)
  return aWebp(recortar(lienzo), 0.9)
}

type Tipo = 'cara' | 'figura' | 'aviso'
const sinTildes = (t: string) => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
const nombreDe = (quien: Aspecto, tipo: Tipo, pose: Pose) => `${claveDe(quien)}_${tipo}_${sinTildes(pose)}`

function aBase64(datos: Uint8Array): string {
  let texto = ''
  for (let i = 0; i < datos.length; i += 32768) texto += String.fromCharCode(...datos.subarray(i, i + 32768))
  return btoa(texto)
}

/** Crea las que falten, una detrás de otra. `seguir` dice si aún hacen falta. */
async function crear(quien: Aspecto, pedidos: [Tipo, Pose][], seguir: () => boolean): Promise<void> {
  const hechas = new Set((await Retratos.lista()).nombres)
  for (const [tipo, pose] of pedidos) {
    const nombre = nombreDe(quien, tipo, pose)
    if (hechas.has(nombre)) continue
    if (!seguir()) return
    const imagen = await hacer(quien, tipo, pose, seguir)
    if (!imagen) return
    await Retratos.guardar({ nombre, datos: aBase64(imagen) })
    hechas.add(nombre)
  }
}

/** Para «Probar este aviso»: espera a tener las suyas. Si algo falla, el aviso sale con la imagen de fábrica. */
export const prepararAviso = (quien: Aspecto, musculo: Pose) => crear(quien, [['cara', 'Normal'], ['aviso', musculo]], () => true).catch(console.warn)

const ESPERA = 1500 // ms sin cambios: mientras eliges, no se hacen imágenes para nada

/** Tiene al día las imágenes de tu aspecto y de los músculos de tus rutinas. */
export function useRetratos() {
  const { ver, cargado } = useEjercicios()
  const datos = useLiveQuery(async () => (enAndroid ? { a: await leerAjustes(), quien: (await leerCompanero()).yo, rutinas: await bd.rutinas.toArray() } : undefined))
  let pedido: string | undefined
  if (datos && cargado) {
    const { a, quien, rutinas } = datos
    const musculos = new Set<Pose>()
    for (let dia = 0; dia < 7; dia++) {
      const suyas = rutinas.filter((r) => r.dias.includes(dia))
      if (suyas.length) musculos.add(musculoPrincipal(suyas.flatMap((r) => r.ejercicios), (id) => ver(id).grupo) ?? 'Bíceps')
    }
    pedido = JSON.stringify({ quien, quietas: [...new Set<Pose>(['Normal', 'Descanso', ...musculos])], videos: a.recordatorios ? [...musculos] : [] })
  }
  useEffect(() => {
    if (!pedido) return
    let vigente = true
    const seguir = () => vigente
    const { quien, quietas, videos } = JSON.parse(pedido) as { quien: Aspecto; quietas: Pose[]; videos: Pose[] }
    const espera = setTimeout(() => void (async () => {
      await crear(quien, [['cara', 'Normal'], ...quietas.map((p): [Tipo, Pose] => ['figura', p])], seguir)
      if (vigente) await Retratos.pintar()
      await crear(quien, videos.map((p) => ['aviso', p]), seguir)
      if (vigente) await Retratos.terminar({ clave: claveDe(quien) })
    })().catch(console.warn), ESPERA)
    return () => { vigente = false; clearTimeout(espera) }
  }, [pedido])
}
