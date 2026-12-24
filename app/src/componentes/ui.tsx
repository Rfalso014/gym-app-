// Piezas pequeñas que se repiten en los formularios de toda la app.
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'
import { useEffect, useId, useState } from 'react'
import { leerNumero, num } from '../dominio/numeros'

const ESTILOS = {
  principal: 'bg-acento text-sobre',
  suave: 'bg-carta text-tinta',
  claro: 'bg-fondo text-tinta', // sobre una tarjeta de color
  borde: 'border-2 border-dashed border-pista text-tinta',
  peligro: 'bg-peligro-suave text-peligro',
}

/** Botón principal. Ignora el segundo toque de un doble toque (detail = 2): así nada se guarda dos veces. */
export function Boton({ estilo = 'principal', className = '', onClick, ...resto }: ButtonHTMLAttributes<HTMLButtonElement> & { estilo?: keyof typeof ESTILOS }) {
  return <button type="button" {...resto} onClick={(e) => { if (e.detail < 2) onClick?.(e) }} className={`pulsable flex min-h-13 items-center justify-center gap-2.5 rounded-[18px] px-5 text-base font-semibold disabled:opacity-45 ${ESTILOS[estilo]} ${className}`} />
}

export const CLASE_CAMPO = 'h-13 w-full min-w-0 rounded-2xl border-2 border-pista bg-carta px-4 text-base placeholder:text-gris'

type PropsCampo = InputHTMLAttributes<HTMLInputElement> & { etiqueta: string; error?: string; ayuda?: string }

export function Campo({ etiqueta, error, ayuda, className = '', ...resto }: PropsCampo) {
  const id = useId() // une la etiqueta con su campo: tocar el texto también enfoca
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-semibold">{etiqueta}</label>
      <input id={id} autoComplete="off" aria-invalid={!!error} aria-describedby={error || ayuda ? `${id}-n` : undefined} {...resto} className={`${CLASE_CAMPO} ${error ? 'ring-2 ring-peligro' : ''}`} />
      {(error || ayuda) && <p id={`${id}-n`} className={`text-sm ${error ? 'font-semibold text-peligro' : 'text-gris'}`}>{error || ayuda}</p>}
    </div>
  )
}

type PropsNumero = {
  etiqueta: string
  valor: number | undefined
  alCambiar: (valor: number | undefined) => void
  minimo?: number
  maximo?: number
  entero?: boolean
  className?: string
  ayuda?: string
}

/** Campo para números escritos con coma o punto. Avisa si el valor no es posible y no lo entrega. */
export function CampoNumero({ etiqueta, valor, alCambiar, minimo = 0, maximo = 1000, entero, className, ayuda }: PropsNumero) {
  const escribir = (v: number | undefined) => (v === undefined ? '' : num(v, 2).replace(/\./g, ''))
  const [texto, setTexto] = useState(escribir(valor))
  // Si el valor cambia desde fuera (por ejemplo, con los botones + y −), se actualiza lo escrito.
  useEffect(() => { setTexto((t) => (leerNumero(t) === valor ? t : escribir(valor))) }, [valor])
  const leido = leerNumero(texto)
  const mal = texto.trim() !== '' && (leido === undefined || leido < minimo || leido > maximo || (entero && !Number.isInteger(leido)))
  return (
    <Campo
      etiqueta={etiqueta} className={className} ayuda={ayuda} inputMode={entero ? 'numeric' : 'decimal'} value={texto}
      error={mal ? `Entre ${num(minimo)} y ${num(maximo)}` : undefined}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        const t = e.target.value
        setTexto(t)
        const n = leerNumero(t)
        if (t.trim() === '') alCambiar(undefined)
        else if (n !== undefined && n >= minimo && n <= maximo && (!entero || Number.isInteger(n))) alCambiar(n)
      }}
      // Al salir con algo imposible, vuelve al último valor bueno
      onBlur={() => { if (mal) setTexto(escribir(valor)) }}
    />
  )
}

/** Botones redondos para elegir una opción (o varias). */
export function Fichas<T extends string | number>({ opciones, elegidas, alElegir, etiqueta, enLinea }: { opciones: readonly { valor: T; texto: string }[]; elegidas: readonly T[]; alElegir: (v: T) => void; etiqueta: string; enLinea?: boolean }) {
  return (
    <div role="group" aria-label={etiqueta} className={`flex gap-2 ${enLinea ? 'sin-barra -mx-5 overflow-x-auto px-5 py-1' : 'flex-wrap'}`}>
      {opciones.map(({ valor, texto }) => {
        const si = elegidas.includes(valor)
        return (
          <button key={valor} type="button" aria-pressed={si} onClick={() => alElegir(valor)} className={`h-11 shrink-0 rounded-full px-4.5 text-[15px] font-semibold ${si ? 'bg-acento text-sobre' : 'bg-carta'}`}>
            {texto}
          </button>
        )
      })}
    </div>
  )
}

/** Pestañas de ancho igual, con una sola elegida. */
export function Pestanas<T extends string>({ opciones, elegida, alElegir }: { opciones: readonly T[]; elegida: T; alElegir: (v: T) => void }) {
  return (
    <div className="flex rounded-[18px] bg-carta p-1">
      {opciones.map((o) => (
        <button key={o} type="button" aria-pressed={o === elegida} onClick={() => alElegir(o)} className={`h-11 min-w-0 flex-1 rounded-[15px] text-[15px] font-semibold ${o === elegida ? 'bg-acento text-sobre' : ''}`}>
          {o}
        </button>
      ))}
    </div>
  )
}

export function Interruptor({ titulo, texto, activo, alCambiar }: { titulo: string; texto?: string; activo: boolean; alCambiar: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={activo} onClick={() => alCambiar(!activo)} className="flex min-h-14 w-full items-center gap-4 py-2 text-left">
      <span className="flex-1">
        <strong className="block font-semibold">{titulo}</strong>
        {texto && <span className="text-sm text-gris">{texto}</span>}
      </span>
      <span className={`flex h-8 w-13 shrink-0 items-center rounded-full p-1 transition-colors ${activo ? 'bg-acento' : 'bg-gris'}`}>
        <span className={`size-6 rounded-full bg-fondo transition-transform duration-200 ${activo ? 'translate-x-5' : ''}`} />
      </span>
    </button>
  )
}

export function Titulo({ children, extra }: { children: ReactNode; extra?: ReactNode }) {
  return (
    <div className="flex min-h-7 items-center justify-between gap-3">
      <h2 className="text-xl font-semibold">{children}</h2>
      {extra && <span className="text-sm text-gris">{extra}</span>}
    </div>
  )
}

/** Botón redondo que solo lleva un icono. La etiqueta la leen los lectores de pantalla. */
export function BotonIcono({ etiqueta, className = '', ...resto }: ButtonHTMLAttributes<HTMLButtonElement> & { etiqueta: string }) {
  return <button type="button" aria-label={etiqueta} {...resto} className={`pulsable grid size-12 shrink-0 place-items-center rounded-full disabled:opacity-35 ${className}`} />
}
