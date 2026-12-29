// Une varias imágenes WebP en una animada, como un GIF. El navegador sabe crear imágenes sueltas, pero no juntarlas.
// Un archivo WebP es una lista de bloques: 4 letras con su nombre, 4 bytes con su tamaño y el contenido.
// Formato: https://developers.google.com/speed/webp/docs/riff_container

const unir = (partes: Uint8Array[]): Uint8Array<ArrayBuffer> => {
  const todo = new Uint8Array(partes.reduce((t, p) => t + p.length, 0))
  let sitio = 0
  for (const p of partes) { todo.set(p, sitio); sitio += p.length }
  return todo
}
const letras = (t: string) => Uint8Array.from(t, (c) => c.charCodeAt(0))
/** Un número en `n` bytes, empezando por el menor */
const bytes = (valor: number, n: number) => Uint8Array.from({ length: n }, (_, i) => (valor >>> (8 * i)) & 255)

function bloque(nombre: string, ...contenido: Uint8Array[]): Uint8Array {
  const dentro = unir(contenido)
  return unir([letras(nombre), bytes(dentro.length, 4), dentro, new Uint8Array(dentro.length % 2)]) // siempre un número par de bytes
}

/** Saca de una imagen suelta el bloque con el dibujo: «VP8 » o «VP8L». */
function dibujoDe(imagen: Uint8Array): Uint8Array {
  const vista = new DataView(imagen.buffer, imagen.byteOffset, imagen.length)
  for (let i = 12; i + 8 <= imagen.length;) {
    const nombre = String.fromCharCode(...imagen.subarray(i, i + 4)), largo = vista.getUint32(i + 4, true)
    const fin = i + 8 + largo + (largo % 2)
    if (nombre === 'VP8 ' || nombre === 'VP8L') return imagen.slice(i, fin)
    i = fin
  }
  throw new Error('La imagen no es WebP.')
}

/** Todas las imágenes deben medir lo mismo y no tener partes transparentes. `ms`: cuánto se ve cada una. Se repite sin fin. */
export function animarWebp(imagenes: Uint8Array[], ancho: number, alto: number, ms: number): Uint8Array<ArrayBuffer> {
  const SIN_MEZCLAR = 2
  const medidas = unir([bytes(ancho - 1, 3), bytes(alto - 1, 3)])
  const cuerpo = unir([
    letras('WEBP'),
    bloque('VP8X', bytes(2, 4), medidas), // 2 = «es una animación»
    bloque('ANIM', bytes(0, 4), bytes(0, 2)), // sin color de fondo y 0 = repetir siempre
    ...imagenes.map((i) => bloque('ANMF', bytes(0, 6), medidas, bytes(ms, 3), bytes(SIN_MEZCLAR, 1), dibujoDe(i))),
  ])
  return unir([letras('RIFF'), bytes(cuerpo.length, 4), cuerpo])
}
