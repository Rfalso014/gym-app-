import '@fontsource-variable/outfit'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './estado/tema'
import './tema/tema.css'
import './tema/animales.css'

const raiz = document.getElementById('raiz')
if (!raiz) throw new Error('Falta <div id="raiz"> en index.html')

// StrictMode hace comprobaciones extra durante el desarrollo; no afecta al APK.
createRoot(raiz).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
