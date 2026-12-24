import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  // Identidad del APK. No la cambies: Android la trataría como otra app y perderías los datos.
  appId: 'app.migimnasio.movil',
  appName: 'Mi gimnasio',
  webDir: 'dist', // Android empaqueta el resultado de `npm run build`
  android: { backgroundColor: '#ffffff' },
  plugins: {
    LocalNotifications: { smallIcon: 'ic_aviso', iconColor: '#23553F' },
    // Solo al abrir. Después lo cambia estado/tema.ts según el aspecto elegido.
    SystemBars: { style: 'LIGHT', initialViewportFitValueHint: 'cover' },
  },
}
export default config
