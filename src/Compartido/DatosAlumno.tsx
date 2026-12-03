import { duaProfilesApi, recommendationsApi, studentsApi } from '../utils/services/sigeanApi'
import { etiquetasParentesco, etiquetasServicioMedico } from '../utils/services/etiquetas'
import { formatearFecha, formatearFechaHora } from '../utils/services/formato'
import { useConsulta } from '../utils/ui/useConsulta'
import { Dato, EstadoConsulta, Insignia, Panel, Vacio } from '../utils/ui/componentes'

function sinRegistro(estado: number | null) {
  return estado === 404
}

export function TutoresAlumno({ studentId }: { studentId: number }) {
  const tutores = useConsulta((signal) => studentsApi.guardians(studentId, signal), [studentId])
  return (
    <Panel titulo='Tutores'>
      <EstadoConsulta cargando={tutores.cargando} error={sinRegistro(tutores.estado) ? null : tutores.error} />
      {tutores.datos && tutores.datos.length === 0 ? <Vacio>Sin tutores registrados.</Vacio> : null}
      {sinRegistro(tutores.estado) ? <Vacio>Sin tutores registrados.</Vacio> : null}
      <ul className='flex flex-col gap-3'>
        {(tutores.datos ?? []).map((t, i) => (
          <li key={t.id ?? i} className='grid grid-cols-1 gap-2 rounded-xl border border-[var(--sa-border)] p-3 md:grid-cols-3'>
            <Dato etiqueta='Nombre'>{`${t.firstName} ${t.lastName}`}</Dato>
            <Dato etiqueta='Parentesco'>{etiquetasParentesco[t.relationship] ?? t.relationship}</Dato>
            <Dato etiqueta='Teléfono'>{t.phone ? <a className='underline' href={`tel:${t.phone}`}>{t.phone}</a> : null}</Dato>
            <Dato etiqueta='Correo'>{t.email}</Dato>
            <Dato etiqueta='Domicilio'>{t.address}</Dato>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

export function SaludAlumno({ studentId }: { studentId: number }) {
  const salud = useConsulta((signal) => studentsApi.health(studentId, signal), [studentId])
  return (
    <Panel titulo='Salud'>
      <EstadoConsulta cargando={salud.cargando} error={sinRegistro(salud.estado) ? null : salud.error} />
      {sinRegistro(salud.estado) ? <Vacio>Sin datos de salud registrados.</Vacio> : null}
      {salud.datos ? (
        <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
          <Dato etiqueta='Servicio médico'>{etiquetasServicioMedico[salud.datos.medicalService]}</Dato>
          <Dato etiqueta='Número de afiliación'>{salud.datos.affiliationNumber}</Dato>
          <Dato etiqueta='Clínica'>{salud.datos.clinic}</Dato>
          <Dato etiqueta='Condición de emergencia'>
            {salud.datos.emergencyCondition ? <Insignia tono='rojo'>Sí</Insignia> : 'No'}
          </Dato>
          {salud.datos.emergencyCondition ? (
            <div className='md:col-span-2'>
              <Dato etiqueta='Detalle'>{salud.datos.emergencyConditionDetails}</Dato>
            </div>
          ) : null}
        </div>
      ) : null}
    </Panel>
  )
}

export function ApoyosAlumno({ studentId }: { studentId: number }) {
  const apoyos = useConsulta((signal) => duaProfilesApi.supports(studentId, signal), [studentId])
  return (
    <Panel titulo='Apoyos del alumno'>
      <EstadoConsulta cargando={apoyos.cargando} error={sinRegistro(apoyos.estado) ? null : apoyos.error} />
      {sinRegistro(apoyos.estado) || (apoyos.datos && !apoyos.datos.supports) ? <Vacio>Psicología aún no registra apoyos para este alumno.</Vacio> : null}
      {apoyos.datos?.supports ? (
        <>
          <p className='text-sm leading-relaxed whitespace-pre-line'>{apoyos.datos.supports}</p>
          <p className='text-xs text-[var(--sa-muted)]'>Registrado {formatearFecha(apoyos.datos.createdAt)}</p>
        </>
      ) : null}
    </Panel>
  )
}

export function RecomendacionesAlumno({ studentId, version = 0 }: { studentId: number; version?: number }) {
  const recomendaciones = useConsulta((signal) => recommendationsApi.list(studentId, signal), [studentId, version])
  const lista = (recomendaciones.datos ?? []).slice().sort((a, b) => Number(b.current) - Number(a.current) || b.createdAt.localeCompare(a.createdAt))
  return (
    <Panel titulo='Recomendaciones'>
      <EstadoConsulta cargando={recomendaciones.cargando} error={recomendaciones.error} onReintentar={recomendaciones.recargar} />
      {recomendaciones.datos && lista.length === 0 ? <Vacio>Sin recomendaciones.</Vacio> : null}
      <ul className='flex flex-col gap-3'>
        {lista.map((r) => (
          <li key={r.id} className='rounded-xl border border-[var(--sa-border)] p-3'>
            <div className='mb-1 flex flex-wrap items-center gap-2'>
              {r.current ? <Insignia tono='verde'>Vigente</Insignia> : <Insignia>Anterior</Insignia>}
              <span className='text-xs text-[var(--sa-muted)]'>{formatearFechaHora(r.createdAt)}</span>
            </div>
            <p className='text-sm leading-relaxed whitespace-pre-line'>{r.content}</p>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
