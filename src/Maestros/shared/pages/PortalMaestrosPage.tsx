import { useState } from 'react'
import { AppTemplate } from '../templates/AppTemplate'
import { HomePage } from '../../Home/pages/HomePage'
import { CanalizacionesPage } from '../../Canalizaciones/pages/CanalizacionesPage'
import { FichaDuaPage } from '../../Paginas/FichaDuaPage'
import { BitacoraPage } from '../../Paginas/BitacoraPage'
import { ObservacionPage } from '../../Paginas/ObservacionPage'
import { CitasPage } from '../../Paginas/CitasPage'
import { PasesPage } from '../../Paginas/PasesPage'
import { LineaTiempoPage } from '../../Paginas/LineaTiempoPage'
import { ContactoPage } from '../../Paginas/ContactoPage'
import { useTheme } from '../../../utils/hooks/useTheme'
import { useAlumnosDocente } from '../hooks/useAlumnosDocente'

const vistas = ['canalizaciones', 'dua', 'bitacora', 'observacion', 'contacto', 'citas', 'pases', 'linea-tiempo'] as const

export function PortalMaestrosPage({ ruta }: { ruta: string }) {
  const { theme, setTheme } = useTheme()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { alumnos, cargando, error, recargar } = useAlumnosDocente()
  const segmento = ruta.replace(/^maestros\/?/, '')
  const vista = (vistas as readonly string[]).includes(segmento) ? segmento : 'directorio'

  const navegar = (id: string) => {
    window.location.hash = id === 'directorio' ? '#maestros' : `#maestros/${id}`
  }

  return (
    <AppTemplate
      activeId={vista}
      onNavigate={navegar}
      theme={theme}
      onChangeTheme={setTheme}
      sidebarOpen={sidebarOpen}
      onOpenSidebar={() => setSidebarOpen(true)}
      onCloseSidebar={() => setSidebarOpen(false)}
      contentClassName='px-4 py-5 md:px-6'
    >
      {vista === 'canalizaciones' ? (
        <CanalizacionesPage />
      ) : vista === 'dua' ? (
        <FichaDuaPage />
      ) : vista === 'bitacora' ? (
        <BitacoraPage />
      ) : vista === 'observacion' ? (
        <ObservacionPage />
      ) : vista === 'citas' ? (
        <CitasPage />
      ) : vista === 'pases' ? (
        <PasesPage />
      ) : vista === 'linea-tiempo' ? (
        <LineaTiempoPage />
      ) : vista === 'contacto' ? (
        <ContactoPage />
      ) : (
        <HomePage
          students={alumnos}
          loading={cargando}
          error={error}
          onRetry={() => void recargar()}
          onNewReferral={() => navegar('canalizaciones')}
          onViewStudent={(studentId) => {
            window.location.hash = `#maestros/dua?alumno=${studentId}`
          }}
        />
      )}
    </AppTemplate>
  )
}
