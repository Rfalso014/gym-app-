import { useLiveQuery } from 'dexie-react-hooks'
import { Dices } from 'lucide-react'
import { useRef, useState } from 'react'
import { Evolucion, Nivel } from '../componentes/Evolucion'
import { ElegirModelo } from '../componentes/ElegirModelo'
import { Cara, Figura } from '../componentes/Figura'
import { avisarError } from '../componentes/Mensajes'
import { Montes } from '../componentes/Montes'
import { Grupo, Muestras } from '../componentes/Muestras'
import { Pantalla } from '../componentes/Pantalla'
import { TuCuerpo } from '../componentes/TuCuerpo'
import { Boton, BotonIcono, Campo, Fichas, Interruptor, Pestanas } from '../componentes/ui'
import { guardarAjustes, leerAjustes } from '../datos/bd'
import { leerCompanero } from '../datos/companero'
import type { Pose } from '../dominio/figura'
import { alAzar, COLOR_PELO, COLOR_PIEL, COLOR_TINTE } from '../dominio/companero'
import { BARBAS, BOCAS, CABEZAS, CARAS, CEJAS, type Companero, CUELLOS, DIBUJOS, FIGURAS, GESTOS, GRUPOS, MARCAS, NARICES, OJOS, PEINADOS, PELOS, PIELES, ROPA_ABAJO, ROPA_ARRIBA, TINTES } from '../dominio/tipos'

const PARTES = ['Persona', 'Pelo', 'Cara', 'Ropa', 'Extras'] as const
const POSES: readonly { valor: Pose; texto: string }[] = [...GRUPOS.map((g) => ({ valor: g, texto: g })), { valor: 'Descanso', texto: 'Dormido' }]

type PropsParte = { yo: Companero; cambiar: (c: Partial<Companero>) => void }

/** Aquí se cambia a tu compañero. Todo se guarda al tocarlo; la vista previa no se mueve de arriba. */
export function CompaneroVista() {
  const datos = useLiveQuery(leerCompanero)
  const ajustes = useLiveQuery(leerAjustes)
  const [parte, setParte] = useState<(typeof PARTES)[number]>('Persona')
  const [pose, setPose] = useState<Pose>('Bíceps')
  // El aspecto de antes de «Sorpréndeme» o de elegir otra persona, por si el nuevo no gusta
  const [anterior, setAnterior] = useState<Companero>()
  const vista = useRef<HTMLDivElement>(null)
  if (!datos || !ajustes) return null
  const { yo: aspecto, dias, nivel } = datos
  const { nivel: _, anchura: __, ...yo } = aspecto // el cuerpo no se guarda: sale de tus datos
  const guardar = (companero: Companero) => void guardarAjustes({ companero }).catch(avisarError)
  const cambiar = (c: Partial<Companero>) => guardar({ ...yo, ...c })
  // Cada pestaña empieza por arriba, no donde dejaste la anterior
  const abrir = (p: typeof parte) => { setParte(p); vista.current?.closest('main')?.scrollTo(0, 0) }
  const reemplazar = (nuevo: Companero) => { setAnterior(yo); guardar(nuevo) }

  return (
    <Pantalla titulo={yo.nombre || 'Tu compañero'} volver acciones={<BotonIcono etiqueta="Sorpréndeme" className="bg-carta" onClick={() => reemplazar(alAzar(yo))}><Dices size={23} aria-hidden /></BotonIcono>}>
      {/* Se queda arriba al desplazarse: así ves cada cambio */}
      <div ref={vista} className="sticky -top-1 z-10 -mx-5 -mt-1 flex flex-col gap-3 bg-fondo px-5 pt-1 pb-2">
        <div className="relative grid h-56 place-items-center overflow-hidden rounded-[22px] bg-verde">
          <Montes cielo="verde" className="absolute inset-0 size-full" />
          <Figura key={pose} de={aspecto} pose={pose} mueve className="relative h-52 max-w-full" />
        </div>
        <Pestanas opciones={PARTES} elegida={parte} alElegir={abrir} />
      </div>

      {parte === 'Persona' && (
        <>
          <section className="rounded-[22px] bg-melocoton p-4"><Nivel nivel={nivel} dias={dias} /></section>
          <TuCuerpo cuerpo={datos} ajustes={ajustes} />
          <Grupo titulo="Empieza por una"><ElegirModelo de={yo} alElegir={reemplazar} /></Grupo>
          <Opciones titulo="Figura" lista={FIGURAS} elegida={yo.figura} alElegir={(figura) => cambiar({ figura })} />
          <Muestras titulo="Color de la piel" opciones={PIELES} elegida={yo.piel} color={(o) => COLOR_PIEL[o]} alElegir={(piel) => cambiar({ piel })} />
          <Grupo titulo="Así se pone fuerte"><Evolucion de={aspecto} actual={nivel} /></Grupo>
          <Campo etiqueta="Nombre" placeholder="El que quieras" maxLength={20} defaultValue={yo.nombre} onChange={(e) => cambiar({ nombre: e.target.value.trim() })} />
        </>
      )}
      {parte === 'Pelo' && <PartePelo yo={yo} cambiar={cambiar} />}
      {parte === 'Cara' && <ParteCara yo={yo} cambiar={cambiar} />}
      {parte === 'Ropa' && <ParteRopa yo={yo} cambiar={cambiar} />}
      {parte === 'Extras' && <ParteExtras yo={yo} cambiar={cambiar} />}

      <Grupo titulo="Míralo entrenar"><Fichas enLinea etiqueta="Músculo" opciones={POSES} elegidas={[pose]} alElegir={setPose} /></Grupo>
      {anterior && <Boton estilo="suave" onClick={() => { guardar(anterior); setAnterior(undefined) }}>Volver al de antes</Boton>}
      <p className="text-sm text-gris">También cambia en los recordatorios y los widgets. Tardan unos segundos en actualizarse, con la app abierta.</p>
    </Pantalla>
  )
}

function Opciones<T extends string>({ titulo, lista, elegida, alElegir }: { titulo: string; lista: readonly T[]; elegida: T; alElegir: (v: T) => void }) {
  return <Grupo titulo={titulo}><Fichas etiqueta={titulo} opciones={lista.map((v) => ({ valor: v, texto: v }))} elegidas={[elegida]} alElegir={alElegir} /></Grupo>
}

/** Opciones que se eligen viendo cómo le quedan, con su propia cara. */
function OpcionesCara<C extends 'cabeza' | 'cara' | 'peinado' | 'barba' | 'ojos' | 'cejas' | 'nariz' | 'boca' | 'marca'>({ titulo, campo, lista, yo, cambiar }: PropsParte & { titulo: string; campo: C; lista: readonly Companero[C][] }) {
  return (
    <Grupo titulo={titulo}>
      <div role="group" aria-label={titulo} className="grid grid-cols-3 gap-2">
        {lista.map((v) => {
          const si = yo[campo] === v
          return (
            <button key={v} type="button" aria-pressed={si} onClick={() => cambiar({ [campo]: v })} className={`pulsable flex min-w-0 flex-col items-center gap-1 rounded-2xl bg-carta px-1 py-2.5 text-[15px] font-semibold ${si ? 'ring-3 ring-acento ring-inset' : ''}`}>
              <Cara de={{ ...yo, [campo]: v }} className="w-20" />{v}
            </button>
          )
        })}
      </div>
    </Grupo>
  )
}

/** Los colores de la ropa y los extras */
function Tinte<C extends 'colorArriba' | 'colorDibujo' | 'colorAbajo' | 'colorCalcetines' | 'colorZapatillas' | 'colorExtras'>({ titulo, campo, yo, cambiar }: PropsParte & { titulo: string; campo: C }) {
  return <Muestras titulo={titulo} opciones={TINTES} elegida={yo[campo]} color={(o) => COLOR_TINTE[o]} alElegir={(v) => cambiar({ [campo]: v })} />
}

function PartePelo({ yo, cambiar }: PropsParte) {
  return (
    <>
      <OpcionesCara titulo="Peinado" campo="peinado" lista={PEINADOS} yo={yo} cambiar={cambiar} />
      <Muestras titulo="Color del pelo" opciones={PELOS} elegida={yo.pelo} color={(o) => COLOR_PELO[o]} alElegir={(pelo) => cambiar({ pelo })} />
      <OpcionesCara titulo="Barba" campo="barba" lista={BARBAS} yo={yo} cambiar={cambiar} />
    </>
  )
}

function ParteCara({ yo, cambiar }: PropsParte) {
  return (
    <>
      <OpcionesCara titulo="Ojos" campo="ojos" lista={OJOS} yo={yo} cambiar={cambiar} />
      <div className="rounded-[22px] bg-carta px-4 py-1"><Interruptor titulo="Pestañas" activo={yo.pestanas} alCambiar={(pestanas) => cambiar({ pestanas })} /></div>
      <OpcionesCara titulo="Cejas" campo="cejas" lista={CEJAS} yo={yo} cambiar={cambiar} />
      <OpcionesCara titulo="Nariz" campo="nariz" lista={NARICES} yo={yo} cambiar={cambiar} />
      <OpcionesCara titulo="Boca" campo="boca" lista={BOCAS} yo={yo} cambiar={cambiar} />
      <OpcionesCara titulo="Detalle" campo="marca" lista={MARCAS} yo={yo} cambiar={cambiar} />
      <Opciones titulo="Gesto al apretar" lista={GESTOS} elegida={yo.gesto} alElegir={(gesto) => cambiar({ gesto })} />
    </>
  )
}

function ParteRopa({ yo, cambiar }: PropsParte) {
  const vestido = yo.arriba !== 'Sin camiseta'
  return (
    <>
      <Opciones titulo="Arriba" lista={ROPA_ARRIBA} elegida={yo.arriba} alElegir={(arriba) => cambiar({ arriba })} />
      {(vestido || yo.figura === 'Mujer') && <Tinte titulo="Color de arriba" campo="colorArriba" yo={yo} cambiar={cambiar} />}
      {vestido && <Opciones titulo="Dibujo" lista={DIBUJOS} elegida={yo.dibujo} alElegir={(dibujo) => cambiar({ dibujo })} />}
      {vestido && yo.dibujo !== 'Liso' && <Tinte titulo="Color del dibujo" campo="colorDibujo" yo={yo} cambiar={cambiar} />}
      <Opciones titulo="Abajo" lista={ROPA_ABAJO} elegida={yo.abajo} alElegir={(abajo) => cambiar({ abajo })} />
      <Tinte titulo="Color de abajo" campo="colorAbajo" yo={yo} cambiar={cambiar} />
      <Tinte titulo="Zapatillas" campo="colorZapatillas" yo={yo} cambiar={cambiar} />
      <Tinte titulo="Calcetines" campo="colorCalcetines" yo={yo} cambiar={cambiar} />
    </>
  )
}

function ParteExtras({ yo, cambiar }: PropsParte) {
  return (
    <>
      <OpcionesCara titulo="En la cabeza" campo="cabeza" lista={CABEZAS} yo={yo} cambiar={cambiar} />
      <OpcionesCara titulo="En los ojos" campo="cara" lista={CARAS} yo={yo} cambiar={cambiar} />
      <Opciones titulo="En el cuello" lista={CUELLOS} elegida={yo.cuello} alElegir={(cuello) => cambiar({ cuello })} />
      <div className="rounded-[22px] bg-carta px-4 py-1"><Interruptor titulo="Capa" activo={yo.capa} alCambiar={(capa) => cambiar({ capa })} /><Interruptor titulo="Muñequeras" activo={yo.munequeras} alCambiar={(munequeras) => cambiar({ munequeras })} /><Interruptor titulo="Guantes de boxeo" activo={yo.guantes} alCambiar={(guantes) => cambiar({ guantes })} /><Interruptor titulo="Cinturón de fuerza" activo={yo.cinturon} alCambiar={(cinturon) => cambiar({ cinturon })} /></div>
      <Tinte titulo="Color de los extras" campo="colorExtras" yo={yo} cambiar={cambiar} />
    </>
  )
}
