import { Capacitor, type PluginListenerHandle, registerPlugin } from '@capacitor/core'

/** Funciones propias escritas en Java: ver android/.../TelefonoPlugin.java */
type Telefono = {
  /** ¿Este teléfono puede contar pasos? */
  pasosDisponibles(): Promise<{ disponible: boolean }>
  /** Pide permiso y empieza a contar. `concedido` es false si dices que no. */
  activarPasos(): Promise<{ concedido: boolean }>
  desactivarPasos(): Promise<void>
  /** Pasos medidos en cada tramo (milisegundos). null = sin medición en ese tramo. */
  leerPasos(o: { tramos: { inicio: number; fin: number }[] }): Promise<{ pasos: (number | null)[] }>
  /** Avisa cuando das pasos con la app abierta. */
  addListener(evento: 'pasos', f: () => void): Promise<PluginListenerHandle>
  mantenerEncendida(o: { activa: boolean }): Promise<void>
}

export const telefono = registerPlugin<Telefono>('Telefono')
export const enAndroid = Capacitor.isNativePlatform()

/** Mantiene la pantalla encendida mientras entrenas. */
export function pantallaEncendida(activa: boolean) {
  if (enAndroid) void telefono.mantenerEncendida({ activa }).catch(console.warn)
}
