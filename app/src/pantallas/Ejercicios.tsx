import { Plus } from 'lucide-react'
import { useNavigate } from 'react-router'
import { ListaEjercicios } from '../componentes/ListaEjercicios'
import { Pantalla } from '../componentes/Pantalla'
import { BotonIcono } from '../componentes/ui'
import { CambioRutinas } from './Rutinas'

export function Ejercicios() {
  const navegar = useNavigate()
  return (
    <Pantalla titulo="Ejercicios" acciones={<BotonIcono etiqueta="Crear ejercicio" onClick={() => void navegar('/ejercicios/nuevo')} className="bg-verde"><Plus size={24} aria-hidden /></BotonIcono>}>
      <CambioRutinas en="/ejercicios" />
      <ListaEjercicios alElegir={(e) => void navegar(`/ejercicios/${e.id}`)} />
    </Pantalla>
  )
}
