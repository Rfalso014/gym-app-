import { useLiveQuery } from 'dexie-react-hooks'
import { CalendarDays, Camera, Info, PawPrint, Ruler, Settings, Smartphone } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Animal, ElegirAnimal } from '../componentes/Animal'
import { Avatar, ponerFotoPerfil, useFotoPerfil } from '../componentes/Avatar'
import { BotonFoto } from '../componentes/BotonFoto'
import { FilaEnlace } from '../componentes/Enlaces'
import { Hoja } from '../componentes/Hoja'
import { avisarError } from '../componentes/Mensajes'
import { Pantalla } from '../componentes/Pantalla'
import { Boton, Campo } from '../componentes/ui'
import { guardarAjustes, leerAjustes } from '../datos/bd'
import { leerDatos } from '../datos/entrenar'
import { claveDia, edad } from '../dominio/fechas'
import { valorActual } from '../dominio/logros'
import { num } from '../dominio/numeros'
import type { Ajustes } from '../dominio/tipos'

const guardar = (c: Partial<Ajustes>) => void guardarAjustes(c).catch(avisarError)

export function Perfil() {
  const navegar = useNavigate()
  // Sin valor mientras se lee: si no, los campos de texto se crearían vacíos
  const a = useLiveQuery(leerAjustes)
  const [eligiendo, setEligiendo] = useState(false)
  const foto = useFotoPerfil()
  const fisico = useLiveQuery(async () => {
    const d = await leerDatos()
    return { peso: valorActual({ tipo: 'peso' }, d, new Date()), altura: d.medidas.filter((m) => m.altura).sort((x, y) => y.fecha - x.fecha)[0]?.altura }
  })
  if (!a) return null
  const anios = edad(a.nacimiento)
  const datos = [fisico?.peso !== undefined && `${num(fisico.peso)} kg`, fisico?.altura && `${num(fisico.altura)} cm`].filter(Boolean).join(', ')

  return (
    <Pantalla titulo="Perfil">
      <section className="relative overflow-hidden rounded-[22px] bg-verde p-4.5">
        <Animal cual={a.animal} className="absolute -top-3 -right-7 w-38" />
        <div className="relative flex items-center gap-3.5">
          <Avatar className="size-21 bg-fondo" />
          <div className="max-w-36 min-w-0">
            <h2 className="text-2xl leading-tight font-semibold wrap-break-word">{a.nombre || 'Tu nombre'}</h2>
            {anios !== undefined && <p className="font-medium">{anios} {anios === 1 ? 'año' : 'años'}</p>}
            {a.proposito && <p className="line-clamp-2 text-[15px]">{a.proposito}</p>}
          </div>
        </div>
        <BotonFoto lado={512} estilo="claro" className="relative mt-3.5 min-h-12" alTener={ponerFotoPerfil}><Camera size={20} aria-hidden />{foto ? 'Cambiar foto' : 'Poner foto'}</BotonFoto>
      </section>

      <section className="flex flex-col gap-4">
        <Campo etiqueta="Nombre" maxLength={40} defaultValue={a.nombre} onChange={(e) => guardar({ nombre: e.target.value.trim() })} />
        <Campo etiqueta="Fecha de nacimiento" type="date" max={claveDia(new Date())} defaultValue={a.nacimiento} onChange={(e) => guardar({ nacimiento: e.target.value || undefined })} />
        <Campo etiqueta="¿Qué quieres conseguir?" maxLength={200} defaultValue={a.proposito} onChange={(e) => guardar({ proposito: e.target.value })} />
      </section>

      <section className="rounded-[22px] bg-carta px-4 py-1">
        <FilaEnlace Icono={PawPrint} titulo="Tu compañero" texto={a.animal} alPulsar={() => setEligiendo(true)} />
        <FilaEnlace Icono={Ruler} titulo="Datos físicos" texto={datos || 'Anota tu peso y tu altura'} ruta="/medidas" />
        <FilaEnlace Icono={CalendarDays} titulo="Historial" texto="Todos tus entrenamientos" ruta="/calendario" />
        <FilaEnlace Icono={Settings} titulo="Ajustes" texto="Aspecto, alarma y copia de seguridad" ruta="/ajustes" />
        <FilaEnlace Icono={Info} titulo="Ver la introducción" texto="Repite la bienvenida" alPulsar={() => void navegar('/bienvenida')} />
      </section>
      <p className="flex items-center gap-3 text-sm text-gris"><Smartphone size={22} className="shrink-0" aria-hidden />Tus datos están solo en este teléfono.</p>

      {eligiendo && (
        <Hoja titulo="Elige tu compañero" alCerrar={() => setEligiendo(false)} pie={<Boton className="w-full" onClick={() => setEligiendo(false)}>Listo</Boton>}>
          <ElegirAnimal elegido={a.animal} alElegir={(animal) => guardar({ animal })} />
        </Hoja>
      )}
    </Pantalla>
  )
}
