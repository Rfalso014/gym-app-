import { TriangleAlert } from 'lucide-react'
import { DIBUJOS } from '../dominio/dibujosMaquinas'
import type { Ajuste, Maquina } from '../dominio/maquinas'

/** El dibujo de una máquina. Con `ajustes`, lleva encima los números que se explican debajo. */
export function DibujoMaquina({ id, ajustes = [], className = '' }: { id: string; ajustes?: Ajuste[]; className?: string }) {
  return (
    <svg viewBox="-8 -8 236 214" aria-hidden className={className}>
      {/* El dibujo es texto escrito por nosotros en dominio/: nunca lleva nada que escriba el usuario */}
      <g dangerouslySetInnerHTML={{ __html: DIBUJOS[id] ?? '' }} />
      {ajustes.map(({ x, y, titulo }, i) => (
        <g key={titulo}>
          <circle cx={x} cy={y} r={11} className="fill-acento stroke-fondo" strokeWidth={3} />
          <text x={x} y={y + 4.7} textAnchor="middle" className="fill-sobre text-[13px] font-semibold">{i + 1}</text>
        </g>
      ))}
    </svg>
  )
}

/** Cómo se prepara la máquina antes de empezar. */
export function GuiaMaquina({ maquina: m }: { maquina: Maquina }) {
  return (
    <>
      <div className="rounded-[22px] bg-verde p-3"><DibujoMaquina id={m.id} ajustes={m.ajustes} className="mx-auto h-60 w-full" /></div>
      <ol aria-label="Cómo se ajusta" className="flex flex-col gap-3.5">
        {m.ajustes.map(({ titulo, texto }, i) => (
          <li key={titulo} className="flex gap-3.5">
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-acento text-[15px] font-semibold text-sobre">{i + 1}</span>
            <span className="leading-relaxed"><strong className="block font-semibold">{titulo}</strong><span className="text-gris">{texto}</span></span>
          </li>
        ))}
      </ol>
      <p className="flex gap-3 rounded-[22px] bg-melocoton p-4 leading-relaxed"><TriangleAlert size={22} aria-hidden className="mt-0.5 shrink-0 text-acento" /><span><strong className="block font-semibold">Ten cuidado</strong>{m.cuidado}</span></p>
    </>
  )
}
