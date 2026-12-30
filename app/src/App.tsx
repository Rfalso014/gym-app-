import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { BarraInferior, tieneBarra } from './componentes/BarraInferior'
import { EnCurso } from './componentes/EnCurso'
import { Mensajes } from './componentes/Mensajes'
import { seguirPasos } from './datos/pasos'
import { leerAjustes } from './datos/bd'
import { leerCompanero } from './datos/companero'
import { claveDe } from './dominio/companero'
import { ponerTema } from './estado/tema'
import { useBuscarVersion } from './nativo/actualizaciones'
import { actualizarRecordatorios } from './nativo/avisos'
import { useBotonAtras } from './nativo/botonAtras'
import { useRetratos } from './nativo/retratos'
import { useRutaPedida, useWidgets } from './nativo/widgets'
import { AjustesVista } from './pantallas/AjustesVista'
import { Bienvenida } from './pantallas/Bienvenida'
import { Calendario } from './pantallas/Calendario'
import { CompaneroVista } from './pantallas/CompaneroVista'
import { EjercicioFicha } from './pantallas/EjercicioFicha'
import { EjercicioFormulario } from './pantallas/EjercicioFormulario'
import { Ejercicios } from './pantallas/Ejercicios'
import { Entrenar } from './pantallas/Entrenar'
import { Fotos } from './pantallas/Fotos'
import { Inicio } from './pantallas/Inicio'
import { Maquinas } from './pantallas/Maquinas'
import { MaquinaVista } from './pantallas/MaquinaVista'
import { Medidas } from './pantallas/Medidas'
import { Objetivos } from './pantallas/Objetivos'
import { Pasos } from './pantallas/Pasos'
import { Perfil } from './pantallas/Perfil'
import { Progreso } from './pantallas/Progreso'
import { RutinaEditor } from './pantallas/RutinaEditor'
import { Rutinas } from './pantallas/Rutinas'
import { RutinaVista } from './pantallas/RutinaVista'
import { SesionVista } from './pantallas/SesionVista'

/** Aplica el aspecto guardado, también después de restaurar una copia. */
function useTema() {
  const a = useLiveQuery(leerAjustes)
  useEffect(() => { if (a) ponerTema(a) }, [a])
}

/** Qué pantalla corresponde a cada dirección. */
function Contenido() {
  useBotonAtras()
  useEffect(seguirPasos, [])
  // Al abrir, por si la app se actualizó, y al cambiar a tu compañero, que sale en el recordatorio
  const clave = useLiveQuery(async () => claveDe((await leerCompanero()).yo))
  useEffect(() => { if (clave) void actualizarRecordatorios().catch(console.warn) }, [clave])
  useWidgets()
  useRetratos()
  useRutaPedida()
  useBuscarVersion()
  useTema()
  const { pathname } = useLocation()
  return (
    // 100dvh = alto visible real. La barra inferior queda fija y solo se desplaza el contenido; overflow-clip corta lo que se salga.
    <div className="mx-auto flex h-dvh max-w-xl flex-col overflow-clip">
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/rutinas" element={<Rutinas />} />
        <Route path="/rutinas/nueva" element={<RutinaEditor />} />
        <Route path="/rutinas/:id" element={<RutinaVista />} />
        <Route path="/rutinas/:id/editar" element={<RutinaEditor />} />
        <Route path="/entrenar" element={<Entrenar />} />
        <Route path="/sesiones/:id" element={<SesionVista />} />
        <Route path="/ejercicios" element={<Ejercicios />} />
        <Route path="/ejercicios/nuevo" element={<EjercicioFormulario />} />
        <Route path="/ejercicios/:id" element={<EjercicioFicha />} />
        <Route path="/ejercicios/:id/editar" element={<EjercicioFormulario />} />
        <Route path="/maquinas" element={<Maquinas />} />
        <Route path="/maquinas/:id" element={<MaquinaVista />} />
        <Route path="/progreso" element={<Progreso />} />
        <Route path="/medidas" element={<Medidas />} />
        <Route path="/fotos" element={<Fotos />} />
        <Route path="/pasos" element={<Pasos />} />
        <Route path="/objetivos" element={<Objetivos />} />
        <Route path="/calendario" element={<Calendario />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/companero" element={<CompaneroVista />} />
        <Route path="/ajustes" element={<AjustesVista />} />
        <Route path="/bienvenida" element={<Bienvenida />} />
        {/* Cualquier dirección desconocida lleva a Inicio */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {pathname !== '/entrenar' && pathname !== '/bienvenida' && <EnCurso />}
      {/* La barra solo está en las cinco secciones; las demás pantallas tienen flecha para volver */}
      {tieneBarra(pathname) && <BarraInferior />}
      <Mensajes />
    </div>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <Contenido />
    </BrowserRouter>
  )
}
