const FORMA = 'M55 21C58 35 77 42 77 62C77 76 67 86 54 86C41 86 31 76 31 63C31 53 37 47 40 38C44 41 46 45 46.500 49C52 42 55 32 55 21Z'

/** La llama de un día entrenado. Siempre naranja, elijas el color que elijas. `apagada`: un día que falta para tu meta. */
export function Llama({ apagada, className = '' }: { apagada?: boolean; className?: string }) {
  return (
    <svg viewBox="29 19 50 69" aria-hidden className={className}>
      <path d={FORMA} fill={apagada ? 'var(--pista)' : '#f79a35'} />
      {/* El centro es oscuro para que el número blanco se lea encima */}
      {!apagada && <path d={FORMA} fill="#c43c10" transform="translate(54 86) scale(.84) translate(-54 -86)" />}
    </svg>
  )
}
