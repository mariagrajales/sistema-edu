import { studentsApi, type ApiTimelineEvent } from '../utils/services/sigeanApi'
import { etiquetasEventoLinea } from '../utils/services/etiquetas'
import { formatearFechaHora } from '../utils/services/formato'
import { useCicloEscolar } from '../utils/services/cicloEscolar'
import { useConsulta } from '../utils/ui/useConsulta'
import { EstadoConsulta, Insignia, Panel, Vacio } from '../utils/ui/componentes'

const estados: Record<string, string> = {
  PENDING: 'Pendiente',
  RECEIVED: 'Recibida',
  SCHEDULED: 'Programada',
  COMPLETED: 'Realizada',
  CANCELLED: 'Cancelada',
}

export function LineaTiempo({ studentId }: { studentId: number }) {
  const { seleccionado: ciclo } = useCicloEscolar()
  const eventos = useConsulta((signal) => studentsApi.timeline(studentId, ciclo, signal), [studentId, ciclo])
  const lista = (eventos.datos ?? []).slice().sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
  return (
    <Panel titulo='Línea de tiempo' descripcion={ciclo ? `Ciclo ${ciclo}` : undefined}>
      <EstadoConsulta cargando={eventos.cargando} error={eventos.error} onReintentar={eventos.recargar} />
      {eventos.datos && lista.length === 0 ? <Vacio>Sin eventos.</Vacio> : null}
      <ol className='relative flex flex-col gap-3 border-l-2 border-[var(--sa-border)] pl-4'>
        {lista.map((e: ApiTimelineEvent) => (
          <li key={`${e.type}-${e.sourceId}`} className='flex flex-col gap-1'>
            <div className='flex flex-wrap items-center gap-2'>
              <Insignia tono='azul'>{etiquetasEventoLinea[e.type] ?? e.type}</Insignia>
              <span className='text-xs text-[var(--sa-muted)]'>{formatearFechaHora(e.occurredAt)}</span>
              {e.reference ? <span className='text-xs font-bold'>{e.reference}</span> : null}
              {e.status ? <Insignia>{estados[e.status] ?? e.status}</Insignia> : null}
            </div>
            <p className='text-sm whitespace-pre-line'>{e.description ?? <span className='text-[var(--sa-muted)]'>Detalle confidencial</span>}</p>
          </li>
        ))}
      </ol>
    </Panel>
  )
}
