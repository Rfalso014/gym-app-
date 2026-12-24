import { useLiveQuery } from 'dexie-react-hooks'
import { Pencil, Play } from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { ImagenEjercicio } from '../componentes/ListaEjercicios'
import { avisarError } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, BotonIcono, Titulo } from '../componentes/ui'
import { bd } from '../datos/bd'
import { empezar } from '../datos/entrenar'
import { useEjercicios } from '../datos/usar'
import { minutosAproximados } from '../dominio/entrenos'
import { textoDias } from '../dominio/fechas'
import { num } from '../dominio/numeros'
import { useGrupos } from './Rutinas'

export function RutinaVista() {
  const { id = '' } = useParams()
  const navegar = useNavigate()
  const { ver } = useEjercicios()
  const grupos = useGrupos()
  // null = no existe; undefined = aún se está leyendo
  const r = useLiveQuery(async () => (await bd.rutinas.get(id)) ?? null, [id])
  if (r === undefined) return null
  if (r === null) return <Navigate to="/rutinas" replace />
  const series = r.ejercicios.reduce((n, e) => n + e.series, 0)

  return (
    <Pantalla titulo={r.nombre} subtitulo={textoDias(r.dias)} volver
      acciones={<BotonIcono etiqueta="Editar rutina" className="bg-carta" onClick={() => void navegar(`/rutinas/${id}/editar`)}><Pencil size={22} aria-hidden /></BotonIcono>}
      pie={<Boton className="min-h-14 w-full text-lg" disabled={!r.ejercicios.length} onClick={() => empezar(r).then(() => navegar('/entrenar'), avisarError)}><Play size={21} fill="currentColor" aria-hidden />Empezar entrenamiento</Boton>}
    >
      <p className="text-[17px] text-gris">{r.ejercicios.length ? `${grupos(r)}. Unos ${minutosAproximados(r)} min.` : 'Sin ejercicios todavía'}</p>
      <Titulo extra={`${series} ${series === 1 ? 'serie' : 'series'}`}>{r.ejercicios.length === 1 ? '1 ejercicio' : `${r.ejercicios.length} ejercicios`}</Titulo>
      <ul className="flex flex-col gap-2.5">
        {r.ejercicios.map((e) => {
          const x = ver(e.ejercicioId)
          return (
            <li key={e.ejercicioId}>
              <button type="button" onClick={() => void navegar(`/ejercicios/${x.id}`)} className="pulsable flex w-full items-center gap-3.5 rounded-[20px] bg-carta p-2 pr-3.5 text-left">
                <ImagenEjercicio ejercicio={x} className="h-[72px] w-[76px]" />
                <span className="min-w-0 flex-1">
                  <strong className="block text-[17px] leading-snug font-semibold">{x.nombre}</strong>
                  <span className="block text-sm text-gris">{e.series} {e.series === 1 ? 'serie' : 'series'} de {e.reps}{x.tipo === 'tiempo' ? ' s' : ''}</span>
                  <span className="block text-sm text-gris">Descanso {e.descanso} s</span>
                </span>
                {e.peso > 0 && <strong className="shrink-0 text-lg font-semibold">{num(e.peso, 2)} kg</strong>}
              </button>
            </li>
          )
        })}
      </ul>
      {!r.ejercicios.length && <Boton estilo="borde" onClick={() => void navegar(`/rutinas/${id}/editar`)}>Añadir ejercicios</Boton>}
    </Pantalla>
  )
}
