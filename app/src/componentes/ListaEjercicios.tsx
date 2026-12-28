import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight, Plus, Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { bd } from '../datos/bd'
import { useEjercicios, useImagen } from '../datos/usar'
import { animacionDe, filtrar } from '../dominio/catalogo'
import { num } from '../dominio/numeros'
import { type Ejercicio, EQUIPOS, GRUPOS } from '../dominio/tipos'
import { useAnimacion } from '../nativo/animaciones'
import { PrimerCuadro } from './Animacion'
import { Posturas } from './Posturas'
import { MiniaturaMuscular } from './MapaMuscular'
import { Fichas } from './ui'
import { useVisible } from './useVisible'

/** Tu foto del ejercicio; si no hay, su animación; y mientras no esté descargada, el dibujo de los músculos. */
export function ImagenEjercicio({ ejercicio, mueve, soloReal, className = '' }: { ejercicio: Ejercicio; mueve?: boolean; soloReal?: boolean; className?: string }) {
  const foto = useLiveQuery(() => bd.fotos.where('ejercicioId').equals(ejercicio.id).first(), [ejercicio.id])
  const url = useImagen(foto?.imagen)
  const caja = useRef<HTMLSpanElement>(null)
  const visible = useVisible(caja) // solo se descarga lo que llegas a ver
  const { dato: animacion } = useAnimacion(visible ? animacionDe(ejercicio.id) : undefined)
  if (soloReal && visible && !url && !animacion) return null // quien la usa ya muestra los músculos por su cuenta
  return (
    <span ref={caja} className={`block shrink-0 overflow-hidden rounded-[14px] bg-verde ${className}`}>
      {url ? <img src={url} alt="" className="size-full object-cover" />
        : animacion ? <span className="block size-full bg-white">{mueve ? <Posturas url={animacion} className="size-full" /> : <PrimerCuadro url={animacion} className="size-full" />}</span>
          : <MiniaturaMuscular principal={ejercicio.grupo} secundarios={ejercicio.secundarios} />}
    </span>
  )
}

const POR_TANDA = 30
const TODOS = 'Todos'
const opciones = <T extends string>(lista: readonly T[]) => [TODOS, ...lista].map((v) => ({ valor: v, texto: v })) as { valor: T | typeof TODOS; texto: string }[]

/** Buscador, filtros y lista. Se usa en la biblioteca y al añadir ejercicios a una rutina. */
export function ListaEjercicios({ alElegir, añadir }: { alElegir: (e: Ejercicio) => void; añadir?: boolean }) {
  const { todos } = useEjercicios()
  const [busqueda, setBusqueda] = useState('')
  const [grupo, setGrupo] = useState<Ejercicio['grupo'] | typeof TODOS>(TODOS)
  const [equipo, setEquipo] = useState<Ejercicio['equipo'] | typeof TODOS>(TODOS)
  const lista = useMemo(() => filtrar(todos, busqueda, grupo === TODOS ? null : grupo, equipo === TODOS ? null : equipo), [todos, busqueda, grupo, equipo])

  // Hay más de mil: se dibujan por tandas, y la siguiente aparece al acercarte al final.
  const [cuantos, setCuantos] = useState(POR_TANDA)
  useEffect(() => setCuantos(POR_TANDA), [busqueda, grupo, equipo])
  const final = useRef<HTMLDivElement>(null)
  const alFinal = useVisible(final, false)
  // Solo al LLEGAR al final: una tanda por llegada, porque 30 filas siempre lo alejan de la vista
  useEffect(() => { if (alFinal) setCuantos((n) => n + POR_TANDA) }, [alFinal])

  const Icono = añadir ? Plus : ChevronRight
  return (
    <>
      <label className="flex items-center gap-2.5 rounded-2xl bg-carta px-4 text-gris focus-within:ring-2 focus-within:ring-acento">
        <Search size={21} aria-hidden />
        <input aria-label="Buscar ejercicio" placeholder="Buscar por nombre" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} enterKeyHint="search" className="h-12 min-w-0 flex-1 bg-transparent text-base text-tinta outline-none placeholder:text-gris" />
      </label>
      <Fichas enLinea etiqueta="Grupo muscular" opciones={opciones(GRUPOS)} elegidas={[grupo]} alElegir={setGrupo} />
      <label className="flex items-center gap-3 text-sm text-gris">
        <span className="flex-1" role="status">{num(lista.length)} {lista.length === 1 ? 'ejercicio' : 'ejercicios'}</span>
        Equipo
        <select value={equipo} onChange={(e) => setEquipo(e.target.value as typeof equipo)} className="h-11 rounded-full border-x-12 border-transparent bg-carta text-[15px] font-semibold text-tinta">
          {opciones(EQUIPOS).map(({ valor, texto }) => <option key={valor} value={valor}>{texto}</option>)}
        </select>
      </label>
      {lista.length === 0 && <p className="rounded-[22px] bg-carta px-6 py-8 text-center text-gris"><strong className="mb-1 block text-lg text-tinta">No hay ejercicios así</strong>Prueba con otro nombre o crea el tuyo.</p>}
      <ul className="flex flex-col gap-2.5">
        {lista.slice(0, cuantos).map((e) => (
          <li key={e.id}>
            <button type="button" onClick={() => alElegir(e)} className="pulsable flex w-full items-center gap-3.5 rounded-[22px] bg-carta py-2 pr-3.5 pl-2 text-left">
              <ImagenEjercicio ejercicio={e} className="h-[70px] w-[76px]" />
              <span className="min-w-0 flex-1">
                <strong className="block text-[17px] leading-snug font-semibold">{e.nombre}</strong>
                <span className="text-sm text-gris">{e.grupo}, {e.equipo.toLowerCase()}</span>
              </span>
              <Icono size={22} className={añadir ? 'text-acento' : 'text-gris'} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <div ref={final} />
    </>
  )
}
