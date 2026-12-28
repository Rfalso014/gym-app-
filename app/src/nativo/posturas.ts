import { useEffect, useState } from 'react'

const QUIETO = 400_000 // microsegundos: las posturas se quedan quietas mucho más que el resto

/**
 * Un GIF de ExerciseDB son dos o más dibujos quietos y, entre ellos, cuadros donde uno se borra y aparece el otro.
 * Esos cuadros se ven como «fantasmas», así que aquí solo se sacan los dibujos quietos.
 */
async function leer(url: string): Promise<ImageBitmap[]> {
  const gif = new ImageDecoder({ data: await (await fetch(url)).arrayBuffer(), type: 'image/gif' })
  const posturas: ImageBitmap[] = []
  try {
    await gif.tracks.ready
    for (let i = 0; i < (gif.tracks.selectedTrack?.frameCount ?? 0); i++) {
      const { image } = await gif.decode({ frameIndex: i })
      if ((image.duration ?? 0) >= QUIETO) posturas.push(await createImageBitmap(image))
      image.close()
    }
  } finally {
    gif.close()
  }
  return posturas
}

/** Las posturas de una animación. `undefined` mientras se leen; vacía si no se pudo y hay que mostrar el GIF tal cual. */
export function usePosturas(url: string): ImageBitmap[] | undefined {
  const [leidas, setLeidas] = useState<{ url: string; posturas: ImageBitmap[] }>()
  useEffect(() => {
    let vigente = true
    // Un teléfono con un WebView muy antiguo no tiene ImageDecoder
    const lectura = 'ImageDecoder' in window ? leer(url) : Promise.resolve([])
    lectura.catch((e: unknown) => { console.warn(e); return [] }).then((posturas) => { if (vigente) setLeidas({ url, posturas }) })
    return () => { vigente = false }
  }, [url])
  return leidas?.url === url ? leidas.posturas : undefined
}
