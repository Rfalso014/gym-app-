import { registerPlugin } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { bd, leerAjustes } from '../datos/bd'
import { avisoDe } from '../dominio/recordatorios'
import { enAndroid } from './telefono'
import { canalAvisos } from './tonos'

// Avisos que muestra Android aunque la app esté cerrada. No usan internet.
const RECORDATORIOS = [10, 11, 12, 13, 14, 15, 16] // uno por día de la semana, lunes primero
const PRUEBA = 17

/** La alarma del descanso está en Java: ver android/.../AlarmaDescanso.java */
const Alarma = registerPlugin<{
  programar(o: { fin: number; total: number; despues: string; sonido: string; tono: string; suena: boolean; vibra: boolean }): Promise<void>
  cancelar(): Promise<void>
  estado(): Promise<EstadoAlarma>
  addListener(evento: 'cambio', f: () => void): Promise<unknown>
  pantallaBloqueada(): Promise<{ permitida: boolean }>
  permitirPantallaBloqueada(): Promise<void>
}>('Alarma')
/** `fin` 0 = no hay descanso en marcha · `saltado` = se pulsó «Saltar» en el aviso */
export type EstadoAlarma = { fin: number; saltado: boolean }

/** Pide permiso para mostrar avisos. Devuelve si está concedido. */
export async function permitirAvisos(): Promise<boolean> {
  if (!enAndroid) return false
  let { display } = await LocalNotifications.checkPermissions()
  if (display.startsWith('prompt')) ({ display } = await LocalNotifications.requestPermissions())
  if (display !== 'granted') return false
  await LocalNotifications.deleteChannel({ id: 'descanso' }) // lo usaban las versiones anteriores; ahora lo lleva AlarmaDescanso.java
  await LocalNotifications.deleteChannel({ id: 'recordatorio' }) // el de antes de la 1.8.0; ahora el canal depende del tono elegido
  return true
}

// Las órdenes se hacen una detrás de otra: si pausas justo al empezar, «cancelar» no puede adelantarse a «programar».
let cola: Promise<unknown> = Promise.resolve()
function enOrden<T>(orden: () => Promise<T>): Promise<T> {
  const turno = cola.then(orden)
  cola = turno.catch(() => undefined)
  return turno
}

/** Deja programada la alarma y muestra la cuenta atrás fuera de la app. Suena aunque la pantalla esté apagada. */
export const programarDescanso = (fin: number, total: number, despues = '') => enOrden(async () => {
  if (!enAndroid || !(await permitirAvisos()) || fin <= Date.now()) return
  const { sonido, sonidoAlarma, tonoAlarma, vibracion } = await leerAjustes()
  await Alarma.programar({ fin, total, despues, sonido: sonidoAlarma, tono: tonoAlarma?.uri ?? '', suena: sonido, vibra: vibracion })
})

export const cancelarDescanso = () => enOrden(async () => { if (enAndroid) await Alarma.cancelar() })

/** Lo que cambió con los botones del aviso (+15 s, Saltar) mientras la app no se veía. */
export const estadoAlarma = () => enOrden(async () => (enAndroid ? Alarma.estado() : undefined))

/** Llama a `f` si se pulsa un botón del aviso con la app abierta. */
export const alCambiarAlarma = (f: () => void) => { if (enAndroid) void Alarma.addListener('cambio', f).catch(console.warn) }

/** ¿Puede verse la alarma con el teléfono bloqueado? Se pregunta en Ajustes. */
export const seVeBloqueado = async () => !enAndroid || (await Alarma.pantallaBloqueada()).permitida
export const permitirBloqueado = () => Alarma.permitirPantallaBloqueada()

/** Vuelve a programar los recordatorios según tus rutinas y ajustes. Se llama cada vez que cambian. */
export const actualizarRecordatorios = () => enOrden(async () => {
  if (!enAndroid) return
  await LocalNotifications.cancel({ notifications: RECORDATORIOS.map((id) => ({ id })) })
  const { recordatorios, horaRecordatorio, sonidoRecordatorio, tonoRecordatorio } = await leerAjustes()
  if (!recordatorios || !(await permitirAvisos())) return
  const [hour, minute] = horaRecordatorio.split(':').map(Number)
  const rutinas = await bd.rutinas.toArray()
  const channelId = await canalAvisos(sonidoRecordatorio, tonoRecordatorio)
  const notifications = RECORDATORIOS.flatMap((id, dia) => {
    const aviso = avisoDe(rutinas.filter((r) => r.dias.includes(dia)))
    // Android numera los días desde el domingo (1); la app, desde el lunes (0)
    return aviso ? [{ id, channelId, title: aviso.titulo, body: aviso.texto, largeBody: aviso.texto, isExactNotification: false, schedule: { on: { weekday: ((dia + 1) % 7) + 1, hour, minute }, allowWhileIdle: true } }] : []
  })
  if (notifications.length) await LocalNotifications.schedule({ notifications })
})

/** Enseña ahora mismo un recordatorio, para ver cómo queda y cómo suena. */
export async function probarRecordatorio(aviso: { titulo: string; texto: string }): Promise<boolean> {
  if (!(await permitirAvisos())) return false
  const { sonidoRecordatorio, tonoRecordatorio } = await leerAjustes()
  await LocalNotifications.schedule({ notifications: [{ id: PRUEBA, channelId: await canalAvisos(sonidoRecordatorio, tonoRecordatorio), title: aviso.titulo, body: aviso.texto, largeBody: aviso.texto }] })
  return true
}
