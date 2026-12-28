import { CalendarDays, Footprints, Moon, Smartphone, Sun, Target } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { TarjetaVersion } from '../componentes/Actualizacion'
import { ElegirDias, ElegirSonido } from '../componentes/Elegir'
import { ElegirColor } from '../componentes/ElegirColor'
import { FilaEnlace } from '../componentes/Enlaces'
import { avisar, avisarError, confirmar } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, Campo, CampoNumero, Fichas, Interruptor, Titulo } from '../componentes/ui'
import { guardarAjustes } from '../datos/bd'
import { crearCopia, leerCopia, restaurar } from '../datos/copia'
import { useAjustes } from '../datos/usar'
import { claveDia, cuando } from '../dominio/fechas'
import { num } from '../dominio/numeros'
import type { Ajustes } from '../dominio/tipos'
import { entregarArchivo } from '../nativo/archivos'
import { actualizarRecordatorios, permitirAvisos, permitirBloqueado, seVeBloqueado } from '../nativo/avisos'
import { enAndroid } from '../nativo/telefono'
import { ponerWidget, type TipoWidget } from '../nativo/widgets'

const guardar = (c: Partial<Ajustes>) => void guardarAjustes(c).catch(avisarError)
const ASPECTOS = [['claro', 'Claro', Sun], ['oscuro', 'Oscuro', Moon], ['sistema', 'Automático', Smartphone]] as const
const TARJETA = 'rounded-[22px] bg-carta px-4 py-1'

export const PARTES_AJUSTES = {
  aspecto: 'Aspecto y color', alarma: 'Alarma del descanso', entreno: 'Entrenamiento', avisos: 'Recordatorios', widgets: 'Widgets', copia: 'Copia de seguridad', version: 'Versión',
} as const
export type ParteAjustes = keyof typeof PARTES_AJUSTES

/** Se llama AjustesVista porque «Ajustes» ya es el nombre del dato guardado. Enseña una parte: /ajustes?ver=alarma. El índice está en Perfil. */
export function AjustesVista() {
  const a = useAjustes()
  const [parametros] = useSearchParams()
  const parte = parametros.get('ver') as ParteAjustes
  if (!(parte in PARTES_AJUSTES)) return <Navigate to="/perfil" replace />
  return (
    <Pantalla titulo={PARTES_AJUSTES[parte]} volver>
      {parte === 'aspecto' && (
        <>
          <section className="flex flex-col gap-3">
            <div role="group" aria-label="Aspecto" className="flex gap-2.5">
              {ASPECTOS.map(([valor, texto, Icono]) => <button key={valor} type="button" aria-pressed={a.tema === valor} onClick={() => guardar({ tema: valor })} className={`pulsable flex h-18 min-w-0 flex-1 flex-col items-center justify-center gap-1.5 rounded-[18px] text-[15px] font-semibold ${a.tema === valor ? 'bg-acento text-sobre' : 'bg-carta'}`}><Icono size={22} aria-hidden />{texto}</button>)}
            </div>
            <p className="text-sm text-gris">«Automático» usa el mismo aspecto que tu teléfono.</p>
          </section>
          <ElegirColor ajustes={a} />
        </>
      )}
      {parte === 'alarma' && (
        <>
          <ElegirSonido elegido={a.sonidoAlarma} />
          <div className={TARJETA}>
            <Interruptor titulo="Sonido" activo={a.sonido} alCambiar={(v) => guardar({ sonido: v })} />
            <Interruptor titulo="Vibración" activo={a.vibracion} alCambiar={(v) => guardar({ vibracion: v })} />
          </div>
          <PantallaBloqueada />
        </>
      )}
      {parte === 'entreno' && (
        <>
          <div className="flex flex-col gap-2"><h2 className="text-[15px] font-semibold">Días por semana</h2><ElegirDias elegido={a.metaSemanal} alElegir={(n) => guardar({ metaSemanal: n })} /></div>
          <div className="flex flex-col gap-2"><h2 className="text-[15px] font-semibold">Peso de tu barra</h2><Fichas etiqueta="Peso de tu barra" opciones={[20, 15, 10, 7.5].map((v) => ({ valor: v, texto: `${num(v)} kg` }))} elegidas={[a.barra]} alElegir={(barra) => guardar({ barra })} /></div>
          <CampoNumero etiqueta="Descanso para ejercicios nuevos, segundos" entero minimo={10} maximo={900} valor={a.descanso} alCambiar={(v) => v && guardar({ descanso: v })} />
          <div className={TARJETA}><Interruptor titulo="Pantalla encendida al entrenar" activo={a.pantallaEncendida} alCambiar={(v) => guardar({ pantallaEncendida: v })} /></div>
        </>
      )}
      {parte === 'avisos' && <Avisos a={a} />}
      {parte === 'widgets' && <Widgets />}
      {parte === 'copia' && <Copia ultima={a.ultimaCopia} />}
      {parte === 'version' && <TarjetaVersion />}
    </Pantalla>
  )
}

/** Solo aparece si Android no deja que la alarma se vea con el teléfono bloqueado. */
function PantallaBloqueada() {
  const [permitida, setPermitida] = useState(true)
  useEffect(() => {
    const mirar = () => { if (document.visibilityState === 'visible') seVeBloqueado().then(setPermitida, console.warn) }
    mirar()
    document.addEventListener('visibilitychange', mirar) // al volver de los ajustes de Android
    return () => document.removeEventListener('visibilitychange', mirar)
  }, [])
  if (permitida) return null
  return (
    <div className="flex flex-col gap-3 rounded-[22px] bg-melocoton p-4.5">
      <p>Android no deja que la alarma se vea con el teléfono bloqueado. Sonará, pero la pantalla no se encenderá.</p>
      <Boton onClick={() => permitirBloqueado().catch(avisarError)}>Permitirlo</Boton>
    </div>
  )
}

const WIDGETS = [['hoy', 'Rutina de hoy', 'Con tu semana y tu animal', CalendarDays], ['pasos', 'Pasos', 'Los de hoy y tu meta', Footprints], ['meta', 'Meta', 'La primera que tengas en marcha', Target]] as const

function Widgets() {
  const poner = (tipo: TipoWidget) => void ponerWidget(tipo).then((si) => { if (!si) avisar('Mantén pulsada la pantalla de inicio de tu teléfono, toca Widgets y busca «Mi gimnasio».') }, avisarError)
  return (
    <section className="flex flex-col gap-3">
      <p className="text-sm text-gris">Toca uno para ponerlo en la pantalla de inicio de tu teléfono.</p>
      <div className={TARJETA}>{WIDGETS.map(([tipo, titulo, texto, Icono]) => <FilaEnlace key={tipo} Icono={Icono} titulo={titulo} texto={texto} alPulsar={() => poner(tipo)} />)}</div>
    </section>
  )
}

function Avisos({ a }: { a: Ajustes }) {
  async function cambiar(c: Partial<Ajustes>) {
    try {
      if (c.recordatorios && enAndroid && !(await permitirAvisos())) return avisar('Los avisos están bloqueados. Actívalos en los ajustes de Android.')
      await guardarAjustes(c)
      await actualizarRecordatorios()
    } catch (e) { avisarError(e) }
  }
  return (
    <section className="flex flex-col gap-3">
      <div className={TARJETA}><Interruptor titulo="Avisarme los días de entreno" texto="Según los días de tus rutinas" activo={a.recordatorios} alCambiar={(v) => cambiar({ recordatorios: v })} /></div>
      {a.recordatorios && <Campo etiqueta="Hora" type="time" value={a.horaRecordatorio} onChange={(e) => { if (e.target.value) void cambiar({ horaRecordatorio: e.target.value }) }} />}
    </section>
  )
}

function Copia({ ultima }: { ultima?: number }) {
  const campo = useRef<HTMLInputElement>(null)
  const [ocupado, setOcupado] = useState(false)
  const hacer = async (tarea: () => Promise<void>) => { setOcupado(true); try { await tarea() } catch (e) { avisarError(e) } finally { setOcupado(false) } }

  const exportar = () => hacer(async () => {
    if (await entregarArchivo(`mi-gimnasio-${claveDia(new Date())}.json`, await crearCopia())) {
      await guardarAjustes({ ultimaCopia: Date.now() })
      avisar('Copia creada')
    }
  })
  const importar = (archivo: File) => hacer(async () => {
    const copia = leerCopia(await archivo.text())
    const si = await confirmar({ titulo: '¿Restaurar esta copia?', texto: `Es del ${cuando(new Date(copia.fecha)).toLowerCase()} y tiene ${copia.sesiones.length} entrenamientos. Reemplaza todo lo que hay ahora en la app.`, boton: 'Restaurar', peligro: true })
    if (!si) return
    await restaurar(copia)
    // El permiso de pasos pertenece a cada teléfono: en uno nuevo hay que volver a concederlo
    await guardarAjustes({ sensorPasos: false })
    await actualizarRecordatorios()
    avisar('Copia restaurada')
  })
  return (
    <section className="flex flex-col gap-3">
      <Titulo>{ultima ? `Última: ${cuando(new Date(ultima)).toLowerCase()}` : 'Aún no tienes ninguna'}</Titulo>
      <p className="text-[15px] leading-relaxed text-gris">Guarda un archivo con todo, incluidas las fotos. No lleva contraseña: ponlo en un sitio que solo uses tú.</p>
      <Boton disabled={ocupado} onClick={exportar}>{ocupado ? 'Un momento…' : 'Guardar una copia'}</Boton>
      <Boton estilo="suave" disabled={ocupado} onClick={() => campo.current?.click()}>Restaurar una copia</Boton>
      <input ref={campo} type="file" accept=".json,application/json" aria-label="Archivo de copia" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importar(f) }} />
    </section>
  )
}
