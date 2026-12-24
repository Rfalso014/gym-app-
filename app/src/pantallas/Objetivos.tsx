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
import { avance, type Datos, describirObjetivo, insignias, retos, valorActual } from '../dominio/logros'
import { num } from '../dominio/numeros'
import { type CampoMedida, CAMPOS_MEDIDA, esquemaMedida, esquemaObjetivo, type Objetivo } from '../dominio/tipos'

type Tipo = Objetivo['tipo']
const TIPOS: { valor: Tipo; texto: string; maximo: number; ayuda?: string }[] = [
  { valor: 'peso', texto: 'Peso corporal', maximo: 400, ayuda: 'Sirve para subir o para bajar. Para ganar músculo, acompáñalo con tus medidas.' },
  { valor: 'medida', texto: 'Una medida', maximo: 300, ayuda: 'Sirve para subir o para bajar.' },
  { valor: 'fuerza', texto: 'Fuerza', maximo: 1000 },
  { valor: 'volumen', texto: 'Kilos por semana', maximo: 1_000_000, ayuda: 'La suma de peso por repeticiones de todas tus series de la semana.' },
  { valor: 'frecuencia', texto: 'Días por semana', maximo: 7 },
  { valor: 'pasos', texto: 'Pasos en un día', maximo: 200_000 },
]
/** Estas pueden subir o bajar: se miden desde el valor de hoy. Las demás, desde cero. */
const DESDE_HOY: Tipo[] = ['peso', 'medida']
const COLORES = ['bg-verde', 'bg-azul', 'bg-melocoton', 'bg-arena']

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
    <Pantalla titulo="Metas" acciones={<BotonIcono etiqueta="Crear meta" className="bg-verde" onClick={() => setCreando(true)}><Plus size={26} aria-hidden /></BotonIcono>}>
      <section className="flex flex-col gap-3">
        {objetivos.length === 0 && <p className="rounded-[22px] bg-carta p-4.5 leading-relaxed text-gris"><strong className="block text-lg font-semibold text-tinta">Ponte una meta</strong>Tu peso, tu cintura, los kilos de un ejercicio… Aquí verás cuánto te falta.</p>}
        {objetivos.map((o, i) => {
          const { nombre, unidad } = describirObjetivo(o, ver)
          const actual = valorActual(o, d, hoy)
          return (
            <article key={o.id} className={`flex flex-col gap-2 rounded-[22px] p-4.5 ${COLORES[i % COLORES.length]}`}>
              <div className="flex items-start gap-2">
                <h2 className="min-w-0 flex-1 text-[17px] font-semibold">{nombre}</h2>
                <BotonIcono etiqueta={`Borrar meta ${nombre}`} className="-mt-3 -mr-3" onClick={async () => { if (await confirmar({ titulo: '¿Borrar esta meta?', boton: 'Borrar', peligro: true })) await bd.objetivos.delete(o.id) }}><Trash2 size={19} aria-hidden /></BotonIcono>
              </div>
              {o.logrado ? <p className="flex items-center gap-2 font-semibold"><Check size={21} strokeWidth={3} aria-hidden />{num(o.meta)} {unidad}, logrado: {cuando(new Date(o.logrado)).toLowerCase()}</p> : (
                <>
                  <p><strong className="text-[34px] leading-none font-semibold">{actual === undefined ? '–' : num(actual)}</strong> {unidad}</p>
                  <Barra clara parte={avance(o, actual)} nombre={nombre} />
                  <p className="flex justify-between text-sm"><span>{DESDE_HOY.includes(o.tipo) ? `Inicio: ${num(o.inicio)}` : ''}</span><span>Meta: {num(o.meta)} {unidad}</span></p>
                </>
              )}
            </article>
          )
        })}
        <Boton onClick={() => setCreando(true)}><Plus size={20} aria-hidden />Crear una meta</Boton>
      </section>
      <section className="rounded-[22px] bg-arena p-5">
        <p className="text-[34px] leading-tight font-semibold">{racha} {racha === 1 ? 'semana' : 'semanas'}</p>
        <p>seguidas entrenando {d.ajustes.metaSemanal} {d.ajustes.metaSemanal === 1 ? 'día' : 'días'} o más{mejor > racha ? `. Tu mejor racha: ${mejor}` : ''}</p>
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
            return <li key={i.id} className={`flex flex-col gap-2 rounded-[22px] p-4 ${si ? 'bg-verde' : 'bg-carta'}`}><span className={`grid size-11 place-items-center rounded-full ${si ? 'bg-acento text-sobre' : 'bg-fondo text-gris'}`}>{si ? <Award size={24} aria-label="Conseguida" /> : <Lock size={19} aria-label="Pendiente" />}</span><strong className="leading-tight font-semibold">{i.nombre}</strong><span className="text-sm leading-snug text-gris">{i.texto}</span>{!si && <span className="mt-auto text-sm font-semibold">{num(i.tiene, 0)} de {num(i.hace)}</span>}</li>
          })}
        </ul>
      </section>
      {creando && <Crear datos={d} alCerrar={() => setCreando(false)} />}
    </Pantalla>
  )
}

function Crear({ datos, alCerrar }: { datos: Datos; alCerrar: () => void }) {
  const { todos, ver } = useEjercicios()
  const [tipo, setTipo] = useState<Tipo>('peso')
  const [ejercicioId, setEjercicio] = useState('press-banca')
  const [medida, setMedida] = useState<CampoMedida>('cintura')
  const [meta, setMeta] = useState<number>()
  const [deHoy, setDeHoy] = useState<number>() // si nunca lo has medido, se pregunta aquí mismo
  const t = TIPOS.find((x) => x.valor === tipo)!
  const o = { tipo, ejercicioId: tipo === 'fuerza' ? ejercicioId : undefined, medida: tipo === 'medida' ? medida : undefined }
  const { unidad } = describirObjetivo(o, ver)
  const anotado = valorActual(o, datos, new Date())
  const desdeHoy = DESDE_HOY.includes(tipo)
  const actual = anotado ?? (desdeHoy ? deHoy : undefined)
  const minimo = tipo === 'peso' ? 20 : tipo === 'medida' ? 10 : 1
  const limpiar = () => { setMeta(undefined); setDeHoy(undefined) }

  async function guardar() {
    if (actual === meta || (!desdeHoy && actual !== undefined && actual >= meta!)) return avisar('Ya llegaste a esa cifra. Elige otra.')
    try {
      const nueva = esquemaObjetivo.parse({ ...o, id: nuevoId(), inicio: desdeHoy ? actual : 0, meta, creado: Date.now() })
      await bd.transaction('rw', bd.objetivos, bd.medidas, async () => {
        if (desdeHoy && anotado === undefined) await bd.medidas.add(esquemaMedida.parse({ id: nuevoId(), fecha: Date.now(), [tipo === 'peso' ? 'peso' : medida]: deHoy }))
        await bd.objetivos.add(nueva)
      })
      await revisarObjetivos()
      avisar('Meta creada')
      alCerrar()
    } catch (e) { avisarError(e) }
  }
  return (
    <Hoja titulo="Crear una meta" alCerrar={alCerrar} pie={<Boton className="w-full" disabled={!meta || (desdeHoy && actual === undefined)} onClick={guardar}>Guardar meta</Boton>}>
      <Fichas etiqueta="Tipo de meta" opciones={TIPOS} elegidas={[tipo]} alElegir={(v) => { setTipo(v); limpiar() }} />
      {tipo === 'fuerza' && <label className="flex flex-col gap-1.5 text-sm font-semibold">Ejercicio<select value={ejercicioId} onChange={(e) => { setEjercicio(e.target.value); limpiar() }} className="h-13 w-full min-w-0 rounded-2xl bg-carta px-4 text-base font-normal">{[...todos].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</select></label>}
      {tipo === 'medida' && <div className="flex flex-col gap-2"><h3 className="text-sm font-semibold">¿Cuál?</h3><Fichas etiqueta="Medida" opciones={CAMPOS_MEDIDA.map(([valor, texto]) => ({ valor, texto }))} elegidas={[medida]} alElegir={(v) => { setMedida(v); limpiar() }} /></div>}
      {desdeHoy && anotado === undefined && <CampoNumero key={`hoy${tipo}${medida}`} etiqueta={`Ahora tienes, ${unidad}`} minimo={minimo} maximo={t.maximo} valor={deHoy} alCambiar={setDeHoy} />}
      <CampoNumero key={tipo + ejercicioId + medida} etiqueta={`Quieres llegar a, ${unidad}`} minimo={minimo} maximo={tipo === 'fuerza' && unidad !== 'kg' ? 3600 : t.maximo} entero={tipo === 'frecuencia' || tipo === 'pasos'} valor={meta} alCambiar={setMeta} ayuda={anotado === undefined ? t.ayuda : `Ahora: ${num(anotado)}. ${t.ayuda ?? ''}`} />
    </Hoja>
  )
}
