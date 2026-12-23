import { Capacitor } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

/** Entrega un archivo de texto: en Android abre «Compartir» (Drive, correo, archivos…); en el navegador lo descarga. */
export async function entregarArchivo(nombre: string, contenido: string): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) {
    const enlace = document.createElement('a')
    enlace.href = URL.createObjectURL(new Blob([contenido], { type: 'application/json' }))
    enlace.download = nombre
    enlace.click()
    setTimeout(() => URL.revokeObjectURL(enlace.href), 10_000)
    return true
  }
  const destino = { path: nombre, directory: Directory.Cache, encoding: Encoding.UTF8 }
  // Se escribe por partes: con muchas fotos, enviar todo de una vez a Android podría agotar la memoria.
  const PARTE = 1_000_000
  await Filesystem.writeFile({ ...destino, data: contenido.slice(0, PARTE) })
  for (let i = PARTE; i < contenido.length; i += PARTE) await Filesystem.appendFile({ ...destino, data: contenido.slice(i, i + PARTE) })
  const { uri } = await Filesystem.getUri({ path: nombre, directory: Directory.Cache })
  try {
    await Share.share({ title: 'Copia de Mi gimnasio', files: [uri] })
    return true
  } catch {
    return false // cerraste «Compartir» sin elegir dónde guardarla
  }
}
