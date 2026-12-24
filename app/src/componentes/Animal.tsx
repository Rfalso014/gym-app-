import { CARAS, COLORES, OJOS, oscurecer } from '../dominio/animales'
import { ANIMALES, type AnimalElegido } from '../dominio/tipos'

/** Tu animal. Es un adorno: los lectores de pantalla lo ignoran. */
export function Animal({ cual, className = '' }: { cual: AnimalElegido; className?: string }) {
  const media = (sombra: boolean) => CARAS[cual].map(([n, puntos], i) => {
    const color = COLORES[cual][n]!
    const tono = sombra && n < OJOS ? oscurecer(color) : color
    return <polygon key={i} points={puntos} fill={tono} stroke={tono} strokeWidth="0.8" /> // el borde tapa las rendijas entre piezas
  })
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={className}>
      {media(false)}
      <g transform="translate(200 0) scale(-1 1)">{media(true)}</g>
    </svg>
  )
}

/** Muestra el animal en grande y deja elegir otro. */
export function ElegirAnimal({ elegido, alElegir }: { elegido: AnimalElegido; alElegir: (a: AnimalElegido) => void }) {
  return (
    <div className="flex flex-col gap-4">
      {/* key: al cambiar de animal se crea de nuevo y repite el saludo */}
      <Animal key={elegido} cual={elegido} className="saluda mx-auto size-44" />
      <div role="group" aria-label="Animales" className="grid grid-cols-5 gap-2">
        {ANIMALES.map((a) => (
          <button key={a} type="button" aria-pressed={a === elegido} onClick={() => alElegir(a)} className={`pulsable flex min-w-0 flex-col items-center gap-1 rounded-2xl bg-carta px-0.5 py-2 text-sm font-semibold ${a === elegido ? 'ring-3 ring-acento ring-inset' : ''}`}>
            <Animal cual={a} className="w-13" />{a}
          </button>
        ))}
      </div>
    </div>
  )
}
