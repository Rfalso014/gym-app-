import { useLiveQuery } from 'dexie-react-hooks'
import { CalendarDays, ChevronRight, Dumbbell, Footprints, PersonStanding, Play, Plus, ShieldCheck, Weight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { AvisoActualizacion } from '../componentes/Actualizacion'
import { FiguraDelDia } from '../componentes/FiguraDelDia'
import { Avatar } from '../componentes/Avatar'
import { FilaEnlace } from '../componentes/Enlaces'
import { Barra } from '../componentes/Grafica'
import { Llama } from '../componentes/Llama'
import { avisarError } from '../componentes/Mensajes'
import { Montes } from '../componentes/Montes'
import { UltimosLogros, ultimosLogros } from '../componentes/UltimosLogros'
import { Boton, Titulo } from '../componentes/ui'
import { bd, esNuevo } from '../datos/bd'
import { empezar, leerDatos } from '../datos/entrenar'
import { useEjercicios } from '../datos/usar'
import { diasEntrenados, entrenosEnSemana, minutosAproximados, musculosPorSeries, rachaSemanas, rutinasDelDia } from '../dominio/entrenos'
import { cuerpoDe, textoForma } from '../dominio/cuerpo'
import { claveDia, fechaLarga, INICIALES, mismoDia, semanaDe, sumarDias } from '../dominio/fechas'
import type { Pose } from '../dominio/figura'
import { avance, describirObjetivo, totalPasos, valorActual } from '../dominio/logros'
import { num } from '../dominio/numeros'
import type { Rutina } from '../dominio/tipos'

const semanasTexto = (n: number) => (n === 1 ? '1 semana' : `${n} semanas`)
const DOS_SEMANAS = 14 * 86_400_000
const ENLACE = 'pulsable flex min-h-13 items-center justify-center gap-2.5 rounded-[18px] font-semibold'

export function Inicio() {
  const hoy = new Date()
  const navegar = useNavigate()
  const { ver } = useEjercicios()
  const nuevo = useLiveQuery(esNuevo)
  const d = useLiveQuery(leerDatos)
  const rutinas = useLiveQuery(() => bd.rutinas.toArray())
  const objetivos = useLiveQuery(() => bd.objetivos.filter((o) => !o.logrado).toArray()) ?? []
  if (nuevo) return <Navigate to="/bienvenida" replace />
  if (nuevo === undefined || !d || !rutinas) return null

  const terminadas = d.sesiones.filter((s) => s.fin).sort((a, b) => b.inicio - a.inicio)
  const dias = diasEntrenados(d.sesiones)
  const cuerpo = cuerpoDe(d.ajustes, d.medidas, dias, hoy)
  const hechos = entrenosEnSemana(dias, hoy)
  const meta = d.ajustes.metaSemanal
  const racha = rachaSemanas(dias, meta, hoy)
  const peso = valorActual({ tipo: 'peso' }, d, hoy)
  const metaPeso = objetivos.find((o) => o.tipo === 'peso')?.meta
  const pasos = totalPasos(d.pasos.find((p) => p.dia === claveDia(hoy)))
  const ultimo = ultimosLogros(d, 1)
  const sinCopia = terminadas.length >= 3 && Date.now() - (d.ajustes.ultimaCopia ?? 0) > DOS_SEMANAS
  const metas = objetivos.slice(0, 2).map((o) => { const v = valorActual(o, d, hoy); const { nombre, unidad } = describirObjetivo(o, ver); return { id: o.id, titulo: nombre, texto: `${v === undefined ? 'Sin datos' : num(v)} de ${num(o.meta)} ${unidad}`, parte: avance(o, v) } })
  // «–» significa «sin datos». No se muestra 0 porque parecería una medición real.
  const datos = [
    { Icono: Footprints, titulo: 'Pasos', valor: pasos === undefined ? '–' : num(pasos), texto: pasos === undefined ? (d.ajustes.sensorPasos ? 'Aún sin medir hoy' : 'Activa el contador') : pasos >= d.ajustes.metaPasos ? '¡Meta cumplida!' : `Faltan ${num(d.ajustes.metaPasos - pasos)}`, ruta: '/pasos', color: 'bg-azul' },
    { Icono: Weight, titulo: 'Peso', valor: peso === undefined ? '–' : `${num(peso)} kg`, texto: metaPeso ? `Meta: ${num(metaPeso)} kg` : peso === undefined ? 'Anota el de hoy' : 'Ponte una meta', ruta: peso !== undefined && !metaPeso ? '/objetivos' : '/medidas', color: 'bg-verde' },
  ]

  // Tu compañero entrena los músculos de hoy (los tres principales); los días de descanso, duerme
  const deHoy = rutinasDelDia(rutinas, hoy)
  const poses: Pose[] = deHoy.length ? musculosPorSeries(deHoy.flatMap((r) => r.ejercicios), (id) => ver(id).grupo).slice(0, 3) : rutinas.some((r) => r.dias.length) ? ['Descanso'] : []

  return (
    <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
      <header className="relative h-[calc(290px+env(safe-area-inset-top))] bg-cielo">
        <Montes cielo="cielo" className="absolute inset-0 size-full" />
        <div className="relative flex items-center gap-3 px-5 pt-[calc(18px+env(safe-area-inset-top))]">
          <div className="min-w-0 flex-1"><h1 className="truncate text-[30px] leading-tight font-semibold">{d.ajustes.nombre ? `Hola, ${d.ajustes.nombre}` : 'A entrenar'}</h1><p>{fechaLarga(hoy)}</p></div>
          <Link to="/perfil" aria-label="Tu perfil" className="pulsable"><Avatar className="size-13 bg-verde" /></Link>
        </div>
        <FiguraDelDia key={poses.join()} de={cuerpo.yo} poses={poses} className="absolute right-3 bottom-10 h-38 w-60" />
      </header>

      <div className="entrada relative -mt-7 flex flex-col gap-6 rounded-t-[26px] bg-fondo px-5 pt-5 pb-7">
        <AvisoActualizacion />
        {cuerpo.forma.sinEntrenar > 0 && <Link to="/companero" className="pulsable block rounded-[22px] bg-melocoton p-4"><strong className="block text-lg leading-tight font-semibold">{d.ajustes.companero.nombre || 'Tu compañero'} te echa de menos</strong><span className="text-[15px]">{textoForma(cuerpo.forma).texto}</span></Link>}
        <Hoy rutinas={rutinas} hecho={dias.has(claveDia(hoy))} hoy={hoy} alEmpezar={(r) => empezar(r).then(() => navegar('/entrenar'), avisarError)} />

        <section className="flex flex-col gap-3">
          <Titulo extra={hechos >= meta ? '¡Meta cumplida!' : `${hechos} de ${meta} ${meta === 1 ? 'día' : 'días'}`}>Tu semana</Titulo>
          <ol className="flex justify-between">
            {semanaDe(hoy).map((dia, i) => {
              const hecho = dias.has(claveDia(dia))
              const esHoy = mismoDia(dia, hoy)
              return (
                <li key={i}><Link to={`/calendario?dia=${claveDia(dia)}`} aria-current={esHoy ? 'date' : undefined} aria-label={`${fechaLarga(dia)}${hecho ? ', entrenado' : ''}`} className="pulsable flex flex-col items-center gap-1.5">
                  <span className="text-[13px] text-gris">{INICIALES[i]}</span>
                  <span className={`relative grid h-11 w-10 place-items-center rounded-[14px] font-semibold ${hecho ? 'text-white' : esHoy ? 'ring-2 ring-acento ring-inset' : 'bg-carta'}`}>{hecho && <Llama className="absolute inset-0 mx-auto h-11" />}<span className={hecho ? 'relative mt-3 text-[15px] leading-none' : ''}>{dia.getDate()}</span></span>
                </Link></li>
              )
            })}
          </ol>
          <Link to="/calendario" className="pulsable flex min-h-12 items-center gap-2.5 rounded-[18px] bg-carta px-3.5 text-[15px]"><Llama apagada={!racha} className="h-7" /><span className="flex-1 font-semibold">{racha ? `${semanasTexto(racha)} de racha` : 'Enciende tu racha'}</span><span className="flex items-center gap-1.5 font-semibold text-acento"><CalendarDays size={20} aria-hidden />Calendario</span><ChevronRight size={20} className="text-gris" aria-hidden /></Link>
        </section>

        {!d.ajustes.complexion && <div className="rounded-[22px] bg-verde px-4 py-1"><FilaEnlace Icono={PersonStanding} titulo="¿Cómo es tu cuerpo?" texto="Dilo y tu compañero se parecerá a ti" ruta="/companero" /></div>}

        {ultimo.length > 0 && (
          <section className="flex flex-col gap-3">
            <Titulo>Tu último récord</Titulo>
            <Link to="/progreso?ver=records" className="pulsable"><UltimosLogros lista={ultimo} /></Link>
          </section>
        )}

        <section aria-label="Resumen" className="grid grid-cols-2 gap-3">
          {datos.map(({ Icono, titulo, valor, texto, ruta, color }) => (
            <Link key={titulo} to={ruta} className={`pulsable flex min-h-27 min-w-0 flex-col rounded-[22px] p-4 ${color}`}>
              <span className="flex items-center justify-between text-[15px] font-semibold">{titulo}<Icono size={20} aria-hidden /></span>
              <strong className="mt-auto truncate text-2xl leading-tight font-semibold">{valor}</strong><span className="truncate text-sm">{texto}</span>
            </Link>
          ))}
        </section>

        {sinCopia && <div className="rounded-[22px] bg-melocoton px-4 py-1"><FilaEnlace Icono={ShieldCheck} titulo="Guarda una copia" texto="Si pierdes el teléfono, pierdes tu historial." ruta="/ajustes?ver=copia" /></div>}

        {metas.length > 0 && <section className="flex flex-col gap-3.5">
          <Titulo>Tus metas</Titulo>
          {metas.map((r) => <Link key={r.id} to="/objetivos" className="flex flex-col gap-1.5"><span className="flex items-baseline justify-between gap-3"><strong className="font-semibold">{r.titulo}</strong><span className="shrink-0 text-sm text-gris">{r.texto}</span></span><Barra parte={r.parte} nombre={r.titulo} /></Link>)}
        </section>}

      </div>
    </main>
  )
}

/** Lo primero que se busca al abrir la app: qué toca hoy y un botón para empezar. */
function Hoy({ rutinas, hecho, hoy, alEmpezar }: { rutinas: Rutina[]; hecho: boolean; hoy: Date; alEmpezar: (r: Rutina) => void }) {
  const listas = rutinas.filter((r) => r.ejercicios.length)
  const bloque = (antes: string, titulo: string, texto: string, boton: ReactNode) => (
    <section className="flex flex-col gap-3.5"><div><h2 className="text-gris">{antes}</h2><strong className="block text-[26px] leading-tight font-semibold wrap-break-word">{titulo}</strong><span>{texto}</span></div>{boton}</section>
  )
  if (!listas.length) return bloque('Para empezar', 'Crea tu primera rutina', 'Elige los ejercicios y los días. Después solo tendrás que pulsar Empezar.', <Link to="/rutinas/nueva" className={`${ENLACE} min-h-14 bg-acento text-lg text-sobre`}><Plus size={22} aria-hidden />Crear rutina</Link>)
  const deHoy = rutinasDelDia(listas, hoy)
  if (deHoy.length && !hecho) {
    return deHoy.map((r) => <div key={r.id}>{bloque('Hoy te toca', r.nombre, `${r.ejercicios.length} ${r.ejercicios.length === 1 ? 'ejercicio' : 'ejercicios'}, unos ${minutosAproximados(r)} min`, <Boton aria-label={`Empezar ${r.nombre}`} className="min-h-14 text-lg" onClick={() => alEmpezar(r)}><Play size={21} fill="currentColor" aria-hidden />Empezar</Boton>)}</div>)
  }
  const proximo = [1, 2, 3, 4, 5, 6, 7].map((n) => sumarDias(hoy, n)).find((f) => rutinasDelDia(listas, f).length)
  const luego = proximo ? `Lo próximo: ${rutinasDelDia(listas, proximo)[0]!.nombre}, el ${proximo.toLocaleDateString('es', { weekday: 'long' })}` : 'Tus rutinas no tienen día fijo'
  return bloque('Hoy', hecho ? 'Entrenamiento hecho' : 'Día de descanso', luego, <Link to="/rutinas" className={`${ENLACE} bg-carta`}><Dumbbell size={20} aria-hidden />{hecho ? 'Ver mis rutinas' : 'Entrenar de todas formas'}</Link>)
}
