import { useLiveQuery } from 'dexie-react-hooks'
import { CalendarDays, Camera, Ruler, Smartphone, Target, UserRound } from 'lucide-react'
import { useRef, useState } from 'react'
import { TarjetaVersion } from '../componentes/Actualizacion'
import { BotonFoto } from '../componentes/BotonFoto'
import { FilaEnlace } from '../componentes/Enlaces'
import { avisar, avisarError, confirmar } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, Campo, CampoNumero, Fichas, Interruptor, Titulo } from '../componentes/ui'
import { bd, guardarAjustes, nuevoId } from '../datos/bd'
import { crearCopia, leerCopia, restaurar } from '../datos/copia'
import { leerDatos } from '../datos/entrenar'
import { useAjustes, useImagen } from '../datos/usar'
import { claveDia, cuando } from '../dominio/fechas'
import { valorActual } from '../dominio/logros'
import { num } from '../dominio/numeros'
import type { Ajustes } from '../dominio/tipos'
import { entregarArchivo } from '../nativo/archivos'
import { actualizarRecordatorios, permitirAvisos } from '../nativo/avisos'
import { enAndroid } from '../nativo/telefono'

const guardar = (c: Partial<Ajustes>) => guardarAjustes(c).catch(avisarError)

export function Perfil() {
  // `cargado` evita que los campos de texto se creen vacíos antes de leer lo guardado
  const cargado = useLiveQuery(async () => (await bd.ajustes.count()) >= 0)
  const a = useAjustes()
  const leido = useLiveQuery(() => bd.ajustes.get('ajustes').then((x) => x ?? null))
  if (!cargado || leido === undefined) return null
  return (
    <Pantalla titulo="Perfil">
      <Datos a={{ ...a, ...leido }} />
      <section className="flex flex-col gap-2.5">
        <FilaEnlace Icono={CalendarDays} titulo="Historial" ruta="/calendario" />
        <FilaEnlace Icono={Target} titulo="Objetivos y logros" ruta="/objetivos" />
      </section>
      <Entrenamiento a={a} />
      <Avisos a={a} />
      <Copia ultima={a.ultimaCopia} />
      <TarjetaVersion />
      <p className="flex items-center gap-3 text-sm text-gris"><Smartphone size={22} className="shrink-0 text-violeta" aria-hidden />Tus datos están solo en este teléfono.</p>
    </Pantalla>
  )
}

function Datos({ a }: { a: Ajustes }) {
  const retrato = useImagen(useLiveQuery(() => bd.fotos.where('tipo').equals('perfil').first())?.imagen)
  const fisico = useLiveQuery(async () => {
    const d = await leerDatos()
    return { peso: valorActual({ tipo: 'peso' }, d, new Date()), altura: d.medidas.filter((m) => m.altura).sort((x, y) => y.fecha - x.fecha)[0]?.altura }
  })
  const texto = [fisico?.peso !== undefined && `${num(fisico.peso)} kg`, fisico?.altura && `${num(fisico.altura)} cm`].filter(Boolean).join(', ')
  const ponerFoto = (imagen: Blob) => bd.transaction('rw', bd.fotos, async () => {
    await bd.fotos.where('tipo').equals('perfil').delete()
    await bd.fotos.add({ id: nuevoId(), tipo: 'perfil', fecha: Date.now(), imagen })
  })
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <span className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-full bg-lila text-violeta">{retrato ? <img src={retrato} alt="Tu foto" className="size-full object-cover" /> : <UserRound size={42} aria-hidden />}</span>
        <BotonFoto lado={512} className="flex-1" alTener={ponerFoto}><Camera size={20} aria-hidden />{retrato ? 'Cambiar foto' : 'Poner foto'}</BotonFoto>
      </div>
      <Campo etiqueta="Nombre" maxLength={40} defaultValue={a.nombre} onChange={(e) => void guardar({ nombre: e.target.value.trim() })} />
      <Campo etiqueta="Fecha de nacimiento" type="date" max={claveDia(new Date())} defaultValue={a.nacimiento} onChange={(e) => void guardar({ nacimiento: e.target.value || undefined })} />
      <Campo etiqueta="¿Qué quieres conseguir?" maxLength={200} defaultValue={a.proposito} onChange={(e) => void guardar({ proposito: e.target.value })} />
      <FilaEnlace Icono={Ruler} titulo="Datos físicos" texto={texto || 'Anota tu peso y tu altura'} ruta="/medidas" />
    </section>
  )
}

function Entrenamiento({ a }: { a: Ajustes }) {
  return (
    <section className="flex flex-col gap-4">
      <Titulo>Entrenamiento</Titulo>
      <div className="flex flex-col gap-2"><h3 className="text-sm font-semibold">Días por semana</h3><div role="group" aria-label="Días por semana" className="flex justify-between">{[1, 2, 3, 4, 5, 6, 7].map((n) => <button key={n} type="button" aria-pressed={n === a.metaSemanal} onClick={() => void guardar({ metaSemanal: n })} className={`size-11 rounded-full font-bold ${n === a.metaSemanal ? 'bg-violeta text-white' : 'bg-lila'}`}>{n}</button>)}</div></div>
      <div className="flex flex-col gap-2"><h3 className="text-sm font-semibold">Peso de tu barra</h3><Fichas etiqueta="Peso de tu barra" opciones={[20, 15, 10, 7.5].map((v) => ({ valor: v, texto: `${num(v)} kg` }))} elegidas={[a.barra]} alElegir={(barra) => void guardar({ barra })} /></div>
      <CampoNumero etiqueta="Descanso para ejercicios nuevos, segundos" entero minimo={10} maximo={900} valor={a.descanso} alCambiar={(v) => v && void guardar({ descanso: v })} />
      <div>
        <Interruptor titulo="Pantalla encendida al entrenar" activo={a.pantallaEncendida} alCambiar={(v) => void guardar({ pantallaEncendida: v })} />
        <Interruptor titulo="Sonido al acabar el descanso" activo={a.sonido} alCambiar={(v) => void guardar({ sonido: v })} />
        <Interruptor titulo="Vibración al acabar el descanso" activo={a.vibracion} alCambiar={(v) => void guardar({ vibracion: v })} />
      </div>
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
    <section className="flex flex-col gap-2">
      <Titulo>Recordatorios</Titulo>
      <Interruptor titulo="Avisarme los días de entreno" texto="Según los días de tus rutinas" activo={a.recordatorios} alCambiar={(v) => cambiar({ recordatorios: v })} />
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
      <Titulo extra={ultima ? cuando(new Date(ultima)) : 'Ninguna todavía'}>Copia de seguridad</Titulo>
      <p className="text-[15px] leading-relaxed text-gris">Guarda un archivo con todo, incluidas las fotos. No lleva contraseña: ponlo en un sitio que solo uses tú.</p>
      <Boton disabled={ocupado} onClick={exportar}>{ocupado ? 'Un momento…' : 'Guardar una copia'}</Boton>
      <Boton estilo="suave" disabled={ocupado} onClick={() => campo.current?.click()}>Restaurar una copia</Boton>
      <input ref={campo} type="file" accept=".json,application/json" aria-label="Archivo de copia" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importar(f) }} />
    </section>
  )
}
