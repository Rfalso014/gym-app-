import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight, Dumbbell } from 'lucide-react'
import { Link } from 'react-router'
import { sesionActiva } from '../datos/entrenar'
import { reloj } from '../dominio/numeros'
import { useDescanso } from '../estado/descanso'

/** Franja que recuerda el entrenamiento abierto mientras miras otras pantallas. */
export function EnCurso() {
  const sesion = useLiveQuery(sesionActiva)
  const d = useDescanso()
  if (!sesion) return null
  return (
    <Link to="/entrenar" className="fondo-violeta flex min-h-14 shrink-0 items-center gap-3 px-5 text-white">
      <Dumbbell size={21} aria-hidden />
      <strong className="min-w-0 flex-1 truncate font-semibold">{sesion.nombre}</strong>
      <span className="text-[15px] tabular-nums">{d.enMarcha ? `Descanso ${reloj(d.quedan)}` : 'En curso'}</span>
      <ChevronRight size={21} aria-hidden />
    </Link>
  )
}
