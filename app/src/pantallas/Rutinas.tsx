import { useLiveQuery } from 'dexie-react-hooks'
import { BookOpen, ChevronRight, Dumbbell, Play, Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { avisarError } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, BotonIcono } from '../componentes/ui'
import { bd } from '../datos/bd'
import { empezar } from '../datos/entrenar'
import { useEjercicios } from '../datos/usar'
import { INICIALES } from '../dominio/fechas'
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

export function Rutinas() {
  const navegar = useNavigate()
  const rutinas = useLiveQuery(() => bd.rutinas.toArray())
  const grupos = useGrupos()
  const crear = () => void navegar('/rutinas/nueva')
  // Primero las que tocan antes en la semana
  const orden = [...(rutinas ?? [])].sort((a, b) => Math.min(...a.dias, 7) - Math.min(...b.dias, 7) || a.nombre.localeCompare(b.nombre, 'es'))

  return (
    <Pantalla titulo="Rutinas" acciones={<BotonIcono etiqueta="Crear rutina" className="-mr-3" onClick={crear}><Plus size={26} aria-hidden /></BotonIcono>}>
      {rutinas?.length === 0 && (
        <EstadoVacio Icono={Dumbbell} titulo="Crea tu primera rutina" texto="Elige los ejercicios, las series y los días. Después solo tendrás que empezar.">
          <Boton onClick={crear}><Plus size={20} aria-hidden />Crear rutina</Boton>
        </EstadoVacio>
      )}
      {orden.length > 0 && (
        <ul className="flex flex-col gap-3">
          {orden.map((r) => (
            <li key={r.id} className="rounded-3xl bg-lila p-4.5">
              <Link to={`/rutinas/${r.id}`} className="block">
                <strong className="block text-xl leading-tight font-bold wrap-break-word">{r.nombre}</strong>
                <span className="mt-0.5 block text-[15px] text-gris">{r.ejercicios.length ? grupos(r) : 'Sin ejercicios'}</span>
              </Link>
              <div className="mt-3.5 flex items-center gap-1.5">
                {INICIALES.map((l, i) => <span key={i} aria-hidden className={`grid size-7.5 place-items-center rounded-full text-[13px] font-bold ${r.dias.includes(i) ? 'bg-violeta text-white' : 'bg-white text-gris'}`}>{l}</span>)}
                <BotonIcono etiqueta={`Empezar ${r.nombre}`} disabled={!r.ejercicios.length} className="fondo-violeta ml-auto text-white" onClick={() => empezar(r).then(() => navegar('/entrenar'), avisarError)}><Play size={22} fill="currentColor" aria-hidden /></BotonIcono>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Link to="/ejercicios" className="pulsable flex items-center gap-3.5 rounded-[20px] border border-linea p-3">
        <span className="grid size-13 place-items-center rounded-2xl bg-lila text-violeta"><BookOpen size={25} aria-hidden /></span>
        <span className="flex-1"><strong className="block text-[17px] font-bold">Ejercicios</strong><span className="text-sm text-gris">Tu biblioteca, por músculo</span></span>
        <ChevronRight size={22} className="text-gris" aria-hidden />
      </Link>
      <Boton estilo="borde" onClick={() => empezar().then(() => navegar('/entrenar'), avisarError)}><Play size={20} aria-hidden />Entrenar sin rutina</Boton>
    </Pantalla>
  )
}
