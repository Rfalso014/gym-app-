import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { avisar, avisarError, confirmar } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, Campo, Fichas } from '../componentes/ui'
import { bd, nuevoId } from '../datos/bd'
import { useEjercicios } from '../datos/usar'
import { normalizar } from '../dominio/catalogo'
import { type Ejercicio, EQUIPOS, esquemaEjercicio, GRUPOS } from '../dominio/tipos'
import { useVolver } from '../nativo/botonAtras'

const opciones = <T extends string>(lista: readonly T[]) => lista.map((v) => ({ valor: v, texto: v }))
const VACIO: Ejercicio = { id: '', nombre: '', grupo: 'Pecho', secundarios: [], equipo: 'Sin equipo', tipo: 'peso', instrucciones: [] }

/** Crear un ejercicio propio o editar uno que ya creaste. */
export function EjercicioFormulario() {
  const { id } = useParams()
  const { cargado, ver, existe } = useEjercicios()
  if (id && !cargado) return null
  return <Formulario key={id} inicial={id && existe(id) ? ver(id) : VACIO} />
}

function Formulario({ inicial }: { inicial: Ejercicio }) {
  const [e, setE] = useState(inicial)
  const [pasos, setPasos] = useState(inicial.instrucciones.join('\n'))
  const [error, setError] = useState<{ nombre?: string; video?: string }>({})
  const { todos } = useEjercicios()
  const navegar = useNavigate()
  const volver = useVolver()
  const poner = (c: Partial<Ejercicio>) => setE({ ...e, ...c })

  async function guardar() {
    const nombre = e.nombre.trim()
    if (nombre.length < 2) return setError({ nombre: 'Escribe un nombre' })
    if (todos.some((o) => o.id !== e.id && normalizar(o.nombre) === normalizar(nombre))) return setError({ nombre: 'Ya existe un ejercicio con ese nombre' })
    const video = e.video?.trim() || undefined
    if (video && !/^https:\/\/\S+$/.test(video)) return setError({ video: 'Debe empezar por https://' })
    try {
      const listo = esquemaEjercicio.parse({ ...e, id: e.id || nuevoId(), nombre, video, secundarios: e.secundarios.filter((g) => g !== e.grupo), instrucciones: pasos.split('\n').map((p) => p.trim()).filter(Boolean) })
      await bd.ejercicios.put(listo)
      avisar('Ejercicio guardado')
      void (e.id ? volver() : navegar(`/ejercicios/${listo.id}`, { replace: true }))
    } catch (fallo) { avisarError(fallo) }
  }

  async function borrar() {
    const usado = await bd.series.where('ejercicioId').equals(e.id).count()
    const rutinas = (await bd.rutinas.toArray()).filter((r) => r.ejercicios.some((x) => x.ejercicioId === e.id))
    if (usado || rutinas.length) return avisar(rutinas.length ? `Está en la rutina «${rutinas[0]!.nombre}». Quítalo de ahí primero.` : 'Tiene entrenamientos guardados y no se puede borrar.')
    if (!(await confirmar({ titulo: '¿Borrar este ejercicio?', texto: 'También se borra su foto. No se puede deshacer.', boton: 'Borrar', peligro: true }))) return
    await bd.transaction('rw', bd.ejercicios, bd.fotos, async () => {
      await bd.ejercicios.delete(e.id)
      await bd.fotos.where('ejercicioId').equals(e.id).delete()
    })
    void navegar('/ejercicios', { replace: true })
  }

  return (
    <Pantalla titulo={e.id ? 'Editar ejercicio' : 'Crear ejercicio'} volver pie={<Boton className="w-full" onClick={guardar}>Guardar ejercicio</Boton>}>
      <Campo etiqueta="Nombre" value={e.nombre} maxLength={60} error={error.nombre} onChange={(x) => { poner({ nombre: x.target.value }); setError({}) }} />
      <section className="flex flex-col gap-2"><h2 className="text-sm font-semibold">Músculo principal</h2><Fichas etiqueta="Músculo principal" opciones={opciones(GRUPOS)} elegidas={[e.grupo]} alElegir={(grupo) => poner({ grupo })} /></section>
      <section className="flex flex-col gap-2"><h2 className="text-sm font-semibold">Músculos que ayudan</h2><Fichas etiqueta="Músculos que ayudan" opciones={opciones(GRUPOS.filter((g) => g !== e.grupo))} elegidas={e.secundarios} alElegir={(g) => poner({ secundarios: e.secundarios.includes(g) ? e.secundarios.filter((x) => x !== g) : [...e.secundarios, g] })} /></section>
      <section className="flex flex-col gap-2"><h2 className="text-sm font-semibold">Equipo</h2><Fichas etiqueta="Equipo" opciones={opciones(EQUIPOS)} elegidas={[e.equipo]} alElegir={(equipo) => poner({ equipo })} /></section>
      <section className="flex flex-col gap-2"><h2 className="text-sm font-semibold">Qué se anota</h2><Fichas etiqueta="Qué se anota" opciones={[{ valor: 'peso', texto: 'Kilos y repeticiones' }, { valor: 'cuerpo', texto: 'Repeticiones' }, { valor: 'tiempo', texto: 'Segundos' }] as const} elegidas={[e.tipo]} alElegir={(tipo) => poner({ tipo })} /></section>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">Instrucciones
        <textarea value={pasos} onChange={(x) => setPasos(x.target.value)} rows={5} maxLength={2000} placeholder="Un paso en cada línea" className="rounded-2xl bg-carta p-4 text-base font-normal placeholder:text-gris" />
      </label>
      <Campo etiqueta="Enlace a un video" type="url" inputMode="url" placeholder="https://" value={e.video ?? ''} error={error.video} ayuda="Opcional. Se abre en el navegador." onChange={(x) => { poner({ video: x.target.value }); setError({}) }} />
      {e.id && <Boton estilo="peligro" onClick={borrar}>Borrar ejercicio</Boton>}
    </Pantalla>
  )
}
