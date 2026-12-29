// Todo lo que cambia datos durante un entrenamiento. Las pantallas llaman a estas funciones;
// ninguna pantalla escribe series por su cuenta.
import { CATALOGO } from '../dominio/catalogo'
import { diasEntrenados, porSesion, rutinasDelDia } from '../dominio/entrenos'
import { claveDia } from '../dominio/fechas'
import { avance, type Datos, valorActual } from '../dominio/logros'
import type { Ejercicio, EjercicioDeRutina, Rutina, Serie, Sesion } from '../dominio/tipos'
import { bd, leerAjustes, nuevoId } from './bd'

export const sesionActiva = () => bd.sesiones.filter((s) => s.fin === undefined).first()

/** Las series del último entrenamiento terminado en el que hiciste ese ejercicio. */
export async function ultimaVez(ejercicioId: string, antesDe = Infinity, sinSesion = ''): Promise<Serie[]> {
  const series = await bd.series.where('ejercicioId').equals(ejercicioId).filter((s) => s.hecha && s.sesionId !== sinSesion && s.fecha <= antesDe).toArray()
  return porSesion(series)[0] ?? []
}

/** Prepara las series de un ejercicio con el peso de la última vez, para no tener que escribirlo. */
async function prepararSeries(sesion: Sesion, e: EjercicioDeRutina, hecha: boolean): Promise<Serie[]> {
  const antes = await ultimaVez(e.ejercicioId, sesion.inicio, sesion.id)
  return Array.from({ length: e.series }, (_, i) => {
    // Si la última vez hiciste menos series, se repite el peso de la última de ellas
    const modelo = antes[i] ?? antes.at(-1) ?? e
    const peso = modelo.peso
    return { id: nuevoId(), sesionId: sesion.id, ejercicioId: e.ejercicioId, numero: i + 1, peso, corporal: modelo.corporal, plan: peso, reps: e.reps, objetivo: e.reps, hecha, fecha: sesion.inicio }
  })
}

async function crear(rutina: Rutina | undefined, inicio: number, fin?: number): Promise<Sesion> {
  const sesion: Sesion = {
    id: nuevoId(), rutinaId: rutina?.id, nombre: rutina?.nombre ?? 'Entreno libre', inicio, fin,
    ejercicios: (rutina?.ejercicios ?? []).map((e) => ({ ejercicioId: e.ejercicioId, descanso: e.descanso, nota: '' })),
  }
  const series = (await Promise.all((rutina?.ejercicios ?? []).map((e) => prepararSeries(sesion, e, fin !== undefined)))).flat()
  await bd.sesiones.add(sesion)
  await bd.series.bulkAdd(series)
  return sesion
}

/** Empieza un entrenamiento. Si ya había uno en curso, continúa ese: nunca hay dos a la vez. */
export function empezar(rutina?: Rutina): Promise<Sesion> {
  return bd.transaction('rw', bd.sesiones, bd.series, async () => (await sesionActiva()) ?? crear(rutina, Date.now()))
}

/** Botón «Empezar» del recordatorio y del widget. Devuelve qué pantalla abrir: si hay dudas (dos rutinas, o ya entrenaste), Inicio. */
export async function empezarLoDeHoy(hoy = new Date()): Promise<'/' | '/entrenar'> {
  if (await sesionActiva()) return '/entrenar'
  const deHoy = rutinasDelDia(await bd.rutinas.filter((r) => r.ejercicios.length > 0).toArray(), hoy)
  if (deHoy.length !== 1 || diasEntrenados(await bd.sesiones.toArray()).has(claveDia(hoy))) return '/'
  await empezar(deHoy[0])
  return '/entrenar'
}

/** Anota un entrenamiento de un día pasado, con todas las series hechas. Después se puede corregir. */
export function anotarPasado(rutina: Rutina, dia: Date): Promise<Sesion> {
  const mediodia = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 12).getTime()
  // Si es hoy y aún no es mediodía, se usa la hora actual: un entrenamiento no puede quedar en el futuro.
  const inicio = Math.min(mediodia, Date.now())
  return bd.transaction('rw', bd.sesiones, bd.series, () => crear(rutina, inicio, inicio))
}

export async function añadirEjercicio(sesionId: string, ejercicioId: string): Promise<void> {
  const { descanso } = await leerAjustes()
  const tiempo = (CATALOGO.find((e) => e.id === ejercicioId) ?? (await bd.ejercicios.get(ejercicioId)))?.tipo === 'tiempo'
  await bd.transaction('rw', bd.sesiones, bd.series, async () => {
    const s = await bd.sesiones.get(sesionId)
    if (!s || s.ejercicios.some((e) => e.ejercicioId === ejercicioId)) return
    await bd.series.bulkAdd(await prepararSeries(s, { ejercicioId, series: 3, reps: tiempo ? 30 : 10, peso: 0, descanso }, s.fin !== undefined))
    await bd.sesiones.update(sesionId, { ejercicios: [...s.ejercicios, { ejercicioId, descanso, nota: '' }] })
  })
}

/** Suma un ejercicio al final de una rutina. Devuelve false si ya estaba. */
export async function añadirARutina(rutinaId: string, e: Ejercicio): Promise<boolean> {
  const { descanso } = await leerAjustes()
  return bd.transaction('rw', bd.rutinas, async () => {
    const r = await bd.rutinas.get(rutinaId)
    if (!r || r.ejercicios.some((x) => x.ejercicioId === e.id)) return false
    await bd.rutinas.update(rutinaId, { ejercicios: [...r.ejercicios, { ejercicioId: e.id, series: 3, reps: e.tipo === 'tiempo' ? 30 : 10, peso: 0, descanso }] })
    return true
  })
}

export function quitarEjercicio(sesionId: string, ejercicioId: string): Promise<void> {
  return bd.transaction('rw', bd.sesiones, bd.series, async () => {
    const s = await bd.sesiones.get(sesionId)
    if (!s) return
    await bd.sesiones.update(sesionId, { ejercicios: s.ejercicios.filter((e) => e.ejercicioId !== ejercicioId) })
    await bd.series.where('sesionId').equals(sesionId).filter((x) => x.ejercicioId === ejercicioId).delete()
  })
}

export function cambiarEnSesion(sesionId: string, ejercicioId: string, cambios: { descanso?: number; nota?: string }): Promise<unknown> {
  return bd.transaction('rw', bd.sesiones, async () => {
    const s = await bd.sesiones.get(sesionId)
    if (s) await bd.sesiones.update(sesionId, { ejercicios: s.ejercicios.map((e) => (e.ejercicioId === ejercicioId ? { ...e, ...cambios } : e)) })
  })
}

export function añadirSerie(sesion: Sesion, ejercicioId: string): Promise<unknown> {
  return bd.transaction('rw', bd.series, async () => {
    const series = (await bd.series.where('sesionId').equals(sesion.id).toArray()).filter((s) => s.ejercicioId === ejercicioId).sort((a, b) => a.numero - b.numero)
    const u = series.at(-1)
    await bd.series.add({ id: nuevoId(), sesionId: sesion.id, ejercicioId, numero: (u?.numero ?? 0) + 1, peso: u?.peso ?? 0, corporal: u?.corporal, plan: u?.plan, reps: u?.reps ?? 10, objetivo: u?.objetivo ?? 10, hecha: sesion.fin !== undefined, fecha: sesion.inicio })
  })
}

export function quitarSerie(serie: Serie): Promise<void> {
  return bd.transaction('rw', bd.series, async () => {
    await bd.series.delete(serie.id)
    // Se vuelven a numerar para que no quede 1, 3, 4
    const resto = (await bd.series.where('sesionId').equals(serie.sesionId).toArray()).filter((s) => s.ejercicioId === serie.ejercicioId).sort((a, b) => a.numero - b.numero)
    await bd.series.bulkPut(resto.map((s, i) => ({ ...s, numero: i + 1 })))
  })
}

/**
 * Cambia el peso de una serie y el de las que vienen después, si traían el mismo.
 * Así no hay que corregirlo una por una, y una pirámide (30, 35, 40 kg) se respeta.
 */
export function cambiarPeso(serie: Serie, peso: number, corporal = false): Promise<void> {
  return bd.transaction('rw', bd.series, async () => {
    await bd.series.update(serie.id, { peso, corporal })
    await bd.series.where('sesionId').equals(serie.sesionId).filter((s) => s.ejercicioId === serie.ejercicioId && !s.hecha && s.numero > serie.numero && s.plan === serie.plan).modify({ peso, corporal })
  })
}

export async function completarSerie(serie: Serie, hecha: boolean): Promise<void> {
  await bd.transaction('rw', bd.series, async () => {
    await bd.series.update(serie.id, { hecha, saltada: false })
    if (!hecha || !serie.peso) return
    // La primera vez no hay peso anterior: las series siguientes sin peso copian el que acabas de usar
    await bd.series.where('sesionId').equals(serie.sesionId).filter((s) => s.ejercicioId === serie.ejercicioId && !s.hecha && s.peso === 0 && !s.corporal).modify({ peso: serie.peso })
  })
}

/** Deja una serie sin hacer. Se recupera tocándola y completándola. */
export const saltarSerie = (serie: Serie): Promise<unknown> => bd.series.update(serie.id, { saltada: true })

/** Salta lo que queda de un ejercicio. Lo que ya hiciste se guarda. */
export const saltarEjercicio = (sesionId: string, ejercicioId: string): Promise<unknown> =>
  bd.series.where('sesionId').equals(sesionId).filter((s) => s.ejercicioId === ejercicioId && !s.hecha).modify({ saltada: true })

/** Pasa un ejercicio al final: por ejemplo, si la máquina está ocupada. */
export function dejarParaDespues(sesionId: string, ejercicioId: string): Promise<unknown> {
  return bd.transaction('rw', bd.sesiones, async () => {
    const s = await bd.sesiones.get(sesionId)
    const este = s?.ejercicios.find((e) => e.ejercicioId === ejercicioId)
    if (s && este) await bd.sesiones.update(sesionId, { ejercicios: [...s.ejercicios.filter((e) => e !== este), este] })
  })
}

export async function borrarSesion(id: string): Promise<void> {
  await bd.transaction('rw', bd.sesiones, bd.series, async () => {
    await bd.series.where('sesionId').equals(id).delete()
    await bd.sesiones.delete(id)
  })
}

/** Cierra el entrenamiento. Solo se guardan las series hechas. Devuelve false si no había ninguna. */
export async function terminar(id: string): Promise<boolean> {
  const guardado = await bd.transaction('rw', bd.sesiones, bd.series, async () => {
    const s = await bd.sesiones.get(id)
    const todas = await bd.series.where('sesionId').equals(id).toArray()
    const hechas = todas.filter((x) => x.hecha)
    if (!s || !hechas.length) return false
    await bd.series.bulkDelete(todas.filter((x) => !x.hecha).map((x) => x.id))
    // Si saltaste la 2, la 3 pasa a ser la 2
    await bd.series.bulkPut(hechas.map((x) => ({ ...x, numero: hechas.filter((y) => y.ejercicioId === x.ejercicioId && y.numero <= x.numero).length })))
    await bd.sesiones.update(id, { fin: Date.now(), ejercicios: s.ejercicios.filter((e) => hechas.some((x) => x.ejercicioId === e.ejercicioId)) })
    return true
  })
  if (guardado) await revisarObjetivos()
  return guardado
}

export async function leerDatos(): Promise<Datos> {
  const [sesiones, series, medidas, pasos, ajustes, propios, maximos] = await Promise.all([bd.sesiones.toArray(), bd.series.toArray(), bd.medidas.toArray(), bd.pasos.toArray(), leerAjustes(), bd.ejercicios.toArray(), bd.maximos.toArray()])
  const tipos = new Map<string, Ejercicio['tipo']>([...CATALOGO, ...propios].map((e) => [e.id, e.tipo]))
  return { sesiones, series, medidas, pasos, ajustes, maximos, tipoDe: (id) => tipos.get(id) ?? 'peso' }
}

/** Marca con fecha los objetivos alcanzados. Se llama después de guardar algo que pueda cumplirlos. */
export async function revisarObjetivos(): Promise<void> {
  const pendientes = (await bd.objetivos.toArray()).filter((o) => !o.logrado)
  if (!pendientes.length) return
  const datos = await leerDatos()
  for (const o of pendientes) if (avance(o, valorActual(o, datos, new Date())) >= 1) await bd.objetivos.update(o.id, { logrado: Date.now() })
}
