import type { Rutina } from './tipos'

/** Lo que dice el recordatorio de un día. Tu mensaje, si escribiste uno; si no, el normal. Sin rutinas no hay aviso. */
export function avisoDe(rutinas: Pick<Rutina, 'nombre' | 'aviso'>[]): { titulo: string; texto: string } | undefined {
  if (!rutinas.length) return undefined
  const nombres = rutinas.map((r) => r.nombre).join(' y ')
  const mensajes = rutinas.flatMap((r) => r.aviso?.trim() || [])
  return mensajes.length ? { titulo: `Hoy toca: ${nombres}`, texto: mensajes.join('\n') } : { titulo: 'Hoy toca entrenar', texto: nombres }
}
