import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { bd } from '../datos/bd'
import { useEjercicios, useImagen } from '../datos/usar'
import { filtrar } from '../dominio/catalogo'
import { type Ejercicio, GRUPOS, type Grupo } from '../dominio/tipos'
import { MiniaturaMuscular } from './MapaMuscular'
import { Fichas } from './ui'

/** Tu foto del ejercicio, o el dibujo de los músculos si no has puesto ninguna. */
export function ImagenEjercicio({ ejercicio, className = '' }: { ejercicio: Ejercicio; className?: string }) {
  const foto = useLiveQuery(() => bd.fotos.where('ejercicioId').equals(ejercicio.id).first(), [ejercicio.id])
  const url = useImagen(foto?.imagen)
  return (
    <span className={`block shrink-0 overflow-hidden rounded-[14px] bg-lila ${className}`}>
      {url ? <img src={url} alt="" className="size-full object-cover" /> : <MiniaturaMuscular principal={ejercicio.grupo} secundarios={ejercicio.secundarios} />}
    </span>
  )
}

/** Buscador, filtros y lista. Se usa en la biblioteca y al añadir ejercicios a una rutina. */
export function ListaEjercicios({ alElegir, añadir }: { alElegir: (e: Ejercicio) => void; añadir?: boolean }) {
  const { todos } = useEjercicios()
  const [busqueda, setBusqueda] = useState('')
  const [grupo, setGrupo] = useState<Grupo | 'Todos'>('Todos')
  const lista = filtrar(todos, busqueda, grupo === 'Todos' ? null : grupo)
  const Icono = añadir ? Plus : ChevronRight
  return (
    <>
      <label className="flex items-center gap-2.5 rounded-2xl bg-lila px-4 text-gris focus-within:ring-2 focus-within:ring-violeta">
        <Search size={21} aria-hidden />
        <input aria-label="Buscar ejercicio" placeholder="Buscar por nombre" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} enterKeyHint="search" className="h-12 min-w-0 flex-1 bg-transparent text-base text-tinta outline-none placeholder:text-gris" />
      </label>
      <Fichas enLinea etiqueta="Grupo muscular" opciones={(['Todos', ...GRUPOS] as const).map((g) => ({ valor: g, texto: g }))} elegidas={[grupo]} alElegir={setGrupo} />
      {lista.length === 0 && <p className="rounded-3xl bg-lila px-6 py-8 text-center text-gris"><strong className="mb-1 block text-lg text-tinta">No hay ejercicios así</strong>Prueba con otro nombre o crea el tuyo.</p>}
      <ul className="flex flex-col gap-2.5">
        {lista.map((e) => (
          <li key={e.id}>
            <button type="button" onClick={() => alElegir(e)} className="pulsable flex w-full items-center gap-3.5 rounded-[20px] border border-linea py-2 pr-3 pl-2 text-left">
              <ImagenEjercicio ejercicio={e} className="h-[70px] w-[76px]" />
              <span className="min-w-0 flex-1">
                <strong className="block text-[17px] leading-snug font-bold">{e.nombre}</strong>
                <span className="text-sm text-gris">{e.grupo}, {e.equipo.toLowerCase()}</span>
              </span>
              <Icono size={22} className={añadir ? 'text-violeta' : 'text-gris'} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
