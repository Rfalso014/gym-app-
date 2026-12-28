import { ArrowLeft, Bell, Pause, Play } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { useAjustes } from '../datos/usar'
import { reloj } from '../dominio/numeros'
import { descanso, useDescanso } from '../estado/descanso'
import { callar } from '../estado/sonidos'
import { ElegirSonido } from './Elegir'
import { Hoja } from './Hoja'
import { Montes } from './Montes'
import { Boton, BotonIcono } from './ui'

const CONTROL = 'pulsable grid h-13 min-w-0 flex-1 place-items-center rounded-[18px] bg-carta font-semibold'

/** Pantalla completa mientras descansas: el sol se pone según pasa el tiempo. */
export function PantallaDescanso({ despues, children, alSeguir, alVolver }: { despues?: { titulo: string; texto: string }; /** Qué tal fue la serie que acabas de hacer */ children?: ReactNode; alSeguir: () => void; alVolver: () => void }) {
  const d = useDescanso()
  const { sonido, sonidoAlarma } = useAjustes()
  const [eligiendo, setEligiendo] = useState(false)
  const terminado = !d.enMarcha && d.quedan === 0
  const pasado = d.total ? 1 - Math.min(1, d.quedan / d.total) : 1
  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-melocoton">
      {/* El sol va detrás de las montañas. Baja 38 puntos del alto de la pantalla en total. */}
      <span aria-hidden className="absolute top-[max(31dvh,268px)] left-1/2 -ml-13 size-26 rounded-full bg-musculo transition-transform duration-1000 ease-linear" style={{ transform: `translateY(${pasado * 38}dvh)` }} />
      <Montes className="absolute inset-x-0 bottom-0 h-[52dvh] w-full" />

      <div className="relative flex px-5 pt-[calc(12px+env(safe-area-inset-top))]"><BotonIcono etiqueta="Ver las series" className="bg-fondo" onClick={alVolver}><ArrowLeft size={23} aria-hidden /></BotonIcono></div>
      <section aria-label="Descanso" className="relative px-5 text-center">
        <h1 className="text-[28px] font-semibold" aria-live="polite">{terminado ? '¡A por otra!' : d.enMarcha ? 'Descansa' : 'En pausa'}</h1>
        <strong role="timer" className="block text-[92px] leading-none font-semibold tabular-nums">{reloj(d.quedan)}</strong>
        {despues && <p className="mt-2 text-[17px]">Después: {despues.titulo}<br />{despues.texto}</p>}
        <div className="mt-4" role="status">{children}</div>
      </section>

      <div className="relative mt-auto flex flex-col gap-3 rounded-t-[26px] bg-fondo px-5 pt-5 pb-[calc(10px+env(safe-area-inset-bottom))]">
        {!terminado && (
          <div className="flex gap-2.5">
            <button type="button" className={CONTROL} onClick={() => descanso.sumar(-15)}>−15 s</button>
            <button type="button" aria-label={d.enMarcha ? 'Pausar descanso' : 'Iniciar descanso'} className={CONTROL} onClick={descanso.alternar}>{d.enMarcha ? <Pause size={22} fill="currentColor" aria-hidden /> : <Play size={22} fill="currentColor" aria-hidden />}</button>
            <button type="button" className={CONTROL} onClick={() => descanso.sumar(15)}>+15 s</button>
          </div>
        )}
        <Boton className="min-h-15 text-lg" onClick={alSeguir}>{terminado ? 'Seguir' : 'Saltar descanso'}</Boton>
        <button type="button" className="flex min-h-11 items-center justify-center gap-2 text-[15px] font-semibold" onClick={(e) => { if (e.detail < 2) setEligiendo(true) }}><Bell size={18} aria-hidden />{sonido ? `Sonido: ${sonidoAlarma}` : 'Sonido apagado'}</button>
      </div>
      {eligiendo && <Hoja titulo="Sonido de la alarma" alCerrar={() => { callar(); setEligiendo(false) }}><ElegirSonido elegido={sonidoAlarma} />{!sonido && <p className="text-sm text-gris">El sonido está apagado. Actívalo en Ajustes.</p>}</Hoja>}
    </div>
  )
}
