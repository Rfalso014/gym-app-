import { Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Pestanas, Titulo } from './ui'
import { guardarAjustes } from '../datos/bd'
import type { Ajustes } from '../dominio/tipos'
import { avisarError } from './Mensajes'

/** El número es el tono: una vuelta de 0 a 359 por todos los colores. Los demás colores de la app salen de él (ver tema.css). */
const COLORES = [['Bosque', 158], ['Mar', 215], ['Noche', 265], ['Violeta', 300], ['Rosa', 350], ['Fuego', 30], ['Ámbar', 75], ['Lima', 125]] as const
const muestra = (tono: number) => `oklch(0.7 0.14 ${tono})`
const ARCOIRIS = `linear-gradient(90deg in oklch longer hue, ${muestra(0)}, ${muestra(359)})`
const TARJETAS = { Suaves: 'suaves', Vivas: 'vivas' } as const

const guardar = (c: Partial<Ajustes>) => void guardarAjustes(c).catch(avisarError)

export function ElegirColor({ ajustes: a }: { ajustes: Ajustes }) {
  // El dedo se mueve más rápido que la base de datos: la barra guarda su propia posición
  const [tono, setTono] = useState(a.tono)
  useEffect(() => setTono(a.tono), [a.tono])
  return (
    <section className="flex flex-col gap-3">
      <Titulo>Color de la app</Titulo>
      <div role="group" aria-label="Color de la app" className="grid grid-cols-4 gap-2.5">
        {COLORES.map(([nombre, t]) => (
          <button key={t} type="button" aria-pressed={a.tono === t} onClick={() => guardar({ tono: t })} className={`pulsable flex min-w-0 flex-col items-center gap-1.5 rounded-[18px] bg-carta py-2.5 text-[15px] font-semibold ${a.tono === t ? 'ring-2 ring-acento' : ''}`}>
            <span className="grid size-10 place-items-center rounded-full text-black" style={{ background: muestra(t) }}>{a.tono === t && <Check size={22} strokeWidth={3} aria-hidden />}</span>{nombre}
          </button>
        ))}
      </div>
      <label className="flex flex-col gap-2.5 rounded-[18px] bg-carta px-4 pt-3 pb-4 text-[15px] font-semibold">
        O desliza hasta el que quieras
        <input type="range" min={0} max={359} value={tono} onChange={(e) => { setTono(e.target.valueAsNumber); guardar({ tono: e.target.valueAsNumber }) }} className="tono" style={{ background: ARCOIRIS }} />
      </label>
      <h3 className="mt-1 text-[15px] font-semibold">Tarjetas en modo oscuro</h3>
      <Pestanas opciones={Object.keys(TARJETAS) as (keyof typeof TARJETAS)[]} elegida={a.tarjetas === 'vivas' ? 'Vivas' : 'Suaves'} alElegir={(v) => guardar({ tarjetas: TARJETAS[v] })} />
      <p className="text-sm text-gris">«Suaves» brillan menos de noche. «Vivas» llevan los colores del modo claro.</p>
    </section>
  )
}
