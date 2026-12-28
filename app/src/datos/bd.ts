import Dexie, { type EntityTable } from 'dexie'
import { AJUSTES_INICIALES, type Ajustes, type Ejercicio, type Foto, type Maximo, type Medida, type Objetivo, type Pasos, type Rutina, type Serie, type Sesion } from '../dominio/tipos'

/** La base de datos del teléfono. Cada propiedad es una tabla. */
class BaseDeDatos extends Dexie {
  ejercicios!: EntityTable<Ejercicio, 'id'> // solo los que creas tú
  rutinas!: EntityTable<Rutina, 'id'>
  sesiones!: EntityTable<Sesion, 'id'>
  series!: EntityTable<Serie, 'id'>
  medidas!: EntityTable<Medida, 'id'>
  fotos!: EntityTable<Foto, 'id'>
  pasos!: EntityTable<Pasos, 'dia'>
  objetivos!: EntityTable<Objetivo, 'id'>
  ajustes!: EntityTable<Ajustes, 'id'>
  maximos!: EntityTable<Maximo, 'id'>

  constructor() {
    super('mi-gimnasio')
    // El primer nombre es la clave; los demás son índices, para buscar rápido por ellos.
    // Si un día cambian, se añade version(2) y NUNCA se modifica esta: así no se pierden datos.
    this.version(1).stores({
      ejercicios: 'id',
      rutinas: 'id',
      sesiones: 'id, inicio',
      series: 'id, sesionId, ejercicioId',
      medidas: 'id, fecha',
      fotos: 'id, tipo, ejercicioId',
      pasos: 'dia',
      objetivos: 'id',
      ajustes: 'id',
    })
    // 1.7.0: tabla nueva. Dexie la añade al abrir la app y deja las demás como están.
    this.version(2).stores({ maximos: 'id, ejercicioId, fecha' })
  }
}

export const bd = new BaseDeDatos()
export const nuevoId = () => crypto.randomUUID()

export async function leerAjustes(): Promise<Ajustes> {
  // Los iniciales van primero: si una versión nueva añade un ajuste, aparece con su valor por defecto.
  return { ...AJUSTES_INICIALES, ...(await bd.ajustes.get('ajustes')) }
}

/** ¿Es la primera vez que se abre la app? Quien ya la usaba no ve la bienvenida. */
export async function esNuevo(): Promise<boolean> {
  return !(await leerAjustes()).bienvenida && (await bd.rutinas.count()) === 0 && (await bd.sesiones.count()) === 0
}

export async function guardarAjustes(cambios: Partial<Ajustes>): Promise<void> {
  // La transacción evita que dos cambios seguidos se pisen entre sí.
  await bd.transaction('rw', bd.ajustes, async () => {
    await bd.ajustes.put({ ...(await leerAjustes()), ...cambios })
  })
}
