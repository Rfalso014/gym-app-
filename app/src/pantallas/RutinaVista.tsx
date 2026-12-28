import { useLiveQuery } from 'dexie-react-hooks'
import { Pencil, Play } from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { ImagenEjercicio } from '../componentes/ListaEjercicios'
import { CuerpoTrabajado } from '../componentes/MapaMuscular'
import { avisarError } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, BotonIcono } from '../componentes/ui'
import { bd } from '../datos/bd'
import { empezar, ultimaVez } from '../datos/entrenar'
import { useEjercicios } from '../datos/usar'
import { mejorSerie, minutosAproximados, textoSerie } from '../dominio/entrenos'
import { textoDias } from '../dominio/fechas'
import { num } from '../dominio/numeros'
import { useFuerza, useGrupos } from './Rutinas'

export function RutinaVista() {
  const { id = '' } = useParams()
  const navegar = useNavigate()
  const { ver } = useEjercicios()
  const grupos = useGrupos()
  const fuerza = useFuerza()
  // null = no existe; undefined = aún se está leyendo
  const r = useLiveQuery(async () => (await bd.rutinas.get(id)) ?? null, [id])
  // La mejor serie de la última vez que hiciste cada ejercicio: es el peso que traerá el entrenamiento
  const ultimas = useLiveQuery(async () => Promise.all((r?.ejercicios ?? []).map(async (e) => mejorSerie(await ultimaVez(e.ejercicioId), ver(e.ejercicioId).tipo))), [r, ver])
  if (r === undefined) return null
  if (r === null) return <Navigate to="/rutinas" replace />
  const series = r.ejercicios.reduce((n, e) => n + e.series, 0)
  const n = r.ejercicios.length
  const datos = [[n, n === 1 ? 'ejercicio' : 'ejercicios'], [series, series === 1 ? 'serie' : 'series'], [minutosAproximados(r), 'min, más o menos']] as const

  return (
    <Pantalla titulo={r.nombre} subtitulo={textoDias(r.dias)} volver
      acciones={<BotonIcono etiqueta="Editar rutina" className="bg-carta" onClick={() => void navegar(`/rutinas/${id}/editar`)}><Pencil size={22} aria-hidden /></BotonIcono>}
      pie={<Boton className="min-h-14 w-full text-lg" disabled={!r.ejercicios.length} onClick={() => empezar(r).then(() => navegar('/entrenar'), avisarError)}><Play size={21} fill="currentColor" aria-hidden />Empezar entrenamiento</Boton>}
    >
      {r.ejercicios.length > 0 && (
        <section className="flex items-center gap-3 rounded-[26px] bg-verde p-4">
          <dl className="flex flex-1 flex-col gap-2.5">
            {datos.map(([v, t]) => <div key={t} className="flex items-baseline gap-2"><dd className="text-[28px] leading-none font-semibold tabular-nums">{v}</dd><dt className="text-[15px]">{t}</dt></div>)}
          </dl>
          <CuerpoTrabajado fuerza={fuerza(r)} className="h-40 shrink-0" />
          <p className="sr-only">{grupos(r)}</p>
        </section>
      )}
      <ol className="flex flex-col gap-2.5">
        {r.ejercicios.map((e, i) => {
          const x = ver(e.ejercicioId)
          const ultima = ultimas?.[i]
          return (
            <li key={e.ejercicioId}>
              <button type="button" onClick={() => void navegar(`/ejercicios/${x.id}`)} className="pulsable flex w-full items-center gap-3.5 rounded-[22px] bg-carta p-2.5 pr-4 text-left">
                <ImagenEjercicio ejercicio={x} className="size-24 rounded-2xl" />
                <span className="min-w-0 flex-1">
                  <strong className="block text-lg leading-snug font-semibold">{x.nombre}</strong>
                  <span className="block text-[15px]">{e.series} {e.series === 1 ? 'serie' : 'series'} de {e.reps}{x.tipo === 'tiempo' ? ' s' : ''}{e.peso > 0 && !ultima && ` con ${num(e.peso, 2)} kg`}</span>
                  <span className="block text-sm text-gris">Descanso {e.descanso} s</span>
                  {ultima && <span className="block text-sm text-gris">Última vez: {textoSerie(ultima, x.tipo)}</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      {!r.ejercicios.length && <Boton estilo="borde" onClick={() => void navegar(`/rutinas/${id}/editar`)}>Añadir ejercicios</Boton>}
    </Pantalla>
  )
}
