// Los colores de tu compañero, unos aspectos ya preparados y cómo se eligen al azar. Las opciones están en tipos.ts.
import { BARBAS, BOCAS, CABEZAS, CARAS, CEJAS, COMPANERO_INICIAL, type Companero, CUELLOS, esquemaCompanero, DIBUJOS, FIGURAS, GESTOS, MARCAS, NARICES, OJOS, PEINADOS, PELOS, PIELES, ROPA_ABAJO, ROPA_ARRIBA, TINTES } from './tipos'

/** Ojos, bocas y discos: un azul casi negro */
export const NEGRO = '#141a33'

export const COLOR_TINTE: Record<(typeof TINTES)[number], string> = {
  Verde: '#2fb36a', Turquesa: '#27c2c0', Azul: '#3a86f0', Morado: '#8a55e0', Rosa: '#ff7ab5', Rojo: '#ef4444', Naranja: '#ff8c2b', Amarillo: '#ffd03b', Negro: '#3d3f55', Blanco: '#fbfaf5',
}
export const COLOR_PIEL: Record<(typeof PIELES)[number], string> = {
  'Muy clara': '#ffe3d1', Clara: '#ffcda6', 'Trigueña': '#eeb07c', Morena: '#cc8a58', Oscura: '#9a6140', 'Muy oscura': '#6e432f',
}
export const COLOR_PELO: Record<(typeof PELOS)[number], string> = {
  Negro: '#3a3346', 'Castaño': '#8a4f2d', Rubio: '#ffcf4a', Pelirrojo: '#ee6a2c', Blanco: '#eef0f5', Azul: '#3f8cff', Morado: '#8f5be8', Rosa: '#ff86bd', Turquesa: '#2cc9bd',
}

/** Mezcla dos colores: parte 0 = todo el primero, 1 = todo el segundo. */
export function mezclar(a: string, b: string, parte: number): string {
  const canal = (color: string, i: number) => parseInt(color.slice(1 + i * 2, 3 + i * 2), 16)
  return '#' + [0, 1, 2].map((i) => Math.round(canal(a, i) * (1 - parte) + canal(b, i) * parte).toString(16).padStart(2, '0')).join('')
}

/** Tu compañero tal y como se dibuja hoy. Lo calcula dominio/cuerpo.ts */
export type Aspecto = Companero & {
  /** Lo fuerte que está, de 0 a 7. Puede tener decimales */
  nivel: number
  /** Lo ancho que es: -1 delgado, 0 normal, 3 muy gordito */
  anchura: number
}

/** Cuántos días hay que entrenar para llegar a cada nivel. El cuerpo de cada uno está en figura.ts. */
export const NIVELES = [
  { dias: 0, nombre: 'Recién llegado' }, { dias: 3, nombre: 'Con ganas' }, { dias: 8, nombre: 'Constante' }, { dias: 16, nombre: 'En forma' },
  { dias: 30, nombre: 'Fuerte' }, { dias: 50, nombre: 'Muy fuerte' }, { dias: 80, nombre: 'Gigante' }, { dias: 120, nombre: 'Leyenda' },
] as const
/** De 0 a 7, según los días distintos que has entrenado. */
export const nivelDe = (dias: number) => NIVELES.findLastIndex((n) => dias >= n.dias)
/** `parse` quita lo que guardaron versiones anteriores, como el cuerpo que se elegía en la 1.10 */
export const conNivel = (c: Companero, dias: number): Aspecto => ({ ...esquemaCompanero.parse(c), nivel: nivelDe(dias), anchura: 0 })
/** «Te faltan 2 días para el nivel 3» */
export function textoNivel(dias: number): string {
  const sigue = NIVELES[nivelDe(dias) + 1]
  if (!sigue) return '¡Nivel máximo!'
  const faltan = sigue.dias - dias
  return `Te ${faltan === 1 ? 'falta 1 día' : `faltan ${faltan} días`} de entreno para el nivel ${nivelDe(dias) + 2}`
}

/** El lado en sombra de cada pieza. La piel tira a rojo y lo demás a morado: así no se ve gris. */
export const sombra = (color: string, parte = 0.27) => mezclar(color, '#3a0f45', parte)
export const sombraPiel = (color: string, parte = 0.22) => mezclar(color, '#a5260f', parte)

/** Doce personas para empezar. Después se cambian como quieras. */
export const MODELOS: readonly Partial<Companero>[] = [
  {},
  { figura: 'Mujer', piel: 'Trigueña', peinado: 'Coleta', pelo: 'Morado', cejas: 'Decididas', pestanas: true, dibujo: 'Liso', colorArriba: 'Rosa', abajo: 'Largo', colorAbajo: 'Morado', colorZapatillas: 'Blanco', colorExtras: 'Amarillo' },
  { piel: 'Muy clara', peinado: 'Tupé', pelo: 'Pelirrojo', barba: 'Larga', boca: 'Dientes', arriba: 'Sin camiseta', colorAbajo: 'Morado', colorZapatillas: 'Amarillo', colorExtras: 'Verde', cinturon: true },
  { figura: 'Mujer', piel: 'Muy oscura', peinado: 'Afro', pelo: 'Negro', pestanas: true, boca: 'Sonrisa', cabeza: 'Cinta', colorArriba: 'Naranja', dibujo: 'Franja', colorDibujo: 'Blanco', colorAbajo: 'Morado', colorZapatillas: 'Amarillo', colorExtras: 'Amarillo' },
  { piel: 'Trigueña', cara: 'Máscara', boca: 'Sonrisa', arriba: 'Sin camiseta', abajo: 'Largo', colorAbajo: 'Azul', colorExtras: 'Azul', colorZapatillas: 'Blanco', cinturon: true },
  { figura: 'Mujer', piel: 'Clara', peinado: 'Moños', pelo: 'Rosa', ojos: 'Redondos', pestanas: true, boca: 'Sonrisa', marca: 'Mejillas', colorArriba: 'Turquesa', dibujo: 'Corazón', colorDibujo: 'Blanco', abajo: 'Falda', colorAbajo: 'Rosa', colorZapatillas: 'Blanco', colorExtras: 'Amarillo' },
  { piel: 'Clara', peinado: 'Corto', pelo: 'Castaño', ojos: 'Rayita', boca: 'De lado', cabeza: 'Auriculares', arriba: 'Sudadera', colorArriba: 'Amarillo', dibujo: 'Liso', abajo: 'Largo', colorZapatillas: 'Blanco', colorExtras: 'Morado', munequeras: false },
  { piel: 'Morena', peinado: 'Rapado', pelo: 'Negro', cejas: 'Decididas', boca: 'Dientes', cabeza: 'Capucha', arriba: 'Sudadera', colorArriba: 'Rojo', dibujo: 'Liso', colorAbajo: 'Amarillo', colorZapatillas: 'Blanco', guantes: true },
  { figura: 'Mujer', piel: 'Morena', peinado: 'Melena', pelo: 'Negro', cejas: 'Rectas', pestanas: true, boca: 'Sonrisa', cabeza: 'Corona', cuello: 'Medalla', dibujo: 'Liso', colorArriba: 'Morado', abajo: 'Largo', colorZapatillas: 'Amarillo', capa: true },
  { piel: 'Clara', peinado: 'Calvo', pelo: 'Blanco', barba: 'Bigote', cejas: 'Gruesas', cara: 'Gafas', dibujo: 'Franja', colorArriba: 'Rojo', colorDibujo: 'Blanco', colorZapatillas: 'Amarillo', colorExtras: 'Blanco' },
  { piel: 'Oscura', peinado: 'Rapado', pelo: 'Negro', barba: 'Corta', boca: 'Sonrisa', arriba: 'Camiseta', colorArriba: 'Naranja', dibujo: 'Número', colorDibujo: 'Blanco', colorAbajo: 'Azul', colorZapatillas: 'Blanco', colorExtras: 'Blanco' },
  { piel: 'Muy clara', peinado: 'Cresta', pelo: 'Turquesa', cejas: 'Decididas', boca: 'Dientes', marca: 'Cicatriz', arriba: 'Camiseta', colorArriba: 'Negro', colorAbajo: 'Rojo', colorZapatillas: 'Amarillo', colorExtras: 'Turquesa' },
]
/** Un modelo entero, con tu nombre. */
export const conModelo = (actual: Companero, modelo: Partial<Companero>): Companero => ({ ...COMPANERO_INICIAL, ...modelo, nombre: actual.nombre })

/** Un aspecto al azar, sin tocar el nombre. */
export function alAzar(actual: Companero, azar: () => number = Math.random): Companero {
  const uno = <T>(lista: readonly T[]): T => lista[Math.floor(azar() * lista.length)]!
  const figura = uno(FIGURAS)
  return {
    nombre: actual.nombre, figura, piel: uno(PIELES), peinado: uno(PEINADOS), pelo: uno(PELOS), barba: figura === 'Mujer' ? 'Nada' : uno(BARBAS),
    ojos: uno(OJOS), pestanas: figura === 'Mujer', cejas: uno(CEJAS), nariz: uno(NARICES), boca: uno(BOCAS), marca: uno(MARCAS), gesto: uno(GESTOS), cara: uno(CARAS), cabeza: uno(CABEZAS), cuello: uno(CUELLOS),
    arriba: uno(ROPA_ARRIBA), dibujo: uno(DIBUJOS), abajo: figura === 'Mujer' ? uno(ROPA_ABAJO) : uno(['Corto', 'Largo'] as const), colorArriba: uno(TINTES), colorDibujo: uno(TINTES), colorAbajo: uno(TINTES),
    colorCalcetines: uno(TINTES), colorZapatillas: uno(TINTES), colorExtras: uno(TINTES), munequeras: azar() < 0.7, guantes: azar() < 0.15, cinturon: azar() < 0.25, capa: azar() < 0.25,
  }
}

/** Súbelo si cambias un dibujo: los teléfonos volverán a crear sus imágenes. */
const DIBUJO = 6

/** Un código corto que cambia si cambia el aspecto. Sirve de nombre para las imágenes de Android (nativo/retratos.ts). */
export function claveDe({ nombre: _, ...aspecto }: Aspecto): string {
  const texto = JSON.stringify([DIBUJO, Object.entries(aspecto).sort(([a], [b]) => (a < b ? -1 : 1))])
  // FNV-1a: una huella de 32 bits. No es para seguridad, solo para distinguir un aspecto de otro.
  let h = 0x811c9dc5
  for (const letra of texto) h = Math.imul(h ^ letra.codePointAt(0)!, 0x01000193)
  return (h >>> 0).toString(16).padStart(8, '0')
}
