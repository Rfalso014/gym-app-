import { registerPlugin } from '@capacitor/core'
import type { Sonido, SonidoAviso, Tono } from '../dominio/tipos'
import { enAndroid } from './telefono'

/** El otro lado está en Java: TonosPlugin.java */
const Tonos = registerPlugin<{
  elegir(o: { uso: Uso; actual?: string }): Promise<Partial<Tono>>
  elegirAudio(o: { uso: Uso }): Promise<Partial<Tono>>
  olvidar(o: { uri: string }): Promise<void>
  tocar(o: { uri: string; segundos: number }): Promise<void>
  callar(): Promise<void>
  canalAvisos(o: { sonido: SonidoAviso | Sonido; tono: string }): Promise<{ id: string }>
}>('Tonos')

export type Uso = 'alarma' | 'aviso'

/** Abre la lista de tonos de Android, o tus archivos de audio. undefined = no elegiste ninguno. */
export async function pedirTono(origen: Tono['origen'], uso: Uso, actual?: Tono): Promise<Tono | undefined> {
  const { uri, nombre } = await (origen === 'telefono' ? Tonos.elegir({ uso, actual: actual?.uri }) : Tonos.elegirAudio({ uso }))
  return uri ? { uri, nombre: (nombre || 'Tu tono').slice(0, 120), origen } : undefined
}

/** Tu audio se copia para que Android pueda usarlo. Al cambiar de tono, esa copia sobra. */
export const olvidarTono = (t?: Tono) => { if (enAndroid && t?.origen === 'audio') void Tonos.olvidar({ uri: t.uri }).catch(console.warn) }

export const tocarTono = (t: Tono, segundos: number) => Tonos.tocar({ uri: t.uri, segundos })
export const callarTono = () => { if (enAndroid) void Tonos.callar().catch(console.warn) }
/** En Android el sonido de un aviso pertenece a su «canal». Crea el que corresponde y devuelve su nombre. */
export const canalAvisos = async (sonido: SonidoAviso, tono?: Tono) => (await Tonos.canalAvisos({ sonido, tono: tono?.uri ?? '' })).id
