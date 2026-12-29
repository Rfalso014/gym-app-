import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowLeft, Check, ChevronDown, CirclePlay, Dumbbell, EllipsisVertical, NotebookPen, Plus, Timer, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { ComoSeHace } from '../componentes/ComoSeHace'
import { ElegirEjercicio } from '../componentes/ElegirEjercicio'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { Barra } from '../componentes/Grafica'
import { Hoja } from '../componentes/Hoja'
import { HojaEjercicios, HojaOpciones, HojaSaltar } from '../componentes/HojasEntreno'
import { ImagenEjercicio } from '../componentes/ListaEjercicios'
import { textoMusculos } from '../componentes/MapaMuscular'
import { avisar, avisarError, confirmar } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { PantallaDescanso } from '../componentes/PantallaDescanso'
import { PesoYReps } from '../componentes/PesoYReps'
import { SerieAbierta } from '../componentes/SerieAbierta'
import { TarjetaLogro } from '../componentes/TarjetaLogro'
import { TiraSeries } from '../componentes/TiraSeries'
import { TusRecords } from '../componentes/TusRecords'
import { Boton, BotonIcono } from '../componentes/ui'
import { bd } from '../datos/bd'
import { añadirEjercicio, añadirSerie, borrarSesion, cambiarEnSesion, cambiarPeso, completarSerie, dejarParaDespues, quitarEjercicio, quitarSerie, saltarEjercicio, saltarSerie, sesionActiva, terminar, ultimaVez } from '../datos/entrenar'
import { useAjustes, useEjercicios } from '../datos/usar'
import { comparar, textoSerie } from '../dominio/entrenos'
import { reloj } from '../dominio/numeros'
import { logroDe } from '../dominio/records'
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
  const falta = (s: Serie) => !s.hecha && !s.saltada
  const acabado = (id: string) => !deEjercicio(id).some(falta)
  // Al entrar, se abre el primer ejercicio que tenga algo pendiente
  const [elegido, setElegido] = useState(() => sesion.ejercicios.find((e) => !acabado(e.ejercicioId))?.ejercicioId)
  const [serieElegida, setSerieElegida] = useState<string>()
  const [panel, setPanel] = useState<'añadir' | 'opciones' | 'lista' | 'saltar' | 'como' | 'nota' | 'records'>()
  const [descansando, setDescansando] = useState(reposo.enMarcha) // pantalla de descanso a la vista

  const indice = Math.max(0, sesion.ejercicios.findIndex((e) => e.ejercicioId === elegido))
  const e = sesion.ejercicios[indice]
  const ejercicio = e && ver(e.ejercicioId)
  const suyas = e ? deEjercicio(e.ejercicioId) : []
  const pendiente = suyas.find(falta)
  const actual = suyas.find((s) => s.id === serieElegida) ?? pendiente ?? suyas.at(-1)
  const antes = useLiveQuery(() => (e ? ultimaVez(e.ejercicioId, sesion.inicio, sesion.id) : []), [e?.ejercicioId, sesion.id]) ?? []
  // Todas las veces que hiciste este ejercicio: con ellas se sabe si una serie es récord
  const historia = useLiveQuery(() => (e ? bd.series.where('ejercicioId').equals(e.ejercicioId).toArray() : []), [e?.ejercicioId]) ?? []
  const logro = (s: Serie) => ejercicio && logroDe(s, historia, ejercicio.tipo)
  const [ultima, setUltima] = useState<string>() // la serie que acabas de completar
  // El que viene después; si no queda ninguno, los que dejaste atrás
  const siguiente = [...sesion.ejercicios.slice(indice + 1), ...sesion.ejercicios.slice(0, indice)].find((x) => !acabado(x.ejercicioId))
  const hechas = series.filter((s) => s.hecha).length
  const proxima = pendiente ?? (siguiente && deEjercicio(siguiente.ejercicioId).find(falta))
  const cuentan = series.filter((s) => !s.saltada).length // las saltadas no son parte del entreno de hoy

  // Cada ejercicio trae su propio descanso; si ya hay uno contando, no se interrumpe
  const segundos = e?.descanso ?? descansoNormal
  useEffect(() => { descanso.preparar(segundos) }, [e?.ejercicioId])

  const abrir = (id: string) => { setElegido(id); setSerieElegida(undefined); setPanel(undefined) }

  async function completar() {
    if (!actual || !e) return
    await completarSerie(actual, true)
    setSerieElegida(undefined)
    setUltima(actual.id)
    const luego = suyas.find((s) => falta(s) && s.id !== actual.id) ?? (siguiente && deEjercicio(siguiente.ejercicioId).find(falta))
    if (luego) {
      descanso.empezar(e.descanso, `${ver(luego.ejercicioId).nombre}, serie ${luego.numero}`)
      setDescansando(e.descanso > 0)
    } else descanso.quitar()
  }

  async function saltar() {
    if (!actual) return
    await saltarSerie(actual)
    setSerieElegida(undefined)
    avisar(`Serie ${actual.numero} saltada. Tócala si cambias de idea.`)
    if (!suyas.some((s) => falta(s) && s.id !== actual.id) && siguiente) abrir(siguiente.ejercicioId)
  }

  /** «Más tarde» lo pasa al final; «hoy no» salta sus series. En los dos casos se sigue con el siguiente. */
  async function dejarEjercicio(masTarde: boolean) {
    if (!e) return
    await (masTarde ? dejarParaDespues(sesion.id, e.ejercicioId) : saltarEjercicio(sesion.id, e.ejercicioId))
    if (siguiente) abrir(siguiente.ejercicioId)
    else setPanel(undefined)
  }

  /** Fin del descanso: apaga la alarma y, si este ejercicio ya está, pasa al siguiente. */
  function seguir() {
    descanso.quitar()
    setDescansando(false)
    if (!pendiente && siguiente) abrir(siguiente.ejercicioId)
  }

  async function acabar() {
    setPanel(undefined)
    const faltan = series.filter(falta).length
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

  async function descartar() {
    setPanel(undefined)
    if (!(await confirmar({ titulo: '¿Descartar el entrenamiento?', texto: 'Se borran todas sus series. No se puede deshacer.', boton: 'Descartar', peligro: true }))) return
    await borrarSesion(sesion.id)
    descanso.quitar()
    void navegar('/', { replace: true })
  }

  async function quitar() {
    if (!e || !ejercicio) return
    setPanel(undefined)
    if (suyas.some((s) => s.hecha) && !(await confirmar({ titulo: `¿Quitar ${ejercicio.nombre.toLowerCase()}?`, texto: 'Se pierden las series que ya hiciste.', boton: 'Quitar', peligro: true }))) return
    await quitarEjercicio(sesion.id, e.ejercicioId).catch(avisarError)
  }

  if (descansando) {
    const x = proxima && ver(proxima.ejercicioId)
    const hecha = suyas.find((s) => s.id === ultima)
    const bien = hecha && logro(hecha)
    const vezAntes = hecha && antes[hecha.numero - 1]
    return <PantallaDescanso alSeguir={seguir} alVolver={() => setDescansando(false)} despues={x && `${x.nombre}, serie ${proxima.numero}`}
      ajuste={x && <PesoYReps compacto fondo="bg-carta" ejercicio={x} valor={proxima} alPeso={(peso, corporal) => void cambiarPeso(proxima, peso, corporal).catch(avisarError)} alReps={(reps) => void bd.series.update(proxima.id, { reps }).catch(avisarError)} />}>
      {ejercicio && bien ? <TarjetaLogro logro={bien} ejercicio={ejercicio} className="ring-2 ring-[#f79a35]" />
        : ejercicio && vezAntes && comparar(hecha, vezAntes) > 0 && <p className="rounded-[20px] bg-fondo px-4 py-3"><strong className="font-semibold">Mejor que la última vez.</strong> Esta serie fue de {textoSerie(vezAntes, ejercicio.tipo)}</p>}
    </PantallaDescanso>
  }

  const cerrar = () => setPanel(undefined)
  const GRANDE = 'min-h-16 w-full text-lg'
  const haciendo = actual && !actual.hecha && (!actual.saltada || actual.id === serieElegida)
  const MENOR = 'pulsable min-h-11 rounded-[16px] text-[15px] font-semibold text-gris'
  const ATAJOS = [['como', 'Cómo se hace', CirclePlay], ['records', 'Récords', Trophy], ['nota', e?.nota ? 'Ver nota' : 'Nota', NotebookPen]] as const

  return (
    <Pantalla titulo=""
      cabecera={
        <>
          <BotonIcono etiqueta="Volver" className="bg-carta" onClick={() => void volver()}><ArrowLeft size={23} aria-hidden /></BotonIcono>
          <button type="button" className="flex min-h-12 min-w-0 flex-1 flex-col justify-center gap-1.5 text-left" onClick={() => setPanel('lista')}>
            <span className="flex items-center gap-1 text-[15px] font-semibold">{e ? `Ejercicio ${indice + 1} de ${sesion.ejercicios.length}` : sesion.nombre}<ChevronDown size={17} aria-hidden /></span>
            <Barra parte={cuentan ? hechas / cuentan : 0} nombre={`${hechas} de ${cuentan} series`} />
          </button>
          {e && <BotonIcono etiqueta="Opciones del ejercicio" className="bg-carta" onClick={() => setPanel('opciones')}><EllipsisVertical size={22} aria-hidden /></BotonIcono>}
        </>
      }
      pie={actual && (haciendo ? (
        <div className="flex flex-col gap-1.5">
          <Boton className={GRANDE} onClick={() => completar().catch(avisarError)}><Check size={24} strokeWidth={2.6} aria-hidden />Serie {actual.numero} hecha</Boton>
          <div className="-mb-2 grid grid-cols-2 gap-2">
            {actual.saltada ? <span /> : <button type="button" className={MENOR} onClick={() => saltar().catch(avisarError)}>Saltar serie</button>}
            {pendiente && <button type="button" className={MENOR} onClick={() => (siguiente ? setPanel('saltar') : void dejarEjercicio(false).catch(avisarError))}>Saltar ejercicio</button>}
          </div>
        </div>
      )
        : pendiente ? <Boton estilo="suave" className={GRANDE} onClick={() => setSerieElegida(undefined)}>Ir a la serie {pendiente.numero}</Boton>
        : siguiente ? <Boton className={GRANDE} onClick={() => abrir(siguiente.ejercicioId)}>Seguir con {ver(siguiente.ejercicioId).nombre.toLowerCase()}</Boton>
        : <Boton className={GRANDE} onClick={acabar}>Terminar entrenamiento</Boton>)}
    >
      {e && ejercicio ? (
        <div className="flex flex-col gap-2.5">
          {reposo.enMarcha && <button type="button" onClick={() => setDescansando(true)} className="pulsable flex min-h-12 items-center gap-3 rounded-[18px] bg-azul px-4 font-semibold"><Timer size={21} aria-hidden /><span className="flex-1 text-left">Descansando</span><span className="tabular-nums">{reloj(reposo.quedan)}</span></button>}

          {/* key: al cambiar de ejercicio, la tarjeta entra de nuevo */}
          <section key={e.ejercicioId} className="salta flex items-center gap-3.5 rounded-[26px] bg-verde p-2.5">
            <button type="button" aria-label={`Ver cómo se hace ${ejercicio.nombre}`} onClick={() => setPanel('como')} className="pulsable shrink-0"><ImagenEjercicio mueve ejercicio={ejercicio} className="size-28 rounded-[18px]" /></button>
            <div className="min-w-0 flex-1">
              <h1 className="line-clamp-3 text-[23px] leading-[1.12] font-semibold wrap-break-word">{ejercicio.nombre}</h1>
              <p className="mt-1 text-[15px] leading-snug">{textoMusculos({ principal: ejercicio.grupo, secundarios: ejercicio.secundarios })}</p>
            </div>
          </section>

          <TiraSeries series={suyas} ejercicio={ejercicio} abierta={actual?.id} logro={logro} alAbrir={setSerieElegida} alAñadir={() => void añadirSerie(sesion, e.ejercicioId).catch(avisarError)} />
          {actual && <SerieAbierta key={actual.id} serie={actual} total={suyas.length} ejercicio={ejercicio} antes={antes[actual.numero - 1]} barra={barra} logro={logro(actual)} />}

          <div className="grid grid-cols-3 gap-2">
            {ATAJOS.map(([cual, texto, Icono]) => <button key={cual} type="button" onClick={() => setPanel(cual)} className="pulsable flex min-h-13 min-w-0 flex-col items-center justify-center gap-1 rounded-[18px] bg-carta text-sm font-semibold"><Icono size={20} aria-hidden />{texto}</button>)}
          </div>
          {siguiente && <button type="button" onClick={() => abrir(siguiente.ejercicioId)} className="pulsable flex min-h-11 items-center gap-1.5 px-1.5 text-left text-[15px]"><span className="text-gris">Después:</span><strong className="min-w-0 flex-1 truncate font-semibold">{ver(siguiente.ejercicioId).nombre}</strong></button>}
        </div>
      ) : (
        <>
          <h1 className="text-[28px] font-semibold">{sesion.nombre}</h1>
          <EstadoVacio Icono={Dumbbell} titulo="Elige qué vas a hacer" texto="Añade el primer ejercicio y empieza a anotar series."><Boton onClick={() => setPanel('añadir')}><Plus size={20} aria-hidden />Añadir ejercicio</Boton></EstadoVacio>
        </>
      )}

      {panel === 'lista' && <HojaEjercicios sesion={sesion} series={series} actual={e?.ejercicioId} ver={ver} alAbrir={abrir} alAñadir={() => setPanel('añadir')} alTerminar={acabar} alCerrar={cerrar} />}
      {panel === 'añadir' && <ElegirEjercicio elegidos={sesion.ejercicios.map((x) => x.ejercicioId)} alElegir={(x) => void añadirEjercicio(sesion.id, x.id).then(() => abrir(x.id), avisarError)} alCerrar={cerrar} />}
      {e && ejercicio && (
        <>
          {panel === 'saltar' && <HojaSaltar ejercicio={ejercicio} alDespues={() => void dejarEjercicio(true).catch(avisarError)} alHoyNo={() => void dejarEjercicio(false).catch(avisarError)} alCerrar={cerrar} />}
          {panel === 'como' && <Hoja alta titulo={ejercicio.nombre} alCerrar={cerrar}><ComoSeHace ejercicio={ejercicio} /></Hoja>}
          {panel === 'records' && <Hoja titulo="Tus récords" alCerrar={cerrar}><TusRecords ejercicio={ejercicio} series={historia} /></Hoja>}
          {panel === 'nota' && (
            <Hoja titulo="Nota" alCerrar={cerrar} pie={<Boton className="w-full" onClick={cerrar}>Listo</Boton>}>
              <textarea aria-label="Nota" defaultValue={e.nota} rows={4} maxLength={500} placeholder="Cómo te sentiste, ajustes de la máquina…" onChange={(x) => void cambiarEnSesion(sesion.id, e.ejercicioId, { nota: x.target.value }).catch(avisarError)} className="rounded-[18px] bg-carta p-4 text-base placeholder:text-gris" />
            </Hoja>
          )}
          {panel === 'opciones' && (
            <HojaOpciones sesionId={sesion.id} ejercicio={ejercicio} segundos={e.descanso} serie={actual} unica={suyas.length < 2} alCerrar={cerrar} alQuitarEjercicio={() => void quitar()} alTerminar={acabar} alDescartar={() => void descartar()}
              alNoHecha={() => actual && void completarSerie(actual, false).then(() => { cerrar(); setSerieElegida(actual.id) }, avisarError)}
              alQuitarSerie={() => actual && void quitarSerie(actual).then(() => { cerrar(); setSerieElegida(undefined) }, avisarError)}
              alCuerpo={() => actual && void cambiarPeso(actual, 0, true).then(cerrar, avisarError)} />
          )}
        </>
      )}
    </Pantalla>
  )
}
