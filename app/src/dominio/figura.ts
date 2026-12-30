// Tu compañero, de cuerpo entero, hecho de bloques: cabeza grande, patas cortas y brazos gordos. Colores planos, sin borde.
// De aquí sale en la app y, con nativo/retratos.ts, en los avisos y los widgets.
// Son dibujos SVG escritos como texto: el suelo está en y = 0, arriba es negativo y el centro es x = 0.
// Las clases (g-brazo, m-si…) las mueve tema/figura.css.
import { cabeza, peloDetras } from './cabeza'
import { type Aspecto, COLOR_PIEL, COLOR_TINTE, mezclar, NEGRO, NIVELES, sombra, sombraPiel } from './companero'
import type { Companero, Grupo } from './tipos'
import { bloque, brillo, caja, contorno, forma, linea, suave } from './trazos'

/** Lo que hace: enseñar un músculo, posar o dormir (los días de descanso). */
export type Pose = Grupo | 'Normal' | 'Descanso'

const DE_ESPALDAS: Pose[] = ['Espalda', 'Tríceps', 'Glúteos'] // se da la vuelta
const CON_BARRA: Pose[] = ['Piernas', 'Pantorrillas']

/** Cómo es el cuerpo. El nivel lo pone fuerte y la anchura lo hace más ancho, como un bloque. */
type Medidas = {
  /** Del centro al lado del pecho */
  hombro: number
  cintura: number
  /** Largo del brazo y grosor de brazos y piernas: 1 es una persona fuerte */
  brazo: number
  grosor: number
}
/** De nivel 0 a nivel 7 */
const CRECE: Record<Companero['figura'], Record<keyof Medidas, readonly [number, number]>> = {
  Hombre: { hombro: [25, 58], cintura: [21, 36], brazo: [0.9, 1.1], grosor: [0.4, 1.25] },
  Mujer: { hombro: [22, 49], cintura: [20, 35], brazo: [0.84, 1], grosor: [0.38, 1.08] },
}
function medidas({ figura, nivel, anchura }: Aspecto): Medidas {
  const parte = Math.min(1, nivel / (NIVELES.length - 1)), c = CRECE[figura]
  const entre = ([a, b]: readonly [number, number]) => a + (b - a) * parte
  const mas = Math.max(0, anchura), menos = Math.max(0, -anchura)
  return { hombro: Math.round(entre(c.hombro) + mas * 7 - menos * 4), cintura: Math.round(entre(c.cintura) + mas * 13 - menos * 3), brazo: r2(entre(c.brazo)), grosor: r2(entre(c.grosor) * (1 - menos * 0.2) + mas * 0.17) }
}
const r2 = (n: number) => Math.round(n * 100) / 100

/** Todo lo que necesitan las piezas del cuerpo para dibujarse */
type Datos = Medidas & { c: Aspecto; pose: Pose; piel: string; arriba: string; abajo: string; extra: string; vestido: boolean }

/** Cómo se mueve un ejercicio. Cada par es [descanso, esfuerzo]; figura.css va de uno a otro dos veces por vuelta. */
type Movimiento = {
  /** Giro del brazo desde el hombro, del antebrazo desde el codo y de la mano, en grados */
  b: readonly [number, number]
  a: readonly [number, number]
  m?: readonly [number, number]
  /** Tamaño del brazo: colgando se encoge para no tocar el suelo */
  s: readonly [number, number]
  /** Cuánto baja el cuerpo */
  y?: readonly [number, number]
  cosa?: 'mancuernas' | 'polea' | 'barra'
}
const MOVIMIENTOS: Partial<Record<Pose, Movimiento>> = {
  Pecho: { b: [6, -18], a: [-58, -170], s: [0.86, 0.74], cosa: 'mancuernas' }, // aperturas
  Espalda: { b: [32, -36], a: [-26, 40], s: [1, 0.96], cosa: 'polea' }, // jalón
  Hombros: { b: [-34, 32], a: [44, -24], s: [0.9, 0.93], cosa: 'mancuernas' }, // press por encima de la cabeza
  'Bíceps': { b: [-62, -40], a: [-92, 34], s: [0.6, 0.86], cosa: 'mancuernas' }, // curl
  'Tríceps': { b: [44, 44], a: [66, -52], s: [0.9, 0.96], cosa: 'mancuernas' }, // extensión tras la cabeza
  Antebrazos: { b: [-34, -34], a: [-14, -14], m: [-48, 34], s: [0.9, 0.9], cosa: 'mancuernas' }, // curl de muñeca
  Abdomen: { b: [22, 22], a: [48, 48], s: [0.86, 0.86], y: [0, 9] }, // encogimientos con giro
  'Glúteos': { b: [-70, -70], a: [-100, -100], s: [0.6, 0.6], y: [15, 0], cosa: 'barra' }, // peso muerto
}
const dosValores = (n: string, [x, y]: readonly [number, number], u = '') => `--${n}0:${x}${u};--${n}1:${y}${u};`

/** Dónde queda la mano: hace falta para que la barra vaya siempre en ella. */
function manoEn(d: Datos, b: number, a: number, s: number): { x: number; y: number } {
  const giro = (x: number, y: number, grados: number) => { const r = (grados * Math.PI) / 180; return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)] as const }
  const [ax, ay] = giro(-24, -66, a), [x, y] = giro(-50 + ax, 8 + ay, b), k = s * d.brazo
  return { x: r2(ejeBrazo(d) - x * k), y: r2(-84 + y * k) }
}
const ejeBrazo = (d: Datos) => r2(d.hombro - 10 * Math.min(1, d.grosor))

/** Los giros del ejercicio, para figura.css */
function estilo(d: Datos): string {
  const v = MOVIMIENTOS[d.pose]
  if (!v) return ''
  const alto = ([0, 1] as const).map((i) => manoEn(d, v.b[i], v.a[i], v.s[i]).y)
  return ` style="${dosValores('b', v.b, 'deg')}${dosValores('a', v.a, 'deg')}${dosValores('m', v.m ?? [0, 0], 'deg')}${dosValores('s', v.s)}${dosValores('y', v.y ?? [0, 0], 'px')}${dosValores('p', [alto[0]!, alto[1]!], 'px')}"`
}

/** Un músculo solo se dibuja cuando es el de hoy: figura.css lo hincha y lo pinta de naranja. */
const musculo = (d: Datos, grupo: Grupo, trazo: string, color = d.piel) => (d.pose === grupo ? `<path class="m-si" style="--piel:${color}" d="${trazo}" fill="${color}" stroke-width="4" stroke-linejoin="round"/>` : '')
/** Un rectángulo escrito como trazo, para poder usarlo de músculo */
const placa = (x: number, y: number, ancho: number, alto: number, r = 4) => `M${r2(x + r)} ${r2(y)}h${r2(ancho - r * 2)}q${r} 0 ${r} ${r}v${r2(alto - r * 2)}q0 ${r} ${-r} ${r}h${r2(-(ancho - r * 2))}q${-r} 0 ${-r} ${-r}v${r2(-(alto - r * 2))}q0 ${-r} ${r} ${-r}Z`

const HIERRO = '#c9d3e6'
/** En la mano, detrás de los dedos */
const MANCUERNA = caja(-108, -62, 68, 8, HIERRO, 3) + caja(-111, -76, 14, 36, NEGRO, 4) + caja(-51, -76, 14, 36, NEGRO, 4) + brillo(-108, -71, 4, 14) + brillo(-48, -71, 4, 14)

/** Un brazo, dibujado como el izquierdo. El hombro es su punto (0,0) y el codo, (-50,8). El derecho queda más cerca: más claro y con brillo. */
function brazo(d: Datos, cerca: boolean, atras: boolean): string {
  const { c, grosor: g } = d, tono = (color: string) => (cerca ? color : sombra(color)), piel = cerca ? d.piel : sombraPiel(d.piel)
  const tela = c.arriba === 'Sudadera' ? tono(d.arriba) : piel, linde = c.arriba === 'Sudadera' ? sombra(tela, 0.3) : sombraPiel(piel, 0.35)
  const puño = c.guantes
    ? caja(-97, -82, 46, 46, tono(d.extra), 12) + (cerca ? brillo(-87, -74, 16) : '') + caja(-87, -43, 34, 11, tono('#ffffff'), 3, -16)
    : caja(-92, -76, 36, 34, piel, 5) + [-84, -75.5, -67].map((x) => caja(x, -73, 3, 12, sombraPiel(piel, 0.35), 1)).join('')
      + (c.munequeras ? caja(-86, -44, 34, 11, tono(d.extra), 2, -16) : c.arriba === 'Sudadera' ? caja(-84, -43, 30, 9, linde, 2, -16) : '')
  // La mano crece menos que el brazo: una muy pequeña no se vería
  const k = r2(0.68 + 0.32 * g), mano = `<g class="g-mano"><g transform="translate(-70 -38) scale(${k}) translate(70 38)">${MOVIMIENTOS[d.pose]?.cosa === 'mancuernas' ? MANCUERNA : ''}${puño}</g></g>`
  const ancho = r2(26 * g)
  const ante = `<g class="g-ante">${bloque('M-51 4L-67-32', ancho, tela)}${musculo(d, 'Antebrazos', placa(-61 - ancho / 2 - 3, -30, ancho + 6, 34), tela)}${mano}</g>`
  // El bulto del bíceps: un brazo delgado casi no tiene
  const bulto = 14 * g + 11 * Math.max(0, g - 0.45) * 1.8
  const alto = bloque('M-6 1L-49 7', r2(28 * g), tela) + caja(-42, r2(-bulto), 32, r2(bulto), tela, Math.min(8, r2(bulto / 2)))
  const relieve = d.pose === 'Bíceps' || !cerca || atras || g < 0.7 ? '' : linea(`M-34 ${r2(5 - bulto)}q8-4 16 0`, mezclar(tela, '#ffffff', 0.4), 5)
  const hoy = atras ? musculo(d, 'Tríceps', placa(-46, 0, 38, 14 * g + 10, 7), tela) : musculo(d, 'Bíceps', placa(-46, -bulto - 3, 38, bulto + 8, 7), tela)
  const manga = c.arriba === 'Camiseta' ? bloque('M2 0L-9 1.500', r2(28 * g + 5), tono(d.arriba)) : ''
  const hombro = musculo(d, 'Hombros', placa(-30, -14 * g - 7, 34, 28 * g + 14, 8), c.arriba === 'Camiseta' ? tono(d.arriba) : tela)
  return `<g class="g-brazo">${ante}${alto}${relieve}${hoy}${manga}${hombro}</g>`
}
const brazoEn = (d: Datos, lado: -1 | 1, atras: boolean) => `<g transform="translate(${lado * ejeBrazo(d)} -84) scale(${-lado * d.brazo} ${d.brazo})">${brazo(d, lado > 0, atras)}</g>`

/** Dos discos y una barra, centrados en y = 0 */
function barraLarga(mitad: number, disco: number): string {
  const rojo = COLOR_TINTE.Rojo, oro = COLOR_TINTE.Amarillo
  return caja(-mitad, -4, mitad * 2, 8, HIERRO, 3) + ([-1, 1] as const).map((s) => caja(s * (mitad - 24) - 9, -disco, 18, disco * 2, s > 0 ? sombra(rojo) : rojo, 3) + caja(s * (mitad - 8) - 6, -disco * 0.65, 12, disco * 1.3, s > 0 ? sombra(oro) : oro, 3) + brillo(s * (mitad - 24) - 4, -disco + 6, 5, disco * 0.6)).join('')
}
/** La barra que se mueve con las manos */
function aparato(d: Datos): string {
  switch (MOVIMIENTOS[d.pose]?.cosa) {
    case 'polea': return `<g class="g-barra">${caja(-2.5, -200, 5, 200, '#7d8aa5', 0)}${caja(-112, -4, 224, 8, HIERRO, 3)}${caja(-120, -6, 18, 12, NEGRO, 3)}${caja(102, -6, 18, 12, NEGRO, 3)}</g>`
    case 'barra': return `<g class="g-barra">${barraLarga(132, 30)}</g>`
    default: return ''
  }
}

/** El tronco: casi un cuadrado. Los más fuertes se estrechan hacia abajo y la mujer tiene cintura. */
/** Del centro al lado de la barriga, en un cuerpo ancho */
const barriga = ({ c, hombro: h, cintura }: Datos) => r2(Math.max(h - Math.max(0, 1 - c.anchura) * (h - cintura), cintura))
function tronco(d: Datos, desde = -d.hombro + 2): string {
  const { c, hombro: h, cintura: CINTURA } = d
  if (c.anchura > 0) { // un bloque: la barriga, tan ancha como el pecho o más
    const q = barriga(d), izquierda = desde > 0 ? `H${desde}` : `H${r2(-q + 2)}V-84L${-h + 2}-106`
    return `M${desde}-106H${h}L${q}-84V-42${izquierda}Z`
  }
  if (c.figura === 'Mujer') return `M${desde}-106H${h}V-86L${CINTURA - 7}-66L${CINTURA}-40H${-CINTURA + 2}L${-CINTURA + 9}-66L${-h + 2}-86Z`
  return `M${desde}-106H${h}V-86L${Math.min(h, CINTURA + 3)}-40H${-Math.min(h, CINTURA + 1)}L${-h + 2}-86Z`
}

function estampado(d: Datos): string {
  const CINTURA = d.cintura
  if (d.pose === 'Pecho' || d.pose === 'Abdomen') return '' // taparía el músculo
  const color = COLOR_TINTE[d.c.colorDibujo], h = d.hombro
  switch (d.c.dibujo) {
    case 'Liso': return ''
    case 'Franja': if (d.c.anchura > 0) return forma(`M${-barriga(d)}-80H${barriga(d) + 2}V-67H${-barriga(d)}Z`, color)
      return forma(`M${-h + 2 + Math.max(0, (h - CINTURA) * 0.25)}-80H${h - Math.max(0, (h - CINTURA) * 0.25)}L${Math.min(h, CINTURA + 5) - (d.c.figura === 'Mujer' ? 7 : 0)}-67H${-Math.min(h, CINTURA + 4) + (d.c.figura === 'Mujer' ? 7 : 0)}Z`, color)
    case 'Estrella': return forma('M-5-92l6 12 13 2-9.500 9 2.300 13L-5-62l-11.800 6 2.300-13-9.500-9 13-2Z', color)
    case 'Rayo': return forma('M4-94L-19-70H-8L-14-51L11-76H-1Z', color)
    case 'Corazón': return forma('M-5-55L-21-71V-82L-15-88H-9L-5-84L-1-88H5L11-82V-71Z', color)
    case 'Número': return forma('M-13-82L-1-92H5V-61H11V-53H-14V-61H-5V-79L-13-75Z', color)
  }
}

function cuerpo(d: Datos, atras: boolean): string {
  const { c, hombro: h, cintura: CINTURA } = d, base = tronco(d), ropa = d.vestido ? d.arriba : d.piel
  const medio = Math.round(h / 2)
  let dibujo = suave(base, ropa, 4)
  if (c.anchura >= 1.5 && !atras) dibujo += d.vestido ? '' : caja(-9, -54, 8, 6, sombraPiel(d.piel, 0.35), 3)
  if (!d.vestido && c.figura === 'Mujer') dibujo += forma(`M${-h}-108H${h + 2}V-85L${CINTURA - 4}-74H${-CINTURA + 6}L${-h}-85Z`, d.arriba)
  if (!d.vestido && c.figura === 'Hombre' && !atras && c.nivel > 2 && c.anchura < 1) dibujo += [[-25, -78, 21], [2, -78, 21], [-17, -64, 13], [2, -64, 13], [-17, -54, 13], [2, -54, 13]].map(([x, y, w]) => caja(x!, y!, w!, 5, sombraPiel(d.piel, 0.28), 2)).join('')
  if (d.vestido && !atras) dibujo += estampado(d)
  // La derecha y lo que hay bajo la barbilla quedan en sombra
  dibujo += `<g opacity=".24">${suave(c.anchura > 0 ? tronco(d, medio) : tronco(d, medio).replace(/H-[\d.]+L-[\d.]+-66L-[\d.]+-86Z$|H-[\d.]+L-[\d.]+-86Z$/, `H${medio}Z`), '#3a0f45', 4)}${caja(-h, -108, h * 2 + 2, 13, '#3a0f45', 0)}</g>`
  if (c.arriba === 'Sudadera') dibujo += atras ? caja(-26, -106, 52, 22, sombra(d.arriba), 5) : caja(-20, -100, 4, 18, '#fff', 2) + caja(4, -100, 4, 18, '#fff', 2) + (c.dibujo === 'Liso' && d.pose !== 'Abdomen' ? caja(-22, -64, 40, 17, sombra(d.arriba, 0.2), 4) : '')
  return dibujo
}

function musculosDelante(d: Datos): string {
  const h = d.hombro, tela = d.vestido || d.c.figura === 'Mujer' ? d.arriba : d.piel
  const cuadros = [-85, -71, -57].flatMap((y) => [-19, -2].map((x) => musculo(d, 'Abdomen', placa(x, y, 14, 11, 3), d.vestido ? d.arriba : d.piel))).join('')
  return musculo(d, 'Pecho', placa(-h + 5, -93, h - 7, 27, 5), tela) + musculo(d, 'Pecho', placa(2, -93, h - 6, 27, 5), tela) + cuadros
}

/** Lo que se alargan las piernas: todo lo demás sube lo mismo (ver figuraEntera) */
const LARGO = 8
/** Zapatilla con suela blanca y calcetín. `x`: el centro de la pierna. */
const pie = (d: Datos, x: number, cerca: boolean) => {
  const tono = (color: string) => (cerca ? color : sombra(color)), w = anchoPierna(d) / 2
  return caja(x - w, LARGO - 26, w * 2, 12, tono(COLOR_TINTE[d.c.colorCalcetines]), 0) + suave(`M${x + w + 1} ${LARGO - 16}H${x - w}L${x - w - 12} ${LARGO - 9}V${LARGO - 5}H${x + w + 1}Z`, tono(COLOR_TINTE[d.c.colorZapatillas]), 5)
    + caja(x - w - 15, LARGO - 6, w * 2 + 19, 7, cerca ? '#ffffff' : HIERRO, 3) + (cerca ? brillo(x - w + 1, LARGO - 15, 9, 4) : '')
}
const anchoPierna = (d: Datos) => Math.round(8 + 16 * d.grosor)

function piernas(d: Datos): string {
  const { c, cintura: q } = d, b = d.abajo, o = sombra(b), w = anchoPierna(d), x = Math.max(q - w / 2 - 3, w / 2 + 11) // separadas: si no, los dos pies parecen uno
  const k = Math.max(q, x + w / 2 + 3)
  const una = (x: number, cerca: boolean) => `<g class="${cerca ? 'g-paso1' : 'g-paso2'}">${caja(x - w / 2, -42, w, 32 + LARGO, c.abajo === 'Largo' ? (cerca ? b : o) : cerca ? d.piel : sombraPiel(d.piel), 0)}${pie(d, x, cerca)}</g>`
  const tela = c.abajo === 'Falda' ? suave(`M${-q + 2}-48H${q}L${q + 12}-24H${-q - 10}Z`, b, 4) + suave(`M${q / 3}-48H${q}L${q + 12}-24H${q / 2}Z`, o, 4)
    : caja(-k, -50, k * 2 + 2, 14, b, 3) + caja(8, -50, k - 6, 14, o, 3) + (c.abajo === 'Corto' ? caja(-x - w / 2 - 3, -44, w + 6, 23, b, 3) + caja(x - w / 2 - 1, -44, w + 6, 23, o, 3) : '')
  return una(-x, true) + una(x + 2, false) + tela
}

const cinturon = (d: Datos) => (d.c.cinturon ? caja(-d.cintura - 3, -53, d.cintura * 2 + 8, 14, d.extra, 2) + caja(8, -53, d.cintura - 3, 14, sombra(d.extra), 2) + caja(-14, -56, 22, 20, '#ffd03b', 3) + caja(-9, -51, 12, 10, '#e89a1c', 2) : '')
function alCuello({ c }: Datos): string {
  if (c.cuello === 'Nada') return ''
  if (c.cuello === 'Cadena') return `<path d="M-24-104L-18-90H10L17-104" fill="none" stroke="#ffd03b" stroke-width="7" stroke-linejoin="round" stroke-dasharray="7 3"/>`
  return linea('M-22-104L-4-80L15-104', '#ef4444', 6) + caja(-17, -84, 26, 26, '#ffd03b', 5) + caja(-11, -78, 14, 14, '#e89a1c', 3)
}

/** La capa, detrás de todo */
const capa = (d: Datos) => (d.c.capa ? `<g class="g-capa">${suave(`M${-d.hombro}-102H${d.hombro}L${d.hombro + 28}-10H${-d.hombro - 26}Z`, sombra(d.extra), 4)}${suave(`M${-d.hombro}-102h10L${-d.hombro - 4}-10H${-d.hombro - 26}Z`, d.extra, 4)}</g>` : '')
/** La cara también se ensancha un poco, por abajo */
function mofletes({ c, piel }: Datos): string {
  if (c.anchura <= 0 || c.cara === 'Máscara' || c.cabeza === 'Capucha') return ''
  const k = 3 * c.anchura
  return caja(r2(-60 - k), -136, r2(60 + k), 40, piel, 9) + caja(0, -136, r2(54 + k), 40, sombraPiel(piel), 9)
}
const testa = (d: Datos, modo: 'cara' | 'atras') => `<g class="g-cabeza">${modo === 'cara' ? mofletes(d) : ''}${cabeza(d.c, modo, d.pose === 'Normal')}</g>`
const melena = (d: Datos) => `<g class="g-cabeza">${peloDetras(d.c)}</g>`

function deFrente(d: Datos): string {
  const corazon = d.pose === 'Cardio' ? `<path class="g-corazon" d="M-4-50L-28-74V-90L-19-99H-10L-4-93L2-99H11L20-90V-74Z" fill="#ff4f17" stroke="#fff3b8" stroke-width="4" stroke-linejoin="round"/>` : ''
  // El brazo derecho va delante, salvo si taparía el músculo del tronco
  const derecho = brazoEn(d, 1, false), detras = ['Pecho', 'Abdomen', 'Cardio', 'Tríceps', 'Espalda'].includes(d.pose), manos = d.pose === 'Pecho'
  const izquierdo = brazoEn(d, -1, false)
  // Las piernas no van dentro: en algunos ejercicios solo se mueve lo de arriba
  return `<g>${aparato(d)}${melena(d)}${capa(d)}${piernas(d)}<g class="g-arriba">${manos ? '' : izquierdo}${detras && !manos ? derecho : ''}${cuerpo(d, false)}${musculosDelante(d)}${cinturon(d)}${alCuello(d)}${corazon}${testa(d, 'cara')}${manos ? izquierdo : ''}${detras && !manos ? '' : derecho}</g></g>`
}

function porDetras(d: Datos): string {
  const h = d.hombro, tela = d.vestido ? d.arriba : d.piel
  const espalda = musculo(d, 'Espalda', `M-3-102H${-h + 6}V-86L-14-50H-3Z`, tela) + musculo(d, 'Espalda', `M3-102H${h - 4}V-86L16-50H3Z`, tela)
  const gluteos = d.pose === 'Glúteos' ? musculo(d, 'Glúteos', placa(-d.cintura + 2, -52, d.cintura - 3, 29, 7), d.abajo) + musculo(d, 'Glúteos', placa(3, -52, d.cintura - 3, 29, 7), d.abajo) : ''
  // La capa y la melena taparían el músculo: de espaldas se quita la capa
  const izquierdo = brazoEn(d, -1, true), derecho = brazoEn(d, 1, true), barra = aparato(d)
  // Lo que levanta por delante queda detrás del cuerpo; lo que baja por la nuca, delante
  const nuca = d.pose === 'Tríceps', polea = d.pose === 'Espalda'
  return `<g>${polea ? '' : barra}${piernas(d)}<g class="g-arriba">${nuca ? '' : izquierdo + derecho}${cuerpo(d, true)}${cinturon({ ...d, c: { ...d.c, cinturon: d.c.cinturon && d.pose !== 'Glúteos' } })}${testa(d, 'atras')}${espalda}${gluteos}${polea ? barra : ''}${nuca ? izquierdo + derecho : ''}</g></g>`
}

/** Sentadilla con la barra sobre los hombros. Sin capa: taparía las piernas. */
function conBarra(d: Datos): string {
  const lados = [-1, 1] as const, largo = d.c.abajo === 'Largo', w = anchoPierna(d), q = d.cintura, abre = d.c.anchura > 0 ? Math.max(0, q - 28) : 0 // un cuerpo ancho separa más las piernas
  const patas = lados.map((s) => {
    const cerca = s < 0, piel = cerca ? d.piel : sombraPiel(d.piel), tela = cerca ? d.abajo : sombra(d.abajo)
    // Se dibujan como la izquierda y se refleja la derecha; el pie no, porque los dos miran al mismo lado
    const pierna = caja(-42 - w / 2, -38, w, 28 + LARGO, largo ? tela : piel, 0) + musculo(d, 'Pantorrillas', placa(-46 - w / 2, -40, w + 7, 24, 5), largo ? tela : piel)
    const muslo = `<g class="g-muslo">${bloque('M-40-37L-14-47', w + 2, tela)}${d.pose === 'Piernas' ? `<g transform="rotate(-24 -29 -42)">${musculo(d, 'Piernas', placa(-50, -42 - w / 2 - 3, 40, w + 6, 6), tela)}</g>` : ''}</g>`
    return `<g transform="translate(${s * abre} 0)">${s < 0 ? pierna : `<g transform="scale(-1 1)">${pierna}</g>`}${pie(d, s * 42, cerca)}${s < 0 ? muslo : `<g transform="scale(-1 1)">${muslo}</g>`}</g>`
  }).join('')
  const barra = `<g transform="translate(0 -91)">${barraLarga(136, 37)}</g>`
  const g = r2(26 * d.grosor), x = ejeBrazo(d), codo = Math.max(Math.min(d.hombro + 26, 82), d.hombro + 8), mano = Math.max(Math.min(d.hombro + 40, 90), d.hombro + 16)
  const brazos = lados.map((s) => {
    const cerca = s > 0, tono = (color: string) => (cerca ? color : sombra(color)), piel = cerca ? d.piel : sombraPiel(d.piel), tela = d.c.arriba === 'Sudadera' ? tono(d.arriba) : piel
    return `<path d="M${s * x}-86L${s * codo}-62L${s * mano}-84" fill="none" stroke="${tela}" stroke-width="${g}" stroke-linejoin="bevel"/>${d.c.arriba === 'Camiseta' ? bloque(`M${s * x}-86L${s * (x + 8)}-79`, g + 3, tono(d.arriba)) : ''}`
      + (d.c.guantes ? caja(s * mano - 19, -112, 38, 38, tono(d.extra), 9) : caja(s * mano - 16, -108, 32, 30, piel, 5) + (d.c.munequeras ? caja(s * mano - 16, -81, 32, 9, tono(d.extra), 2) : ''))
  }).join('')
  const calzon = caja(-q, -52, q * 2 + 2, 20, d.abajo, 4) + caja(8, -52, q - 6, 20, sombra(d.abajo), 4)
  return `<g class="g-todo ${d.pose === 'Piernas' ? 'g-sentadilla' : 'g-puntas'}">${patas}<g class="g-arriba">${melena(d)}${barra}${calzon}${cuerpo(d, false)}${cinturon(d)}${alCuello(d)}${brazos}${testa(d, 'cara')}</g></g>`
}

const ZETAS = '<g fill="none" stroke="#4f86e8" stroke-linejoin="round" stroke-linecap="round"><path d="M56-104h18L56-82h18" stroke-width="7"/><path d="M88-132h13L88-116h13" stroke-width="5"/></g>'
function dormido(c: Aspecto): string {
  const manta = COLOR_TINTE[c.colorExtras === 'Blanco' ? 'Azul' : c.colorExtras], quien: Aspecto = { ...c, cara: c.cara === 'Máscara' ? 'Máscara' : 'Nada', barba: c.barba === 'Larga' ? 'Corta' : c.barba }
  const poner = (dibujo: string) => `<g transform="translate(-54 67) rotate(-5) scale(.84)">${dibujo}</g>`
  return `<g>${caja(-134, -64, 116, 60, '#fbfaf5', 8)}${caja(-134, -20, 116, 16, '#d5dcec', 6)}${poner(peloDetras(quien))}${poner(cabeza(quien, 'dormido'))}${caja(-22, -58, 156, 58, manta, 10)}${caja(-122, -22, 256, 22, manta, 7)}${caja(96, -58, 38, 58, sombra(manta), 10)}${caja(-122, -24, 150, 11, mezclar(manta, '#ffffff', 0.72), 4)}${caja(4, -60, 24, 47, mezclar(manta, '#ffffff', 0.72), 5)}${brillo(44, -49, 34)}</g>`
}

/** La persona entera, con el músculo de la pose marcado, su borde blanco y su sombra. Va dentro de un <svg viewBox={vistaDe(pose)}>. */
export function figuraEntera(c: Aspecto, pose: Pose): string {
  if (pose === 'Descanso') { const cama = dormido(c); return contorno(cama) + cama + ZETAS }
  const persona = `<g transform="translate(0 ${-LARGO})">${sinBorde(c, pose)}</g>`
  return `<ellipse cx="0" cy="0" rx="${medidas(c).cintura + 44}" ry="7" fill="#04281a" opacity=".3"/>${contorno(persona)}${persona}`
}
function sinBorde(c: Aspecto, pose: Pose): string {
  const d: Datos = { ...medidas(c), c, pose, piel: COLOR_PIEL[c.piel], arriba: COLOR_TINTE[c.colorArriba], abajo: COLOR_TINTE[c.colorAbajo], extra: COLOR_TINTE[c.colorExtras], vestido: c.arriba !== 'Sin camiseta' }
  if (CON_BARRA.includes(pose)) return conBarra(d)
  if (DE_ESPALDAS.includes(pose)) return `<g class="g-todo g-rep gira"${estilo(d)}><g class="m-frente">${deFrente(d)}</g><g class="m-atras">${porDetras(d)}</g></g>`
  return `<g class="g-todo ${pose === 'Cardio' ? 'g-corre' : pose === 'Normal' ? '' : 'g-rep'} ${pose === 'Abdomen' ? 'g-encoge' : ''}"${estilo(d)}>${deFrente(d)}</g>`
}
export const vistaDe = (pose: Pose) => (pose === 'Descanso' ? '-146 -160 292 168' : '-150 -264 300 272')

/** Solo la cabeza, para los sitios pequeños. */
export const figuraCara = (c: Companero) => peloDetras(c) + cabeza(c, 'cara', true)
export const VISTA_CARA = '-103 -256 202 202'

/** La escena del recordatorio, de 400 × 200. De cerca, para que se vean bien la cara y el músculo; entera si trabaja la pierna. */
export function escena(c: Aspecto, pose: Pose): string {
  const rayos = Array.from({ length: 16 }, (_, i) => `<path d="M200 110l-17-270h34z" fill="#fff" opacity=".4" transform="rotate(${i * 22.5} 200 110)"/>`).join('')
  const gota = (x: number, lado: number) => `<path class="g-gota" style="--x:${lado * 16}px" d="M${x} 36c6 8 7 15 0 15s-6-7 0-15z" fill="#4fa7cf"/>`
  const entera = CON_BARRA.includes(pose) || pose === 'Glúteos' || pose === 'Abdomen'
  return `<rect width="400" height="200" fill="#bfe3cd"/><g>${rayos}</g><path d="M0 178c60-14 124-12 186-6s134 6 214-8v36H0z" fill="#00592f"/>`
    + '<g class="g-golpe" stroke="#e8662c" stroke-width="6" stroke-linecap="round" fill="none"><path d="M28 48l-14-9M22 74H6M372 48l14-9M378 74h16M54 26l-7-14M346 26l7-14"/></g>'
    + `<g transform="${entera ? 'translate(200 192) scale(.74)' : 'translate(200 226) scale(.9)'}">${figuraEntera(c, pose)}</g>${gota(96, -1)}${gota(304, 1)}`
}
