// Cada disco con su tamaño y su color: se reconoce de un vistazo, sin leer el número.
const ASPECTO: Record<string, [alto: number, ancho: number, color: string]> = {
  25: [60, 11, '#b8402a'], 20: [60, 10, '#2f6f8f'], 15: [52, 9, '#d9a52e'], 10: [44, 9, '#3d8a5f'], 5: [34, 8, '#8a9a8d'], 2.5: [26, 6, '#5b4a3f'], 1.25: [20, 5, '#8c7a6b'],
}

/** La barra con los discos que tienes que poner. `lado` va del disco más pesado al más ligero, como en el gimnasio. */
export function Discos({ lado }: { lado: number[] }) {
  let x = 100
  const piezas = lado.map((d) => { const [alto, ancho, color] = ASPECTO[d]!; x -= ancho + 2; return { x, alto, ancho, color } })
  const medio = <><rect x={Math.min(x - 14, 60)} y="32" width={160 - Math.min(x - 14, 60)} height="4" rx="2" fill="var(--gris)" /><rect x="101" y="27" width="5" height="14" rx="2" fill="var(--gris)" />{piezas.map((p, i) => <rect key={i} x={p.x} y={34 - p.alto / 2} width={p.ancho} height={p.alto} rx="3" fill={p.color} />)}</>
  return <svg viewBox="0 0 320 68" aria-hidden className="mx-auto h-15 max-w-full">{medio}<g transform="translate(320 0) scale(-1 1)">{medio}</g></svg>
}
