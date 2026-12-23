import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  use: {
    baseURL: 'http://localhost:5181',
    channel: 'msedge', // usa el Edge ya instalado en Windows, sin descargar otro navegador
    viewport: { width: 412, height: 892 }, // tamaño de un Pixel 7 Pro
    isMobile: true,
    hasTouch: true,
  },
  webServer: { command: 'npm run preview', url: 'http://localhost:5181', reuseExistingServer: false },
})
