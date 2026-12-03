import { PaginaRol } from '../../../Portal/shared/templates/PaginaRol'
import { studentsApi } from '../../../utils/services/sigeanApi'
import { obtenerCondiciones, obtenerPersonalTecnico } from '../../../utils/services/catalogosApi'
import { etiquetasEstadoDiagnostico } from '../../../utils/services/etiquetas'
import { formatearFechaHora } from '../../../utils/services/formato'
import { useAlumnoHash } from '../../../utils/ui/hash'
import { useConsulta } from '../../../utils/ui/useConsulta'
import { Boton, Dato, Encabezado, EstadoConsulta, Panel, Vacio } from '../../../utils/ui/componentes'
import { BuscadorAlumno } from '../../../utils/ui/SelectorAlumno'
import { ResumenAlumno } from '../../shared/organisms/EncabezadoAlumno'
import { ChecklistIngreso } from '../../shared/organisms/ChecklistIngreso'
import { SaludAlumno, TutoresAlumno } from '../../../Compartido/DatosAlumno'

export function DiagnosticoAlumno({ studentId }: { studentId: number }) {
  const diagnostico = useConsulta((signal) => studentsApi.diagnosis(studentId, signal), [studentId])
  const condiciones = useConsulta(() => obtenerCondiciones(), [])
  const personal = useConsulta(() => obtenerPersonalTecnico(), [])
  const d = diagnostico.datos
  const condicion = condiciones.datos?.find((c) => c.id === d?.mainConditionId)
  const asignado = personal.datos?.find((p) => p.id === d?.assignedStaffId)
  return (
    <Panel titulo='Diagnóstico y BAP del alta'>
      <EstadoConsulta cargando={diagnostico.cargando} error={diagnostico.estado === 404 ? null : diagnostico.error} />
      {diagnostico.estado === 404 ? <Vacio>Sin diagnóstico registrado.</Vacio> : null}
      {d ? (
        <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
          <Dato etiqueta='Estado'>{etiquetasEstadoDiagnostico[d.status]}</Dato>
          <Dato etiqueta='Condición principal'>{condicion?.name}</Dato>
          <Dato etiqueta='Especialista que emite'>{d.issuingSpecialist}</Dato>
          <Dato etiqueta='Personal asignado'>{asignado ? `${asignado.firstName} ${asignado.lastName}` : null}</Dato>
          <Dato etiqueta='Barreras para el aprendizaje'>{d.learningBarriers}</Dato>
          <Dato etiqueta='Notas de atención'>{d.attentionNotes}</Dato>
          <Dato etiqueta='Actualizado'>{formatearFechaHora(d.updatedAt)}</Dato>
        </div>
      ) : null}
    </Panel>
  )
}

export function ExpedienteAdministrativoPage({ modo = 'expediente' }: { modo?: 'expediente' | 'ficha' }) {
  const [alumnoId, setAlumnoId] = useAlumnoHash()
  const ficha = modo === 'ficha'
  return (
    <PaginaRol roleKey='servicios_academicos' vista={ficha ? 'FICHA ESCOLAR' : 'EXPEDIENTE ADMINISTRATIVO'} activeKey='padron'>
      <Encabezado
        titulo={ficha ? 'Ficha escolar' : 'Expediente administrativo'}
        icono={ficha ? 'id-card' : 'folder'}
        descripcion={ficha ? 'Identificación, tutores y salud del alumno.' : 'Datos administrativos, diagnóstico del alta y documentos de ingreso.'}
        acciones={
          alumnoId ? (
            <Boton variante='secundario' icono='printer' onClick={() => window.print()}>
              Imprimir
            </Boton>
          ) : null
        }
      />
      <div className='sa-no-print'>
        <Panel titulo='Alumno'>
          <BuscadorAlumno modo='expedientes' onSeleccionar={(a) => setAlumnoId(a.api.id)} />
        </Panel>
      </div>
      {alumnoId ? (
        <div key={alumnoId} className='flex flex-col gap-5'>
          <ResumenAlumno studentId={alumnoId} />
          <div className='grid grid-cols-1 gap-5 xl:grid-cols-2'>
            <TutoresAlumno studentId={alumnoId} />
            <SaludAlumno studentId={alumnoId} />
          </div>
          {!ficha ? (
            <>
              <DiagnosticoAlumno studentId={alumnoId} />
              <ChecklistIngreso studentId={alumnoId} soloLectura />
            </>
          ) : null}
        </div>
      ) : null}
    </PaginaRol>
  )
}
