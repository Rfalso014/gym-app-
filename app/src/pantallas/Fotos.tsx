import { useLiveQuery } from 'dexie-react-hooks'
import { Camera } from 'lucide-react'
import { useState } from 'react'
import { BotonFoto } from '../componentes/BotonFoto'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { Hoja } from '../componentes/Hoja'
import { avisar, confirmar } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, Campo } from '../componentes/ui'
import { bd, nuevoId } from '../datos/bd'
import { useImagen } from '../datos/usar'
import { claveDia, deClave, fechaCorta } from '../dominio/fechas'
import type { Foto } from '../dominio/tipos'

const dia = (f: Foto) => `${fechaCorta(new Date(f.fecha))} ${new Date(f.fecha).getFullYear()}`

function Imagen({ foto, className }: { foto: Foto; className: string }) {
  const url = useImagen(foto.imagen)
  return url ? <img src={url} alt={`Foto del ${dia(foto)}`} className={className} /> : <span className={className} />
}

/** Una foto encima de la otra: al deslizar se descubre la segunda. */
function Comparar({ antes, despues }: { antes: Foto; despues: Foto }) {
  const [corte, setCorte] = useState(50)
  const rotulo = 'absolute bottom-3 rounded-xl bg-fondo px-2.5 py-1 text-sm font-semibold'
  return (
    <>
      <div className="relative aspect-3/4 max-h-[58dvh] w-full overflow-hidden rounded-[22px]">
        <Imagen foto={antes} className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${corte}%)` }}><Imagen foto={despues} className="size-full object-cover" /></div>
        <span aria-hidden className="absolute inset-y-0 -ml-0.5 w-1 bg-fondo" style={{ left: `${corte}%` }} />
        <span className={`${rotulo} left-3`}>{dia(antes)}</span><span className={`${rotulo} right-3`}>{dia(despues)}</span>
      </div>
      <label className="flex flex-col font-semibold">Desliza para comparar<input type="range" min={0} max={100} value={corte} onChange={(e) => setCorte(Number(e.target.value))} className="h-12 w-full accent-acento" /></label>
    </>
  )
}

export function Fotos() {
  const fotos = useLiveQuery(async () => (await bd.fotos.where('tipo').equals('progreso').toArray()).sort((a, b) => b.fecha - a.fecha))
  const [abierta, setAbierta] = useState<string>()
  const [comparando, setComparando] = useState(false)
  const [elegidas, setElegidas] = useState<string[]>([])
  const foto = fotos?.find((f) => f.id === abierta)
  const pareja = (fotos ?? []).filter((f) => elegidas.includes(f.id)).reverse() // la más antigua primero
  const salir = () => { setComparando(false); setElegidas([]) }
  const guardar = (imagen: Blob) => bd.fotos.add({ id: nuevoId(), tipo: 'progreso', fecha: Date.now(), imagen }).then(() => avisar('Foto guardada'))

  return (
    <Pantalla titulo={comparando ? 'Elige dos fotos' : 'Fotos'} subtitulo="Solo están en esta app" volver pie={
      <div className="flex gap-2.5">
        {(fotos?.length ?? 0) > 1 && <Boton estilo="suave" className="flex-1" onClick={() => (comparando ? salir() : setComparando(true))}>{comparando ? 'Cancelar' : 'Comparar'}</Boton>}
        {!comparando && <BotonFoto className="flex-1" alTener={guardar}><Camera size={20} aria-hidden />Añadir foto</BotonFoto>}
      </div>
    }>
      {fotos?.length === 0 && <EstadoVacio Icono={Camera} titulo="Tu primera foto" texto="Hazla siempre en el mismo sitio y con la misma luz: así se nota el cambio." />}
      <ul className="grid grid-cols-3 gap-2 empty:hidden">
        {fotos?.map((f) => (
          <li key={f.id}>
            <button type="button" aria-pressed={comparando ? elegidas.includes(f.id) : undefined} className="pulsable w-full" onClick={() => (comparando ? setElegidas((e) => (e.includes(f.id) ? e.filter((x) => x !== f.id) : [...e, f.id].slice(-2))) : setAbierta(f.id))}>
              <Imagen foto={f} className={`block aspect-3/4 w-full rounded-2xl bg-carta object-cover ${elegidas.includes(f.id) ? 'outline-4 outline-offset-[-4px] outline-acento' : ''}`} />
              <span className="mt-1 block text-[13px] text-gris">{dia(f)}</span>
            </button>
          </li>
        ))}
      </ul>
      {pareja.length === 2 && <Hoja titulo="Antes y después" alCerrar={salir}><Comparar antes={pareja[0]!} despues={pareja[1]!} /></Hoja>}
      {foto && (
        <Hoja titulo={dia(foto)} alCerrar={() => setAbierta(undefined)} pie={<Boton estilo="peligro" className="w-full" onClick={async () => { if (await confirmar({ titulo: '¿Borrar la foto?', texto: 'No se puede deshacer.', boton: 'Borrar', peligro: true })) { await bd.fotos.delete(foto.id); setAbierta(undefined) } }}>Borrar foto</Boton>}>
          <Imagen foto={foto} className="max-h-[55dvh] w-full rounded-2xl object-contain" />
          <Campo etiqueta="Día de la foto" type="date" max={claveDia(new Date())} value={claveDia(new Date(foto.fecha))} onChange={(e) => { if (e.target.value && e.target.value <= claveDia(new Date())) void bd.fotos.update(foto.id, { fecha: deClave(e.target.value).getTime() }) }} />
          <Campo etiqueta="Nota" maxLength={200} defaultValue={foto.nota} onBlur={(e) => void bd.fotos.update(foto.id, { nota: e.target.value })} />
        </Hoja>
      )}
    </Pantalla>
  )
}
