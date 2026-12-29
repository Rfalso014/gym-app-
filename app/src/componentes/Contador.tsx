import { Minus, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { leerNumero, num } from '../dominio/numeros'

type Props = { etiqueta: string; valor: number; paso: number; minimo?: number; maximo: number; entero?: boolean; compacto?: boolean; fondo?: string; fila?: boolean; alCambiar: (v: number) => void }

/** Número grande con − y +. También se puede tocar el número y escribirlo. `fila`: a lo ancho, con los botones en los bordes. */
export function Contador({ etiqueta, valor, paso, minimo = 0, maximo, entero, compacto, fila, fondo = compacto || fila ? 'bg-fondo' : 'bg-carta', alCambiar }: Props) {
  const bonito = num(valor, 2).replace(/\./g, '')
  const [texto, setTexto] = useState(bonito)
  useEffect(() => setTexto(bonito), [bonito])
  const mover = (d: number) => alCambiar(Math.min(maximo, Math.max(minimo, valor + d)))
  function confirmarTexto() {
    const n = leerNumero(texto)
    if (n === undefined || n < minimo || n > maximo || (entero && !Number.isInteger(n))) setTexto(bonito)
    else if (n !== valor) alCambiar(n)
  }
  const boton = (signo: 1 | -1) => (
    <button type="button" aria-label={`${signo > 0 ? 'Más' : 'Menos'} ${etiqueta}`} onClick={() => mover(signo * paso)} className={`pulsable grid shrink-0 place-items-center rounded-full ${compacto ? 'h-11 w-10' : fila ? 'size-15 bg-carta' : `size-13 ${fondo === 'bg-fondo' ? 'bg-carta' : 'bg-fondo'}`}`}>
      {signo > 0 ? <Plus size={compacto ? 18 : 23} aria-hidden /> : <Minus size={compacto ? 18 : 23} aria-hidden />}
    </button>
  )
  const numero = (
    <input value={texto} inputMode={entero ? 'numeric' : 'decimal'} aria-label={etiqueta} onFocus={(e) => e.target.select()} onChange={(e) => setTexto(e.target.value)} onBlur={confirmarTexto} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
      className={`w-full min-w-0 rounded-lg bg-transparent text-center font-semibold tabular-nums ${compacto ? 'h-11 text-lg' : fila ? 'h-13 text-[46px] leading-none' : 'h-12 text-[40px] leading-none'}`} />
  )
  if (fila) {
    return (
      <div className={`flex items-center gap-2 rounded-[22px] ${fondo} p-2`}>
        {boton(-1)}
        <div className="min-w-0 flex-1">{numero}<span aria-hidden className="block text-center text-sm text-gris">{etiqueta}</span></div>
        {boton(1)}
      </div>
    )
  }
  return compacto ? (
    <div className={`min-w-0 flex-1 rounded-2xl ${fondo} px-1 pt-2`}>
      <span aria-hidden className="block text-center text-[13px] text-gris">{etiqueta}</span>
      <div className="flex items-center">{boton(-1)}{numero}{boton(1)}</div>
    </div>
  ) : (
    <div className={`flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-[22px] ${fondo} px-2 py-2.5`}>
      <span aria-hidden className="text-sm text-gris">{etiqueta}</span>
      {numero}
      <div className="flex gap-3">{boton(-1)}{boton(1)}</div>
    </div>
  )
}
