import { type Aspecto, NIVELES, textoNivel } from '../dominio/companero'
import { Figura } from './Figura'
import { Barra } from './Grafica'

/** Cuánto falta para que tu compañero se ponga más fuerte. */
export function Nivel({ de, dias }: { de: Aspecto; dias: number }) {
  const ahora = NIVELES[de.nivel]!, sigue = NIVELES[de.nivel + 1]
  return (
    <div className="flex flex-col gap-2">
      <p><strong className="block text-xl leading-tight font-semibold">Nivel {de.nivel + 1}: {ahora.nombre}</strong><span className="text-[15px]">{textoNivel(dias)}</span></p>
      <Barra clara nombre="Camino al siguiente nivel" parte={sigue ? (dias - ahora.dias) / (sigue.dias - ahora.dias) : 1} />
    </div>
  )
}

/** Los ocho cuerpos, del primero al último. Los que faltan se ven apagados. */
export function Evolucion({ de }: { de: Aspecto }) {
  return (
    <ol aria-label="Niveles" className="grid grid-cols-4 gap-2">
      {NIVELES.map((n, nivel) => (
        <li key={n.dias} aria-current={nivel === de.nivel ? 'step' : undefined} className={`flex min-w-0 flex-col items-center rounded-2xl bg-carta px-1 pt-2.5 pb-2 text-center ${nivel === de.nivel ? 'ring-3 ring-acento ring-inset' : ''}`}>
          <Figura de={{ ...de, nivel }} className={`w-full ${nivel > de.nivel ? 'opacity-35 grayscale' : ''}`} />
          <strong className="mt-1 text-[13px] leading-tight font-semibold">{n.nombre}</strong>
          <span className="text-[13px] text-gris">{n.dias === 0 ? 'Al empezar' : `${n.dias} días`}</span>
        </li>
      ))}
    </ol>
  )
}
