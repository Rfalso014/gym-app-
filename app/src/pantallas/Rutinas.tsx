import { useLiveQuery } from 'dexie-react-hooks'
import { Dumbbell, Play, Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { avisarError } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, BotonIcono } from '../componentes/ui'
import { bd } from '../datos/bd'
import { empezar } from '../datos/entrenar'
import { useEjercicios } from '../datos/usar'
import { minutosAproximados } from '../dominio/entrenos'
import { textoDias } from '../dominio/fechas'
import type { Rutina } from '../dominio/tipos'

/** Grupos musculares de una rutina, sin repetir: «Pecho, tríceps y abdomen». */
export function useGrupos() {
  const { ver } = useEjercicios()
  return (r: Rutina) => {
    const grupos = [...new Set(r.ejercicios.map((e) => ver(e.ejercicioId).grupo))]
    const texto = new Intl.ListFormat('es').format(grupos).toLowerCase()
    return texto.charAt(0).toUpperCase() + texto.slice(1)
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
  const crear = () => void navegar('/rutinas/nueva')
  // Primero las que tocan antes en la semana
  const orden = [...(rutinas ?? [])].sort((a, b) => Math.min(...a.dias, 7) - Math.min(...b.dias, 7) || a.nombre.localeCompare(b.nombre, 'es'))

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
            {orden.map((r, i) => (
              <li key={r.id} className={`flex items-center gap-3 rounded-[22px] p-4.5 ${COLORES[i % COLORES.length]}`}>
                <Link to={`/rutinas/${r.id}`} className="min-w-0 flex-1">
                  <span className="text-sm font-semibold">{textoDias(r.dias)}</span>
                  <strong className="block text-[22px] leading-tight font-semibold wrap-break-word">{r.nombre}</strong>
                  <span className="mt-0.5 block text-[15px]">{r.ejercicios.length ? `${r.ejercicios.length} ${r.ejercicios.length === 1 ? 'ejercicio' : 'ejercicios'}, unos ${minutosAproximados(r)} min` : 'Sin ejercicios'}</span>
                </Link>
                <BotonIcono etiqueta={`Empezar ${r.nombre}`} disabled={!r.ejercicios.length} className="size-14 bg-acento text-sobre" onClick={() => empezar(r).then(() => navegar('/entrenar'), avisarError)}><Play size={23} fill="currentColor" aria-hidden /></BotonIcono>
              </li>
            ))}
          </ul>
          <Boton estilo="suave" onClick={crear}><Plus size={20} aria-hidden />Crear otra rutina</Boton>
        </>
      )}
      <Boton estilo="borde" onClick={() => empezar().then(() => navegar('/entrenar'), avisarError)}><Play size={20} aria-hidden />Entrenar sin rutina</Boton>
    </Pantalla>
  )
}
