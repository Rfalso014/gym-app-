import { LocalNotifications } from '@capacitor/local-notifications'
import { bd, leerAjustes } from '../datos/bd'
import { enAndroid } from './telefono'

// Avisos que muestra Android aunque la app esté cerrada. No usan internet.
const DESCANSO = 1
const RECORDATORIOS = [10, 11, 12, 13, 14, 15, 16] // uno por día de la semana, lunes primero

/** Pide permiso para mostrar avisos. Devuelve si está concedido. */
export async function permitirAvisos(): Promise<boolean> {
  if (!enAndroid) return false
  let { display } = await LocalNotifications.checkPermissions()
  if (display.startsWith('prompt')) ({ display } = await LocalNotifications.requestPermissions())
  if (display !== 'granted') return false
  await LocalNotifications.createChannel({ id: 'descanso', name: 'Fin del descanso', importance: 5, vibration: true })
  await LocalNotifications.createChannel({ id: 'recordatorio', name: 'Días de entrenamiento', importance: 4 })
  return true
}

// Las órdenes se hacen una detrás de otra: si pausas justo al empezar, «cancelar» no puede adelantarse a «programar».
let cola: Promise<unknown> = Promise.resolve()
function enOrden(orden: () => Promise<void>): Promise<void> {
  const turno = cola.then(orden)
  cola = turno.catch(() => undefined)
  return turno
}

/** Deja programado el aviso de fin de descanso. Así suena aunque la pantalla esté apagada. */
export const programarDescanso = (fin: number) => enOrden(async () => {
  if (!enAndroid || !(await permitirAvisos()) || fin <= Date.now()) return
  await LocalNotifications.schedule({ notifications: [{
    id: DESCANSO, channelId: 'descanso', title: 'Descanso terminado', body: 'A por la siguiente serie.', schedule: { at: new Date(fin), allowWhileIdle: true },
  }] })
})

export const cancelarDescanso = () => enOrden(async () => {
  if (enAndroid) await LocalNotifications.cancel({ notifications: [{ id: DESCANSO }] })
})

/** Vuelve a programar los recordatorios según tus rutinas y ajustes. Se llama cada vez que cambian. */
export const actualizarRecordatorios = () => enOrden(async () => {
  if (!enAndroid) return
  await LocalNotifications.cancel({ notifications: RECORDATORIOS.map((id) => ({ id })) })
  const { recordatorios, horaRecordatorio } = await leerAjustes()
  if (!recordatorios || !(await permitirAvisos())) return
  const [hour, minute] = horaRecordatorio.split(':').map(Number)
  const rutinas = await bd.rutinas.toArray()
  const notifications = RECORDATORIOS.flatMap((id, dia) => {
    const nombres = rutinas.filter((r) => r.dias.includes(dia)).map((r) => r.nombre)
    // Android numera los días desde el domingo (1); la app, desde el lunes (0)
    return nombres.length ? [{ id, channelId: 'recordatorio', title: 'Hoy toca entrenar', body: nombres.join(' y '), isExactNotification: false, schedule: { on: { weekday: ((dia + 1) % 7) + 1, hour, minute }, allowWhileIdle: true } }] : []
  })
  if (notifications.length) await LocalNotifications.schedule({ notifications })
})
