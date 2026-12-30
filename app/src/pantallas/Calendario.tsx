import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Hoja } from '../componentes/Hoja'
import { Llama } from '../componentes/Llama'
import { avisarError } from '../componentes/Mensajes'
import { Racha } from '../componentes/Racha'
import { ResumenDia } from '../componentes/ResumenDia'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, BotonIcono } from '../componentes/ui'
import { bd } from '../datos/bd'
import { anotarPasado } from '../datos/entrenar'
import { useAjustes } from '../datos/usar'
import { diasEntrenados, entrenosEnSemana, rutinasDelDia } from '../dominio/entrenos'
import { casillasDelMes, claveDia, deClave, fechaLarga, INICIALES, mismoDia, nombreDelMes, sumarDias } from '../dominio/fechas'

export function Calendario() {
  const hoy = new Date()
  const navegar = useNavigate()
  // El primer día del mes que se está viendo. Al cambiarlo, React vuelve a dibujar el calendario.
  // Inicio puede pedir un día: /calendario?dia=2026-12-30
  const [parametros] = useSearchParams()
  const [elegido, setElegido] = useState(() => { const dia = parametros.get('dia') ?? ''; return /^\d{4}-\d{2}-\d{2}$/.test(dia) ? deClave(dia) : hoy })
  const [visto, setVisto] = useState(() => new Date(elegido.getFullYear(), elegido.getMonth(), 1))
  const [anotando, setAnotando] = useState(false)
  const anio = visto.getFullYear()
  const mes = visto.getMonth()
  const mover = (meses: number) => setVisto(new Date(anio, mes + meses, 1))

  const rutinas = useLiveQuery(() => bd.rutinas.toArray()) ?? []
  // Hacen falta todos: la racha mira semanas anteriores al mes visible
  const sesiones = useLiveQuery(() => bd.sesiones.filter((s) => s.fin !== undefined).toArray())
  const meta = useAjustes().metaSemanal
  const inicioDia = new Date(elegido.getFullYear(), elegido.getMonth(), elegido.getDate())
  const delDia = useLiveQuery(() => bd.sesiones.where('inicio').between(inicioDia.getTime(), sumarDias(inicioDia, 1).getTime(), true, false).filter((s) => s.fin !== undefined).toArray(), [inicioDia.getTime()]) ?? []
  const hechos = diasEntrenados(sesiones ?? [])
  const casillas = casillasDelMes(anio, mes)
  const delMes = casillas.filter((d) => d && hechos.has(claveDia(d))).length
  // Una fila por semana, para poder pintar las que cumplen tu meta
  const filas = Array.from({ length: Math.ceil(casillas.length / 7) }, (_, i) => casillas.slice(i * 7, i * 7 + 7))
  const futuro = (d: Date) => claveDia(d) >= claveDia(hoy)
  const previstas = futuro(elegido) ? rutinasDelDia(rutinas, elegido) : []

  return (
    <Pantalla titulo={nombreDelMes(anio, mes)} subtitulo={`${anio}, ${delMes === 1 ? '1 día entrenado' : `${delMes} días entrenados`}`} acciones={
      <div className="-mr-2 flex items-center">
        {!(mismoDia(elegido, hoy) && mes === hoy.getMonth() && anio === hoy.getFullYear()) && <Boton estilo="suave" className="min-h-11 rounded-full px-4" onClick={() => { setElegido(hoy); setVisto(new Date(hoy.getFullYear(), hoy.getMonth(), 1)) }}>Hoy</Boton>}
        <BotonIcono etiqueta="Mes anterior" onClick={() => mover(-1)}><ChevronLeft size={25} aria-hidden /></BotonIcono>
        <BotonIcono etiqueta="Mes siguiente" onClick={() => mover(1)}><ChevronRight size={25} aria-hidden /></BotonIcono>
      </div>
    }>
      {sesiones && <Racha dias={hechos} meta={meta} hoy={hoy} />}
      <section className="rounded-[22px] bg-carta px-2 py-3.5">
        <div aria-hidden className="grid grid-cols-7 pb-2 text-center text-[13px] text-gris">{INICIALES.map((letra) => <span key={letra}>{letra}</span>)}</div>
        <div className="flex flex-col gap-1">
          {filas.map((fila, n) => <div key={n} className={`grid grid-cols-7 justify-items-center rounded-[18px] py-0.5 ${entrenosEnSemana(hechos, fila.find((d) => d)!) >= meta ? 'bg-fuego' : ''}`}>{fila.map((dia, i) => {
            if (!dia) return <span key={i} />
            const hecho = hechos.has(claveDia(dia))
            const previsto = !hecho && futuro(dia) && rutinasDelDia(rutinas, dia).length > 0
            const color = hecho ? 'font-semibold text-white' : previsto ? 'font-semibold text-acento ring-2 ring-acento ring-inset' : mismoDia(dia, hoy) ? 'bg-fondo font-semibold' : ''
            return <button key={i} type="button" aria-label={`${fechaLarga(dia)}, ${hecho ? 'entrenado' : previsto ? 'previsto' : 'sin entrenamiento'}`} aria-pressed={mismoDia(dia, elegido)} onClick={() => setElegido(dia)} className={`relative grid size-11 place-items-center rounded-full ${color} ${mismoDia(dia, elegido) ? 'outline-2 outline-tinta' : ''}`}>{hecho && <Llama className="absolute inset-x-0 bottom-0 mx-auto h-11" />}<span className={hecho ? 'relative mt-3 text-[15px] leading-none' : ''}>{dia.getDate()}</span></button>
          })}</div>)}
        </div>
        <p className="flex flex-wrap justify-center gap-x-4 gap-y-1 pt-3 text-[13px] text-gris"><span className="flex items-center gap-1"><Llama className="h-4.5" />Entrenado</span><span className="flex items-center gap-1.5"><i className="h-3 w-5 rounded-full bg-fuego" />Meta cumplida</span><span className="flex items-center gap-1.5"><i className="size-3 rounded-full ring-2 ring-acento ring-inset" />Previsto</span></p>
      </section>

      <section className="flex flex-col gap-2.5">
        <h2 className="text-xl font-semibold">{fechaLarga(elegido)}</h2>
        {!delDia.length && previstas.map((r) => <button key={r.id} type="button" onClick={() => void navegar(`/rutinas/${r.id}`)} className="pulsable flex items-center gap-3 rounded-[20px] bg-carta p-4 text-left"><span className="flex-1"><strong className="block text-[17px] font-semibold">{r.nombre}</strong><span className="text-[15px] text-gris">Previsto</span></span><ChevronRight size={22} className="text-gris" aria-hidden /></button>)}
        {!delDia.length && !previstas.length && <p className="rounded-[18px] bg-carta p-4.5 text-gris">{futuro(elegido) ? 'Día de descanso.' : 'No entrenaste este día.'}</p>}
        {claveDia(elegido) <= claveDia(hoy) && <ResumenDia key={claveDia(elegido)} dia={inicioDia} sesiones={delDia} />}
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
