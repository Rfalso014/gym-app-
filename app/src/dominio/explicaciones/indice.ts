/**
 * Las explicaciones en español, escritas para la app.
 *
 * Hay más de mil ejercicios, pero muchos son el mismo movimiento con otro agarre o en otro banco.
 * Por eso no hay un texto por ejercicio: hay uno por FAMILIA (press, remo, sentadilla…),
 * y lo que cambia en cada versión se saca de su nombre (ver VERSIONES).
 */
import { normalizar } from '../catalogo'
import type { Ejercicio } from '../tipos'
import { EMPUJAR } from './empujar'
import { COMPLETOS, PIERNAS } from './piernas'
import { ABDOMEN, ESTIRAR, MOVERSE, PLANCHAS } from './resto'
import { TIRAR } from './tirar'

/** Pasos y errores son una sola frase con «|» entre medias. `si` se prueba con la clave de abajo. */
export type Familia = [si: RegExp, antes: string, pasos: string, respira: string, errores: string, nota?: string]

export type Explicacion = { antes?: string; pasos: string[]; version: string[]; respira: string; errores: string[]; nota: string }

/** «Press de banca en polea», Pecho → «press de banca en polea #polea #pecho» */
export const claveDe = (e: Pick<Ejercicio, 'nombre' | 'equipo' | 'grupo'>) => `${normalizar(e.nombre)} #${normalizar(e.equipo)} #${normalizar(e.grupo)}`

/** El orden importa: gana la primera que coincide, así que lo concreto va antes que lo general. */
const FAMILIAS: Familia[] = [...ESTIRAR, ...MOVERSE, ...COMPLETOS, ...PLANCHAS, ...PIERNAS, ...EMPUJAR, ...TIRAR, ...ABDOMEN]

/** Lo que dice el nombre de cada versión. */
const VERSIONES: [RegExp, string][] = [
  [/multipower/, 'La barra va por un carril. Gira las muñecas para soltarla y para engancharla al terminar.'],
  [/a un brazo|a una mano/, 'Trabaja un brazo y después el otro, con las mismas repeticiones.'],
  [/^(?!.*pelota).*(a una pierna|pata coja)/, 'Trabaja una pierna y después la otra, con las mismas repeticiones.'],
  [/altern[oa]/, 'Alterna: primero un lado y luego el otro.'],
  [/^(?!dominada).*supin[oa]/, 'Agarre supino: gira las manos para que las palmas miren hacia arriba o hacia ti.'],
  [/^curl(?!.*(femoral|muneca)).*invers/, 'Agarre inverso: las palmas miran hacia abajo. Usa menos peso.'],
  [/^(?!curl).*(martillo|neutr[oa]|agarre paralelo|palmas enfrentadas)/, 'Las palmas se miran entre sí, como si sujetaras un martillo.'],
  [/^(press|curl|remo|jalon|dominada|extension|flexion).*cerrad[oa]/, 'Manos más juntas de lo normal.'],
  [/^(press|curl|remo|jalon|dominada|flexion|pullover|fondos).*abiert[oa]/, 'Manos más separadas de lo normal.'],
  [/^sentadilla.*(abierta|sumo)|peso muerto sumo|45. con pies abiertos/, 'Pies más separados y puntas hacia fuera.'],
  [/^sentadilla.*pies juntos/, 'Pies juntos: baja solo hasta donde mantengas los talones en el suelo.'],
  [/^(?!.*en maquina)(press|apertura|curl|extension(?! de cadera)|pullover).*inclinad[oa]|banco inclinado/, 'Usa un banco inclinado, entre 30 y 45 grados.'],
  [/^(?!.*en maquina)(press|apertura|extension|pullover|encogimiento|abdominal|remo).*declinad[oa]/, 'Banco declinado: la cabeza queda más baja que la cadera. Sujeta bien los pies.'],
  [/^flexion.*(inclinada|en la pared)/, 'Con las manos en alto cuesta menos. Cuanto más alto el apoyo, más fácil.'],
  [/^flexion declinada/, 'Con los pies en alto cuesta más.'],
  [/^flexion.*de rodillas/, 'Con las rodillas apoyadas cuesta menos.'],
  [/zancada lateral|cosaca|dividida lateral/, 'Hacia un lado: dobla la pierna que se mueve y deja la otra estirada.'],
  [/buenos dias sentado/, 'Sentado: inclina el tronco desde la cadera, sin encorvarte.'],
  [/concentrada en la rodilla/, 'Apoya el codo en la rodilla y déjalo ahí.'],
  [/agarre en v/, 'Usa el agarre en forma de V.'],
  [/cuerda.*#polea/, 'Usa la cuerda y sujétala por los extremos.'],
  [/tras nuca/, 'Por detrás de la nuca exige mucho al hombro. Si te molesta, hazlo por delante.'],
  [/barra z/, 'Agarra la barra Z por las curvas: es más cómoda para las muñecas.'],
  [/#banda/, 'Elige una banda que notes tensa desde el principio y comprueba que no está rota.'],
  [/^(?!estiramiento|elevacion de talones).*(sobre pelota|bosu)/, 'Busca primero el equilibrio y usa menos peso de lo normal.'],
  [/suspension/, 'Cuanto más horizontal esté el cuerpo, más cuesta.'],
  [/con (lastre|peso)/, 'Añade peso solo cuando domines el ejercicio sin él.'],
  [/ayuda|companero/, 'Lo haces con un compañero: dile cuándo parar.'],
]

const partir = (t: string) => t.split('|')
const guardadas = new Map<string, Explicacion | undefined>()

/** La familia de un ejercicio. Solo se usa con los de la app: el nombre de uno tuyo podría engañar. */
export function familiaDe(e: Pick<Ejercicio, 'nombre' | 'equipo' | 'grupo'>): Familia | undefined {
  const clave = claveDe(e)
  return FAMILIAS.find(([si]) => si.test(clave))
}

/** Todo lo que se explica de un ejercicio de la app. En los básicos mandan sus propios pasos, que ya incluyen la preparación. */
export function explicar(e: Ejercicio): Explicacion | undefined {
  if (guardadas.has(e.id)) return guardadas.get(e.id)
  const f = familiaDe(e)
  const propios = e.instrucciones.length > 0
  const clave = claveDe(e)
  const x: Explicacion | undefined = f && {
    antes: propios ? undefined : f[1],
    pasos: propios ? e.instrucciones : partir(f[2]),
    version: propios ? [] : VERSIONES.filter(([si]) => si.test(clave)).map(([, texto]) => texto).slice(0, 3),
    respira: f[3],
    errores: partir(f[4]),
    nota: f[5] ?? e.grupo,
  }
  guardadas.set(e.id, x)
  return x
}
