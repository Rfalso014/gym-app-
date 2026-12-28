import { diasEntrenados, entrenosEnSemana, mejorRacha, mejorSerie, volumen } from './entrenos'
import { claveDia, semanaDe, sumarDias } from './fechas'
import { num } from './numeros'
import { historialDeLogros, resumirLogros, subidasDeMaximo } from './records'
import { type Ajustes, CAMPOS_MEDIDA, type Ejercicio, type Maximo, type Medida, type Objetivo, type Pasos, type Serie, type Sesion } from './tipos'

/** Todo lo que hace falta para calcular objetivos, insignias y retos. */
export type Datos = { sesiones: Sesion[]; series: Serie[]; medidas: Medida[]; pasos: Pasos[]; maximos: Maximo[]; ajustes: Ajustes; tipoDe: (id: string) => Ejercicio['tipo'] }

export const totalPasos = (p: Pasos | undefined): number | undefined => p?.manual ?? p?.sensor

function volumenSemana(d: Datos, fecha: Date): number {
  const semana = semanaDe(fecha)
  const desde = semana[0]!.getTime()
  const hasta = sumarDias(semana[0]!, 7).getTime()
  return volumen(d.series.filter((s) => s.fecha >= desde && s.fecha < hasta), d.tipoDe)
}

/** Valor de hoy de un objetivo. undefined = todavía no hay ningún dato. */
export function valorActual(o: Pick<Objetivo, 'tipo' | 'ejercicioId' | 'medida'>, d: Datos, hoy: Date): number | undefined {
  switch (o.tipo) {
    case 'fuerza': {
      const tipo = d.tipoDe(o.ejercicioId!)
      const mejor = mejorSerie(d.series.filter((s) => s.ejercicioId === o.ejercicioId), tipo)
      return mejor && (tipo === 'peso' ? mejor.peso : mejor.reps)
    }
    case 'peso': return d.medidas.filter((m) => m.peso !== undefined).sort((a, b) => b.fecha - a.fecha)[0]?.peso
    case 'medida': return d.medidas.filter((m) => m[o.medida!] !== undefined).sort((a, b) => b.fecha - a.fecha)[0]?.[o.medida!]
    case 'volumen': return volumenSemana(d, hoy)
    case 'frecuencia': return entrenosEnSemana(diasEntrenados(d.sesiones), hoy)
    case 'pasos': return totalPasos(d.pasos.find((p) => p.dia === claveDia(hoy)))
  }
}

/** Nombre y unidad de una meta, para mostrarla igual en Inicio y en Metas. */
export function describirObjetivo(o: Pick<Objetivo, 'tipo' | 'ejercicioId' | 'medida'>, ver: (id: string) => Ejercicio): { nombre: string; unidad: string } {
  switch (o.tipo) {
    case 'fuerza': { const e = ver(o.ejercicioId!); return { nombre: e.nombre, unidad: { peso: 'kg', cuerpo: 'rep.', tiempo: 's' }[e.tipo] } }
    case 'peso': return { nombre: 'Peso corporal', unidad: 'kg' }
    case 'medida': return { nombre: CAMPOS_MEDIDA.find(([c]) => c === o.medida)?.[1] ?? 'Medida', unidad: 'cm' }
    case 'volumen': return { nombre: 'Kilos en una semana', unidad: 'kg' }
    case 'frecuencia': return { nombre: 'Días en una semana', unidad: 'días' }
    case 'pasos': return { nombre: 'Pasos en un día', unidad: 'pasos' }
  }
}

/** Parte recorrida, de 0 a 1. Sirve igual para subir (fuerza) que para bajar (peso corporal, cintura). */
export function avance(o: Objetivo, actual: number | undefined): number {
  if (o.logrado) return 1
  if (actual === undefined) return 0
  if (o.meta === o.inicio) return actual === o.meta ? 1 : 0
  return Math.min(1, Math.max(0, (actual - o.inicio) / (o.meta - o.inicio)))
}

export type Insignia = { id: string; nombre: string; texto: string; tiene: number; hace: number }

export function insignias(d: Datos): Insignia[] {
  const hechas = d.sesiones.filter((s) => s.fin)
  const dias = diasEntrenados(d.sesiones)
  const racha = mejorRacha(dias, d.ajustes.metaSemanal)
  const kilos = volumen(d.series, d.tipoDe)
  const logros = historialDeLogros(d.series, d.tipoDe)
  const records = hechas.reduce((n, s) => n + resumirLogros(logros.get(s.id) ?? []).length, 0)
  const maximos = subidasDeMaximo(d.maximos).filter((m) => m.antes).length
  const caminados = d.pasos.filter((p) => (totalPasos(p) ?? 0) >= d.ajustes.metaPasos).length
  const lista: [string, string, string, number, number][] = [
    ['primero', 'Primer paso', 'Termina tu primer entrenamiento', hechas.length, 1],
    ['diez', 'Constancia', '10 entrenamientos', hechas.length, 10],
    ['cincuenta', 'Costumbre', '50 entrenamientos', hechas.length, 50],
    ['cien', 'Centenario', '100 entrenamientos', hechas.length, 100],
    ['mes', 'Un mes firme', '4 semanas seguidas en tu meta', racha, 4],
    ['trimestre', 'Imparable', '12 semanas seguidas en tu meta', racha, 12],
    ['record', 'Superación', 'Bate un récord', records, 1],
    ['records', 'Sin techo', 'Bate 10 récords', records, 10],
    ['maximo', 'A tope', 'Supera uno de tus máximos', maximos, 1],
    ['tonelada', 'Diez toneladas', '10.000 kg levantados en total', kilos, 10_000],
    ['camion', 'Cien toneladas', '100.000 kg levantados en total', kilos, 100_000],
    ['caminar', 'A buen paso', '7 días en tu meta de pasos', caminados, 7],
  ]
  return lista.map(([id, nombre, texto, tiene, hace]) => ({ id, nombre, texto, tiene: Math.min(tiene, hace), hace }))
}

export type Reto = { id: string; titulo: string; texto: string; parte: number }

/** Retos de esta semana. Se adaptan a ti: usan tu meta y lo que hiciste la semana pasada. */
export function retos(d: Datos, hoy: Date): Reto[] {
  const hechos = entrenosEnSemana(diasEntrenados(d.sesiones), hoy)
  const meta = d.ajustes.metaSemanal
  const ahora = volumenSemana(d, hoy)
  const antes = volumenSemana(d, sumarDias(hoy, -7))
  const claves = new Set(semanaDe(hoy).map(claveDia))
  const andados = d.pasos.filter((p) => claves.has(p.dia) && (totalPasos(p) ?? 0) >= d.ajustes.metaPasos).length
  const lista: Reto[] = [{
    id: 'meta', titulo: meta === 1 ? 'Entrena 1 día' : `Entrena ${meta} días`, parte: Math.min(1, hechos / meta),
    texto: hechos >= meta ? 'Semana completada' : `Llevas ${hechos}. Te ${meta - hechos === 1 ? 'falta 1' : `faltan ${meta - hechos}`}.`,
  }]
  if (antes > 0) lista.push({
    id: 'volumen', titulo: 'Levanta más que la semana pasada', parte: Math.min(1, ahora / (antes + 1)),
    texto: ahora > antes ? `Superado: ${num(ahora, 0)} kg` : `${num(ahora, 0)} de ${num(antes, 0)} kg`,
  })
  lista.push({ id: 'pasos', titulo: 'Cumple tus pasos 5 días', parte: Math.min(1, andados / 5), texto: `${andados} de 5 días` })
  return lista
}
