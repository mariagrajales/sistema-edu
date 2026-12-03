import { useState } from 'react'
import { PaginaRol } from '../../Portal/shared/templates/PaginaRol'
import { observationsApi, type ApiNotifiedObservation } from '../../utils/services/sigeanApi'
import { etiquetasTipoObservacion } from '../../utils/services/etiquetas'
import { formatearFechaHora } from '../../utils/services/formato'
import { useConsulta } from '../../utils/ui/useConsulta'
import { Boton, Encabezado, EstadoConsulta, Insignia, Panel, Tabla } from '../../utils/ui/componentes'
import { SelectorAlumno } from '../../utils/ui/SelectorAlumno'
import { ListaObservaciones } from '../../Maestros/Paginas/BitacoraPage'

export function ObservacionesPage() {
  const [alumnoId, setAlumnoId] = useState<number | null>(null)
  const [bitacora, setBitacora] = useState<number | null>(null)
  const avisadas = useConsulta((signal) => observationsApi.notified(alumnoId ?? undefined, signal), [alumnoId])
  return (
    <PaginaRol roleKey='psicologia' vista='OBSERVACIONES AVISADAS' activeKey='observaciones'>
      <Encabezado titulo='Observaciones avisadas por maestros' icono='bell' />
      <Panel titulo='Filtrar por alumno'>
        <SelectorAlumno valor={alumnoId} onCambiar={(id) => { setAlumnoId(id); setBitacora(null) }} />
      </Panel>
      <Panel titulo='Observaciones'>
        <EstadoConsulta cargando={avisadas.cargando} error={avisadas.error} onReintentar={avisadas.recargar} />
        {!avisadas.cargando && !avisadas.error ? (
          <Tabla
            columnas={[
              { titulo: 'Fecha', celda: (o: ApiNotifiedObservation) => formatearFechaHora(o.observedAt) },
              { titulo: 'Alumno', celda: (o: ApiNotifiedObservation) => <span className='font-bold'>{`${o.studentFirstName} ${o.studentLastName}`}</span> },
              { titulo: 'Asignatura', celda: (o: ApiNotifiedObservation) => o.subject },
              { titulo: 'Tipo', celda: (o: ApiNotifiedObservation) => <Insignia tono='azul'>{etiquetasTipoObservacion[o.type]}</Insignia> },
              { titulo: 'Descripción', celda: (o: ApiNotifiedObservation) => <span className='whitespace-pre-line'>{o.description}</span> },
              {
                titulo: 'Ajuste',
                celda: (o: ApiNotifiedObservation) =>
                  o.adjustment ? `${o.adjustment}${o.adjustmentWorked === null ? '' : o.adjustmentWorked ? ' (funcionó)' : ' (no funcionó)'}` : '—',
              },
              {
                titulo: '',
                celda: (o: ApiNotifiedObservation) => (
                  <Boton variante='enlace' onClick={() => setBitacora(o.studentId)}>
                    Bitácora completa
                  </Boton>
                ),
              },
            ]}
            filas={(avisadas.datos ?? []).slice().sort((a, b) => b.observedAt.localeCompare(a.observedAt))}
            clave={(o) => o.id}
            vacio='No hay observaciones avisadas.'
          />
        ) : null}
      </Panel>
      {bitacora ? <ListaObservaciones key={bitacora} studentId={bitacora} /> : null}
    </PaginaRol>
  )
}
