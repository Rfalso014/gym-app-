import type { Grupo } from '../dominio/tipos'

// Dibujo propio del cuerpo, de frente y de espaldas. Colorea los músculos que trabaja cada ejercicio.
// Al ser un dibujo hecho con código no ocupa casi nada, no necesita internet y no tiene derechos de terceros.
const DETRAS: Grupo[] = ['Espalda', 'Tríceps', 'Glúteos', 'Pantorrillas']
const ABAJO: Grupo[] = ['Piernas', 'Glúteos', 'Pantorrillas']
const BASE = '#d3c8f6'

type Props = { principal: Grupo; secundarios?: readonly Grupo[] }

function Cuerpo({ principal, secundarios = [], detras }: Props & { detras: boolean }) {
  const color = (g: Grupo) => (g === principal ? '#4b22d6' : secundarios.includes(g) ? '#9676f3' : BASE)
  /** Pareja de óvalos: el mismo músculo a izquierda y derecha */
  const par = (g: Grupo, x: number, y: number, rx: number, ry: number, giro = 0) => (
    <g fill={color(g)}>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${giro} ${x} ${y})`} />
      <ellipse cx={100 - x} cy={y} rx={rx} ry={ry} transform={`rotate(${-giro} ${100 - x} ${y})`} />
    </g>
  )
  return (
    <>
      <g fill={BASE}>
        <circle cx="50" cy="15" r="10.5" />
        <path d="M45 24h10v9H45zM31 36Q50 28 69 36L66 72 65 98H35L34 72z" />
        <circle cx="13.500" cy="104" r="4.500" /><circle cx="86.500" cy="104" r="4.500" />
        <ellipse cx="38" cy="196" rx="7.500" ry="3.500" /><ellipse cx="62" cy="196" rx="7.500" ry="3.500" />
      </g>
      {par('Hombros', 27.5, 42, 8, 8.5)}
      {par(detras ? 'Tríceps' : 'Bíceps', 22.5, 61, 5.8, 12, 10)}
      {par('Antebrazos', 17, 86, 4.8, 13.5, 10)}
      {detras ? (
        <>
          <path d="M34 39Q50 33 66 39L63.500 68Q56 80 50 84 44 80 36.500 68z" fill={color('Espalda')} />
          {par('Glúteos', 41.5, 99, 9, 9)}
          {par('Piernas', 40.5, 130, 8.5, 20)}
        </>
      ) : (
        <>
          <g fill={color('Pecho')}><rect x="34" y="39" width="15.300" height="17" rx="6" /><rect x="50.700" y="39" width="15.300" height="17" rx="6" /></g>
          <g fill={color('Abdomen')}>{[59, 69.5, 80].map((y) => <g key={y}><rect x="40.500" y={y} width="9" height="9" rx="3" /><rect x="50.500" y={y} width="9" height="9" rx="3" /></g>)}</g>
          {par('Piernas', 40, 123, 9.5, 26)}
        </>
      )}
      {par('Pantorrillas', 39.5, 172, 6.5, 19)}
    </>
  )
}

/** Miniatura recortada a la zona que trabaja. */
export function MiniaturaMuscular({ principal, secundarios }: Props) {
  return (
    <svg viewBox={ABAJO.includes(principal) ? '0 84 100 116' : '4 0 92 107'} className="size-full" aria-hidden>
      <Cuerpo principal={principal} secundarios={secundarios} detras={DETRAS.includes(principal)} />
    </svg>
  )
}

/** Las dos figuras completas, para la ficha del ejercicio. */
export function MapaMuscular({ principal, secundarios = [] }: Props) {
  const texto = `Trabaja ${principal.toLowerCase()}${secundarios.length ? ` y ayuda ${secundarios.join(', ').toLowerCase()}` : ''}`
  return (
    <svg viewBox="0 0 220 202" role="img" aria-label={texto} className="mx-auto h-56">
      <Cuerpo principal={principal} secundarios={secundarios} detras={false} />
      <g transform="translate(120 0)"><Cuerpo principal={principal} secundarios={secundarios} detras /></g>
    </svg>
  )
}
