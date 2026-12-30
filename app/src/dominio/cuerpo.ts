// Cómo es hoy el cuerpo de tu compañero. Se CALCULA con tus datos y no se guarda: si corriges un dato, cambia solo.
// - El músculo sale de los días que has entrenado (tu nivel).
// - La anchura sale de tu peso y tu altura, y tu complexión la corrige.
// - Si dejas de entrenar pierde forma, un paso por cada MES entero. También la recupera por meses.
import { type Aspecto, conNivel, nivelDe } from './companero'
import { deClave, edad } from './fechas'
import type { Ajustes, Companero, Complexion, Medida } from './tipos'

/** Meses enteros entre dos fechas: del 15 de enero al 14 de marzo hay 1. */
export function mesesEntre(a: Date, b: Date): number {
  const meses = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth()
  return Math.max(0, meses - (b.getDate() < a.getDate() ? 1 : 0))
}

/** A los cuatro meses sin entrenar ya no cambia más. */
export const MESES_MAXIMO = 4
export type Forma = {
  /** Pasos de forma perdidos: de 0 (como siempre) a 4 */
  perdida: number
  /** Meses enteros desde tu último entrenamiento */
  sinEntrenar: number
}

/** Recorre tus días entrenados: cada mes entero de pausa quita un paso y cada mes entrenando lo devuelve. */
export function formaDe(dias: Iterable<string>, hoy: Date, desde?: string): Forma {
  const todos = [...dias].sort()
  if (!todos.length) return { perdida: 0, sinEntrenar: 0 } // aún no ha empezado: no hay nada que perder
  // Si lo tuviste apagado, lo de antes no cuenta: se empieza en forma el día que lo encendiste
  const fechas = (desde ? [desde, ...todos.filter((d) => d > desde)] : todos).map(deClave)
  let vuelta = fechas[0]!, ultimo = fechas[0]!, alVolver = 0
  const perdidaEl = (dia: Date) => Math.max(0, alVolver - mesesEntre(vuelta, dia))
  for (const dia of fechas) {
    const pausa = mesesEntre(ultimo, dia)
    if (pausa) { alVolver = Math.min(MESES_MAXIMO, perdidaEl(ultimo) + pausa); vuelta = dia }
    ultimo = dia
  }
  const sinEntrenar = mesesEntre(ultimo, hoy)
  return { perdida: Math.min(MESES_MAXIMO, perdidaEl(ultimo) + sinEntrenar), sinEntrenar }
}

/** El peso que cuenta: el primero de este mes o, si aún no hay, el último de antes. Así el cuerpo no cambia de un día para otro. */
export function pesoDelMes(medidas: readonly Medida[], hoy: Date): number | undefined {
  const mes = new Date(hoy.getFullYear(), hoy.getMonth(), 1).getTime()
  const conPeso = medidas.filter((m) => m.peso !== undefined).sort((a, b) => a.fecha - b.fecha)
  return (conPeso.find((m) => m.fecha >= mes) ?? conPeso.at(-1))?.peso
}
const alturaDe = (medidas: readonly Medida[]) => medidas.filter((m) => m.altura !== undefined).sort((a, b) => a.fecha - b.fecha).at(-1)?.altura

/** De -1 (delgado) a 3 (muy gordito). Usa el índice de masa corporal, que NO distingue el músculo de la grasa: por eso la complexión lo corrige. */
export function anchuraDe(peso: number, altura: number, complexion?: Complexion): number {
  const imc = peso / (altura / 100) ** 2
  const paso = imc < 18.5 ? -1 : imc < 25 ? 0 : imc < 30 ? 1 : imc < 35 ? 2 : 3
  if (complexion === 'Delgada' && paso > 0) return paso - 1
  if (complexion === 'Ancha' && paso < 0) return 0
  return paso
}

/** Lo que cambia con cada paso perdido: qué parte del músculo se va y cuánto se ensancha. */
const AL_PARAR: Record<Complexion, { musculo: number; anchura: number }> = {
  Delgada: { musculo: 0.25, anchura: -0.25 }, // a los 4 meses, flaco
  Media: { musculo: 0.15, anchura: 0.25 },
  Ancha: { musculo: 0.12, anchura: 0.6 }, // a los 4 meses, gordito
}

export type Cuerpo = {
  yo: Aspecto
  dias: number
  /** Tu nivel de verdad. El de `yo` es el que se dibuja: baja si pierdes forma. */
  nivel: number
  forma: Forma
  /** Por tu peso y tu altura, sin contar la forma. Sin valor si falta algún dato. */
  anchura: number | undefined
  peso: number | undefined
  altura: number | undefined
}

export function cuerpoDe(ajustes: Ajustes, medidas: readonly Medida[], dias: Set<string>, hoy: Date): Cuerpo {
  const { complexion, companero } = ajustes, peso = pesoDelMes(medidas, hoy), altura = alturaDe(medidas)
  // Las tablas de peso y altura son para adultos: con menos de 18 años no se usan
  const vale = (edad(ajustes.nacimiento, hoy) ?? 18) >= 18
  const anchura = vale && peso !== undefined && altura !== undefined ? anchuraDe(peso, altura, complexion) : undefined
  const forma = ajustes.pierdeForma ? formaDe(dias, hoy, ajustes.formaDesde) : { perdida: 0, sinEntrenar: 0 }
  const cambio = AL_PARAR[complexion ?? 'Media'], nivel = nivelDe(dias.size)
  const yo = conNivel(companero, dias.size)
  return {
    yo: { ...yo, nivel: redondo(nivel * (1 - cambio.musculo * forma.perdida)), anchura: redondo(Math.max(-1, Math.min(3, (anchura ?? 0) + cambio.anchura * forma.perdida))) },
    dias: dias.size, nivel, forma, anchura, peso, altura,
  }
}
const redondo = (n: number) => Math.round(n * 100) / 100

/** «Un poco gordito» */
export function nombreCuerpo(anchura: number, figura: Companero['figura']): string {
  const o = figura === 'Mujer' ? 'a' : 'o'
  return anchura < 0 ? `Delgad${o}` : anchura < 1 ? 'Ni delgad' + o + ' ni gordit' + o : `${anchura < 2 ? 'Un poco g' : anchura < 3 ? 'G' : 'Muy g'}ordit${o}`
}
const meses = (n: number) => (n === 1 ? '1 mes' : `${n} meses`)
/** Cómo está de forma, en una frase corta */
export function textoForma({ perdida, sinEntrenar }: Forma): { titulo: string; texto: string } {
  if (sinEntrenar) return { titulo: 'Está perdiendo forma', texto: `Llevas ${meses(sinEntrenar)} sin entrenar. Cambia un poco cada mes.` }
  if (perdida) return { titulo: 'Se está recuperando', texto: `${meses(perdida)} más entrenando y estará como antes.` }
  return { titulo: 'En forma', texto: 'Si pasas un mes sin entrenar, empezará a perderla.' }
}
