// Reglas de fechas. Son funciones puras: mismo dato de entrada, mismo resultado.
// No saben nada de pantallas, y por eso se pueden probar solas (ver tests/fechas.test.ts).

export const INICIALES = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const

const mayuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1)

/** «Miércoles 23 de diciembre» */
export function fechaLarga(fecha: Date): string {
  const dia = fecha.toLocaleDateString('es', { weekday: 'long' })
  const mes = fecha.toLocaleDateString('es', { month: 'long' })
  return `${mayuscula(dia)} ${fecha.getDate()} de ${mes}`
}

/** «Diciembre de 2026» */
export function nombreDelMes(anio: number, mes: number): string {
  return mayuscula(new Date(anio, mes, 1).toLocaleDateString('es', { month: 'long' }))
}

/** Posición del día en la semana empezando en lunes: lunes = 0, domingo = 6. (JavaScript empieza en domingo.) */
export function posicionEnSemana(fecha: Date): number {
  return (fecha.getDay() + 6) % 7
}

/** Los siete días, de lunes a domingo, de la semana de esa fecha. */
export function semanaDe(fecha: Date): Date[] {
  // Crear la fecha por año, mes y día evita errores en los cambios de hora de verano e invierno.
  const lunes = fecha.getDate() - posicionEnSemana(fecha)
  return Array.from({ length: 7 }, (_, i) => new Date(fecha.getFullYear(), fecha.getMonth(), lunes + i))
}

export function mismoDia(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/** Casillas del calendario de un mes. `null` son los huecos antes del día 1. */
export function casillasDelMes(anio: number, mes: number): (Date | null)[] {
  const huecos = Array<null>(posicionEnSemana(new Date(anio, mes, 1))).fill(null)
  const cuantos = new Date(anio, mes + 1, 0).getDate() // el día 0 del mes siguiente es el último de este
  return [...huecos, ...Array.from({ length: cuantos }, (_, i) => new Date(anio, mes, i + 1))]
}

/** «2026-12-23», en hora local. Sirve para comparar y guardar días sin la hora. */
export function claveDia(fecha: Date): string {
  const dos = (n: number) => String(n).padStart(2, '0')
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`
}

/** El camino inverso: de «2026-12-23» a fecha local. */
export function deClave(clave: string): Date {
  const [a, m, d] = clave.split('-').map(Number)
  return new Date(a!, m! - 1, d!)
}

export function sumarDias(fecha: Date, dias: number): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + dias)
}

/** Años cumplidos. Sin fecha, o con una imposible, devuelve undefined. */
export function edad(nacimiento: string | undefined, hoy = new Date()): number | undefined {
  if (!nacimiento) return undefined
  const n = deClave(nacimiento)
  const cumplidos = hoy.getMonth() > n.getMonth() || (hoy.getMonth() === n.getMonth() && hoy.getDate() >= n.getDate())
  const anios = hoy.getFullYear() - n.getFullYear() - (cumplidos ? 0 : 1)
  return anios >= 0 && anios <= 120 ? anios : undefined
}

/** [0, 3] → «Lun y jue» */
export function textoDias(dias: number[]): string {
  if (!dias.length) return 'Sin día fijo'
  if (dias.length === 7) return 'Todos los días'
  return mayuscula(new Intl.ListFormat('es').format(dias.map((d) => ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'][d]!)))
}

/** «23 dic» */
export function fechaCorta(fecha: Date): string {
  return `${fecha.getDate()} ${fecha.toLocaleDateString('es', { month: 'short' }).replace('.', '')}`
}

/** «Hoy», «Ayer» o la fecha corta. */
export function cuando(fecha: Date, hoy = new Date()): string {
  if (mismoDia(fecha, hoy)) return 'Hoy'
  if (mismoDia(fecha, sumarDias(hoy, -1))) return 'Ayer'
  return fechaCorta(fecha)
}
