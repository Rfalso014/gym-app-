import { registerPlugin } from '@capacitor/core'
import { useEffect, useSyncExternalStore } from 'react'
import { enAndroid } from './telefono'

export type VersionPublicada = { hayNueva: boolean; nombre: string; novedades: string }

/** El otro lado está en Java: ActualizacionesPlugin.java */
const Actualizaciones = registerPlugin<{
  revisar(): Promise<VersionPublicada>
  /** Si todo va bien, Android cierra la app antes de contestar. */
  actualizar(): Promise<void>
  addListener(evento: 'progreso', f: (e: { porciento: number }) => void): Promise<unknown>
  addListener(evento: 'instalando', f: () => void): Promise<unknown>
}>('Actualizaciones')

type Estado = {
  version?: VersionPublicada
  fase: 'quieta' | 'buscando' | 'bajando' | 'instalando'
  porciento: number // -1 = todavía no se sabe
  error?: string
}
let estado: Estado = { fase: 'quieta', porciento: -1 }
let escuchando = false
let ultima = 0
const oyentes = new Set<() => void>()
const poner = (c: Partial<Estado>) => { estado = { ...estado, ...c }; oyentes.forEach((o) => o()) }
export const useActualizacion = () => useSyncExternalStore((o) => { oyentes.add(o); return () => void oyentes.delete(o) }, () => estado)

/** Pregunta a GitHub cuál es la última versión. `avisar` = mostrar el error (solo si pulsaste el botón). */
export async function buscarVersion(avisar: boolean): Promise<void> {
  if (!enAndroid || estado.fase !== 'quieta') return
  poner({ fase: 'buscando', error: undefined })
  try {
    poner({ version: await Actualizaciones.revisar(), fase: 'quieta' })
    ultima = Date.now()
  } catch (e) {
    poner({ fase: 'quieta', error: avisar ? texto(e) : undefined })
  }
}

export async function actualizar(): Promise<void> {
  if (estado.fase !== 'quieta') return
  poner({ fase: 'bajando', porciento: -1, error: undefined })
  try {
    if (!escuchando) {
      escuchando = true
      await Actualizaciones.addListener('progreso', (e) => poner({ porciento: e.porciento }))
      await Actualizaciones.addListener('instalando', () => poner({ fase: 'instalando' }))
    }
    await Actualizaciones.actualizar()
    poner({ fase: 'quieta' })
  } catch (e) {
    poner({ fase: 'quieta', error: texto(e) })
  }
}

const texto = (e: unknown) => (e instanceof Error && e.message ? e.message : 'No se pudo actualizar.')

/** Busca al abrir la app y al volver a ella, como mucho una vez por hora. Sin internet no molesta. */
export function useBuscarVersion() {
  useEffect(() => {
    const revisar = () => { if (!document.hidden && Date.now() - ultima > 3_600_000) void buscarVersion(false) }
    revisar()
    document.addEventListener('visibilitychange', revisar)
    return () => document.removeEventListener('visibilitychange', revisar)
  }, [])
}
