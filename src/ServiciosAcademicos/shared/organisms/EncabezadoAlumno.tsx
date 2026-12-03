import { useConsulta } from '../../../utils/ui/useConsulta'
import { obtenerCatalogos, etiquetaGrado, etiquetaGrupo } from '../../../utils/services/catalogosApi'
import { studentRecordsApi, studentsApi, type ApiStudent } from '../../../utils/services/sigeanApi'
import { etiquetasExpediente, etiquetasTurno } from '../../../utils/services/etiquetas'
import { Dato, Insignia, Panel } from '../../../utils/ui/componentes'

export async function buscarAlumnoPorId(studentId: number, signal?: AbortSignal): Promise<ApiStudent | null> {
  const lista = await studentsApi.list({}, signal)
  return lista.find((a) => a.id === studentId) ?? null
}

export function ResumenAlumno({ studentId }: { studentId: number }) {
  const datos = useConsulta(
    async (signal) => {
      const [catalogos, alumno] = await Promise.all([obtenerCatalogos(), buscarAlumnoPorId(studentId, signal)])
      const registro = alumno ? (await studentRecordsApi.search(alumno.enrollmentNumber, signal)).find((r) => r.studentId === studentId) ?? null : null
      return { catalogos, alumno, registro }
    },
    [studentId]
  )
  if (!datos.datos) return datos.error ? <p className='text-sm font-bold text-[#C62828]'>{datos.error}</p> : null
  const { catalogos, alumno, registro } = datos.datos
  if (!alumno) return null
  return (
    <Panel titulo={`${alumno.firstName} ${alumno.lastName}`}>
      <div className='grid grid-cols-2 gap-3 md:grid-cols-6'>
        <Dato etiqueta='Matrícula'>{alumno.enrollmentNumber}</Dato>
        <Dato etiqueta='CURP'>{alumno.curp}</Dato>
        <Dato etiqueta='Grado y grupo'>{`${etiquetaGrado(catalogos, alumno.gradeId)} ${etiquetaGrupo(catalogos, alumno.schoolGroupId)}`}</Dato>
        <Dato etiqueta='Turno'>{etiquetasTurno[alumno.shift]}</Dato>
        <Dato etiqueta='Documentos'>{registro ? `${registro.validatedDocuments} de ${registro.requiredDocuments}` : null}</Dato>
        <Dato etiqueta='Expediente'>
          {registro ? <Insignia tono={registro.recordStatus === 'COMPLETE' ? 'verde' : 'ambar'}>{etiquetasExpediente[registro.recordStatus]}</Insignia> : null}
        </Dato>
      </div>
    </Panel>
  )
}
