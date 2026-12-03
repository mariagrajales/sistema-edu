import { PaginaRol } from '../../../Portal/shared/templates/PaginaRol'
import { Encabezado } from '../../../utils/ui/componentes'
import { DirectorioApoyo } from '../../../Compartido/DirectorioApoyo'
import type { RoleKey } from '../../../Portal/shared/types'

export function DirectorioApoyoPage({ roleKey }: { roleKey: RoleKey }) {
  const editable = roleKey === 'servicios_academicos'
  return (
    <PaginaRol roleKey={roleKey} vista='DIRECTORIO DE APOYO' activeKey='directorio-apoyo'>
      <Encabezado titulo='Directorio de apoyo' icono='phone' descripcion={editable ? 'Agrega u oculta contactos de apoyo.' : 'Contactos de apoyo del plantel.'} />
      <DirectorioApoyo editable={editable} />
    </PaginaRol>
  )
}
