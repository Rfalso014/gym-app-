// Sonidos de la alarma mientras la app está a la vista. Los archivos los crea scripts/sonidos.mjs.
import type { Sonido, Tono } from '../dominio/tipos'
import { callarTono, tocarTono } from '../nativo/tonos'

let audio: AudioContext | undefined
let sonando: AudioBufferSourceNode | undefined
let tonoSonando = false // el tono del teléfono lo toca Android, no el navegador
let turno = 0 // si se pide otro sonido mientras uno se carga, solo suena el último
const cargados = new Map<Sonido, Promise<AudioBuffer>>()

export const archivoDe = (s: Sonido) => `/sonidos/${s.toLowerCase()}.wav`

/** El navegador solo deja sonar si el audio se activó al tocar algo. */
export function prepararAudio(): AudioContext {
  audio ??= new AudioContext()
  void audio.resume()
  return audio
}

export function callar() {
  turno++
  try { sonando?.stop() } catch { /* ya había terminado */ }
  sonando = undefined
  if (tonoSonando) callarTono()
  tonoSonando = false
}

/** La alarma elegida: tu tono, si pusiste uno, o el sonido de la app. */
export async function tocarElegido(sonido: Sonido, tono?: Tono): Promise<void> {
  if (!tono) return tocar(sonido, 3)
  callar()
  const mio = turno
  tonoSonando = true
  // Si el tono ya no está en el teléfono, suena el de la app: la alarma nunca se queda muda
  await tocarTono(tono, 15).catch(() => { if (mio === turno) return tocar(sonido, 3) })
}

/** Un trozo, para oírlo al elegirlo. */
export function probarTono(tono: Tono): void {
  callar()
  tonoSonando = true
  void tocarTono(tono, 5).catch(console.warn)
}

/** Toca un sonido las veces que se pidan, hasta que termine o se llame a `callar`. */
export async function tocar(sonido: Sonido, veces = 1): Promise<void> {
  callar()
  if (!audio) return
  const mio = turno
  const contexto = audio
  if (!cargados.has(sonido)) cargados.set(sonido, fetch(archivoDe(sonido)).then((r) => r.arrayBuffer()).then((b) => contexto.decodeAudioData(b)))
  try {
    const datos = await cargados.get(sonido)!
    if (mio !== turno) return
    sonando = contexto.createBufferSource()
    sonando.buffer = datos
    sonando.loop = veces > 1
    sonando.connect(contexto.destination)
    sonando.start()
    sonando.stop(contexto.currentTime + datos.duration * veces)
  } catch (error) { cargados.delete(sonido); console.warn(error) }
}
