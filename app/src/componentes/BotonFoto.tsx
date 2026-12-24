import type { ReactNode } from 'react'
import { useRef, useState } from 'react'
import { prepararFoto } from '../datos/imagenes'
import { avisarError } from './Mensajes'
import { Boton } from './ui'

/** Abre la galería o la cámara, reduce la foto y la entrega lista para guardar. */
export function BotonFoto({ alTener, children, className, lado, estilo = 'suave' }: { alTener: (imagen: Blob) => Promise<unknown>; children: ReactNode; className?: string; lado?: number; estilo?: 'suave' | 'claro' }) {
  const campo = useRef<HTMLInputElement>(null)
  const [ocupado, setOcupado] = useState(false)
  return (
    <>
      <input ref={campo} type="file" accept="image/*" hidden onChange={async (e) => {
        const archivo = e.target.files?.[0]
        e.target.value = '' // permite volver a elegir la misma foto
        if (!archivo) return
        setOcupado(true)
        try { await alTener(await prepararFoto(archivo, lado)) } catch (error) { avisarError(error) } finally { setOcupado(false) }
      }} />
      <Boton estilo={estilo} className={className} disabled={ocupado} onClick={() => campo.current?.click()}>{ocupado ? 'Guardando…' : children}</Boton>
    </>
  )
}
