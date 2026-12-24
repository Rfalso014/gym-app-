// Crea los sonidos de la alarma con matemáticas, sin descargar nada ni depender de derechos de autor.
// Uso: node scripts/sonidos.mjs
import fs from 'node:fs'

const MUESTRAS = 22050
const seno = (hz, t) => Math.sin(2 * Math.PI * hz * t)
/** Un golpe de metal: varios tonos a la vez que se apagan a distinta velocidad. */
const metal = (hz, t, tonos, caida) => (t < 0 ? 0 : tonos.reduce((s, [veces, fuerza], i) => s + fuerza * seno(hz * veces, t) * Math.exp(-t * caida * (1 + i * 0.6)), 0) * Math.min(1, t * 400))
/** 1 dentro del tramo, con bordes suaves para que no se oiga un clic. */
const tramo = (t, desde, hasta) => Math.max(0, Math.min(1, (t - desde) * 120, (hasta - t) * 120))

const CAMPANA = [[1, 0.6], [2, 0.3], [2.76, 0.25], [5.4, 0.12]]
const SONIDOS = {
  campana: [2, (t) => metal(880, t, CAMPANA, 3) + metal(880, t - 0.55, CAMPANA, 3)],
  silbato: [1.6, (t) => 0.55 * Math.sin(2 * Math.PI * 2350 * t + 6 * Math.sin(2 * Math.PI * 38 * t)) * (tramo(t, 0, 0.22) + tramo(t, 0.32, 1.05))],
  digital: [1.4, (t) => 0.4 * Math.tanh(3 * seno(1050, t)) * [0, 0.18, 0.36, 0.54].reduce((s, i) => s + tramo(t, i, i + 0.1), 0)],
  gong: [3, (t) => metal(118, t, [[1, 0.5], [1.52, 0.35], [2.1, 0.3], [2.93, 0.25], [4.2, 0.15]], 1.1)],
  suave: [2.4, (t) => [523.25, 659.25, 783.99].reduce((s, hz, i) => { const u = t - i * 0.32; return u < 0 ? s : s + 0.35 * seno(hz, u) * Math.min(1, u * 14) * Math.exp(-u * 2.2) }, 0)],
}

// La app usa cada sonido suelto. Android, tres veces seguidas: sus avisos solo tocan el archivo una vez.
const DESTINOS = [['public/sonidos', '', 1], ['android/app/src/main/res/raw', 'alarma_', 3]]
for (const [carpeta, prefijo, veces] of DESTINOS) {
  fs.mkdirSync(carpeta, { recursive: true })
  for (const [nombre, [segundos, onda]] of Object.entries(SONIDOS)) {
    const una = Math.round(segundos * MUESTRAS)
    const n = una * veces
    const valores = Array.from({ length: una }, (_, i) => onda(i / MUESTRAS) * Math.min(1, (una - i) / 800))
    const tope = Math.max(...valores.map(Math.abs))
    const wav = Buffer.alloc(44 + n * 2)
    wav.write('RIFF', 0); wav.writeUInt32LE(36 + n * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16)
    wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(MUESTRAS, 24); wav.writeUInt32LE(MUESTRAS * 2, 28)
    wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(n * 2, 40)
    for (let i = 0; i < n; i++) wav.writeInt16LE(Math.round((valores[i % una] / tope) * 29000), 44 + i * 2)
    fs.writeFileSync(`${carpeta}/${prefijo}${nombre}.wav`, wav)
  }
}
