import { useState } from 'react'
import { observationsApi, type ApiClassroomObservation, type ApiObservationType } from '../../utils/services/sigeanApi'
import { etiquetasTipoObservacion } from '../../utils/services/etiquetas'
import { formatearFechaHora } from '../../utils/services/formato'
import { useCicloEscolar } from '../../utils/services/cicloEscolar'
import { useConsulta } from '../../utils/ui/useConsulta'
import { useAlumnoHash } from '../../utils/ui/hash'
import { Boton, CampoSelect, CampoTexto, Encabezado, EstadoConsulta, Insignia, Panel, Vacio } from '../../utils/ui/componentes'
import { SelectorAlumno } from '../../utils/ui/SelectorAlumno'

export function ListaObservaciones({ studentId }: { studentId: number }) {
  const { seleccionado: ciclo } = useCicloEscolar()
  const [asignatura, setAsignatura] = useState('')
  const [tipo, setTipo] = useState<ApiObservationType | ''>('')
  const observaciones = useConsulta(
    (signal) => observationsApi.list(studentId, { subject: asignatura.trim() || undefined, type: tipo || undefined, schoolYear: ciclo }, signal),
    [studentId, asignatura, tipo, ciclo]
  )
  const lista = (observaciones.datos ?? []).slice().sort((a, b) => b.observedAt.localeCompare(a.observedAt))
  return (
    <Panel titulo='Bitácora de aula' descripcion={ciclo ? `Ciclo ${ciclo}` : undefined}>
      <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
        <CampoTexto etiqueta='Asignatura' value={asignatura} onChange={(e) => setAsignatura(e.target.value)} />
        <CampoSelect etiqueta='Tipo' value={tipo} onChange={(e) => setTipo(e.target.value as ApiObservationType | '')}>
          <option value=''>Todos</option>
          {(Object.keys(etiquetasTipoObservacion) as ApiObservationType[]).map((t) => (
            <option key={t} value={t}>
              {etiquetasTipoObservacion[t]}
            </option>
          ))}
        </CampoSelect>
      </div>
      <EstadoConsulta cargando={observaciones.cargando} error={observaciones.error} onReintentar={observaciones.recargar} />
      {observaciones.datos && lista.length === 0 ? <Vacio>Sin observaciones registradas.</Vacio> : null}
      <ol className='flex flex-col gap-3'>
        {lista.map((o: ApiClassroomObservation) => (
          <li key={o.id} className='rounded-xl border border-[var(--sa-border)] p-3'>
            <div className='mb-1 flex flex-wrap items-center gap-2'>
              <Insignia tono='azul'>{etiquetasTipoObservacion[o.type]}</Insignia>
              <span className='text-sm font-bold'>{o.subject}</span>
              <span className='text-xs text-[var(--sa-muted)]'>{formatearFechaHora(o.observedAt)}</span>
              {o.notifyPsychology ? <Insignia tono='ambar'>Avisada a psicología</Insignia> : null}
            </div>
            <p className='text-sm leading-relaxed whitespace-pre-line'>{o.description}</p>
            {o.adjustment ? (
              <p className='mt-2 text-sm'>
                <span className='font-bold'>Ajuste: </span>
                {o.adjustment}{' '}
                {o.adjustmentWorked === null ? null : o.adjustmentWorked ? <Insignia tono='verde'>Funcionó</Insignia> : <Insignia tono='rojo'>No funcionó</Insignia>}
              </p>
            ) : null}
          </li>
        ))}
      </ol>
    </Panel>
  )
}

export function BitacoraPage() {
  const [alumnoId, setAlumnoId] = useAlumnoHash()
  return (
    <div className='mx-auto flex w-full max-w-[1400px] flex-col gap-5'>
      <Encabezado
        titulo='Bitácora de aula'
        icono='clipboard'
        acciones={
          <Boton icono='pen' onClick={() => (window.location.hash = alumnoId ? `#maestros/observacion?alumno=${alumnoId}` : '#maestros/observacion')}>
            Registrar observación
          </Boton>
        }
      />
      <Panel titulo='Alumno'>
        <SelectorAlumno valor={alumnoId} onCambiar={(id) => setAlumnoId(id)} />
      </Panel>
      {alumnoId ? <ListaObservaciones key={alumnoId} studentId={alumnoId} /> : null}
    </div>
  )
}
