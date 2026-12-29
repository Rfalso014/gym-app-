import { musculoPrincipal } from './entrenos'
import type { Grupo, Rutina } from './tipos'

/** Lo que dice el recordatorio de un día y el músculo que enseña tu compañero. Tu mensaje, si escribiste uno; si no, el normal. Sin rutinas no hay aviso. */
export function avisoDe(rutinas: Pick<Rutina, 'nombre' | 'aviso' | 'ejercicios'>[], grupoDe: (id: string) => Grupo | undefined): { titulo: string; texto: string; musculo: Grupo } | undefined {
  if (!rutinas.length) return undefined
  const nombres = rutinas.map((r) => r.nombre).join(' y ')
  const mensajes = rutinas.flatMap((r) => r.aviso?.trim() || [])
  const musculo = musculoPrincipal(rutinas.flatMap((r) => r.ejercicios), grupoDe) ?? 'Bíceps' // una rutina vacía no trabaja ninguno: enseña el brazo
  return { ...(mensajes.length ? { titulo: `Hoy toca: ${nombres}`, texto: mensajes.join(' · ') } : { titulo: 'Hoy toca entrenar', texto: nombres }), musculo }
}
