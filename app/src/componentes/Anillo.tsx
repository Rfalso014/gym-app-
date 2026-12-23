type Props = { /** De 0 a 1 */ parte: number; tamano: number; grosor: number; descripcion: string; colorFondo: string; colorLinea: string }

/** Anillo de progreso. Lo usan la meta semanal, los pasos y el descanso. */
export function Anillo({ parte, tamano, grosor, descripcion, colorFondo, colorLinea }: Props) {
  const radio = (tamano - grosor) / 2
  const vuelta = 2 * Math.PI * radio // longitud de la circunferencia
  const lleno = Math.min(1, Math.max(0, parte)) * vuelta
  const centro = tamano / 2
  const comun = { cx: centro, cy: centro, r: radio, fill: 'none', strokeWidth: grosor }
  return (
    <svg role="img" aria-label={descripcion} width={tamano} height={tamano} viewBox={`0 0 ${tamano} ${tamano}`} className="shrink-0">
      <circle {...comun} stroke={colorFondo} />
      {/* Un trazo discontinuo con un solo tramo visible: ese tramo es el progreso. Se gira para empezar arriba. */}
      {lleno > 0 && (
        <circle {...comun} stroke={colorLinea} strokeLinecap="round" strokeDasharray={`${lleno} ${vuelta}`} transform={`rotate(-90 ${centro} ${centro})`} />
      )}
    </svg>
  )
}
