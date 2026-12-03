import { PaginaRol } from '../../../Portal/shared/templates/PaginaRol'
import { Encabezado } from '../../../utils/ui/componentes'
import { EtapasProceso } from '../../../Compartido/EtapasProceso'
import type { RoleKey } from '../../../Portal/shared/types'

export function EtapasPage({ roleKey = 'servicios_academicos' }: { roleKey?: RoleKey }) {
  return (
    <PaginaRol roleKey={roleKey} vista='ETAPAS DEL PROCESO' activeKey='etapas'>
      <Encabezado titulo='Etapas del proceso' icono='list-ordered' descripcion='Historial de las 7 etapas del alumno y avance a la siguiente.' />
      <EtapasProceso />
    </PaginaRol>
  )
}
