import { useLiveQuery } from 'dexie-react-hooks'
import { Camera, ChevronLeft, ChevronRight, Images } from 'lucide-react'
import { useState } from 'react'
import { BotonFoto } from '../componentes/BotonFoto'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { Comparador, diaDe, ImagenFoto } from '../componentes/FotosProgreso'
import { Hoja } from '../componentes/Hoja'
import { avisar, avisarError, confirmar } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, BotonIcono, Campo, Fichas, Pestanas, Titulo } from '../componentes/ui'
import { bd, nuevoId } from '../datos/bd'
import { claveDia, cuando, deClave } from '../dominio/fechas'
import { anguloSiguiente, antesYDespues, pesoCerca, porMes, tiempoEntre } from '../dominio/fotos'
import { num } from '../dominio/numeros'
import { ANGULOS, type Angulo, type Foto, type Medida } from '../dominio/tipos'

const FILTROS = ['Todas', ...ANGULOS] as const
const OPCIONES_ANGULO = ANGULOS.map((a) => ({ valor: a, texto: a }))
const hoyClave = () => claveDia(new Date())
/** Si es de hoy, con su hora: así las tres de hoy conservan el orden */
const momentoDe = (clave: string) => (clave === hoyClave() ? Date.now() : deClave(clave).getTime())

export function Fotos() {
  const datos = useLiveQuery(async () => ({ fotos: (await bd.fotos.where('tipo').equals('progreso').toArray()).sort((a, b) => b.fecha - a.fecha), medidas: await bd.medidas.toArray() }))
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]>('Todas')
  const [nueva, setNueva] = useState<Blob>()
  const [abierta, setAbierta] = useState<string>()
  const [eligiendo, setEligiendo] = useState(false)
  const [elegidas, setElegidas] = useState<string[]>([])
  if (!datos) return null
  const { fotos, medidas } = datos
  const vistas = filtro === 'Todas' ? fotos : fotos.filter((f) => f.angulo === filtro)
  const pareja = vistas.filter((f) => elegidas.includes(f.id)).reverse() // la más antigua primero
  const cambio = antesYDespues(vistas)
  const salir = () => { setEligiendo(false); setElegidas([]) }
  const tocar = (id: string) => (eligiendo ? setElegidas((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id].slice(-2))) : setAbierta(id))
  const recibir = async (imagen: Blob) => setNueva(imagen)

  return (
    <Pantalla titulo={eligiendo ? 'Elige dos fotos' : 'Tus fotos'} subtitulo={fotos[0] ? `La última: ${cuando(new Date(fotos[0].fecha)).toLowerCase()}` : 'Solo están en esta app'} volver pie={eligiendo ? <Boton estilo="suave" className="w-full" onClick={salir}>Cancelar</Boton> : (
      <div className="flex gap-2.5">
        <BotonFoto className="flex-1" alTener={recibir}><Images size={20} aria-hidden />Galería</BotonFoto>
        <BotonFoto camara estilo="principal" className="flex-1" alTener={recibir}><Camera size={20} aria-hidden />Hacer foto</BotonFoto>
      </div>
    )}>
      {fotos.length === 0 && <EstadoVacio Icono={Camera} titulo="Tu primera foto" texto="Hazte una de frente, una de lado y una de espalda. Siempre en el mismo sitio y con la misma luz: así se nota el cambio." />}
      {fotos.length > 0 && <Pestanas opciones={FILTROS} elegida={filtro} alElegir={(f) => { setFiltro(f); setElegidas([]) }} />}

      {cambio && !eligiendo && (
        <section className="flex flex-col gap-3 rounded-[26px] bg-verde p-4">
          <Cambio antes={cambio[0]} despues={cambio[1]} medidas={medidas} />
          {vistas.length > 2 && <Boton estilo="claro" onClick={() => setEligiendo(true)}>Comparar otras dos</Boton>}
        </section>
      )}
      {!cambio && vistas.length > 0 && !eligiendo && <p className="rounded-[22px] bg-verde p-4">Cuando tengas otra foto del mismo lado, hecha otro día, aquí verás el antes y el después.</p>}
      {fotos.length > 0 && vistas.length === 0 && <p className="rounded-[22px] bg-carta p-4 text-gris">Aún no tienes fotos de {filtro.toLowerCase()}.</p>}

      {porMes(vistas).map(({ mes, fotos: suyas }) => (
        <section key={mes} className="flex flex-col gap-3">
          <Titulo extra={suyas.length === 1 ? '1 foto' : `${suyas.length} fotos`}>{mes}</Titulo>
          <ul className="grid grid-cols-3 gap-2">
            {suyas.map((f) => {
              const peso = pesoCerca(medidas, f.fecha)?.peso
              return (
                <li key={f.id}>
                  <button type="button" aria-pressed={eligiendo ? elegidas.includes(f.id) : undefined} className="pulsable w-full text-left" onClick={() => tocar(f.id)}>
                    <ImagenFoto foto={f} className={`block aspect-3/4 w-full rounded-2xl bg-carta object-cover ${elegidas.includes(f.id) ? 'outline-4 outline-offset-[-4px] outline-acento' : ''}`} />
                    <span className="mt-1.5 block text-sm font-semibold">Día {new Date(f.fecha).getDate()}</span>
                    <span className="block truncate text-[13px] text-gris">{[f.angulo, peso !== undefined && `${num(peso)} kg`].filter(Boolean).join(', ')}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      {pareja.length === 2 && <Hoja titulo="Antes y después" alCerrar={salir}><Cambio antes={pareja[0]!} despues={pareja[1]!} medidas={medidas} /></Hoja>}
      {nueva && <NuevaFoto imagen={nueva} angulo={filtro === 'Todas' ? anguloSiguiente(fotos, new Date()) : filtro} alCerrar={() => setNueva(undefined)} />}
      {abierta && <VerFoto fotos={vistas} id={abierta} medidas={medidas} alCambiar={setAbierta} />}
    </Pantalla>
  )
}

/** El antes y el después, con el tiempo que ha pasado y tu cambio de peso si lo anotaste. */
function Cambio({ antes, despues, medidas }: { antes: Foto; despues: Foto; medidas: Medida[] }) {
  const [p1, p2] = [antes, despues].map((f) => pesoCerca(medidas, f.fecha)?.peso)
  const diferencia = p1 !== undefined && p2 !== undefined ? p2 - p1 : undefined
  return (
    <>
      <div><h2 className="text-xl leading-tight font-semibold">{tiempoEntre(antes.fecha, despues.fecha)} de cambio</h2><p className="text-[15px]">{diferencia === undefined ? 'Pasa el dedo por la foto' : `De ${num(p1!)} a ${num(p2!)} kg (${diferencia > 0 ? '+' : diferencia < 0 ? '−' : ''}${num(Math.abs(diferencia))})`}</p></div>
      <Comparador key={antes.id + despues.id} antes={antes} despues={despues} className="mx-auto max-w-[43dvh]" />
    </>
  )
}

/** Antes de guardar: se ve la foto y se dice de qué lado y de qué día es. */
function NuevaFoto({ imagen, angulo, alCerrar }: { imagen: Blob; angulo: Angulo; alCerrar: () => void }) {
  const [lado, setLado] = useState(angulo)
  const [dia, setDia] = useState(hoyClave)
  const [nota, setNota] = useState('')
  const valido = !!dia && dia <= hoyClave()
  const guardar = () => bd.fotos.add({ id: nuevoId(), tipo: 'progreso', fecha: momentoDe(dia), angulo: lado, nota: nota.trim() || undefined, imagen }).then(() => { avisar('Foto guardada'); alCerrar() }, avisarError)
  return (
    <Hoja titulo="Nueva foto" alCerrar={alCerrar} pie={<Boton className="w-full" disabled={!valido} onClick={guardar}>Guardar foto</Boton>}>
      <ImagenFoto foto={{ fecha: Date.now(), imagen }} className="mx-auto h-[40dvh] max-w-full rounded-2xl object-contain" />
      <Fichas etiqueta="Lado" opciones={OPCIONES_ANGULO} elegidas={[lado]} alElegir={setLado} />
      <Campo etiqueta="Día de la foto" type="date" max={hoyClave()} value={dia} onChange={(e) => setDia(e.target.value)} />
      <Campo etiqueta="Nota" placeholder="Opcional" maxLength={200} value={nota} onChange={(e) => setNota(e.target.value)} />
    </Hoja>
  )
}

/** Una foto en grande. Con las flechas pasas a la anterior o a la siguiente. */
function VerFoto({ fotos, id, medidas, alCambiar }: { fotos: Foto[]; id: string; medidas: Medida[]; alCambiar: (id: string | undefined) => void }) {
  const i = fotos.findIndex((f) => f.id === id), foto = fotos[i]
  if (!foto) return null
  const medida = pesoCerca(medidas, foto.fecha)
  const cambiar = (c: Partial<Foto>) => void bd.fotos.update(foto.id, c).catch(avisarError)
  async function borrar() {
    if (!(await confirmar({ titulo: '¿Borrar la foto?', texto: 'No se puede deshacer.', boton: 'Borrar', peligro: true }))) return
    await bd.fotos.delete(id)
    alCambiar(undefined)
  }
  return (
    <Hoja alta titulo={diaDe(foto)} alCerrar={() => alCambiar(undefined)} pie={<Boton estilo="peligro" className="w-full" onClick={borrar}>Borrar foto</Boton>}>
      <div className="relative">
        <ImagenFoto key={id} foto={foto} className="mx-auto h-[52dvh] w-full rounded-2xl bg-carta object-contain" />
        {/* La lista va de la más nueva a la más antigua: hacia la izquierda, el pasado */}
        <BotonIcono etiqueta="Foto anterior" disabled={i === fotos.length - 1} className="absolute top-1/2 left-2 -translate-y-1/2 bg-fondo" onClick={() => alCambiar(fotos[i + 1]!.id)}><ChevronLeft size={25} aria-hidden /></BotonIcono>
        <BotonIcono etiqueta="Foto siguiente" disabled={i === 0} className="absolute top-1/2 right-2 -translate-y-1/2 bg-fondo" onClick={() => alCambiar(fotos[i - 1]!.id)}><ChevronRight size={25} aria-hidden /></BotonIcono>
      </div>
      {medida && <p>Pesabas <strong className="font-semibold">{num(medida.peso!)} kg</strong> <span className="text-gris">(anotado el {diaDe(medida)})</span></p>}
      <Fichas etiqueta="Lado" opciones={OPCIONES_ANGULO} elegidas={foto.angulo ? [foto.angulo] : []} alElegir={(angulo) => cambiar({ angulo })} />
      <Campo key={`d${id}`} etiqueta="Día de la foto" type="date" max={hoyClave()} value={claveDia(new Date(foto.fecha))} onChange={(e) => { if (e.target.value && e.target.value <= hoyClave()) cambiar({ fecha: momentoDe(e.target.value) }) }} />
      <Campo key={`n${id}`} etiqueta="Nota" maxLength={200} defaultValue={foto.nota} onBlur={(e) => cambiar({ nota: e.target.value })} />
    </Hoja>
  )
}
