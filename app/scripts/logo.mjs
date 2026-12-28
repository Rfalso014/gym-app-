// Crea el logo del lobo en todos los formatos: node scripts/logo.mjs
// Solo se escribe media cara; la otra mitad es su reflejo.
import { writeFileSync } from 'node:fs'

const FONDO = '#16201B', CARA = '#F4F1EA', OJOS = '#F08A4B'
const CENTRO = 54
// Android puede recortar el icono en círculo: se encoge para que las orejas quepan siempre
const ESCALA = 0.84

const media = [[54, 38], [45, 40], [27, 26], [31, 48], [25, 60], [41, 67], [46, 79], [54, 84]]
const nariz = [[54, 75], [48.5, 74], [51, 80], [54, 82]]
const ojo = [[35.5, 53], [48, 58.5], [45.5, 62], [38, 60]]
const oreja = [[33, 34], [41.5, 41], [35.5, 45]]

const espejo = (p) => p.map(([x, y]) => [2 * CENTRO - x, y])
const dibujar = (p) => `M${p.map(([x, y]) => [x, y].map((v) => +((v - CENTRO) * ESCALA + CENTRO).toFixed(2)).join(',')).join('L')}Z`
const entera = (p) => dibujar([...p, ...espejo(p).reverse()]) // piezas que cruzan el centro
const doble = (p) => dibujar(p) + dibujar(espejo(p))

const cara = entera(media), huecos = entera(nariz) + doble(oreja), ojos = doble(ojo)
const vector = (nota, dp, ventana, partes) => `<?xml version="1.0" encoding="utf-8"?>
<!-- ${nota} Creado con scripts/logo.mjs: no lo edites a mano. -->
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="${dp}dp" android:height="${dp}dp" android:viewportWidth="${ventana}" android:viewportHeight="${ventana}">
${partes}
</vector>
`
// «evenOdd»: lo que queda dentro de otra pieza se convierte en un hueco
const pieza = (color, d) => `<path android:fillColor="${color}" android:fillType="evenOdd" android:pathData="${d}" />`
const res = 'android/app/src/main/res'
writeFileSync(`${res}/drawable/ic_launcher_foreground.xml`, vector('El lobo del icono y de la pantalla de carga.', 108, 108, `    ${pieza(CARA, cara + huecos)}\n    ${pieza(OJOS, ojos)}`))
writeFileSync(`${res}/drawable/ic_launcher_monocromo.xml`, vector('Una sola tinta, para los iconos con tema de Android.', 108, 108, `    ${pieza('#FFFFFF', cara + huecos + ojos)}`))
writeFileSync(`${res}/drawable/ic_aviso.xml`, vector('Icono de los avisos: Android solo usa la silueta.', 24, 54, `    <group android:translateX="-27" android:translateY="-28">\n        ${pieza('#FFFFFF', cara + huecos + ojos)}\n    </group>`))
writeFileSync(`${res}/values/ic_launcher_background.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${FONDO}</color>\n</resources>\n`)
writeFileSync('public/icono.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="18 18 72 72"><rect x="18" y="18" width="72" height="72" rx="18" fill="${FONDO}"/><path fill="${CARA}" fill-rule="evenodd" d="${cara + huecos}"/><path fill="${OJOS}" d="${ojos}"/></svg>\n`)
