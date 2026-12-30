import type { Aspecto } from '../dominio/companero'
import { figuraCara, figuraEntera, type Pose, VISTA_CARA, vistaDe } from '../dominio/figura'
import type { Companero } from '../dominio/tipos'

type Props = {
  de: Aspecto
  /** Qué músculo enseña. Sin nada, solo posa. */
  pose?: Pose
  mueve?: boolean
  className?: string
}

/** Tu compañero. Es un adorno: los lectores de pantalla lo ignoran. */
export function Figura({ de, pose = 'Normal', mueve, className = '' }: Props) {
  // El dibujo es texto escrito por nosotros en dominio/. De ti solo entran opciones de una lista, nunca un texto: el nombre no se dibuja.
  return <svg viewBox={vistaDe(pose)} aria-hidden className={`figura ${mueve ? '' : 'quieto'} ${className}`} dangerouslySetInnerHTML={{ __html: figuraEntera(de, pose) }} />
}

/** Solo la cara. El fondo claro es fijo: un pelo negro no se vería en modo oscuro. */
export function Cara({ de, className = '' }: { de: Companero; className?: string }) {
  return <svg viewBox={VISTA_CARA} aria-hidden className={`figura cara rounded-2xl bg-[#bfe3cd] ${className}`} dangerouslySetInnerHTML={{ __html: figuraCara(de) }} />
}
