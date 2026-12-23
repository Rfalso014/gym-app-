import { ChevronRight, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'

/** Fila que lleva a otra pantalla. */
export function FilaEnlace({ Icono, titulo, texto, ruta }: { Icono: LucideIcon; titulo: string; texto?: string; ruta: string }) {
  return (
    <Link to={ruta} className="pulsable flex items-center gap-3.5 rounded-[20px] border border-linea p-3">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-lila text-violeta"><Icono size={24} aria-hidden /></span>
      <span className="min-w-0 flex-1"><strong className="block text-[17px] font-bold">{titulo}</strong>{texto && <span className="block text-sm text-gris">{texto}</span>}</span>
      <ChevronRight size={22} className="shrink-0 text-gris" aria-hidden />
    </Link>
  )
}
