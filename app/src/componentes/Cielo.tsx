const NUBE = 'M8 24a8 8 0 0 1 1-16 13 13 0 0 1 24-3 10 10 0 0 1 15 8 6 6 0 0 1-1 11z'
const NUBES = [[226, 80, 1], [74, 118, 1.15], [330, 108, 0.9]] as const
// x, y, radio: pocas y pequeñas, para no estorbar al texto
const ESTRELLAS = [[22, 128, 1.3], [58, 116, 0.9], [96, 134, 1.4], [128, 112, 1], [150, 78, 1.1], [186, 100, 1.5], [206, 62, 1], [226, 112, 0.9], [236, 40, 1.5], [310, 58, 1.2], [316, 104, 1.5], [352, 92, 1], [376, 122, 1.4], [290, 116, 0.9], [178, 34, 0.9], [340, 24, 1.1]] as const

/** Lo que hay en el cielo de Inicio: sol y nubes en modo claro; luna y estrellas en modo oscuro. Va dentro del dibujo de Montes. */
export function Cielo() {
  return (
    <>
      <g className="solo-claro">
        <circle cx="266" cy="70" r="33" fill="#ffd977" opacity=".45" />
        <circle cx="266" cy="70" r="23" fill="#ffc23d" />
        {NUBES.map(([x, y, tamaño], i) => <g key={x} transform={`translate(${x} ${y}) scale(${tamaño})`}><path d={NUBE} fill="#fff" className="nube" style={{ animationDelay: `${i * -6}s` }} /></g>)}
      </g>
      <g className="solo-oscuro">
        {ESTRELLAS.map(([x, y, r], i) => <circle key={x} cx={x} cy={y} r={r} fill="#fff" className="estrella" style={{ animationDelay: `${i * -0.7}s` }} />)}
        <circle cx="266" cy="70" r="33" fill="#f7edc9" opacity=".1" />
        {/* Media luna: un círculo grande con un bocado de otro */}
        <path d="M273 47.500a23 23 0 1 0 15.500 28.500a19 19 0 0 1-15.500-28.500z" fill="#f7edc9" />
      </g>
    </>
  )
}
