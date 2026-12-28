import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useMaximos } from '../datos/records'
import { mejorSerie, textoSerie } from '../dominio/entrenos'
import { cuando } from '../dominio/fechas'
import { num } from '../dominio/numeros'
import { masRepeticiones, mejorMaximo } from '../dominio/records'
import type { Ejercicio, Serie } from '../dominio/tipos'
import { HojaMaximo } from './HojaMaximo'

/** Los récords de un ejercicio, cada uno en su línea. El máximo se toca para anotarlo. */
export function TusRecords({ ejercicio, series }: { ejercicio: Ejercicio; series: Serie[] }) {
  const [abierta, setAbierta] = useState(false)
  const maximos = useMaximos() ?? []
  const maximo = mejorMaximo(maximos, ejercicio.id)
  const pesada = mejorSerie(series, ejercicio.tipo)
  const larga = masRepeticiones(series, ejercicio.tipo)
  const deTiempo = ejercicio.tipo === 'tiempo'
  const conPeso = !!pesada?.peso
  // Moviste más en una serie que en tu prueba: tu máximo de verdad es mayor
  const corto = maximo && pesada && pesada.peso > maximo.peso
  const fila = 'flex min-h-14 w-full items-center gap-3 border-b border-pista py-2 text-left last:border-0'
  const linea = (titulo: string, s: Serie | undefined) => <li className={fila}><span className="min-w-0 flex-1"><span className="block font-semibold">{titulo}</span><span className="text-sm text-gris">{s ? cuando(new Date(s.fecha)) : 'Se calcula solo al entrenar'}</span></span><strong className="text-lg font-semibold tabular-nums">{s ? textoSerie(s, ejercicio.tipo) : '–'}</strong></li>
  return (
    <>
      <ul className="rounded-[22px] bg-carta px-4 py-1">
        {(conPeso || !larga) && linea(deTiempo ? 'Más peso' : 'Más peso en serie', pesada)}
        {larga && (!conPeso || larga.peso !== pesada?.peso || larga.reps !== pesada?.reps) && linea(deTiempo ? 'Más tiempo' : 'Más repeticiones', larga)}
        {!deTiempo && (
          <li className="border-pista">
            <button type="button" onClick={() => setAbierta(true)} className={fila}>
              <span className="min-w-0 flex-1"><span className="block font-semibold">Máximo, 1 vez</span><span className="text-sm text-gris">{corto ? `Ya moviste ${num(pesada.peso, 2)} kg en serie. Pruébalo otra vez.` : maximo ? cuando(new Date(maximo.fecha)) : 'Va aparte: pruébalo cuando quieras'}</span></span>
              <strong className="text-lg font-semibold tabular-nums">{maximo ? `${num(maximo.peso, 2)} kg` : 'Anotar'}</strong><ChevronRight size={20} className="-ml-1 shrink-0 text-gris" aria-hidden />
            </button>
          </li>
        )}
      </ul>
      {abierta && <HojaMaximo ejercicio={ejercicio} masPesado={pesada?.peso} alCerrar={() => setAbierta(false)} />}
    </>
  )
}
