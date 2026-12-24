import { useLiveQuery } from 'dexie-react-hooks'
import { CalendarDays, Camera, ChartNoAxesColumn, Footprints, Ruler, Trophy } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { FilaEnlace } from '../componentes/Enlaces'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { Grafica } from '../componentes/Grafica'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, Pestanas, Titulo } from '../componentes/ui'
import { leerDatos } from '../datos/entrenar'
import { useEjercicios } from '../datos/usar'
import { mejorSerie, textoSerie } from '../dominio/entrenos'
import { cuando, sumarDias } from '../dominio/fechas'
import { num } from '../dominio/numeros'
import { curvaFuerza, meses, resumen, semanas } from '../dominio/progreso'

const RANGOS = { '3 meses': 90, '1 año': 365, Todo: Infinity } as const
type Rango = keyof typeof RANGOS
const DATOS = { Entrenos: ['entrenos', ''], Series: ['series', ''], Kilos: ['kilos', 'kg'] } as const

export function Progreso() {
  const navegar = useNavigate()
  const hoy = new Date()
  const { ver } = useEjercicios()
  const d = useLiveQuery(leerDatos)
  const [rango, setRango] = useState<Rango>('3 meses')
  const [elegido, setElegido] = useState<string>()
  const [periodo, setPeriodo] = useState<'Semanas' | 'Meses'>('Semanas')
  const [dato, setDato] = useState<keyof typeof DATOS>('Entrenos')
  if (!d) return null

  const series = d.series.filter((s) => s.hecha && d.sesiones.some((x) => x.id === s.sesionId && x.fin))
  // Cuántas veces has hecho cada ejercicio: el más repetido se muestra primero
  const veces = new Map<string, number>()
  for (const s of series) veces.set(s.ejercicioId, (veces.get(s.ejercicioId) ?? 0) + 1)
  const hechos = [...veces].sort((a, b) => b[1] - a[1]).map(([id]) => id)
  const id = elegido ?? hechos[0]
  const ejercicio = id ? ver(id) : undefined
  const desde = RANGOS[rango] === Infinity ? 0 : sumarDias(hoy, -RANGOS[rango]).getTime()
  const curva = ejercicio ? curvaFuerza(series.filter((s) => s.ejercicioId === id), ejercicio.tipo, desde) : []
  const cambio = curva.length > 1 ? curva.at(-1)!.valor! - curva[0]!.valor! : 0
  const unidad = ejercicio?.tipo === 'peso' ? 'kg' : ejercicio?.tipo === 'tiempo' ? 's' : 'rep.'

  const [campo, unidadDato] = DATOS[dato]
  const periodos = (periodo === 'Semanas' ? semanas(8, hoy) : meses(6, hoy)).map((p) => ({ ...p, valor: resumen(p, d.sesiones, series, d.tipoDe)[campo] }))
  const [antes, ahora] = periodos.slice(-2).map((p) => p.valor) as [number, number]
  const records = hechos.map((x) => ({ x: ver(x), s: mejorSerie(series.filter((s) => s.ejercicioId === x), ver(x).tipo) })).filter((r) => r.s)

  return (
    <Pantalla titulo="Tu progreso">
      {!series.length && <EstadoVacio Icono={ChartNoAxesColumn} titulo="Aún no hay nada que comparar" texto="Termina un entrenamiento y aquí verás cómo cambia tu fuerza."><Boton onClick={() => void navegar('/rutinas')}>Ver rutinas</Boton></EstadoVacio>}
      {ejercicio && (
        <>
          <section className="flex flex-col gap-3.5 rounded-[22px] bg-azul p-4">
            <select aria-label="Ejercicio" value={id} onChange={(e) => setElegido(e.target.value)} className="h-12 w-full rounded-2xl bg-fondo px-3.5 text-[17px] font-semibold">{hechos.map((x) => <option key={x} value={x}>{ver(x).nombre}</option>)}</select>
            <div className="rounded-[18px]"><Pestanas opciones={Object.keys(RANGOS) as Rango[]} elegida={rango} alElegir={setRango} /></div>
            {curva.length ? <Grafica key={`${id}${rango}`} puntos={curva} tipo="linea" unidad={unidad} nombre={`Mejor serie de ${ejercicio.nombre}`} /> : <p className="py-6 text-center text-gris">No lo hiciste en este periodo.</p>}
            <p className="text-sm text-gris">Tu serie más {ejercicio.tipo === 'peso' ? 'pesada' : 'larga'} de cada día.{cambio !== 0 && <strong className="text-tinta"> {cambio > 0 ? '+' : '−'}{num(Math.abs(cambio))} {unidad} en este periodo.</strong>}</p>
          </section>

          <section className="flex flex-col gap-3">
            <Titulo>Actividad</Titulo>
            <Pestanas opciones={['Semanas', 'Meses'] as const} elegida={periodo} alElegir={setPeriodo} />
            <Pestanas opciones={Object.keys(DATOS) as (keyof typeof DATOS)[]} elegida={dato} alElegir={setDato} />
            <Grafica key={periodo + dato} puntos={periodos.map((p) => ({ etiqueta: p.nombre, detalle: periodo === 'Semanas' ? `Semana del ${p.nombre}` : p.nombre, valor: p.valor }))} tipo="barras" unidad={unidadDato} nombre={dato} />
            <p className="text-sm text-gris">{periodo === 'Semanas' ? 'Esta semana' : 'Este mes'}: {num(ahora, 0)} {unidadDato}. {periodo === 'Semanas' ? 'La anterior' : 'El anterior'}: {num(antes, 0)} {unidadDato}.</p>
          </section>

          <section className="flex flex-col gap-1">
            <Titulo>Tus récords</Titulo>
            <ul>{records.map(({ x, s }) => <li key={x.id}><button type="button" onClick={() => void navegar(`/ejercicios/${x.id}`)} className="flex min-h-14 w-full items-center gap-3 border-b border-pista py-2 text-left"><Trophy size={20} className="shrink-0 text-acento" aria-hidden /><span className="min-w-0 flex-1"><strong className="block font-semibold">{x.nombre}</strong><span className="text-sm text-gris">{cuando(new Date(s!.fecha))}</span></span><strong className="shrink-0 font-semibold">{textoSerie(s!, x.tipo)}</strong></button></li>)}</ul>
          </section>
        </>
      )}
      <section className="rounded-[22px] bg-carta px-4 py-1">
        <FilaEnlace Icono={CalendarDays} titulo="Calendario" texto="Qué días entrenaste" ruta="/calendario" />
        <FilaEnlace Icono={Ruler} titulo="Peso y medidas" texto="Peso, cintura, brazo y más" ruta="/medidas" />
        <FilaEnlace Icono={Camera} titulo="Fotos" texto="Compara antes y después" ruta="/fotos" />
        <FilaEnlace Icono={Footprints} titulo="Pasos" texto="Día a día" ruta="/pasos" />
      </section>
    </Pantalla>
  )
}
