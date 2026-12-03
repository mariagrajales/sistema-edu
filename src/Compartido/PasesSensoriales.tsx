import { useState } from 'react'
import { sensoryPassesApi, type ApiActiveSensoryPass, type ApiPassType, type ApiSensoryPass } from '../utils/services/sigeanApi'
import { etiquetasTipoPase } from '../utils/services/etiquetas'
import { formatearFechaHora } from '../utils/services/formato'
import { useAccion, useConsulta } from '../utils/ui/useConsulta'
import { Aviso, Boton, CampoArea, CampoSelect, EstadoConsulta, Panel, Tabla } from '../utils/ui/componentes'
import { SelectorAlumno } from '../utils/ui/SelectorAlumno'
import { useAlumnoHash } from '../utils/ui/hash'

export function DarPase({ onCreado }: { onCreado?: (pase: ApiSensoryPass) => void }) {
  const [alumnoHash] = useAlumnoHash()
  const [alumnoId, setAlumnoId] = useState<number | null>(alumnoHash)
  const [tipo, setTipo] = useState<ApiPassType>('SENSORY_PASS')
  const [motivo, setMotivo] = useState('')
  const [creado, setCreado] = useState<ApiSensoryPass | null>(null)
  const accion = useAccion()

  const crear = async () => {
    const faltan = [!alumnoId && 'studentId', !motivo.trim() && 'reason'].filter(Boolean) as string[]
    if (faltan.length) return accion.marcarError('Falta llenar los campos marcados.', faltan)
    const pase = await accion.ejecutar(() => sensoryPassesApi.create({ studentId: alumnoId as number, passType: tipo, reason: motivo.trim() }))
    if (pase) {
      setCreado(pase)
      setMotivo('')
      onCreado?.(pase)
    }
  }

  return (
    <Panel titulo='Dar pase'>
      <form
        className='flex flex-col gap-4'
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void crear()
        }}
      >
        <SelectorAlumno valor={alumnoId} onCambiar={setAlumnoId} requerido error={accion.tieneError('studentId')} />
        <CampoSelect etiqueta='Tipo de pase' requerido value={tipo} error={accion.tieneError('passType')} onChange={(e) => setTipo(e.target.value as ApiPassType)}>
          {(Object.keys(etiquetasTipoPase) as ApiPassType[]).map((t) => (
            <option key={t} value={t}>
              {etiquetasTipoPase[t]}
            </option>
          ))}
        </CampoSelect>
        <CampoArea etiqueta='Motivo' requerido value={motivo} error={accion.tieneError('reason')} onChange={(e) => setMotivo(e.target.value)} />
        <Aviso tono='error'>{accion.error}</Aviso>
        {creado ? <Aviso tono='exito'>Pase creado. Folio: {creado.folio}</Aviso> : null}
        <Boton type='submit' icono='walk' cargando={accion.enviando} className='w-fit'>
          Dar pase
        </Boton>
      </form>
    </Panel>
  )
}

export function AlumnosFuera({ version = 0 }: { version?: number }) {
  const activos = useConsulta((signal) => sensoryPassesApi.active(signal), [version])
  const regreso = useAccion()
  const registrarRegreso = async (pase: ApiActiveSensoryPass) => {
    const ok = await regreso.ejecutar(() => sensoryPassesApi.registerReturn(pase.id), `Regreso de ${pase.studentFirstName} registrado.`)
    if (ok) activos.recargar()
  }
  return (
    <Panel titulo='Alumnos fuera del aula' acciones={<Boton variante='secundario' icono='refresh' onClick={activos.recargar}>Actualizar</Boton>}>
      <EstadoConsulta cargando={activos.cargando} error={activos.error} onReintentar={activos.recargar} />
      <Aviso tono='error'>{regreso.error}</Aviso>
      <Aviso tono='exito'>{regreso.exito}</Aviso>
      {!activos.cargando && !activos.error ? (
        <Tabla
          columnas={[
            { titulo: 'Folio', celda: (p: ApiActiveSensoryPass) => <code>{p.folio}</code> },
            { titulo: 'Alumno', celda: (p: ApiActiveSensoryPass) => <span className='font-bold'>{`${p.studentFirstName} ${p.studentLastName}`}</span> },
            { titulo: 'Tipo', celda: (p: ApiActiveSensoryPass) => etiquetasTipoPase[p.passType] },
            { titulo: 'Motivo', celda: (p: ApiActiveSensoryPass) => p.reason },
            { titulo: 'Salida', celda: (p: ApiActiveSensoryPass) => formatearFechaHora(p.departedAt) },
            {
              titulo: '',
              celda: (p: ApiActiveSensoryPass) => (
                <Boton variante='secundario' disabled={regreso.enviando} onClick={() => void registrarRegreso(p)}>
                  Registrar regreso
                </Boton>
              ),
            },
          ]}
          filas={activos.datos ?? []}
          clave={(p) => p.id}
          vacio='No hay alumnos fuera del aula.'
        />
      ) : null}
    </Panel>
  )
}
