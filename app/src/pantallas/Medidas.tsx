import { useLiveQuery } from 'dexie-react-hooks'
import { Pencil, Plus, Ruler } from 'lucide-react'
import { useState } from 'react'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { Grafica } from '../componentes/Grafica'
import { Hoja } from '../componentes/Hoja'
import { avisar, avisarError, confirmar } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, BotonIcono, Campo, CampoNumero, Titulo } from '../componentes/ui'
import { bd, nuevoId } from '../datos/bd'
import { revisarObjetivos } from '../datos/entrenar'
import { claveDia, cuando, deClave } from '../dominio/fechas'
import { num } from '../dominio/numeros'
import { curvaMedida } from '../dominio/progreso'
import { CAMPOS_MEDIDA, esquemaMedida, type Medida } from '../dominio/tipos'

const CAMPOS = [['peso', 'Peso'], ...CAMPOS_MEDIDA, ['altura', 'Altura']] as const
type Clave = (typeof CAMPOS)[number][0]
const unidad = (c: Clave) => (c === 'peso' ? 'kg' : 'cm')

export function Medidas() {
  const medidas = useLiveQuery(() => bd.medidas.orderBy('fecha').reverse().toArray())
  const [campo, setCampo] = useState<Clave>('peso')
  const [editando, setEditando] = useState<Medida>()
  const nueva = () => setEditando({ id: '', fecha: Date.now() })
  const curva = curvaMedida(medidas ?? [], campo)
  const cambio = curva.length > 1 ? curva.at(-1)!.valor! - curva[0]!.valor! : undefined

  return (
    <Pantalla titulo="Peso y medidas" volver acciones={<BotonIcono etiqueta="Anotar medidas" className="bg-verde" onClick={nueva}><Plus size={26} aria-hidden /></BotonIcono>}>
      {medidas?.length === 0 ? <EstadoVacio Icono={Ruler} titulo="Anota tu punto de partida" texto="Basta con tu peso. Las demás medidas son opcionales."><Boton onClick={nueva}>Anotar medidas</Boton></EstadoVacio> : (
        <>
          <div role="group" aria-label="Medida" className="grid grid-cols-2 gap-3">
            {CAMPOS.map(([c, texto]) => {
              const ultima = medidas?.find((m) => m[c] !== undefined)?.[c]
              return <button key={c} type="button" aria-pressed={c === campo} onClick={() => setCampo(c)} className={`pulsable rounded-[22px] p-4 text-left ${c === campo ? 'bg-verde ring-2 ring-acento ring-inset' : 'bg-carta'}`}><span className="text-[15px] font-medium">{texto}</span><strong className="block text-[26px] leading-tight font-semibold">{ultima === undefined ? '–' : num(ultima)} <span className="text-base font-normal">{unidad(c)}</span></strong></button>
            })}
          </div>
          <Boton onClick={nueva}><Pencil size={19} aria-hidden />Anotar las de hoy</Boton>
          <section className="rounded-[22px] bg-azul p-4">
            <h2 className="font-semibold">{CAMPOS.find(([c]) => c === campo)![1]}</h2>
            {curva.length ? <Grafica key={campo} puntos={curva} tipo="linea" unidad={unidad(campo)} nombre={campo} /> : <p className="py-8 text-center">No has anotado esta medida.</p>}
            {cambio !== undefined && <p className="mt-2 text-sm text-gris">Desde la primera: <strong className="text-tinta">{cambio > 0 ? '+' : cambio < 0 ? '−' : ''}{num(Math.abs(cambio))} {unidad(campo)}</strong></p>}
          </section>
          <section>
            <Titulo>Todas</Titulo>
            <ul>{medidas?.map((m) => <li key={m.id}><button type="button" onClick={() => setEditando(m)} className="flex min-h-14 w-full items-center justify-between gap-4 border-b border-pista py-2.5 text-left"><strong className="shrink-0 font-semibold">{cuando(new Date(m.fecha))}</strong><span className="text-right text-[15px] text-gris">{CAMPOS.filter(([c]) => m[c] !== undefined).map(([c, t]) => `${t} ${num(m[c]!)} ${unidad(c)}`).join(', ')}</span></button></li>)}</ul>
          </section>
        </>
      )}
      {editando && <Formulario inicial={editando} alCerrar={() => setEditando(undefined)} />}
    </Pantalla>
  )
}

function Formulario({ inicial, alCerrar }: { inicial: Medida; alCerrar: () => void }) {
  const [m, setM] = useState(inicial)
  const vacia = CAMPOS.every(([c]) => m[c] === undefined)
  async function guardar() {
    try {
      await bd.medidas.put(esquemaMedida.parse({ ...m, id: m.id || nuevoId() }))
      await revisarObjetivos()
      avisar('Medidas guardadas')
      alCerrar()
    } catch (e) { avisarError(e) }
  }
  async function borrar() {
    if (!(await confirmar({ titulo: '¿Borrar estas medidas?', boton: 'Borrar', peligro: true }))) return
    await bd.medidas.delete(m.id)
    alCerrar()
  }
  return (
    <Hoja titulo={m.id ? 'Corregir medidas' : 'Anotar medidas'} alCerrar={alCerrar} pie={<div className="flex gap-2.5">{m.id && <Boton estilo="peligro" className="flex-1" onClick={borrar}>Borrar</Boton>}<Boton className="flex-1" disabled={vacia} onClick={guardar}>Guardar</Boton></div>}>
      <Campo etiqueta="Día" type="date" max={claveDia(new Date())} value={claveDia(new Date(m.fecha))} onChange={(e) => { if (e.target.value && e.target.value <= claveDia(new Date())) setM({ ...m, fecha: deClave(e.target.value).getTime() }) }} />
      <div className="grid grid-cols-2 gap-3">
        <CampoNumero etiqueta="Peso, kg" minimo={20} maximo={400} valor={m.peso} alCambiar={(peso) => setM({ ...m, peso })} />
        <CampoNumero etiqueta="Altura, cm" minimo={80} maximo={250} valor={m.altura} alCambiar={(altura) => setM({ ...m, altura })} />
        {CAMPOS_MEDIDA.map(([c, t]) => <CampoNumero key={c} etiqueta={`${t}, cm`} minimo={10} maximo={300} valor={m[c]} alCambiar={(v) => setM({ ...m, [c]: v })} />)}
      </div>
    </Hoja>
  )
}
