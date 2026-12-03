import { useMemo, useState } from 'react'
import { PaginaRol } from '../../../Portal/shared/templates/PaginaRol'
import { transfersApi, type ApiTransfer, type ApiTransferStatus } from '../../../utils/services/sigeanApi'
import { etiquetasEstadoCanalizacion } from '../../../utils/services/etiquetas'
import { formatearFechaHora } from '../../../utils/services/formato'
import { useAccion, useConsulta } from '../../../utils/ui/useConsulta'
import { useAlumnoHash } from '../../../utils/ui/hash'
import { Aviso, Boton, CampoArea, CampoSelect, Encabezado, EstadoConsulta, Insignia, Panel, Tabla } from '../../../utils/ui/componentes'
import { SelectorAlumno, useAlumnos } from '../../../utils/ui/SelectorAlumno'

const MAX_MOTIVO = 500

export function TransferenciasPage() {
  const [alumnoHash] = useAlumnoHash()
  const alumnos = useAlumnos()
  const [alumnoId, setAlumnoId] = useState<number | null>(alumnoHash)
  const [motivo, setMotivo] = useState('')
  const [estado, setEstado] = useState<ApiTransferStatus | ''>('')
  const accion = useAccion()
  const lista = useConsulta((signal) => transfersApi.list({ status: estado || undefined }, signal), [estado])
  const nombres = useMemo(() => new Map(alumnos.alumnos.map((a) => [a.api.id, a])), [alumnos.alumnos])

  const enviar = async () => {
    const faltan = [!alumnoId && 'studentId', !motivo.trim() && 'reason'].filter(Boolean) as string[]
    if (faltan.length) return accion.marcarError('Falta llenar los campos marcados.', faltan)
    const creada = await accion.ejecutar(() => transfersApi.create({ studentId: alumnoId as number, reason: motivo.trim() }), 'Expediente enviado a psicología.')
    if (creada) {
      setMotivo('')
      lista.recargar()
    }
  }

  return (
    <PaginaRol roleKey='servicios_academicos' vista='TRANSFERENCIAS SEE' activeKey='transferencias'>
      <Encabezado titulo='Transferencias a psicología' icono='share' descripcion='Envía el expediente de un alumno al área de psicología.' />
      <div className='grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]'>
        <Panel titulo='Nueva transferencia'>
          <form
            className='flex flex-col gap-4'
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              void enviar()
            }}
          >
            <SelectorAlumno valor={alumnoId} onCambiar={setAlumnoId} alumnos={alumnos.alumnos} requerido error={accion.tieneError('studentId')} />
            <CampoArea
              etiqueta='Motivo'
              requerido
              maxLength={MAX_MOTIVO}
              value={motivo}
              error={accion.tieneError('reason')}
              ayuda={`${motivo.length} / ${MAX_MOTIVO}`}
              onChange={(e) => setMotivo(e.target.value)}
            />
            <Aviso tono='error'>{accion.error}</Aviso>
            <Aviso tono='exito'>{accion.exito}</Aviso>
            <Boton type='submit' icono='share' cargando={accion.enviando} className='w-fit'>
              Enviar a psicología
            </Boton>
          </form>
        </Panel>
        <Panel
          titulo='Transferencias'
          acciones={
            <CampoSelect etiqueta='Estado' value={estado} onChange={(e) => setEstado(e.target.value as ApiTransferStatus | '')}>
              <option value=''>Todas</option>
              <option value='PENDING'>Pendientes</option>
              <option value='RECEIVED'>Recibidas</option>
            </CampoSelect>
          }
        >
          <EstadoConsulta cargando={lista.cargando} error={lista.error} onReintentar={lista.recargar} />
          {!lista.cargando && !lista.error ? (
            <Tabla
              columnas={[
                { titulo: 'Fecha', celda: (t: ApiTransfer) => formatearFechaHora(t.createdAt) },
                { titulo: 'Alumno', celda: (t: ApiTransfer) => nombres.get(t.studentId)?.nombreCompleto ?? `Alumno #${t.studentId}` },
                { titulo: 'Motivo', celda: (t: ApiTransfer) => <span className='whitespace-pre-line'>{t.reason}</span> },
                {
                  titulo: 'Estado',
                  celda: (t: ApiTransfer) => <Insignia tono={t.status === 'RECEIVED' ? 'verde' : 'ambar'}>{etiquetasEstadoCanalizacion[t.status]}</Insignia>,
                },
              ]}
              filas={(lista.datos ?? []).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt))}
              clave={(t) => t.id}
              vacio='No hay transferencias.'
            />
          ) : null}
        </Panel>
      </div>
    </PaginaRol>
  )
}
