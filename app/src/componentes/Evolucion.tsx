import { type Aspecto, NIVELES, textoNivel } from '../dominio/companero'
import { Figura } from './Figura'
import { Barra } from './Grafica'

/** Cuánto falta para que tu compañero se ponga más fuerte. */
export function Nivel({ nivel, dias }: { nivel: number; dias: number }) {
  const ahora = NIVELES[nivel]!, sigue = NIVELES[nivel + 1]
  return (
    <div className="flex flex-col gap-2">
      <p><strong className="block text-xl leading-tight font-semibold">Nivel {nivel + 1}: {ahora.nombre}</strong><span className="text-[15px]">{textoNivel(dias)}</span></p>
      <Barra clara nombre="Camino al siguiente nivel" parte={sigue ? (dias - ahora.dias) / (sigue.dias - ahora.dias) : 1} />
    </div>
  )
}

/** Los ocho cuerpos, del primero al último. Los que faltan se ven apagados. */
export function Evolucion({ de, actual }: { de: Aspecto; actual: number }) {
  return (
    <ol aria-label="Niveles" className="grid grid-cols-4 gap-2">
      {NIVELES.map((n, nivel) => (
        <li key={n.dias} aria-current={nivel === actual ? 'step' : undefined} className={`flex min-w-0 flex-col items-center rounded-2xl bg-carta px-1 pt-2.5 pb-2 text-center ${nivel === actual ? 'ring-3 ring-acento ring-inset' : ''}`}>
          <Figura de={{ ...de, nivel }} className={`w-full ${nivel > actual ? 'opacity-35 grayscale' : ''}`} />
          <strong className="mt-1 text-[13px] leading-tight font-semibold">{n.nombre}</strong>
          <span className="text-[13px] text-gris">{n.dias === 0 ? 'Al empezar' : `${n.dias} días`}</span>
        </li>
      ))}
    </ol>
  )
}
