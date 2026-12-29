import { Check, ChevronRight, Music, Smartphone, Volume2 } from 'lucide-react'
import { useState } from 'react'
import type { SonidoAviso, Tono } from '../dominio/tipos'
import { callar, prepararAudio, probarTono, tocar } from '../estado/sonidos'
import { enAndroid } from '../nativo/telefono'
import { olvidarTono, pedirTono, type Uso } from '../nativo/tonos'
import { avisarError } from './Mensajes'

type Props<T extends SonidoAviso> = { etiqueta: string; uso: Uso; sonidos: readonly T[]; elegido: T; tono?: Tono; alElegir: (sonido: T, tono?: Tono) => void }

/** Con qué suena un aviso: un sonido de la app, un tono del teléfono o un audio tuyo. Al tocar uno se oye y queda elegido. */
export function ElegirTono<T extends SonidoAviso>({ etiqueta, uso, sonidos, elegido, tono, alElegir }: Props<T>) {
  const [ocupado, setOcupado] = useState(false)

  async function pedir(origen: Tono['origen']) {
    callar()
    setOcupado(true)
    try {
      const nuevo = await pedirTono(origen, uso, tono)
      if (!nuevo) return
      if (nuevo.uri !== tono?.uri) olvidarTono(tono)
      alElegir(elegido, nuevo)
      probarTono(nuevo)
    } catch (e) { avisarError(e) } finally { setOcupado(false) }
  }

  const marca = (si: boolean) => <span className={`grid size-6 shrink-0 place-items-center rounded-full ${si ? 'bg-acento text-sobre' : 'border-2 border-pista'}`}>{si && <Check size={15} strokeWidth={3} aria-hidden />}</span>
  const fila = 'flex min-h-13 w-full items-center gap-3.5 text-left font-medium'
  return (
    <div className="flex flex-col gap-3">
      {enAndroid && (
        <div className="rounded-[22px] bg-carta px-4 py-1">
          {([['telefono', 'Un tono de tu teléfono', Smartphone], ['audio', 'Un audio tuyo', Music]] as const).map(([origen, texto, Icono]) => {
            const si = tono?.origen === origen
            return (
              <button key={origen} type="button" disabled={ocupado} onClick={() => void pedir(origen)} className={`${fila} py-2`}>
                <Icono size={21} aria-hidden />
                <span className="min-w-0 flex-1"><span className="block">{texto}</span>{si && <span className="block truncate text-sm text-gris">Elegido: {tono.nombre}</span>}</span>
                {si ? marca(true) : <ChevronRight size={20} className="text-gris" aria-hidden />}
              </button>
            )
          })}
        </div>
      )}
      <div role="radiogroup" aria-label={etiqueta} className="rounded-[22px] bg-carta px-4 py-1">
        {sonidos.map((s) => {
          const si = !tono && s === elegido
          return (
            <button key={s} type="button" role="radio" aria-checked={si} className={fila} onClick={() => {
              prepararAudio()
              callar()
              if (s !== 'Normal') void tocar(s)
              olvidarTono(tono)
              alElegir(s)
            }}>
              <Volume2 size={21} aria-hidden />
              <span className="flex-1">{s === 'Normal' ? 'El normal de tu teléfono' : s}</span>
              {marca(si)}
            </button>
          )
        })}
      </div>
    </div>
  )
}
