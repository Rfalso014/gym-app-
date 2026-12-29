import { Check, ChevronsRight, Plus } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { esCorporal, partes, textoSerie } from '../dominio/entrenos'
import { num } from '../dominio/numeros'
import { type Logro, mejora } from '../dominio/records'
import type { Ejercicio, Parte, Serie } from '../dominio/tipos'
import { Llama } from './Llama'

/** «37,5×10», para que quepa debajo del número de la serie. Si cambiaste de peso a mitad, una flecha dice hacia dónde. */
function corto(s: Serie, e: Ejercicio): string {
  const [p, luego] = partes(s) as [Parte, Parte?]
  const texto = e.tipo === 'tiempo' ? `${p.reps} s` : esCorporal(p, e.tipo) ? `${p.reps} rep.` : `${e.tipo === 'cuerpo' ? '+' : ''}${num(p.peso, 2)}×${p.reps}`
  return luego ? `${texto} ${luego.peso < p.peso ? '↓' : '↑'}` : texto
}

type Props = { series: Serie[]; ejercicio: Ejercicio; abierta?: string; logro: (s: Serie) => Logro | undefined; alAbrir: (id: string) => void; alAñadir: () => void }

/** Todas las series del ejercicio en una línea: qué has hecho, dónde estás y qué falta. Tocar una la abre. */
export function TiraSeries({ series, ejercicio, abierta, logro, alAbrir, alAñadir }: Props) {
  const lista = useRef<HTMLOListElement>(null)
  // Con muchas series, la que toca siempre queda a la vista
  useEffect(() => { lista.current?.querySelector('[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' }) }, [abierta])
  return (
    <ol ref={lista} aria-label="Series" className="sin-barra -mx-5 flex gap-2 overflow-x-auto px-5 py-1">
      {series.map((s) => {
        const l = s.hecha ? logro(s) : undefined
        const si = s.id === abierta
        const estado = s.hecha ? 'hecha' : s.saltada ? 'saltada' : 'pendiente'
        return (
          <li key={s.id} className="min-w-21 flex-1">
            <button type="button" aria-current={si ? 'step' : undefined} onClick={() => alAbrir(s.id)} aria-label={`Serie ${s.numero}, ${estado}: ${textoSerie(s, ejercicio.tipo)}${l ? `. Récord: ${mejora(l, ejercicio.tipo)}` : ''}`}
              className={`pulsable flex min-h-16 w-full flex-col items-center justify-center gap-1 rounded-[18px] border-2 px-1.5 ${si ? 'border-acento' : 'border-transparent'} ${l ? 'bg-fuego' : si ? 'bg-melocoton' : 'bg-carta'}`}>
              <span className={`grid size-6 place-items-center rounded-full text-[15px] font-semibold ${s.hecha && !l ? 'bg-acento text-sobre' : ''}`}>
                {l ? <Llama className="h-6" /> : s.hecha ? <Check size={15} strokeWidth={3.4} aria-hidden /> : s.saltada ? <ChevronsRight size={19} aria-hidden /> : s.numero}
              </span>
              <span className={`max-w-26 truncate text-sm tabular-nums ${s.saltada ? 'text-gris line-through' : s.hecha || si || l ? 'font-semibold' : 'text-gris'}`}>{corto(s, ejercicio)}</span>
            </button>
          </li>
        )
      })}
      <li><button type="button" aria-label="Añadir serie" onClick={alAñadir} className="pulsable grid h-full min-h-16 w-13 place-items-center rounded-[18px] border-2 border-dashed border-pista"><Plus size={21} aria-hidden /></button></li>
    </ol>
  )
}
