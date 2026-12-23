import { Capacitor, registerPlugin } from '@capacitor/core'
import { useCallback, useEffect, useState } from 'react'
import { enAndroid } from './telefono'

/** El otro lado está en Java: AnimacionesPlugin.java. Descarga una vez y después lee del teléfono. */
const Animaciones = registerPlugin<{
  animacion(o: { codigo: string }): Promise<{ archivo: string }>
  pasos(o: { codigo: string }): Promise<{ pasos: string[] }>
}>('Animaciones')

export type Descarga<T> = { dato?: T; fallo?: 'NO_EXISTE' | 'SIN_CONEXION'; reintentar: () => void }

/** Lo ya pedido se reutiliza: la misma animación puede salir en la lista, en la ficha y al entrenar. */
const pedidas = new Map<string, Promise<unknown>>()

function useDescarga<T>(clave: string | undefined, pedir: (codigo: string) => Promise<T>, codigo: string): Descarga<T> {
  const [estado, setEstado] = useState<{ clave?: string; dato?: T; fallo?: Descarga<T>['fallo'] }>({})
  const [intento, setIntento] = useState(0)
  useEffect(() => {
    if (!clave || !enAndroid) return
    let vigente = true // si cambias de ejercicio antes de que llegue, la respuesta vieja se ignora
    let promesa = pedidas.get(clave) as Promise<T> | undefined
    if (!promesa) pedidas.set(clave, promesa = pedir(codigo))
    promesa.then(
      (dato) => { if (vigente) setEstado({ clave, dato }) },
      (e: { code?: string }) => {
        pedidas.delete(clave) // así se puede volver a intentar
        if (vigente) setEstado({ clave, fallo: e.code === 'NO_EXISTE' ? 'NO_EXISTE' : 'SIN_CONEXION' })
      },
    )
    return () => { vigente = false }
  }, [clave, codigo, pedir, intento])
  const reintentar = useCallback(() => { setEstado({}); setIntento((n) => n + 1) }, [])
  return estado.clave === clave ? { dato: estado.dato, fallo: estado.fallo, reintentar } : { reintentar }
}

const pedirAnimacion = (codigo: string) => Animaciones.animacion({ codigo }).then((r) => Capacitor.convertFileSrc(r.archivo))
const pedirPasos = (codigo: string) => Animaciones.pasos({ codigo }).then((r) => r.pasos)

/** Dirección de la animación. Sin código no descarga nada. */
export const useAnimacion = (codigo: string | undefined) => useDescarga(codigo && `gif ${codigo}`, pedirAnimacion, codigo ?? '')
/** Instrucciones de ExerciseDB, en inglés. */
export const usePasosExternos = (codigo: string | undefined) => useDescarga(codigo && `pasos ${codigo}`, pedirPasos, codigo ?? '')
