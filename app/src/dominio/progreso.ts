// Prepara los datos de las gráficas. Cada función devuelve puntos listos para dibujar.
import { mejorSerie, porSesion, volumen } from './entrenos'
import { claveDia, fechaCorta, nombreDelMes, semanaDe, sumarDias } from './fechas'
import { totalPasos } from './logros'
import type { CampoMedida, Ejercicio, Grupo, Medida, Pasos, Serie, Sesion } from './tipos'

/** `valor` sin definir = no hay medición. No se dibuja como 0, porque 0 sería un dato inventado. */
export type Punto = { etiqueta: string; detalle: string; valor?: number }

/** La serie más pesada de cada entrenamiento (o la más larga, si el ejercicio no lleva peso). */
export function curvaFuerza(series: Serie[], tipo: Ejercicio['tipo'], desde = 0): Punto[] {
  return porSesion(series.filter((s) => s.hecha && s.fecha >= desde)).reverse().flatMap((g) => {
    const m = mejorSerie(g, tipo)
    if (!m) return []
    const dia = fechaCorta(new Date(m.fecha))
    return [{ etiqueta: dia, detalle: dia, valor: tipo === 'peso' ? m.peso : m.reps }]
  })
}

export type Periodo = { nombre: string; desde: number; hasta: number }

/** Las últimas `cuantas` semanas, de la más antigua a la actual. */
export function semanas(cuantas: number, hoy: Date): Periodo[] {
  const lunes = semanaDe(hoy)[0]!
  return Array.from({ length: cuantas }, (_, i) => {
    const desde = sumarDias(lunes, (i - cuantas + 1) * 7)
    return { nombre: fechaCorta(desde), desde: desde.getTime(), hasta: sumarDias(desde, 7).getTime() }
  })
}

export function meses(cuantos: number, hoy: Date): Periodo[] {
  return Array.from({ length: cuantos }, (_, i) => {
    const desde = new Date(hoy.getFullYear(), hoy.getMonth() + i - cuantos + 1, 1)
    return { nombre: nombreDelMes(desde.getFullYear(), desde.getMonth()).slice(0, 3), desde: desde.getTime(), hasta: new Date(desde.getFullYear(), desde.getMonth() + 1, 1).getTime() }
  })
}

export function resumen(p: Periodo, sesiones: Sesion[], series: Serie[], tipoDe: (id: string) => Ejercicio['tipo']) {
  const dentro = (f: number) => f >= p.desde && f < p.hasta
  const suyas = series.filter((s) => s.hecha && dentro(s.fecha))
  return { entrenos: sesiones.filter((s) => s.fin && dentro(s.inicio)).length, series: suyas.length, kilos: volumen(suyas, tipoDe) }
}

/** Series hechas por músculo principal, de más a menos. */
export function seriesPorMusculo(series: Serie[], grupoDe: (id: string) => Grupo, desde: number): [Grupo, number][] {
  const suma = new Map<Grupo, number>()
  for (const s of series) if (s.hecha && s.fecha >= desde) { const g = grupoDe(s.ejercicioId); suma.set(g, (suma.get(g) ?? 0) + 1) }
  return [...suma].sort((a, b) => b[1] - a[1])
}

export function curvaMedida(medidas: Medida[], campo: CampoMedida | 'peso' | 'altura'): Punto[] {
  return medidas.filter((m) => m[campo] !== undefined).sort((a, b) => a.fecha - b.fecha).map((m) => {
    const dia = fechaCorta(new Date(m.fecha))
    return { etiqueta: dia, detalle: dia, valor: m[campo] }
  })
}

export function pasosPorDia(pasos: Pasos[], dias: Date[]): Punto[] {
  const mapa = new Map(pasos.map((p) => [p.dia, p]))
  return dias.map((d) => ({ etiqueta: d.toLocaleDateString('es', { weekday: 'narrow' }).toUpperCase(), detalle: fechaCorta(d), valor: totalPasos(mapa.get(claveDia(d))) }))
}
