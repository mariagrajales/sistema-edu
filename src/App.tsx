import './styles/sa-theme.css'
import { useEffect, useState, type ReactNode } from 'react'
import { LoginPage } from './Login/pages/LoginPage'
import { CambiarContrasenaPage } from './Cuenta/pages/CambiarContrasenaPage'
import { RecuperarContrasenaPage } from './Cuenta/pages/RecuperarContrasenaPage'
import { PortalMaestrosPage } from './Maestros/shared/pages/PortalMaestrosPage'
import { DirectorioPersonalPage } from './Administrador/DirectorioPersonal/pages/DirectorioPersonalPage'
import { AltaColaboradorPage } from './Administrador/AltaColaborador/pages/AltaColaboradorPage'
import { DocentesPage } from './Administrador/Docentes/pages/DocentesPage'
import { PersonalTecnicoPage } from './Administrador/PersonalTecnico/pages/PersonalTecnicoPage'
import { BitacoraAuditoriaPage } from './Administrador/BitacoraAuditoria/pages/BitacoraAuditoriaPage'
import { CorreoEnvioPage } from './Administrador/CorreoEnvio/pages/CorreoEnvioPage'
import { PadronGeneralPage } from './ServiciosAcademicos/PadronGeneral/pages/PadronGeneralPage'
import { AltaEstudiantePage } from './ServiciosAcademicos/AltaEstudiante/pages/AltaEstudiantePage'
import { CotejoDocumentacionPage } from './ServiciosAcademicos/CotejoDocumentacion/pages/CotejoDocumentacionPage'
import { TransferenciasPage } from './ServiciosAcademicos/Transferencias/pages/TransferenciasPage'
import { EstadisticasPage } from './ServiciosAcademicos/Estadisticas/pages/EstadisticasPage'
import { ExpedienteAdministrativoPage } from './ServiciosAcademicos/Expediente/pages/ExpedienteAdministrativoPage'
import { EtapasPage } from './ServiciosAcademicos/Etapas/pages/EtapasPage'
import { DirectorioApoyoPage } from './ServiciosAcademicos/DirectorioApoyo/pages/DirectorioApoyoPage'
import { BuscarAlumnoPage } from './Prefectura/pages/BuscarAlumnoPage'
import { PasesPage } from './Prefectura/pages/PasesPage'
import { ValidarPasePage } from './Prefectura/pages/ValidarPasePage'
import { IntervencionesPage } from './Prefectura/pages/IntervencionesPage'
import { ApoyoPage } from './Prefectura/pages/ApoyoPage'
import { CanalizarPage } from './Prefectura/pages/CanalizarPage'
import { CitasPrefecturaPage } from './Prefectura/pages/CitasPrefecturaPage'
import { DashboardPage } from './Psicologia/pages/DashboardPage'
import { CanalizacionesPage } from './Psicologia/pages/CanalizacionesPage'
import { SolicitudesPage } from './Psicologia/pages/SolicitudesPage'
import { ObservacionesPage } from './Psicologia/pages/ObservacionesPage'
import { ValoracionPage } from './Psicologia/pages/ValoracionPage'
import { DuaPage } from './Psicologia/pages/DuaPage'
import { DocumentosPage } from './Psicologia/pages/DocumentosPage'
import { ReportesPage } from './Psicologia/pages/ReportesPage'
import {
  SESSION_CHANGED_EVENT,
  getSession,
  marcarCambioContrasenaRequerido,
  rutaInicioPorRol,
} from './Login/services/authService'
import { PASSWORD_CHANGE_REQUIRED_EVENT, SESSION_EXPIRED_EVENT } from './utils/services/apiClient'
import type { UserRole } from './Login/types/auth'

const RUTA_CONTRASENA = 'cuenta/contrasena'

function leerHash() {
  return window.location.hash.replace('#', '')
}

function rolesDeRuta(ruta: string): UserRole[] {
  if (ruta === RUTA_CONTRASENA) return ['ACADEMIC_SERVICES', 'PSYCHOLOGIST', 'TEACHER', 'PREFECT']
  if (ruta.startsWith('administrador') || ruta.startsWith('servicios-academicos')) return ['ACADEMIC_SERVICES']
  if (ruta.startsWith('maestros')) return ['TEACHER']
  if (ruta.startsWith('prefectura')) return ['PREFECT']
  return ['PSYCHOLOGIST']
}

function paginaAdministrador(ruta: string): ReactNode {
  switch (ruta) {
    case 'administrador/alta':
      return <AltaColaboradorPage />
    case 'administrador/docentes':
      return <DocentesPage />
    case 'administrador/personal-tecnico':
      return <PersonalTecnicoPage />
    case 'administrador/bitacora':
      return <BitacoraAuditoriaPage />
    case 'administrador/correo':
      return <CorreoEnvioPage />
    default:
      return <DirectorioPersonalPage />
  }
}

function paginaServicios(ruta: string): ReactNode {
  switch (ruta) {
    case 'servicios-academicos/alta':
      return <AltaEstudiantePage />
    case 'servicios-academicos/cotejo':
      return <CotejoDocumentacionPage />
    case 'servicios-academicos/transferencias':
      return <TransferenciasPage />
    case 'servicios-academicos/estadisticas':
      return <EstadisticasPage />
    case 'servicios-academicos/expediente':
      return <ExpedienteAdministrativoPage />
    case 'servicios-academicos/ficha':
      return <ExpedienteAdministrativoPage key='ficha' modo='ficha' />
    case 'servicios-academicos/etapas':
      return <EtapasPage />
    case 'servicios-academicos/directorio':
      return <DirectorioApoyoPage roleKey='servicios_academicos' />
    default:
      return <PadronGeneralPage />
  }
}

function paginaPrefectura(ruta: string): ReactNode {
  switch (ruta) {
    case 'prefectura/pases':
      return <PasesPage />
    case 'prefectura/validar':
      return <ValidarPasePage />
    case 'prefectura/intervenciones':
      return <IntervencionesPage />
    case 'prefectura/apoyo':
      return <ApoyoPage />
    case 'prefectura/canalizar':
      return <CanalizarPage />
    case 'prefectura/citas':
      return <CitasPrefecturaPage />
    case 'prefectura/directorio':
      return <DirectorioApoyoPage roleKey='prefectura' />
    default:
      return <BuscarAlumnoPage />
  }
}

function paginaPsicologia(ruta: string): ReactNode {
  switch (ruta) {
    case 'canalizaciones':
      return <CanalizacionesPage />
    case 'solicitudes':
      return <SolicitudesPage />
    case 'observaciones':
      return <ObservacionesPage />
    case 'expediente':
      return <ValoracionPage />
    case 'dua':
      return <DuaPage />
    case 'documentos':
      return <DocumentosPage />
    case 'etapas':
      return <EtapasPage roleKey='psicologia' />
    case 'concentrado':
      return <ReportesPage key='concentrado' concentrado />
    case 'reportes':
      return <ReportesPage key='reportes' />
    case 'directorio-apoyo':
      return <DirectorioApoyoPage roleKey='psicologia' />
    default:
      return <DashboardPage />
  }
}

function App() {
  const [vista, setVista] = useState(leerHash)
  const [session, setSession] = useState(getSession)

  useEffect(() => {
    const onHashChange = () => setVista(leerHash())
    const onSession = () => setSession(getSession())
    const onPasswordRequired = () => marcarCambioContrasenaRequerido()
    window.addEventListener('hashchange', onHashChange)
    window.addEventListener(SESSION_CHANGED_EVENT, onSession)
    window.addEventListener(SESSION_EXPIRED_EVENT, onSession)
    window.addEventListener(PASSWORD_CHANGE_REQUIRED_EVENT, onPasswordRequired)
    window.addEventListener('storage', onSession)
    return () => {
      window.removeEventListener('hashchange', onHashChange)
      window.removeEventListener(SESSION_CHANGED_EVENT, onSession)
      window.removeEventListener(SESSION_EXPIRED_EVENT, onSession)
      window.removeEventListener(PASSWORD_CHANGE_REQUIRED_EVENT, onPasswordRequired)
      window.removeEventListener('storage', onSession)
    }
  }, [])

  const ruta = vista.split('?')[0]
  const debeCambiar = session?.user.mustChangePassword === true
  const destino = !session ? '#login' : debeCambiar ? `#${RUTA_CONTRASENA}` : rutaInicioPorRol(session.user.role)
  const redirigir = !session
    ? ruta !== 'login' && ruta !== 'recuperar'
    : debeCambiar
      ? ruta !== RUTA_CONTRASENA
      : ruta === 'login' || ruta === 'recuperar' || ruta === '' || !rolesDeRuta(ruta).includes(session.user.role)

  useEffect(() => {
    if (redirigir && window.location.hash !== destino) {
      window.location.hash = destino
    }
  }, [redirigir, destino])

  if (!session) return ruta === 'recuperar' ? <RecuperarContrasenaPage /> : <LoginPage />
  if (redirigir) return null
  if (ruta === RUTA_CONTRASENA) return <CambiarContrasenaPage />
  if (ruta.startsWith('maestros')) return <PortalMaestrosPage ruta={ruta} />
  if (ruta.startsWith('prefectura')) return paginaPrefectura(ruta)
  if (ruta.startsWith('administrador')) return paginaAdministrador(ruta)
  if (ruta.startsWith('servicios-academicos')) return paginaServicios(ruta)
  return paginaPsicologia(ruta)
}

export default App
