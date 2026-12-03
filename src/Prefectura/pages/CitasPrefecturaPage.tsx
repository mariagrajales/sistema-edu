import { PaginaRol } from '../../Portal/shared/templates/PaginaRol'
import { Encabezado } from '../../utils/ui/componentes'
import { ListaCitas } from '../../Compartido/Citas'

export function CitasPrefecturaPage() {
  return (
    <PaginaRol roleKey='prefectura' vista='CITAS' activeKey='citas'>
      <Encabezado titulo='Citas' icono='calendar' descripcion='Citas solicitadas por los maestros con psicología.' />
      <ListaCitas />
    </PaginaRol>
  )
}
