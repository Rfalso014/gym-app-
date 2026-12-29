// Las piezas más pequeñas de los dibujos. Todo son bloques de un color, sin borde.

/** Un rectángulo con las esquinas algo redondeadas. `giro` en grados, sobre su centro. */
export const caja = (x: number, y: number, ancho: number, alto: number, color: string, radio = 3, giro = 0) =>
  `<rect x="${x}" y="${y}" width="${ancho}" height="${alto}" rx="${radio}" fill="${color}"${giro ? ` transform="rotate(${giro} ${x + ancho / 2} ${y + alto / 2})"` : ''}/>`
export const forma = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`
/** Una forma con las esquinas suaves: un contorno del mismo color las redondea */
export const suave = (d: string, color: string, radio = 6) => `<path d="${d}" fill="${color}" stroke="${color}" stroke-width="${radio}" stroke-linejoin="round"/>`
export const circulo = (x: number, y: number, radio: number, color: string) => `<circle cx="${x}" cy="${y}" r="${radio}" fill="${color}"/>`
export const linea = (d: string, color: string, grosor = 5) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round"/>`
/** Un brazo o una pierna: una línea muy gorda con las puntas cuadradas */
export const bloque = (d: string, grosor: number, color: string) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linecap="square" stroke-linejoin="miter"/>`
/** El brillo en pastilla, la firma de este estilo */
export const brillo = (x: number, y: number, ancho: number, alto = 6, fuerza = 0.38) => `<rect x="${x}" y="${y}" width="${ancho}" height="${alto}" rx="${Math.min(ancho, alto) / 2}" fill="#fff" opacity="${fuerza}"/>`
