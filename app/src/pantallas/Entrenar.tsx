import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowLeft, Check, ChevronDown, Dumbbell, EllipsisVertical, Info, Plus, Timer } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { CambiosDePeso } from '../componentes/CambiosDePeso'
import { Contador } from '../componentes/Contador'
import { Discos } from '../componentes/Discos'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { Barra } from '../componentes/Grafica'
import { Hoja } from '../componentes/Hoja'
import { ImagenEjercicio, ListaEjercicios } from '../componentes/ListaEjercicios'
import { FiguraMuscular, textoMusculos } from '../componentes/MapaMuscular'
import { avisar, avisarError, confirmar } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { PantallaDescanso } from '../componentes/PantallaDescanso'
import { Llamas, TarjetaLogro } from '../componentes/TarjetaLogro'
import { TusRecords } from '../componentes/TusRecords'
import { Boton, BotonIcono, Fichas, Titulo } from '../componentes/ui'
import { bd } from '../datos/bd'
import { añadirEjercicio, añadirSerie, borrarSesion, cambiarEnSesion, cambiarPeso, completarSerie, quitarEjercicio, quitarSerie, sesionActiva, terminar, ultimaVez } from '../datos/entrenar'
import { useAjustes, useEjercicios } from '../datos/usar'
import { comparar, discosPorLado, textoSerie } from '../dominio/entrenos'
import { cuando } from '../dominio/fechas'
import { num, reloj } from '../dominio/numeros'
import { LLAMAS, type Logro, logroDe, mejora } from '../dominio/records'
import type { Ejercicio, Serie, Sesion } from '../dominio/tipos'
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
  // Todas las veces que hiciste este ejercicio: con ellas se sabe si una serie es récord
  const historia = useLiveQuery(() => (e ? bd.series.where('ejercicioId').equals(e.ejercicioId).toArray() : []), [e?.ejercicioId]) ?? []
  const logro = (s: Serie) => ejercicio && logroDe(s, historia, ejercicio.tipo)
  const [ultima, setUltima] = useState<string>() // la serie que acabas de completar
  const siguiente = sesion.ejercicios.find((x, i) => i !== indice && !acabado(x.ejercicioId))
  const hechas = series.filter((s) => s.hecha).length
  const proxima = pendiente ?? (siguiente && deEjercicio(siguiente.ejercicioId).find((s) => !s.hecha))

  // Cada ejercicio trae su propio descanso; si ya hay uno contando, no se interrumpe
  const segundos = e?.descanso ?? descansoNormal
  useEffect(() => { descanso.preparar(segundos) }, [e?.ejercicioId])

  const abrir = (id: string) => { setElegido(id); setSerieElegida(undefined); setPanel(undefined) }

  async function completar() {
    if (!actual || !e) return
    await completarSerie(actual, true)
    setSerieElegida(undefined)
    setUltima(actual.id)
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
    const hecha = suyas.find((s) => s.id === ultima)
    const bien = hecha && logro(hecha)
    const vezAntes = hecha && antes[hecha.numero - 1]
    return <PantallaDescanso alSeguir={seguir} alVolver={() => setDescansando(false)} despues={x && { titulo: `${x.nombre}, serie ${proxima.numero}`, texto: textoSerie(proxima, x.tipo) }}>
      {ejercicio && bien ? <TarjetaLogro logro={bien} ejercicio={ejercicio} className="ring-2 ring-[#f79a35]" />
        : ejercicio && vezAntes && comparar(hecha, vezAntes) > 0 && <p className="rounded-[20px] bg-fondo px-4 py-3"><strong className="font-semibold">Mejor que la última vez.</strong> Esta serie fue de {textoSerie(vezAntes, ejercicio.tipo)}</p>}
    </PantallaDescanso>
  }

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
          <section key={e.ejercicioId} className="rounded-[26px] bg-verde p-3">
            <div className="flex h-44 items-stretch justify-center gap-2">
              <ImagenEjercicio mueve soloReal ejercicio={ejercicio} className="min-w-0 flex-1 rounded-[18px] bg-white" />
              <FiguraMuscular principal={ejercicio.grupo} secundarios={ejercicio.secundarios} className="h-full w-24 shrink-0" />
            </div>
            <div className="flex items-end gap-3 px-1.5 pt-3">
              <div className="min-w-0 flex-1">
                <h1 className="text-[26px] leading-[1.1] font-semibold wrap-break-word">{ejercicio.nombre}</h1>
                <p className="mt-1 text-[15px]">{textoMusculos({ principal: ejercicio.grupo, secundarios: ejercicio.secundarios })}</p>
              </div>
              <BotonIcono etiqueta={`Ver cómo se hace ${ejercicio.nombre}`} className="bg-fondo" onClick={() => void navegar(`/ejercicios/${ejercicio.id}`)}><Info size={22} aria-hidden /></BotonIcono>
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <Titulo extra={antes.length ? `Última vez, ${cuando(new Date(antes[0]!.fecha)).toLowerCase()}` : 'Primera vez'}>Series</Titulo>
            <ol className="flex flex-col gap-2">
              {suyas.map((s) => s.id === actual?.id
                ? <SerieAbierta key={s.id} serie={s} ejercicio={ejercicio} antes={antes[s.numero - 1]} barra={barra} logro={logro(s)} />
                : <FilaSerie key={s.id} serie={s} ejercicio={ejercicio} antes={antes[s.numero - 1]} logro={s.hecha ? logro(s) : undefined} alAbrir={() => setSerieElegida(s.id)} />)}
            </ol>
            <button type="button" onClick={() => añadirSerie(sesion, e.ejercicioId).catch(avisarError)} className="pulsable flex min-h-12 items-center justify-center gap-2 rounded-[18px] border-2 border-dashed border-pista text-[15px] font-semibold"><Plus size={18} aria-hidden />Añadir serie</button>
          </section>

          <section className="flex flex-col gap-2"><Titulo>Tus récords</Titulo><TusRecords ejercicio={ejercicio} series={historia} /></section>

          {siguiente && <Despues ejercicio={ver(siguiente.ejercicioId)} series={deEjercicio(siguiente.ejercicioId).length} alAbrir={() => abrir(siguiente.ejercicioId)} />}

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

/** La serie que estás haciendo: números grandes para tocarlos sin mirar mucho. */
function SerieAbierta({ serie: s, ejercicio, antes, barra, logro }: { serie: Serie; ejercicio: Ejercicio; antes?: Serie; barra: number; logro?: Logro }) {
  const caja = useRef<HTMLLIElement>(null)
  useEffect(() => { caja.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [])
  const tiempo = ejercicio.tipo === 'tiempo'
  const cambiar = (c: Partial<Serie>) => void bd.series.update(s.id, c).catch(avisarError)
  const discos = ejercicio.equipo === 'Barra' && s.peso ? discosPorLado(s.peso, barra) : undefined
  return (
    <li ref={caja} className="salta flex scroll-my-3 flex-col gap-2.5 rounded-[26px] bg-melocoton p-3">
      <div className="flex items-baseline justify-between gap-3 px-1.5 pt-0.5">
        <h3 className="text-xl font-semibold">Serie {s.numero}{s.hecha && ', hecha'}</h3>
        <span className="text-right text-[15px]">{antes ? `Antes: ${textoSerie(antes, ejercicio.tipo)}` : `Objetivo: ${s.objetivo} ${tiempo ? 's' : 'rep.'}`}</span>
      </div>
      <Contador fila etiqueta={ejercicio.tipo === 'peso' ? 'kilos' : 'kilos de más'} valor={s.peso} paso={2.5} maximo={1000} alCambiar={(peso) => void cambiarPeso(s, peso).catch(avisarError)} />
      <Contador fila etiqueta={tiempo ? 'segundos' : 'repeticiones'} valor={s.reps} paso={tiempo ? 5 : 1} maximo={3600} entero alCambiar={(reps) => cambiar({ reps })} />
      {logro && <TarjetaLogro logro={logro} ejercicio={ejercicio} previsto={!s.hecha} />}
      {discos && discos.length > 0 && <Discos lado={discos} />}
      {discos !== undefined && <p className="text-center text-[15px]">{discos === null ? `No se puede montar con la barra de ${num(barra)} kg` : discos.length ? `Pon ${discos.map((x) => num(x, 2)).join(' + ')} kg por lado` : 'Solo la barra'}</p>}
      <CambiosDePeso peso={s.peso} cambios={s.cambios} tipo={ejercicio.tipo} alCambiar={(cambios) => cambiar({ cambios })} />
    </li>
  )
}

/** Las demás series, en una línea. Tocar una la abre para corregirla. */
function FilaSerie({ serie: s, ejercicio, antes, logro, alAbrir }: { serie: Serie; ejercicio: Ejercicio; antes?: Serie; logro?: Logro; alAbrir: () => void }) {
  const texto = textoSerie(s, ejercicio.tipo)
  return (
    <li>
      <button type="button" aria-label={`Serie ${s.numero}, ${s.hecha ? 'hecha' : 'pendiente'}: ${texto}${logro ? `. Récord: ${mejora(logro, ejercicio.tipo)}` : ''}`} onClick={alAbrir} className={`pulsable flex min-h-14 w-full items-center gap-3 rounded-[18px] px-3 py-2 text-left ${logro ? 'bg-fuego' : 'bg-carta'}`}>
        <span className={`grid size-9 shrink-0 place-items-center rounded-full font-semibold ${s.hecha ? 'bg-acento text-sobre' : 'bg-fondo'}`}>{s.hecha ? <Check size={19} strokeWidth={3} aria-hidden /> : s.numero}</span>
        <strong className={`min-w-0 flex-1 text-[17px] font-semibold ${s.hecha ? '' : 'text-gris'}`}>{texto}</strong>
        {logro ? <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold">{mejora(logro, ejercicio.tipo).replace(/repetici.+? /, 'rep. ')}<Llamas cuantas={LLAMAS[logro.tipo]} className="h-6" /></span>
          : antes && <span className="shrink-0 text-sm text-gris">Antes {textoSerie(antes, ejercicio.tipo)}</span>}
      </button>
    </li>
  )
}

function Despues({ ejercicio, series, alAbrir }: { ejercicio: Ejercicio; series: number; alAbrir: () => void }) {
  return (
    <button type="button" onClick={alAbrir} className="pulsable flex items-center gap-3.5 rounded-[22px] bg-carta p-2.5 text-left">
      <ImagenEjercicio ejercicio={ejercicio} className="size-16" />
      <span className="min-w-0 flex-1"><span className="text-sm text-gris">Después</span><strong className="block text-[17px] leading-snug font-semibold">{ejercicio.nombre}</strong></span>
      <span className="shrink-0 pr-2 text-[15px] text-gris">{series} {series === 1 ? 'serie' : 'series'}</span>
    </button>
  )
}
