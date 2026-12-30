import { expect, it } from 'vitest'
import { busquedaDeVideos, CATALOGO } from '../src/dominio/catalogo'

const buscado = (nombre: string) => new URL(busquedaDeVideos(nombre)).searchParams.get('search_query')

it('busca el ejercicio en YouTube sin las notas entre paréntesis', () => {
  expect(buscado('Prensa a 45° (vista de atrás)')).toBe('cómo hacer prensa a 45° técnica gimnasio')
  expect(buscado('Tirón & empuje #2')).toBe('cómo hacer tirón & empuje #2 técnica gimnasio') // los símbolos no rompen el enlace
})

it('todos los ejercicios tienen una búsqueda válida', () => {
  for (const e of CATALOGO) expect(buscado(e.nombre)!.length).toBeGreaterThan('cómo hacer  técnica gimnasio'.length + 2)
})
