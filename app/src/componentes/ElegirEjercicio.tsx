import { Check } from 'lucide-react'
import { useState } from 'react'
import type { Ejercicio } from '../dominio/tipos'
import { ComoSeHace } from './ComoSeHace'
import { Hoja } from './Hoja'
import { ListaEjercicios } from './ListaEjercicios'
import { avisar } from './Mensajes'
import { Boton } from './ui'

type Props = {
  titulo?: string
  /** Los que ya están: salen marcados */
  elegidos?: string[]
  /** Se pueden elegir varios seguidos sin salir de la lista */
  varios?: boolean
  filtro?: (e: Ejercicio) => boolean
  alElegir: (e: Ejercicio) => void
  alQuitar?: (id: string) => void
  alCerrar: () => void
}

/**
 * Elegir ejercicios en dos pasos: tocas uno, lo ves en grande y decides.
 * En la lista no hay botones de añadir, así un toque equivocado no cambia nada.
 */
export function ElegirEjercicio({ titulo = 'Añadir ejercicio', elegidos = [], varios, filtro, alElegir, alQuitar, alCerrar }: Props) {
  const [viendo, setViendo] = useState<Ejercicio>()
  const ya = viendo && elegidos.includes(viendo.id)
  const n = elegidos.length
  return (
    <Hoja alta titulo={titulo} alCerrar={alCerrar} pie={varios && n > 0 && <Boton className="w-full" onClick={alCerrar}>Listo, {n} {n === 1 ? 'ejercicio' : 'ejercicios'}</Boton>}>
      <ListaEjercicios tarjetas elegidos={elegidos} filtro={filtro} alElegir={setViendo} />
      {/* Encima de la lista, no en su lugar: al volver, sigues donde estabas */}
      {viendo && (
        <Hoja alta titulo={viendo.nombre} alCerrar={() => setViendo(undefined)} pie={
          <div className="grid grid-cols-2 gap-2.5">
            <Boton estilo="suave" onClick={() => setViendo(undefined)}>Volver</Boton>
            {!ya ? <Boton onClick={() => { alElegir(viendo); if (varios) { avisar(`Añadido: ${viendo.nombre}`); setViendo(undefined) } }}><Check size={20} strokeWidth={2.6} aria-hidden />Elegir</Boton>
              : alQuitar ? <Boton estilo="peligro" onClick={() => { alQuitar(viendo.id); setViendo(undefined) }}>Quitar</Boton>
              : <Boton disabled>Ya está</Boton>}
          </div>
        }>
          <ComoSeHace ejercicio={viendo} />
        </Hoja>
      )}
    </Hoja>
  )
}
