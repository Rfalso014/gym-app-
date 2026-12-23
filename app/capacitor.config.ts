import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  // Identidad del APK. No la cambies: Android la trataría como otra app y perderías los datos.
  appId: 'app.migimnasio.movil',
  appName: 'Mi gimnasio',
  webDir: 'dist', // Android empaqueta el resultado de `npm run build`
  android: { backgroundColor: '#ffffff' },
  plugins: {
    LocalNotifications: { smallIcon: 'ic_aviso', iconColor: '#4B22D6' },
    // LIGHT = hora y batería en oscuro, porque el fondo de la app es claro.
    SystemBars: { style: 'LIGHT', initialViewportFitValueHint: 'cover' },
  },
}
export default config
