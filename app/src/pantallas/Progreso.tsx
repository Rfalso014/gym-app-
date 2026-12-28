import { useLiveQuery } from 'dexie-react-hooks'
import { CalendarDays, Camera, ChartNoAxesColumn, Footprints, Ruler, TrendingDown, TrendingUp, Trophy } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { FilaEnlace } from '../componentes/Enlaces'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { Grafica } from '../componentes/Grafica'
import { ImagenEjercicio } from '../componentes/ListaEjercicios'
import { CuerpoTrabajado } from '../componentes/MapaMuscular'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, Pestanas, Titulo } from '../componentes/ui'
import { leerDatos } from '../datos/entrenar'
import { useEjercicios } from '../datos/usar'
import { mejorSerie, textoSerie } from '../dominio/entrenos'
import { cuando, sumarDias } from '../dominio/fechas'
import { num } from '../dominio/numeros'
import { curvaFuerza, meses, resumen, semanas, seriesPorMusculo } from '../dominio/progreso'

const RANGOS = { '3 meses': 90, '1 año': 365, Todo: Infinity } as const
type Rango = keyof typeof RANGOS
const DATOS = { Entrenos: ['entrenos', ''], Series: ['series', ''], Kilos: ['kilos', 'kg'] } as const

/** 12.480 → «12,5k»: en una tarjeta estrecha no caben más cifras. El número exacto está en la gráfica. */
const corto = (n: number) => (n >= 10_000 ? `${num(n / 1000)}k` : num(n, 0))

export function Progreso() {
  const navegar = useNavigate()
  const hoy = new Date()
  const { ver } = useEjercicios()
  const d = useLiveQuery(leerDatos)
  const [rango, setRango] = useState<Rango>('3 meses')
  const [elegido, setElegido] = useState<string>()
  const [periodo, setPeriodo] = useState<'Semanas' | 'Meses'>('Semanas')
  const [dato, setDato] = useState<keyof typeof DATOS>('Entrenos')
  const [todos, setTodos] = useState(false) // ver todos los récords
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
  const totales = (periodo === 'Semanas' ? semanas(8, hoy) : meses(6, hoy)).map((p) => ({ ...p, ...resumen(p, d.sesiones, series, d.tipoDe) }))
  const musculos = seriesPorMusculo(series, (x) => ver(x).grupo, sumarDias(hoy, -30).getTime())
  const records = hechos.map((x) => ({ x: ver(x), s: mejorSerie(series.filter((s) => s.ejercicioId === x), ver(x).tipo) })).filter((r) => r.s)

  return (
    <Pantalla titulo="Tu progreso">
      {!series.length && <EstadoVacio Icono={ChartNoAxesColumn} titulo="Aún no hay nada que comparar" texto="Termina un entrenamiento y aquí verás cómo cambia tu fuerza."><Boton onClick={() => void navegar('/rutinas')}>Ver rutinas</Boton></EstadoVacio>}
      {ejercicio && (
        <>
          <section className="flex flex-col gap-3">
            <Pestanas opciones={['Semanas', 'Meses'] as const} elegida={periodo} alElegir={setPeriodo} />
            {/* Las tarjetas también eligen qué se dibuja debajo */}
            <div role="group" aria-label="Dato de la gráfica" className="grid grid-cols-3 gap-2.5">
              {(Object.keys(DATOS) as (keyof typeof DATOS)[]).map((k) => {
                const [antes, ahora] = totales.slice(-2).map((p) => p[DATOS[k][0]]) as [number, number]
                const si = k === dato
                return (
                  <button key={k} type="button" aria-pressed={si} onClick={() => setDato(k)} className={`pulsable min-w-0 rounded-[22px] p-3.5 text-left ${si ? 'bg-acento text-sobre' : 'bg-carta'}`}>
                    <span className="text-[15px] font-medium">{k}</span>
                    <strong className="block text-[28px] leading-tight font-semibold tabular-nums">{corto(ahora)}</strong>
                    <span className={`block text-[13px] ${si ? '' : 'text-gris'}`}>antes {corto(antes)}</span>
                  </button>
                )
              })}
            </div>
            <div className="rounded-[26px] bg-verde p-4">
              <Grafica key={periodo + dato} puntos={totales.map((p) => ({ etiqueta: p.nombre, detalle: periodo === 'Semanas' ? `Semana del ${p.nombre}` : p.nombre, valor: p[campo] }))} tipo="barras" unidad={unidadDato} nombre={dato} />
            </div>
          </section>

          {musculos.length > 0 && (
            <section className="flex flex-col gap-3">
              <Titulo extra="Últimos 30 días">Qué has trabajado</Titulo>
              <div className="flex items-center gap-4 rounded-[26px] bg-melocoton p-4">
                <CuerpoTrabajado fuerza={(g) => (musculos.find(([x]) => x === g)?.[1] ?? 0) / musculos[0]![1]} className="h-44 shrink-0" />
                <ul className="flex min-w-0 flex-1 flex-col gap-2.5">
                  {musculos.slice(0, 5).map(([g, n]) => <li key={g}><span className="flex justify-between gap-2 text-[15px] font-medium"><span>{g}</span><span className="tabular-nums">{n}</span></span><span aria-hidden className="mt-1 block h-2 overflow-hidden rounded-full bg-fondo"><span className="crece block h-full rounded-full bg-musculo" style={{ width: `${(n / musculos[0]![1]) * 100}%` }} /></span></li>)}
                </ul>
              </div>
              <p className="-mt-1 text-sm text-gris">Series de cada músculo. Cuanto más fuerte el color, más lo trabajaste.</p>
            </section>
          )}

          <section className="flex flex-col gap-3">
            <Titulo>Tu fuerza</Titulo>
            <div className="flex flex-col gap-3.5 rounded-[26px] bg-azul p-4">
              <div className="flex items-center gap-3">
                <ImagenEjercicio ejercicio={ejercicio} className="size-16" />
                <select aria-label="Ejercicio" value={id} onChange={(e) => setElegido(e.target.value)} className="h-13 min-w-0 flex-1 rounded-2xl border-x-12 border-transparent bg-fondo text-[17px] font-semibold">{hechos.map((x) => <option key={x} value={x}>{ver(x).nombre}</option>)}</select>
              </div>
              {curva.length ? <Grafica key={`${id}${rango}`} puntos={curva} tipo="linea" unidad={unidad} nombre={`Mejor serie de ${ejercicio.nombre}`} /> : <p className="py-6 text-center">No lo hiciste en este periodo.</p>}
              {cambio !== 0 && <p className="flex items-center gap-2 self-start rounded-full bg-fondo px-3.5 py-1.5 text-[15px] font-semibold">{cambio > 0 ? <TrendingUp size={18} aria-hidden /> : <TrendingDown size={18} aria-hidden />}{cambio > 0 ? '+' : '−'}{num(Math.abs(cambio))} {unidad} en este periodo</p>}
              <Pestanas opciones={Object.keys(RANGOS) as Rango[]} elegida={rango} alElegir={setRango} />
              <p className="text-sm">Tu serie más {ejercicio.tipo === 'peso' ? 'pesada' : 'larga'} de cada día.</p>
            </div>
          </section>

          {records.length > 0 && (
            <section className="flex flex-col gap-3">
              <Titulo>Tus récords</Titulo>
              <ul className="grid grid-cols-2 gap-2.5">
                {(todos ? records : records.slice(0, 4)).map(({ x, s }) => (
                  <li key={x.id}><button type="button" onClick={() => void navegar(`/ejercicios/${x.id}`)} className="pulsable flex h-full w-full flex-col items-start gap-2 rounded-[22px] bg-arena p-3.5 text-left">
                    <span className="flex w-full items-center justify-between"><ImagenEjercicio ejercicio={x} className="size-14" /><Trophy size={22} aria-hidden /></span>
                    <strong className="text-xl leading-tight font-semibold">{textoSerie(s!, x.tipo)}</strong>
                    <span className="mt-auto text-sm">{x.nombre}<br />{cuando(new Date(s!.fecha))}</span>
                  </button></li>
                ))}
              </ul>
              {records.length > 4 && <Boton estilo="suave" onClick={() => setTodos(!todos)}>{todos ? 'Ver menos' : `Ver los ${records.length}`}</Boton>}
            </section>
          )}
        </>
      )}
      <section className="rounded-[22px] bg-carta px-4 py-1">
        <FilaEnlace Icono={CalendarDays} titulo="Calendario" texto="Qué hiciste cada día" ruta="/calendario" />
        <FilaEnlace Icono={Ruler} titulo="Peso y medidas" texto="Peso, cintura, brazo y más" ruta="/medidas" />
        <FilaEnlace Icono={Camera} titulo="Fotos" texto="Compara antes y después" ruta="/fotos" />
        <FilaEnlace Icono={Footprints} titulo="Pasos" texto="Día a día" ruta="/pasos" />
      </section>
    </Pantalla>
  )
}
