import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// La app solo puede cargar archivos propios. Aunque una librería fallara, no podría enviar tus datos fuera.
const POLITICA = [
  "default-src 'self'", "img-src 'self' data: blob:", "style-src 'self' 'unsafe-inline'",
  "object-src 'none'", "base-uri 'none'", "form-action 'none'",
].join('; ')

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'politica-de-seguridad',
      apply: 'build', // en desarrollo Vite necesita scripts en línea
      transformIndexHtml: () => [
        { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: POLITICA }, injectTo: 'head-prepend' as const },
      ],
    },
  ],
  server: { port: 5180 },
  preview: { port: 5181 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
})
