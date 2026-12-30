import { ChevronsLeftRight } from 'lucide-react'
import { useState } from 'react'
import { useImagen } from '../datos/usar'
import { fechaCorta } from '../dominio/fechas'
import type { Foto } from '../dominio/tipos'

export const diaDe = (f: Pick<Foto, 'fecha'>) => `${fechaCorta(new Date(f.fecha))} ${new Date(f.fecha).getFullYear()}`

export function ImagenFoto({ foto, className }: { foto: Pick<Foto, 'fecha' | 'imagen' | 'angulo'>; className: string }) {
  const url = useImagen(foto.imagen)
  return url ? <img src={url} alt={`Foto del ${diaDe(foto)}${foto.angulo ? `, ${foto.angulo.toLowerCase()}` : ''}`} className={className} /> : <span className={className} />
}

/** Una foto encima de la otra: al pasar el dedo por la imagen se descubre la segunda. */
export function Comparador({ antes, despues, className = '' }: { antes: Foto; despues: Foto; className?: string }) {
  const [corte, setCorte] = useState(50)
  const rotulo = 'pointer-events-none absolute top-3 rounded-xl bg-fondo px-2.5 py-1 text-sm font-semibold'
  return (
    <div className={`relative aspect-3/4 w-full overflow-hidden rounded-[22px] bg-carta has-focus-visible:outline-3 has-focus-visible:outline-acento ${className}`}>
      <ImagenFoto foto={antes} className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${corte}%)` }}><ImagenFoto foto={despues} className="size-full object-cover" /></div>
      <span aria-hidden className="absolute inset-y-0 -ml-0.5 w-1 bg-fondo" style={{ left: `${corte}%` }}><span className="absolute top-1/2 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-full bg-fondo"><ChevronsLeftRight size={24} /></span></span>
      <span className={`${rotulo} left-3`}>{diaDe(antes)}</span><span className={`${rotulo} right-3`}>{diaDe(despues)}</span>
      {/* El control ocupa toda la foto, pero no se ve. pan-y: hacia arriba y abajo se sigue desplazando la pantalla */}
      <input type="range" aria-label="Desliza para comparar" min={0} max={100} value={corte} onChange={(e) => setCorte(Number(e.target.value))} className="absolute inset-0 size-full touch-pan-y opacity-0" />
    </div>
  )
}
