import { useEffect, useState } from 'react'
import type { Aspecto } from '../dominio/companero'
import type { Pose } from '../dominio/figura'
import { Figura } from './Figura'

const DOS_VUELTAS = 8000 // ms: cada animación dura 4 segundos

/** Tu compañero entrena los músculos de hoy, uno detrás de otro. Al tocarlo pasa al siguiente. */
export function FiguraDelDia({ de, poses, className = '' }: { de: Aspecto; poses: readonly Pose[]; className?: string }) {
  const [paso, setPaso] = useState(0)
  const pose = poses[paso % poses.length] ?? 'Normal'
  useEffect(() => {
    if (poses.length < 2) return
    const reloj = setTimeout(() => setPaso((n) => n + 1), DOS_VUELTAS)
    return () => clearTimeout(reloj)
  }, [paso, poses.length])
  return (
    <>
      <button type="button" aria-label="Tu compañero: ver el siguiente músculo" onClick={() => setPaso(paso + 1)} className={className}><Figura key={paso} de={de} pose={pose} mueve className="size-full" /></button>
      {pose !== 'Normal' && (
        <p className="absolute bottom-11 left-5 flex max-w-36 flex-wrap gap-1.5">
          {pose === 'Descanso' ? <Etiqueta si>Hoy, descanso</Etiqueta> : poses.map((p) => <Etiqueta key={p} si={p === pose}>{p}</Etiqueta>)}
        </p>
      )}
    </>
  )
}

const Etiqueta = ({ si, children }: { si: boolean; children: string }) => <span className={`rounded-full px-3 py-1 text-sm font-semibold ${si ? 'bg-acento text-sobre' : 'bg-fondo'}`}>{children}</span>
