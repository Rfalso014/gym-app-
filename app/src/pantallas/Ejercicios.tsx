import { ChevronRight, Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { DibujoMaquina } from '../componentes/GuiaMaquina'
import { ListaEjercicios } from '../componentes/ListaEjercicios'
import { Pantalla } from '../componentes/Pantalla'
import { BotonIcono } from '../componentes/ui'
import { CambioRutinas } from './Rutinas'

export function Ejercicios() {
  const navegar = useNavigate()
  return (
    <Pantalla titulo="Ejercicios" acciones={<BotonIcono etiqueta="Crear ejercicio" onClick={() => void navegar('/ejercicios/nuevo')} className="bg-verde"><Plus size={24} aria-hidden /></BotonIcono>}>
      <CambioRutinas en="/ejercicios" />
      <Link to="/maquinas" className="pulsable flex items-center gap-3.5 rounded-[22px] bg-azul py-2 pr-3.5 pl-3">
        <DibujoMaquina id="polea-alta" className="size-16 shrink-0" />
        <span className="min-w-0 flex-1"><strong className="block text-[17px] leading-snug font-semibold">Guía de máquinas</strong><span className="text-sm text-gris">Cómo se ajustan y para qué son</span></span>
        <ChevronRight size={22} className="text-gris" aria-hidden />
      </Link>
      <ListaEjercicios alElegir={(e) => void navegar(`/ejercicios/${e.id}`)} />
    </Pantalla>
  )
}
