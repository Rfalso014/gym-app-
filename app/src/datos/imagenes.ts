/**
 * Reduce una foto antes de guardarla. Una foto del móvil ocupa 4 MB o más; así queda en unos 200 KB.
 * Volver a dibujarla también elimina los datos ocultos de la cámara, como el lugar donde se tomó.
 */
export async function prepararFoto(archivo: File, lado = 1280): Promise<Blob> {
  if (!archivo.type.startsWith('image/')) throw new Error('Ese archivo no es una imagen.')
  let mapa: ImageBitmap
  try {
    mapa = await createImageBitmap(archivo)
  } catch {
    throw new Error('No se pudo leer la foto. Prueba con otra en formato JPG o PNG.')
  }
  const escala = Math.min(1, lado / Math.max(mapa.width, mapa.height))
  const lienzo = document.createElement('canvas')
  lienzo.width = Math.round(mapa.width * escala)
  lienzo.height = Math.round(mapa.height * escala)
  lienzo.getContext('2d')!.drawImage(mapa, 0, 0, lienzo.width, lienzo.height)
  mapa.close()
  return new Promise((listo, falla) => lienzo.toBlob((b) => (b ? listo(b) : falla(new Error('No se pudo guardar la foto.'))), 'image/jpeg', 0.85))
}
