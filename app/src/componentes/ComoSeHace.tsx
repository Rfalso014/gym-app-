import { useEjercicios } from '../datos/usar'
import { animacionDe } from '../dominio/catalogo'
import type { Ejercicio } from '../dominio/tipos'
import { enAndroid } from '../nativo/telefono'
import { PanelAnimacion } from './Animacion'
import { Explicacion } from './Explicacion'
import { MapaMuscular } from './MapaMuscular'
import { VerVideos } from './VerVideos'

/** El movimiento, la explicación y los músculos: lo que necesitas para saber si es el ejercicio que buscas. */
export function ComoSeHace({ ejercicio: e }: { ejercicio: Ejercicio }) {
  const { propios } = useEjercicios()
  const codigo = animacionDe(e.id)
  return (
    <>
      {codigo && enAndroid && <PanelAnimacion key={codigo} ejercicio={e} />}
      <VerVideos ejercicio={e} />
      <Explicacion key={e.id} ejercicio={e} propio={propios.has(e.id)} />
      <section className="flex flex-col gap-3 rounded-[22px] bg-verde p-4">
        <p className="text-[15px]"><strong className="font-semibold">{e.grupo}</strong>, {e.equipo.toLowerCase()}</p>
        <MapaMuscular principal={e.grupo} secundarios={e.secundarios} />
      </section>
    </>
  )
}
