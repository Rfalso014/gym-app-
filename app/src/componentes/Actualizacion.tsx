import { useLiveQuery } from 'dexie-react-hooks'
import paquete from '../../package.json'
import { sesionActiva } from '../datos/entrenar'
import { actualizar, buscarVersion, useActualizacion } from '../nativo/actualizaciones'
import { enAndroid } from '../nativo/telefono'
import { Barra } from './Grafica'
import { Boton, Titulo } from './ui'

/** Botón de actualizar, avance de la descarga y error si lo hay. */
function Controles() {
  const { fase, porciento, error } = useActualizacion()
  // Android cierra la app para instalar: durante un entrenamiento es mejor esperar
  const entrenando = useLiveQuery(sesionActiva)
  if (fase === 'bajando' || fase === 'instalando') {
    const texto = fase === 'instalando' ? 'Instalando. La app se cerrará; ábrela de nuevo.' : porciento < 0 ? 'Preparando la descarga…' : `Descargando, ${porciento} %`
    return <div role="status" className="flex flex-col gap-2"><p className="font-semibold">{texto}</p><Barra parte={fase === 'instalando' ? 1 : porciento / 100} nombre="Descarga" /></div>
  }
  return (
    <>
      {error && <p role="alert" className="text-[15px] font-semibold text-[#a5122f]">{error}</p>}
      <Boton disabled={!!entrenando} onClick={() => void actualizar()}>{entrenando ? 'Termina primero tu entrenamiento' : 'Descargar e instalar'}</Boton>
    </>
  )
}

/** Tarjeta de Inicio. Solo aparece si hay una versión nueva. */
export function AvisoActualizacion() {
  const { version } = useActualizacion()
  if (!version?.hayNueva) return null
  return (
    <section className="flex flex-col gap-3 rounded-3xl bg-lila-medio p-4.5">
      <div><h2 className="text-lg font-bold">Versión {version.nombre} disponible</h2><p className="mt-0.5 text-[15px] leading-relaxed text-[#4a4470]">{version.novedades}</p></div>
      <Controles />
    </section>
  )
}

/** Bloque de Perfil: versión instalada y botón para buscar. */
export function TarjetaVersion() {
  const { version, fase, error } = useActualizacion()
  return (
    <section className="flex flex-col gap-3">
      <Titulo extra={`Tienes la ${paquete.version}`}>Versión</Titulo>
      {version?.hayNueva ? <AvisoActualizacion /> : (
        <>
          {error && <p role="alert" className="text-[15px] font-semibold text-[#a5122f]">{error}</p>}
          {version && !error && <p role="status" className="text-[15px] text-gris">Tienes la última versión.</p>}
          {enAndroid ? <Boton estilo="suave" disabled={fase !== 'quieta'} onClick={() => void buscarVersion(true)}>{fase === 'buscando' ? 'Buscando…' : 'Buscar actualizaciones'}</Boton> : <p className="text-[15px] text-gris">Las actualizaciones se instalan desde el teléfono.</p>}
        </>
      )}
    </section>
  )
}
