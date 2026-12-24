import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowLeft, Check, ChevronDown, Dumbbell, EllipsisVertical, Info, Plus, Timer } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Contador } from '../componentes/Contador'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { Barra } from '../componentes/Grafica'
import { Hoja } from '../componentes/Hoja'
import { ImagenEjercicio, ListaEjercicios } from '../componentes/ListaEjercicios'
import { FiguraMuscular, textoMusculos } from '../componentes/MapaMuscular'
import { avisar, avisarError, confirmar } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { PantallaDescanso } from '../componentes/PantallaDescanso'
import { Boton, BotonIcono, Fichas, Titulo } from '../componentes/ui'
import { bd } from '../datos/bd'
import { añadirEjercicio, añadirSerie, borrarSesion, cambiarEnSesion, completarSerie, quitarEjercicio, quitarSerie, sesionActiva, terminar, ultimaVez } from '../datos/entrenar'
import { useAjustes, useEjercicios } from '../datos/usar'
import { discosPorLado, textoSerie } from '../dominio/entrenos'
import { cuando } from '../dominio/fechas'
import { num, reloj } from '../dominio/numeros'
import type { Serie, Sesion } from '../dominio/tipos'
import { descanso, useDescanso } from '../estado/descanso'
import { useVolver } from '../nativo/botonAtras'
import { pantallaEncendida } from '../nativo/telefono'

export function Entrenar() {
  const navegar = useNavigate()
  const { pantallaEncendida: encendida } = useAjustes()
  const activa = useLiveQuery(async () => {
    const sesion = await sesionActiva()
    return sesion ? { sesion, series: (await bd.series.where('sesionId').equals(sesion.id).toArray()).sort((a, b) => a.numero - b.numero) } : null
  })
  useEffect(() => { pantallaEncendida(encendida); return () => pantallaEncendida(false) }, [encendida])

  if (activa === undefined) return null
  if (activa === null) {
    return (
      <Pantalla titulo="Entrenar" volver>
        <EstadoVacio Icono={Dumbbell} titulo="No hay ningún entrenamiento en curso" texto="Elige una rutina para empezar."><Boton onClick={() => void navegar('/rutinas', { replace: true })}>Ver rutinas</Boton></EstadoVacio>
      </Pantalla>
    )
  }
  return <EnCurso sesion={activa.sesion} series={activa.series} />
}

function EnCurso({ sesion, series }: { sesion: Sesion; series: Serie[] }) {
  const navegar = useNavigate()
  const volver = useVolver()
  const { ver } = useEjercicios()
  const { barra, descanso: descansoNormal } = useAjustes()
  const reposo = useDescanso()
  const deEjercicio = (id: string) => series.filter((s) => s.ejercicioId === id)
  const acabado = (id: string) => deEjercicio(id).every((s) => s.hecha)
  // Al entrar, se abre el primer ejercicio que tenga algo pendiente
  const [elegido, setElegido] = useState(() => sesion.ejercicios.find((e) => !acabado(e.ejercicioId))?.ejercicioId)
  const [serieElegida, setSerieElegida] = useState<string>()
  const [panel, setPanel] = useState<'añadir' | 'opciones' | 'lista'>()
  const [descansando, setDescansando] = useState(reposo.enMarcha) // pantalla de descanso a la vista

  const indice = Math.max(0, sesion.ejercicios.findIndex((e) => e.ejercicioId === elegido))
  const e = sesion.ejercicios[indice]
  const ejercicio = e && ver(e.ejercicioId)
  const suyas = e ? deEjercicio(e.ejercicioId) : []
  const pendiente = suyas.find((s) => !s.hecha)
  const actual = suyas.find((s) => s.id === serieElegida) ?? pendiente ?? suyas.at(-1)
  const antes = useLiveQuery(() => (e ? ultimaVez(e.ejercicioId, sesion.inicio, sesion.id) : []), [e?.ejercicioId, sesion.id]) ?? []
  const siguiente = sesion.ejercicios.find((x, i) => i !== indice && !acabado(x.ejercicioId))
  const hechas = series.filter((s) => s.hecha).length
  const proxima = pendiente ?? (siguiente && deEjercicio(siguiente.ejercicioId).find((s) => !s.hecha))

  // Cada ejercicio trae su propio descanso; si ya hay uno contando, no se interrumpe
  const segundos = e?.descanso ?? descansoNormal
  useEffect(() => { descanso.preparar(segundos) }, [e?.ejercicioId])

  const abrir = (id: string) => { setElegido(id); setSerieElegida(undefined); setPanel(undefined) }
  const cambiar = (c: Partial<Serie>) => { if (actual) void bd.series.update(actual.id, c).catch(avisarError) }

  async function completar() {
    if (!actual || !e) return
    await completarSerie(actual, true)
    setSerieElegida(undefined)
    const luego = suyas.find((s) => !s.hecha && s.id !== actual.id) ?? (siguiente && deEjercicio(siguiente.ejercicioId).find((s) => !s.hecha))
    if (luego) {
      descanso.empezar(e.descanso, `${ver(luego.ejercicioId).nombre}, serie ${luego.numero}`)
      setDescansando(e.descanso > 0)
    } else descanso.quitar()
  }

  /** Fin del descanso: apaga la alarma y, si este ejercicio ya está, pasa al siguiente. */
  function seguir() {
    descanso.quitar()
    setDescansando(false)
    if (!pendiente && siguiente) abrir(siguiente.ejercicioId)
  }

  async function acabar() {
    setPanel(undefined)
    const faltan = series.length - hechas
    if (!hechas) {
      if (!(await confirmar({ titulo: '¿Salir sin guardar?', texto: 'No has completado ninguna serie, así que este entrenamiento no se guardará.', boton: 'Salir', peligro: true }))) return
      await borrarSesion(sesion.id)
      descanso.quitar()
      return void navegar('/', { replace: true })
    }
    if (faltan && !(await confirmar({ titulo: '¿Terminar ya?', texto: faltan === 1 ? 'Te queda 1 serie sin completar. No se guardará.' : `Te quedan ${faltan} series sin completar. No se guardarán.`, boton: 'Terminar' }))) return
    try {
      await terminar(sesion.id)
      descanso.quitar()
      void navegar(`/sesiones/${sesion.id}`, { replace: true, state: { recien: true } })
    } catch (error) { avisarError(error) }
  }

  if (descansando) {
    const x = proxima && ver(proxima.ejercicioId)
    return <PantallaDescanso alSeguir={seguir} alVolver={() => setDescansando(false)} despues={x && { titulo: `${x.nombre}, serie ${proxima.numero}`, texto: textoSerie(proxima, x.tipo) }} />
  }

  const discos = actual && ejercicio?.equipo === 'Barra' ? discosPorLado(actual.peso, barra) : undefined
  const textoDiscos = discos === undefined || !actual?.peso ? undefined : discos === null ? `No se puede montar con la barra de ${num(barra)} kg` : discos.length ? `Pon ${discos.map((x) => num(x, 2)).join(' + ')} kg por lado` : 'Solo la barra'
  const GRANDE = 'min-h-16 w-full text-lg'

  return (
    <Pantalla titulo=""
      cabecera={
        <>
          <BotonIcono etiqueta="Volver" className="bg-carta" onClick={() => void volver()}><ArrowLeft size={23} aria-hidden /></BotonIcono>
          <button type="button" className="flex min-h-12 min-w-0 flex-1 flex-col justify-center gap-1.5 text-left" onClick={() => setPanel('lista')}>
            <span className="flex items-center gap-1 text-[15px] font-semibold">{e ? `Ejercicio ${indice + 1} de ${sesion.ejercicios.length}` : sesion.nombre}<ChevronDown size={17} aria-hidden /></span>
            <Barra parte={series.length ? hechas / series.length : 0} nombre={`${hechas} de ${series.length} series`} />
          </button>
          {e && <BotonIcono etiqueta="Opciones del ejercicio" className="bg-carta" onClick={() => setPanel('opciones')}><EllipsisVertical size={22} aria-hidden /></BotonIcono>}
        </>
      }
      pie={actual && (!actual.hecha ? <Boton className={GRANDE} onClick={() => completar().catch(avisarError)}><Check size={24} strokeWidth={2.6} aria-hidden />Serie {actual.numero} hecha</Boton>
        : pendiente ? <Boton estilo="suave" className={GRANDE} onClick={() => setSerieElegida(undefined)}>Ir a la serie {pendiente.numero}</Boton>
        : siguiente ? <Boton className={GRANDE} onClick={() => abrir(siguiente.ejercicioId)}>Seguir con {ver(siguiente.ejercicioId).nombre.toLowerCase()}</Boton>
        : <Boton className={GRANDE} onClick={acabar}>Terminar entrenamiento</Boton>)}
    >
      {reposo.enMarcha && <button type="button" onClick={() => setDescansando(true)} className="pulsable flex min-h-13 items-center gap-3 rounded-[18px] bg-melocoton px-4 font-semibold"><Timer size={21} aria-hidden /><span className="flex-1 text-left">Descansando</span><span className="tabular-nums">{reloj(reposo.quedan)}</span></button>}

      {e && ejercicio ? (
        <>
          {/* key: al cambiar de ejercicio, la tarjeta entra de nuevo */}
          <section key={e.ejercicioId} className="flex gap-2 rounded-[22px] bg-verde p-4">
            <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
              <h1 className="text-2xl leading-tight font-semibold wrap-break-word">{ejercicio.nombre}</h1>
              <p className="text-sm">{textoMusculos({ principal: ejercicio.grupo, secundarios: ejercicio.secundarios })}</p>
              <ImagenEjercicio mueve soloReal ejercicio={ejercicio} className="h-32 w-full bg-white" />
              <p className="mt-auto text-sm font-medium">{antes.length ? `${cuando(new Date(antes[0]!.fecha))}: ${antes.map((s) => textoSerie(s, ejercicio.tipo)).slice(0, 3).join(', ')}` : 'Primera vez'}</p>
              <button type="button" aria-label={`Ver cómo se hace ${ejercicio.nombre}`} onClick={() => void navegar(`/ejercicios/${ejercicio.id}`)} className="pulsable flex min-h-11 items-center gap-2 rounded-full bg-fondo px-4 text-[15px] font-semibold"><Info size={18} aria-hidden />Cómo se hace</button>
            </div>
            <FiguraMuscular principal={ejercicio.grupo} secundarios={ejercicio.secundarios} className="h-54 shrink-0" />
          </section>

          <div role="group" aria-label="Series" className="sin-barra -mx-5 flex gap-2 overflow-x-auto px-5">
            {suyas.map((s) => {
              const si = s.id === actual?.id
              return (
                <button key={s.id} type="button" aria-pressed={si} aria-label={`Serie ${s.numero}, ${s.hecha ? `hecha: ${textoSerie(s, ejercicio.tipo)}` : 'pendiente'}`} onClick={() => setSerieElegida(s.id)} className={`pulsable flex h-15 min-w-17 flex-1 flex-col items-center justify-center rounded-2xl px-2 text-[13px] ${s.hecha ? 'bg-acento text-sobre' : si ? 'bg-melocoton' : 'bg-carta'} ${si && s.hecha ? 'ring-3 ring-musculo ring-inset' : ''}`}>
                  <span className="grid h-6 place-items-center text-base font-semibold">{s.hecha ? <Check size={18} strokeWidth={3} aria-hidden /> : s.numero}</span>
                  <span className="whitespace-nowrap">{s.hecha ? (ejercicio.tipo === 'tiempo' ? `${s.reps} s` : s.peso ? `${num(s.peso, 2)}×${s.reps}` : `${s.reps} rep.`) : si ? 'Ahora' : ejercicio.tipo === 'tiempo' ? `${s.objetivo} s` : `${s.objetivo} rep.`}</span>
                </button>
              )
            })}
            <button type="button" aria-label="Añadir serie" onClick={() => añadirSerie(sesion, e.ejercicioId).catch(avisarError)} className="pulsable grid h-15 w-12 shrink-0 place-items-center rounded-2xl border-2 border-dashed border-pista"><Plus size={20} aria-hidden /></button>
          </div>

          {actual && (
            <div className="flex flex-col gap-2.5">
              <div className="flex gap-3">
                <Contador etiqueta={ejercicio.tipo === 'peso' ? 'kilos' : 'kilos de más'} valor={actual.peso} paso={2.5} maximo={1000} alCambiar={(peso) => cambiar({ peso })} />
                <Contador etiqueta={ejercicio.tipo === 'tiempo' ? 'segundos' : 'repeticiones'} valor={actual.reps} paso={ejercicio.tipo === 'tiempo' ? 5 : 1} maximo={3600} entero alCambiar={(reps) => cambiar({ reps })} />
              </div>
              {textoDiscos && <p className="text-center text-[15px] text-gris">{textoDiscos}</p>}
            </div>
          )}

          <label className="flex flex-col gap-2 font-semibold">Notas
            {/* key: al cambiar de ejercicio, el campo se crea de nuevo con su propia nota */}
            <textarea key={e.ejercicioId} defaultValue={e.nota} rows={2} maxLength={500} placeholder="Cómo te sentiste, ajustes de la máquina…" onChange={(x) => void cambiarEnSesion(sesion.id, e.ejercicioId, { nota: x.target.value }).catch(avisarError)} className="rounded-[18px] bg-carta p-4 text-base font-normal placeholder:text-gris" />
          </label>
        </>
      ) : (
        <>
          <h1 className="text-[28px] font-semibold">{sesion.nombre}</h1>
          <EstadoVacio Icono={Dumbbell} titulo="Elige qué vas a hacer" texto="Añade el primer ejercicio y empieza a anotar series."><Boton onClick={() => setPanel('añadir')}><Plus size={20} aria-hidden />Añadir ejercicio</Boton></EstadoVacio>
        </>
      )}

      {panel === 'lista' && (
        <Hoja titulo={sesion.nombre} alCerrar={() => setPanel(undefined)} pie={<Boton className="w-full" onClick={acabar}>Terminar entrenamiento</Boton>}>
          {sesion.ejercicios.length > 0 && (
            <ul className="flex flex-col gap-2">
              {sesion.ejercicios.map((x) => {
                const s = deEjercicio(x.ejercicioId)
                const si = x.ejercicioId === e?.ejercicioId
                return (
                  <li key={x.ejercicioId}><button type="button" aria-current={si ? 'step' : undefined} onClick={() => abrir(x.ejercicioId)} className={`pulsable flex min-h-15 w-full items-center gap-3 rounded-[18px] px-4 py-2 text-left ${si ? 'bg-verde' : 'bg-carta'}`}>
                    <span className="min-w-0 flex-1"><strong className="block font-semibold">{ver(x.ejercicioId).nombre}</strong><span className="text-sm text-gris">{s.filter((y) => y.hecha).length} de {s.length} series</span></span>
                    {acabado(x.ejercicioId) && <Check size={21} strokeWidth={3} aria-label="Hecho" />}
                  </button></li>
                )
              })}
            </ul>
          )}
          <Boton estilo="borde" onClick={() => setPanel('añadir')}><Plus size={20} aria-hidden />Añadir ejercicio</Boton>
        </Hoja>
      )}
      {panel === 'añadir' && (
        <Hoja titulo="Añadir ejercicio" alCerrar={() => setPanel(undefined)}>
          <ListaEjercicios añadir alElegir={(x) => {
            if (sesion.ejercicios.some((y) => y.ejercicioId === x.id)) return avisar('Ya está en este entrenamiento')
            añadirEjercicio(sesion.id, x.id).then(() => abrir(x.id), avisarError)
          }} />
        </Hoja>
      )}
      {panel === 'opciones' && e && ejercicio && (
        <Hoja titulo={ejercicio.nombre} alCerrar={() => setPanel(undefined)}>
          <div className="flex flex-col gap-2"><h3 className="text-[15px] font-semibold">Descanso entre series</h3><Fichas etiqueta="Descanso entre series" opciones={[30, 60, 90, 120, 180].map((s) => ({ valor: s, texto: `${s} s` }))} elegidas={[e.descanso]} alElegir={(s) => { descanso.preparar(s); void cambiarEnSesion(sesion.id, e.ejercicioId, { descanso: s }).catch(avisarError) }} /></div>
          {actual?.hecha && <Boton estilo="suave" onClick={() => completarSerie(actual, false).then(() => { setPanel(undefined); setSerieElegida(actual.id) }, avisarError)}>Marcar la serie {actual.numero} como no hecha</Boton>}
          {suyas.length > 1 && actual && <Boton estilo="suave" onClick={() => quitarSerie(actual).then(() => { setPanel(undefined); setSerieElegida(undefined) }, avisarError)}>Quitar la serie {actual.numero}</Boton>}
          <Boton estilo="peligro" onClick={async () => {
            setPanel(undefined)
            if (suyas.some((s) => s.hecha) && !(await confirmar({ titulo: `¿Quitar ${ejercicio.nombre.toLowerCase()}?`, texto: 'Se pierden las series que ya hiciste.', boton: 'Quitar', peligro: true }))) return
            await quitarEjercicio(sesion.id, e.ejercicioId).catch(avisarError)
          }}>Quitar de este entrenamiento</Boton>
          <Titulo>Todo el entrenamiento</Titulo>
          <Boton onClick={acabar}>Terminar entrenamiento</Boton>
          <Boton estilo="peligro" onClick={async () => {
            setPanel(undefined)
            if (!(await confirmar({ titulo: '¿Descartar el entrenamiento?', texto: 'Se borran todas sus series. No se puede deshacer.', boton: 'Descartar', peligro: true }))) return
            await borrarSesion(sesion.id)
            descanso.quitar()
            void navegar('/', { replace: true })
          }}>Descartar entrenamiento</Boton>
        </Hoja>
      )}
    </Pantalla>
  )
}
