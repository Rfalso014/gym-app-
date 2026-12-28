import { entrenosEnSemana, mejorRacha, rachaSemanas } from '../dominio/entrenos'
import { Llama } from './Llama'

/** Tu racha: semanas seguidas cumpliendo tu meta de días. Descansar entre entrenos no la rompe. */
export function Racha({ dias, meta, hoy }: { dias: Set<string>; meta: number; hoy: Date }) {
  const racha = rachaSemanas(dias, meta, hoy)
  const mejor = mejorRacha(dias, meta)
  const hechos = entrenosEnSemana(dias, hoy)
  const faltan = meta - hechos
  const texto = faltan <= 0 ? '¡Meta de esta semana cumplida!' : `Te ${faltan === 1 ? 'falta 1 día' : `faltan ${faltan} días`} esta semana para ${racha ? 'mantenerla' : 'encenderla'}`
  return (
    <section aria-label="Tu racha" className="flex items-center gap-4 rounded-[26px] bg-melocoton p-4">
      <span className="relative grid shrink-0 place-items-center">
        <Llama apagada={!racha} className={`h-23 ${racha ? 'salta' : ''}`} />
        <b className={`absolute bottom-3.5 text-[30px] leading-none font-semibold tabular-nums ${racha ? 'text-white' : ''}`}>{racha}</b>
      </span>
      <div className="min-w-0 flex-1">
        <strong className="block text-[22px] leading-tight font-semibold">{racha === 0 ? 'Enciende tu racha' : racha === 1 ? '1 semana de racha' : `${racha} semanas de racha`}</strong>
        <p className="mt-0.5 text-[15px]">{texto}</p>
        <p className="mt-1.5 flex flex-wrap items-center gap-1" aria-hidden>{Array.from({ length: meta }, (_, i) => <Llama key={i} apagada={i >= hechos} className="h-6" />)}</p>
        {mejor > racha && <p className="mt-1 text-sm text-gris">Tu mejor racha: {mejor} {mejor === 1 ? 'semana' : 'semanas'}</p>}
      </div>
    </section>
  )
}
