// El dibujo de cada máquina, en SVG. Todas miden 220 × 202 y el suelo está en y = 190.
// Hierro = la estructura · rojo = lo que tocas · amarillo = lo que ajustas.
const HIERRO = 'var(--hierro)', CABLE = '#9aa8c0', ROJO = '#ef4444', GRANATE = '#b9323f', AMARILLO = '#ffc933', GRIS = '#8496b3'

const caja = (x: number, y: number, ancho: number, alto: number, color: string, r = 4) => `<rect x="${x}" y="${y}" width="${ancho}" height="${alto}" rx="${r}" fill="${color}"/>`
const tubo = (d: string, color = HIERRO, grosor = 8) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round"/>`
const cable = (d: string) => tubo(d, CABLE, 3)
const bola = (x: number, y: number, r: number, color: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
const SUELO = '<ellipse cx="110" cy="193" rx="100" ry="6" fill="#04281a" opacity=".16"/>'
/** La torre de placas. El pasador amarillo marca el peso elegido. */
const pesas = (x: number, y: number, n = 6) => Array.from({ length: n }, (_, i) => caja(x, y + i * 11, 34, 9, i < 3 ? GRIS : HIERRO, 2)).join('') + caja(x + 28, y + 23, 12, 5, AMARILLO, 2)
const asiento = (x: number, y: number, ancho = 60) => caja(x, y, ancho, 13, ROJO, 5)
/** Una torre de placas con sus dos postes, a la izquierda o a la derecha. */
const torre = (x: number) => tubo(`M${x} 188V40H${x + 34}V188M${x - 6} 188H${x + 40}`, HIERRO, 6) + cable(`M${x + 17} 42V122`) + pesas(x, 122)

export const DIBUJOS: Record<string, string> = {
  'polea-alta': tubo('M170 188V16H72M196 188V16H170M150 188H206M84 188V146M84 170H168') + cable('M186 20V100M72 20V56') + pesas(166, 100) + bola(72, 18, 9, GRIS) + bola(184, 18, 9, GRIS) + tubo('M34 66 48 57H96L110 66', ROJO) + asiento(54, 136) + tubo('M116 170V116H100', HIERRO, 6) + bola(94, 115, 11, GRANATE),
  'remo-polea': torre(164) + cable('M181 150H112') + tubo('M20 172H160M40 188V172M130 188V172') + asiento(28, 156, 64) + tubo('M138 172 150 130', ROJO, 9) + tubo('M112 138V162', GRANATE, 9),
  poleas: tubo('M22 188V14H198V188') + pesas(6, 118) + pesas(180, 118) + cable('M36 40 84 104M184 40 136 104') + bola(34, 38, 9, AMARILLO) + bola(186, 38, 9, AMARILLO) + tubo('M76 104H94M126 104H144', ROJO, 9),
  multipower: tubo('M44 188V14H176V188M28 188H62M158 188H192') + cable('M62 22V184M158 22V184') + tubo('M22 84H198', GRIS, 6) + caja(14, 62, 12, 44, ROJO) + caja(194, 62, 12, 44, ROJO) + caja(28, 68, 8, 32, AMARILLO) + caja(184, 68, 8, 32, AMARILLO) + tubo('M54 140H70M150 140H166', AMARILLO, 7),
  prensa: tubo('M20 186H200M150 186 196 60') + tubo('M60 170 172 58', GRIS, 7) + asiento(28, 150, 56) + `<path d="M22 156 4 100l14-6 22 56Z" fill="${GRANATE}"/>` + tubo('M150 44 196 90', ROJO, 12) + tubo('M172 36v44M186 30v44', HIERRO, 8) + tubo('M112 118 126 132', AMARILLO, 8),
  hack: tubo('M18 188H204M44 188 150 26M150 26V188') + tubo('M62 172 150 38', GRIS, 6) + tubo('M88 116 124 62', ROJO, 17) + tubo('M118 40 98 36', GRANATE, 14) + tubo('M20 176 62 184', ROJO, 11) + tubo('M136 52V96', HIERRO, 9) + tubo('M94 134 108 144', AMARILLO, 8),
  'extension-pierna': torre(8) + tubo('M76 188H160M88 188V136M134 188V136') + asiento(76, 122, 80) + `<path d="M76 126 60 62l15-5 20 66Z" fill="${GRANATE}"/>` + tubo('M154 132 178 166') + bola(182, 170, 12, ROJO) + bola(156, 132, 7, AMARILLO),
  'curl-pierna': torre(8) + tubo('M66 188H176M84 188V140M150 188V140') + tubo('M66 132H160', ROJO, 14) + tubo('M160 136 190 116') + bola(194, 108, 12, GRANATE) + bola(162, 136, 7, AMARILLO) + tubo('M78 146V164H92', GRIS, 6),
  aductores: tubo('M70 188H150M110 188V146') + caja(84, 44, 52, 80, GRANATE, 8) + asiento(76, 128, 68) + tubo('M84 146 44 160M136 146 176 160', GRIS, 7) + tubo('M46 124V158M174 124V158', ROJO, 15) + tubo('M110 162H132', AMARILLO, 7),
  'press-pecho': torre(8) + tubo('M84 188H176M124 188V136') + asiento(94, 124, 64) + caja(82, 44, 15, 82, GRANATE, 5) + tubo('M88 44V20H164V74') + tubo('M150 80H184', ROJO, 10) + tubo('M124 152H142', AMARILLO, 7),
  contractor: tubo('M70 188H150M110 188V20M40 20H180') + caja(86, 44, 48, 82, GRANATE, 8) + asiento(78, 130, 64) + tubo('M40 20V66M180 20V66', GRIS, 7) + tubo('M40 66V120M180 66V120', ROJO, 13) + bola(40, 22, 8, AMARILLO) + bola(180, 22, 8, AMARILLO),
  'press-hombro': torre(8) + tubo('M78 188H170M116 188V146') + asiento(88, 134, 62) + caja(76, 58, 15, 78, GRANATE, 5) + tubo('M82 58V26H150V50') + tubo('M126 56H172', ROJO, 10) + tubo('M116 162H134', AMARILLO, 7),
  'elevacion-lateral': tubo('M70 188H150M110 188V30M56 40H164') + caja(88, 52, 44, 76, GRANATE, 8) + asiento(78, 132, 64) + tubo('M56 40V70M164 40V70', GRIS, 7) + tubo('M56 72V112M164 72V112', ROJO, 15) + tubo('M110 160H130', AMARILLO, 7),
  'remo-maquina': torre(164) + tubo('M40 188H156M66 188V146M112 188V60M112 170H66') + asiento(38, 134, 56) + caja(96, 62, 15, 62, GRANATE, 5) + tubo('M112 60 150 50') + tubo('M84 84V108', ROJO, 9) + cable('M150 50 180 42') + tubo('M66 162H48', AMARILLO, 7),
  'remo-t': tubo('M16 188H204M150 188V150') + tubo('M22 180 176 112', GRIS, 8) + tubo('M144 100 164 142', HIERRO, 13) + tubo('M104 124 116 152', ROJO, 9) + tubo('M98 72 128 116', GRANATE, 15) + tubo('M118 100 150 150') + tubo('M60 186H110', AMARILLO, 8),
  asistida: tubo('M44 188V14H120M44 188H190M150 188V60') + pesas(26, 112) + tubo('M84 14V32M116 14V32', ROJO, 8) + tubo('M104 96H160', ROJO, 9) + tubo('M60 146H100', HIERRO, 7) + caja(84, 136, 56, 13, GRANATE, 5) + tubo('M150 172H176M150 152H170', GRIS, 7),
  'curl-maquina': torre(8) + tubo('M80 188H176M100 188V152M150 188V112') + asiento(72, 140, 54) + tubo('M120 104 158 134', GRANATE, 16) + tubo('M156 128 186 84') + tubo('M172 78H200', ROJO, 9) + bola(156, 130, 7, AMARILLO),
  'triceps-maquina': torre(8) + tubo('M78 188H172M116 188V146') + asiento(88, 134, 60) + caja(76, 54, 15, 82, GRANATE, 5) + tubo('M84 60 128 60 160 96') + tubo('M136 100H178', ROJO, 10) + tubo('M116 162H136', AMARILLO, 7),
  abdominal: torre(8) + tubo('M80 188H180M110 188V146') + asiento(80, 134, 60) + tubo('M84 134V36H128V56') + tubo('M128 60V92', ROJO, 16) + tubo('M150 144V172') + bola(156, 172, 10, GRANATE) + tubo('M110 162H92', AMARILLO, 7),
  gemelos: tubo('M30 188H190M64 188V136M150 188V96') + asiento(38, 122, 62) + tubo('M150 96H104') + tubo('M88 104H126', GRANATE, 15) + tubo('M170 84V128', HIERRO, 12) + tubo('M106 180H128', ROJO, 12) + tubo('M150 150 134 164', AMARILLO, 7),
  'espalda-baja': torre(164) + tubo('M40 188H156M78 188V146') + asiento(58, 134, 58) + tubo('M66 134 50 70') + bola(50, 62, 14, GRANATE) + tubo('M50 54 90 36 180 42', GRIS, 5) + tubo('M128 168V132', ROJO, 11) + bola(66, 132, 7, AMARILLO),
  'banco-hiper': tubo('M20 188H200M56 188 140 78M122 100V188') + tubo('M116 84 142 104', GRANATE, 22) + tubo('M84 162H112') + bola(66, 146, 11, ROJO) + bola(90, 164, 11, ROJO) + tubo('M34 184 58 192', GRIS, 8) + bola(110, 118, 7, AMARILLO),
  cinta: tubo('M160 170 178 50') + caja(16, 168, 168, 18, HIERRO, 9) + caja(24, 164, 146, 7, GRIS, 3) + tubo('M178 92H126', ROJO, 8) + tubo('M158 46 192 58', GRANATE, 16) + tubo('M148 100V122', AMARILLO, 5),
  eliptica: tubo('M20 188H200M150 188V60') + bola(166, 148, 34, HIERRO) + bola(166, 148, 22, GRIS) + tubo('M166 148 60 166', GRIS, 7) + tubo('M36 164H84', ROJO, 11) + tubo('M104 156H142', ROJO, 11) + tubo('M136 118 116 36M150 100 152 30', GRANATE, 8) + tubo('M142 56H166', AMARILLO, 12),
  bicicleta: tubo('M30 188H92M136 188H196M62 188 84 140 150 140 166 188M84 140 74 88M150 140 160 70') + bola(154, 148, 27, HIERRO) + bola(154, 148, 15, GRIS) + tubo('M50 82H98', ROJO, 13) + tubo('M160 70 134 60', GRANATE, 9) + tubo('M106 140V166M96 168H118', GRIS, 7) + bola(78, 112, 7, AMARILLO),
  escaleras: tubo('M30 188H200M170 188 190 60') + [0, 1, 2, 3].map((i) => caja(50 + i * 30, 164 - i * 26, 38, 12, i === 1 ? ROJO : GRIS, 3)).join('') + tubo('M56 188 170 88') + tubo('M190 64 112 74 96 110', GRANATE, 8) + tubo('M178 44 200 52', AMARILLO, 13),
  esqui: tubo('M60 188H170M116 188V20') + caja(98, 14, 36, 44, HIERRO, 10) + bola(116, 36, 12, GRIS) + cable('M104 50 82 104M128 50 150 104') + tubo('M80 106V126M152 106V126', ROJO, 10) + caja(104, 74, 24, 20, AMARILLO, 4),
}
for (const id in DIBUJOS) DIBUJOS[id] = SUELO + DIBUJOS[id]
