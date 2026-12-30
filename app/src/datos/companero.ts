import { type Aspecto, conNivel } from '../dominio/companero'
import { diasEntrenados } from '../dominio/entrenos'
import { bd, leerAjustes } from './bd'

/** Tu compañero de hoy y los días que has entrenado. El nivel se CALCULA: si borras un entrenamiento, también baja. */
export async function leerCompanero(): Promise<{ yo: Aspecto; dias: number }> {
  const [{ companero }, sesiones] = await Promise.all([leerAjustes(), bd.sesiones.toArray()])
  const dias = diasEntrenados(sesiones).size
  return { yo: conNivel(companero, dias), dias }
}
