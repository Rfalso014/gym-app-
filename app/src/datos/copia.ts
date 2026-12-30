import { z } from 'zod'
import { ANGULOS, esquemaAjustes, esquemaEjercicio, esquemaMaximo, esquemaMedida, esquemaObjetivo, esquemaPasos, esquemaRutina, esquemaSerie, esquemaSesion, type Foto } from '../dominio/tipos'
import { bd } from './bd'

// Las fotos se guardan como texto (base64) porque un archivo JSON no admite imágenes.
const esquemaFoto = z.object({
  id: z.string().min(1), tipo: z.enum(['progreso', 'perfil', 'ejercicio']), fecha: z.number(), ejercicioId: z.string().optional(), nota: z.string().optional(), angulo: z.enum(ANGULOS).optional(),
  imagen: z.string().startsWith('data:image/jpeg;base64,'),
})
const esquemaCopia = z.object({
  app: z.literal('mi-gimnasio'),
  version: z.literal(1),
  fecha: z.number(),
  ejercicios: z.array(esquemaEjercicio), rutinas: z.array(esquemaRutina), sesiones: z.array(esquemaSesion), series: z.array(esquemaSerie),
  medidas: z.array(esquemaMedida), pasos: z.array(esquemaPasos), objetivos: z.array(esquemaObjetivo), ajustes: z.array(esquemaAjustes), fotos: z.array(esquemaFoto),
  maximos: z.array(esquemaMaximo).default([]), // las copias anteriores a la 1.7.0 no los tienen
})
export type Copia = z.infer<typeof esquemaCopia>

async function aTexto(imagen: Blob): Promise<string> {
  const bytes = new Uint8Array(await imagen.arrayBuffer())
  let binario = ''
  for (let i = 0; i < bytes.length; i += 32768) binario += String.fromCharCode(...bytes.subarray(i, i + 32768))
  return `data:image/jpeg;base64,${btoa(binario)}`
}

function aImagen(texto: string): Blob {
  const binario = atob(texto.slice(texto.indexOf(',') + 1))
  return new Blob([Uint8Array.from(binario, (c) => c.charCodeAt(0))], { type: 'image/jpeg' })
}

export async function crearCopia(): Promise<string> {
  const [ejercicios, rutinas, sesiones, series, medidas, pasos, objetivos, ajustes, fotos, maximos] = await Promise.all([
    bd.ejercicios.toArray(), bd.rutinas.toArray(), bd.sesiones.toArray(), bd.series.toArray(), bd.medidas.toArray(), bd.pasos.toArray(), bd.objetivos.toArray(), bd.ajustes.toArray(), bd.fotos.toArray(), bd.maximos.toArray(),
  ])
  const copia: Copia = {
    app: 'mi-gimnasio', version: 1, fecha: Date.now(), ejercicios, rutinas, sesiones, series, medidas, pasos, objetivos, ajustes, maximos,
    fotos: await Promise.all(fotos.map(async (f) => ({ ...f, imagen: await aTexto(f.imagen) }))),
  }
  return JSON.stringify(copia)
}

/** Comprueba el archivo sin tocar nada. Así se puede avisar antes de reemplazar tus datos. */
export function leerCopia(texto: string): Copia {
  let datos: unknown
  try {
    datos = JSON.parse(texto)
  } catch {
    throw new Error('Ese archivo no es una copia de Mi gimnasio.')
  }
  const resultado = esquemaCopia.safeParse(datos)
  if (!resultado.success) throw new Error('La copia está dañada o es de otra app. No se ha cambiado nada.')
  return resultado.data
}

/** Reemplaza todo por el contenido de la copia. Si algo falla a mitad, la transacción lo deja como estaba. */
export async function restaurar(copia: Copia): Promise<void> {
  const fotos: Foto[] = copia.fotos.map((f) => ({ ...f, imagen: aImagen(f.imagen) }))
  await bd.transaction('rw', bd.tables, async () => {
    await Promise.all(bd.tables.map((t) => t.clear()))
    await bd.ejercicios.bulkAdd(copia.ejercicios)
    await bd.rutinas.bulkAdd(copia.rutinas)
    await bd.sesiones.bulkAdd(copia.sesiones)
    await bd.series.bulkAdd(copia.series)
    await bd.medidas.bulkAdd(copia.medidas)
    await bd.pasos.bulkAdd(copia.pasos)
    await bd.objetivos.bulkAdd(copia.objetivos)
    await bd.ajustes.bulkAdd(copia.ajustes)
    await bd.fotos.bulkAdd(fotos)
    await bd.maximos.bulkAdd(copia.maximos)
  })
}
