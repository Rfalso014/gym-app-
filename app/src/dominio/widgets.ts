// Resumen que leen los widgets de Android. El otro lado es ResumenWidgets.java: si cambias un nombre aquí, cámbialo allí.
import { claveDe } from './companero'
import { cuerpoDe } from './cuerpo'
import { diasEntrenados, minutosAproximados, musculoPrincipal } from './entrenos'
import { claveDia, semanaDe } from './fechas'
import { avance, type Datos, describirObjetivo, totalPasos, valorActual } from './logros'
import { num } from './numeros'
import type { Ejercicio, Grupo, Objetivo, Rutina } from './tipos'

export type ResumenWidgets = {
  /** Qué imágenes son las de tu aspecto: ver nativo/retratos.ts */
  clave: string
  enCurso: boolean
  /** De lunes a domingo. El widget elige el día: así cambia a medianoche aunque no abras la app. */
  rutinas: ({ nombre: string; detalle: string; musculo?: Grupo } | null)[]
  entrenados: string[]
  pasos: { dia: string; total: number | null; manual: boolean; meta: number }
  meta: { nombre: string; valor: string; texto: string; parte: number } | null
}

export function resumenWidgets(d: Datos, rutinas: Rutina[], objetivos: Objetivo[], ver: (id: string) => Ejercicio, hoy: Date): ResumenWidgets {
  const dias = diasEntrenados(d.sesiones)
  const hoyPasos = d.pasos.find((p) => p.dia === claveDia(hoy))
  const o = objetivos.filter((x) => !x.logrado).sort((a, b) => a.creado - b.creado)[0]
  let meta: ResumenWidgets['meta'] = null
  if (o) {
    const actual = valorActual(o, d, hoy)
    const { nombre, unidad } = describirObjetivo(o, ver)
    meta = { nombre, valor: actual === undefined ? '–' : `${num(actual)} ${unidad}`, texto: `Meta: ${num(o.meta)} ${unidad}`, parte: avance(o, actual) }
  }
  return {
    clave: claveDe(cuerpoDe(d.ajustes, d.medidas, dias, hoy).yo),
    enCurso: d.sesiones.some((s) => s.fin === undefined),
    rutinas: Array.from({ length: 7 }, (_, dia) => {
      const suyas = rutinas.filter((r) => r.dias.includes(dia))
      const n = suyas.reduce((t, r) => t + r.ejercicios.length, 0)
      return suyas.length ? { nombre: suyas.map((r) => r.nombre).join(' y '), detalle: `${n} ${n === 1 ? 'ejercicio' : 'ejercicios'}, unos ${suyas.reduce((t, r) => t + minutosAproximados(r), 0)} min`, musculo: musculoPrincipal(suyas.flatMap((r) => r.ejercicios), (id) => ver(id).grupo) } : null
    }),
    entrenados: semanaDe(hoy).map(claveDia).filter((c) => dias.has(c)),
    pasos: { dia: claveDia(hoy), total: totalPasos(hoyPasos) ?? null, manual: hoyPasos?.manual !== undefined, meta: d.ajustes.metaPasos },
    meta,
  }
}
