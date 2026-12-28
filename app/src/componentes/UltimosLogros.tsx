import { useEjercicios } from '../datos/usar'
import type { Datos } from '../dominio/logros'
import { historialDeLogros, resumirLogros, subidasDeMaximo } from '../dominio/records'
import { TarjetaLogro, TarjetaMaximo } from './TarjetaLogro'

/** Lo más reciente que superaste, sea en serie o tu máximo. Sin récords no muestra nada. */
export function ultimosLogros(d: Datos, cuantos: number) {
  return [
    ...[...historialDeLogros(d.series, d.tipoDe).values()].flatMap(resumirLogros).map((logro) => ({ fecha: logro.serie.fecha, id: logro.serie.id, logro, subida: undefined })),
    ...subidasDeMaximo(d.maximos).flatMap(({ maximo, antes }) => (antes ? [{ fecha: maximo.fecha, id: maximo.id, logro: undefined, subida: { maximo, antes } }] : [])),
  ].sort((a, b) => b.fecha - a.fecha).slice(0, cuantos)
}

export function UltimosLogros({ lista }: { lista: ReturnType<typeof ultimosLogros> }) {
  const { ver } = useEjercicios()
  return lista.map(({ id, fecha, logro, subida }) => (logro ? <TarjetaLogro key={id} fecha={fecha} logro={logro} ejercicio={ver(logro.serie.ejercicioId)} /> : <TarjetaMaximo key={id} fecha={fecha} {...subida} nombre={ver(subida.maximo.ejercicioId).nombre} />))
}
