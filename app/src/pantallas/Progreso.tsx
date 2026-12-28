import { useLiveQuery } from 'dexie-react-hooks'
import { CalendarDays, Camera, Footprints, Ruler } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { FilaEnlace } from '../componentes/Enlaces'
import { Pantalla } from '../componentes/Pantalla'
import { BotonIcono, Pestanas } from '../componentes/ui'
import { leerDatos } from '../datos/entrenar'
import { claveDia } from '../dominio/fechas'
import { type Datos, totalPasos, valorActual } from '../dominio/logros'
import { num } from '../dominio/numeros'
import { ProgresoRecords } from './ProgresoRecords'
import { ProgresoResumen } from './ProgresoResumen'

const PARTES = { resumen: 'Resumen', records: 'Récords', cuerpo: 'Cuerpo' } as const
type Parte = keyof typeof PARTES

export function Progreso() {
  const navegar = useNavigate()
  const d = useLiveQuery(leerDatos)
  // La pestaña va en la dirección (?ver=records): así Inicio puede abrirla y, al volver de un ejercicio, sigue ahí
  const [parametros, setParametros] = useSearchParams()
  const pedida = parametros.get('ver') as Parte
  const parte = pedida in PARTES ? pedida : 'resumen'
  if (!d) return null
  return (
    <Pantalla titulo="Tu progreso" acciones={<BotonIcono etiqueta="Calendario" className="bg-carta" onClick={() => void navegar('/calendario')}><CalendarDays size={23} aria-hidden /></BotonIcono>}>
      <Pestanas opciones={Object.values(PARTES)} elegida={PARTES[parte]} alElegir={(v) => setParametros({ ver: (Object.keys(PARTES) as Parte[]).find((k) => PARTES[k] === v)! }, { replace: true })} />
      {parte === 'resumen' ? <ProgresoResumen d={d} /> : parte === 'records' ? <ProgresoRecords d={d} /> : <Cuerpo d={d} />}
    </Pantalla>
  )
}

/** Todo lo que se mide de ti, con el último dato a la vista. */
function Cuerpo({ d }: { d: Datos }) {
  const hoy = new Date()
  const peso = valorActual({ tipo: 'peso' }, d, hoy)
  const altura = d.medidas.filter((m) => m.altura).sort((a, b) => b.fecha - a.fecha)[0]?.altura
  const pasos = totalPasos(d.pasos.find((p) => p.dia === claveDia(hoy)))
  const fisico = [peso !== undefined && `${num(peso)} kg`, altura && `${num(altura)} cm`].filter(Boolean).join(', ')
  return (
    <section className="rounded-[22px] bg-carta px-4 py-1">
      <FilaEnlace Icono={Ruler} titulo="Peso y medidas" texto={fisico || 'Anota tu peso, tu cintura, tu brazo…'} ruta="/medidas" />
      <FilaEnlace Icono={Footprints} titulo="Pasos" texto={pasos === undefined ? 'Sin datos de hoy' : `${num(pasos)} hoy`} ruta="/pasos" />
      <FilaEnlace Icono={Camera} titulo="Fotos" texto="Compara antes y después" ruta="/fotos" />
    </section>
  )
}
