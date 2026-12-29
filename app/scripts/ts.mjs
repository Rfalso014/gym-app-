// Deja que Node abra los archivos .ts de la app, que se llaman entre sí sin poner la extensión.
// Uso: node --import ./scripts/ts.mjs scripts/figura.mjs
import { registerHooks } from 'node:module'

registerHooks({
  resolve: (nombre, contexto, seguir) => seguir(contexto.parentURL?.includes('/src/') && !contexto.parentURL.includes('node_modules') && /^\.\.?\//.test(nombre) && !/\.\w+$/.test(nombre) ? `${nombre}.ts` : nombre, contexto),
})
