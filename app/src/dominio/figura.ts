// Tu compañero, de cuerpo entero, hecho de bloques: cabeza grande, patas cortas y brazos gordos. Colores planos, sin borde.
// De aquí sale en la app y, con nativo/retratos.ts, en los avisos y los widgets.
// Son dibujos SVG escritos como texto: el suelo está en y = 0, arriba es negativo y el centro es x = 0.
// Las clases (g-brazo, m-si…) las mueve tema/figura.css.
import { cabeza, peloDetras } from './cabeza'
import { COLOR_PIEL, COLOR_TINTE, mezclar, sombra, sombraPiel } from './companero'
import type { Companero, Grupo } from './tipos'
import { bloque, brillo, caja, forma, linea, suave } from './trazos'

/** Lo que hace: enseñar un músculo, posar o dormir (los días de descanso). */
export type Pose = Grupo | 'Normal' | 'Descanso'

const DE_ESPALDAS: Pose[] = ['Espalda', 'Tríceps', 'Glúteos'] // se da la vuelta
const CON_BARRA: Pose[] = ['Piernas', 'Pantorrillas']

/** hombro: del centro al lado del pecho · brazo: su tamaño, 1 es el normal */
type Medidas = { hombro: number; brazo: number }
const MEDIDAS: Record<Companero['figura'], Record<Companero['cuerpo'], Medidas>> = {
  Hombre: { 'Ágil': { hombro: 34, brazo: 0.78 }, Fuerte: { hombro: 40, brazo: 0.95 }, Enorme: { hombro: 54, brazo: 1.12 } },
  Mujer: { 'Ágil': { hombro: 28, brazo: 0.7 }, Fuerte: { hombro: 32, brazo: 0.84 }, Enorme: { hombro: 42, brazo: 1.04 } },
}
const CINTURA = 35

/** Todo lo que necesitan las piezas del cuerpo para dibujarse */
type Datos = Medidas & { c: Companero; pose: Pose; piel: string; arriba: string; abajo: string; extra: string; vestido: boolean }

/** Un músculo solo se dibuja cuando es el de hoy: figura.css lo hincha y lo pinta de naranja. */
const musculo = (d: Datos, grupo: Grupo, trazo: string, color = d.piel) => (d.pose === grupo ? `<path class="m-si" style="--piel:${color}" d="${trazo}" fill="${color}" stroke-width="4" stroke-linejoin="round"/>` : '')
/** Un rectángulo escrito como trazo, para poder usarlo de músculo */
const placa = (x: number, y: number, ancho: number, alto: number, r = 4) => `M${x + r} ${y}h${ancho - r * 2}q${r} 0 ${r} ${r}v${alto - r * 2}q0 ${r} ${-r} ${r}h${-(ancho - r * 2)}q${-r} 0 ${-r} ${-r}v${-(alto - r * 2)}q0 ${-r} ${r} ${-r}Z`

/** Un brazo, dibujado como el izquierdo. El hombro es su punto (0,0) y el codo, (-50,8). El derecho queda más cerca: más claro y con brillo. */
function brazo(d: Datos, cerca: boolean, atras: boolean): string {
  const { c } = d, tono = (color: string) => (cerca ? color : sombra(color)), piel = cerca ? d.piel : sombraPiel(d.piel)
  const tela = c.arriba === 'Sudadera' ? tono(d.arriba) : piel, linde = c.arriba === 'Sudadera' ? sombra(tela, 0.3) : sombraPiel(piel, 0.35)
  const mano = c.guantes
    ? caja(-97, -82, 46, 46, tono(d.extra), 12) + (cerca ? brillo(-87, -74, 16) : '') + caja(-87, -43, 34, 11, tono('#ffffff'), 3, -16)
    : caja(-92, -76, 36, 34, piel, 5) + [-84, -75.5, -67].map((x) => caja(x, -73, 3, 12, sombraPiel(piel, 0.35), 1)).join('')
      + (c.munequeras ? caja(-86, -44, 34, 11, tono(d.extra), 2, -16) : c.arriba === 'Sudadera' ? caja(-84, -43, 30, 9, linde, 2, -16) : '')
  const ante = `<g class="g-ante">${bloque('M-51 4L-67-32', 26, tela)}${musculo(d, 'Antebrazos', placa(-76, -30, 30, 34), tela)}${mano}</g>`
  const alto = bloque('M-6 1L-49 7', 28, tela) + caja(-42, -24, 32, 22, tela, 8)
  const relieve = d.pose === 'Bíceps' || !cerca || atras ? '' : linea('M-34-19Q-26-23-18-19', mezclar(tela, '#ffffff', 0.4), 5)
  const hoy = atras ? musculo(d, 'Tríceps', placa(-46, 0, 38, 24, 7), tela) : musculo(d, 'Bíceps', placa(-46, -26, 38, 30, 9), tela)
  const manga = c.arriba === 'Camiseta' ? bloque('M2 0L-9 1.500', 33, tono(d.arriba)) : ''
  const hombro = musculo(d, 'Hombros', placa(-30, -22, 34, 40, 8), c.arriba === 'Camiseta' ? tono(d.arriba) : tela)
  return `<g class="g-brazo">${ante}${alto}${relieve}${hoy}${manga}${hombro}</g>`
}
const brazoEn = (d: Datos, lado: -1 | 1, atras: boolean) => `<g transform="translate(${lado * (d.hombro - 10)} -84) scale(${-lado * d.brazo} ${d.brazo})">${brazo(d, lado > 0, atras)}</g>`

/** El tronco: casi un cuadrado. Los más fuertes se estrechan hacia abajo y la mujer tiene cintura. */
function tronco({ c, hombro: h }: Datos, desde = -h + 2): string {
  if (c.figura === 'Mujer') return `M${desde}-106H${h}V-86L${CINTURA - 7}-66L${CINTURA}-40H${-CINTURA + 2}L${-CINTURA + 9}-66L${-h + 2}-86Z`
  return `M${desde}-106H${h}V-86L${Math.min(h, CINTURA + 3)}-40H${-Math.min(h, CINTURA + 1)}L${-h + 2}-86Z`
}

function estampado(d: Datos): string {
  if (d.pose === 'Pecho' || d.pose === 'Abdomen') return '' // taparía el músculo
  const color = COLOR_TINTE[d.c.colorDibujo], h = d.hombro
  switch (d.c.dibujo) {
    case 'Liso': return ''
    case 'Franja': return forma(`M${-h + 2 + Math.max(0, (h - CINTURA) * 0.25)}-80H${h - Math.max(0, (h - CINTURA) * 0.25)}L${Math.min(h, CINTURA + 5) - (d.c.figura === 'Mujer' ? 7 : 0)}-67H${-Math.min(h, CINTURA + 4) + (d.c.figura === 'Mujer' ? 7 : 0)}Z`, color)
    case 'Estrella': return forma('M-5-92l6 12 13 2-9.500 9 2.300 13L-5-62l-11.800 6 2.300-13-9.500-9 13-2Z', color)
    case 'Rayo': return forma('M4-94L-19-70H-8L-14-51L11-76H-1Z', color)
    case 'Corazón': return forma('M-5-55L-21-71V-82L-15-88H-9L-5-84L-1-88H5L11-82V-71Z', color)
    case 'Número': return forma('M-13-82L-1-92H5V-61H11V-53H-14V-61H-5V-79L-13-75Z', color)
  }
}

function cuerpo(d: Datos, atras: boolean): string {
  const { c, hombro: h } = d, base = tronco(d), ropa = d.vestido ? d.arriba : d.piel
  let dibujo = suave(base, ropa, 4)
  if (!d.vestido && c.figura === 'Mujer') dibujo += forma(`M${-h}-108H${h + 2}V-85L${CINTURA - 4}-74H${-CINTURA + 6}L${-h}-85Z`, d.arriba)
  if (!d.vestido && c.figura === 'Hombre' && !atras) dibujo += [[-25, -78, 21], [2, -78, 21], [-17, -64, 13], [2, -64, 13], [-17, -54, 13], [2, -54, 13]].map(([x, y, w]) => caja(x!, y!, w!, 5, sombraPiel(d.piel, 0.28), 2)).join('')
  if (d.vestido && !atras) dibujo += estampado(d)
  // La derecha y lo que hay bajo la barbilla quedan en sombra
  dibujo += `<g opacity=".24">${suave(tronco(d, 20).replace(/H-[\d.]+L-[\d.]+-66L-[\d.]+-86Z$|H-[\d.]+L-[\d.]+-86Z$/, 'H20Z'), '#3a0f45', 4)}${caja(-h, -108, h * 2 + 2, 13, '#3a0f45', 0)}</g>`
  if (c.arriba === 'Sudadera') dibujo += atras ? caja(-26, -106, 52, 22, sombra(d.arriba), 5) : caja(-20, -100, 4, 18, '#fff', 2) + caja(4, -100, 4, 18, '#fff', 2) + (c.dibujo === 'Liso' && d.pose !== 'Abdomen' ? caja(-22, -64, 40, 17, sombra(d.arriba, 0.2), 4) : '')
  return dibujo
}

function musculosDelante(d: Datos): string {
  const h = d.hombro, tela = d.vestido || d.c.figura === 'Mujer' ? d.arriba : d.piel
  const cuadros = [-85, -71, -57].flatMap((y) => [-19, -2].map((x) => musculo(d, 'Abdomen', placa(x, y, 14, 11, 3), d.vestido ? d.arriba : d.piel))).join('')
  return musculo(d, 'Pecho', placa(-h + 5, -93, h - 7, 27, 5), tela) + musculo(d, 'Pecho', placa(2, -93, h - 6, 27, 5), tela) + cuadros
}

/** Zapatilla y calcetín. `x`: el centro de la pierna. */
const pie = (d: Datos, x: number, cerca: boolean) => {
  const tono = (color: string) => (cerca ? color : sombra(color))
  return caja(x - 12, -18, 24, 10, tono(COLOR_TINTE[d.c.colorCalcetines]), 0) + suave(`M${x + 11}-10H${x - 12}L${x - 22}-5V-2H${x + 11}Z`, tono(COLOR_TINTE[d.c.colorZapatillas]), 4)
}

function piernas(d: Datos): string {
  const { c } = d, b = d.abajo, o = sombra(b)
  const una = (x: number, cerca: boolean) => caja(x - 12, -42, 24, 32, c.abajo === 'Largo' ? (cerca ? b : o) : cerca ? d.piel : sombraPiel(d.piel), 0) + pie(d, x, cerca)
  const tela = c.abajo === 'Falda' ? suave(`M${-CINTURA + 2}-48H${CINTURA}L${CINTURA + 12}-24H${-CINTURA - 10}Z`, b, 4) + suave(`M12-48H${CINTURA}L${CINTURA + 12}-24H18Z`, o, 4)
    : caja(-CINTURA, -50, CINTURA * 2 + 2, 14, b, 3) + caja(8, -50, CINTURA - 6, 14, o, 3) + (c.abajo === 'Corto' ? caja(-CINTURA, -44, 32, 22, b, 3) + caja(5, -44, 32, 22, o, 3) : caja(-30, -44, 25, 14, b, 0) + caja(7, -44, 25, 14, o, 0))
  return una(-17, true) + una(19, false) + tela
}

const cinturon = (d: Datos) => (d.c.cinturon ? caja(-CINTURA - 3, -53, CINTURA * 2 + 8, 14, d.extra, 2) + caja(8, -53, CINTURA - 3, 14, sombra(d.extra), 2) + caja(-14, -56, 22, 20, '#ffd03b', 3) + caja(-9, -51, 12, 10, '#e89a1c', 2) : '')
function alCuello({ c }: Datos): string {
  if (c.cuello === 'Nada') return ''
  if (c.cuello === 'Cadena') return `<path d="M-24-104L-18-90H10L17-104" fill="none" stroke="#ffd03b" stroke-width="7" stroke-linejoin="round" stroke-dasharray="7 3"/>`
  return linea('M-22-104L-4-80L15-104', '#ef4444', 6) + caja(-17, -84, 26, 26, '#ffd03b', 5) + caja(-11, -78, 14, 14, '#e89a1c', 3)
}

/** La capa, detrás de todo */
const capa = (d: Datos) => (d.c.capa ? `<g class="g-capa">${suave(`M${-d.hombro}-102H${d.hombro}L${d.hombro + 28}-10H${-d.hombro - 26}Z`, sombra(d.extra), 4)}${suave(`M${-d.hombro}-102h10L${-d.hombro - 4}-10H${-d.hombro - 26}Z`, d.extra, 4)}</g>` : '')
const testa = (d: Datos, modo: 'cara' | 'atras') => `<g class="g-cabeza">${cabeza(d.c, modo, d.pose === 'Normal')}</g>`
const melena = (d: Datos) => `<g class="g-cabeza">${peloDetras(d.c)}</g>`

function deFrente(d: Datos): string {
  const corazon = d.pose === 'Cardio' ? `<path class="g-corazon" d="M-4-50L-28-74V-90L-19-99H-10L-4-93L2-99H11L20-90V-74Z" fill="#ff4f17" stroke="#fff3b8" stroke-width="4" stroke-linejoin="round"/>` : ''
  // El brazo derecho va delante, salvo si taparía el músculo del tronco
  const derecho = brazoEn(d, 1, false), detras = d.pose === 'Pecho' || d.pose === 'Abdomen' || d.pose === 'Cardio'
  return `<g>${capa(d)}${melena(d)}${brazoEn(d, -1, false)}${detras ? derecho : ''}${piernas(d)}${cuerpo(d, false)}${musculosDelante(d)}${cinturon(d)}${alCuello(d)}${corazon}${testa(d, 'cara')}${detras ? '' : derecho}</g>`
}

function porDetras(d: Datos): string {
  const h = d.hombro, tela = d.vestido ? d.arriba : d.piel
  const espalda = musculo(d, 'Espalda', `M-3-102H${-h + 6}V-86L-14-50H-3Z`, tela) + musculo(d, 'Espalda', `M3-102H${h - 4}V-86L16-50H3Z`, tela)
  const gluteos = d.pose === 'Glúteos' ? `<g class="g-culete">${musculo(d, 'Glúteos', placa(-33, -52, 32, 29, 8), d.abajo)}${musculo(d, 'Glúteos', placa(3, -52, 32, 29, 8), d.abajo)}</g>` : ''
  // La capa y la melena taparían el músculo: de espaldas se quita la capa
  const derecho = brazoEn(d, 1, true), detras = d.pose === 'Espalda'
  return `<g>${brazoEn(d, -1, true)}${detras ? derecho : ''}${piernas(d)}${cuerpo(d, true)}${cinturon({ ...d, c: { ...d.c, cinturon: d.c.cinturon && d.pose !== 'Glúteos' } })}${testa(d, 'atras')}${espalda}${gluteos}${detras ? '' : derecho}</g>`
}

/** Sentadilla con la barra sobre los hombros. Sin capa: taparía las piernas. */
function conBarra(d: Datos): string {
  const lados = [-1, 1] as const, largo = d.c.abajo === 'Largo'
  const patas = lados.map((s) => {
    const cerca = s < 0, piel = cerca ? d.piel : sombraPiel(d.piel), tela = cerca ? d.abajo : sombra(d.abajo)
    // Se dibujan como la izquierda y se refleja la derecha; el pie no, porque los dos miran al mismo lado
    const pierna = caja(-54, -38, 24, 28, largo ? tela : piel, 0) + musculo(d, 'Pantorrillas', placa(-58, -40, 31, 24, 5), largo ? tela : piel)
    const muslo = `<g class="g-muslo">${bloque('M-40-37L-18-47', 26, tela)}${d.pose === 'Piernas' ? `<g transform="rotate(-24 -29 -42)">${musculo(d, 'Piernas', placa(-50, -57, 40, 29, 6), tela)}</g>` : ''}</g>`
    return `${s < 0 ? pierna : `<g transform="scale(-1 1)">${pierna}</g>`}${pie(d, s * 42, cerca)}${s < 0 ? muslo : `<g transform="scale(-1 1)">${muslo}</g>`}`
  }).join('')
  const rojo = COLOR_TINTE.Rojo, oro = COLOR_TINTE.Amarillo
  const barra = caja(-136, -95, 272, 8, '#c9d3e6', 3) + lados.map((s) => caja(s * 112 - 9, -128, 18, 74, s > 0 ? sombra(rojo) : rojo, 3) + caja(s * 128 - 6, -115, 12, 48, s > 0 ? sombra(oro) : oro, 3) + brillo(s * 112 - 4, -121, 5, 22)).join('')
  const g = 26 * Math.max(0.85, d.brazo), x = d.hombro - 8, codo = Math.min(d.hombro + 26, 82), mano = Math.min(d.hombro + 36, 88)
  const brazos = lados.map((s) => {
    const cerca = s > 0, tono = (color: string) => (cerca ? color : sombra(color)), piel = cerca ? d.piel : sombraPiel(d.piel), tela = d.c.arriba === 'Sudadera' ? tono(d.arriba) : piel
    return `<path d="M${s * x}-86L${s * codo}-62L${s * mano}-84" fill="none" stroke="${tela}" stroke-width="${g}" stroke-linejoin="bevel"/>${d.c.arriba === 'Camiseta' ? bloque(`M${s * x}-86L${s * (x + 8)}-79`, g + 3, tono(d.arriba)) : ''}`
      + (d.c.guantes ? caja(s * mano - 19, -112, 38, 38, tono(d.extra), 9) : caja(s * mano - 16, -108, 32, 30, piel, 5) + (d.c.munequeras ? caja(s * mano - 16, -81, 32, 9, tono(d.extra), 2) : ''))
  }).join('')
  const calzon = caja(-CINTURA, -52, CINTURA * 2 + 2, 20, d.abajo, 4) + caja(8, -52, CINTURA - 6, 20, sombra(d.abajo), 4)
  return `<g class="g-todo ${d.pose === 'Piernas' ? 'g-sentadilla' : 'g-puntas'}">${patas}<g class="g-arriba">${melena(d)}${barra}${calzon}${cuerpo(d, false)}${cinturon(d)}${alCuello(d)}${brazos}${testa(d, 'cara')}</g></g>`
}

function dormido(c: Companero): string {
  const manta = COLOR_TINTE[c.colorExtras === 'Blanco' ? 'Azul' : c.colorExtras], quien: Companero = { ...c, cara: c.cara === 'Máscara' ? 'Máscara' : 'Nada', barba: c.barba === 'Larga' ? 'Corta' : c.barba }
  const poner = (dibujo: string) => `<g transform="translate(-54 67) rotate(-5) scale(.84)">${dibujo}</g>`
  return `<g>${caja(-134, -64, 116, 60, '#fbfaf5', 8)}${caja(-134, -20, 116, 16, '#d5dcec', 6)}${poner(peloDetras(quien))}${poner(cabeza(quien, 'dormido'))}${caja(-22, -58, 156, 58, manta, 10)}${caja(-122, -22, 256, 22, manta, 7)}${caja(96, -58, 38, 58, sombra(manta), 10)}${caja(-122, -24, 150, 11, mezclar(manta, '#ffffff', 0.72), 4)}${caja(4, -60, 24, 47, mezclar(manta, '#ffffff', 0.72), 5)}${brillo(44, -49, 34)}</g>`
    + '<g fill="none" stroke="#4f86e8" stroke-linejoin="round" stroke-linecap="round"><path d="M56-104h18L56-82h18" stroke-width="7"/><path d="M88-132h13L88-116h13" stroke-width="5"/></g>'
}

/** La persona entera, con el músculo de la pose marcado. Va dentro de un <svg viewBox={vistaDe(pose)}>. */
export function figuraEntera(c: Companero, pose: Pose): string {
  if (pose === 'Descanso') return dormido(c)
  const d: Datos = { ...MEDIDAS[c.figura][c.cuerpo], c, pose, piel: COLOR_PIEL[c.piel], arriba: COLOR_TINTE[c.colorArriba], abajo: COLOR_TINTE[c.colorAbajo], extra: COLOR_TINTE[c.colorExtras], vestido: c.arriba !== 'Sin camiseta' }
  if (CON_BARRA.includes(pose)) return conBarra(d)
  if (DE_ESPALDAS.includes(pose)) return `<g class="g-todo gira"><g class="m-frente">${deFrente(d)}</g><g class="m-atras">${porDetras(d)}</g></g>`
  return `<g class="g-todo ${pose === 'Cardio' ? 'g-corre' : ''}">${deFrente(d)}</g>`
}
export const vistaDe = (pose: Pose) => (pose === 'Descanso' ? '-142 -156 284 160' : '-150 -262 300 266')

/** Solo la cabeza, para los sitios pequeños. */
export const figuraCara = (c: Companero) => peloDetras(c) + cabeza(c, 'cara', true)
export const VISTA_CARA = '-103 -256 202 202'

/** La escena del recordatorio, de 400 × 200. De cerca, para que se vean bien la cara y el músculo; entera si trabaja la pierna. */
export function escena(c: Companero, pose: Pose): string {
  const rayos = Array.from({ length: 16 }, (_, i) => `<path d="M200 110l-17-270h34z" fill="#fff" opacity=".4" transform="rotate(${i * 22.5} 200 110)"/>`).join('')
  const gota = (x: number, lado: number) => `<path class="g-gota" style="--x:${lado * 16}px" d="M${x} 36c6 8 7 15 0 15s-6-7 0-15z" fill="#4fa7cf"/>`
  const entera = CON_BARRA.includes(pose) || pose === 'Glúteos'
  return `<rect width="400" height="200" fill="#bfe3cd"/><g>${rayos}</g><path d="M0 178c60-14 124-12 186-6s134 6 214-8v36H0z" fill="#00592f"/>`
    + '<g class="g-golpe" stroke="#e8662c" stroke-width="6" stroke-linecap="round" fill="none"><path d="M28 48l-14-9M22 74H6M372 48l14-9M378 74h16M54 26l-7-14M346 26l7-14"/></g>'
    + `<g transform="${entera ? 'translate(200 192) scale(.74)' : 'translate(200 226) scale(.9)'}">${figuraEntera(c, pose)}</g>${gota(96, -1)}${gota(304, 1)}`
}
