// Aspecto claro u oscuro. Se guarda también en localStorage, que se lee al instante:
// así la app no aparece un momento en blanco antes de abrir la base de datos.
import { SystemBars, SystemBarsStyle } from '@capacitor/core'
import type { Ajustes } from '../dominio/tipos'
import { enAndroid } from '../nativo/telefono'

const sistemaOscuro = matchMedia('(prefers-color-scheme: dark)')

function aplicar() {
  const elegido = localStorage.getItem('tema') ?? 'sistema'
  const oscuro = elegido === 'oscuro' || (elegido === 'sistema' && sistemaOscuro.matches)
  const raiz = document.documentElement
  raiz.dataset.tema = oscuro ? 'oscuro' : 'claro'
  raiz.dataset.tarjetas = localStorage.getItem('tarjetas') ?? 'suaves'
  raiz.style.setProperty('--tono', localStorage.getItem('tono') ?? '158') // tema.css calcula todos los colores con este número
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', oscuro ? '#0c0f0d' : '#ffffff')
  // «Dark» = hora y batería en claro, para leerlas sobre un fondo oscuro
  if (enAndroid) void SystemBars.setStyle({ style: oscuro ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(console.warn)
}

export function ponerTema(a: Pick<Ajustes, 'tema' | 'tono' | 'tarjetas'>) {
  const nuevo = { tema: a.tema, tono: String(a.tono), tarjetas: a.tarjetas }
  const cambios = Object.entries(nuevo).filter(([clave, valor]) => localStorage.getItem(clave) !== valor)
  if (!cambios.length) return
  for (const [clave, valor] of cambios) localStorage.setItem(clave, valor)
  aplicar()
}

sistemaOscuro.addEventListener('change', aplicar)
aplicar()
