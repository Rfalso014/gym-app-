import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { mezclar } from '../dominio/companero'

/** Un título con sus opciones debajo. */
export function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <section className="flex flex-col gap-2.5"><h2 className="text-[15px] font-semibold">{titulo}</h2>{children}</section>
}

const luz = (color: string) => [1, 3, 5].reduce((t, i, n) => t + parseInt(color.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][n]!, 0)

/** Círculos de color para elegir uno. El nombre va escrito: el color solo no basta para distinguirlos. */
export function Muestras<T extends string>({ titulo, opciones, elegida, color, alElegir }: { titulo: string; opciones: readonly T[]; elegida: T; color: (o: T) => string; alElegir: (o: T) => void }) {
  return (
    <Grupo titulo={titulo}>
      <div role="group" aria-label={titulo} className="grid grid-cols-4 gap-x-2 gap-y-3">
        {opciones.map((o) => (
          <button key={o} type="button" aria-pressed={o === elegida} onClick={() => alElegir(o)} className="pulsable flex min-w-0 flex-col items-center gap-1 text-sm font-medium">
            <span className={`grid size-12 place-items-center rounded-full ${o === elegida ? 'ring-3 ring-acento ring-offset-2 ring-offset-fondo' : ''}`} style={{ background: color(o), boxShadow: `inset 0 0 0 2px ${mezclar(color(o), '#000000', 0.25)}`, color: luz(color(o)) > 140 ? '#000' : '#fff' }}>
              {o === elegida && <Check size={24} strokeWidth={3} aria-hidden />}
            </span>
            {o}
          </button>
        ))}
      </div>
    </Grupo>
  )
}
