import { cambiarPeso } from '../datos/entrenar'
import { bd } from '../datos/bd'
import { discosPorLado, textoSerie } from '../dominio/entrenos'
import { num } from '../dominio/numeros'
import type { Logro } from '../dominio/records'
import type { Ejercicio, Serie } from '../dominio/tipos'
import { CambiosDePeso } from './CambiosDePeso'
import { Discos } from './Discos'
import { avisarError } from './Mensajes'
import { PesoYReps } from './PesoYReps'
import { TarjetaLogro } from './TarjetaLogro'

type Props = { serie: Serie; total: number; ejercicio: Ejercicio; /** La misma serie, la última vez */ antes?: Serie; barra: number; logro?: Logro }

/** La serie que estás haciendo: números grandes para tocarlos sin mirar mucho. */
export function SerieAbierta({ serie: s, total, ejercicio, antes, barra, logro }: Props) {
  const cambiar = (c: Partial<Serie>) => void bd.series.update(s.id, c).catch(avisarError)
  const discos = ejercicio.equipo === 'Barra' && s.peso ? discosPorLado(s.peso, barra) : undefined
  return (
    <section aria-label={`Serie ${s.numero}`} className="flex flex-col gap-2.5 rounded-[26px] bg-melocoton p-3">
      <div className="flex items-baseline justify-between gap-3 px-1.5">
        <h2 className="shrink-0 text-xl font-semibold">Serie {s.numero} de {total}</h2>
        <span className="text-right text-[15px]">{antes ? `Antes: ${textoSerie(antes, ejercicio.tipo)}` : `Objetivo: ${s.objetivo} ${ejercicio.tipo === 'tiempo' ? 's' : 'rep.'}`}</span>
      </div>
      <PesoYReps fondo="bg-fondo" ejercicio={ejercicio} valor={s} alPeso={(peso, corporal) => void cambiarPeso(s, peso, corporal).catch(avisarError)} alReps={(reps) => cambiar({ reps })} />
      {discos !== undefined && (
        <div className="-my-2 flex min-h-8 items-center justify-center gap-3 text-[15px]">
          {discos && discos.length > 0 && <Discos lado={discos} />}
          <p>{discos === null ? `No se puede montar con la barra de ${num(barra)} kg` : discos.length ? `${discos.map((x) => num(x, 2)).join(' + ')} kg por lado` : 'Solo la barra'}</p>
        </div>
      )}
      {(s.peso > 0 || !!s.cambios?.length) && <CambiosDePeso peso={s.peso} cambios={s.cambios} tipo={ejercicio.tipo} alCambiar={(cambios) => cambiar({ cambios })} />}
      {logro && <TarjetaLogro logro={logro} ejercicio={ejercicio} previsto={!s.hecha} />}
    </section>
  )
}
