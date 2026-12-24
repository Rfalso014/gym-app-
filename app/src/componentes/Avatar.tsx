import { useLiveQuery } from 'dexie-react-hooks'
import { UserRound } from 'lucide-react'
import { bd, nuevoId } from '../datos/bd'
import { useImagen } from '../datos/usar'

/** Dirección de tu foto de perfil, si tienes. */
export const useFotoPerfil = () => useImagen(useLiveQuery(() => bd.fotos.where('tipo').equals('perfil').first())?.imagen)

/** Tu foto de perfil o, si no hay, un icono. El tamaño y el color de fondo van en `className`. */
export function Avatar({ className }: { className: string }) {
  const foto = useFotoPerfil()
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-full ${className}`}>
      {foto ? <img src={foto} alt="Tu foto" className="size-full object-cover" /> : <UserRound className="size-1/2" aria-hidden />}
    </span>
  )
}

/** Una sola foto de perfil: la nueva sustituye a la anterior. */
export const ponerFotoPerfil = (imagen: Blob) => bd.transaction('rw', bd.fotos, async () => {
  await bd.fotos.where('tipo').equals('perfil').delete()
  await bd.fotos.add({ id: nuevoId(), tipo: 'perfil', fecha: Date.now(), imagen })
})
