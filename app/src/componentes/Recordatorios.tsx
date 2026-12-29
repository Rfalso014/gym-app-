import { useLiveQuery } from 'dexie-react-hooks'
import { Bell, Volume2 } from 'lucide-react'
import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { bd, guardarAjustes } from '../datos/bd'
import { textoDias } from '../dominio/fechas'
import { type Ajustes, type Rutina, SONIDOS_AVISO } from '../dominio/tipos'
import { callar } from '../estado/sonidos'
import { actualizarRecordatorios, permitirAvisos, probarRecordatorio } from '../nativo/avisos'
import { enAndroid } from '../nativo/telefono'
import { ElegirTono } from './ElegirTono'
import { FilaEnlace } from './Enlaces'
import { Hoja } from './Hoja'
import { avisar, avisarError } from './Mensajes'
import { Boton, Campo, Interruptor, Titulo } from './ui'

const BLOQUEADOS = 'Los avisos están bloqueados. Actívalos en los ajustes de Android.'

// Mientras escribes no hace falta reprogramar los avisos en cada letra: basta al parar.
let espera: ReturnType<typeof setTimeout>
const reprogramarLuego = () => { clearTimeout(espera); espera = setTimeout(() => void actualizarRecordatorios().catch(avisarError), 600) }

/** Los días de cada rutina, con el mensaje y el tono que quieras. */
export function Recordatorios({ a }: { a: Ajustes }) {
  const navegar = useNavigate()
  const rutinas = useLiveQuery(async () => (await bd.rutinas.toArray()).filter((r) => r.dias.length))
  const [eligiendo, setEligiendo] = useState(false)

  async function cambiar(c: Partial<Ajustes>) {
    try {
      if (c.recordatorios && enAndroid && !(await permitirAvisos())) return avisar(BLOQUEADOS)
      await guardarAjustes(c)
      await actualizarRecordatorios()
    } catch (e) { avisarError(e) }
  }
  async function probar(r: Rutina) {
    if (!enAndroid) return avisar('Los avisos solo funcionan en el teléfono.')
    try { if (!(await probarRecordatorio(r))) avisar(BLOQUEADOS) } catch (e) { avisarError(e) }
  }

  return (
    <>
      <div className="rounded-[22px] bg-carta px-4 py-1"><Interruptor titulo="Avisarme los días de entreno" texto="Según los días de tus rutinas" activo={a.recordatorios} alCambiar={(v) => cambiar({ recordatorios: v })} /></div>
      {a.recordatorios && (
        <>
          <Campo etiqueta="Hora" type="time" value={a.horaRecordatorio} onChange={(e) => { if (e.target.value) void cambiar({ horaRecordatorio: e.target.value }) }} />
          <div className="rounded-[22px] bg-carta px-4 py-1"><FilaEnlace Icono={Volume2} titulo="Tono" texto={a.tonoRecordatorio?.nombre ?? (a.sonidoRecordatorio === 'Normal' ? 'El normal de tu teléfono' : a.sonidoRecordatorio)} alPulsar={() => setEligiendo(true)} /></div>
          <section className="flex flex-col gap-3">
            <Titulo>Tus mensajes</Titulo>
            <p className="-mt-1 text-sm text-gris">Mejor cortos: Android los enseña en una sola línea, encima de tu compañero.</p>
            {rutinas?.map((r) => <Mensaje key={r.id} rutina={r} alProbar={() => void probar(r)} />)}
            {rutinas?.length === 0 && (
              <div className="flex flex-col gap-3 rounded-[22px] bg-carta p-4.5"><p className="text-gris">Ninguna rutina tiene días. Ponle días a una y aquí podrás escribir su mensaje.</p><Boton onClick={() => void navegar('/rutinas')}>Ver rutinas</Boton></div>
            )}
          </section>
        </>
      )}
      {eligiendo && (
        <Hoja titulo="Tono del recordatorio" alCerrar={() => { callar(); setEligiendo(false) }}>
          <ElegirTono etiqueta="Tono del recordatorio" uso="aviso" sonidos={SONIDOS_AVISO} elegido={a.sonidoRecordatorio} tono={a.tonoRecordatorio} alElegir={(sonidoRecordatorio, tonoRecordatorio) => void cambiar({ sonidoRecordatorio, tonoRecordatorio })} />
        </Hoja>
      )}
    </>
  )
}

function Mensaje({ rutina: r, alProbar }: { rutina: Rutina; alProbar: () => void }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-2 rounded-[22px] bg-carta p-4">
      <label htmlFor={id}><strong className="block text-[17px] font-semibold">{r.nombre}</strong><span className="text-sm text-gris">{textoDias(r.dias)}</span></label>
      <textarea id={id} rows={2} maxLength={200} defaultValue={r.aviso} placeholder="Escribe lo que quieres que te diga ese día" className="rounded-2xl bg-fondo p-3.5 text-base placeholder:text-gris"
        onChange={(e) => { void bd.rutinas.update(r.id, { aviso: e.target.value }).then(reprogramarLuego, avisarError) }} />
      <button type="button" onClick={alProbar} className="pulsable flex min-h-11 items-center justify-center gap-2 self-start text-[15px] font-semibold"><Bell size={18} aria-hidden />Probar este aviso</button>
    </div>
  )
}
