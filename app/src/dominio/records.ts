// Dos récords distintos, que nunca se mezclan:
//   · En serie: lo mejor que haces entrenando. Se CALCULA solo a partir de tus series.
//   · Máximo: lo más que levantas una sola vez. Lo anotas tú, porque es una prueba aparte.
import { comparar, partes, porSesion, textoSerie } from './entrenos'
import { num } from './numeros'
import type { Ejercicio, Maximo, Parte, Serie } from './tipos'

type Tipo = Ejercicio['tipo']

/** peso: más kilos que nunca en una serie · reps: más repeticiones (o segundos) que nunca con esos kilos */
export type Logro = { serie: Serie; tipo: 'peso' | 'reps'; marca: Parte; antes: Parte }

const vale = (p: Parte, tipo: Tipo) => p.reps > 0 && (tipo !== 'peso' || p.peso > 0 || !!p.corporal)
const mejorDe = (lista: Parte[]) => lista.reduce((m, p) => (comparar(p, m) > 0 ? p : m))
const masReps = (lista: Parte[]) => Math.max(0, ...lista.map((p) => p.reps))

/**
 * ¿Qué récord es esta serie? `previas`: lo hecho en otros entrenamientos. `deHoy`: lo que ya hiciste en este.
 * La primera vez que haces un ejercicio no hay récord: no hay nada que superar.
 */
function evaluar(serie: Serie, previas: Parte[], deHoy: Parte[], tipo: Tipo): Logro | undefined {
  let logro: Logro | undefined
  const hechas = [...deHoy]
  for (const marca of partes(serie).filter((p) => vale(p, tipo))) {
    const todas = [...previas, ...hechas]
    hechas.push(marca)
    if (!previas.length) continue
    if (marca.peso > Math.max(...todas.map((p) => p.peso))) logro = { serie, tipo: 'peso', marca, antes: mejorDe(previas) }
    else if (logro?.tipo !== 'peso') {
      // Hacer muchas con poco peso no es un récord: solo cuenta si ya usabas ese peso y nunca hiciste tantas con él ni con más
      const iguales = previas.filter((p) => p.peso === marca.peso)
      if (iguales.length && marca.reps > masReps(todas.filter((p) => p.peso >= marca.peso))) logro = { serie, tipo: 'reps', marca, antes: mejorDe(iguales) }
    }
  }
  return logro
}

/** El récord de una serie, hecha o por hacer. `delEjercicio`: todas las series guardadas de ese ejercicio. */
export function logroDe(serie: Serie, delEjercicio: Serie[], tipo: Tipo): Logro | undefined {
  const validas = (l: Serie[]) => l.flatMap(partes).filter((p) => vale(p, tipo))
  const otras = delEjercicio.filter((s) => s.hecha && s.id !== serie.id)
  return evaluar(serie, validas(otras.filter((s) => s.sesionId !== serie.sesionId && s.fecha <= serie.fecha)), validas(otras.filter((s) => s.sesionId === serie.sesionId && s.numero < serie.numero)), tipo)
}

/** Todos los récords en serie, por entrenamiento. Recorre cada ejercicio una sola vez, del más antiguo al más reciente. */
export function historialDeLogros(series: Serie[], tipoDe: (id: string) => Tipo): Map<string, Logro[]> {
  const porEjercicio = new Map<string, Serie[]>()
  for (const s of series) if (s.hecha) { const l = porEjercicio.get(s.ejercicioId); if (l) l.push(s); else porEjercicio.set(s.ejercicioId, [s]) }
  const logros = new Map<string, Logro[]>()
  for (const [ejercicioId, suyas] of porEjercicio) {
    const tipo = tipoDe(ejercicioId)
    const previas: Parte[] = []
    for (const entreno of porSesion(suyas).reverse()) {
      const deHoy: Parte[] = []
      for (const s of entreno) {
        const l = evaluar(s, previas, deHoy, tipo)
        if (l) logros.set(s.sesionId, [...(logros.get(s.sesionId) ?? []), l])
        deHoy.push(...partes(s).filter((p) => vale(p, tipo)))
      }
      previas.push(...deHoy)
    }
  }
  return logros
}

/** Uno por ejercicio, el mejor: para resumir un entrenamiento sin repetir. */
export function resumirLogros(logros: Logro[]): Logro[] {
  const mejores = new Map<string, Logro>()
  for (const l of logros) {
    const m = mejores.get(l.serie.ejercicioId)
    if (!m || (l.tipo === 'peso' && m.tipo === 'reps') || (l.tipo === m.tipo && comparar(l.marca, m.marca) > 0)) mejores.set(l.serie.ejercicioId, l)
  }
  return [...mejores.values()]
}

/** Llamas de cada récord: 1, más repeticiones · 2, más peso en una serie · 3, tu máximo. */
export const LLAMAS = { reps: 1, peso: 2, maximo: 3 } as const

export const tituloLogro = (l: Logro, tipo: Tipo) => (l.tipo === 'peso' ? 'Récord de peso en serie' : tipo === 'tiempo' ? 'Récord de tiempo' : 'Récord de repeticiones')

/** Cuánto mejoraste: «20 kg más», «2 repeticiones más». */
export function mejora(l: Logro, tipo: Tipo): string {
  if (l.tipo === 'peso') return `${num(l.marca.peso - l.antes.peso, 2)} kg más`
  const n = l.marca.reps - l.antes.reps
  return tipo === 'tiempo' ? `${n} s más` : `${n} ${n === 1 ? 'repetición' : 'repeticiones'} más`
}

/** La frase completa, con lo que había antes. */
export function explicarLogro(l: Logro, tipo: Tipo): string {
  const con = l.tipo === 'reps' && l.marca.peso ? ` con ${num(l.marca.peso, 2)} kg` : ''
  return `${mejora(l, tipo)}${con}. Antes: ${textoSerie(l.antes, tipo)}`
}

/** La serie con más repeticiones o segundos. Si empatan, la de más peso. */
export function masRepeticiones(series: Serie[], tipo: Tipo): Serie | undefined {
  const validas = series.filter((s) => s.hecha).flatMap((s) => partes(s).map((p): Serie => ({ ...s, ...p, cambios: undefined }))).filter((s) => vale(s, tipo))
  return validas.length ? validas.reduce((m, s) => (s.reps - m.reps || s.peso - m.peso) > 0 ? s : m) : undefined
}

/** Los máximos que mejoraron el anterior, del más antiguo al más reciente. El primero no tiene `antes`. */
export function subidasDeMaximo(maximos: Maximo[]): { maximo: Maximo; antes?: Maximo }[] {
  const mejores = new Map<string, Maximo>()
  return [...maximos].sort((a, b) => a.fecha - b.fecha).flatMap((maximo) => {
    const antes = mejores.get(maximo.ejercicioId)
    if (antes && antes.peso >= maximo.peso) return []
    mejores.set(maximo.ejercicioId, maximo)
    return [{ maximo, antes }]
  })
}

/** Tu máximo de hoy en un ejercicio. */
export const mejorMaximo = (maximos: Maximo[], ejercicioId: string): Maximo | undefined => subidasDeMaximo(maximos.filter((m) => m.ejercicioId === ejercicioId)).at(-1)?.maximo
