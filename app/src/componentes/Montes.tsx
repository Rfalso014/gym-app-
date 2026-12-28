/** Montañas en capas, con el color de la app. Decoran Inicio, el descanso y el final del entreno. */
export function Montes({ sol, cielo = 'melocoton', className = '' }: { sol?: boolean; cielo?: 'melocoton' | 'verde'; className?: string }) {
  // Cada capa se mezcla con el cielo en vez de ser transparente: así el sol queda detrás de verdad
  const capa = (parte: number, color = '--monte') => `color-mix(in srgb, var(${color}) ${parte}%, var(--${cielo}))`
  return (
    <svg viewBox="0 0 390 300" preserveAspectRatio="xMidYMax slice" aria-hidden className={className}>
      {/* Asoma entre dos montes, por debajo de la fecha */}
      {sol && <circle cx="84" cy="172" r="32" fill="var(--musculo)" opacity=".85" />}
      <path d="M0 190l52-46 34 26 58-66 46 50 40-32 62 60 40-34 58 50v102H0z" fill={capa(24)} />
      <path d="M144 104l46 50-20 2-16-18-18 14-26 4z" fill={capa(55, '--nieve')} />
      <path d="M0 226l64-44 48 34 66-52 58 48 54-36 100 56v68H0z" fill={capa(52)} />
      <path d="M0 262c60-34 120-26 180-10s130 10 210-22v70H0z" fill={capa(90)} />
    </svg>
  )
}
