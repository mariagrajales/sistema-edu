import { useState } from 'react'
import { studentsApi, type ApiAdmissionDocument } from '../../../utils/services/sigeanApi'
import { etiquetasDocumentoIngreso } from '../../../utils/services/etiquetas'
import { formatearFecha, formatearFechaHora, hoyIso } from '../../../utils/services/formato'
import { useAccion, useConsulta } from '../../../utils/ui/useConsulta'
import { Aviso, Boton, CampoArea, CampoTexto, EstadoConsulta, Insignia, Panel } from '../../../utils/ui/componentes'

const tonoEstado = { PENDING: 'ambar', VALIDATED: 'verde', REJECTED: 'rojo' } as const

export function ChecklistIngreso({ studentId, soloLectura = false, onCambio }: { studentId: number; soloLectura?: boolean; onCambio?: () => void }) {
  const documentos = useConsulta((signal) => studentsApi.documents(studentId, signal), [studentId])
  const [abierto, setAbierto] = useState<number | null>(null)
  const lista = documentos.datos ?? []
  const validados = lista.filter((d) => d.status === 'VALIDATED').length

  return (
    <Panel
      titulo='Documentos de ingreso'
      descripcion={documentos.datos ? `${validados} de ${lista.length} validados. Aquí solo se registra el cotejo; los archivos no se suben.` : undefined}
    >
      <EstadoConsulta cargando={documentos.cargando} error={documentos.error} onReintentar={documentos.recargar} />
      <ul className='flex flex-col gap-2'>
        {lista.map((doc) => (
          <li key={doc.documentTypeId} className='rounded-xl border border-[var(--sa-border)] p-3'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <div className='min-w-0'>
                <p className='font-bold'>{doc.name}</p>
                <p className='text-xs text-[var(--sa-muted)]'>
                  {doc.reviewedAt ? `Revisado ${formatearFechaHora(doc.reviewedAt)}` : 'Sin revisar'}
                  {doc.notes ? ` · ${doc.notes}` : ''}
                </p>
                {doc.extensionDueDate ? (
                  <p className={`text-xs font-bold ${doc.extensionExpired ? 'text-[#C62828]' : 'text-[var(--sa-muted)]'}`}>
                    Prórroga hasta {formatearFecha(doc.extensionDueDate)}
                    {doc.extensionExpired ? ' (vencida)' : ''}
                    {doc.extensionReason ? ` · ${doc.extensionReason}` : ''}
                  </p>
                ) : null}
              </div>
              <div className='flex flex-wrap items-center gap-2'>
                <Insignia tono={tonoEstado[doc.status]}>{etiquetasDocumentoIngreso[doc.status]}</Insignia>
                {!soloLectura ? (
                  <Boton variante='secundario' onClick={() => setAbierto(abierto === doc.documentTypeId ? null : doc.documentTypeId)}>
                    {abierto === doc.documentTypeId ? 'Cerrar' : 'Cotejar'}
                  </Boton>
                ) : null}
              </div>
            </div>
            {abierto === doc.documentTypeId && !soloLectura ? (
              <AccionesDocumento
                studentId={studentId}
                documento={doc}
                onListo={() => {
                  setAbierto(null)
                  documentos.recargar()
                  onCambio?.()
                }}
              />
            ) : null}
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function AccionesDocumento({ studentId, documento, onListo }: { studentId: number; documento: ApiAdmissionDocument; onListo: () => void }) {
  const [notas, setNotas] = useState(documento.notes ?? '')
  const [fecha, setFecha] = useState(documento.extensionDueDate ?? '')
  const [motivo, setMotivo] = useState(documento.extensionReason ?? '')
  const revision = useAccion()
  const prorroga = useAccion()

  const revisar = async (status: 'VALIDATED' | 'REJECTED') => {
    if (status === 'REJECTED' && !notas.trim()) return revision.marcarError('Escribe en notas por qué se rechaza.', ['notes'])
    const ok = await revision.ejecutar(() => studentsApi.reviewDocument(studentId, documento.documentTypeId, { status, notes: notas.trim() || null }))
    if (ok !== undefined) onListo()
  }

  const darProrroga = async () => {
    const faltan = [!fecha && 'dueDate', !motivo.trim() && 'reason'].filter(Boolean) as string[]
    if (faltan.length) return prorroga.marcarError('Falta llenar la fecha límite y el motivo.', faltan)
    const ok = await prorroga.ejecutar(() => studentsApi.extendDocument(studentId, documento.documentTypeId, { dueDate: fecha, reason: motivo.trim() }))
    if (ok !== undefined) onListo()
  }

  return (
    <div className='mt-3 grid grid-cols-1 gap-4 border-t border-[var(--sa-border)] pt-3 lg:grid-cols-2'>
      <div className='flex flex-col gap-3'>
        <CampoArea etiqueta='Notas del cotejo' value={notas} error={revision.tieneError('notes')} onChange={(e) => setNotas(e.target.value)} />
        <Aviso tono='error'>{revision.error}</Aviso>
        <div className='flex flex-wrap gap-2'>
          <Boton icono='circle-check' cargando={revision.enviando} onClick={() => void revisar('VALIDATED')}>
            Validar
          </Boton>
          <Boton variante='peligro' icono='circle-x' disabled={revision.enviando} onClick={() => void revisar('REJECTED')}>
            Rechazar
          </Boton>
        </div>
      </div>
      <div className='flex flex-col gap-3'>
        <CampoTexto etiqueta='Prórroga hasta' type='date' min={hoyIso()} value={fecha} error={prorroga.tieneError('dueDate')} onChange={(e) => setFecha(e.target.value)} />
        <CampoTexto etiqueta='Motivo de la prórroga' value={motivo} error={prorroga.tieneError('reason')} onChange={(e) => setMotivo(e.target.value)} />
        <Aviso tono='error'>{prorroga.error}</Aviso>
        <Boton variante='secundario' icono='clock' cargando={prorroga.enviando} onClick={() => void darProrroga()} className='w-fit'>
          Dar prórroga
        </Boton>
      </div>
    </div>
  )
}
