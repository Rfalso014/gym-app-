import { useLiveQuery } from 'dexie-react-hooks'
import { Check, Dumbbell, EllipsisVertical, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Contador } from '../componentes/Contador'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { Hoja } from '../componentes/Hoja'
import { ImagenEjercicio, ListaEjercicios } from '../componentes/ListaEjercicios'
import { avisar, avisarError, confirmar } from '../componentes/Mensajes'
import { PanelDescanso } from '../componentes/PanelDescanso'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, BotonIcono, Titulo } from '../componentes/ui'
import { bd } from '../datos/bd'
import { añadirEjercicio, añadirSerie, borrarSesion, cambiarEnSesion, completarSerie, quitarEjercicio, quitarSerie, sesionActiva, terminar, ultimaVez } from '../datos/entrenar'
import { useAjustes, useEjercicios } from '../datos/usar'
import { discosPorLado, textoSerie } from '../dominio/entrenos'
import { cuando } from '../dominio/fechas'
import { num, reloj } from '../dominio/numeros'
import type { Serie, Sesion } from '../dominio/tipos'
import { descanso } from '../estado/descanso'
import { pantallaEncendida } from '../nativo/telefono'

/** Hora actual, actualizada cada segundo. */
export function useAhora() {
  const [ahora, setAhora] = useState(Date.now)
  useEffect(() => { const t = setInterval(() => setAhora(Date.now()), 1000); return () => clearInterval(t) }, [])
  return ahora
}

function Duracion({ inicio }: { inicio: number }) {
  return <span className="tabular-nums">{reloj((useAhora() - inicio) / 1000)}</span>
}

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
  const { ver } = useEjercicios()
  const { barra, descanso: descansoNormal } = useAjustes()
  const deEjercicio = (id: string) => series.filter((s) => s.ejercicioId === id)
  const acabado = (id: string) => deEjercicio(id).every((s) => s.hecha)
  // Al entrar, se abre el primer ejercicio que tenga algo pendiente
  const [elegido, setElegido] = useState(() => sesion.ejercicios.find((e) => !acabado(e.ejercicioId))?.ejercicioId)
  const [serieElegida, setSerieElegida] = useState<string>()
  const [panel, setPanel] = useState<'añadir' | 'opciones'>()

  const indice = Math.max(0, sesion.ejercicios.findIndex((e) => e.ejercicioId === elegido))
  const e = sesion.ejercicios[indice]
  const ejercicio = e && ver(e.ejercicioId)
  const suyas = e ? deEjercicio(e.ejercicioId) : []
  const pendiente = suyas.find((s) => !s.hecha)
  const actual = suyas.find((s) => s.id === serieElegida) ?? pendiente ?? suyas.at(-1)
  const antes = useLiveQuery(() => (e ? ultimaVez(e.ejercicioId, sesion.inicio, sesion.id) : []), [e?.ejercicioId, sesion.id]) ?? []
  const siguiente = sesion.ejercicios.find((x, i) => i !== indice && !acabado(x.ejercicioId))
  const hechas = series.filter((s) => s.hecha).length

  // Cada ejercicio trae su propio descanso; si ya hay uno contando, no se interrumpe
  const segundos = e?.descanso ?? descansoNormal
  useEffect(() => { descanso.preparar(segundos) }, [e?.ejercicioId])

  const abrir = (id: string) => { setElegido(id); setSerieElegida(undefined) }
  const cambiar = (c: Partial<Serie>) => { if (actual) void bd.series.update(actual.id, c).catch(avisarError) }

  async function completar() {
    if (!actual || !e) return
    await completarSerie(actual, true)
    setSerieElegida(undefined)
    const quedan = series.some((s) => !s.hecha && s.id !== actual.id)
    if (quedan) descanso.empezar(e.descanso)
    else descanso.quitar()
  }

  async function acabar() {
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

  const discos = actual && ejercicio?.equipo === 'Barra' ? discosPorLado(actual.peso, barra) : undefined
  const textoDiscos = discos === undefined || !actual?.peso ? undefined : discos === null ? `No se puede montar con la barra de ${num(barra)} kg` : discos.length ? `${discos.map((x) => num(x, 2)).join(' + ')} kg por lado` : 'Solo la barra'

  return (
    <Pantalla titulo={sesion.nombre} subtitulo={`${hechas} de ${series.length} series`} volver
      acciones={<div className="fondo-violeta flex items-center rounded-2xl pl-3.5 text-white"><Duracion inicio={sesion.inicio} /><button type="button" onClick={acabar} className="ml-3 h-11 rounded-2xl bg-white/20 px-3.5 text-[15px] font-bold">Terminar</button></div>}
      pie={actual && (
        <div className="flex flex-col gap-2.5">
          {textoDiscos && <p className="text-center text-sm font-semibold text-gris">{textoDiscos}</p>}
          <div className="flex gap-2.5">
            <Contador etiqueta={ejercicio?.tipo === 'peso' ? 'kilos' : 'kilos de más'} valor={actual.peso} paso={2.5} maximo={1000} alCambiar={(peso) => cambiar({ peso })} />
            <Contador etiqueta={ejercicio?.tipo === 'tiempo' ? 'segundos' : 'repeticiones'} valor={actual.reps} paso={ejercicio?.tipo === 'tiempo' ? 5 : 1} maximo={3600} entero alCambiar={(reps) => cambiar({ reps })} />
          </div>
          {!actual.hecha ? <Boton className="min-h-14 text-lg" onClick={() => completar().catch(avisarError)}>Completar serie {actual.numero}</Boton>
            : pendiente ? <Boton estilo="suave" className="min-h-14 text-lg" onClick={() => setSerieElegida(undefined)}>Ir a la serie {pendiente.numero}</Boton>
            : siguiente ? <Boton className="min-h-14 text-lg" onClick={() => abrir(siguiente.ejercicioId)}>Seguir con {ver(siguiente.ejercicioId).nombre.toLowerCase()}</Boton>
            : <Boton className="min-h-14 text-lg" onClick={acabar}>Terminar entrenamiento</Boton>}
        </div>
      )}
    >
      {sesion.ejercicios.length > 0 && (
        <nav aria-label="Ejercicios de hoy" className="sin-barra -mx-5 flex gap-2 overflow-x-auto px-5 py-1">
          {sesion.ejercicios.map((x) => {
            const si = x.ejercicioId === e?.ejercicioId
            return (
              <button key={x.ejercicioId} type="button" aria-current={si ? 'step' : undefined} ref={(b) => { if (si) b?.scrollIntoView({ block: 'nearest', inline: 'center' }) }} onClick={() => abrir(x.ejercicioId)} className={`flex h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold ${si ? 'bg-violeta text-white' : 'bg-lila'}`}>
                {acabado(x.ejercicioId) && <Check size={17} strokeWidth={3} aria-label="Hecho" />}{ver(x.ejercicioId).nombre}
              </button>
            )
          })}
          <button type="button" aria-label="Añadir ejercicio" onClick={() => setPanel('añadir')} className="grid size-11 shrink-0 place-items-center rounded-full bg-lila text-violeta"><Plus size={21} aria-hidden /></button>
        </nav>
      )}

      {e && ejercicio ? (
        <>
          <PanelDescanso alElegir={(s) => void cambiarEnSesion(sesion.id, e.ejercicioId, { descanso: s }).catch(avisarError)}>
            <h2 className="text-xl leading-tight font-bold">{ejercicio.nombre}</h2>
            <p className="mt-1 text-sm text-gris">{antes.length ? `${cuando(new Date(antes[0]!.fecha))}: ${antes.map((s) => textoSerie(s, ejercicio.tipo)).slice(0, 3).join(', ')}` : 'Primera vez'}</p>
            <button type="button" aria-label={`Ver cómo se hace ${ejercicio.nombre}`} onClick={() => void navegar(`/ejercicios/${ejercicio.id}`)} className="mt-2 block w-full"><ImagenEjercicio mueve ejercicio={ejercicio} className="h-28 w-full bg-white" /></button>
          </PanelDescanso>

          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Series</h2><BotonIcono etiqueta="Opciones del ejercicio" className="-my-2 -mr-3" onClick={() => setPanel('opciones')}><EllipsisVertical size={22} aria-hidden /></BotonIcono></div>
            {suyas.map((s) => {
              const si = s.id === actual?.id
              const previa = antes[s.numero - 1]
              return (
                <div key={s.id} className={`flex min-h-15 items-center rounded-[18px] ${si ? 'bg-white ring-2 ring-violeta ring-inset' : 'bg-lila'}`}>
                  {/* Dos zonas: el círculo marca o desmarca; el resto elige la serie para corregirla */}
                  <button type="button" aria-pressed={s.hecha} aria-label={`Serie ${s.numero} ${s.hecha ? 'completada' : 'pendiente'}`} onClick={() => (si && !s.hecha ? completar() : completarSerie(s, !s.hecha)).catch(avisarError)} className="grid h-15 w-14 shrink-0 place-items-center">
                    <span className={`grid size-9 place-items-center rounded-full font-bold ${s.hecha || si ? 'bg-violeta text-white' : 'bg-lila-medio'}`}>{s.hecha ? <Check size={20} strokeWidth={3} aria-hidden /> : s.numero}</span>
                  </button>
                  <button type="button" aria-label={`Corregir serie ${s.numero}`} onClick={() => setSerieElegida(s.id)} className="flex h-15 min-w-0 flex-1 items-center justify-between gap-2 pr-4 text-left">
                    <strong className="text-[17px] font-bold">{textoSerie(s, ejercicio.tipo)}</strong>
                    <span className="text-right text-[13px] leading-snug text-gris">Objetivo {s.objetivo}{previa && <><br />Antes {textoSerie(previa, ejercicio.tipo)}</>}</span>
                  </button>
                </div>
              )
            })}
            <Boton estilo="borde" className="min-h-12" onClick={() => añadirSerie(sesion, e.ejercicioId).catch(avisarError)}><Plus size={19} aria-hidden />Añadir serie</Boton>
          </section>
          <label className="flex flex-col gap-2 text-lg font-bold">Observaciones
            {/* key: al cambiar de ejercicio, el campo se crea de nuevo con su propia nota */}
            <textarea key={e.ejercicioId} defaultValue={e.nota} rows={2} maxLength={500} placeholder="Cómo te sentiste, ajustes de la máquina…" onChange={(x) => void cambiarEnSesion(sesion.id, e.ejercicioId, { nota: x.target.value }).catch(avisarError)} className="rounded-[18px] bg-lila p-4 text-base font-normal placeholder:text-gris" />
          </label>
        </>
      ) : (
        <EstadoVacio Icono={Dumbbell} titulo="Elige qué vas a hacer" texto="Añade el primer ejercicio y empieza a anotar series."><Boton onClick={() => setPanel('añadir')}><Plus size={20} aria-hidden />Añadir ejercicio</Boton></EstadoVacio>
      )}

      {panel === 'añadir' && (
        <Hoja titulo="Añadir ejercicio" alCerrar={() => setPanel(undefined)}>
          <ListaEjercicios añadir alElegir={(x) => {
            if (sesion.ejercicios.some((y) => y.ejercicioId === x.id)) return avisar('Ya está en este entrenamiento')
            añadirEjercicio(sesion.id, x.id).then(() => { abrir(x.id); setPanel(undefined) }, avisarError)
          }} />
        </Hoja>
      )}
      {panel === 'opciones' && e && ejercicio && (
        <Hoja titulo={ejercicio.nombre} alCerrar={() => setPanel(undefined)}>
          <Boton estilo="suave" onClick={() => void navegar(`/ejercicios/${ejercicio.id}`)}>Ver cómo se hace</Boton>
          {suyas.length > 1 && actual && <Boton estilo="suave" onClick={() => quitarSerie(actual).then(() => { setPanel(undefined); setSerieElegida(undefined) }, avisarError)}>Quitar la serie {actual.numero}</Boton>}
          <Boton estilo="peligro" onClick={async () => {
            setPanel(undefined)
            if (suyas.some((s) => s.hecha) && !(await confirmar({ titulo: `¿Quitar ${ejercicio.nombre.toLowerCase()}?`, texto: 'Se pierden las series que ya hiciste.', boton: 'Quitar', peligro: true }))) return
            await quitarEjercicio(sesion.id, e.ejercicioId).catch(avisarError)
          }}>Quitar de este entrenamiento</Boton>
          <Titulo>Todo el entrenamiento</Titulo>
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
