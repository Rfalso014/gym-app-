import { useLiveQuery } from 'dexie-react-hooks'
import { Footprints, Pencil } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Anillo } from '../componentes/Anillo'
import { Grafica } from '../componentes/Grafica'
import { Hoja } from '../componentes/Hoja'
import { avisar, avisarError } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, Campo, CampoNumero, Interruptor, Pestanas, Titulo } from '../componentes/ui'
import { bd, guardarAjustes } from '../datos/bd'
import { activarSensor, desactivarSensor, guardarManual, sincronizarPasos } from '../datos/pasos'
import { useAjustes } from '../datos/usar'
import { claveDia, cuando, deClave, semanaDe, sumarDias } from '../dominio/fechas'
import { totalPasos } from '../dominio/logros'
import { num } from '../dominio/numeros'
import { pasosPorDia } from '../dominio/progreso'

export function Pasos() {
  const hoy = new Date()
  const { metaPasos, sensorPasos } = useAjustes()
  const todos = useLiveQuery(() => bd.pasos.orderBy('dia').reverse().limit(400).toArray()) ?? []
  const [vista, setVista] = useState<'Semana' | '30 días'>('Semana')
  const [anotando, setAnotando] = useState<string>()
  const [ocupado, setOcupado] = useState(false)
  const [fallo, setFallo] = useState<string>()
  // Si Android quitó el permiso, el contador se para sin avisar: aquí se dice
  useEffect(() => { if (sensorPasos) sincronizarPasos().then(() => setFallo(undefined), (e: unknown) => setFallo(e instanceof Error ? e.message : 'No se pudieron leer los pasos.')) }, [sensorPasos])
  const deHoy = todos.find((p) => p.dia === claveDia(hoy))
  const total = totalPasos(deHoy)
  const dias = vista === 'Semana' ? semanaDe(hoy) : Array.from({ length: 30 }, (_, i) => sumarDias(hoy, i - 29))
  const puntos = pasosPorDia(todos, dias).map((p) => (vista === 'Semana' ? p : { ...p, etiqueta: p.detalle }))
  const medidos = puntos.flatMap((p) => p.valor ?? [])
  const resumen = medidos.length ? [[num(medidos.reduce((a, b) => a + b, 0)), 'En total'], [num(medidos.reduce((a, b) => a + b, 0) / medidos.length, 0), 'Media por día anotado'], [`${medidos.filter((v) => v >= metaPasos).length}`, 'Días en tu meta']] : []

  async function cambiarSensor(si: boolean) {
    setOcupado(true)
    try { await (si ? activarSensor() : desactivarSensor()); setFallo(undefined); if (si) avisar('Contador activado') } catch (e) { avisarError(e) } finally { setOcupado(false) }
  }

  return (
    <Pantalla titulo="Pasos" volver>
      {!sensorPasos && (
        <section className="flex flex-col gap-3 rounded-[22px] bg-melocoton p-5">
          <Footprints size={38} aria-hidden />
          <h2 className="text-xl font-semibold">El contador está apagado</h2>
          <p className="leading-relaxed">Tu teléfono puede contar los pasos solo, aunque la app esté cerrada. Android te pedirá permiso para «Actividad física».</p>
          <Boton disabled={ocupado} onClick={() => cambiarSensor(true)}>Activar contador</Boton>
        </section>
      )}
      {sensorPasos && fallo && (
        <section role="alert" className="flex flex-col gap-3 rounded-[22px] bg-melocoton p-5">
          <h2 className="text-xl font-semibold">El contador se ha parado</h2>
          <p>{fallo}</p>
          <Boton disabled={ocupado} onClick={() => cambiarSensor(true)}>Volver a activarlo</Boton>
        </section>
      )}
      <section className="flex items-center gap-5 rounded-[22px] bg-azul p-5">
        <Anillo parte={(total ?? 0) / metaPasos} tamano={104} grosor={12} descripcion={total === undefined ? 'Sin pasos hoy' : `${Math.round((total / metaPasos) * 100)} % de tu meta`} colorFondo="var(--fondo)" colorLinea="var(--acento)" />
        <div>
          <h2 className="text-[15px]">Hoy</h2>
          <p className="text-[34px] leading-tight font-semibold tabular-nums">{total === undefined ? '–' : num(total)}</p>
          <p className="text-[15px]">{total === undefined ? 'Sin datos todavía' : total >= metaPasos ? '¡Meta cumplida!' : `Faltan ${num(metaPasos - total)}`}</p>
          {/* Siempre se dice de dónde sale el número */}
          {total !== undefined && <p className="mt-1 text-[13px]">{deHoy?.manual !== undefined ? 'Escritos por ti' : 'Medidos por el teléfono'}</p>}
        </div>
      </section>
      <Boton estilo="suave" onClick={() => setAnotando(claveDia(hoy))}><Pencil size={19} aria-hidden />Escribir los pasos</Boton>
      <section className="flex flex-col gap-3">
        <Pestanas opciones={['Semana', '30 días'] as const} elegida={vista} alElegir={setVista} />
        {medidos.length ? <><Grafica key={vista} puntos={puntos} tipo="barras" unidad="pasos" meta={metaPasos} nombre="Pasos por día" /><dl className="flex gap-2">{resumen.map(([v, t]) => <div key={t} className="flex flex-1 flex-col-reverse justify-end rounded-[18px] bg-carta p-3"><dt className="text-[13px] leading-snug text-gris">{t}</dt><dd className="text-xl font-semibold tabular-nums">{v}</dd></div>)}</dl></> : <p className="rounded-[18px] bg-carta p-4.5 text-gris">Todavía no hay pasos en este periodo.</p>}
      </section>
      <section className="flex flex-col gap-3">
        <Titulo>Ajustes</Titulo>
        <div aria-busy={ocupado} className={ocupado ? 'pointer-events-none opacity-50' : ''}><Interruptor titulo="Contar con el teléfono" texto="Cuenta desde que lo activas, aunque la app esté cerrada. El número puede tardar unos minutos en subir." activo={sensorPasos} alCambiar={cambiarSensor} /></div>
        <CampoNumero etiqueta="Meta diaria" entero minimo={500} maximo={100000} valor={metaPasos} alCambiar={(v) => v && void guardarAjustes({ metaPasos: v })} />
      </section>
      {todos.length > 0 && <section><Titulo>Últimos días</Titulo><ul>{todos.slice(0, 14).map((p) => <li key={p.dia}><button type="button" onClick={() => setAnotando(p.dia)} className="flex min-h-13 w-full items-center justify-between border-b border-pista text-left"><span><strong className="block font-semibold">{cuando(deClave(p.dia))}</strong><span className="text-[13px] text-gris">{p.manual !== undefined ? 'Escritos por ti' : 'Teléfono'}</span></span><strong className="tabular-nums">{num(totalPasos(p)!)}</strong></button></li>)}</ul></section>}
      {anotando && <Anotar dia={anotando} alCerrar={() => setAnotando(undefined)} />}
    </Pantalla>
  )
}

function Anotar({ dia: inicial, alCerrar }: { dia: string; alCerrar: () => void }) {
  const [dia, setDia] = useState(inicial)
  const [valor, setValor] = useState<number>()
  const guardado = useLiveQuery(() => bd.pasos.get(dia), [dia])
  const guardar = (v: number | undefined) => guardarManual(dia, v).then(() => { avisar(v === undefined ? 'Listo' : 'Pasos guardados'); alCerrar() }, avisarError)
  return (
    <Hoja titulo="Escribir los pasos" alCerrar={alCerrar} pie={<Boton className="w-full" disabled={valor === undefined} onClick={() => guardar(valor)}>Guardar</Boton>}>
      <p className="text-gris">Por ejemplo, los que marca tu reloj. Sustituyen a los del teléfono ese día.</p>
      <Campo etiqueta="Día" type="date" max={claveDia(new Date())} value={dia} onChange={(e) => { if (e.target.value && e.target.value <= claveDia(new Date())) setDia(e.target.value) }} />
      <CampoNumero etiqueta="Pasos" entero maximo={200000} valor={valor} alCambiar={setValor} ayuda={guardado?.sensor !== undefined ? `El teléfono midió ${num(guardado.sensor)}` : undefined} />
      {guardado?.manual !== undefined && <Boton estilo="suave" onClick={() => guardar(undefined)}>{guardado.sensor !== undefined ? 'Usar los del teléfono' : 'Borrar los de este día'}</Boton>}
    </Hoja>
  )
}
