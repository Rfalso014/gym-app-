import { ArrowLeft, Bell, Camera, Check, Footprints } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { type ReactNode, useState } from 'react'
import { useNavigate } from 'react-router'
import { ElegirModelo } from '../componentes/ElegirModelo'
import { Figura } from '../componentes/Figura'
import { ComoSoy, ElegirComplexion } from '../componentes/TuCuerpo'
import { Avatar, ponerFotoPerfil } from '../componentes/Avatar'
import { BotonFoto } from '../componentes/BotonFoto'
import { ElegirDias } from '../componentes/Elegir'
import { FiguraMuscular } from '../componentes/MapaMuscular'
import { avisar, avisarError } from '../componentes/Mensajes'
import { Montes } from '../componentes/Montes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, BotonIcono, Campo, CampoNumero, Interruptor } from '../componentes/ui'
import { bd, guardarAjustes, leerAjustes, nuevoId } from '../datos/bd'
import { activarSensor } from '../datos/pasos'
import { cuerpoDe } from '../dominio/cuerpo'
import { claveDia, edad, textoDias } from '../dominio/fechas'
import { PROPOSITOS, rutinasDeInicio } from '../dominio/plantillas'
import type { Ajustes, Medida } from '../dominio/tipos'
import { permitirAvisos } from '../nativo/avisos'
import { enAndroid } from '../nativo/telefono'

const PRIMER_DATO = 3 // los pasos 0, 1 y 2 son la introducción
const ULTIMO = 7

/** Introducción y primeros datos. Se ve la primera vez que se abre la app; se puede repetir desde Perfil. */
export function Bienvenida() {
  const guardado = useLiveQuery(async () => ({ ajustes: await leerAjustes(), rutinas: await bd.rutinas.count(), medidas: await bd.medidas.toArray() }))
  return guardado && <Pasos a={guardado.ajustes} hayRutinas={guardado.rutinas > 0} medidas={guardado.medidas} />
}

function Lamina({ color, children }: { color: string; children: ReactNode }) {
  return <div className={`relative grid h-[min(330px,42dvh)] place-items-center overflow-hidden rounded-[22px] ${color}`}>{children}</div>
}
const Lema = ({ titulo, texto }: { titulo: string; texto: string }) => <div><h1 className="text-[30px] leading-[1.12] font-semibold text-balance">{titulo}</h1><p className="mt-2.5 text-[17px] leading-relaxed text-gris">{texto}</p></div>

function Pasos({ a, hayRutinas, medidas }: { a: Ajustes; hayRutinas: boolean; medidas: Medida[] }) {
  const navegar = useNavigate()
  const [paso, setPaso] = useState(0)
  const [peso, setPeso] = useState<number>()
  const [altura, setAltura] = useState<number>()
  const [crearRutinas, setCrearRutinas] = useState(!hayRutinas)
  const [avisos, setAvisos] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const guardar = (c: Partial<Ajustes>) => void guardarAjustes(c).catch(avisarError)
  const anios = edad(a.nacimiento)
  // Lo escrito aquí aún no está guardado, pero tu compañero ya se parece a ti
  const cuerpo = cuerpoDe(a, peso === undefined && altura === undefined ? medidas : [{ id: 'nueva', fecha: Date.now(), peso, altura }], new Set(), new Date())
  const propuestas = rutinasDeInicio(a.metaSemanal, a.proposito, nuevoId)

  async function terminar(completa: boolean) {
    setOcupado(true)
    try {
      await bd.transaction('rw', bd.ajustes, bd.medidas, bd.rutinas, async () => {
        if (peso !== undefined || altura !== undefined) await bd.medidas.add({ id: nuevoId(), fecha: Date.now(), peso, altura })
        if (completa && crearRutinas) await bd.rutinas.bulkAdd(propuestas)
        await guardarAjustes({ bienvenida: true })
      })
      void navegar('/', { replace: true })
    } catch (e) { avisarError(e); setOcupado(false) }
  }
  const pedir = async (tarea: () => Promise<unknown>) => { setOcupado(true); try { await tarea() } catch (e) { avisarError(e) } finally { setOcupado(false) } }

  const PASOS: ReactNode[] = [
    <><Lamina color="bg-verde"><Montes cielo="verde" className="absolute inset-0 size-full" /><Figura de={{ ...a.companero, nivel: 0, anchura: 0 }} mueve className="relative w-72 max-w-full" /></Lamina><Lema titulo="Tu entrenamiento, sin complicaciones" texto="Abre la app, mira qué toca hoy y empieza. Tus datos se quedan en tu teléfono." /></>,
    <><Lamina color="bg-melocoton"><span className="flex h-full gap-6 py-5"><FiguraMuscular principal="Pecho" secundarios={['Hombros', 'Bíceps']} className="h-full" /><FiguraMuscular principal="Espalda" secundarios={['Tríceps', 'Hombros']} className="h-full" /></span></Lamina><Lema titulo="Una serie cada vez" texto="Ves el peso de la última vez, lo ajustas y marcas la serie. El descanso empieza solo y te avisa al terminar." /></>,
    <><Lamina color="bg-azul"><svg viewBox="0 0 300 180" aria-hidden className="w-72 max-w-full"><path d="M12 158L82 122 150 128 220 72 288 26" fill="none" stroke="var(--acento)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" className="traza" /><circle cx="288" cy="26" r="10" fill="var(--musculo)" /></svg></Lamina><Lema titulo="Mira cómo avanzas" texto="Fuerza, medidas, fotos y metas en un mismo sitio." /></>,
    <>
      <Lema titulo="¿Cómo te llamas?" texto="Así te saludamos en la pantalla de inicio. Todo es opcional." />
      <div className="flex items-center gap-4"><Avatar className="size-22 bg-verde" /><BotonFoto lado={512} alTener={ponerFotoPerfil}><Camera size={20} aria-hidden />Poner foto</BotonFoto></div>
      <Campo etiqueta="Tu nombre" maxLength={40} defaultValue={a.nombre} onChange={(e) => guardar({ nombre: e.target.value.trim() })} />
      <Campo etiqueta="Fecha de nacimiento" type="date" max={claveDia(new Date())} defaultValue={a.nacimiento} onChange={(e) => guardar({ nacimiento: e.target.value || undefined })} />
      {anios !== undefined && <p role="status" className="text-[17px]">Tienes <strong className="font-semibold">{anios} {anios === 1 ? 'año' : 'años'}</strong></p>}
    </>,
    <>
      <Lema titulo="¿Cómo es tu cuerpo?" texto="Tu compañero se parecerá a ti. Puedes dejarlo en blanco y ponerlo otro día." />
      <div className="grid grid-cols-2 gap-3">
        <CampoNumero etiqueta="Peso, kg" minimo={20} maximo={400} valor={peso} alCambiar={setPeso} />
        <CampoNumero etiqueta="Altura, cm" minimo={80} maximo={250} valor={altura} alCambiar={setAltura} />
      </div>
      <ElegirComplexion de={a.companero} elegida={a.complexion} alElegir={(complexion) => guardar({ complexion })} />
    </>,
    <>
      <Lema titulo="¿Qué buscas?" texto="Con esto preparamos tus primeras rutinas." />
      <div role="group" aria-label="Qué buscas" className="flex flex-col gap-2.5">
        {PROPOSITOS.map((p) => <button key={p.nombre} type="button" aria-pressed={a.proposito === p.nombre} onClick={() => guardar({ proposito: p.nombre })} className={`pulsable rounded-[22px] px-4.5 py-3.5 text-left ${a.proposito === p.nombre ? 'bg-acento text-sobre' : 'bg-carta'}`}><strong className="block text-[19px] font-semibold">{p.nombre}</strong><span className="text-[15px]">{p.texto}</span></button>)}
      </div>
      <h2 className="text-xl font-semibold">¿Cuántos días por semana?</h2>
      <ElegirDias elegido={a.metaSemanal} alElegir={(n) => guardar({ metaSemanal: n })} />
    </>,
    <><Lema titulo="Elige tu compañero" texto="Se pone fuerte contigo. En Perfil puedes cambiarle el pelo, la cara y la ropa." /><Figura de={cuerpo.yo} mueve className="mx-auto h-44 max-w-full" />{cuerpo.anchura !== undefined && <section className="rounded-[22px] bg-melocoton p-4"><ComoSoy cuerpo={cuerpo} /></section>}<ElegirModelo de={a.companero} alElegir={(companero) => guardar({ companero })} /></>,
    <>
      <Lema titulo="Todo listo" texto="Dos permisos ayudan a que funcione mejor. Puedes dejarlos para luego." />
      <Permiso Icono={Footprints} titulo="Contar tus pasos" texto="Usa el sensor del teléfono" hecho={a.sensorPasos} ocupado={ocupado} alActivar={() => pedir(activarSensor)} />
      <Permiso Icono={Bell} titulo="Avisarte al acabar el descanso" texto="También con la app cerrada" hecho={avisos} ocupado={ocupado} alActivar={() => pedir(async () => {
        if (!enAndroid) return avisar('Los avisos solo funcionan en el teléfono.')
        if (await permitirAvisos()) setAvisos(true)
        else avisar('Los avisos están bloqueados. Actívalos en los ajustes de Android.')
      })} />
      <section className="flex flex-col gap-2 rounded-[22px] bg-melocoton px-4.5 py-3">
        <Interruptor titulo="Crear mis primeras rutinas" texto="Podrás cambiarlas o borrarlas" activo={crearRutinas} alCambiar={setCrearRutinas} />
        {crearRutinas && <ul className="flex flex-col gap-2 pb-2">{propuestas.map((r) => <li key={r.nombre}><strong className="block font-semibold">{r.nombre}</strong><span className="text-[15px]">{textoDias(r.dias)}, {r.ejercicios.length} ejercicios</span></li>)}</ul>}
      </section>
    </>,
  ]

  return (
    <Pantalla titulo="" cabecera={
      <>
        {paso > 0 && <BotonIcono etiqueta="Paso anterior" className="bg-carta" onClick={() => setPaso(paso - 1)}><ArrowLeft size={23} aria-hidden /></BotonIcono>}
        <div role="progressbar" aria-label="Bienvenida" aria-valuemin={1} aria-valuemax={ULTIMO + 1} aria-valuenow={paso + 1} className="flex min-h-12 flex-1 items-center gap-1.5">
          {PASOS.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= paso ? 'bg-acento' : 'bg-pista'}`} />)}
        </div>
        {paso < ULTIMO && <button type="button" className="min-h-12 font-semibold" onClick={() => (paso < PRIMER_DATO ? setPaso(PRIMER_DATO) : void terminar(false))}>{paso < PRIMER_DATO ? 'Saltar' : 'Más tarde'}</button>}
      </>
    } pie={<Boton className="min-h-14 w-full text-lg" disabled={ocupado} onClick={() => (paso < ULTIMO ? setPaso(paso + 1) : void terminar(true))}>{paso === 0 ? 'Empezar' : paso < ULTIMO ? 'Siguiente' : 'Entrar en la app'}</Boton>}>
      {/* key: al cambiar de paso, el contenido entra de nuevo desde arriba */}
      <div key={paso} className="entrada flex flex-col gap-5">{PASOS[paso]}</div>
    </Pantalla>
  )
}

function Permiso({ Icono, titulo, texto, hecho, ocupado, alActivar }: { Icono: typeof Bell; titulo: string; texto: string; hecho: boolean; ocupado: boolean; alActivar: () => void }) {
  return (
    <section className="flex items-center gap-3.5 rounded-[22px] bg-carta p-4">
      <Icono size={28} className="shrink-0" aria-hidden />
      <span className="min-w-0 flex-1"><strong className="block leading-snug font-semibold">{titulo}</strong><span className="text-sm text-gris">{texto}</span></span>
      {hecho ? <Check size={26} strokeWidth={3} className="text-acento" aria-label="Activado" /> : <Boton className="min-h-11 px-4" disabled={ocupado} aria-label={`Activar: ${titulo}`} onClick={alActivar}>Activar</Boton>}
    </section>
  )
}
