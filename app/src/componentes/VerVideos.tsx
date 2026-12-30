import { CirclePlay, SquareArrowOutUpRight } from 'lucide-react'
import { busquedaDeVideos } from '../dominio/catalogo'
import type { Ejercicio } from '../dominio/tipos'

const CLASE = 'pulsable flex min-h-13 items-center gap-3 rounded-[18px] bg-carta px-4.5 font-semibold'

/** Abre YouTube con el ejercicio ya buscado. Si guardaste un enlace propio en el ejercicio, ese va primero. */
export function VerVideos({ ejercicio: e }: { ejercicio: Ejercicio }) {
  const enlaces = [...(e.video ? [{ texto: 'Ver tu video', url: e.video }] : []), { texto: 'Ver videos en YouTube', url: busquedaDeVideos(e.nombre) }]
  return (
    <div className="flex flex-col gap-2.5">
      {enlaces.map(({ texto, url }) => (
        <a key={texto} href={url} target="_blank" rel="noreferrer" className={CLASE}>
          <CirclePlay size={22} aria-hidden className="text-acento" /><span className="flex-1">{texto}</span><SquareArrowOutUpRight size={18} aria-hidden className="text-gris" />
        </a>
      ))}
    </div>
  )
}
