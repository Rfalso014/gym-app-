import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { anotarMaximo, useMaximos } from '../datos/records'
import { bd } from '../datos/bd'
import { claveDia, cuando, deClave, fechaCorta } from '../dominio/fechas'
import { num } from '../dominio/numeros'
import { LLAMAS, mejorMaximo } from '../dominio/records'
import type { Ejercicio } from '../dominio/tipos'
import { Contador } from './Contador'
import { Grafica } from './Grafica'
import { Hoja } from './Hoja'
import { avisar, avisarError, confirmar } from './Mensajes'
import { TarjetaLlamas } from './TarjetaLogro'
import { Boton, BotonIcono, Campo, Titulo } from './ui'

/** Anota lo más que levantaste UNA vez en un ejercicio, y enseña cómo ha ido subiendo. */
export function HojaMaximo({ ejercicio, masPesado, alCerrar }: { ejercicio: Ejercicio; /** Tu serie más pesada, para empezar cerca */ masPesado?: number; alCerrar: () => void }) {
  const todos = useMaximos()
  if (!todos) return null // hasta leerlos no se sabe en qué número empezar
  const suyos = todos.filter((m) => m.ejercicioId === ejercicio.id).sort((a, b) => a.fecha - b.fecha)
  return <Contenido ejercicio={ejercicio} suyos={suyos} masPesado={masPesado} alCerrar={alCerrar} />
}

function Contenido({ ejercicio, suyos, masPesado = 0, alCerrar }: { ejercicio: Ejercicio; suyos: NonNullable<ReturnType<typeof useMaximos>>; masPesado?: number; alCerrar: () => void }) {
  const mejor = mejorMaximo(suyos, ejercicio.id)
  const [peso, setPeso] = useState(Math.max(mejor?.peso ?? 0, masPesado))
  const [dia, setDia] = useState(claveDia(new Date()))
  const [guardado, setGuardado] = useState<{ peso: number; antes?: number }>()
  const deMas = ejercicio.tipo === 'cuerpo' ? ' de más' : ''

  // El botón no se desactiva sin kilos: mientras escribes el número aún no ha llegado aquí, y el primer toque se perdería
  async function guardar() {
    if (!peso) return avisar('Escribe cuántos kilos levantaste')
    if (!dia) return avisar('Elige el día')
    try {
      // Hoy lleva la hora actual; otro día, el mediodía
      const fecha = dia === claveDia(new Date()) ? Date.now() : deClave(dia).getTime() + 43_200_000
      const antes = await anotarMaximo(ejercicio.id, peso, fecha)
      setGuardado({ peso, antes: antes?.peso })
    } catch (e) { avisarError(e) }
  }

  return (
    <Hoja titulo="Tu máximo" alCerrar={alCerrar} pie={guardado ? <Boton className="w-full" onClick={alCerrar}>Listo</Boton> : <Boton className="w-full" onClick={guardar}>Guardar máximo</Boton>}>
      <div><h3 className="text-lg leading-tight font-semibold">{ejercicio.nombre}</h3><p className="text-[15px] text-gris">Los kilos{deMas} que levantaste una sola vez, con el movimiento completo. No cuenta como serie.</p></div>
      {guardado ? <Resultado {...guardado} deMas={deMas} /> : (
        <>
          <div className="flex rounded-[26px] bg-carta p-2 *:flex-1"><Contador fila etiqueta={`kilos${deMas}, 1 vez`} valor={peso} paso={2.5} maximo={1000} alCambiar={setPeso} /></div>
          <p className="-mt-2 text-center text-[15px]">{!mejor ? 'Aún no has anotado ninguno.' : peso > mejor.peso ? `Serían ${num(peso - mejor.peso, 2)} kg más que tu máximo.` : `Tu máximo: ${num(mejor.peso, 2)} kg`}</p>
          <Campo etiqueta="¿Qué día fue?" type="date" max={claveDia(new Date())} value={dia} onChange={(e) => setDia(e.target.value)} />
        </>
      )}
      {suyos.length > 0 && (
        <section className="flex flex-col gap-2">
          <Titulo>Tus pruebas</Titulo>
          {suyos.length > 1 && <Grafica puntos={suyos.map((m) => ({ etiqueta: fechaCorta(new Date(m.fecha)), detalle: fechaCorta(new Date(m.fecha)), valor: m.peso }))} tipo="linea" unidad="kg" nombre={`Máximos de ${ejercicio.nombre}`} />}
          <ul>{[...suyos].reverse().map((m) => (
            <li key={m.id} className="flex min-h-13 items-center gap-3 border-b border-pista">
              <strong className="font-semibold">{num(m.peso, 2)} kg</strong><span className="flex-1 text-[15px] text-gris">{cuando(new Date(m.fecha))}{m.id === mejor?.id && ', el mejor'}</span>
              <BotonIcono etiqueta={`Borrar ${num(m.peso, 2)} kg`} onClick={async () => { if (await confirmar({ titulo: '¿Borrar este máximo?', boton: 'Borrar', peligro: true })) await bd.maximos.delete(m.id).catch(avisarError) }}><Trash2 size={19} aria-hidden /></BotonIcono>
            </li>
          ))}</ul>
        </section>
      )}
    </Hoja>
  )
}

function Resultado({ peso, antes, deMas }: { peso: number; antes?: number; deMas: string }) {
  const kilos = `${num(peso, 2)} kg${deMas}`
  if (antes === undefined) return <TarjetaLlamas cuantas={0} apagadas titulo={`Guardado: ${kilos}`} className="bg-carta">Es tu punto de partida. Cuando lo superes, se encienden las tres llamas.</TarjetaLlamas>
  if (peso <= antes) return <TarjetaLlamas cuantas={0} apagadas titulo={`Guardado: ${kilos}`} className="bg-carta">Tu máximo sigue siendo {num(antes, 2)} kg.</TarjetaLlamas>
  return <TarjetaLlamas cuantas={LLAMAS.maximo} titulo={`¡Nuevo máximo: ${kilos}!`}>{num(peso - antes, 2)} kg más. Antes: {num(antes, 2)} kg</TarjetaLlamas>
}
