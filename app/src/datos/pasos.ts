import { App as Telefono } from '@capacitor/app'
import { claveDia, sumarDias } from '../dominio/fechas'
import { enAndroid, telefono } from '../nativo/telefono'
import { bd, guardarAjustes, leerAjustes } from './bd'
import { revisarObjetivos } from './entrenar'

/** Copia a la base de datos los pasos medidos por el teléfono. Android guarda 10 días como máximo. */
export async function sincronizarPasos(): Promise<void> {
  if (!enAndroid || !(await leerAjustes()).sensorPasos) return
  const hoy = new Date()
  const dias = Array.from({ length: 9 }, (_, i) => sumarDias(hoy, i - 8))
  const { pasos } = await telefono.leerPasos({ tramos: dias.map((d, i) => ({ inicio: sumarDias(d, 0).getTime(), fin: i === 8 ? Date.now() : sumarDias(d, 1).getTime() })) })
  await guardarSensor(dias.map((d, i) => ({ dia: claveDia(d), pasos: pasos[i] ?? null })))
  await revisarObjetivos()
}

export async function guardarSensor(dias: { dia: string; pasos: number | null }[]): Promise<void> {
  await bd.transaction('rw', bd.pasos, async () => {
    for (const { dia, pasos } of dias) {
      if (pasos === null) continue // sin medición: se deja vacío, no se inventa un 0
      const antes = await bd.pasos.get(dia)
      // Nunca se baja: si Android borra su registro, se conserva lo que ya se había leído
      await bd.pasos.put({ ...antes, dia, sensor: Math.max(pasos, antes?.sensor ?? 0) })
    }
  })
}

/** Guarda lo que escribes. Sin número, vuelve a mandar el sensor. */
export async function guardarManual(dia: string, manual: number | undefined): Promise<void> {
  await bd.transaction('rw', bd.pasos, async () => {
    const antes = await bd.pasos.get(dia)
    if (manual === undefined && antes?.sensor === undefined) return bd.pasos.delete(dia)
    await bd.pasos.put({ dia, sensor: antes?.sensor, manual })
  })
  await revisarObjetivos()
}

/** Lee los pasos al abrir la app, al volver a ella y mientras caminas con ella abierta. */
export function seguirPasos(): () => void {
  if (!enAndroid) return () => undefined
  const leer = () => void sincronizarPasos().catch(console.warn)
  let espera: ReturnType<typeof setTimeout> | undefined
  // El sensor avisa a cada paso: basta con leer una vez cada 5 segundos
  const oyentes = [Telefono.addListener('resume', leer), telefono.addListener('pasos', () => { espera ??= setTimeout(() => { espera = undefined; leer() }, 5000) })]
  leer()
  return () => { clearTimeout(espera); for (const o of oyentes) void o.then((x) => x.remove(), console.warn) }
}

/** Activa el contador. Lanza un error con el motivo si no se puede. */
export async function activarSensor(): Promise<void> {
  if (!enAndroid) throw new Error('El contador solo funciona en el teléfono.')
  if (!(await telefono.pasosDisponibles()).disponible) throw new Error('Este teléfono no puede contar pasos. Puedes escribirlos a mano.')
  if (!(await telefono.activarPasos()).concedido) throw new Error('Falta el permiso «Actividad física». Actívalo en los ajustes de Android.')
  await guardarAjustes({ sensorPasos: true })
  await sincronizarPasos()
}

export async function desactivarSensor(): Promise<void> {
  await guardarAjustes({ sensorPasos: false })
  if (enAndroid) await telefono.desactivarPasos()
}
