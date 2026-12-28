import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight, Footprints, Ruler } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { bd } from '../datos/bd'
import { logrosDeSesion } from '../datos/records'
import { useAjustes, useEjercicios, useImagen } from '../datos/usar'
import { textoSerie, volumen } from '../dominio/entrenos'
import { claveDia, sumarDias } from '../dominio/fechas'
import { totalPasos } from '../dominio/logros'
import { num } from '../dominio/numeros'
import { CAMPOS_MEDIDA, type Maximo, type Medida, type Sesion } from '../dominio/tipos'
import { Barra } from './Grafica'
import { Llama } from './Llama'
import { ImagenEjercicio } from './ListaEjercicios'

const CAMPOS = [['peso', 'Peso', 'kg'], ...CAMPOS_MEDIDA.map(([c, t]) => [c, t, 'cm'] as const), ['altura', 'Altura', 'cm']] as const

/** Todo lo que quedó guardado de un día: entrenamientos con sus series, pasos, medidas y fotos. */
export function ResumenDia({ dia, sesiones }: { dia: Date; sesiones: Sesion[] }) {
  const desde = dia.getTime()
  const hasta = sumarDias(dia, 1).getTime()
  const d = useLiveQuery(async () => ({
    pasos: totalPasos(await bd.pasos.get(claveDia(dia))),
    medidas: await bd.medidas.where('fecha').between(desde, hasta, true, false).toArray(),
    maximos: await bd.maximos.where('fecha').between(desde, hasta, true, false).toArray(),
    fotos: await bd.fotos.where('tipo').equals('progreso').filter((f) => f.fecha >= desde && f.fecha < hasta).toArray(),
  }), [desde])
  if (!d) return null
  return (
    <>
      {sesiones.map((s) => <Entreno key={s.id} sesion={s} />)}
      <Maximos lista={d.maximos} />
      <PasosDelDia pasos={d.pasos} />
      {d.medidas.map((m) => <MedidasDelDia key={m.id} medida={m} />)}
      {d.fotos.length > 0 && <Link to="/fotos" aria-label="Fotos de este día" className="sin-barra -mx-5 flex gap-2.5 overflow-x-auto px-5">{d.fotos.map((f) => <Foto key={f.id} imagen={f.imagen} />)}</Link>}
    </>
  )
}

/** Los máximos que probaste ese día. */
function Maximos({ lista }: { lista: Maximo[] }) {
  const { ver } = useEjercicios()
  if (!lista.length) return null
  return <ul aria-label="Máximos de este día" className="rounded-[22px] bg-carta px-4 py-1">{lista.map((m) => <li key={m.id} className="flex min-h-13 items-center justify-between gap-3 border-b border-pista last:border-0"><span>Máximo en {ver(m.ejercicioId).nombre.toLowerCase()}</span><strong className="shrink-0 font-semibold">{num(m.peso, 2)} kg</strong></li>)}</ul>
}

function Entreno({ sesion: s }: { sesion: Sesion }) {
  const navegar = useNavigate()
  const { ver } = useEjercicios()
  const datos = useLiveQuery(async () => ({
    series: (await bd.series.where('sesionId').equals(s.id).toArray()).sort((a, b) => a.numero - b.numero),
    records: new Set((await logrosDeSesion(s.id)).map((l) => l.serie.id)),
  }), [s])
  if (!datos) return null
  const { series, records } = datos
  const kilos = volumen(series, (id) => ver(id).tipo)
  return (
    <section aria-label={s.nombre} className="rounded-[26px] bg-carta p-2.5">
      <button type="button" onClick={() => void navegar(`/sesiones/${s.id}`)} className="pulsable flex w-full items-center gap-3 rounded-[18px] bg-verde p-3.5 text-left">
        <span className="min-w-0 flex-1"><strong className="block text-xl leading-tight font-semibold wrap-break-word">{s.nombre}</strong><span className="text-[15px]">{s.ejercicios.length} {s.ejercicios.length === 1 ? 'ejercicio' : 'ejercicios'}, {series.length} {series.length === 1 ? 'serie' : 'series'}{kilos > 0 && ` y ${num(kilos, 0)} kg en total`}</span></span>
        <ChevronRight size={22} className="shrink-0" aria-hidden />
      </button>
      <ul>
        {s.ejercicios.map((e) => {
          const x = ver(e.ejercicioId)
          return (
            <li key={e.ejercicioId} className="flex gap-3 border-b border-pista px-1 py-3 last:border-0 last:pb-1">
              <ImagenEjercicio ejercicio={x} className="size-14" />
              <div className="min-w-0 flex-1">
                <strong className="block text-[17px] leading-snug font-semibold">{x.nombre}</strong>
                <ol aria-label={`Series de ${x.nombre}`} className="mt-1.5 flex flex-wrap gap-1.5">{series.filter((y) => y.ejercicioId === e.ejercicioId).map((y) => <SerieHecha key={y.id} texto={textoSerie(y, x.tipo)} record={records.has(y.id)} />)}</ol>
                {e.nota && <p className="mt-1.5 text-[15px] whitespace-pre-wrap text-gris">{e.nota}</p>}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

const SerieHecha = ({ texto, record }: { texto: string; record: boolean }) => (
  <li className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[15px] font-medium ${record ? 'bg-fuego' : 'bg-fondo'}`}>{record && <><Llama className="h-4.5" /><span className="sr-only">Récord: </span></>}{texto}</li>
)

function PasosDelDia({ pasos }: { pasos?: number }) {
  const { metaPasos } = useAjustes()
  return (
    <Link to="/pasos" className="pulsable flex items-center gap-3.5 rounded-[22px] bg-azul p-4">
      <Footprints size={26} className="shrink-0" aria-hidden />
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        {/* Sin medición no se escribe 0: parecería que no caminaste */}
        <span className="flex items-baseline justify-between gap-3"><strong className="text-xl font-semibold">{pasos === undefined ? 'Sin datos de pasos' : `${num(pasos)} pasos`}</strong>{pasos !== undefined && <span className="text-sm">{pasos >= metaPasos ? 'Meta cumplida' : `de ${num(metaPasos)}`}</span>}</span>
        {pasos !== undefined && <Barra clara parte={pasos / metaPasos} nombre="Pasos del día" />}
      </span>
    </Link>
  )
}

function MedidasDelDia({ medida: m }: { medida: Medida }) {
  return (
    <Link to="/medidas" className="pulsable flex items-center gap-3.5 rounded-[22px] bg-arena p-4">
      <Ruler size={26} className="shrink-0" aria-hidden />
      <span className="min-w-0 flex-1 text-[17px] font-semibold">{CAMPOS.filter(([c]) => m[c] !== undefined).map(([c, t, u]) => `${t} ${num(m[c]!)} ${u}`).join(', ')}</span>
    </Link>
  )
}

function Foto({ imagen }: { imagen: Blob }) {
  const url = useImagen(imagen)
  return url ? <img src={url} alt="" className="h-40 rounded-[18px] object-cover" /> : null
}
