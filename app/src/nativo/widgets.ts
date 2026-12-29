import { App as Telefono } from '@capacitor/app'
import { registerPlugin } from '@capacitor/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { bd } from '../datos/bd'
import { empezarLoDeHoy, leerDatos } from '../datos/entrenar'
import { useEjercicios } from '../datos/usar'
import { resumenWidgets } from '../dominio/widgets'
import { enAndroid } from './telefono'

export type TipoWidget = 'hoy' | 'companero' | 'pasos' | 'meta'

/** El otro lado está en Java: WidgetsPlugin.java */
const Widgets = registerPlugin<{
  guardar(o: { resumen: string }): Promise<void>
  poner(o: { tipo: TipoWidget }): Promise<{ pedido: boolean }>
  tomarRuta(): Promise<{ ruta?: string | null }>
}>('Widgets')

/** Pide a Android poner un widget en la pantalla de inicio. false = hay que ponerlo a mano. */
export const ponerWidget = async (tipo: TipoWidget): Promise<boolean> => enAndroid && (await Widgets.poner({ tipo })).pedido

/** Cada vez que cambian tus datos, manda el resumen nuevo a los widgets. */
export function useWidgets() {
  const { ver } = useEjercicios()
  const datos = useLiveQuery(async () => (enAndroid ? { d: await leerDatos(), rutinas: await bd.rutinas.toArray(), objetivos: await bd.objetivos.toArray() } : undefined))
  const resumen = datos && JSON.stringify(resumenWidgets(datos.d, datos.rutinas, datos.objetivos, ver, new Date()))
  useEffect(() => { if (resumen) void Widgets.guardar({ resumen }).catch(console.warn) }, [resumen])
}

const RUTAS = ['/', '/entrenar', '/pasos', '/objetivos'] // cualquier otra se ignora

/** Al tocar un widget o un aviso, abre su pantalla. */
export function useRutaPedida() {
  const navegar = useNavigate()
  useEffect(() => {
    if (!enAndroid) return
    const mirar = async () => {
      const { ruta: pedida } = await Widgets.tomarRuta()
      const ruta = pedida === '/empezar' ? await empezarLoDeHoy() : pedida
      if (ruta && RUTAS.includes(ruta) && ruta !== location.pathname) void navegar(ruta)
    }
    const volver = () => void mirar().catch(console.warn)
    volver()
    const escucha = Telefono.addListener('resume', volver)
    return () => void escucha.then((e) => e.remove())
  }, [navegar])
}
