import { useLiveQuery } from 'dexie-react-hooks'
import { CirclePlay, ImagePlus, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { PanelAnimacion } from '../componentes/Animacion'
import { BotonFoto } from '../componentes/BotonFoto'
import { Hoja } from '../componentes/Hoja'
import { MapaMuscular } from '../componentes/MapaMuscular'
import { avisar, avisarError, confirmar } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { TusRecords } from '../componentes/TusRecords'
import { Boton, BotonIcono, Titulo } from '../componentes/ui'
import { bd, nuevoId } from '../datos/bd'
import { añadirARutina } from '../datos/entrenar'
import { useEjercicios, useImagen } from '../datos/usar'
import { animacionDe } from '../dominio/catalogo'
import { porSesion, textoSerie } from '../dominio/entrenos'
import { cuando } from '../dominio/fechas'
import { usePasosExternos } from '../nativo/animaciones'
import { enAndroid } from '../nativo/telefono'

export function EjercicioFicha() {
  const { id = '' } = useParams()
  const navegar = useNavigate()
  const { ver, propios } = useEjercicios()
  const e = ver(id)
  const rutinas = useLiveQuery(() => bd.rutinas.toArray()) ?? []
  const [eligiendo, setEligiendo] = useState(false)
  const foto = useLiveQuery(() => bd.fotos.where('ejercicioId').equals(id).first(), [id])
  const url = useImagen(foto?.imagen)
  const series = useLiveQuery(() => bd.series.where('ejercicioId').equals(id).filter((s) => s.hecha).toArray(), [id]) ?? []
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
    <Pantalla titulo={e.nombre} volver pie={<Boton className="min-h-14 w-full text-lg" onClick={() => (rutinas.length ? setEligiendo(true) : void navegar('/rutinas/nueva'))}><Plus size={21} aria-hidden />{rutinas.length ? 'Añadir a una rutina' : 'Crear una rutina'}</Boton>} acciones={propios.has(id) && <BotonIcono etiqueta="Editar ejercicio" className="bg-carta" onClick={() => void navegar(`/ejercicios/${id}/editar`)}><Pencil size={22} aria-hidden /></BotonIcono>}>
      {url && <div className="relative"><img src={url} alt={`Tu foto de ${e.nombre}`} className="max-h-80 w-full rounded-[22px] object-cover" /><BotonIcono etiqueta="Quitar foto" className="absolute top-2 right-2 bg-fondo" onClick={quitarFoto}><Trash2 size={20} aria-hidden /></BotonIcono></div>}
      {codigo && enAndroid && <PanelAnimacion key={codigo} ejercicio={e} />}
      <dl className="grid grid-cols-2 gap-2 text-center">
        {[['Trabaja', e.grupo], ['Equipo', e.equipo]].map(([t, v]) => <div key={t} className="min-w-0 rounded-[18px] bg-carta px-1.5 py-3"><dt className="text-[13px] text-gris">{t}</dt><dd className="text-[15px] leading-tight font-semibold wrap-break-word">{v}</dd></div>)}
      </dl>
      <section className="flex flex-col gap-3"><Titulo>Tus récords</Titulo><TusRecords ejercicio={e} series={series} /></section>
      <section className="flex flex-col gap-4 rounded-[22px] bg-verde p-5">
        <Titulo>Músculos</Titulo>
        <MapaMuscular principal={e.grupo} secundarios={e.secundarios} />
      </section>
      {pasos.length > 0 && (
        <section className="flex flex-col gap-3">
          <Titulo extra={externos && 'En inglés'}>Cómo se hace</Titulo>
          <ol lang={externos && 'en'} className="flex flex-col gap-3">
            {pasos.map((paso, i) => <li key={i} className="flex gap-3.5 leading-relaxed"><strong className="w-5 shrink-0 text-xl font-semibold text-acento">{i + 1}</strong><span className="pt-0.5">{paso}</span></li>)}
          </ol>
        </section>
      )}
      <section className="flex flex-col gap-3">
        <Titulo>Tus últimas veces</Titulo>
        {series.length === 0 ? <p className="rounded-[18px] bg-carta p-4.5 text-gris">Todavía no lo has hecho.</p> : (
          <ul>{porSesion(series).slice(0, 8).map((s) => <li key={s[0]!.sesionId}><button type="button" onClick={() => void navegar(`/sesiones/${s[0]!.sesionId}`)} className="flex min-h-13 w-full items-center justify-between gap-4 border-b border-pista py-2.5 text-left"><strong className="shrink-0 font-semibold">{cuando(new Date(s[0]!.fecha))}</strong><span className="text-right text-[15px] text-gris">{s.map((x) => textoSerie(x, e.tipo)).join(', ')}</span></button></li>)}</ul>
        )}
      </section>
      <div className="flex gap-2.5">
        <BotonFoto alTener={ponerFoto} className="flex-1"><ImagePlus size={20} aria-hidden />{url ? 'Cambiar foto' : 'Poner foto'}</BotonFoto>
        {e.video && <a href={e.video} target="_blank" rel="noreferrer" className="pulsable flex min-h-13 flex-1 items-center justify-center gap-2.5 rounded-[18px] bg-carta font-semibold"><CirclePlay size={20} aria-hidden />Ver video</a>}
      </div>
      {eligiendo && (
        <Hoja titulo="¿A qué rutina?" alCerrar={() => setEligiendo(false)}>
          {rutinas.map((r) => <Boton key={r.id} estilo="suave" className="shrink-0" onClick={() => añadirARutina(r.id, e).then((si) => { avisar(si ? `Añadido a «${r.nombre}»` : 'Ya está en esa rutina'); setEligiendo(false) }, avisarError)}>{r.nombre}</Boton>)}
          <Boton estilo="borde" onClick={() => void navegar('/rutinas/nueva')}><Plus size={20} aria-hidden />Crear otra rutina</Boton>
        </Hoja>
      )}
    </Pantalla>
  )
}
