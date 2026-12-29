import { admiteCorporal, esCorporal } from '../dominio/entrenos'
import type { Ejercicio, Parte } from '../dominio/tipos'
import { Contador } from './Contador'

type Props = {
  ejercicio: Ejercicio
  valor: Parte
  /** Al entrenar, la elección solo sale en los ejercicios sin equipo: en los demás estorbaría */
  siempre?: boolean
  compacto?: boolean
  /** Fondo de los contadores, para que se distingan de lo que tienen detrás */
  fondo?: string
  alPeso: (peso: number, corporal: boolean) => void
  alReps: (reps: number) => void
}

/** Los kilos y las repeticiones de una serie, uno al lado del otro. Sin kilos si se hace con el peso corporal. */
export function PesoYReps({ ejercicio, valor, siempre, compacto, fondo, alPeso, alReps }: Props) {
  const { tipo, equipo } = ejercicio
  const tiempo = tipo === 'tiempo'
  const elegir = admiteCorporal(ejercicio) && (siempre || tipo === 'cuerpo' || equipo === 'Sin equipo' || !!valor.corporal)
  const sinKilos = elegir && esCorporal(valor, tipo)
  const opciones = [['Peso corporal', true], ['Con peso', false]] as const
  return (
    <div className="flex flex-col gap-2">
      {elegir && (
        <div role="group" aria-label="Con qué lo haces" className={`flex rounded-[18px] p-1 ${fondo ?? 'bg-fondo'}`}>
          {/* Al pasar a «Con peso» se empieza en 2,5 kg: con 0 volvería a ser peso corporal */}
          {opciones.map(([texto, cuerpo]) => <button key={texto} type="button" aria-pressed={cuerpo === sinKilos} onClick={() => { if (cuerpo !== sinKilos) alPeso(cuerpo ? 0 : 2.5, cuerpo) }} className={`h-11 min-w-0 flex-1 rounded-[15px] text-[15px] font-semibold ${cuerpo === sinKilos ? 'bg-acento text-sobre' : ''}`}>{texto}</button>)}
        </div>
      )}
      <div className="flex gap-2">
        {!sinKilos && <Contador compacto={compacto} fondo={fondo} etiqueta={tipo === 'peso' ? 'kilos' : 'kilos de más'} valor={valor.peso} paso={2.5} maximo={1000} alCambiar={(p) => alPeso(p, false)} />}
        <Contador compacto={compacto} fondo={fondo} etiqueta={tiempo ? 'segundos' : 'repeticiones'} valor={valor.reps} paso={tiempo ? 5 : 1} maximo={3600} entero alCambiar={alReps} />
      </div>
    </div>
  )
}
