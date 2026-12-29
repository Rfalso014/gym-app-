import { ArrowDown, ArrowUp, X } from 'lucide-react'
import type { Ejercicio, Parte } from '../dominio/tipos'
import { Contador } from './Contador'
import { BotonIcono } from './ui'

const MAXIMO = 5
/** Bajar suele ser una quinta parte menos, redondeada a lo que se puede poner en la barra. Es solo el punto de partida. */
const menos = (peso: number) => Math.max(0, peso - Math.max(2.5, Math.round((peso * 0.2) / 2.5) * 2.5))

/** Para una serie en la que bajas o subes el peso sin parar: 35 kg × 6 y, seguido, 30 kg × 4. */
export function CambiosDePeso({ peso, cambios = [], tipo, alCambiar }: { peso: number; cambios?: Parte[]; tipo: Ejercicio['tipo']; alCambiar: (c: Parte[]) => void }) {
  const poner = (i: number, c: Partial<Parte>) => alCambiar(cambios.map((x, j) => (j === i ? { ...x, ...c } : x)))
  const ultimo = cambios.at(-1)?.peso ?? peso
  const añadir = (p: number) => alCambiar([...cambios, { peso: p, reps: tipo === 'tiempo' ? 10 : 5 }])
  const boton = 'pulsable flex min-h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-[16px] bg-fondo px-2 text-[15px] font-semibold disabled:opacity-45'
  return (
    <>
      {cambios.map((c, i) => {
        const antes = cambios[i - 1]?.peso ?? peso
        return (
          <div key={i} role="group" aria-label={`Cambio de peso ${i + 1}`} className="flex flex-col gap-1">
            <div className="flex items-center justify-between pl-1.5"><span className="text-[15px] font-semibold">{c.peso < antes ? 'Bajaste y seguiste' : c.peso > antes ? 'Subiste y seguiste' : 'Y seguiste'}</span><BotonIcono etiqueta={`Quitar el cambio de peso ${i + 1}`} className="-my-1.5 -mr-1" onClick={() => alCambiar(cambios.filter((_, j) => j !== i))}><X size={20} aria-hidden /></BotonIcono></div>
            <div className="grid grid-cols-2 gap-2">
              <Contador compacto etiqueta="kilos" paso={2.5} maximo={1000} valor={c.peso} alCambiar={(v) => poner(i, { peso: v })} />
              <Contador compacto etiqueta={tipo === 'tiempo' ? 'segundos' : 'repeticiones'} entero paso={tipo === 'tiempo' ? 5 : 1} maximo={3600} valor={c.reps} alCambiar={(v) => poner(i, { reps: v })} />
            </div>
          </div>
        )
      })}
      {cambios.length < MAXIMO && (
        <div role="group" aria-label="Si cambiaste de peso en esta serie" className="grid grid-cols-2 gap-x-2 gap-y-1">
          <span aria-hidden className="col-span-2 text-center text-sm">{cambios.length ? '¿Y otra vez?' : '¿Cambiaste a mitad de la serie?'}</span>
          <button type="button" disabled={!ultimo} onClick={() => añadir(menos(ultimo))} className={boton}><ArrowDown size={18} aria-hidden />Bajé el peso</button>
          <button type="button" onClick={() => añadir(ultimo + 2.5)} className={boton}><ArrowUp size={18} aria-hidden />Subí el peso</button>
        </div>
      )}
    </>
  )
}
