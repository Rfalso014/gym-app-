// Aspecto claro u oscuro. Se guarda también en localStorage, que se lee al instante:
// así la app no aparece un momento en blanco antes de abrir la base de datos.
import { SystemBars, SystemBarsStyle } from '@capacitor/core'
import type { Ajustes } from '../dominio/tipos'
import { enAndroid } from '../nativo/telefono'

const CLAVE = 'tema'
const sistemaOscuro = matchMedia('(prefers-color-scheme: dark)')

function aplicar() {
  const elegido = localStorage.getItem(CLAVE) ?? 'sistema'
  const oscuro = elegido === 'oscuro' || (elegido === 'sistema' && sistemaOscuro.matches)
  document.documentElement.dataset.tema = oscuro ? 'oscuro' : 'claro'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', oscuro ? '#0f1712' : '#ffffff')
  // «Dark» = hora y batería en claro, para leerlas sobre un fondo oscuro
  if (enAndroid) void SystemBars.setStyle({ style: oscuro ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(console.warn)
}

export function ponerTema(tema: Ajustes['tema']) {
  if (localStorage.getItem(CLAVE) === tema) return
  localStorage.setItem(CLAVE, tema)
  aplicar()
}

sistemaOscuro.addEventListener('change', aplicar)
aplicar()
