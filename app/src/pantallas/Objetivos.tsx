import { useLiveQuery } from 'dexie-react-hooks'
import { Award, Check, Lock, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Barra } from '../componentes/Grafica'
import { Hoja } from '../componentes/Hoja'
import { avisar, avisarError, confirmar } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, BotonIcono, CampoNumero, Fichas, Titulo } from '../componentes/ui'
import { bd, nuevoId } from '../datos/bd'
import { leerDatos, revisarObjetivos } from '../datos/entrenar'
import { useEjercicios } from '../datos/usar'
import { diasEntrenados, mejorRacha, rachaSemanas } from '../dominio/entrenos'
import { cuando } from '../dominio/fechas'
import { avance, type Datos, insignias, retos, valorActual } from '../dominio/logros'
import { num } from '../dominio/numeros'
import { esquemaObjetivo, type Objetivo } from '../dominio/tipos'

type Tipo = Objetivo['tipo']
const TIPOS: { valor: Tipo; texto: string; nombre: string; unidad: string; maximo: number; ayuda?: string }[] = [
  { valor: 'fuerza', texto: 'Fuerza', nombre: '', unidad: 'kg', maximo: 1000 },
  { valor: 'peso', texto: 'Peso corporal', nombre: 'Peso corporal', unidad: 'kg', maximo: 400, ayuda: 'Sirve para subir o para bajar. Para ganar músculo, acompáñalo con tus medidas.' },
  { valor: 'volumen', texto: 'Kilos por semana', nombre: 'Kilos en una semana', unidad: 'kg', maximo: 1_000_000, ayuda: 'La suma de peso por repeticiones de todas tus series de la semana.' },
  { valor: 'frecuencia', texto: 'Días por semana', nombre: 'Días en una semana', unidad: 'días', maximo: 7 },
  { valor: 'pasos', texto: 'Pasos en un día', nombre: 'Pasos en un día', unidad: 'pasos', maximo: 200_000 },
]

export function Objetivos() {
  const hoy = new Date()
  const { ver } = useEjercicios()
  const d = useLiveQuery(leerDatos)
  const objetivos = useLiveQuery(async () => (await bd.objetivos.toArray()).sort((a, b) => (a.logrado ?? 0) - (b.logrado ?? 0) || b.creado - a.creado)) ?? []
  const [creando, setCreando] = useState(false)
  if (!d) return null
  const dias = diasEntrenados(d.sesiones)
  const racha = rachaSemanas(dias, d.ajustes.metaSemanal, hoy)
  const mejor = mejorRacha(dias, d.ajustes.metaSemanal)

  return (
    <Pantalla titulo="Objetivos y logros" volver acciones={<BotonIcono etiqueta="Crear objetivo" className="-mr-3" onClick={() => setCreando(true)}><Plus size={26} aria-hidden /></BotonIcono>}>
      <section className="fondo-violeta rounded-3xl p-5 text-white">
        <p className="text-[34px] leading-tight font-bold">{racha} {racha === 1 ? 'semana' : 'semanas'}</p>
        <p className="text-[#e9e2ff]">seguidas entrenando {d.ajustes.metaSemanal} {d.ajustes.metaSemanal === 1 ? 'día' : 'días'} o más{mejor > racha ? `. Tu mejor racha: ${mejor}` : ''}</p>
      </section>
      <section className="flex flex-col gap-3">
        <Titulo>Tus objetivos</Titulo>
        {objetivos.map((o) => {
          const t = TIPOS.find((x) => x.valor === o.tipo)!
          const x = o.ejercicioId ? ver(o.ejercicioId) : undefined
          const nombre = x?.nombre ?? t.nombre
          const unidad = x && x.tipo !== 'peso' ? (x.tipo === 'tiempo' ? 's' : 'rep.') : t.unidad
          const actual = valorActual(o, d, hoy)
          return (
            <article key={o.id} className="flex flex-col gap-2.5 rounded-3xl bg-lila p-4">
              <div className="flex items-start gap-2">
                <div className="flex-1"><h3 className="text-[17px] font-bold">{nombre}</h3><p className="text-[15px] text-gris">{o.logrado ? `Meta de ${num(o.meta)} ${unidad}` : `${actual === undefined ? 'Sin datos' : `Ahora ${num(actual)}`}, meta ${num(o.meta)} ${unidad}`}</p></div>
                <BotonIcono etiqueta={`Borrar objetivo ${nombre}`} className="-mt-2 -mr-2 text-gris" onClick={async () => { if (await confirmar({ titulo: '¿Borrar este objetivo?', boton: 'Borrar', peligro: true })) await bd.objetivos.delete(o.id) }}><Trash2 size={19} aria-hidden /></BotonIcono>
              </div>
              {o.logrado ? <p className="flex items-center gap-2 font-bold text-violeta"><Check size={20} strokeWidth={3} aria-hidden />Logrado: {cuando(new Date(o.logrado)).toLowerCase()}</p> : <Barra parte={avance(o, actual)} nombre={nombre} />}
            </article>
          )
        })}
        <Boton estilo="borde" onClick={() => setCreando(true)}><Plus size={20} aria-hidden />Crear objetivo</Boton>
      </section>
      <section className="flex flex-col gap-3.5">
        <Titulo>Retos de esta semana</Titulo>
        {retos(d, hoy).map((r) => <div key={r.id} className="flex flex-col gap-1.5"><div className="flex items-baseline justify-between gap-3"><strong className="font-semibold">{r.titulo}</strong><span className="shrink-0 text-sm text-gris">{r.texto}</span></div><Barra parte={r.parte} nombre={r.titulo} /></div>)}
      </section>
      <section className="flex flex-col gap-3">
        <Titulo>Insignias</Titulo>
        <ul className="grid grid-cols-2 gap-2.5">
          {insignias(d).map((i) => {
            const si = i.tiene >= i.hace
            return <li key={i.id} className={`flex flex-col gap-2 rounded-3xl p-4 ${si ? 'bg-lila-medio' : 'bg-lila'}`}><span className={`grid size-11 place-items-center rounded-full ${si ? 'bg-violeta text-white' : 'bg-white text-gris'}`}>{si ? <Award size={24} aria-label="Conseguida" /> : <Lock size={19} aria-label="Pendiente" />}</span><strong className="leading-tight font-bold">{i.nombre}</strong><span className="text-sm leading-snug text-gris">{i.texto}</span>{!si && <span className="mt-auto text-sm font-semibold">{num(i.tiene, 0)} de {num(i.hace)}</span>}</li>
          })}
        </ul>
      </section>
      {creando && <Crear datos={d} alCerrar={() => setCreando(false)} />}
    </Pantalla>
  )
}

function Crear({ datos, alCerrar }: { datos: Datos; alCerrar: () => void }) {
  const { todos, ver } = useEjercicios()
  const [tipo, setTipo] = useState<Tipo>('fuerza')
  const [ejercicioId, setEjercicio] = useState('press-banca')
  const [meta, setMeta] = useState<number>()
  const t = TIPOS.find((x) => x.valor === tipo)!
  const suTipo = tipo === 'fuerza' ? ver(ejercicioId).tipo : 'peso'
  const unidad = suTipo === 'peso' ? t.unidad : suTipo === 'tiempo' ? 'segundos' : 'repeticiones'
  const actual = valorActual({ tipo, ejercicioId }, datos, new Date())

  async function guardar() {
    // «Peso» se mide desde tu peso de hoy, porque puede subir o bajar. Lo demás se mide desde cero.
    if (tipo === 'peso' && actual === undefined) return avisar('Anota primero tu peso en «Peso y medidas».')
    if (actual === meta || (tipo !== 'peso' && actual !== undefined && actual >= meta!)) return avisar('Ya llegaste a esa cifra. Elige otra.')
    try {
      await bd.objetivos.add(esquemaObjetivo.parse({ id: nuevoId(), tipo, ejercicioId: tipo === 'fuerza' ? ejercicioId : undefined, inicio: tipo === 'peso' ? actual : 0, meta, creado: Date.now() }))
      await revisarObjetivos()
      avisar('Objetivo creado')
      alCerrar()
    } catch (e) { avisarError(e) }
  }
  return (
    <Hoja titulo="Crear objetivo" alCerrar={alCerrar} pie={<Boton className="w-full" disabled={!meta} onClick={guardar}>Crear objetivo</Boton>}>
      <Fichas etiqueta="Tipo de objetivo" opciones={TIPOS} elegidas={[tipo]} alElegir={(v) => { setTipo(v); setMeta(undefined) }} />
      {tipo === 'fuerza' && <label className="flex flex-col gap-1.5 text-sm font-semibold">Ejercicio<select value={ejercicioId} onChange={(e) => { setEjercicio(e.target.value); setMeta(undefined) }} className="h-13 rounded-2xl bg-lila px-4 text-base font-normal">{[...todos].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</select></label>}
      <CampoNumero key={tipo + ejercicioId} etiqueta={`Meta, ${unidad}`} minimo={1} maximo={suTipo === 'peso' ? t.maximo : 3600} entero={tipo === 'frecuencia' || tipo === 'pasos'} valor={meta} alCambiar={setMeta} ayuda={actual === undefined ? t.ayuda : `Ahora: ${num(actual)}. ${t.ayuda ?? ''}`} />
    </Hoja>
  )
}
