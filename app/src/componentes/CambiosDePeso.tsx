import { Plus, X } from 'lucide-react'
import type { Ejercicio, Parte } from '../dominio/tipos'
import { Contador } from './Contador'
import { BotonIcono } from './ui'

const MAXIMO = 5

/** Para una serie en la que subes o bajas el peso sin parar: 35 kg × 6 y, seguido, 30 kg × 4. */
export function CambiosDePeso({ peso, cambios = [], tipo, alCambiar }: { peso: number; cambios?: Parte[]; tipo: Ejercicio['tipo']; alCambiar: (c: Parte[]) => void }) {
  const poner = (i: number, c: Partial<Parte>) => alCambiar(cambios.map((x, j) => (j === i ? { ...x, ...c } : x)))
  return (
    <>
      {cambios.map((c, i) => (
        <div key={i} role="group" aria-label={`Cambio de peso ${i + 1}`} className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between"><span className="text-[15px] font-semibold">Y sin parar</span><BotonIcono etiqueta={`Quitar el cambio de peso ${i + 1}`} className="-my-1.5 -mr-2" onClick={() => alCambiar(cambios.filter((_, j) => j !== i))}><X size={20} aria-hidden /></BotonIcono></div>
          <div className="grid grid-cols-2 gap-2">
            <Contador compacto etiqueta="kilos" paso={2.5} maximo={1000} valor={c.peso} alCambiar={(v) => poner(i, { peso: v })} />
            <Contador compacto etiqueta={tipo === 'tiempo' ? 'segundos' : 'repeticiones'} entero paso={tipo === 'tiempo' ? 5 : 1} maximo={3600} valor={c.reps} alCambiar={(v) => poner(i, { reps: v })} />
          </div>
        </div>
      ))}
      {cambios.length < MAXIMO && <button type="button" onClick={() => alCambiar([...cambios, { peso: cambios.at(-1)?.peso ?? peso, reps: tipo === 'tiempo' ? 10 : 5 }])} className="pulsable flex min-h-11 items-center justify-center gap-2 text-[15px] font-semibold"><Plus size={18} aria-hidden />Cambié de peso a mitad de la serie</button>}
    </>
  )
}
