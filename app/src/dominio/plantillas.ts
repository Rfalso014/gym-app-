// Lo que ofrece la bienvenida: qué buscas y unas rutinas para empezar el primer día.
import type { EjercicioDeRutina, Rutina } from './tipos'

/** Cada propósito cambia las repeticiones y el descanso de las rutinas de inicio. */
export const PROPOSITOS = [
  { nombre: 'Ganar músculo', texto: '10 repeticiones por serie', reps: 10, descanso: 90 },
  { nombre: 'Ganar fuerza', texto: '5 repeticiones, con más peso', reps: 5, descanso: 180 },
  { nombre: 'Perder grasa', texto: '12 repeticiones y poco descanso', reps: 12, descanso: 60 },
  { nombre: 'Sentirme mejor', texto: '10 repeticiones, a tu ritmo', reps: 10, descanso: 90 },
] as const

const COMPLETO = { nombre: 'Cuerpo completo', ejercicios: ['sentadilla', 'press-banca', 'remo-barra', 'press-hombro', 'plancha'] }
const DIVIDIDAS = [
  { nombre: 'Pecho y tríceps', ejercicios: ['press-banca', 'press-inclinado', 'aperturas-polea', 'extension-polea'] },
  { nombre: 'Espalda y bíceps', ejercicios: ['jalon-pecho', 'remo-barra', 'remo-mancuerna', 'curl-mancuernas'] },
  { nombre: 'Piernas y hombros', ejercicios: ['sentadilla', 'prensa', 'curl-pierna', 'press-hombro', 'plancha'] },
]
/** Días de entreno, repartidos para descansar entre medias. Lunes = 0. */
const REPARTO = [[0], [0, 3], [0, 2, 4], [0, 1, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6]]

/** Rutinas sin peso puesto: no sabemos cuánto levantas, y se rellena solo tras el primer día. */
export function rutinasDeInicio(diasPorSemana: number, proposito: string, nuevoId: () => string): Rutina[] {
  const { reps, descanso } = PROPOSITOS.find((p) => p.nombre === proposito) ?? PROPOSITOS[0]
  const dias = REPARTO[diasPorSemana - 1] ?? REPARTO[2]!
  const modelos = diasPorSemana < 3 ? [COMPLETO] : DIVIDIDAS
  const linea = (ejercicioId: string): EjercicioDeRutina => ({ ejercicioId, series: 3, reps: ejercicioId === 'plancha' ? 30 : reps, peso: 0, descanso })
  return modelos.map((m, i) => ({ id: nuevoId(), nombre: m.nombre, dias: dias.filter((_, j) => j % modelos.length === i), ejercicios: m.ejercicios.map(linea) }))
}
