import type { ReactNode } from 'react'
import type { Grupo } from '../dominio/tipos'

// Dibujo propio del cuerpo, de frente y de espaldas. Colorea los músculos que trabaja cada ejercicio.
// Al ser un dibujo hecho con código no ocupa casi nada, no necesita internet y no tiene derechos de terceros.
const DETRAS: Grupo[] = ['Espalda', 'Tríceps', 'Glúteos', 'Pantorrillas']
const ABAJO: Grupo[] = ['Piernas', 'Glúteos', 'Pantorrillas']

// Solo se dibuja medio cuerpo; la otra mitad es la misma, reflejada. Sin grupo = parte que no se colorea.
type Pieza = [Grupo | undefined, string]
const COMUN: Pieza[] = [
  [undefined, 'M60 4C50 4 46 11 47 19c1 8 7 13 13 13z'], // cabeza
  [undefined, 'M14 129l5 2c1 7-2 12-6 12-3-4-2-10 1-14z'], // mano
  [undefined, 'M44 214h6l2 8c-6 3-12 2-13-1z'], // pie
  ['Hombros', 'M42 41c-9-1-16 5-17 15 0 6 2 10 4 11 5-4 9-11 13-26z'],
  ['Antebrazos', 'M23 95c4 1 7 2 7 4-1 12-6 24-11 30l-5-2c0-13 3-25 9-32z'],
]
const FRENTE: Pieza[] = [
  [undefined, 'M53 30l7 4v9l-15-2c5-2 8-5 8-11z'], // cuello
  ['Pecho', 'M45 43l14 2v19c-7 6-18 5-23-2 1-8 4-15 9-19z'],
  ['Bíceps', 'M28 69c4-3 8-4 8-2 1 10-2 22-7 27-5-2-6-13-1-25z'],
  [undefined, 'M38 69c4 3 7 3 9 3v32c-4-2-7-6-7-12 1-8-1-16-2-23z'], // costado
  ['Abdomen', 'M52 70h7v9h-10v-6a3 3 0 0 1 3-3zM49 81h10v9H49zM49 92h10v17c-5-1-9-6-10-17z'],
  ['Piernas', 'M39 104c6 7 14 11 19 13 1 20-2 39-6 47-4 2-8 1-10-1-6-17-8-43-3-59z'],
  [undefined, 'M42 174c4 3 9 2 10 0 2 13-1 28-3 38h-5c-4-12-5-27-2-38z'], // espinilla
]
const ESPALDA: Pieza[] = [
  ['Espalda', 'M53 30l7 4v50C51 78 40 72 36 62c1-9 4-16 9-20 5-2 8-6 8-12zM39 72c5 8 14 13 20 16v12c-7-2-14-2-19 1 1-9 0-20-1-29z'],
  ['Tríceps', 'M28 69c4-3 8-4 8-2 1 10-2 22-7 27-5-2-6-13-1-25z'],
  ['Glúteos', 'M40 104c6-4 13-4 19-1v20c-7 5-17 3-21-3-1-6 0-12 2-16z'],
  ['Piernas', 'M38 125c6 4 14 4 20 2 1 15-2 30-6 37-4 2-8 1-10-1-3-12-5-26-4-38z'],
  ['Pantorrillas', 'M42 174c4 3 9 2 10 0 4 12 0 24-3 38h-5c-5-12-6-27-2-38z'],
]

type Props = { principal: Grupo; secundarios?: readonly Grupo[] }

function Cuerpo({ principal, secundarios = [], detras }: Props & { detras: boolean }) {
  return <Dibujo detras={detras} color={(g) => (g === principal ? 'var(--musculo)' : secundarios.includes(g) ? 'var(--ayuda)' : 'var(--cuerpo)')} />
}

function Dibujo({ color: de, detras }: { color: (g: Grupo) => string; detras: boolean }) {
  const color = (g?: Grupo) => (g ? de(g) : 'var(--cuerpo)')
  const medio: ReactNode = <><ellipse cx="47" cy="169" rx="6" ry="4" fill="var(--cuerpo)" />{[...COMUN, ...(detras ? ESPALDA : FRENTE)].map(([g, d], i) => <path key={i} d={d} fill={color(g)} />)}</>
  return <>{medio}<g transform="translate(120 0) scale(-1 1)">{medio}</g></>
}

/** Miniatura recortada a la zona que trabaja. */
export function MiniaturaMuscular({ principal, secundarios }: Props) {
  return (
    <svg viewBox={ABAJO.includes(principal) ? '4 94 112 132' : '4 0 112 116'} className="size-full" aria-hidden>
      <Cuerpo principal={principal} secundarios={secundarios} detras={DETRAS.includes(principal)} />
    </svg>
  )
}

/** Una figura completa, por el lado en el que se ve el músculo principal. */
export function FiguraMuscular({ principal, secundarios, className = '' }: Props & { className?: string }) {
  return <svg viewBox="8 0 104 228" className={className} aria-hidden><Cuerpo principal={principal} secundarios={secundarios} detras={DETRAS.includes(principal)} /></svg>
}

export const textoMusculos = ({ principal, secundarios = [] }: Props) =>
  secundarios.length ? `${principal}. ${secundarios.length === 1 ? 'Ayuda' : 'Ayudan'} ${new Intl.ListFormat('es').format(secundarios).toLowerCase()}` : principal

/** De frente y de espaldas, con varios músculos a la vez. `fuerza` va de 0 a 1: cuanto más alta, más intenso el color. */
export function CuerpoTrabajado({ fuerza, className = '' }: { fuerza: (g: Grupo) => number; className?: string }) {
  const color = (g: Grupo) => { const f = fuerza(g); return f > 0 ? `color-mix(in srgb, var(--musculo) ${Math.round(35 + 65 * f)}%, var(--cuerpo))` : 'var(--cuerpo)' }
  return <svg viewBox="8 0 228 228" className={className} aria-hidden><Dibujo color={color} detras={false} /><g transform="translate(124 0)"><Dibujo color={color} detras /></g></svg>
}

/** Las dos figuras completas, con su leyenda, para la ficha del ejercicio. */
export function MapaMuscular({ principal, secundarios = [] }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <svg viewBox="0 0 270 228" role="img" aria-label={textoMusculos({ principal, secundarios })} className="mx-auto h-60 max-w-full">
        <Cuerpo principal={principal} secundarios={secundarios} detras={false} />
        <g transform="translate(150 0)"><Cuerpo principal={principal} secundarios={secundarios} detras /></g>
      </svg>
      <dl className="flex flex-col gap-1.5 text-[15px]">
        <div className="flex items-start gap-2.5"><dt className="flex items-center gap-2 font-semibold"><i className="size-3 rounded-full bg-musculo" />Trabaja</dt><dd>{principal}</dd></div>
        {secundarios.length > 0 && <div className="flex items-start gap-2.5"><dt className="flex items-center gap-2 font-semibold"><i className="size-3 rounded-full bg-ayuda" />Ayudan</dt><dd>{secundarios.join(', ')}</dd></div>}
      </dl>
    </div>
  )
}
