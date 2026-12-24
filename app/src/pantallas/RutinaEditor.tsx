import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Contador } from '../componentes/Contador'
import { Hoja } from '../componentes/Hoja'
import { ListaEjercicios } from '../componentes/ListaEjercicios'
import { avisar, avisarError, confirmar } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, BotonIcono, Campo, Titulo } from '../componentes/ui'
import { bd, nuevoId } from '../datos/bd'
import { useAjustes, useEjercicios } from '../datos/usar'
import { INICIALES } from '../dominio/fechas'
import { type EjercicioDeRutina, esquemaRutina, type Rutina } from '../dominio/tipos'
import { actualizarRecordatorios } from '../nativo/avisos'
import { useVolver } from '../nativo/botonAtras'

const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']

export function RutinaEditor() {
  const { id } = useParams()
  const guardada = useLiveQuery(async () => (id ? ((await bd.rutinas.get(id)) ?? null) : null), [id])
  if (guardada === undefined) return null
  return <Editor key={id} inicial={guardada ?? { id: '', nombre: '', dias: [], ejercicios: [] }} />
}

function Editor({ inicial }: { inicial: Rutina }) {
  // Se trabaja sobre un borrador: hasta que pulsas Guardar, la rutina original no cambia.
  const [r, setR] = useState(inicial)
  const [error, setError] = useState<string>()
  const [eligiendo, setEligiendo] = useState(false)
  const { descanso } = useAjustes()
  const { ver } = useEjercicios()
  const navegar = useNavigate()
  const volver = useVolver()

  const cambiar = (i: number, c: Partial<EjercicioDeRutina>) => setR((b) => ({ ...b, ejercicios: b.ejercicios.map((e, j) => (j === i ? { ...e, ...c } : e)) }))
  const mover = (i: number, a: number) => setR((b) => {
    const lista = [...b.ejercicios]
    ;[lista[i], lista[a]] = [lista[a]!, lista[i]!]
    return { ...b, ejercicios: lista }
  })

  async function guardar() {
    if (!r.nombre.trim()) return setError('Escribe un nombre')
    try {
      const lista = esquemaRutina.parse({ ...r, id: r.id || nuevoId() })
      await bd.rutinas.put(lista)
      void actualizarRecordatorios().catch(console.warn)
      avisar('Rutina guardada')
      void (r.id ? volver() : navegar(`/rutinas/${lista.id}`, { replace: true }))
    } catch (fallo) { avisarError(fallo) }
  }

  async function borrar() {
    if (!(await confirmar({ titulo: `¿Borrar «${inicial.nombre}»?`, texto: 'Tus entrenamientos anteriores se conservan en el historial.', boton: 'Borrar', peligro: true }))) return
    await bd.rutinas.delete(r.id)
    void actualizarRecordatorios().catch(console.warn)
    void navegar('/rutinas', { replace: true })
  }

  return (
    <Pantalla titulo={r.id ? 'Editar rutina' : 'Crear rutina'} volver pie={<Boton className="min-h-14 w-full text-lg" onClick={guardar}>Guardar rutina</Boton>}>
      <Campo etiqueta="Nombre" placeholder="Pecho y tríceps" value={r.nombre} maxLength={60} error={error} onChange={(e) => { setR({ ...r, nombre: e.target.value }); setError(undefined) }} />
      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold">Días</h2>
        <div className="flex justify-between">
          {INICIALES.map((l, i) => {
            const si = r.dias.includes(i)
            return <button key={i} type="button" aria-label={DIAS[i]} aria-pressed={si} onClick={() => setR({ ...r, dias: si ? r.dias.filter((d) => d !== i) : [...r.dias, i].sort() })} className={`pulsable h-12 w-11 rounded-2xl font-semibold ${si ? 'bg-acento text-sobre' : 'bg-carta'}`}>{l}</button>
          })}
        </div>
      </section>
      <Titulo>Ejercicios</Titulo>
      <ul className="-mt-2 flex flex-col gap-3 empty:hidden">
        {r.ejercicios.map((e, i) => {
          const x = ver(e.ejercicioId)
          return (
            <li key={e.ejercicioId} className="rounded-[22px] bg-carta p-3.5">
              <div className="mb-2 flex items-center">
                <strong className="min-w-0 flex-1 text-[17px] leading-snug font-semibold">{x.nombre}</strong>
                <BotonIcono etiqueta={`Subir ${x.nombre}`} disabled={i === 0} onClick={() => mover(i, i - 1)}><ArrowUp size={20} aria-hidden /></BotonIcono>
                <BotonIcono etiqueta={`Bajar ${x.nombre}`} disabled={i === r.ejercicios.length - 1} onClick={() => mover(i, i + 1)}><ArrowDown size={20} aria-hidden /></BotonIcono>
                <BotonIcono etiqueta={`Quitar ${x.nombre}`} className="-mr-2" onClick={() => setR({ ...r, ejercicios: r.ejercicios.filter((_, j) => j !== i) })}><Trash2 size={20} aria-hidden /></BotonIcono>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Contador compacto etiqueta="series" entero paso={1} minimo={1} maximo={20} valor={e.series} alCambiar={(series) => cambiar(i, { series })} />
                <Contador compacto etiqueta={x.tipo === 'tiempo' ? 'segundos' : 'repeticiones'} entero paso={x.tipo === 'tiempo' ? 5 : 1} minimo={1} maximo={x.tipo === 'tiempo' ? 3600 : 200} valor={e.reps} alCambiar={(reps) => cambiar(i, { reps })} />
                <Contador compacto etiqueta={x.tipo === 'peso' ? 'kilos' : 'kilos de más'} paso={2.5} maximo={1000} valor={e.peso} alCambiar={(peso) => cambiar(i, { peso })} />
                <Contador compacto etiqueta="descanso, s" entero paso={15} maximo={900} valor={e.descanso} alCambiar={(d) => cambiar(i, { descanso: d })} />
              </div>
            </li>
          )
        })}
      </ul>
      {!r.ejercicios.length && <p className="rounded-[22px] bg-carta p-4.5 text-gris"><strong className="block font-semibold text-tinta">Todavía no hay ejercicios</strong>Añade el primero y ajusta sus series, kilos y descanso.</p>}
      <Boton estilo="borde" onClick={() => setEligiendo(true)}><Plus size={20} aria-hidden />Añadir ejercicio</Boton>
      {r.id && <Boton estilo="peligro" onClick={borrar}>Borrar rutina</Boton>}
      {eligiendo && (
        <Hoja titulo="Añadir ejercicio" alCerrar={() => setEligiendo(false)}>
          <ListaEjercicios añadir alElegir={(x) => {
            if (r.ejercicios.some((e) => e.ejercicioId === x.id)) return avisar('Ya está en la rutina')
            setR({ ...r, ejercicios: [...r.ejercicios, { ejercicioId: x.id, series: 3, reps: x.tipo === 'tiempo' ? 30 : 10, peso: 0, descanso }] })
            setEligiendo(false)
          }} />
        </Hoja>
      )}
    </Pantalla>
  )
}
