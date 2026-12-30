import { useState } from 'react'
import { Link } from 'react-router'
import { DibujoMaquina } from '../componentes/GuiaMaquina'
import { Pantalla } from '../componentes/Pantalla'
import { Fichas } from '../componentes/ui'
import { ejerciciosDe, gruposDe, MAQUINAS } from '../dominio/maquinas'
import { GRUPOS, type Grupo } from '../dominio/tipos'

const COLORES = ['bg-verde', 'bg-azul', 'bg-arena', 'bg-melocoton']

/** Todas las máquinas, con filtro por músculo. */
export function Maquinas() {
  const [grupo, setGrupo] = useState<Grupo | 'Todas'>('Todas')
  // El color se decide antes de filtrar: así cada máquina conserva siempre el suyo
  const todas = MAQUINAS.map((m, i) => ({ ...m, lista: ejerciciosDe(m), color: COLORES[i % COLORES.length] }))
  const visibles = todas.filter((m) => grupo === 'Todas' || gruposDe(m.lista).includes(grupo))
  return (
    <Pantalla titulo="Máquinas" volver>
      <Fichas enLinea etiqueta="Grupo muscular" opciones={(['Todas', ...GRUPOS] as const).map((g) => ({ valor: g, texto: g }))} elegidas={[grupo]} alElegir={setGrupo} />
      <ul className="grid grid-cols-2 gap-2.5">
        {visibles.map((m) => {
          const n = grupo === 'Todas' ? m.lista.length : m.lista.filter((e) => e.grupo === grupo).length
          return (
            <li key={m.id} className="min-w-0">
              <Link to={`/maquinas/${m.id}`} className={`pulsable flex h-full flex-col rounded-[22px] p-3.5 pt-3 ${m.color}`}>
                <DibujoMaquina id={m.id} className="mb-2 h-26 w-full" />
                <strong className="leading-tight font-semibold wrap-break-word">{m.nombre}</strong>
                <span className="mt-1 text-sm text-gris">{n} {n === 1 ? 'ejercicio' : 'ejercicios'}</span>
              </Link>
            </li>
          )
        })}
      </ul>
      <p className="text-[15px] leading-relaxed text-gris">Cada marca cambia un poco. Si la de tu gimnasio es distinta, pregunta a quien esté en la sala.</p>
    </Pantalla>
  )
}
