// La cabeza: un bloque que mira un poco a la izquierda. Barbilla en y = -98, coronilla en y = -200 y la oreja a la derecha.
import { COLOR_PELO, COLOR_PIEL, COLOR_TINTE, mezclar, NEGRO, sombra, sombraPiel } from './companero'
import type { Companero } from './tipos'
import { brillo, caja, circulo, forma, linea, suave } from './trazos'

const BOCA = '#6b1030'
/** Un bloque de lado a lado de la cabeza, con su parte derecha en sombra */
const dosTonos = (x: number, y: number, ancho: number, alto: number, color: string, oscuro: string, radio = 6) =>
  caja(x, y, ancho, alto, color, radio) + forma(`M34 ${y}H${x + ancho - radio}Q${x + ancho} ${y} ${x + ancho} ${y + radio}V${y + alto - radio}Q${x + ancho} ${y + alto} ${x + ancho - radio} ${y + alto}H34Z`, oscuro)

/** Lo que cuelga por detrás del cuerpo y lo que se ve por delante de la cara */
type Pelo = { detras?: string; delante: string }

/** La base de casi todos: la parte de arriba y la de atrás, hasta la oreja */
const casco = (h: string, d: string) => suave('M-61-164V-203H55V-135H33V-164Z', h) + suave('M37-203H55V-135H37Z', d)
/** La coleta se balancea desde su punto (0,0) */
const cuelga = (x: number, y: number, dibujo: string) => `<g transform="translate(${x} ${y})"><g class="g-coleta">${dibujo}</g></g>`

function pelo(cual: Companero['peinado'], h: string, piel: string, extra: string): Pelo {
  const d = sombra(h, 0.35)
  switch (cual) {
    case 'Corto': return { delante: casco(h, d) + suave('M-61-158V-203H32V-168H-40V-158Z', h) + brillo(-48, -197, 32) }
    case 'Puntas': return { delante: suave('M-64-158L-70-184L-55-186L-60-210L-34-205L-24-228L-2-209L20-226L28-205L52-209L50-188L66-180L57-162V-130H35V-156L20-166L8-155L-8-166L-22-153L-36-166L-48-155Z', h, 3) + suave('M30-204L52-209L50-188L66-180L57-162V-130H40V-180Z', d, 3) + brillo(-44, -197, 28) }
    case 'Tupé': return { delante: casco(h, d) + suave('M-61-156V-215H34V-168H-22L-36-154L-46-164Z', h) + brillo(-50, -208, 34) + brillo(-10, -208, 10) }
    case 'Rizado': return { delante: casco(h, d) + [-66, -42, -18, 6, 30].map((x, i) => caja(x, i % 2 ? -222 : -214, 28, 30, i > 3 ? d : h, 8)).join('') + [-68, -46, -24, -2].map((x, i) => caja(x, -190, 26, i % 2 ? 24 : 32, h, 8)).join('') + caja(46, -190, 22, 30, d, 8) + brillo(-36, -214, 12) + brillo(-60, -206, 10) }
    case 'Afro': return { detras: suave('M20-180H70V-116H20Z', d, 14), delante: suave('M-72-134V-236H68V-128H48V-166H-54V-134Z', h, 14) + suave('M37-236H68V-128H48V-166H37Z', d, 14) + brillo(-58, -230, 40) + brillo(-10, -230, 10) }
    case 'Cresta': return { delante: dosTonos(-61, -203, 116, 32, sombraPiel(piel, 0.1), sombraPiel(piel, 0.3)) + [[-60, -222], [-34, -236], [-8, -236], [18, -222]].map(([x, y], i) => caja(x!, y!, 27, -178 - y!, i > 2 ? d : h, 4)).join('') + brillo(-53, -214, 10) + brillo(-27, -228, 12) }
    case 'Rapado': return { delante: suave('M-59-168V-201H53V-138H36V-168Z', h, 4) + suave('M37-201H53V-138H37Z', d, 4) + brillo(-46, -195, 26, 5, 0.25) }
    case 'Calvo': return { delante: brillo(-46, -190, 32, 8, 0.55) + suave('M32-158H55V-116H32Z', h) }
    case 'Melena': return { detras: caja(-8, -190, 72, 134, d, 8) + caja(-64, -170, 30, 96, d, 8), delante: casco(h, d) + suave('M-63-112V-203H32V-170H-28V-160H-52V-112Z', h) + brillo(-48, -197, 34) }
    case 'Media melena': return { detras: caja(-6, -190, 74, 100, d, 8), delante: casco(h, d) + suave('M-63-122V-203H32V-160H-52V-122Z', h) + brillo(-48, -197, 34) }
    case 'Coleta': return { detras: cuelga(52, -184, suave('M0-8H30V36H46V80H24V54H10V16H0Z', d)) + caja(50, -196, 14, 24, extra, 3), delante: casco(h, d) + suave('M-61-156V-203H32V-168H-8V-160H-34V-156Z', h) + brillo(-48, -197, 32) }
    case 'Dos coletas': return { detras: cuelga(54, -176, suave('M0-10H27V80H7V18H0Z', d)) + caja(50, -190, 13, 24, extra, 3) + cuelga(-60, -176, suave('M0-10H-27V80H-7V18H0Z', d)) + caja(-69, -190, 13, 24, extra, 3), delante: casco(h, d) + suave('M-61-156V-203H32V-168H-14V-156Z', h) + brillo(-48, -197, 32) }
    case 'Moños': return { delante: caja(-66, -238, 42, 42, h, 10) + caja(18, -238, 42, 42, d, 10) + casco(h, d) + suave('M-61-156V-203H32V-168H-14V-156Z', h) + brillo(-48, -197, 32) + brillo(-58, -230, 14, 5) }
  }
}

function barba(cual: Companero['barba'], h: string): string {
  // Sube por la mandíbula hasta la oreja
  const quijada = (abajo: number) => suave(`M-58-136H-46V-131H34V-148H42V${abajo - 12}L30 ${abajo}H-46L-58 ${abajo - 12}Z`, h, 5)
  switch (cual) {
    case 'Bigote': return suave('M-52-117V-128H14V-117H-7V-122H-31V-117Z', h, 5)
    case 'Perilla': return caja(-34, -110, 32, 26, h, 4)
    case 'Corta': return quijada(-95) + brillo(-50, -106, 20, 5, 0.25)
    case 'Larga': return quijada(-50) + brillo(-48, -96, 8, 26, 0.3)
    case 'Nada': return ''
  }
}

/** Los dos ojos están en x = -37 y x = -2, a la altura y = -142 */
const CENTROS = [-37, -2] as const
function ojos(c: Companero): string {
  const pestanas = c.pestanas ? linea('M-43-148h-7M4-148h6', NEGRO, 4) : ''
  const uno = (x: number) => {
    switch (c.ojos) {
      case 'Cuadrados': return caja(x - 5, -151, 10, 17, NEGRO, 1.5)
      case 'Redondos': return caja(x - 5.5, -152, 11, 19, NEGRO, 5.5) + circulo(x - 1, -147, 2.6, '#fff')
      case 'Grandes': return caja(x - 13, -155, 26, 25, '#fff', 4) + caja(x - 8, -150, 11, 17, NEGRO, 2)
      case 'Rayita': return caja(x - 8, -145, 16, 6, NEGRO, 2)
    }
  }
  return `<g class="g-ojo">${CENTROS.map(uno).join('')}${pestanas}</g>`
}

function cejas(c: Companero, bravas = false): string {
  if (c.cejas === 'Nada' && !bravas) return ''
  const alto = c.cejas === 'Gruesas' ? 9 : 6, giro = bravas || c.cejas === 'Decididas' ? 14 : 0, color = sombra(COLOR_PELO[c.pelo], c.pelo === 'Blanco' ? 0.1 : 0.4)
  return CENTROS.map((x, i) => caja(x - 11, c.ojos === 'Grandes' ? -164 : -161, 22, alto, color, 2, i ? -giro : giro)).join('')
}

/** Con bigote, la boca baja un poco para que se vean los dos */
const bajo = (c: Companero, dibujo: string) => (c.barba === 'Bigote' ? `<g transform="translate(0 8)">${dibujo}</g>` : dibujo)

const DIENTES = caja(-39, -124, 40, 13, '#fff', 2) + [-29, -19, -9].map((x) => caja(x - 1, -124, 2, 13, '#b9c3dd', 0)).join('')
function boca(c: Companero): string {
  const negra = c.barba === 'Corta' || c.barba === 'Larga' // sobre la barba, una boca oscura no se ve
  switch (c.boca) {
    case 'Seria': return caja(-32, -119, 25, 7, negra ? '#fff' : BOCA, 2)
    case 'Sonrisa': return `<g class="g-boca">${caja(-36, -124, 34, 15, BOCA, 3)}${caja(-32, -124, 26, 5, '#fff', 1)}</g>`
    case 'Dientes': return DIENTES
    case 'De lado': return caja(-33, -119, 25, 6, negra ? '#fff' : BOCA, 2, -10)
  }
}

function marca(cual: Companero['marca'], piel: string): string {
  const rojo = mezclar(piel, '#ff3d5c', 0.42)
  switch (cual) {
    case 'Mejillas': return caja(-56, -129, 13, 10, rojo, 2) + caja(11, -129, 13, 10, rojo, 2)
    case 'Pecas': return [[-55, -128], [-48, -123], [-55, -118], [10, -128], [17, -123], [10, -118]].map(([x, y]) => caja(x!, y!, 4, 4, sombraPiel(piel, 0.5), 1)).join('')
    case 'Tirita': return caja(4, -124, 26, 11, '#ffe0a8', 3, -20) + caja(13, -123, 8, 9, '#f0bd74', 1, -20)
    case 'Cicatriz': return linea('M12-168l8 40M8-154l14-3M10-143l14-3', sombraPiel(piel, 0.5), 4)
    case 'Nada': return ''
  }
}

const nariz = (c: Companero) => {
  const color = sombraPiel(COLOR_PIEL[c.piel], 0.3)
  return c.nariz === 'Nada' ? '' : c.nariz === 'Cuadrada' ? caja(-28, -139, 16, 13, color, 3) : caja(-26, -148, 12, 23, color, 3)
}

/** Los cristales van encima de todo: tapan también los ojos cerrados de fuerza */
function gafas(c: Companero): string {
  const color = COLOR_TINTE[c.colorExtras]
  switch (c.cara) {
    case 'Gafas de sol': return caja(-56, -153, 88, 7, NEGRO, 1) + CENTROS.map((x) => caja(x - 16, -153, 32, 24, NEGRO, 4) + caja(x - 9, -148, 6, 13, '#6fc7ff', 2, 20)).join('')
    case 'Gafas': return caja(-22, -146, 6, 5, NEGRO, 0) + caja(14, -146, 22, 5, NEGRO, 0) + CENTROS.map((x) => `<rect x="${x - 15}" y="-156" width="30" height="27" rx="4" fill="#dff3ff" fill-opacity=".35" stroke="${NEGRO}" stroke-width="5"/>`).join('')
    case 'Antifaz': return `<path fill-rule="evenodd" d="M-60-162H54V-126H-60ZM${CENTROS.map((x) => `${x - 14}-155h28v23h-28Z`).join('M')}" fill="${color}"/>` + caja(34, -162, 20, 36, sombra(color), 0)
    default: return ''
  }
}

/** La máscara de lucha tapa toda la cabeza: no se ven ni el pelo ni la barba */
function mascara(c: Companero, cara: string): string {
  const color = COLOR_TINTE[c.colorExtras], raya = c.colorExtras === 'Amarillo' ? '#ef4444' : '#ffd03b'
  return dosTonos(-60, -200, 114, 102, color, sombra(color), 9) + forma('M-26-200H8L-2-172L-9-160L-16-172Z', raya) + brillo(-50, -190, 18)
    + CENTROS.map((x) => caja(x - 17, -160, 33, 31, '#fff', 4)).join('') + caja(-45, -129, 52, 24, '#fff', 4) + cara
}

function gorro(c: Companero, atras: boolean): string {
  const color = COLOR_TINTE[c.colorExtras], d = sombra(color), claro = mezclar(color, '#ffffff', 0.35)
  switch (c.cabeza) {
    case 'Cinta': return dosTonos(-66, -180, 125, 17, color, d, 2) + brillo(-56, -175, 24, 4, 0.45) + (atras ? caja(-12, -184, 18, 25, d, 3) + caja(-16, -162, 11, 32, d, 2, 14) + caja(0, -162, 11, 32, d, 2, -14) : '')
    case 'Gorra': return suave('M-61-168V-196L-46-211H40L55-196V-168Z', color) + suave('M37-211H40L55-196V-168H37Z', d) + (atras ? '' : caja(-98, -174, 116, 13, claro, 4) + caja(-24, -198, 18, 18, '#fff', 3)) + brillo(-48, -204, 28)
    case 'Gorro': return caja(-18, -236, 30, 28, '#fff', 6) + suave('M-61-172V-198L-46-213H40L55-198V-172Z', color) + suave('M37-213H40L55-198V-172H37Z', d) + dosTonos(-66, -182, 125, 22, claro, mezclar(d, '#ffffff', 0.25), 4) + brillo(-48, -206, 28)
    case 'Auriculares': return linea('M-4-212H42V-150', NEGRO, 10) + caja(28, -164, 28, 42, color, 5) + caja(45, -164, 11, 42, d, 4) + brillo(33, -157, 6, 16, 0.45)
    case 'Corona': return forma('M-46-196V-232L-26-214L-4-240L18-214L38-232V-196Z', '#ffd03b') + forma('M18-214L38-232V-196H18Z', '#e89a1c') + caja(-10, -213, 12, 12, '#ef4444', 2, 45)
    default: return ''
  }
}

const ALTOS: Companero['peinado'][] = ['Puntas', 'Tupé', 'Rizado', 'Afro', 'Cresta', 'Moños']
/** Debajo de un gorro no cabe un peinado alto: se ve uno corto. */
const peinadoDe = (c: Companero): Pelo => pelo(['Gorra', 'Gorro', 'Corona', 'Capucha'].includes(c.cabeza) && ALTOS.includes(c.peinado) ? 'Corto' : c.peinado, COLOR_PELO[c.pelo], COLOR_PIEL[c.piel], COLOR_TINTE[c.colorExtras])

/** El pelo que va detrás del cuerpo */
export const peloDetras = (c: Companero): string => (c.cara === 'Máscara' || c.cabeza === 'Capucha' ? '' : (peinadoDe(c).detras ?? ''))

function deEspaldas(c: Companero): string {
  const piel = COLOR_PIEL[c.piel], h = COLOR_PELO[c.pelo], d = sombra(h, 0.35), extra = COLOR_TINTE[c.colorExtras]
  if (c.cara === 'Máscara') return dosTonos(-60, -200, 114, 102, extra, sombra(extra), 9) + linea('M-14-184l18 14M4-184l-18 14M-14-160l18 14M4-160l-18 14M-14-136l18 14M4-136l-18 14', '#fff', 4)
  if (c.cabeza === 'Capucha') return dosTonos(-72, -214, 138, 118, extra, sombra(extra), 16) + brillo(-54, -204, 40)
  const base = dosTonos(-60, -200, 114, 102, piel, sombraPiel(piel), 9)
  const nuca = c.peinado === 'Calvo' ? dosTonos(-60, -152, 114, 32, h, d, 3) : c.peinado === 'Cresta' ? caja(-20, -236, 32, 124, h, 4) : dosTonos(-64, -206, 122, ['Melena', 'Media melena'].includes(c.peinado) ? 110 : 88, h, d, 8)
  const tapado = ['Gorra', 'Gorro', 'Corona'].includes(c.cabeza) && ALTOS.includes(c.peinado)
  const alto = tapado || !['Puntas', 'Tupé', 'Rizado', 'Moños', 'Afro'].includes(c.peinado) ? '' : c.peinado === 'Afro' ? dosTonos(-79, -243, 154, 134, h, d, 16) + brillo(-58, -230, 40) : pelo(c.peinado, h, piel, extra).delante
  const colgando = c.peinado === 'Coleta' ? caja(-17, -186, 26, 12, extra, 3) + cuelga(-4, -174, caja(-16, 0, 32, 92, d, 6)) : c.peinado === 'Dos coletas' ? (peinadoDe(c).detras ?? '') : c.peinado === 'Melena' ? caja(-64, -150, 122, 90, h, 8) + caja(34, -150, 24, 90, d, 8) : ''
  return base + alto + nuca + brillo(-48, -197, 30) + colgando + gorro(c, true)
}

/** `sereno`: no pone cara de esfuerzo; se usa cuando solo posa. */
export function cabeza(c: Companero, modo: 'cara' | 'atras' | 'dormido', sereno = false): string {
  if (modo === 'atras') return deEspaldas(c)
  const piel = COLOR_PIEL[c.piel], p = peinadoDe(c), extra = COLOR_TINTE[c.colorExtras], oculta = c.cara === 'Máscara'
  const normal = ojos(c) + cejas(c) + bajo(c, boca(c))
  const fuerza = c.gesto === 'Tranquilo' ? ojos(c) + cejas(c, true) + bajo(c, boca(c)) : linea('M-44-150l13 7-13 7M7-150l-13 7 13 7', NEGRO, 6) + cejas(c, true) + bajo(c, DIENTES)
  const cara = modo === 'dormido' ? CENTROS.map((x) => caja(x - 9, -141, 18, 5, NEGRO, 2)).join('') + caja(-27, -120, 14, 9, BOCA, 3)
    : sereno ? normal : `<g class="g-normal">${normal}</g><g class="g-fuerza">${fuerza}</g>`
  if (oculta) return mascara(c, cara) + (c.cabeza === 'Capucha' ? '' : gorro(c, false))
  const base = marca(c.marca, piel) + barba(c.barba, COLOR_PELO[c.pelo]) + nariz(c) + (c.cara === 'Antifaz' ? gafas(c) : '') + cara + (c.barba === 'Bigote' ? barba('Bigote', COLOR_PELO[c.pelo]) : '') + (c.cara === 'Antifaz' ? '' : gafas(c))
  if (c.cabeza === 'Capucha') return dosTonos(-72, -214, 138, 118, extra, sombra(extra), 16) + caja(-60, -178, 92, 78, piel, 7) + brillo(-50, -204, 40) + base
  const oreja = caja(29, -151, 22, 25, piel, 4) + caja(36, -145, 9, 13, sombraPiel(piel, 0.35), 2)
  return dosTonos(-60, -200, 114, 102, piel, sombraPiel(piel), 9) + base + p.delante + oreja + gorro(c, false)
}
