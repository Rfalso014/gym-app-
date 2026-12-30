import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowRight, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { Figura } from '../componentes/Figura'
import { CambiosDePeso } from '../componentes/CambiosDePeso'
import { ElegirEjercicio } from '../componentes/ElegirEjercicio'
import { Hoja } from '../componentes/Hoja'
import { avisar, avisarError, confirmar } from '../componentes/Mensajes'
import { Montes } from '../componentes/Montes'
import { Pantalla } from '../componentes/Pantalla'
import { PesoYReps } from '../componentes/PesoYReps'
import { TarjetaLogro, TarjetaMaximo } from '../componentes/TarjetaLogro'
import { Boton, BotonIcono } from '../componentes/ui'
import { bd } from '../datos/bd'
import { añadirEjercicio, añadirSerie, borrarSesion, quitarEjercicio, quitarSerie } from '../datos/entrenar'
import { logrosDeSesion } from '../datos/records'
import { leerCompanero } from '../datos/companero'
import { useEjercicios } from '../datos/usar'
import { nivelDe, NIVELES } from '../dominio/companero'
import { musculoPrincipal, textoSerie, volumen } from '../dominio/entrenos'
import { fechaLarga, mismoDia } from '../dominio/fechas'
import { num } from '../dominio/numeros'
import { resumirLogros, subidasDeMaximo } from '../dominio/records'
import type { Serie } from '../dominio/tipos'

/** Un entrenamiento terminado: se consulta y se corrige. */
export function SesionVista() {
  const { id = '' } = useParams()
  const navegar = useNavigate()
  const recien = (useLocation().state as { recien?: boolean } | null)?.recien
  const { ver } = useEjercicios()
  const mio = useLiveQuery(leerCompanero)
  const [editando, setEditando] = useState<Serie>()
  const [añadiendo, setAñadiendo] = useState(false)
  const datos = useLiveQuery(async () => {
    const sesion = await bd.sesiones.get(id)
    return sesion ? { sesion, otraHoy: await bd.sesiones.filter((s) => s.id !== id && s.fin !== undefined && mismoDia(new Date(s.inicio), new Date(sesion.inicio))).count(), series: (await bd.series.where('sesionId').equals(id).toArray()).sort((a, b) => a.numero - b.numero), logros: resumirLogros(await logrosDeSesion(id)), maximos: subidasDeMaximo(await bd.maximos.toArray()).flatMap(({ maximo, antes }) => (antes && maximo.fecha >= sesion.inicio && maximo.fecha <= (sesion.fin ?? 0) ? [{ maximo, antes }] : [])) } : null
  }, [id])
  if (datos === undefined || !mio) return null
  if (datos === null) return <Navigate to="/calendario" replace />
  const { sesion, series, logros, maximos, otraHoy } = datos
  if (!sesion.fin) return <Navigate to="/entrenar" replace />
  // Un segundo entrenamiento el mismo día no suma otro día
  const subio = !otraHoy && mio.nivel > nivelDe(mio.dias - 1)
  const kilos = volumen(series, (x) => ver(x).tipo)
  const resumen = [[String(series.length), series.length === 1 ? 'serie hecha' : 'series hechas', 'bg-azul'], [num(kilos, 0), 'kilos levantados', 'bg-arena']]

  async function borrar() {
    if (!(await confirmar({ titulo: '¿Borrar este entrenamiento?', texto: 'Se borran sus series y dejan de contar en tu progreso. No se puede deshacer.', boton: 'Borrar', peligro: true }))) return
    await borrarSesion(id)
    avisar('Entrenamiento borrado')
    void navegar('/calendario', { replace: true })
  }

  return (
    <Pantalla titulo={recien ? '¡Bien hecho!' : sesion.nombre} subtitulo={fechaLarga(new Date(sesion.inicio))} volver acciones={<BotonIcono etiqueta="Borrar entrenamiento" className="bg-carta" onClick={borrar}><Trash2 size={21} aria-hidden /></BotonIcono>} pie={recien && <Boton className="min-h-14 w-full text-lg" onClick={() => void navegar('/', { replace: true })}>Volver a Inicio</Boton>}>
      {recien && (
        <>
          <div className="relative grid h-64 place-items-center overflow-hidden rounded-[22px] bg-verde"><Montes cielo="verde" className="absolute inset-0 size-full" /><Figura de={mio.yo} pose={musculoPrincipal(series.map((x) => ({ ejercicioId: x.ejercicioId, series: 1 })), (x) => ver(x).grupo)} mueve className="salta relative h-60 max-w-full" /></div>
          {subio && <section role="status" className="flex items-center gap-3 rounded-[22px] bg-melocoton p-4"><Figura de={{ ...mio.yo, nivel: mio.nivel - 1 }} className="w-20 shrink-0" /><ArrowRight size={22} className="shrink-0" aria-hidden /><Figura de={{ ...mio.yo, nivel: mio.nivel }} className="w-24 shrink-0" /><p className="min-w-0 flex-1"><strong className="block text-lg leading-tight font-semibold">¡Más fuerte!</strong>Nivel {mio.nivel + 1}: {NIVELES[mio.nivel]!.nombre}</p></section>}
          <h2 className="-mb-2 text-xl font-semibold">{sesion.nombre}</h2>
        </>
      )}
      <dl className="flex gap-3">{resumen.map(([v, t, color]) => <div key={t} className={`flex flex-1 flex-col-reverse rounded-[22px] p-4 ${color}`}><dt className="text-sm">{t}</dt><dd className="text-[30px] leading-tight font-semibold tabular-nums">{v}</dd></div>)}</dl>
      {logros.length + maximos.length > 0 && (
        <section aria-label="Lo que has superado" className="flex flex-col gap-2.5">
          {maximos.map((m) => <TarjetaMaximo key={m.maximo.id} {...m} fecha={m.maximo.fecha} nombre={ver(m.maximo.ejercicioId).nombre} />)}
          {logros.map((l) => <TarjetaLogro key={l.serie.id} fecha={sesion.inicio} logro={l} ejercicio={ver(l.serie.ejercicioId)} />)}
        </section>
      )}
      {sesion.ejercicios.map((e) => {
        const x = ver(e.ejercicioId)
        return (
          <section key={e.ejercicioId} className="rounded-[22px] bg-carta p-4">
            <h2 className="mb-2 text-[17px] font-semibold">{x.nombre}</h2>
            <div className="flex flex-wrap gap-2">
              {series.filter((s) => s.ejercicioId === e.ejercicioId).map((s) => <button key={s.id} type="button" aria-label={`Corregir serie ${s.numero}: ${textoSerie(s, x.tipo)}`} onClick={() => setEditando(s)} className="pulsable min-h-11 rounded-2xl bg-fondo px-3.5 py-1.5 text-[15px] font-semibold">{textoSerie(s, x.tipo)}</button>)}
              <button type="button" aria-label={`Añadir serie a ${x.nombre}`} onClick={() => añadirSerie(sesion, e.ejercicioId).catch(avisarError)} className="pulsable grid size-11 place-items-center rounded-2xl border-2 border-dashed border-pista text-acento"><Plus size={19} aria-hidden /></button>
            </div>
            {e.nota && <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-wrap text-gris">{e.nota}</p>}
          </section>
        )
      })}
      <Boton estilo="borde" onClick={() => setAñadiendo(true)}><Plus size={20} aria-hidden />Añadir ejercicio</Boton>
      {editando && <EditarSerie serie={editando} ultima={series.filter((s) => s.ejercicioId === editando.ejercicioId).length === 1} total={series.length} alCerrar={() => setEditando(undefined)} />}
      {añadiendo && <ElegirEjercicio elegidos={sesion.ejercicios.map((e) => e.ejercicioId)} alElegir={(x) => void añadirEjercicio(id, x.id).then(() => setAñadiendo(false), avisarError)} alCerrar={() => setAñadiendo(false)} />}
    </Pantalla>
  )
}

function EditarSerie({ serie, ultima, total, alCerrar }: { serie: Serie; ultima: boolean; total: number; alCerrar: () => void }) {
  const [s, setS] = useState(serie)
  const { ver } = useEjercicios()
  const x = ver(serie.ejercicioId)
  const guardar = () => bd.series.update(s.id, { peso: s.peso, corporal: s.corporal, reps: s.reps, cambios: s.cambios }).then(() => { avisar('Serie corregida'); alCerrar() }, avisarError)
  function quitar() {
    if (total === 1) return avisar('Es la única serie. Borra el entrenamiento completo.')
    // Sin series, el ejercicio tampoco tiene que aparecer
    ;(ultima ? quitarEjercicio(s.sesionId, s.ejercicioId) : quitarSerie(s)).then(alCerrar, avisarError)
  }
  return (
    <Hoja titulo={`${x.nombre}, serie ${s.numero}`} alCerrar={alCerrar} pie={<div className="flex gap-2.5"><Boton estilo="peligro" className="flex-1" onClick={quitar}>Quitar</Boton><Boton className="flex-1" onClick={guardar}>Guardar</Boton></div>}>
      <PesoYReps siempre fondo="bg-carta" ejercicio={x} valor={s} alPeso={(peso, corporal) => setS({ ...s, peso, corporal })} alReps={(reps) => setS({ ...s, reps })} />
      {(s.peso > 0 || s.cambios?.length) && <div className="flex flex-col gap-2.5 rounded-[22px] bg-carta p-2.5"><CambiosDePeso peso={s.peso} cambios={s.cambios} tipo={x.tipo} alCambiar={(cambios) => setS({ ...s, cambios })} /></div>}
    </Hoja>
  )
}
