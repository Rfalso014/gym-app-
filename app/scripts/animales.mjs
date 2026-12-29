// Crea las imágenes de los animales para Android a partir de src/dominio/animales.ts:
//   aviso_*   el recordatorio, animado (WebP). La primera imagen ya enseña el músculo: es la que se ve en Android 11 y anteriores.
//   animal_*  los widgets, quietos y sin fondo.
//   cara_*    la cabeza, para el recordatorio cerrado.
// Uso: node scripts/animales.mjs   (repítelo si cambias un animal; los vídeos tardan un cuarto de hora; usa Microsoft Edge)
import fs from 'node:fs'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { animalCara, animalEntero, escena, VISTA_CARA, vistaDe } from '../src/dominio/animales.ts'
import { ANIMALES, GRUPOS } from '../src/dominio/tipos.ts'

const SALIDA = 'android/app/src/main/res/drawable-nodpi'
const VUELTA = 4000, IMAGENES = 40, EMPIEZA = 2400 // ms: empieza apretando el músculo
const ANCHO = 480, ALTO = 240 // más grande pesaría mucho: son 66 vídeos
const archivo = (n) => n.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
const sinVideos = process.argv.includes('--sin-videos') // solo las quietas: tarda segundos
const soloAnimales = process.argv.slice(2).filter((a) => !a.startsWith('--')) // para probar: node scripts/animales.mjs Lobo

const css = fs.readFileSync('src/tema/animales.css', 'utf8')
const navegador = await chromium.launch({ channel: 'msedge' })
const pagina = await navegador.newPage()
const poner = (html, ancho, alto) => pagina.setViewportSize({ width: ancho, height: alto }).then(() => pagina.setContent(`<style>${css} body{margin:0;background:none}svg{display:block}</style>${html}`))
const irA = (ms) => pagina.evaluate((t) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = t } }, ms)
const guardar = (nombre, imagen) => imagen.toFile(`${SALIDA}/${nombre}.webp`)
const foto = () => pagina.screenshot({ omitBackground: true })

fs.mkdirSync(SALIDA, { recursive: true })
for (const cual of ANIMALES.filter((a) => !soloAnimales.length || soloAnimales.includes(a))) {
  const a = archivo(cual)
  await poner(`<svg class="animal cara" width="180" height="150" viewBox="${VISTA_CARA}">${animalCara(cual)}</svg>`, 180, 150)
  await guardar(`cara_${a}`, sharp(await foto()).extend({ top: 15, bottom: 15, background: '#0000' }).flatten({ background: '#bfe3cd' }).webp({ quality: 90 }))

  for (const pose of [...GRUPOS, 'Normal', 'Descanso']) {
    await poner(`<svg class="animal quieto" width="500" height="${pose === 'Descanso' ? 346 : 320}" viewBox="${vistaDe(pose)}">${animalEntero(cual, pose)}</svg>`, 500, 350)
    await guardar(`animal_${a}_${archivo(pose)}`, sharp(await foto()).trim().webp({ quality: 88 }))
  }

  if (sinVideos) continue

  // Los 11 músculos se fotografían a la vez, uno debajo de otro, y luego se separan
  await poner(GRUPOS.map((g) => `<svg class="animal" width="${ANCHO}" height="${ALTO}" viewBox="0 0 400 200">${escena(cual, g)}</svg>`).join(''), ANCHO, ALTO * GRUPOS.length)
  const tiras = []
  for (let i = 0; i < IMAGENES; i++) {
    await irA((EMPIEZA + (i * VUELTA) / IMAGENES) % VUELTA + 8 * VUELTA)
    tiras.push(await foto())
  }
  await Promise.all(GRUPOS.map(async (g, n) => {
    const vineta = await Promise.all(tiras.map((t) => sharp(t).extract({ left: 0, top: n * ALTO, width: ANCHO, height: ALTO }).removeAlpha().png().toBuffer()))
    await guardar(`aviso_${a}_${archivo(g)}`, sharp(vineta, { join: { animated: true } }).webp({ quality: 45, effort: 6, loop: 0, delay: vineta.map(() => Math.round(VUELTA / IMAGENES)) }))
  }))
  console.log(cual, 'listo')
}
await navegador.close()
