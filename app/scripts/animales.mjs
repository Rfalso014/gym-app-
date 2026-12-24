// Dibuja los animales en el formato de Android, para los widgets. Salen de src/dominio/animales.ts.
// Uso: node scripts/animales.mjs   (repítelo si cambias un animal)
import fs from 'node:fs'
import { CARAS, COLORES, OJOS, oscurecer } from '../src/dominio/animales.ts'

const archivo = (n) => n.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
for (const [nombre, caras] of Object.entries(CARAS)) {
  const media = (reflejo) => caras.map(([n, puntos]) => {
    const color = COLORES[nombre][n]
    const tono = reflejo && n < OJOS ? oscurecer(color) : color
    const p = puntos.split(' ').map((q) => { const [x, y] = q.split(','); return `${reflejo ? 200 - x : x},${y}` })
    return `    <path android:fillColor="${tono}" android:strokeColor="${tono}" android:strokeWidth="0.8" android:pathData="M${p.join('L')}z" />`
  })
  fs.writeFileSync(`android/app/src/main/res/drawable/animal_${archivo(nombre)}.xml`, `<?xml version="1.0" encoding="utf-8"?>
<!-- Creado por scripts/animales.mjs: no lo edites a mano -->
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="58dp" android:height="58dp" android:viewportWidth="200" android:viewportHeight="200">
${[...media(false), ...media(true)].join('\n')}
</vector>
`)
}
