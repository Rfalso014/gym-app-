import { useState } from 'react'
import { Link } from 'react-router'
import { bd, guardarAjustes, nuevoId } from '../datos/bd'
import { type Cuerpo, nombreCuerpo, textoForma } from '../dominio/cuerpo'
import { claveDia } from '../dominio/fechas'
import { num } from '../dominio/numeros'
import { type Ajustes, type Companero, type Complexion, COMPLEXIONES } from '../dominio/tipos'
import { Figura } from './Figura'
import { Hoja } from './Hoja'
import { avisarError } from './Mensajes'
import { Grupo } from './Muestras'
import { Boton, CampoNumero, Interruptor } from './ui'

const DETALLE: Record<Complexion, { texto: string; anchura: number; nivel: number }> = {
  Delgada: { texto: 'Me cuesta engordar', anchura: -1, nivel: 0 },
  Media: { texto: 'Un punto medio', anchura: 0, nivel: 2 },
  Ancha: { texto: 'Engordo con facilidad', anchura: 2, nivel: 2 },
}

/** Tres cuerpos para tocar. Decide qué le pasa a tu compañero si dejas de entrenar. */
export function ElegirComplexion({ de, elegida, alElegir }: { de: Companero; elegida: Complexion | undefined; alElegir: (c: Complexion) => void }) {
  return (
    <Grupo titulo="Tu complexión">
      <div role="group" aria-label="Tu complexión" className="grid grid-cols-3 gap-2">
        {COMPLEXIONES.map((c) => {
          const { texto, anchura, nivel } = DETALLE[c]
          return (
            <button key={c} type="button" aria-pressed={c === elegida} onClick={() => alElegir(c)} className={`pulsable flex min-w-0 flex-col items-center rounded-2xl bg-carta px-1.5 pt-3 pb-2.5 text-center ${c === elegida ? 'ring-3 ring-acento ring-inset' : ''}`}>
              <Figura de={{ ...de, nivel, anchura }} className="w-full" />
              <strong className="mt-1 font-semibold">{c}</strong><span className="text-[13px] leading-tight text-gris">{texto}</span>
            </button>
          )
        })}
      </div>
    </Grupo>
  )
}

/** Qué dice tu peso y tu altura. Deja claro que es solo para el dibujo. */
export function ComoSoy({ cuerpo: { anchura, peso, altura, yo } }: { cuerpo: Cuerpo }) {
  if (anchura === undefined || peso === undefined || altura === undefined) return null
  return <p><strong className="block text-lg leading-tight font-semibold">{nombreCuerpo(anchura, yo.figura)}</strong><span className="text-[15px]">Por tu peso ({num(peso)} kg) y tu altura ({num(altura)} cm). Es solo para el dibujo: no distingue el músculo de la grasa.</span></p>
}

/** En «Tu compañero»: tu complexión, tu peso y altura, y si pierde forma. */
export function TuCuerpo({ cuerpo, ajustes }: { cuerpo: Cuerpo; ajustes: Ajustes }) {
  const [anotando, setAnotando] = useState(false)
  const guardar = (c: Partial<Ajustes>) => void guardarAjustes(c).catch(avisarError)
  const { titulo, texto } = textoForma(cuerpo.forma)
  const faltan = cuerpo.peso === undefined || cuerpo.altura === undefined
  return (
    <>
      <ElegirComplexion de={ajustes.companero} elegida={ajustes.complexion} alElegir={(complexion) => guardar({ complexion })} />
      <section aria-label="Tu cuerpo" className="flex flex-col gap-3 rounded-[22px] bg-verde p-4">
        <ComoSoy cuerpo={cuerpo} />
        {faltan
          ? <><p>Con tu peso y tu altura se parecerá más a ti.</p><Boton estilo="claro" onClick={() => setAnotando(true)}>Poner peso y altura</Boton></>
          : <Link to="/medidas" className="pulsable flex min-h-13 items-center justify-center rounded-[18px] bg-fondo px-5 font-semibold">Cambiar peso o altura</Link>}
        {!faltan && <p className="text-sm">Cuenta el primer peso que anotas cada mes.</p>}
      </section>
      <section aria-label="Su forma" className="rounded-[22px] bg-carta px-4 py-2">
        {ajustes.pierdeForma && <p className="border-b border-pista py-2.5"><strong className="block font-semibold">{titulo}</strong><span className="text-sm text-gris">{texto}</span></p>}
        {/* Al encenderlo se empieza de cero: la pausa de unas vacaciones no se le cobra */}
        <Interruptor titulo="Que cambie si no entreno" texto="Apágalo si estás de vacaciones o con una lesión" activo={ajustes.pierdeForma} alCambiar={(pierdeForma) => guardar({ pierdeForma, formaDesde: pierdeForma ? claveDia(new Date()) : undefined })} />
      </section>
      {anotando && <Anotar cuerpo={cuerpo} alCerrar={() => setAnotando(false)} />}
    </>
  )
}

function Anotar({ cuerpo, alCerrar }: { cuerpo: Cuerpo; alCerrar: () => void }) {
  const [peso, setPeso] = useState<number>()
  const [altura, setAltura] = useState<number>()
  const listo = (cuerpo.peso !== undefined || peso !== undefined) && (cuerpo.altura !== undefined || altura !== undefined)
  const guardar = () => void bd.medidas.add({ id: nuevoId(), fecha: Date.now(), peso, altura }).then(alCerrar, avisarError)
  return (
    <Hoja titulo="Tu peso y tu altura" alCerrar={alCerrar} pie={<Boton className="w-full" disabled={!listo} onClick={guardar}>Guardar</Boton>}>
      {cuerpo.peso === undefined && <CampoNumero etiqueta="Peso, kg" minimo={20} maximo={400} valor={peso} alCambiar={setPeso} />}
      {cuerpo.altura === undefined && <CampoNumero etiqueta="Altura, cm" minimo={80} maximo={250} valor={altura} alCambiar={setAltura} />}
    </Hoja>
  )
}
