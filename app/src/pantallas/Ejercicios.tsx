import { Plus } from 'lucide-react'
import { useNavigate } from 'react-router'
import { ListaEjercicios } from '../componentes/ListaEjercicios'
import { Pantalla } from '../componentes/Pantalla'
import { BotonIcono } from '../componentes/ui'

export function Ejercicios() {
  const navegar = useNavigate()
  return (
    <Pantalla titulo="Ejercicios" volver acciones={<BotonIcono etiqueta="Crear ejercicio" onClick={() => void navegar('/ejercicios/nuevo')} className="-mr-3"><Plus size={26} aria-hidden /></BotonIcono>}>
      <ListaEjercicios alElegir={(e) => void navegar(`/ejercicios/${e.id}`)} />
    </Pantalla>
  )
}
