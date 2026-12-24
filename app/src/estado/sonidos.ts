// Sonidos de la alarma mientras la app está a la vista. Los archivos los crea scripts/sonidos.mjs.
import type { Sonido } from '../dominio/tipos'

let audio: AudioContext | undefined
let sonando: AudioBufferSourceNode | undefined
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
