import { useEffect, useState } from 'react'
import { leerNumero, num } from '../dominio/numeros'

type Props = { etiqueta: string; valor: number; paso: number; maximo: number; entero?: boolean; alCambiar: (v: number) => void }

/** Número grande con − y +. También se puede tocar el número y escribirlo. */
export function Contador({ etiqueta, valor, paso, maximo, entero, alCambiar }: Props) {
  const bonito = num(valor, 2).replace(/\./g, '')
  const [texto, setTexto] = useState(bonito)
  useEffect(() => setTexto(bonito), [bonito])
  const mover = (d: number) => alCambiar(Math.min(maximo, Math.max(0, valor + d)))
  function confirmarTexto() {
    const n = leerNumero(texto)
    if (n === undefined || n > maximo || (entero && !Number.isInteger(n))) setTexto(bonito)
    else if (n !== valor) alCambiar(n)
  }
  const boton = 'pulsable h-15 w-12 shrink-0 text-[27px] font-semibold text-violeta'
  return (
    <div className="flex min-w-0 flex-1 items-center rounded-[18px] bg-lila">
      <button type="button" aria-label={`Menos ${etiqueta}`} onClick={() => mover(-paso)} className={boton}>−</button>
      <label className="flex min-w-0 flex-1 flex-col items-center py-1.5 text-[13px] text-gris">
        <input value={texto} inputMode={entero ? 'numeric' : 'decimal'} aria-label={etiqueta} onFocus={(e) => e.target.select()} onChange={(e) => setTexto(e.target.value)} onBlur={confirmarTexto} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} className="w-full bg-transparent text-center text-2xl leading-tight font-bold text-tinta outline-none focus:underline" />
        <span aria-hidden>{etiqueta}</span>
      </label>
      <button type="button" aria-label={`Más ${etiqueta}`} onClick={() => mover(paso)} className={boton}>+</button>
    </div>
  )
}
