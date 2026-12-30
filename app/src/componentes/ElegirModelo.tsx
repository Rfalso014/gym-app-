import { claveDe, conModelo, MODELOS } from '../dominio/companero'
import type { Companero } from '../dominio/tipos'
import { Cara } from './Figura'

const igual = (a: Companero, b: Companero) => claveDe({ ...a, nivel: 0, anchura: 0 }) === claveDe({ ...b, nivel: 0, anchura: 0 })

/** Doce personas ya preparadas. Son un punto de partida: después se cambian. */
export function ElegirModelo({ de, alElegir }: { de: Companero; alElegir: (c: Companero) => void }) {
  return (
    <div role="group" aria-label="Personas" className="grid grid-cols-4 gap-2">
      {MODELOS.map((m, i) => {
        const modelo = conModelo(de, m), si = igual(modelo, de)
        return <button key={i} type="button" aria-label={`Persona ${i + 1}`} aria-pressed={si} onClick={() => alElegir(modelo)} className={`pulsable grid min-w-0 place-items-center rounded-2xl bg-carta py-2 ${si ? 'ring-3 ring-acento ring-inset' : ''}`}><Cara de={modelo} className="w-16" /></button>
      })}
    </div>
  )
}
