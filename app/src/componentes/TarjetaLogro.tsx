import type { ReactNode } from 'react'
import { explicarLogro, LLAMAS, type Logro, tituloLogro } from '../dominio/records'
import { cuando } from '../dominio/fechas'
import { num } from '../dominio/numeros'
import type { Ejercicio, Maximo } from '../dominio/tipos'
import { Llama } from './Llama'

/** De 1 a 3 llamas: cuanto más difícil el récord, más encendidas. */
export function Llamas({ cuantas, apagadas, className = 'h-8' }: { cuantas: number; apagadas?: boolean; className?: string }) {
  return <span aria-hidden className="flex shrink-0 items-end">{[1, 2, 3].map((n) => <Llama key={n} apagada={apagadas || n > cuantas} className={`${className} ${n > 1 ? '-ml-1' : ''}`} />)}</span>
}

/** Una tarjeta con llamas que dice exactamente qué has hecho bien. */
export function TarjetaLlamas({ cuantas, apagadas, titulo, children, className = '' }: { cuantas: number; apagadas?: boolean; titulo: string; children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center gap-3 rounded-[20px] p-3 text-left ${apagadas ? 'bg-fondo' : 'salta bg-fuego'} ${className}`}>
      <Llamas cuantas={cuantas} apagadas={apagadas} />
      <p className="min-w-0 flex-1"><strong className="block leading-tight font-semibold">{titulo}</strong><span className="block text-[15px] leading-snug wrap-break-word">{children}</span></p>
    </div>
  )
}

/** `previsto`: aún no has hecho la serie; las llamas se encienden al completarla. */
export function TarjetaLogro({ logro, ejercicio, previsto, fecha, className }: { logro: Logro; ejercicio: Ejercicio; previsto?: boolean; /** Fuera del entrenamiento hay que decir de qué ejercicio y de qué día es */ fecha?: number; className?: string }) {
  const titulo = tituloLogro(logro, ejercicio.tipo)
  return (
    <TarjetaLlamas cuantas={LLAMAS[logro.tipo]} apagadas={previsto} titulo={previsto ? `Si la completas: ${titulo.toLowerCase()}` : `¡${titulo}!`} className={className}>
      {fecha !== undefined && <>{ejercicio.nombre}, {cuando(new Date(fecha)).toLowerCase()}<br /></>}{explicarLogro(logro, ejercicio.tipo)}
    </TarjetaLlamas>
  )
}

export function TarjetaMaximo({ maximo: m, antes, nombre, fecha }: { maximo: Maximo; antes: Maximo; nombre: string; fecha: number }) {
  return (
    <TarjetaLlamas cuantas={LLAMAS.maximo} titulo={`¡Nuevo máximo: ${num(m.peso, 2)} kg!`}>
      {nombre}, {cuando(new Date(fecha)).toLowerCase()}<br />{num(m.peso - antes.peso, 2)} kg más. Antes: {num(antes.peso, 2)} kg
    </TarjetaLlamas>
  )
}
