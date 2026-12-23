import { useLiveQuery } from 'dexie-react-hooks'
import { BookOpen, CalendarDays, ChevronRight, Dumbbell, Flame, Footprints, ListChecks, Play, Ruler, ShieldCheck, Target, Trophy, Weight } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { Anillo } from '../componentes/Anillo'
import { AvisoActualizacion } from '../componentes/Actualizacion'
import { FilaEnlace } from '../componentes/Enlaces'
import { Barra } from '../componentes/Grafica'
import { avisarError } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Titulo } from '../componentes/ui'
import { bd } from '../datos/bd'
import { empezar, leerDatos } from '../datos/entrenar'
import { useEjercicios, useImagen } from '../datos/usar'
import { diasEntrenados, entrenosEnSemana, minutosAproximados, rachaSemanas, recordsDe, rutinasDelDia, textoSerie } from '../dominio/entrenos'
import { claveDia, cuando, fechaLarga, INICIALES, mismoDia, semanaDe } from '../dominio/fechas'
import { avance, retos, totalPasos, valorActual } from '../dominio/logros'
import { num } from '../dominio/numeros'
import { meses, resumen } from '../dominio/progreso'

const ACCESOS = [
  { Icono: BookOpen, texto: 'Ejercicios', ruta: '/ejercicios' },
  { Icono: ListChecks, texto: 'Rutinas', ruta: '/rutinas' },
  { Icono: Ruler, texto: 'Medidas', ruta: '/medidas' },
  { Icono: Target, texto: 'Objetivos', ruta: '/objetivos' },
]
const cuantas = (n: number) => (n === 1 ? '1 serie' : `${n} series`)
const DOS_SEMANAS = 14 * 86_400_000

export function Inicio() {
  const hoy = new Date()
  const navegar = useNavigate()
  const { ver } = useEjercicios()
  const d = useLiveQuery(leerDatos)
  const rutinas = useLiveQuery(() => bd.rutinas.toArray())
  const objetivos = useLiveQuery(() => bd.objetivos.filter((o) => !o.logrado).toArray()) ?? []
  const retrato = useImagen(useLiveQuery(() => bd.fotos.where('tipo').equals('perfil').first())?.imagen)
  if (!d || !rutinas) return null

  const terminadas = d.sesiones.filter((s) => s.fin).sort((a, b) => b.inicio - a.inicio)
  const dias = diasEntrenados(d.sesiones)
  const hechos = entrenosEnSemana(dias, hoy)
  const meta = d.ajustes.metaSemanal
  const hoyHecho = dias.has(claveDia(hoy))
  const deHoy = rutinasDelDia(rutinas, hoy).filter((r) => r.ejercicios.length)
  const peso = valorActual({ tipo: 'peso' }, d, hoy)
  const pasos = totalPasos(d.pasos.find((p) => p.dia === claveDia(hoy)))
  const ultimoRecord = terminadas.slice(0, 40).flatMap((s) => recordsDe(s, d.series, d.tipoDe))[0]
  const mes = resumen(meses(1, hoy)[0]!, d.sesiones, d.series, d.tipoDe)
  // «–» significa «sin datos». No se muestra 0 porque parecería una medición real.
  const datos = [
    { Icono: Footprints, valor: pasos === undefined ? '–' : num(pasos), texto: 'Pasos', ruta: '/pasos' },
    { Icono: Flame, valor: terminadas.length ? `${rachaSemanas(dias, meta, hoy)} sem.` : '–', texto: 'Racha', ruta: '/objetivos' },
    { Icono: Weight, valor: peso === undefined ? '–' : `${num(peso)} kg`, texto: 'Peso', ruta: '/medidas' },
    { Icono: CalendarDays, valor: terminadas.length ? String(mes.entrenos) : '–', texto: 'Este mes', ruta: '/calendario' },
  ]
  const sinCopia = terminadas.length >= 3 && Date.now() - (d.ajustes.ultimaCopia ?? 0) > DOS_SEMANAS

  return (
    <Pantalla titulo={d.ajustes.nombre ? `Hola, ${d.ajustes.nombre}` : 'A entrenar'} subtitulo={fechaLarga(hoy)} acciones={retrato && <Link to="/perfil" aria-label="Tu perfil"><img src={retrato} alt="" className="size-12 rounded-full object-cover" /></Link>}>
      <section className="fondo-violeta flex flex-col gap-4 rounded-3xl p-5 text-white">
        <div className="flex items-center gap-[18px]">
          <Anillo parte={hechos / meta} tamano={76} grosor={10} descripcion={`${hechos} de ${meta} días esta semana`} colorFondo="#7c5beb" colorLinea="#fff" />
          <div>
            <h2 className="text-[15px] text-[#e9e2ff]">Tu semana</h2>
            <p className="text-[22px] leading-snug font-bold">{hechos === 0 ? 'Aún sin entrenos' : hechos >= meta ? '¡Meta cumplida!' : `${hechos} de ${meta} días`}</p>
          </div>
        </div>
        <ol className="flex justify-between">
          {semanaDe(hoy).map((dia, i) => {
            const hecho = dias.has(claveDia(dia))
            const esHoy = mismoDia(dia, hoy)
            return <li key={i} aria-current={esHoy ? 'date' : undefined} aria-label={`${fechaLarga(dia)}${hecho ? ', entrenado' : ''}`} className={`grid size-10 place-items-center rounded-full text-[15px] font-bold ${hecho ? 'bg-white text-violeta' : 'bg-[#3c18b8]'} ${esHoy && !hecho ? 'ring-2 ring-white' : ''}`}>{INICIALES[i]}</li>
          })}
        </ol>
      </section>

      {!hoyHecho && deHoy.map((r) => (
        <section key={r.id} className="flex items-center gap-3 rounded-3xl bg-lila-medio p-4.5">
          <Link to={`/rutinas/${r.id}`} className="min-w-0 flex-1"><h2 className="text-sm text-[#4a4470]">Hoy toca</h2><strong className="block text-xl leading-tight font-bold wrap-break-word">{r.nombre}</strong><span className="text-[15px] text-[#4a4470]">{r.ejercicios.length} {r.ejercicios.length === 1 ? 'ejercicio' : 'ejercicios'}, unos {minutosAproximados(r)} min</span></Link>
          <button type="button" aria-label={`Empezar ${r.nombre}`} onClick={() => empezar(r).then(() => navegar('/entrenar'), avisarError)} className="fondo-violeta pulsable grid size-15 shrink-0 place-items-center rounded-full text-white"><Play size={26} fill="currentColor" aria-hidden /></button>
        </section>
      ))}

      {rutinas.length === 0 && (
        <section className="relative flex flex-col items-start gap-[18px] overflow-hidden rounded-3xl bg-[#3a1db4] px-5 py-6 text-white">
          <Dumbbell size={190} strokeWidth={1.4} className="absolute -right-8 -bottom-9 text-[#6a3df0]" aria-hidden />
          <h2 className="relative max-w-52 text-[19px] leading-snug font-bold">Empieza por crear una rutina</h2>
          <Link to="/rutinas/nueva" className="pulsable relative rounded-full bg-white px-5 py-3 text-[15px] font-bold text-violeta">Crear rutina</Link>
        </section>
      )}

      <section aria-label="Resumen" className="flex gap-2">
        {datos.map(({ Icono, valor, texto, ruta }) => (
          <Link key={texto} to={ruta} className="pulsable flex min-w-0 flex-1 flex-col items-center gap-1 rounded-[18px] bg-lila px-0.5 py-3">
            <Icono size={23} className="text-violeta" aria-hidden /><strong className="text-[17px] font-bold whitespace-nowrap">{valor}</strong><span className="text-[13px] text-gris">{texto}</span>
          </Link>
        ))}
      </section>

      <AvisoActualizacion />

      {sinCopia && <FilaEnlace Icono={ShieldCheck} titulo="Guarda una copia" texto="Si pierdes el teléfono, pierdes tu historial." ruta="/perfil" />}

      {ultimoRecord && <Link to={`/sesiones/${ultimoRecord.sesionId}`} className="pulsable flex items-center gap-3.5 rounded-[20px] bg-lila p-3.5"><span className="grid size-12 shrink-0 place-items-center rounded-full bg-violeta text-white"><Trophy size={23} aria-hidden /></span><span className="min-w-0 flex-1"><span className="text-sm text-gris">Último récord, {cuando(new Date(ultimoRecord.fecha)).toLowerCase()}</span><strong className="block leading-snug font-bold">{ver(ultimoRecord.ejercicioId).nombre}, {textoSerie(ultimoRecord, d.tipoDe(ultimoRecord.ejercicioId))}</strong></span></Link>}

      {terminadas.length > 0 && (
        <section className="flex flex-col gap-1">
          <Titulo>Últimos entrenamientos</Titulo>
          <ul>{terminadas.slice(0, 3).map((s) => <li key={s.id}><Link to={`/sesiones/${s.id}`} className="flex min-h-14 items-center gap-3 border-b border-linea py-2"><span className="min-w-0 flex-1"><strong className="block font-semibold">{s.nombre}</strong><span className="text-sm text-gris">{cuando(new Date(s.inicio))}, {cuantas(d.series.filter((x) => x.sesionId === s.id).length)}</span></span><ChevronRight size={21} className="text-gris" aria-hidden /></Link></li>)}</ul>
        </section>
      )}

      {(objetivos.length > 0 || terminadas.length > 0) && (
        <section className="flex flex-col gap-3.5">
          <Titulo>Objetivos y retos</Titulo>
          {[...objetivos.slice(0, 2).map((o) => ({ id: o.id, titulo: o.ejercicioId ? ver(o.ejercicioId).nombre : { peso: 'Peso corporal', volumen: 'Kilos en una semana', frecuencia: 'Días en una semana', pasos: 'Pasos en un día', fuerza: 'Fuerza' }[o.tipo], texto: `${num(valorActual(o, d, hoy) ?? 0)} de ${num(o.meta)}`, parte: avance(o, valorActual(o, d, hoy)) })), ...retos(d, hoy).slice(0, 2)].map((r) => <Link key={r.id} to="/objetivos" className="flex flex-col gap-1.5"><span className="flex items-baseline justify-between gap-3"><strong className="font-semibold">{r.titulo}</strong><span className="shrink-0 text-sm text-gris">{r.texto}</span></span><Barra parte={r.parte} nombre={r.titulo} /></Link>)}
        </section>
      )}

      <section className="flex flex-col gap-2.5">
        <Titulo>Accesos rápidos</Titulo>
        <div className="flex gap-2">
          {ACCESOS.map(({ Icono, texto, ruta }) => <Link key={texto} to={ruta} className="pulsable flex h-[82px] min-w-0 flex-1 flex-col items-center justify-center gap-2 rounded-[18px] bg-lila text-[13px] font-semibold"><Icono size={25} className="text-violeta" aria-hidden />{texto}</Link>)}
        </div>
      </section>
    </Pantalla>
  )
}
