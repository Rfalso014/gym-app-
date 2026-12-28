import { useLiveQuery } from 'dexie-react-hooks'
import { historialDeLogros, type Logro, mejorMaximo } from '../dominio/records'
import { esquemaMaximo, type Maximo } from '../dominio/tipos'
import { bd, nuevoId } from './bd'
import { leerDatos } from './entrenar'

/** Guarda un máximo y devuelve el que tenías antes, para saber cuánto subiste. */
export function anotarMaximo(ejercicioId: string, peso: number, fecha: number): Promise<Maximo | undefined> {
  return bd.transaction('rw', bd.maximos, async () => {
    const antes = mejorMaximo(await bd.maximos.where('ejercicioId').equals(ejercicioId).toArray(), ejercicioId)
    await bd.maximos.add(esquemaMaximo.parse({ id: nuevoId(), ejercicioId, peso, fecha }))
    return antes
  })
}

export const useMaximos = (): Maximo[] | undefined => useLiveQuery(() => bd.maximos.toArray())

export async function logrosDeSesion(id: string): Promise<Logro[]> {
  const { series, tipoDe } = await leerDatos()
  return historialDeLogros(series, tipoDe).get(id) ?? []
}
