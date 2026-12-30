import paquete from '../../package.json'
import { useLiveQuery } from 'dexie-react-hooks'
import { Bell, CalendarDays, Camera, Dumbbell, Info, LayoutGrid, type LucideIcon, Palette, PersonStanding, RefreshCw, ShieldCheck, Smartphone, Target, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Figura } from '../componentes/Figura'
import { Avatar, ponerFotoPerfil, useFotoPerfil } from '../componentes/Avatar'
import { BotonFoto } from '../componentes/BotonFoto'
import { FilaEnlace } from '../componentes/Enlaces'
import { Hoja } from '../componentes/Hoja'
import { avisarError } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, Campo, Titulo } from '../componentes/ui'
import { guardarAjustes, leerAjustes } from '../datos/bd'
import { leerCompanero } from '../datos/companero'
import { claveDia, cuando, edad } from '../dominio/fechas'
import { num } from '../dominio/numeros'
import type { Ajustes } from '../dominio/tipos'
import { enAndroid } from '../nativo/telefono'
import { PARTES_AJUSTES, type ParteAjustes } from './AjustesVista'

const TARJETA = 'rounded-[22px] bg-carta px-4 py-1'

const guardar = (c: Partial<Ajustes>) => void guardarAjustes(c).catch(avisarError)

export function Perfil() {
  const navegar = useNavigate()
  // Sin valor mientras se lee: si no, los campos de texto se crearían vacíos
  const a = useLiveQuery(leerAjustes)
  const [hoja, setHoja] = useState<'datos'>()
  const foto = useFotoPerfil()
  const mio = useLiveQuery(leerCompanero)
  if (!a || !mio) return null
  const anios = edad(a.nacimiento)
  // Cada fila dice cómo está puesto: muchas veces no hace falta ni entrar
  const ajustes: [ParteAjustes, LucideIcon, string][] = [
    ['aspecto', Palette, { claro: 'Modo claro', oscuro: 'Modo oscuro', sistema: 'Como tu teléfono' }[a.tema]],
    ['alarma', Bell, a.sonido ? a.tonoAlarma?.nombre ?? a.sonidoAlarma : 'Sin sonido'],
    ['entreno', Dumbbell, `${a.metaSemanal} ${a.metaSemanal === 1 ? 'día' : 'días'} por semana, barra de ${num(a.barra)} kg`],
    ['avisos', CalendarDays, a.recordatorios ? `A las ${a.horaRecordatorio}` : 'Apagados'],
    ...(enAndroid ? [['widgets', LayoutGrid, 'Para la pantalla de inicio'] as [ParteAjustes, LucideIcon, string]] : []),
    ['copia', ShieldCheck, a.ultimaCopia ? `Última: ${cuando(new Date(a.ultimaCopia)).toLowerCase()}` : 'Aún no tienes ninguna'],
    ['version', RefreshCw, `Tienes la ${paquete.version}`],
  ]

  return (
    <Pantalla titulo="Perfil">
      <section className="relative overflow-hidden rounded-[22px] bg-verde p-4.5">
        <Figura de={mio.yo} className="absolute right-2.5 bottom-2 w-34" />
        <div className="relative flex items-center gap-3.5">
          <Avatar className="size-21 bg-fondo" />
          <div className="max-w-28 min-w-0">
            <h2 className="text-2xl leading-tight font-semibold wrap-break-word">{a.nombre || 'Tu nombre'}</h2>
            {anios !== undefined && <p className="font-medium">{anios} {anios === 1 ? 'año' : 'años'}</p>}
            {a.proposito && <p className="line-clamp-2 text-[15px]">{a.proposito}</p>}
          </div>
        </div>
        <BotonFoto lado={512} estilo="claro" className="relative mt-3.5 min-h-12" alTener={ponerFotoPerfil}><Camera size={20} aria-hidden />{foto ? 'Cambiar foto' : 'Poner foto'}</BotonFoto>
      </section>

      <section className="flex flex-col gap-3">
        <Titulo>Tú</Titulo>
        <div className={TARJETA}>
          <FilaEnlace Icono={UserRound} titulo="Tus datos" texto="Nombre, nacimiento y propósito" alPulsar={() => setHoja('datos')} />
          <FilaEnlace Icono={PersonStanding} titulo="Tu compañero" texto={`Nivel ${mio.yo.nivel + 1} de 8. Cámbialo a tu gusto`} ruta="/companero" />
          <FilaEnlace Icono={Target} titulo="Tus metas" texto="Metas, retos e insignias" ruta="/objetivos" />
          <FilaEnlace Icono={Camera} titulo="Tus fotos" texto="Compara antes y después" ruta="/fotos" />
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <Titulo>Ajustes</Titulo>
        <div className={TARJETA}>
          {ajustes.map(([parte, Icono, texto]) => <FilaEnlace key={parte} Icono={Icono} titulo={PARTES_AJUSTES[parte]} texto={texto} ruta={`/ajustes?ver=${parte}`} />)}
          <FilaEnlace Icono={Info} titulo="Ver la introducción" texto="Repite la bienvenida" alPulsar={() => void navegar('/bienvenida')} />
        </div>
      </section>
      <p className="flex items-center gap-3 text-sm text-gris"><Smartphone size={22} className="shrink-0" aria-hidden />Tus datos están solo en este teléfono.</p>

      {hoja === 'datos' && (
        <Hoja titulo="Tus datos" alCerrar={() => setHoja(undefined)} pie={<Boton className="w-full" onClick={() => setHoja(undefined)}>Listo</Boton>}>
          <Campo etiqueta="Nombre" maxLength={40} defaultValue={a.nombre} onChange={(e) => guardar({ nombre: e.target.value.trim() })} />
          <Campo etiqueta="Fecha de nacimiento" type="date" max={claveDia(new Date())} defaultValue={a.nacimiento} onChange={(e) => guardar({ nacimiento: e.target.value || undefined })} />
          <Campo etiqueta="¿Qué quieres conseguir?" maxLength={200} defaultValue={a.proposito} onChange={(e) => guardar({ proposito: e.target.value })} />
        </Hoja>
      )}
    </Pantalla>
  )
}
