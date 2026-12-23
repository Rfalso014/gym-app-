import { Pause, Play, RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'
import { reloj } from '../dominio/numeros'
import { descanso, useDescanso } from '../estado/descanso'
import { Anillo } from './Anillo'

const OPCIONES = [30, 60, 90, 120, 180]
const BOTON = 'pulsable grid h-[46px] min-w-0 flex-1 place-items-center rounded-2xl text-[15px] font-bold'
// Los colores van aparte: dos clases de fondo en el mismo botón compiten y no gana la última escrita
const CLARO = `${BOTON} bg-white text-violeta`

/** El anillo con la cuenta atrás y sus controles. A la derecha se muestra lo que reciba en `children`. */
export function PanelDescanso({ alElegir, children }: { alElegir: (segundos: number) => void; children: ReactNode }) {
  const d = useDescanso()
  const terminado = !d.enMarcha && d.quedan === 0
  return (
    <section aria-label="Descanso" className={`flex flex-col gap-3 rounded-3xl p-4 transition-colors duration-300 ${terminado ? 'bg-lila-medio' : 'bg-lila'}`}>
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          <Anillo parte={d.total ? d.quedan / d.total : 0} tamano={148} grosor={14} descripcion={`Quedan ${d.quedan} segundos`} colorFondo="#dcd2fb" colorLinea="#4b22d6" />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <strong role="timer" className="text-[33px] leading-tight font-bold tabular-nums">{reloj(d.quedan)}</strong>
            <span className="text-sm text-gris">{terminado ? '¡A por otra!' : d.enMarcha ? 'Descansando' : 'Descanso'}</span>
          </div>
        </div>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
      <div className="flex gap-2">
        <button type="button" className={CLARO} onClick={() => descanso.sumar(-15)}>−15 s</button>
        <button type="button" aria-label={d.enMarcha ? 'Pausar descanso' : 'Iniciar descanso'} className={`${BOTON} bg-violeta text-white`} onClick={descanso.alternar}>{d.enMarcha ? <Pause size={22} fill="currentColor" aria-hidden /> : <Play size={22} fill="currentColor" aria-hidden />}</button>
        <button type="button" aria-label="Reiniciar descanso" className={CLARO} onClick={descanso.reiniciar}><RotateCcw size={20} aria-hidden /></button>
        <button type="button" className={CLARO} onClick={() => descanso.sumar(15)}>+15 s</button>
      </div>
      <div role="group" aria-label="Tiempo de descanso" className="flex gap-1.5">
        {OPCIONES.map((s) => <button key={s} type="button" aria-pressed={d.total === s} onClick={() => { descanso.elegir(s); alElegir(s) }} className={`h-11 min-w-0 flex-1 rounded-full text-sm font-semibold ${d.total === s ? 'bg-violeta/20 text-violeta-hondo' : 'text-gris'}`}>{s} s</button>)}
      </div>
    </section>
  )
}
