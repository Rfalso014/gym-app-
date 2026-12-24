import { Check, Volume2 } from 'lucide-react'
import { guardarAjustes } from '../datos/bd'
import { SONIDOS, type Sonido } from '../dominio/tipos'
import { prepararAudio, tocar } from '../estado/sonidos'
import { avisarError } from './Mensajes'

/** Lista de sonidos. Al tocar uno se oye y queda elegido. */
export function ElegirSonido({ elegido }: { elegido: Sonido }) {
  return (
    <div role="radiogroup" aria-label="Sonido de la alarma" className="rounded-[22px] bg-carta px-4 py-1">
      {SONIDOS.map((s) => (
        <button key={s} type="button" role="radio" aria-checked={s === elegido} className="flex min-h-13 w-full items-center gap-3.5 text-left font-medium" onClick={() => {
          prepararAudio()
          void tocar(s)
          void guardarAjustes({ sonidoAlarma: s }).catch(avisarError)
        }}>
          <Volume2 size={21} aria-hidden />
          <span className="flex-1">{s}</span>
          <span className={`grid size-6 place-items-center rounded-full ${s === elegido ? 'bg-acento text-sobre' : 'border-2 border-pista'}`}>{s === elegido && <Check size={15} strokeWidth={3} aria-hidden />}</span>
        </button>
      ))}
    </div>
  )
}

/** Días por semana, de 1 a 7. */
export function ElegirDias({ elegido, alElegir }: { elegido: number; alElegir: (n: number) => void }) {
  return (
    <div role="group" aria-label="Días por semana" className="flex justify-between">
      {[1, 2, 3, 4, 5, 6, 7].map((n) => <button key={n} type="button" aria-pressed={n === elegido} onClick={() => alElegir(n)} className={`pulsable h-12 w-11 rounded-2xl font-semibold ${n === elegido ? 'bg-acento text-sobre' : 'bg-carta'}`}>{n}</button>)}
    </div>
  )
}
