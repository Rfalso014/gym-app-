import { ChevronRight, Plus } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { useNavigate } from 'react-router'
import { HojaMaximo } from '../componentes/HojaMaximo'
import { Hoja } from '../componentes/Hoja'
import { ImagenEjercicio, ListaEjercicios } from '../componentes/ListaEjercicios'
import { avisar } from '../componentes/Mensajes'
import { Boton, Fichas, Titulo } from '../componentes/ui'
import { UltimosLogros, ultimosLogros } from '../componentes/UltimosLogros'
import { useEjercicios } from '../datos/usar'
import { mejorSerie, textoSerie } from '../dominio/entrenos'
import { cuando } from '../dominio/fechas'
import type { Datos } from '../dominio/logros'
import { num } from '../dominio/numeros'
import { subidasDeMaximo } from '../dominio/records'
import { type Ejercicio, EQUIPOS } from '../dominio/tipos'

const TODOS = 'Todos'
const POCOS = 5

/** Los dos récords, cada uno en su sitio: lo que levantas una vez y lo que haces en tus series. */
export function ProgresoRecords({ d }: { d: Datos }) {
  const navegar = useNavigate()
  const { ver } = useEjercicios()
  const [equipo, setEquipo] = useState<Ejercicio['equipo'] | typeof TODOS>(TODOS)
  const [eligiendo, setEligiendo] = useState(false)
  const [probando, setProbando] = useState<Ejercicio>()

  const subidas = subidasDeMaximo(d.maximos)
  const hechas = d.series.filter((s) => s.hecha)
  const pesada = (id: string) => mejorSerie(hechas.filter((s) => s.ejercicioId === id), ver(id).tipo)
  const enSerie = [...new Set(hechas.map((s) => s.ejercicioId))].flatMap((id) => { const s = pesada(id); return s ? [{ x: ver(id), s }] : [] }).sort((a, b) => b.s.fecha - a.s.fecha)
  // El más reciente de cada ejercicio
  const maximos = [...new Set([...subidas].reverse().map((m) => m.maximo.ejercicioId))].map((id) => ({ x: ver(id), m: subidas.filter((y) => y.maximo.ejercicioId === id).at(-1)!.maximo }))

  const ultimos = ultimosLogros(d, 3)
  const usados = EQUIPOS.filter((q) => [...enSerie, ...maximos].some(({ x }) => x.equipo === q))
  const elegidos = ({ x }: { x: Ejercicio }) => equipo === TODOS || x.equipo === equipo

  return (
    <>
      {ultimos.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <Titulo>Lo último que superaste</Titulo>
          <UltimosLogros lista={ultimos} />
        </section>
      )}
      {usados.length > 1 && <Fichas enLinea etiqueta="Equipo" opciones={[TODOS, ...usados].map((v) => ({ valor: v as typeof equipo, texto: v }))} elegidas={[equipo]} alElegir={setEquipo} />}

      <Lista titulo="Máximos" texto="Lo más que has levantado una sola vez. Los pruebas y los anotas tú." vacio="Aún no has anotado ninguno."
        filas={maximos.filter(elegidos).map(({ x, m }) => <Fila key={x.id} ejercicio={x} valor={`${num(m.peso, 2)} kg`} fecha={m.fecha} alPulsar={() => setProbando(x)} />)}>
        <Boton estilo="borde" onClick={() => setEligiendo(true)}><Plus size={20} aria-hidden />Anotar un máximo</Boton>
      </Lista>
      <Lista titulo="En serie" texto="Tu serie más pesada de cada ejercicio. Se calculan solos." vacio="Termina un entrenamiento y aparecerán aquí."
        filas={enSerie.filter(elegidos).map(({ x, s }) => <Fila key={x.id} ejercicio={x} valor={textoSerie(s, x.tipo)} fecha={s.fecha} alPulsar={() => void navegar(`/ejercicios/${x.id}`)} />)} />

      {eligiendo && (
        <Hoja titulo="¿En qué ejercicio?" alCerrar={() => setEligiendo(false)}>
          <ListaEjercicios añadir alElegir={(x) => {
            if (x.tipo === 'tiempo') return avisar('Ese ejercicio se mide en segundos: no tiene máximo de kilos')
            setEligiendo(false)
            setProbando(x)
          }} />
        </Hoja>
      )}
      {probando && <HojaMaximo ejercicio={probando} masPesado={pesada(probando.id)?.peso} alCerrar={() => setProbando(undefined)} />}
    </>
  )
}

function Lista({ titulo, texto, vacio, filas, children }: { titulo: string; texto: string; vacio: string; filas: ReactNode[]; children?: ReactNode }) {
  const [todas, setTodas] = useState(false)
  return (
    <section aria-label={titulo} className="flex flex-col gap-2.5">
      <div><Titulo>{titulo}</Titulo><p className="text-[15px] text-gris">{texto}</p></div>
      {filas.length ? <ul className="rounded-[22px] bg-carta px-3 py-1">{todas ? filas : filas.slice(0, POCOS)}</ul> : <p className="rounded-[18px] bg-carta p-4 text-gris">{vacio}</p>}
      {filas.length > POCOS && <Boton estilo="suave" onClick={() => setTodas(!todas)}>{todas ? 'Ver menos' : `Ver los ${filas.length}`}</Boton>}
      {children}
    </section>
  )
}

function Fila({ ejercicio: x, valor, fecha, alPulsar }: { ejercicio: Ejercicio; valor: string; fecha: number; alPulsar: () => void }) {
  return (
    <li className="border-b border-pista last:border-0">
      <button type="button" onClick={alPulsar} className="pulsable flex w-full items-center gap-3 py-2.5 text-left">
        <ImagenEjercicio ejercicio={x} className="size-13" />
        <span className="min-w-0 flex-1"><span className="block leading-snug font-semibold">{x.nombre}</span><span className="text-sm text-gris">{x.equipo}, {cuando(new Date(fecha)).toLowerCase()}</span></span>
        <strong className="shrink-0 text-lg font-semibold tabular-nums">{valor}</strong><ChevronRight size={20} className="-ml-1 shrink-0 text-gris" aria-hidden />
      </button>
    </li>
  )
}
