import { CalendarDays, ChartNoAxesCombined, Dumbbell, House, UserRound } from 'lucide-react'
import { NavLink, useLocation } from 'react-router'

export const SECCIONES = [
  { ruta: '/', texto: 'Inicio', Icono: House },
  { ruta: '/rutinas', texto: 'Rutinas', Icono: Dumbbell },
  { ruta: '/progreso', texto: 'Progreso', Icono: ChartNoAxesCombined },
  { ruta: '/calendario', texto: 'Calendario', Icono: CalendarDays },
  { ruta: '/perfil', texto: 'Perfil', Icono: UserRound },
]

export function BarraInferior() {
  const { pathname } = useLocation()
  return (
    <nav
      aria-label="Principal"
      className="flex shrink-0 border-t border-linea bg-white px-1.5 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))]"
    >
      {SECCIONES.map(({ ruta, texto, Icono }) => (
        <NavLink
          key={ruta}
          to={ruta}
          end={ruta === '/'} // sin esto, Inicio se marcaría en todas las pantallas
          // Entre pestañas se reemplaza la anterior: así Atrás vuelve a Inicio y no recorre todas.
          replace={pathname !== '/'}
          className={({ isActive }) =>
            `flex h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-xs ${isActive ? 'font-bold text-violeta' : 'font-medium text-gris'}`
          }
        >
          <Icono size={24} aria-hidden />
          {texto}
        </NavLink>
      ))}
    </nav>
  )
}
