import { PaginaRol } from '../../../Portal/shared/templates/PaginaRol'
import { useAlumnoHash } from '../../../utils/ui/hash'
import { Encabezado, Panel } from '../../../utils/ui/componentes'
import { BuscadorAlumno } from '../../../utils/ui/SelectorAlumno'
import { ChecklistIngreso } from '../../shared/organisms/ChecklistIngreso'
import { ResumenAlumno } from '../../shared/organisms/EncabezadoAlumno'

export function CotejoDocumentacionPage() {
  const [alumnoId, setAlumnoId] = useAlumnoHash()
  return (
    <PaginaRol roleKey='servicios_academicos' vista='COTEJO Y DOCUMENTACIÓN' activeKey='cotejo'>
      <Encabezado titulo='Cotejo y documentación' icono='clipboard-check' descripcion='Valida, rechaza o da prórroga a los documentos de ingreso de un alumno.' />
      <Panel titulo='Alumno'>
        <BuscadorAlumno modo='expedientes' onSeleccionar={(a) => setAlumnoId(a.api.id)} />
      </Panel>
      {alumnoId ? (
        <>
          <ResumenAlumno key={`r${alumnoId}`} studentId={alumnoId} />
          <ChecklistIngreso key={`c${alumnoId}`} studentId={alumnoId} />
        </>
      ) : null}
    </PaginaRol>
  )
}
