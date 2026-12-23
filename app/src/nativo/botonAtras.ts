import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'

/** Devuelve una función que vuelve a la pantalla anterior o, si no hay ninguna, a Inicio. */
export function useVolver() {
  const navegar = useNavigate()
  const { key } = useLocation()
  // «default» significa que esta es la primera pantalla abierta: no hay nada detrás.
  return () => (key === 'default' ? navegar('/', { replace: true }) : navegar(-1))
}

/** Conecta el gesto o botón Atrás de Android con la navegación. En Inicio, sale de la app. */
export function useBotonAtras() {
  const { pathname } = useLocation()
  const volver = useVolver()

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return // en el navegador ya funciona solo
    const escucha = App.addListener('backButton', () => {
      // Si hay un panel abierto, Atrás lo cierra en vez de cambiar de pantalla
      const panel = [...document.querySelectorAll('dialog[open]')].at(-1)
      if (panel) panel.dispatchEvent(new Event('cancel', { cancelable: true }))
      else if (pathname === '/') void App.exitApp()
      else void volver()
    })
    // Al cambiar de pantalla se quita el aviso anterior; si no, se acumularían.
    return () => void escucha.then((e) => e.remove())
  })
}
