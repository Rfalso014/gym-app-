// Avisos cortos y preguntas de confirmación. Se llaman desde cualquier sitio:
//   avisar('Rutina guardada')
//   if (await confirmar({ titulo: '¿Borrar?', boton: 'Borrar' })) ...
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { Hoja } from './Hoja'
import { Boton } from './ui'

type Pregunta = { titulo: string; texto?: string; boton: string; peligro?: boolean; responder: (si: boolean) => void }
let estado: { aviso?: string; pregunta?: Pregunta } = {}
let reloj: ReturnType<typeof setTimeout>
const oyentes = new Set<() => void>()
const cambiar = (c: typeof estado) => { estado = { ...estado, ...c }; oyentes.forEach((o) => o()) }
const suscribir = (o: () => void) => { oyentes.add(o); return () => void oyentes.delete(o) }

export function avisar(aviso: string) {
  clearTimeout(reloj)
  cambiar({ aviso })
  reloj = setTimeout(() => cambiar({ aviso: undefined }), 3500)
}

/** Muestra el motivo de un error en vez de fallar en silencio. */
export function avisarError(error: unknown) {
  console.warn(error)
  avisar(error instanceof Error && error.message ? error.message : 'Algo salió mal. Inténtalo otra vez.')
}

export function confirmar(p: Omit<Pregunta, 'responder'>): Promise<boolean> {
  return new Promise((resolver) => cambiar({ pregunta: { ...p, responder: (si) => { cambiar({ pregunta: undefined }); resolver(si) } } }))
}

export function Mensajes() {
  const { aviso, pregunta } = useSyncExternalStore(suscribir, () => estado)
  const caja = useRef<HTMLDivElement>(null)
  // Un panel abierto tapa todo lo demás. Como «popover», el aviso se pone encima; se cierra y se abre para quedar sobre el último panel.
  useEffect(() => {
    if (!aviso || !caja.current?.showPopover) return
    if (caja.current.matches(':popover-open')) caja.current.hidePopover()
    caja.current.showPopover()
  }, [aviso])
  return (
    <>
      {pregunta && (
        <Hoja titulo={pregunta.titulo} alCerrar={() => pregunta.responder(false)} pie={
          <div className="flex gap-2.5">
            <Boton estilo="suave" className="flex-1" onClick={() => pregunta.responder(false)}>Cancelar</Boton>
            <Boton estilo={pregunta.peligro ? 'peligro' : 'principal'} className="flex-1" onClick={() => pregunta.responder(true)}>{pregunta.boton}</Boton>
          </div>
        }>
          {pregunta.texto && <p className="leading-relaxed text-gris">{pregunta.texto}</p>}
        </Hoja>
      )}
      {/* Arriba: abajo están siempre los botones importantes */}
      <div ref={caja} popover="manual" role="status" className="pointer-events-none fixed inset-x-5 bottom-auto h-fit w-auto overflow-visible bg-transparent top-[calc(14px+env(safe-area-inset-top))] z-50 mx-auto max-w-md">
        {aviso && <p className="salta rounded-2xl bg-tinta px-5 py-3.5 text-center text-[15px] font-semibold text-fondo">{aviso}</p>}
      </div>
    </>
  )
}
