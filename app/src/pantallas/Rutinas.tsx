import { useLiveQuery } from 'dexie-react-hooks'
import { Dumbbell, Play, Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { ImagenEjercicio } from '../componentes/ListaEjercicios'
import { CuerpoTrabajado } from '../componentes/MapaMuscular'
import { avisarError } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, BotonIcono } from '../componentes/ui'
import { bd } from '../datos/bd'
import { empezar } from '../datos/entrenar'
import { useEjercicios } from '../datos/usar'
import { minutosAproximados, rutinasDelDia } from '../dominio/entrenos'
import { cuando, textoDias } from '../dominio/fechas'
import type { Grupo, Rutina } from '../dominio/tipos'

/** Grupos musculares de una rutina, sin repetir: «Pecho, tríceps y abdomen». */
export function useGrupos() {
  const { ver } = useEjercicios()
  return (r: Rutina) => {
    const grupos = [...new Set(r.ejercicios.map((e) => ver(e.ejercicioId).grupo))]
    const texto = new Intl.ListFormat('es').format(grupos).toLowerCase()
    return texto.charAt(0).toUpperCase() + texto.slice(1)
  }
}

/** Cuánto trabaja cada músculo una rutina: el que más series tiene vale 1; los que solo ayudan, algo menos. */
export function useFuerza() {
  const { ver } = useEjercicios()
  return (r: Pick<Rutina, 'ejercicios'>) => {
    const series = new Map<Grupo, number>()
    const sumar = (g: Grupo, n: number) => series.set(g, (series.get(g) ?? 0) + n)
    for (const e of r.ejercicios) { const x = ver(e.ejercicioId); sumar(x.grupo, e.series); for (const g of x.secundarios) sumar(g, e.series * 0.3) }
    const mas = Math.max(...series.values(), 1)
    return (g: Grupo) => (series.get(g) ?? 0) / mas
  }
}

/** Las dos mitades de la sección Rutinas. */
export function CambioRutinas({ en }: { en: '/rutinas' | '/ejercicios' }) {
  return (
    <nav aria-label="Rutinas o ejercicios" className="flex rounded-[18px] bg-carta p-1">
      {([['/rutinas', 'Mis rutinas'], ['/ejercicios', 'Ejercicios']] as const).map(([ruta, texto]) => (
        <Link key={ruta} to={ruta} replace aria-current={ruta === en ? 'page' : undefined} className={`grid h-11 flex-1 place-items-center rounded-[14px] font-semibold transition-colors ${ruta === en ? 'bg-acento text-sobre' : ''}`}>{texto}</Link>
      ))}
    </nav>
  )
}

const COLORES = ['bg-verde', 'bg-azul', 'bg-melocoton', 'bg-arena']

export function Rutinas() {
  const navegar = useNavigate()
  const rutinas = useLiveQuery(() => bd.rutinas.toArray())
  // Cuándo hiciste cada una por última vez
  const ultimas = useLiveQuery(async () => new Map((await bd.sesiones.orderBy('inicio').filter((s) => s.fin !== undefined && !!s.rutinaId).toArray()).map((s) => [s.rutinaId!, s.inicio])))
  const deHoy = new Set(rutinasDelDia(rutinas ?? [], new Date()).map((r) => r.id))
  const crear = () => void navegar('/rutinas/nueva')
  // Primero la de hoy; después, según el día de la semana
  const orden = [...(rutinas ?? [])].sort((a, b) => Number(deHoy.has(b.id)) - Number(deHoy.has(a.id)) || Math.min(...a.dias, 7) - Math.min(...b.dias, 7) || a.nombre.localeCompare(b.nombre, 'es'))

  return (
    <Pantalla titulo="Rutinas" acciones={<BotonIcono etiqueta="Crear rutina" className="bg-verde" onClick={crear}><Plus size={24} aria-hidden /></BotonIcono>}>
      <CambioRutinas en="/rutinas" />
      {rutinas?.length === 0 && (
        <EstadoVacio Icono={Dumbbell} titulo="Crea tu primera rutina" texto="Elige los ejercicios, las series y los días. Después solo tendrás que empezar.">
          <Boton onClick={crear}><Plus size={20} aria-hidden />Crear rutina</Boton>
        </EstadoVacio>
      )}
      {orden.length > 0 && (
        <>
          <ul className="flex flex-col gap-3">
            {orden.map((r, i) => <TarjetaRutina key={r.id} rutina={r} hoy={deHoy.has(r.id)} color={COLORES[i % COLORES.length]!} ultima={ultimas?.get(r.id)} />)}
          </ul>
          <Boton estilo="suave" onClick={crear}><Plus size={20} aria-hidden />Crear otra rutina</Boton>
        </>
      )}
      <Boton estilo="borde" onClick={() => empezar().then(() => navegar('/entrenar'), avisarError)}><Play size={20} aria-hidden />Entrenar sin rutina</Boton>
    </Pantalla>
  )
}

function TarjetaRutina({ rutina: r, hoy, color, ultima }: { rutina: Rutina; hoy: boolean; color: string; ultima?: number }) {
  const navegar = useNavigate()
  const { ver } = useEjercicios()
  const fuerza = useFuerza()
  const n = r.ejercicios.length
  return (
    <li className={`flex flex-col gap-3 rounded-[26px] p-4 ${color}`}>
      <Link to={`/rutinas/${r.id}`} className="flex gap-2">
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-[15px] font-medium">{hoy && <b className="rounded-full bg-acento px-2.5 py-0.5 text-sm font-semibold text-sobre">Hoy</b>}{textoDias(r.dias)}</span>
          <strong className="mt-1 block text-[26px] leading-[1.1] font-semibold wrap-break-word">{r.nombre}</strong>
          <span className="mt-1.5 block text-[15px]">{n ? `${n} ${n === 1 ? 'ejercicio' : 'ejercicios'}, unos ${minutosAproximados(r)} min` : 'Sin ejercicios'}</span>
          {ultima !== undefined && <span className="block text-[15px]">Última vez: {cuando(new Date(ultima)).toLowerCase()}</span>}
        </span>
        <CuerpoTrabajado fuerza={fuerza(r)} className="h-29 shrink-0" />
      </Link>
      <div className="flex items-center justify-between gap-3">
        <span aria-hidden className="flex -space-x-2">
          {r.ejercicios.slice(0, n > 4 ? 3 : 4).map((e) => <ImagenEjercicio key={e.ejercicioId} ejercicio={ver(e.ejercicioId)} className={`size-10 min-[400px]:size-12 ring-2 ring-fondo ${color}`} />)}
          {n > 4 && <b className="z-1 grid size-10 min-[400px]:size-12 place-items-center rounded-[14px] bg-fondo text-[15px] font-semibold">+{n - 3}</b>}
        </span>
        <Boton className="shrink-0" aria-label={`Empezar ${r.nombre}`} disabled={!n} onClick={() => empezar(r).then(() => navegar('/entrenar'), avisarError)}><Play size={19} fill="currentColor" aria-hidden />Empezar</Boton>
      </div>
    </li>
  )
}
