import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useVolver } from '../nativo/botonAtras'
import { BotonIcono } from './ui'

type Props = {
  titulo: string
  subtitulo?: string
  /** Muestra la flecha para volver. Se usa en las pantallas que no están en la barra inferior. */
  volver?: boolean
  /** Botones de la esquina derecha */
  acciones?: ReactNode
  /** Zona fija de abajo, para el botón principal */
  pie?: ReactNode
  children: ReactNode
}

/** Marco común: cabecera con título, contenido que se desplaza y pie opcional. */
export function Pantalla({ titulo, subtitulo, volver, acciones, pie, children }: Props) {
  const irAtras = useVolver()
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex shrink-0 items-center gap-1 px-5 pt-[calc(12px+env(safe-area-inset-top))] pb-2.5">
        {volver && <BotonIcono etiqueta="Volver" onClick={() => void irAtras()} className="-ml-3"><ArrowLeft size={25} aria-hidden /></BotonIcono>}
        <div className="flex min-h-12 min-w-0 flex-1 flex-col justify-center">
          <h1 className="line-clamp-2 text-[25px] leading-tight font-bold wrap-break-word">{titulo}</h1>
          {subtitulo && <p className="text-sm text-gris">{subtitulo}</p>}
        </div>
        {acciones}
      </header>
      {/* *:shrink-0: las tarjetas conservan su alto y se desplaza la pantalla, en vez de aplastarse */}
      <main className="*:shrink-0 flex min-h-0 flex-1 flex-col gap-[22px] overflow-x-hidden overflow-y-auto px-5 pt-1 pb-[calc(24px+env(safe-area-inset-bottom))]">{children}</main>
      {pie && <footer className="shrink-0 border-t border-linea px-5 pt-3 pb-[calc(14px+env(safe-area-inset-bottom))]">{pie}</footer>}
    </div>
  )
}
