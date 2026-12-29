import { animalCara, animalEntero, type Pose, VISTA_CARA, vistaDe } from '../dominio/animales'
import { ANIMALES, type AnimalElegido } from '../dominio/tipos'

type Props = {
  cual: AnimalElegido
  /** Qué músculo enseña. Sin nada, solo posa. */
  pose?: Pose
  mueve?: boolean
  className?: string
}

/** Tu animal. Es un adorno: los lectores de pantalla lo ignoran. */
export function Animal({ cual, pose = 'Normal', mueve, className = '' }: Props) {
  // El dibujo es texto escrito por nosotros en dominio/animales.ts; aquí nunca entra nada que escriba el usuario
  return <svg viewBox={vistaDe(pose)} aria-hidden className={`animal ${mueve ? '' : 'quieto'} ${className}`} dangerouslySetInnerHTML={{ __html: animalEntero(cual, pose) }} />
}

/** Muestra el animal en grande y deja elegir otro. */
export function ElegirAnimal({ elegido, alElegir }: { elegido: AnimalElegido; alElegir: (a: AnimalElegido) => void }) {
  return (
    <div className="flex flex-col gap-4">
      <Animal cual={elegido} mueve className="mx-auto h-44 max-w-full" />
      <div role="group" aria-label="Animales" className="grid grid-cols-3 gap-2">
        {ANIMALES.map((a) => (
          <button key={a} type="button" aria-pressed={a === elegido} onClick={() => alElegir(a)} className={`pulsable flex min-w-0 flex-col items-center gap-1 rounded-2xl bg-carta px-1 py-2.5 text-[15px] font-semibold ${a === elegido ? 'ring-3 ring-acento ring-inset' : ''}`}>
            <svg viewBox={VISTA_CARA} aria-hidden className="animal cara w-16" dangerouslySetInnerHTML={{ __html: animalCara(a) }} />{a}
          </button>
        ))}
      </div>
    </div>
  )
}
