import { PaginaRol } from '../../Portal/shared/templates/PaginaRol'
import { CanalizacionesPage } from '../../Maestros/Canalizaciones/pages/CanalizacionesPage'

export function CanalizarPage() {
  return (
    <PaginaRol roleKey='prefectura' vista='CANALIZAR' activeKey='canalizar'>
      <CanalizacionesPage />
    </PaginaRol>
  )
}
