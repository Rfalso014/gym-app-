import { X } from 'lucide-react'
import { type ReactNode, useEffect, useRef } from 'react'
import { BotonIcono } from './ui'

/** Panel que sube desde abajo. Usa <dialog>: el navegador se encarga del foco y de bloquear lo de detrás. */
export function Hoja({ titulo, alCerrar, children, pie, alta }: { titulo: string; /** Ocupa todo el alto, aunque tenga poco dentro: no salta al buscar */ alta?: boolean; alCerrar: () => void; children: ReactNode; pie?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return (
    <dialog
      ref={ref}
      aria-label={titulo}
      // «cancel» llega con la tecla Escape y con el gesto Atrás de Android (ver botonAtras.ts)
      onCancel={(e) => { if (e.target !== e.currentTarget) return; e.preventDefault(); alCerrar() }}
      onClick={(e) => { if (e.target === e.currentTarget) alCerrar() }} // tocar fuera también cierra
      className={`hoja m-0 mx-auto mt-auto max-h-[calc(100dvh-env(safe-area-inset-top)-24px)] w-full max-w-xl flex-col rounded-t-[28px] bg-fondo p-0 text-tinta open:flex ${alta ? 'h-dvh' : ''}`}
    >
      <header className="flex shrink-0 items-center gap-2 px-5 pt-4 pb-2">
        <h2 className="flex-1 text-xl font-semibold">{titulo}</h2>
        <BotonIcono etiqueta="Cerrar" onClick={alCerrar} className="bg-carta"><X size={24} aria-hidden /></BotonIcono>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pt-1 pb-4 *:shrink-0">{children}</div>
      <footer className="shrink-0 px-5 pt-2 pb-[calc(18px+env(safe-area-inset-bottom))] empty:pt-0">{pie}</footer>
    </dialog>
  )
}
