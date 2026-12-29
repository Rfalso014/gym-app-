import { usePasosExternos } from '../nativo/animaciones'
import { enAndroid } from '../nativo/telefono'
import { animacionDe } from '../dominio/catalogo'
import type { Ejercicio } from '../dominio/tipos'
import { PanelAnimacion } from './Animacion'
import { MapaMuscular } from './MapaMuscular'
import { Titulo } from './ui'

/** Los pasos del ejercicio. Los de ExerciseDB se descargan del servicio, que está en inglés. */
export function Pasos({ ejercicio: e }: { ejercicio: Ejercicio }) {
  const externos = usePasosExternos(e.instrucciones.length ? undefined : animacionDe(e.id)).dato
  const pasos = e.instrucciones.length ? e.instrucciones : externos ?? []
  if (!pasos.length) return null
  return (
    <section className="flex flex-col gap-3">
      <Titulo extra={externos && 'En inglés'}>Cómo se hace</Titulo>
      <ol lang={externos && 'en'} className="flex flex-col gap-3">
        {pasos.map((paso, i) => <li key={i} className="flex gap-3.5 leading-relaxed"><strong className="w-5 shrink-0 text-xl font-semibold text-acento">{i + 1}</strong><span className="pt-0.5">{paso}</span></li>)}
      </ol>
    </section>
  )
}

/** El movimiento, los músculos y los pasos: lo que necesitas para saber si es el ejercicio que buscas. */
export function ComoSeHace({ ejercicio: e }: { ejercicio: Ejercicio }) {
  const codigo = animacionDe(e.id)
  return (
    <>
      {codigo && enAndroid && <PanelAnimacion key={codigo} ejercicio={e} />}
      <section className="flex flex-col gap-3 rounded-[22px] bg-verde p-4">
        <p className="text-[15px]"><strong className="font-semibold">{e.grupo}</strong>, {e.equipo.toLowerCase()}</p>
        <MapaMuscular principal={e.grupo} secundarios={e.secundarios} />
      </section>
      <Pasos ejercicio={e} />
    </>
  )
}
