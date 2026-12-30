// Reglas de los entrenamientos. Récords, rachas y volumen se CALCULAN a partir de las series guardadas:
// así, si corriges una serie antigua, todo lo demás se corrige solo.
import { claveDia, deClave, semanaDe, sumarDias } from './fechas'
import { num } from './numeros'
import type { Ejercicio, Grupo, Parte, Rutina, Serie, Sesion } from './tipos'

type Tipo = Ejercicio['tipo']

/** Una serie normal tiene una parte. Si cambiaste de peso a mitad, tiene más. */
export const partes = (s: Parte & Pick<Serie, 'cambios'>): Parte[] => [{ peso: s.peso, reps: s.reps }, ...(s.cambios ?? [])].map((p) => (s.corporal && !p.peso ? { ...p, corporal: true } : p))

/** Máquinas y poleas siempre llevan peso. Todo lo demás se puede hacer solo con el cuerpo. */
export const admiteCorporal = (e: Ejercicio) => e.tipo !== 'peso' || !['Máquina', 'Polea'].includes(e.equipo)
/** ¿Se hace sin kilos? En un ejercicio de pesas hay que decirlo; en los demás es lo normal. */
export const esCorporal = (p: Parte, tipo: Tipo) => !p.peso && (tipo !== 'peso' || !!p.corporal)

/** «35 kg × 6 + 30 kg × 4» */
export function textoSerie(s: Parte & Pick<Serie, 'cambios'>, tipo: Tipo): string {
  return partes(s).map((p) => textoParte(p, tipo)).join(' + ')
}

function textoParte(s: Parte, tipo: Tipo): string {
  if (tipo === 'tiempo') return s.peso ? `${s.reps} s con ${num(s.peso, 2)} kg` : `${s.reps} s`
  if (esCorporal(s, tipo)) return `Peso corporal × ${s.reps}`
  if (tipo === 'cuerpo') return `+${num(s.peso, 2)} kg × ${s.reps}`
  return `${num(s.peso, 2)} kg × ${s.reps}`
}

/** Positivo si `a` es mejor que `b`. Primero cuenta el peso y, si empatan, las repeticiones o segundos. */
export const comparar = (a: Parte, b: Parte) => a.peso - b.peso || a.reps - b.reps

/** La marca más alta. Si cambiaste de peso en una serie, cada parte compite por separado. */
export function mejorSerie(series: Serie[], tipo: Tipo): Serie | undefined {
  // Con 0 repeticiones no se levantó nada; con 0 kilos, un ejercicio de pesas no tiene marca que comparar.
  const validas = series.flatMap((s) => partes(s).map((p): Serie => ({ ...s, ...p, cambios: undefined }))).filter((s) => s.hecha && s.reps > 0 && (tipo !== 'peso' || s.peso > 0 || s.corporal))
  return validas.reduce<Serie | undefined>((mejor, s) => (!mejor || comparar(s, mejor) > 0 ? s : mejor), undefined)
}

/** Agrupa las series por entrenamiento, del más reciente al más antiguo. */
export function porSesion(series: Serie[]): Serie[][] {
  const grupos = new Map<string, Serie[]>()
  for (const s of series) grupos.set(s.sesionId, [...(grupos.get(s.sesionId) ?? []), s])
  return [...grupos.values()].map((g) => g.sort((a, b) => a.numero - b.numero)).sort((a, b) => b[0]!.fecha - a[0]!.fecha)
}

/** Kilos levantados: peso × repeticiones de cada serie hecha. Los segundos no se multiplican. */
export function volumen(series: Serie[], tipoDe: (id: string) => Tipo): number {
  return series.reduce((t, s) => (s.hecha && tipoDe(s.ejercicioId) !== 'tiempo' ? partes(s).reduce((k, p) => k + p.peso * p.reps, t) : t), 0)
}

const DISCOS = [25, 20, 15, 10, 5, 2.5, 1.25]

/** Discos para cada lado de la barra. Devuelve null si ese peso no se puede montar. */
export function discosPorLado(peso: number, barra: number): number[] | null {
  let falta = (peso - barra) / 2
  if (falta < 0) return null
  const lado: number[] = []
  for (const d of DISCOS) while (falta >= d - 0.001) { lado.push(d); falta -= d }
  return falta < 0.001 ? lado : null
}

/** Días distintos con entrenamiento. Dos sesiones el mismo día cuentan como un día. */
export function diasEntrenados(sesiones: Sesion[]): Set<string> {
  return new Set(sesiones.filter((s) => s.fin).map((s) => claveDia(new Date(s.inicio))))
}

export function entrenosEnSemana(dias: Set<string>, fecha: Date): number {
  return semanaDe(fecha).filter((d) => dias.has(claveDia(d))).length
}

/** Semanas seguidas cumpliendo tu meta. La actual suma si ya la cumpliste, pero no rompe la racha si aún no. */
export function rachaSemanas(dias: Set<string>, meta: number, hoy: Date): number {
  let racha = entrenosEnSemana(dias, hoy) >= meta ? 1 : 0
  for (let atras = 7; entrenosEnSemana(dias, sumarDias(hoy, -atras)) >= meta; atras += 7) racha++
  return racha
}

/** La racha más larga que has tenido. */
export function mejorRacha(dias: Set<string>, meta: number): number {
  const lunes = [...new Set([...dias].map((d) => claveDia(semanaDe(deClave(d))[0]!)))].sort()
  let mejor = 0
  let actual = 0
  let anterior = ''
  for (const l of lunes) {
    if (entrenosEnSemana(dias, deClave(l)) >= meta) {
      actual = anterior && claveDia(sumarDias(deClave(anterior), 7)) === l ? actual + 1 : 1
      anterior = l
      mejor = Math.max(mejor, actual)
    }
  }
  return mejor
}

/** Los músculos que se trabajan, primero el que suma más series. Si empatan, el orden de la rutina. Los enseña tu compañero. */
export function musculosPorSeries(ejercicios: { ejercicioId: string; series: number }[], grupoDe: (id: string) => Grupo | undefined): Grupo[] {
  const series = new Map<Grupo, number>()
  for (const e of ejercicios) {
    const g = grupoDe(e.ejercicioId)
    if (g) series.set(g, (series.get(g) ?? 0) + e.series)
  }
  return [...series].sort((a, b) => b[1] - a[1]).map(([g]) => g)
}
/** El que más se trabaja */
export const musculoPrincipal = (...p: Parameters<typeof musculosPorSeries>): Grupo | undefined => musculosPorSeries(...p)[0]

export function rutinasDelDia(rutinas: Rutina[], fecha: Date): Rutina[] {
  const dia = (fecha.getDay() + 6) % 7
  return rutinas.filter((r) => r.dias.includes(dia))
}

/** Tiempo aproximado: unos 40 segundos por serie más los descansos. Se muestra siempre con «unos». */
export function minutosAproximados(r: Rutina): number {
  const s = r.ejercicios.reduce((t, e) => t + e.series * (40 + e.descanso), 0)
  return Math.max(5, Math.round(s / 300) * 5)
}
