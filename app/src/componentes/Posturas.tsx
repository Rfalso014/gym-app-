import { useEffect, useRef, useState } from 'react'
import { usePosturas } from '../nativo/posturas'

const PAUSA = 1300 // milisegundos en cada postura

/** El ejercicio en movimiento: cambia de una postura limpia a la siguiente. `rotulo` dice cuál se está viendo. */
export function Posturas({ url, nombre = '', rotulo, className = '' }: { url: string; nombre?: string; rotulo?: boolean; className?: string }) {
  const posturas = usePosturas(url)
  const [actual, setActual] = useState(0)
  const total = posturas?.length ?? 0
  useEffect(() => {
    if (total < 2) return
    const reloj = setInterval(() => setActual((n) => (n + 1) % total), PAUSA)
    return () => clearInterval(reloj)
  }, [total])

  if (posturas && total < 2) return <img src={url} alt={nombre} className={`object-contain ${className}`} />
  return (
    <span role={nombre ? 'img' : undefined} aria-label={nombre || undefined} aria-hidden={!nombre} className={`relative block ${className}`}>
      {/* La nueva aparece encima en un instante y la anterior se quita después: nunca se ven dos a medias mucho rato */}
      {posturas?.map((p, i) => <Dibujo key={i} imagen={p} className={`${rotulo ? 'h-[calc(100%-26px)]' : 'h-full'} ${i === actual ? 'z-1 opacity-100 transition-opacity duration-150' : 'opacity-0 transition-opacity delay-150 duration-0'}`} />)}
      {rotulo && total > 1 && (
        <span className="absolute bottom-1 left-2 z-2 flex items-center gap-1.5 text-[13px] font-semibold text-[#3c463f]">
          {posturas!.map((_, i) => <i key={i} className={`size-2 rounded-full ${i === actual ? 'bg-[#bf4b27]' : 'bg-[#cdd3ce]'}`} />)}
          Posición {actual + 1}
        </span>
      )}
    </span>
  )
}

function Dibujo({ imagen, className }: { imagen: ImageBitmap; className: string }) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  useEffect(() => { lienzo.current?.getContext('2d')!.drawImage(imagen, 0, 0) }, [imagen])
  return <canvas ref={lienzo} width={imagen.width} height={imagen.height} className={`absolute inset-x-0 top-0 w-full object-contain ${className}`} />
}
