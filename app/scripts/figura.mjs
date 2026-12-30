// Crea las imágenes de fábrica de tu compañero para Android a partir de src/dominio/figura.ts:
//   figura_*  quieta y sin fondo · cara  la cabeza
// Solo se ven hasta que la app crea las tuyas (src/nativo/retratos.ts).
// Uso: node --import ./scripts/ts.mjs scripts/figura.mjs   (repítelo si cambias un dibujo; usa Microsoft Edge)
import fs from 'node:fs'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { figuraCara, figuraEntera, VISTA_CARA, vistaDe } from '../src/dominio/figura.ts'
import { COMPANERO_INICIAL, GRUPOS } from '../src/dominio/tipos.ts'

const SALIDA = 'android/app/src/main/res/drawable-nodpi'
const archivo = (n) => n.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
const css = fs.readFileSync('src/tema/figura.css', 'utf8')
const navegador = await chromium.launch({ channel: 'msedge' })
const pagina = await navegador.newPage({ viewport: { width: 520, height: 500 } })
const guardar = (nombre, imagen) => imagen.toFile(`${SALIDA}/${nombre}.webp`)
async function foto(svg) {
  await pagina.setContent(`<style>${css} body{margin:0;background:none}svg{display:block}</style>${svg}`)
  return sharp(await pagina.locator('svg').screenshot({ omitBackground: true }))
}

const DE_FABRICA = { ...COMPANERO_INICIAL, nivel: 0, anchura: 0 }
fs.rmSync(SALIDA, { recursive: true, force: true })
fs.mkdirSync(SALIDA, { recursive: true })
await guardar('cara', (await foto(`<svg class="figura cara" width="192" height="192" viewBox="${VISTA_CARA}">${figuraCara(COMPANERO_INICIAL)}</svg>`)).flatten({ background: '#bfe3cd' }).webp({ quality: 90 }))
for (const pose of [...GRUPOS, 'Normal', 'Descanso']) {
  const quieta = await foto(`<svg class="figura quieto" width="520" viewBox="${vistaDe(pose)}">${figuraEntera(DE_FABRICA, pose)}</svg>`)
  await guardar(`figura_${archivo(pose)}`, quieta.trim().webp({ quality: 88 }))
}
await navegador.close()
