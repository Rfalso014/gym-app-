// Reglas de las fotos de progreso: cuáles se comparan y qué peso tenías ese día.
import { claveDia } from './fechas'
import type { Angulo, Foto, Medida } from './tipos'
import { ANGULOS } from './tipos'

const DIA = 86_400_000

/** La primera y la última del mismo ángulo. Si hay varios ángulos, el que abarca más tiempo. Un perfil y un frente no se pueden comparar. */
export function antesYDespues(fotos: Foto[]): [Foto, Foto] | undefined {
  let mejor: [Foto, Foto] | undefined
  for (const angulo of [...ANGULOS, undefined]) {
    const suyas = fotos.filter((f) => f.angulo === angulo).sort((a, b) => a.fecha - b.fecha)
    const antes = suyas[0], despues = suyas.at(-1)
    if (!antes || !despues || claveDia(new Date(antes.fecha)) === claveDia(new Date(despues.fecha))) continue
    if (!mejor || despues.fecha - antes.fecha > mejor[1].fecha - mejor[0].fecha) mejor = [antes, despues]
  }
  return mejor
}

/** El peso que anotaste más cerca de ese día, como mucho 3 días antes o después. Si no hay, no se inventa. */
export function pesoCerca(medidas: Medida[], momento: number): Medida | undefined {
  return medidas.filter((m) => m.peso !== undefined && Math.abs(m.fecha - momento) <= 3 * DIA).sort((a, b) => Math.abs(a.fecha - momento) - Math.abs(b.fecha - momento))[0]
}

/** «3 semanas», «2 meses»: el tiempo entre dos fotos */
export function tiempoEntre(a: number, b: number): string {
  const dias = Math.round(Math.abs(b - a) / DIA)
  const [n, uno, varios] = dias < 14 ? [dias, 'día', 'días'] : dias < 60 ? [Math.floor(dias / 7), 'semana', 'semanas'] : dias < 730 ? [Math.floor(dias / 30.44), 'mes', 'meses'] : [Math.floor(dias / 365.25), 'año', 'años']
  return `${n} ${n === 1 ? uno : varios}`
}

/** El ángulo que aún no has hecho hoy: así, al hacer las tres seguidas, no hay que elegirlo. */
export const anguloSiguiente = (fotos: Foto[], hoy: Date): Angulo => ANGULOS.find((a) => !fotos.some((f) => f.angulo === a && claveDia(new Date(f.fecha)) === claveDia(hoy))) ?? 'Frente'

/** Agrupa por mes, del más reciente al más antiguo. */
export function porMes(fotos: Foto[]): { mes: string; fotos: Foto[] }[] {
  const grupos = new Map<string, Foto[]>()
  for (const f of [...fotos].sort((a, b) => b.fecha - a.fecha)) {
    const texto = new Date(f.fecha).toLocaleDateString('es', { month: 'long', year: 'numeric' }), mes = texto[0]!.toUpperCase() + texto.slice(1)
    grupos.set(mes, [...(grupos.get(mes) ?? []), f])
  }
  return [...grupos].map(([mes, suyas]) => ({ mes, fotos: suyas }))
}
