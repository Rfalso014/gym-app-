import { guardarAjustes } from '../datos/bd'
import { type Ajustes, SONIDOS } from '../dominio/tipos'
import { ElegirTono } from './ElegirTono'
import { avisarError } from './Mensajes'

/** El sonido de fin del descanso. */
export function ElegirAlarma({ ajustes: a }: { ajustes: Ajustes }) {
  return <ElegirTono etiqueta="Sonido de la alarma" uso="alarma" sonidos={SONIDOS} elegido={a.sonidoAlarma} tono={a.tonoAlarma} alElegir={(sonidoAlarma, tonoAlarma) => void guardarAjustes({ sonidoAlarma, tonoAlarma }).catch(avisarError)} />
}

/** Días por semana, de 1 a 7. */
export function ElegirDias({ elegido, alElegir }: { elegido: number; alElegir: (n: number) => void }) {
  return (
    <div role="group" aria-label="Días por semana" className="flex justify-between">
      {[1, 2, 3, 4, 5, 6, 7].map((n) => <button key={n} type="button" aria-pressed={n === elegido} onClick={() => alElegir(n)} className={`pulsable h-12 w-11 rounded-2xl font-semibold ${n === elegido ? 'bg-acento text-sobre' : 'bg-carta'}`}>{n}</button>)}
    </div>
  )
}
