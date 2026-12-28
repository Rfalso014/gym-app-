import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Contador } from '../componentes/Contador'
import { Hoja } from '../componentes/Hoja'
import { ImagenEjercicio, ListaEjercicios } from '../componentes/ListaEjercicios'
import { CuerpoTrabajado } from '../componentes/MapaMuscular'
import { avisar, avisarError, confirmar } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, BotonIcono, Campo, Titulo } from '../componentes/ui'
import { bd, nuevoId } from '../datos/bd'
import { useAjustes, useEjercicios } from '../datos/usar'
import { minutosAproximados } from '../dominio/entrenos'
import { INICIALES } from '../dominio/fechas'
import { num } from '../dominio/numeros'
import { type EjercicioDeRutina, esquemaRutina, type Rutina } from '../dominio/tipos'
import { actualizarRecordatorios } from '../nativo/avisos'
import { useVolver } from '../nativo/botonAtras'
import { useFuerza } from './Rutinas'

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
  const [abierto, setAbierto] = useState<string>() // el ejercicio que se está ajustando
  const fuerza = useFuerza()
  const series = r.ejercicios.reduce((n, e) => n + e.series, 0)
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
      {r.ejercicios.length > 0 && (
        <section className="flex items-center gap-3 rounded-[26px] bg-verde p-4">
          <p className="flex-1 text-[15px]"><strong className="block text-xl font-semibold">Así queda</strong>{series} {series === 1 ? 'serie' : 'series'}, unos {minutosAproximados(r)} min</p>
          <CuerpoTrabajado fuerza={fuerza(r)} className="h-29 shrink-0" />
        </section>
      )}
      <Titulo extra={r.ejercicios.length > 1 && 'Toca uno para ajustarlo'}>Ejercicios</Titulo>
      <ul className="-mt-2 flex flex-col gap-2.5 empty:hidden">
        {r.ejercicios.map((e, i) => {
          const x = ver(e.ejercicioId)
          const si = abierto === e.ejercicioId
          return (
            <li key={e.ejercicioId} className={`rounded-[22px] p-2.5 transition-colors ${si ? 'bg-melocoton' : 'bg-carta'}`}>
              <button type="button" aria-expanded={si} onClick={() => setAbierto(si ? undefined : e.ejercicioId)} className="flex w-full items-center gap-3 text-left">
                <ImagenEjercicio ejercicio={x} className="size-16" />
                <span className="min-w-0 flex-1"><strong className="block text-[17px] leading-snug font-semibold">{x.nombre}</strong><span className={`text-[15px] ${si ? '' : 'text-gris'}`}>{e.series} × {e.reps}{x.tipo === 'tiempo' ? ' s' : ''}{e.peso > 0 && `, ${num(e.peso, 2)} kg`}, descanso {e.descanso} s</span></span>
                <ChevronDown size={22} aria-hidden className={`mr-1.5 shrink-0 transition-transform ${si ? 'rotate-180' : ''}`} />
              </button>
              {si && (
                <div className="salta flex flex-col gap-2 pt-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <Contador compacto etiqueta="series" entero paso={1} minimo={1} maximo={20} valor={e.series} alCambiar={(v) => cambiar(i, { series: v })} />
                    <Contador compacto etiqueta={x.tipo === 'tiempo' ? 'segundos' : 'repeticiones'} entero paso={x.tipo === 'tiempo' ? 5 : 1} minimo={1} maximo={x.tipo === 'tiempo' ? 3600 : 200} valor={e.reps} alCambiar={(reps) => cambiar(i, { reps })} />
                    <Contador compacto etiqueta={x.tipo === 'peso' ? 'kilos' : 'kilos de más'} paso={2.5} maximo={1000} valor={e.peso} alCambiar={(peso) => cambiar(i, { peso })} />
                    <Contador compacto etiqueta="descanso, s" entero paso={15} maximo={900} valor={e.descanso} alCambiar={(d) => cambiar(i, { descanso: d })} />
                  </div>
                  <div className="flex gap-2">
                    <BotonIcono etiqueta={`Subir ${x.nombre}`} className="bg-fondo" disabled={i === 0} onClick={() => mover(i, i - 1)}><ArrowUp size={20} aria-hidden /></BotonIcono>
                    <BotonIcono etiqueta={`Bajar ${x.nombre}`} className="bg-fondo" disabled={i === r.ejercicios.length - 1} onClick={() => mover(i, i + 1)}><ArrowDown size={20} aria-hidden /></BotonIcono>
                    <Boton estilo="claro" aria-label={`Quitar ${x.nombre}`} className="ml-auto min-h-12" onClick={() => setR({ ...r, ejercicios: r.ejercicios.filter((_, j) => j !== i) })}><Trash2 size={19} aria-hidden />Quitar</Boton>
                  </div>
                </div>
              )}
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
            setAbierto(x.id) // recién añadido: lo normal es ajustarlo
            setEligiendo(false)
          }} />
        </Hoja>
      )}
    </Pantalla>
  )
}
