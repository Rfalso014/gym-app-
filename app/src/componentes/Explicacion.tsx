import { ChevronRight, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { explicar } from '../dominio/explicaciones/indice'
import { maquinaDe } from '../dominio/maquinas'
import type { Ejercicio } from '../dominio/tipos'
import { GuiaMaquina } from './GuiaMaquina'
import { Pestanas, Titulo } from './ui'

type Vista = 'Pasos' | 'Errores' | 'Máquina'

function ListaPasos({ pasos }: { pasos: string[] }) {
  return (
    <ol className="flex flex-col gap-3">
      {pasos.map((paso, i) => <li key={i} className="flex gap-3.5 leading-relaxed"><strong className="w-5 shrink-0 text-xl font-semibold text-acento">{i + 1}</strong><span className="pt-0.5">{paso}</span></li>)}
    </ol>
  )
}

/**
 * Cómo se hace un ejercicio, en pestañas. Los que creas tú solo tienen los pasos que escribiste.
 * `enlaces`: permite salir hacia la guía de máquinas. Entrenando no, para no perder de vista la serie.
 */
export function Explicacion({ ejercicio: e, propio, enlaces }: { ejercicio: Ejercicio; propio?: boolean; enlaces?: boolean }) {
  const [vista, setVista] = useState<Vista>('Pasos')
  const x = propio ? undefined : explicar(e)
  const maquina = propio ? undefined : maquinaDe(e)
  if (!x) return e.instrucciones.length > 0 && <section className="flex flex-col gap-3"><Titulo>Cómo se hace</Titulo><ListaPasos pasos={e.instrucciones} /></section>
  return (
    <section aria-label="Cómo se hace" className="flex flex-col gap-4">
      <Pestanas<Vista> opciones={maquina ? ['Pasos', 'Errores', 'Máquina'] : ['Pasos', 'Errores']} elegida={vista} alElegir={setVista} />
      {vista === 'Pasos' && (
        <>
          {x.antes && <div className="rounded-[22px] bg-arena p-4 leading-relaxed"><h3 className="mb-1 font-semibold">Antes de empezar</h3>{x.antes}</div>}
          <ListaPasos pasos={x.pasos} />
          {x.version.length > 0 && (
            <div className="rounded-[22px] bg-carta p-4 leading-relaxed">
              <h3 className="mb-1 font-semibold">En esta versión</h3>
              <ul className="flex flex-col gap-1.5">{x.version.map((v) => <li key={v}>{v}</li>)}</ul>
            </div>
          )}
          <dl className="grid grid-cols-2 gap-2.5 leading-snug">
            <div className="rounded-[22px] bg-azul p-4"><dt className="mb-1 font-semibold">Respira</dt><dd>{x.respira}</dd></div>
            <div className="rounded-[22px] bg-verde p-4"><dt className="mb-1 font-semibold">Lo notas en</dt><dd>{x.nota}</dd></div>
          </dl>
        </>
      )}
      {vista === 'Errores' && (
        <>
          <ul className="flex flex-col gap-3 rounded-[22px] bg-melocoton p-4 leading-relaxed">
            {x.errores.map((error) => <li key={error} className="flex gap-3"><X size={20} strokeWidth={3} aria-hidden className="mt-0.5 shrink-0 text-peligro" />{error}</li>)}
          </ul>
          <p className="text-[15px] leading-relaxed text-gris">Si notas dolor, para. Estas explicaciones no sustituyen a un entrenador.</p>
        </>
      )}
      {vista === 'Máquina' && maquina && (
        <>
          <GuiaMaquina maquina={maquina} />
          {enlaces && <Link to={`/maquinas/${maquina.id}`} className="pulsable flex min-h-13 items-center gap-3 rounded-[18px] bg-carta px-4.5 font-semibold"><span className="flex-1">Otros ejercicios en esta máquina</span><ChevronRight size={22} aria-hidden className="text-gris" /></Link>}
        </>
      )}
    </section>
  )
}
