import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { animacionDe, esVariante } from '../dominio/catalogo'
import type { Ejercicio } from '../dominio/tipos'
import { useAnimacion } from '../nativo/animaciones'
import { Posturas } from './Posturas'
import { Boton, BotonIcono } from './ui'

/** Solo el primer dibujo de la animación. Una lista con todo moviéndose marea y gasta batería. */
export function PrimerCuadro({ url, className = '' }: { url: string; className?: string }) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const img = new Image()
    img.onload = () => {
      const c = lienzo.current
      if (!c) return
      c.width = img.naturalWidth
      c.height = img.naturalHeight
      c.getContext('2d')!.drawImage(img, 0, 0) // un lienzo siempre dibuja el primer cuadro
    }
    img.src = url
    return () => { img.onload = null }
  }, [url])
  return <canvas ref={lienzo} aria-hidden className={`object-contain ${className}`} />
}

/** La animación grande de la ficha, con pausa y el crédito que pide ExerciseDB. */
export function PanelAnimacion({ ejercicio }: { ejercicio: Ejercicio }) {
  const { dato: url, fallo, reintentar } = useAnimacion(animacionDe(ejercicio.id))
  const [quieta, setQuieta] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  if (fallo === 'NO_EXISTE') return null
  return (
    <section className="flex flex-col items-center gap-3 rounded-[22px] border border-pista p-4">
      {url ? (
        <div className="relative w-full rounded-2xl bg-white">{/* siempre blanco: es el fondo de los dibujos de ExerciseDB */}
          {quieta ? <PrimerCuadro url={url} className="mx-auto size-64" /> : <Posturas rotulo url={url} nombre={`Animación de ${ejercicio.nombre}`} className="mx-auto size-64" />}
          <BotonIcono etiqueta={quieta ? 'Reproducir animación' : 'Pausar animación'} className="absolute right-0 bottom-0 bg-carta text-acento" onClick={() => setQuieta(!quieta)}>{quieta ? <Play size={20} aria-hidden /> : <Pause size={20} aria-hidden />}</BotonIcono>
        </div>
      ) : fallo ? (
        <div className="flex h-64 flex-col items-center justify-center gap-4 text-center"><p className="text-gris">Necesitas internet la primera vez que ves este ejercicio.</p><Boton estilo="suave" onClick={reintentar}>Reintentar</Boton></div>
      ) : <p role="status" className="grid h-64 place-items-center text-gris">Descargando animación…</p>}
      <p className="text-center text-sm text-gris">
        {esVariante(ejercicio.id) && <strong className="block text-tinta">Muestra una variante parecida</strong>}
        Animación de <a href="https://ascendapi.com" target="_blank" rel="noreferrer" className="font-semibold text-acento underline underline-offset-2">ExerciseDB, de AscendAPI</a>
      </p>
    </section>
  )
}
