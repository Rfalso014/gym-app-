import { type Cuerpo, cuerpoDe } from '../dominio/cuerpo'
import { diasEntrenados } from '../dominio/entrenos'
import { bd, leerAjustes } from './bd'

/** Tu compañero de hoy. Se CALCULA: si borras un entrenamiento o corriges un peso, también cambia. */
export async function leerCompanero(): Promise<Cuerpo> {
  const [ajustes, sesiones, medidas] = await Promise.all([leerAjustes(), bd.sesiones.toArray(), bd.medidas.toArray()])
  return cuerpoDe(ajustes, medidas, diasEntrenados(sesiones), new Date())
}
