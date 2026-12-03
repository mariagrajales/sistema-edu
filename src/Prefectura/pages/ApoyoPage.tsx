import { useMemo, useState } from 'react'
import { PaginaRol } from '../../Portal/shared/templates/PaginaRol'
import { hallwayInterventionsApi, supportRequestsApi, type ApiSupportRequest } from '../../utils/services/sigeanApi'
import { formatearFechaHora } from '../../utils/services/formato'
import { useAccion, useConsulta } from '../../utils/ui/useConsulta'
import { useAlumnoHash } from '../../utils/ui/hash'
import { Aviso, Boton, CampoArea, CampoSelect, Encabezado, EstadoConsulta, Insignia, Panel, Tabla } from '../../utils/ui/componentes'
import { SelectorAlumno } from '../../utils/ui/SelectorAlumno'

export function ApoyoPage() {
  const [alumnoHash] = useAlumnoHash()
  const [alumnoId, setAlumnoId] = useState<number | null>(alumnoHash)
  const [motivo, setMotivo] = useState('')
  const [intervencion, setIntervencion] = useState('')
  const accion = useAccion()
  const solicitudes = useConsulta((signal) => supportRequestsApi.list(signal), [])
  const intervenciones = useConsulta(alumnoId ? (signal) => hallwayInterventionsApi.list({ studentId: alumnoId }, signal) : null, [alumnoId])

  const ordenadas = useMemo(() => (solicitudes.datos ?? []).slice().sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)), [solicitudes.datos])

  const enviar = async () => {
    const faltan = [!alumnoId && 'studentId', !motivo.trim() && 'reason'].filter(Boolean) as string[]
    if (faltan.length) return accion.marcarError('Falta llenar los campos marcados.', faltan)
    const creada = await accion.ejecutar(
      () =>
        supportRequestsApi.create({
          studentId: alumnoId as number,
          reason: motivo.trim(),
          hallwayInterventionId: intervencion ? Number(intervencion) : null,
        }),
      'Solicitud enviada a psicología.'
    )
    if (creada) {
      setMotivo('')
      setIntervencion('')
      solicitudes.recargar()
    }
  }

  return (
    <PaginaRol roleKey='prefectura' vista='PEDIR APOYO A PSICOLOGÍA' activeKey='apoyo'>
      <Encabezado titulo='Pedir apoyo a psicología' icono='handshake' />
      <div className='grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,440px)_minmax(0,1fr)]'>
        <Panel titulo='Nueva solicitud'>
          <form
            className='flex flex-col gap-4'
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              void enviar()
            }}
          >
            <SelectorAlumno valor={alumnoId} onCambiar={(id) => { setAlumnoId(id); setIntervencion('') }} requerido error={accion.tieneError('studentId')} />
            <CampoSelect etiqueta='Intervención relacionada' value={intervencion} disabled={!alumnoId} onChange={(e) => setIntervencion(e.target.value)} error={accion.tieneError('hallwayInterventionId')}>
              <option value=''>Ninguna</option>
              {(intervenciones.datos ?? []).map((i) => (
                <option key={i.id} value={i.id}>
                  {`${formatearFechaHora(i.occurredAt)} · ${i.incidentDescription.slice(0, 60)}`}
                </option>
              ))}
            </CampoSelect>
            <CampoArea etiqueta='Motivo' requerido value={motivo} error={accion.tieneError('reason')} onChange={(e) => setMotivo(e.target.value)} />
            <Aviso tono='error'>{accion.error}</Aviso>
            <Aviso tono='exito'>{accion.exito}</Aviso>
            <Boton type='submit' icono='handshake' cargando={accion.enviando} className='w-fit'>
              Enviar solicitud
            </Boton>
          </form>
        </Panel>
        <Panel titulo='Solicitudes de apoyo'>
          <EstadoConsulta cargando={solicitudes.cargando} error={solicitudes.error} onReintentar={solicitudes.recargar} />
          {!solicitudes.cargando && !solicitudes.error ? <TablaSolicitudes filas={ordenadas} /> : null}
        </Panel>
      </div>
    </PaginaRol>
  )
}

export function TablaSolicitudes({ filas, acciones }: { filas: ApiSupportRequest[]; acciones?: (s: ApiSupportRequest) => React.ReactNode }) {
  return (
    <Tabla
      columnas={[
        { titulo: 'Fecha', celda: (s: ApiSupportRequest) => formatearFechaHora(s.requestedAt) },
        { titulo: 'Alumno', celda: (s: ApiSupportRequest) => <span className='font-bold'>{s.studentFirstName ? `${s.studentFirstName} ${s.studentLastName ?? ''}` : `Alumno #${s.studentId}`}</span> },
        { titulo: 'Motivo', celda: (s: ApiSupportRequest) => <span className='whitespace-pre-line'>{s.reason}</span> },
        {
          titulo: 'Estado',
          celda: (s: ApiSupportRequest) =>
            s.attendedAt ? <Insignia tono='verde'>{`Atendida ${formatearFechaHora(s.attendedAt)}`}</Insignia> : <Insignia tono='ambar'>Pendiente</Insignia>,
        },
        ...(acciones ? [{ titulo: '', celda: acciones }] : []),
      ]}
      filas={filas}
      clave={(s) => s.id}
      vacio='No hay solicitudes.'
    />
  )
}
