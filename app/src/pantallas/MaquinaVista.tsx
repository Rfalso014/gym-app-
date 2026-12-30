import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { GuiaMaquina } from '../componentes/GuiaMaquina'
import { ImagenEjercicio } from '../componentes/ListaEjercicios'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, Fichas, Titulo } from '../componentes/ui'
import { ejerciciosDe, gruposDe, MAQUINAS } from '../dominio/maquinas'
import type { Grupo } from '../dominio/tipos'

const DE_ENTRADA = 8

/** Una máquina: cómo se ajusta y qué puedes hacer en ella. */
export function MaquinaVista() {
  const { id } = useParams()
  const maquina = MAQUINAS.find((m) => m.id === id)
  const [grupo, setGrupo] = useState<Grupo | 'Todos'>('Todos')
  const [entera, setEntera] = useState(false)
  if (!maquina) return <Navigate to="/maquinas" replace />
  const todos = ejerciciosDe(maquina)
  const grupos = gruposDe(todos)
  const lista = grupo === 'Todos' ? todos : todos.filter((e) => e.grupo === grupo)
  return (
    <Pantalla titulo={maquina.nombre} volver>
      <GuiaMaquina maquina={maquina} />
      <section className="flex flex-col gap-3">
        <Titulo extra={`${lista.length} ${lista.length === 1 ? 'ejercicio' : 'ejercicios'}`}>Qué puedes hacer aquí</Titulo>
        {todos.length > DE_ENTRADA && grupos.length > 1 && <Fichas enLinea etiqueta="Grupo muscular" opciones={(['Todos', ...grupos] as const).map((g) => ({ valor: g, texto: g }))} elegidas={[grupo]} alElegir={(g) => { setGrupo(g); setEntera(false) }} />}
        <ul className="flex flex-col gap-2.5">
          {(entera ? lista : lista.slice(0, DE_ENTRADA)).map((e) => (
            <li key={e.id}>
              <Link to={`/ejercicios/${e.id}`} className="pulsable flex items-center gap-3.5 rounded-[22px] bg-carta py-2 pr-3.5 pl-2">
                <ImagenEjercicio ejercicio={e} className="h-[70px] w-[76px]" />
                <span className="min-w-0 flex-1"><strong className="block text-[17px] leading-snug font-semibold">{e.nombre}</strong><span className="text-sm text-gris">{e.grupo}</span></span>
                <ChevronRight size={22} className="text-gris" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
        {!entera && lista.length > DE_ENTRADA && <Boton estilo="suave" onClick={() => setEntera(true)}>Ver los {lista.length}</Boton>}
      </section>
    </Pantalla>
  )
}
