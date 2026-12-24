import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Hoja } from '../componentes/Hoja'
import { avisarError } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, BotonIcono } from '../componentes/ui'
import { bd } from '../datos/bd'
import { anotarPasado } from '../datos/entrenar'
import { useEjercicios } from '../datos/usar'
import { diasEntrenados, rutinasDelDia } from '../dominio/entrenos'
import { casillasDelMes, claveDia, fechaLarga, INICIALES, mismoDia, nombreDelMes, sumarDias } from '../dominio/fechas'

export function Calendario() {
  const hoy = new Date()
  const navegar = useNavigate()
  const { ver } = useEjercicios()
  // El primer día del mes que se está viendo. Al cambiarlo, React vuelve a dibujar el calendario.
  const [visto, setVisto] = useState(() => new Date(hoy.getFullYear(), hoy.getMonth(), 1))
  const [elegido, setElegido] = useState(hoy)
  const [anotando, setAnotando] = useState(false)
  const anio = visto.getFullYear()
  const mes = visto.getMonth()
  const mover = (meses: number) => setVisto(new Date(anio, mes + meses, 1))

  const rutinas = useLiveQuery(() => bd.rutinas.toArray()) ?? []
  // Solo se leen los entrenamientos del mes visible: con años de historial seguirá siendo rápido
  const sesiones = useLiveQuery(() => bd.sesiones.where('inicio').between(new Date(anio, mes, 1).getTime(), new Date(anio, mes + 1, 1).getTime(), true, false).filter((s) => s.fin !== undefined).toArray(), [anio, mes]) ?? []
  const inicioDia = new Date(elegido.getFullYear(), elegido.getMonth(), elegido.getDate())
  const delDia = useLiveQuery(() => bd.sesiones.where('inicio').between(inicioDia.getTime(), sumarDias(inicioDia, 1).getTime(), true, false).filter((s) => s.fin !== undefined).toArray(), [inicioDia.getTime()]) ?? []
  const hechos = diasEntrenados(sesiones)
  const futuro = (d: Date) => claveDia(d) >= claveDia(hoy)
  const previstas = futuro(elegido) ? rutinasDelDia(rutinas, elegido) : []

  return (
    <Pantalla titulo={nombreDelMes(anio, mes)} subtitulo={`${anio}, ${hechos.size === 1 ? '1 día entrenado' : `${hechos.size} días entrenados`}`} volver acciones={
      <div className="-mr-2 flex">
        <BotonIcono etiqueta="Mes anterior" onClick={() => mover(-1)}><ChevronLeft size={25} aria-hidden /></BotonIcono>
        <BotonIcono etiqueta="Mes siguiente" onClick={() => mover(1)}><ChevronRight size={25} aria-hidden /></BotonIcono>
      </div>
    }>
      <section className="rounded-[22px] bg-carta px-2 py-3.5">
        <div aria-hidden className="grid grid-cols-7 pb-2 text-center text-[13px] text-gris">{INICIALES.map((letra) => <span key={letra}>{letra}</span>)}</div>
        <div className="grid grid-cols-7 justify-items-center gap-y-1">
          {casillasDelMes(anio, mes).map((dia, i) => {
            if (!dia) return <span key={i} />
            const hecho = hechos.has(claveDia(dia))
            const previsto = !hecho && futuro(dia) && rutinasDelDia(rutinas, dia).length > 0
            const color = hecho ? 'bg-acento font-semibold text-sobre' : previsto ? 'font-semibold text-acento ring-2 ring-acento ring-inset' : mismoDia(dia, hoy) ? 'bg-fondo font-semibold' : ''
            return <button key={i} type="button" aria-label={`${fechaLarga(dia)}, ${hecho ? 'entrenado' : previsto ? 'previsto' : 'sin entrenamiento'}`} aria-pressed={mismoDia(dia, elegido)} onClick={() => setElegido(dia)} className={`grid size-11 place-items-center rounded-full ${color} ${mismoDia(dia, elegido) ? 'outline-3 outline-offset-1 outline-musculo' : ''}`}>{dia.getDate()}</button>
          })}
        </div>
        <p className="flex justify-center gap-5 pt-3 text-[13px] text-gris"><span className="flex items-center gap-1.5"><i className="size-3 rounded-full bg-acento" />Entrenado</span><span className="flex items-center gap-1.5"><i className="size-3 rounded-full ring-2 ring-acento ring-inset" />Previsto</span></p>
      </section>

      <section className="flex flex-col gap-2.5">
        <h2 className="text-lg font-semibold">{fechaLarga(elegido)}</h2>
        {delDia.map((s) => (
          <button key={s.id} type="button" onClick={() => void navegar(`/sesiones/${s.id}`)} className="pulsable flex items-center gap-3 rounded-[22px] bg-carta p-4 text-left">
            <span className="min-w-0 flex-1"><strong className="block text-[17px] font-semibold">{s.nombre}</strong><span className="text-[15px] text-gris">{s.ejercicios.map((e) => ver(e.ejercicioId).nombre).join(', ')}</span></span>
            <ChevronRight size={22} className="shrink-0 text-gris" aria-hidden />
          </button>
        ))}
        {!delDia.length && previstas.map((r) => <button key={r.id} type="button" onClick={() => void navegar(`/rutinas/${r.id}`)} className="pulsable flex items-center gap-3 rounded-[20px] bg-carta p-4 text-left"><span className="flex-1"><strong className="block text-[17px] font-semibold">{r.nombre}</strong><span className="text-[15px] text-gris">Previsto</span></span><ChevronRight size={22} className="text-gris" aria-hidden /></button>)}
        {!delDia.length && !previstas.length && <p className="rounded-[18px] bg-carta p-4.5 text-gris">{futuro(elegido) ? 'Día de descanso.' : 'No entrenaste este día.'}</p>}
        {claveDia(elegido) <= claveDia(hoy) && <Boton estilo="borde" onClick={() => (rutinas.length ? setAnotando(true) : void navegar('/rutinas/nueva'))}><Plus size={20} aria-hidden />{rutinas.length ? 'Anotar un entrenamiento' : 'Crea una rutina para anotar'}</Boton>}
      </section>

      {anotando && (
        <Hoja titulo={`¿Qué hiciste el ${fechaLarga(elegido).toLowerCase()}?`} alCerrar={() => setAnotando(false)}>
          <p className="text-gris">Se anotan todas las series como hechas. Después corriges lo que haga falta.</p>
          {rutinas.filter((r) => r.ejercicios.length).map((r) => <Boton key={r.id} estilo="suave" onClick={() => anotarPasado(r, elegido).then((s) => navegar(`/sesiones/${s.id}`), avisarError)}>{r.nombre}</Boton>)}
        </Hoja>
      )}
    </Pantalla>
  )
}
