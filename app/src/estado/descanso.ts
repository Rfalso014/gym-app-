// Cronómetro de descanso. No cuenta segundos: guarda A QUÉ HORA termina.
// Android puede dormir la app, pero al volver basta con restar la hora actual y el tiempo es exacto.
import { useSyncExternalStore } from 'react'
import { leerAjustes } from '../datos/bd'
import { avisarError } from '../componentes/Mensajes'
import { cancelarDescanso, programarDescanso } from '../nativo/avisos'

export type Descanso = {
  total: number // segundos elegidos
  fin?: number // hora de fin, si está en marcha
  resto: number // segundos que quedaban al pausar
}

const CLAVE = 'descanso'
const leer = (): Descanso => {
  try { return JSON.parse(localStorage.getItem(CLAVE)!) ?? { total: 90, resto: 90 } } catch { return { total: 90, resto: 90 } }
}

let d = leer()
let foto = { ...d, quedan: 0, enMarcha: false }
const oyentes = new Set<() => void>()
let latido: ReturnType<typeof setInterval> | undefined
let audio: AudioContext | undefined

const quedan = () => (d.fin === undefined ? d.resto : Math.max(0, Math.ceil((d.fin - Date.now()) / 1000)))

function publicar() {
  foto = { ...d, quedan: quedan(), enMarcha: d.fin !== undefined }
  oyentes.forEach((o) => o())
}

function poner(nuevo: Descanso) {
  d = nuevo
  localStorage.setItem(CLAVE, JSON.stringify(d)) // sobrevive si Android cierra la app
  clearInterval(latido)
  if (d.fin !== undefined) {
    latido = setInterval(revisar, 250)
    void programarDescanso(d.fin).catch(avisarError)
  } else void cancelarDescanso().catch(console.warn)
  publicar()
}

function revisar() {
  if (d.fin === undefined) return
  const falta = d.fin - Date.now()
  if (falta > 0) { if (quedan() !== foto.quedan) publicar(); return }
  // Con la app a la vista suena aquí y se quita el aviso de Android. Si no, ya avisó Android.
  const aLaVista = document.visibilityState === 'visible' && falta > -2000
  d = { ...d, fin: undefined, resto: 0 }
  localStorage.setItem(CLAVE, JSON.stringify(d))
  clearInterval(latido)
  publicar()
  if (aLaVista) { void cancelarDescanso().catch(console.warn); void sonar() }
}

async function sonar() {
  const { sonido, vibracion } = await leerAjustes()
  if (vibracion) navigator.vibrate?.([250, 120, 250])
  if (!sonido || !audio) return
  // Tres notas cortas creadas al momento: no hace falta ningún archivo de sonido
  for (const [i, tono] of [660, 660, 880].entries()) {
    const nota = audio.createOscillator()
    const volumen = audio.createGain()
    const t = audio.currentTime + i * 0.22
    nota.frequency.value = tono
    volumen.gain.setValueAtTime(0.4, t)
    volumen.gain.exponentialRampToValueAtTime(0.001, t + 0.2)
    nota.connect(volumen).connect(audio.destination)
    nota.start(t)
    nota.stop(t + 0.2)
  }
}

/** El navegador solo deja sonar si el audio se activó al tocar algo. */
function prepararAudio() {
  audio ??= new AudioContext()
  void audio.resume()
}

export const descanso = {
  empezar(total: number) { prepararAudio(); if (total > 0) poner({ total, resto: total, fin: Date.now() + total * 1000 }); else descanso.quitar() },
  elegir(total: number) { poner({ total, resto: total }) },
  alternar() {
    prepararAudio()
    if (d.fin !== undefined) poner({ total: d.total, resto: quedan() })
    else { const resto = d.resto || d.total; poner({ total: d.total, resto, fin: Date.now() + resto * 1000 }) }
  },
  reiniciar() { poner({ total: d.total, resto: d.total }) },
  sumar(segundos: number) {
    const resto = Math.max(0, quedan() + segundos)
    if (d.fin === undefined || resto === 0) poner({ total: d.total, resto })
    else poner({ total: d.total, resto, fin: d.fin + segundos * 1000 })
  },
  /** Muestra el tiempo del ejercicio que abres, salvo que ya haya una cuenta en marcha. */
  preparar(total: number) { if (d.fin === undefined && total > 0) poner({ total, resto: total }) },
  quitar() { poner({ total: d.total, resto: d.total }) },
}

function suscribir(o: () => void) { oyentes.add(o); return () => void oyentes.delete(o) }
export const useDescanso = () => useSyncExternalStore(suscribir, () => foto)

// Al abrir la app con un descanso a medias, sigue por donde iba
publicar()
if (d.fin !== undefined) latido = setInterval(revisar, 250)
