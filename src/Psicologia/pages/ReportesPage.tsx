import { useState } from 'react'
import { PaginaRol } from '../../Portal/shared/templates/PaginaRol'
import { psychologyReportsApi, type ApiExportFormat, type ApiReportFilters, type ApiReportType } from '../../utils/services/sigeanApi'
import { guardarArchivo } from '../../utils/services/apiClient'
import { obtenerCatalogos } from '../../utils/services/catalogosApi'
import { etiquetasTipoReporte } from '../../utils/services/etiquetas'
import { formatearFechaHora } from '../../utils/services/formato'
import { useCicloEscolar } from '../../utils/services/cicloEscolar'
import { useAccion, useConsulta } from '../../utils/ui/useConsulta'
import { Aviso, Boton, CampoSelect, Encabezado, EstadoConsulta, Panel, Vacio } from '../../utils/ui/componentes'
import { SelectorAlumno } from '../../utils/ui/SelectorAlumno'

const EXTENSION: Record<ApiExportFormat, string> = { PDF: 'pdf', XLSX: 'xlsx' }

export function ReportesPage({ concentrado = false }: { concentrado?: boolean }) {
  const { ciclos, seleccionado } = useCicloEscolar()
  const catalogos = useConsulta(() => obtenerCatalogos(), [])
  const [ciclo, setCiclo] = useState('')
  const [tipo, setTipo] = useState<ApiReportType | ''>(concentrado ? 'ROSTER' : '')
  const [grado, setGrado] = useState('')
  const [grupo, setGrupo] = useState('')
  const [alumno, setAlumno] = useState<number | null>(null)
  const exportar = useAccion()

  const filtros: ApiReportFilters = {
    schoolYear: ciclo || seleccionado,
    type: tipo || undefined,
    gradeId: grado ? Number(grado) : undefined,
    schoolGroupId: grupo ? Number(grupo) : undefined,
    studentId: alumno ?? undefined,
  }
  const reporte = useConsulta((signal) => psychologyReportsApi.get(filtros, signal), [JSON.stringify(filtros)])

  const descargar = async (formato: ApiExportFormat, tipoSeccion: ApiReportType) => {
    const archivo = await exportar.ejecutar(() => psychologyReportsApi.export(formato, { ...filtros, type: tipoSeccion }))
    if (archivo) guardarArchivo(archivo, `reporte-${tipoSeccion.toLowerCase()}-${filtros.schoolYear ?? 'todos'}.${EXTENSION[formato]}`)
  }

  return (
    <PaginaRol roleKey='psicologia' vista={concentrado ? 'CONCENTRADO SEMESTRAL' : 'REPORTES'} activeKey={concentrado ? 'concentrado' : 'reportes'}>
      <Encabezado
        titulo={concentrado ? 'Concentrado semestral' : 'Reportes'}
        icono={concentrado ? 'trending-up' : 'file-text'}
        descripcion='Consulta en pantalla y exporta en PDF o Excel.'
      />
      <Panel titulo='Filtros'>
        <div className='grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4'>
          <CampoSelect etiqueta='Ciclo escolar' value={ciclo || seleccionado || ''} onChange={(e) => setCiclo(e.target.value)}>
            {ciclos.map((c) => (
              <option key={c.label} value={c.label}>
                {c.label}
              </option>
            ))}
          </CampoSelect>
          <CampoSelect etiqueta='Tipo de reporte' value={tipo} onChange={(e) => setTipo(e.target.value as ApiReportType | '')}>
            <option value=''>Todos</option>
            {(Object.keys(etiquetasTipoReporte) as ApiReportType[]).map((t) => (
              <option key={t} value={t}>
                {etiquetasTipoReporte[t]}
              </option>
            ))}
          </CampoSelect>
          <CampoSelect etiqueta='Grado' value={grado} onChange={(e) => setGrado(e.target.value)}>
            <option value=''>Todos</option>
            {(catalogos.datos?.grados ?? []).map((g) => (
              <option key={g.id} value={g.id}>
                {g.gradeNumber}°
              </option>
            ))}
          </CampoSelect>
          <CampoSelect etiqueta='Grupo' value={grupo} onChange={(e) => setGrupo(e.target.value)}>
            <option value=''>Todos</option>
            {(catalogos.datos?.grupos ?? []).map((g) => (
              <option key={g.id} value={g.id}>
                {g.letter}
              </option>
            ))}
          </CampoSelect>
        </div>
        {!concentrado ? <SelectorAlumno valor={alumno} onCambiar={setAlumno} etiqueta='Alumno (opcional)' /> : null}
      </Panel>
      <Aviso tono='error'>{exportar.error}</Aviso>
      <EstadoConsulta cargando={reporte.cargando} error={reporte.error} onReintentar={reporte.recargar} />
      {reporte.datos ? (
        <>
          <p className='text-xs text-[var(--sa-muted)]'>
            Generado {formatearFechaHora(reporte.datos.generatedAt)}
            {reporte.datos.appliedFilters.length ? ` · ${reporte.datos.appliedFilters.join(' · ')}` : ''}
          </p>
          {reporte.datos.sections.length === 0 ? <Vacio>Sin datos para estos filtros.</Vacio> : null}
          {reporte.datos.sections.map((seccion) => (
            <Panel
              key={seccion.type}
              titulo={seccion.title || etiquetasTipoReporte[seccion.type]}
              acciones={seccion.exportFormats.map((f) => (
                <Boton key={f} variante='secundario' icono='download' disabled={exportar.enviando} onClick={() => void descargar(f, seccion.type)}>
                  {f === 'XLSX' ? 'Excel' : f}
                </Boton>
              ))}
            >
              {seccion.rows.length === 0 ? (
                <Vacio>Sin registros.</Vacio>
              ) : (
                <div className='w-full overflow-x-auto rounded-xl border border-[var(--sa-border)]'>
                  <table className='w-full min-w-[560px] text-left text-sm'>
                    <thead className='bg-[var(--sa-field)] text-xs text-[var(--sa-muted)] uppercase'>
                      <tr>
                        {seccion.headers.map((h) => (
                          <th key={h} scope='col' className='px-3 py-2 font-bold'>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {seccion.rows.map((fila, i) => (
                        <tr key={i} className='border-t border-[var(--sa-border)]'>
                          {fila.map((celda, j) => (
                            <td key={j} className='px-3 py-2'>
                              {celda}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
          ))}
        </>
      ) : null}
    </PaginaRol>
  )
}
