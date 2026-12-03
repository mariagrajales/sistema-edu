import { useState } from 'react'
import { observationsApi, type ApiObservationType } from '../../utils/services/sigeanApi'
import { etiquetasTipoObservacion } from '../../utils/services/etiquetas'
import { aFechaHoraApi, ahoraLocalIso } from '../../utils/services/formato'
import { useCicloEscolar } from '../../utils/services/cicloEscolar'
import { useAccion } from '../../utils/ui/useConsulta'
import { useAlumnoHash } from '../../utils/ui/hash'
import { Aviso, Boton, CampoArea, CampoSelect, CampoTexto, Casilla, Encabezado, Panel } from '../../utils/ui/componentes'
import { SelectorAlumno } from '../../utils/ui/SelectorAlumno'

export function ObservacionPage() {
  const [alumnoHash] = useAlumnoHash()
  const { activo } = useCicloEscolar()
  const [alumnoId, setAlumnoId] = useState<number | null>(alumnoHash)
  const [asignatura, setAsignatura] = useState('')
  const [tipo, setTipo] = useState<ApiObservationType | ''>('')
  const [fecha, setFecha] = useState(ahoraLocalIso())
  const [descripcion, setDescripcion] = useState('')
  const [conAjuste, setConAjuste] = useState(false)
  const [ajuste, setAjuste] = useState('')
  const [funciono, setFunciono] = useState<'' | 'si' | 'no'>('')
  const [avisar, setAvisar] = useState(false)
  const accion = useAccion()

  const guardar = async () => {
    const faltan = [
      !alumnoId && 'studentId',
      !asignatura.trim() && 'subject',
      !tipo && 'type',
      !fecha && 'observedAt',
      !descripcion.trim() && 'description',
      conAjuste && !ajuste.trim() && 'adjustment',
      conAjuste && !funciono && 'adjustmentWorked',
    ].filter(Boolean) as string[]
    if (faltan.length) return accion.marcarError('Falta llenar los campos marcados.', faltan)
    if (fecha > ahoraLocalIso()) return accion.marcarError('La fecha no puede ser futura.', ['observedAt'])
    const creada = await accion.ejecutar(
      () =>
        observationsApi.create(alumnoId as number, {
          subject: asignatura.trim(),
          type: tipo as ApiObservationType,
          observedAt: aFechaHoraApi(fecha),
          description: descripcion.trim(),
          adjustment: conAjuste ? ajuste.trim() : null,
          adjustmentWorked: conAjuste ? funciono === 'si' : null,
          notifyPsychology: avisar,
        }),
      'Observación registrada.'
    )
    if (creada) {
      setDescripcion('')
      setAjuste('')
      setFunciono('')
      setConAjuste(false)
      setAvisar(false)
      setFecha(ahoraLocalIso())
    }
  }

  return (
    <div className='mx-auto flex w-full max-w-[1000px] flex-col gap-5'>
      <Encabezado titulo='Registrar observación' icono='pen' />
      <Panel>
        <form
          className='flex flex-col gap-4'
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            void guardar()
          }}
        >
          <SelectorAlumno valor={alumnoId} onCambiar={setAlumnoId} requerido error={accion.tieneError('studentId')} />
          <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
            <CampoTexto etiqueta='Asignatura' requerido value={asignatura} error={accion.tieneError('subject')} onChange={(e) => setAsignatura(e.target.value)} />
            <CampoSelect etiqueta='Tipo' requerido value={tipo} error={accion.tieneError('type')} onChange={(e) => setTipo(e.target.value as ApiObservationType | '')}>
              <option value=''>Seleccione</option>
              {(Object.keys(etiquetasTipoObservacion) as ApiObservationType[]).map((t) => (
                <option key={t} value={t}>
                  {etiquetasTipoObservacion[t]}
                </option>
              ))}
            </CampoSelect>
            <CampoTexto
              etiqueta='Fecha y hora'
              type='datetime-local'
              requerido
              max={ahoraLocalIso()}
              min={activo ? `${activo.firstDay}T00:00` : undefined}
              value={fecha}
              error={accion.tieneError('observedAt')}
              onChange={(e) => setFecha(e.target.value)}
            />
          </div>
          <CampoArea etiqueta='Descripción' requerido value={descripcion} error={accion.tieneError('description')} onChange={(e) => setDescripcion(e.target.value)} />
          <Casilla etiqueta='Apliqué un ajuste' checked={conAjuste} onChange={setConAjuste} />
          {conAjuste ? (
            <div className='grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_220px]'>
              <CampoArea etiqueta='Ajuste aplicado' requerido value={ajuste} error={accion.tieneError('adjustment')} onChange={(e) => setAjuste(e.target.value)} />
              <CampoSelect etiqueta='¿Funcionó?' requerido value={funciono} error={accion.tieneError('adjustmentWorked')} onChange={(e) => setFunciono(e.target.value as '' | 'si' | 'no')}>
                <option value=''>Seleccione</option>
                <option value='si'>Sí</option>
                <option value='no'>No</option>
              </CampoSelect>
            </div>
          ) : null}
          <Casilla etiqueta='Avisar a psicología' checked={avisar} onChange={setAvisar} />
          <Aviso tono='error'>{accion.error}</Aviso>
          <Aviso tono='exito'>{accion.exito}</Aviso>
          <div className='flex flex-wrap gap-2'>
            <Boton type='submit' icono='save' cargando={accion.enviando}>
              Registrar
            </Boton>
            {alumnoId ? (
              <Boton variante='secundario' onClick={() => (window.location.hash = `#maestros/bitacora?alumno=${alumnoId}`)}>
                Ver bitácora
              </Boton>
            ) : null}
          </div>
        </form>
      </Panel>
    </div>
  )
}
