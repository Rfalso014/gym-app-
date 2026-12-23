// Conexión entre la base de datos y las pantallas. `useLiveQuery` repite la consulta sola
// cada vez que cambian esos datos: al guardar algo, la pantalla se actualiza sin pedírselo.
import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useState } from 'react'
import { CATALOGO } from '../dominio/catalogo'
import { AJUSTES_INICIALES, type Ajustes, type Ejercicio } from '../dominio/tipos'
import { bd, leerAjustes } from './bd'

export function useAjustes(): Ajustes {
  return useLiveQuery(leerAjustes) ?? AJUSTES_INICIALES
}

const DESCONOCIDO: Omit<Ejercicio, 'id'> = { nombre: 'Ejercicio eliminado', grupo: 'Pecho', secundarios: [], equipo: 'Sin equipo', tipo: 'peso', instrucciones: [] }

/** La biblioteca completa: los ejercicios incluidos más los tuyos. */
export function useEjercicios() {
  const propios = useLiveQuery(() => bd.ejercicios.toArray())
  return useMemo(() => {
    const todos = [...CATALOGO, ...(propios ?? [])]
    const mapa = new Map(todos.map((e) => [e.id, e]))
    return {
      cargado: propios !== undefined,
      todos,
      propios: new Set(propios?.map((e) => e.id)),
      /** Busca uno. Si se borró, devuelve uno de relleno para que el historial siga leyéndose. */
      ver: (id: string): Ejercicio => mapa.get(id) ?? { id, ...DESCONOCIDO },
      existe: (id: string) => mapa.has(id),
    }
  }, [propios])
}

/** Convierte una imagen guardada en una dirección que <img> puede mostrar, y la libera al salir. */
export function useImagen(imagen: Blob | undefined): string | undefined {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    if (!imagen) return setUrl(undefined)
    const nueva = URL.createObjectURL(imagen)
    setUrl(nueva)
    return () => URL.revokeObjectURL(nueva)
  }, [imagen])
  return url
}
