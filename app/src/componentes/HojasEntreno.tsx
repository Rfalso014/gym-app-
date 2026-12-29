// Los paneles que se abren al entrenar. La pantalla solo enseña lo de ahora; lo demás está aquí.
import { Check, ChevronsRight, Clock, Plus } from 'lucide-react'
import { cambiarEnSesion } from '../datos/entrenar'
import { admiteCorporal } from '../dominio/entrenos'
import type { Ejercicio, Serie, Sesion } from '../dominio/tipos'
import { descanso } from '../estado/descanso'
import { Hoja } from './Hoja'
import { ImagenEjercicio } from './ListaEjercicios'
import { avisarError } from './Mensajes'
import { Boton, Fichas, Titulo } from './ui'

/** Todos los ejercicios de hoy, para ver por dónde vas y saltar a otro. */
export function HojaEjercicios({ sesion, series, actual, ver, alAbrir, alAñadir, alTerminar, alCerrar }: { sesion: Sesion; series: Serie[]; actual?: string; ver: (id: string) => Ejercicio; alAbrir: (id: string) => void; alAñadir: () => void; alTerminar: () => void; alCerrar: () => void }) {
  return (
    <Hoja titulo={sesion.nombre} alCerrar={alCerrar} pie={<Boton className="w-full" onClick={alTerminar}>Terminar entrenamiento</Boton>}>
      {sesion.ejercicios.length > 0 && (
        <ul className="flex flex-col gap-2">
          {sesion.ejercicios.map(({ ejercicioId: id }) => {
            const suyas = series.filter((s) => s.ejercicioId === id)
            const hechas = suyas.filter((s) => s.hecha).length
            const acabado = suyas.every((s) => s.hecha || s.saltada)
            const x = ver(id)
            return (
              <li key={id}><button type="button" aria-current={id === actual ? 'step' : undefined} onClick={() => alAbrir(id)} className={`pulsable flex w-full items-center gap-3 rounded-[20px] p-2 pr-4 text-left ${id === actual ? 'bg-verde' : 'bg-carta'}`}>
                <ImagenEjercicio ejercicio={x} className="size-14" />
                <span className="min-w-0 flex-1"><strong className="block leading-snug font-semibold">{x.nombre}</strong><span className="text-sm text-gris">{acabado && !hechas ? 'Saltado' : `${hechas} de ${suyas.length} series`}</span></span>
                {acabado && (hechas ? <Check size={21} strokeWidth={3} aria-label="Hecho" /> : <ChevronsRight size={21} className="text-gris" aria-hidden />)}
              </button></li>
            )
          })}
        </ul>
      )}
      <Boton estilo="borde" onClick={alAñadir}><Plus size={20} aria-hidden />Añadir ejercicio</Boton>
    </Hoja>
  )
}

/** Saltar un ejercicio puede ser «ahora no» o «hoy no». Se pregunta, porque son cosas distintas. */
export function HojaSaltar({ ejercicio, alDespues, alHoyNo, alCerrar }: { ejercicio: Ejercicio; alDespues: () => void; alHoyNo: () => void; alCerrar: () => void }) {
  const opciones = [['Más tarde', 'Pasa al final. Por si la máquina está ocupada.', Clock, alDespues, 'bg-azul'], ['Hoy no', 'Lo que ya hiciste se guarda.', ChevronsRight, alHoyNo, 'bg-carta']] as const
  return (
    <Hoja titulo={`¿Saltar ${ejercicio.nombre.toLowerCase()}?`} alCerrar={alCerrar}>
      <div className="grid grid-cols-2 gap-2.5">
        {opciones.map(([titulo, texto, Icono, hacer, color]) => (
          <button key={titulo} type="button" onClick={hacer} className={`pulsable flex min-h-32 flex-col gap-1.5 rounded-[22px] p-4 text-left ${color}`}><Icono size={26} aria-hidden /><strong className="mt-1 text-lg font-semibold">{titulo}</strong><span className="text-[15px] leading-snug">{texto}</span></button>
        ))}
      </div>
    </Hoja>
  )
}

type PropsOpciones = {
  sesionId: string; ejercicio: Ejercicio; segundos: number; serie?: Serie; unica: boolean
  alNoHecha: () => void; alQuitarSerie: () => void; alCuerpo: () => void; alQuitarEjercicio: () => void; alTerminar: () => void; alDescartar: () => void; alCerrar: () => void
}

/** Lo que se usa de vez en cuando. */
export function HojaOpciones({ sesionId, ejercicio, segundos, serie, unica, alNoHecha, alQuitarSerie, alCuerpo, alQuitarEjercicio, alTerminar, alDescartar, alCerrar }: PropsOpciones) {
  return (
    <Hoja titulo={ejercicio.nombre} alCerrar={alCerrar}>
      <div className="flex flex-col gap-2"><h3 className="text-[15px] font-semibold">Descanso entre series</h3><Fichas etiqueta="Descanso entre series" opciones={[30, 60, 90, 120, 180].map((s) => ({ valor: s, texto: `${s} s` }))} elegidas={[segundos]} alElegir={(s) => { descanso.preparar(s); void cambiarEnSesion(sesionId, ejercicio.id, { descanso: s }).catch(avisarError) }} /></div>
      {serie && ejercicio.tipo === 'peso' && admiteCorporal(ejercicio) && !serie.corporal && <Boton estilo="suave" onClick={alCuerpo}>Hacerlo solo con el peso corporal</Boton>}
      {serie?.hecha && <Boton estilo="suave" onClick={alNoHecha}>Marcar la serie {serie.numero} como no hecha</Boton>}
      {serie && !unica && <Boton estilo="suave" onClick={alQuitarSerie}>Quitar la serie {serie.numero}</Boton>}
      <Boton estilo="peligro" onClick={alQuitarEjercicio}>Quitar de este entrenamiento</Boton>
      <Titulo>Todo el entrenamiento</Titulo>
      <Boton onClick={alTerminar}>Terminar entrenamiento</Boton>
      <Boton estilo="peligro" onClick={alDescartar}>Descartar entrenamiento</Boton>
    </Hoja>
  )
}
