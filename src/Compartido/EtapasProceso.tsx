import { useState } from 'react'
import { studentProgressApi } from '../utils/services/sigeanApi'
import { obtenerEtapas } from '../utils/services/catalogosApi'
import { formatearFecha } from '../utils/services/formato'
import { useAccion, useConsulta } from '../utils/ui/useConsulta'
import { Aviso, Boton, CampoArea, EstadoConsulta, Insignia, Panel } from '../utils/ui/componentes'
import { SelectorAlumno } from '../utils/ui/SelectorAlumno'
import { useAlumnoHash } from '../utils/ui/hash'

export function EtapasProceso() {
  const [alumnoId, setAlumnoId] = useAlumnoHash()
  return (
    <>
      <Panel titulo='Alumno'>
        <SelectorAlumno valor={alumnoId} onCambiar={(id) => setAlumnoId(id)} />
      </Panel>
      {alumnoId ? <HistorialEtapas key={alumnoId} studentId={alumnoId} /> : null}
    </>
  )
}

function HistorialEtapas({ studentId }: { studentId: number }) {
  const etapas = useConsulta(() => obtenerEtapas(), [])
  const historial = useConsulta((signal) => studentProgressApi.list(studentId, signal), [studentId])
  const [notas, setNotas] = useState('')
  const accion = useAccion()

  const registros = historial.datos ?? []
  const actual = registros.find((r) => !r.endDate) ?? registros[registros.length - 1]
  const ordenActual = etapas.datos?.find((e) => e.id === actual?.stageId)?.stageOrder ?? 0
  const ultima = etapas.datos ? ordenActual >= Math.max(...etapas.datos.map((e) => e.stageOrder)) : false

  const avanzar = async () => {
    const resultado = await accion.ejecutar(() => studentProgressApi.advance(studentId, notas.trim()), 'El alumno avanzó de etapa.')
    if (resultado) {
      setNotas('')
      historial.recargar()
    }
  }

  return (
    <div className='grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,380px)]'>
      <Panel titulo='Etapas del proceso'>
        <EstadoConsulta cargando={etapas.cargando || historial.cargando} error={etapas.error ?? historial.error} onReintentar={historial.recargar} />
        {etapas.datos && historial.datos ? (
          <ol className='flex flex-col gap-2'>
            {etapas.datos.map((etapa) => {
              const registro = registros.find((r) => r.stageId === etapa.id)
              const enCurso = registro && !registro.endDate
              return (
                <li key={etapa.id} className='flex flex-wrap items-start gap-3 rounded-xl border border-[var(--sa-border)] p-3'>
                  <span className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--sa-field)] text-sm font-extrabold'>{etapa.stageOrder}</span>
                  <div className='min-w-0 flex-1'>
                    <p className='font-bold'>{etapa.name}</p>
                    {etapa.description ? <p className='text-xs text-[var(--sa-muted)]'>{etapa.description}</p> : null}
                    {registro ? (
                      <p className='mt-1 text-xs'>
                        Inicio {formatearFecha(registro.startDate)}
                        {registro.endDate ? ` · Fin ${formatearFecha(registro.endDate)}` : ''}
                        {registro.notes ? ` · ${registro.notes}` : ''}
                      </p>
                    ) : null}
                  </div>
                  {enCurso ? <Insignia tono='verde'>En curso</Insignia> : registro ? <Insignia tono='azul'>Concluida</Insignia> : <Insignia>Pendiente</Insignia>}
                </li>
              )
            })}
          </ol>
        ) : null}
      </Panel>
      <Panel titulo='Avanzar de etapa'>
        <CampoArea etiqueta='Notas' value={notas} maxLength={500} onChange={(e) => setNotas(e.target.value)} />
        <Aviso tono='error'>{accion.error}</Aviso>
        <Aviso tono='exito'>{accion.exito}</Aviso>
        <Boton icono='arrow-right' cargando={accion.enviando} disabled={ultima} onClick={() => void avanzar()} className='w-fit'>
          Avanzar a la siguiente etapa
        </Boton>
        {ultima ? <p className='text-xs text-[var(--sa-muted)]'>El alumno está en la última etapa.</p> : null}
      </Panel>
    </div>
  )
}
