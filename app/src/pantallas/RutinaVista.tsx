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
import { INICIALES } from '../dominio/fechas'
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
    <Pantalla titulo="Mi rutina" volver
      acciones={<BotonIcono etiqueta="Editar rutina" className="-mr-3" onClick={() => void navegar(`/rutinas/${id}/editar`)}><Pencil size={22} aria-hidden /></BotonIcono>}
      pie={<Boton className="w-full" disabled={!r.ejercicios.length} onClick={() => empezar(r).then(() => navegar('/entrenar'), avisarError)}><Play size={21} fill="currentColor" aria-hidden />Empezar entrenamiento</Boton>}
    >
      <section className="fondo-violeta flex flex-col gap-4 rounded-3xl p-5 text-white">
        <div>
          <h2 className="text-[25px] leading-tight font-bold wrap-break-word">{r.nombre}</h2>
          <p className="mt-1 text-[15px] text-[#e9e2ff]">{r.ejercicios.length ? `${grupos(r)}. Unos ${minutosAproximados(r)} min.` : 'Sin ejercicios todavía'}</p>
        </div>
        <ol className="flex justify-between">{INICIALES.map((l, i) => <li key={i} className={`grid size-10 place-items-center rounded-full font-bold ${r.dias.includes(i) ? 'bg-white text-violeta' : 'bg-[#3c18b8]'}`}>{l}</li>)}</ol>
      </section>
      <Titulo extra={`${series} ${series === 1 ? 'serie' : 'series'}`}>{r.ejercicios.length === 1 ? '1 ejercicio' : `${r.ejercicios.length} ejercicios`}</Titulo>
      <ul className="flex flex-col gap-2.5">
        {r.ejercicios.map((e) => {
          const x = ver(e.ejercicioId)
          return (
            <li key={e.ejercicioId}>
              <button type="button" onClick={() => void navegar(`/ejercicios/${x.id}`)} className="pulsable flex w-full items-center gap-3.5 rounded-[20px] bg-lila p-2 pr-3.5 text-left">
                <ImagenEjercicio ejercicio={x} className="h-[72px] w-[76px] bg-white" />
                <span className="min-w-0 flex-1">
                  <strong className="block text-[17px] leading-snug font-bold">{x.nombre}</strong>
                  <span className="block text-sm text-gris">{e.series} {e.series === 1 ? 'serie' : 'series'} de {e.reps}{x.tipo === 'tiempo' ? ' s' : ''}</span>
                  <span className="block text-sm text-gris">Descanso {e.descanso} s</span>
                </span>
                {e.peso > 0 && <strong className="shrink-0 text-violeta">{num(e.peso, 2)} kg</strong>}
              </button>
            </li>
          )
        })}
      </ul>
      {!r.ejercicios.length && <Boton estilo="borde" onClick={() => void navegar(`/rutinas/${id}/editar`)}>Añadir ejercicios</Boton>}
    </Pantalla>
  )
}
