import { useRef, useState } from 'react'
import { PaginaRol } from '../../Portal/shared/templates/PaginaRol'
import { caseDocumentsApi, type ApiCaseDocument, type ApiCaseDocumentStatus } from '../../utils/services/sigeanApi'
import { abrirArchivo } from '../../utils/services/apiClient'
import { etiquetasDocumentoExpediente } from '../../utils/services/etiquetas'
import { formatearBytes, formatearFecha, formatearFechaHora } from '../../utils/services/formato'
import { useAccion, useConsulta } from '../../utils/ui/useConsulta'
import { useAlumnoHash } from '../../utils/ui/hash'
import { Aviso, Boton, CampoArea, CampoSelect, CampoTexto, Encabezado, EstadoConsulta, Insignia, Panel } from '../../utils/ui/componentes'
import { SelectorAlumno } from '../../utils/ui/SelectorAlumno'

const MAX_BYTES = 5 * 1024 * 1024
const tono = { PENDING: 'ambar', RECEIVED: 'verde', EXPIRED: 'rojo' } as const

export function DocumentosPage() {
  const [alumnoId, setAlumnoId] = useAlumnoHash()
  return (
    <PaginaRol roleKey='psicologia' vista='CONTROL DE EXPEDIENTES' activeKey='documentos'>
      <Encabezado titulo='Control de expedientes (15 documentos)' icono='folder' descripcion='Registra cada documento y adjunta su PDF (máximo 5 MB).' />
      <Panel titulo='Alumno'>
        <SelectorAlumno valor={alumnoId} onCambiar={(id) => setAlumnoId(id)} />
      </Panel>
      {alumnoId ? <Expediente key={alumnoId} studentId={alumnoId} /> : null}
    </PaginaRol>
  )
}

function Expediente({ studentId }: { studentId: number }) {
  const documentos = useConsulta((signal) => caseDocumentsApi.list(studentId, signal), [studentId])
  const auditoria = useConsulta((signal) => caseDocumentsApi.audit(studentId, signal), [studentId, documentos.datos])
  const [abierto, setAbierto] = useState<number | null>(null)
  const a = auditoria.datos
  return (
    <>
      <Panel titulo='Auditoría'>
        <EstadoConsulta cargando={auditoria.cargando} error={auditoria.error} />
        {a ? (
          a.compliant ? (
            <Aviso tono='exito'>Expediente completo para auditoría ({a.metRequirements} de {a.totalRequirements}).</Aviso>
          ) : (
            <Aviso tono='alerta'>
              Cumple {a.metRequirements} de {a.totalRequirements}. Falta: {a.missingRequirements.map((m) => `${m.name} (${etiquetasDocumentoExpediente[m.status]})`).join(', ')}.
            </Aviso>
          )
        ) : null}
      </Panel>
      <Panel titulo='Documentos'>
        <EstadoConsulta cargando={documentos.cargando} error={documentos.error} onReintentar={documentos.recargar} />
        <ul className='flex flex-col gap-2'>
          {(documentos.datos ?? []).map((d) => (
            <li key={d.documentTypeId} className='rounded-xl border border-[var(--sa-border)] p-3'>
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <div className='min-w-0'>
                  <p className='font-bold'>{d.name}</p>
                  <p className='text-xs text-[var(--sa-muted)]'>
                    {[d.folio && `Folio ${d.folio}`, d.receivedOn && `Recibido ${formatearFecha(d.receivedOn)}`, d.expiresOn && `Vence ${formatearFecha(d.expiresOn)}`, d.notes]
                      .filter(Boolean)
                      .join(' · ') || 'Sin registrar'}
                  </p>
                  {d.fileName ? (
                    <p className='text-xs'>
                      PDF: <span className='font-bold'>{d.fileName}</span> {formatearBytes(d.fileSizeBytes)} · {formatearFechaHora(d.fileUploadedAt)}
                    </p>
                  ) : null}
                </div>
                <div className='flex flex-wrap items-center gap-2'>
                  <Insignia tono={tono[d.status]}>{etiquetasDocumentoExpediente[d.status]}</Insignia>
                  <Boton variante='secundario' onClick={() => setAbierto(abierto === d.documentTypeId ? null : d.documentTypeId)}>
                    {abierto === d.documentTypeId ? 'Cerrar' : 'Editar'}
                  </Boton>
                </div>
              </div>
              {abierto === d.documentTypeId ? <EditorDocumento studentId={studentId} documento={d} onCambio={documentos.recargar} /> : null}
            </li>
          ))}
        </ul>
      </Panel>
    </>
  )
}

function EditorDocumento({ studentId, documento, onCambio }: { studentId: number; documento: ApiCaseDocument; onCambio: () => void }) {
  const [estado, setEstado] = useState<ApiCaseDocumentStatus>(documento.status)
  const [folio, setFolio] = useState(documento.folio ?? '')
  const [recibido, setRecibido] = useState(documento.receivedOn ?? '')
  const [vence, setVence] = useState(documento.expiresOn ?? '')
  const [notas, setNotas] = useState(documento.notes ?? '')
  const registro = useAccion()
  const archivo = useAccion()
  const entrada = useRef<HTMLInputElement>(null)

  const guardar = async () => {
    if (estado === 'RECEIVED') {
      const faltan = [!folio.trim() && 'folio', !recibido && 'receivedOn'].filter(Boolean) as string[]
      if (faltan.length) return registro.marcarError('Con estado Recibido hacen falta folio y fecha de recepción.', faltan)
    }
    const ok = await registro.ejecutar(
      () =>
        caseDocumentsApi.register(studentId, documento.documentTypeId, {
          status: estado,
          folio: folio.trim() || null,
          receivedOn: recibido || null,
          expiresOn: vence || null,
          notes: notas.trim() || null,
        }),
      'Documento registrado.'
    )
    if (ok !== undefined) onCambio()
  }

  const subir = async (file: File | undefined) => {
    if (!file) return
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) return archivo.marcarError('Solo se aceptan archivos PDF.', ['file'])
    if (file.size > MAX_BYTES) return archivo.marcarError('El archivo supera 5 MB.', ['file'])
    const ok = await archivo.ejecutar(() => caseDocumentsApi.attachFile(studentId, documento.documentTypeId, file), 'PDF adjuntado.')
    if (entrada.current) entrada.current.value = ''
    if (ok !== undefined) onCambio()
  }

  const ver = async () => {
    const descargado = await archivo.ejecutar(() => caseDocumentsApi.downloadFile(studentId, documento.documentTypeId))
    if (descargado) abrirArchivo(descargado)
  }

  const quitar = async () => {
    if (!window.confirm('¿Quitar el PDF adjunto?')) return
    const ok = await archivo.ejecutar(() => caseDocumentsApi.removeFile(studentId, documento.documentTypeId).then(() => true), 'PDF quitado.')
    if (ok) onCambio()
  }

  return (
    <div className='mt-3 grid grid-cols-1 gap-4 border-t border-[var(--sa-border)] pt-3 lg:grid-cols-2'>
      <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
        <CampoSelect etiqueta='Estado' requerido value={estado} error={registro.tieneError('status')} onChange={(e) => setEstado(e.target.value as ApiCaseDocumentStatus)}>
          {(Object.keys(etiquetasDocumentoExpediente) as ApiCaseDocumentStatus[]).map((s) => (
            <option key={s} value={s}>
              {etiquetasDocumentoExpediente[s]}
            </option>
          ))}
        </CampoSelect>
        <CampoTexto etiqueta='Folio' requerido={estado === 'RECEIVED'} value={folio} error={registro.tieneError('folio')} onChange={(e) => setFolio(e.target.value)} />
        <CampoTexto etiqueta='Recibido el' type='date' requerido={estado === 'RECEIVED'} value={recibido} error={registro.tieneError('receivedOn')} onChange={(e) => setRecibido(e.target.value)} />
        <CampoTexto etiqueta='Vence el' type='date' value={vence} error={registro.tieneError('expiresOn')} onChange={(e) => setVence(e.target.value)} />
        <CampoArea className='md:col-span-2' etiqueta='Notas' value={notas} error={registro.tieneError('notes')} onChange={(e) => setNotas(e.target.value)} />
        <div className='flex flex-col gap-2 md:col-span-2'>
          <Aviso tono='error'>{registro.error}</Aviso>
          <Aviso tono='exito'>{registro.exito}</Aviso>
          <Boton icono='save' cargando={registro.enviando} onClick={() => void guardar()} className='w-fit'>
            Guardar registro
          </Boton>
        </div>
      </div>
      <div className='flex flex-col gap-3'>
        <label className='text-sm font-bold' htmlFor={`pdf-${documento.documentTypeId}`}>
          {documento.fileName ? 'Reemplazar PDF' : 'Adjuntar PDF'}
        </label>
        <input
          ref={entrada}
          id={`pdf-${documento.documentTypeId}`}
          type='file'
          accept='application/pdf,.pdf'
          disabled={archivo.enviando}
          onChange={(e) => void subir(e.target.files?.[0])}
          className='text-sm'
        />
        <p className='text-xs text-[var(--sa-muted)]'>Solo PDF, máximo 5 MB.</p>
        {archivo.enviando ? <p className='text-sm'>Procesando archivo…</p> : null}
        <Aviso tono='error'>{archivo.error}</Aviso>
        <Aviso tono='exito'>{archivo.exito}</Aviso>
        {documento.fileName ? (
          <div className='flex flex-wrap gap-2'>
            <Boton variante='secundario' icono='download' disabled={archivo.enviando} onClick={() => void ver()}>
              Ver PDF
            </Boton>
            <Boton variante='peligro' disabled={archivo.enviando} onClick={() => void quitar()}>
              Quitar PDF
            </Boton>
          </div>
        ) : null}
      </div>
    </div>
  )
}
