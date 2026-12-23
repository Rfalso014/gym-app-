import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type Props = { Icono: LucideIcon; titulo: string; texto: string; children?: ReactNode }

/** Lo que se ve cuando una pantalla todavía no tiene datos. */
export function EstadoVacio({ Icono, titulo, texto, children }: Props) {
  return (
    <section className="flex flex-col items-center gap-3 rounded-3xl bg-lila px-6 py-9 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-white text-violeta">
        <Icono size={30} aria-hidden />
      </span>
      <h2 className="text-lg font-bold">{titulo}</h2>
      <p className="max-w-72 text-[15px] leading-relaxed text-balance text-gris">{texto}</p>
      {children}
    </section>
  )
}
