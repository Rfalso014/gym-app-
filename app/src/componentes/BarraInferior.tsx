import { CalendarDays, ChartNoAxesColumn, Dumbbell, House, UserRound } from 'lucide-react'
import { Link, useLocation } from 'react-router'

const SECCIONES = [
  { rutas: ['/'], texto: 'Inicio', Icono: House },
  { rutas: ['/rutinas', '/ejercicios'], texto: 'Rutinas', Icono: Dumbbell }, // dos pestañas de la misma sección
  { rutas: ['/calendario'], texto: 'Calendario', Icono: CalendarDays },
  { rutas: ['/progreso'], texto: 'Progreso', Icono: ChartNoAxesColumn },
  { rutas: ['/perfil'], texto: 'Perfil', Icono: UserRound },
]
export const tieneBarra = (ruta: string) => SECCIONES.some((s) => s.rutas.includes(ruta))

export function BarraInferior() {
  const { pathname } = useLocation()
  return (
    <nav aria-label="Principal" className="flex shrink-0 border-t border-pista bg-fondo px-1.5 pb-[calc(6px+env(safe-area-inset-bottom))]">
      {SECCIONES.map(({ rutas, texto, Icono }) => {
        const si = rutas.includes(pathname)
        return (
          <Link
            key={texto}
            to={rutas[0]!}
            aria-current={si ? 'page' : undefined}
            // Entre pestañas se reemplaza la anterior: así Atrás vuelve a Inicio y no recorre todas.
            replace={pathname !== '/'}
            className={`relative flex h-15 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[13px] transition-colors ${si ? 'font-semibold text-acento' : 'font-medium text-gris'}`}
          >
            <span aria-hidden className={`absolute -top-px h-[3px] w-9 rounded-full bg-acento transition-opacity duration-200 ${si ? '' : 'opacity-0'}`} />
            <Icono size={23} aria-hidden />
            {texto}
          </Link>
        )
      })}
    </nav>
  )
}
