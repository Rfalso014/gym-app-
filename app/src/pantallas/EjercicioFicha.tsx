import { useLiveQuery } from 'dexie-react-hooks'
import { CirclePlay, ImagePlus, Pencil, Trash2 } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { PanelAnimacion } from '../componentes/Animacion'
import { BotonFoto } from '../componentes/BotonFoto'
import { MapaMuscular } from '../componentes/MapaMuscular'
import { avisar, confirmar } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { BotonIcono, Titulo } from '../componentes/ui'
import { bd, nuevoId } from '../datos/bd'
import { useEjercicios, useImagen } from '../datos/usar'
import { animacionDe } from '../dominio/catalogo'
import { mejorSerie, porSesion, textoSerie } from '../dominio/entrenos'
import { cuando } from '../dominio/fechas'
import { usePasosExternos } from '../nativo/animaciones'
import { enAndroid } from '../nativo/telefono'

export function EjercicioFicha() {
  const { id = '' } = useParams()
  const navegar = useNavigate()
  const { ver, propios } = useEjercicios()
  const e = ver(id)
  const foto = useLiveQuery(() => bd.fotos.where('ejercicioId').equals(id).first(), [id])
  const url = useImagen(foto?.imagen)
  const series = useLiveQuery(() => bd.series.where('ejercicioId').equals(id).filter((s) => s.hecha).toArray(), [id]) ?? []
  const mejor = mejorSerie(series, e.tipo)
  const codigo = animacionDe(id)
  // Los ejercicios que vienen de ExerciseDB no traen texto: se descarga del servicio, que está en inglés
  const externos = usePasosExternos(e.instrucciones.length ? undefined : codigo).dato
  const pasos = e.instrucciones.length ? e.instrucciones : externos ?? []

  // Una sola foto por ejercicio: la nueva sustituye a la anterior
  const ponerFoto = (imagen: Blob) => bd.transaction('rw', bd.fotos, async () => {
    await bd.fotos.where('ejercicioId').equals(id).delete()
    await bd.fotos.add({ id: nuevoId(), tipo: 'ejercicio', ejercicioId: id, fecha: Date.now(), imagen })
  })
  async function quitarFoto() {
    if (await confirmar({ titulo: '¿Quitar la foto?', boton: 'Quitar', peligro: true })) { await bd.fotos.where('ejercicioId').equals(id).delete(); avisar('Foto quitada') }
  }

  return (
    <Pantalla titulo={e.nombre} subtitulo={e.equipo} volver acciones={propios.has(id) && <BotonIcono etiqueta="Editar ejercicio" className="-mr-3" onClick={() => void navegar(`/ejercicios/${id}/editar`)}><Pencil size={22} aria-hidden /></BotonIcono>}>
      {url && <div className="relative"><img src={url} alt={`Tu foto de ${e.nombre}`} className="max-h-80 w-full rounded-3xl object-cover" /><BotonIcono etiqueta="Quitar foto" className="absolute top-2 right-2 bg-white" onClick={quitarFoto}><Trash2 size={20} aria-hidden /></BotonIcono></div>}
      {codigo && enAndroid && <PanelAnimacion key={codigo} ejercicio={e} />}
      <section className="rounded-3xl bg-lila p-5">
        <MapaMuscular principal={e.grupo} secundarios={e.secundarios} />
        <dl className="mt-4 flex flex-col gap-1.5 text-[15px]">
          <div className="flex items-start gap-2.5"><dt className="flex items-center gap-2 font-semibold"><i className="size-3 rounded-full bg-violeta" />Principal</dt><dd className="text-gris">{e.grupo}</dd></div>
          {e.secundarios.length > 0 && <div className="flex items-start gap-2.5"><dt className="flex items-center gap-2 font-semibold"><i className="size-3 rounded-full bg-[#9676f3]" />Ayudan</dt><dd className="text-gris">{e.secundarios.join(', ')}</dd></div>}
        </dl>
      </section>
      {pasos.length > 0 && (
        <section className="flex flex-col gap-3">
          <Titulo extra={externos && 'En inglés'}>Cómo se hace</Titulo>
          <ol lang={externos && 'en'} className="flex flex-col gap-3">
            {pasos.map((paso, i) => <li key={i} className="flex gap-3.5 leading-relaxed"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-lila text-sm font-bold text-violeta">{i + 1}</span><span className="pt-0.5">{paso}</span></li>)}
          </ol>
        </section>
      )}
      <section className="flex flex-col gap-3">
        <Titulo extra={mejor && `Mejor: ${textoSerie(mejor, e.tipo)}`}>Tus últimas veces</Titulo>
        {series.length === 0 ? <p className="rounded-[18px] bg-lila p-4.5 text-gris">Todavía no lo has hecho.</p> : (
          <ul>{porSesion(series).slice(0, 8).map((s) => <li key={s[0]!.sesionId}><button type="button" onClick={() => void navegar(`/sesiones/${s[0]!.sesionId}`)} className="flex min-h-13 w-full items-center justify-between gap-4 border-b border-linea py-2.5 text-left"><strong className="shrink-0 font-semibold">{cuando(new Date(s[0]!.fecha))}</strong><span className="text-right text-[15px] text-gris">{s.map((x) => textoSerie(x, e.tipo)).join(', ')}</span></button></li>)}</ul>
        )}
      </section>
      <div className="flex gap-2.5">
        <BotonFoto alTener={ponerFoto} className="flex-1"><ImagePlus size={20} aria-hidden />{url ? 'Cambiar foto' : 'Poner foto'}</BotonFoto>
        {e.video && <a href={e.video} target="_blank" rel="noreferrer" className="pulsable flex min-h-13 flex-1 items-center justify-center gap-2.5 rounded-[18px] bg-lila font-bold text-violeta"><CirclePlay size={20} aria-hidden />Ver video</a>}
      </div>
    </Pantalla>
  )
}
