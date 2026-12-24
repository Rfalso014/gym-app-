import { ChevronRight, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'

/** Fila que lleva a otra pantalla (`ruta`) o abre algo en esta (`alPulsar`). Van juntas dentro de una tarjeta. */
export function FilaEnlace({ Icono, titulo, texto, ruta, alPulsar }: { Icono: LucideIcon; titulo: string; texto?: string } & ({ ruta: string; alPulsar?: never } | { ruta?: never; alPulsar: () => void })) {
  const clase = 'pulsable flex w-full items-center gap-3.5 py-2.5 text-left'
  const dentro = (
    <>
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-verde"><Icono size={22} aria-hidden /></span>
      <span className="min-w-0 flex-1"><strong className="block font-semibold">{titulo}</strong>{texto && <span className="block text-sm text-gris">{texto}</span>}</span>
      <ChevronRight size={21} className="shrink-0 text-gris" aria-hidden />
    </>
  )
  return ruta ? <Link to={ruta} className={clase}>{dentro}</Link> : <button type="button" onClick={alPulsar} className={clase}>{dentro}</button>
}
