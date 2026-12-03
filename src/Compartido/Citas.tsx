import { useMemo, useState } from 'react'
import { appointmentsApi, type ApiAppointment } from '../utils/services/sigeanApi'
import { obtenerPersonalTecnico } from '../utils/services/catalogosApi'
import { etiquetasEstadoCita } from '../utils/services/etiquetas'
import { aFechaHoraApi, ahoraLocalIso, formatearFechaHora } from '../utils/services/formato'
import { useCicloEscolar } from '../utils/services/cicloEscolar'
import { useAccion, useConsulta } from '../utils/ui/useConsulta'
import { Aviso, Boton, CampoArea, CampoSelect, CampoTexto, EstadoConsulta, Insignia, Panel, Tabla } from '../utils/ui/componentes'
import { SelectorAlumno, useAlumnos } from '../utils/ui/SelectorAlumno'

export function ListaCitas({ version = 0 }: { version?: number }) {
  const { seleccionado: ciclo } = useCicloEscolar()
  const citas = useConsulta((signal) => appointmentsApi.list(ciclo, signal), [ciclo, version])
  const personal = useConsulta(() => obtenerPersonalTecnico(), [])
  const { alumnos } = useAlumnos()
  const nombres = useMemo(() => new Map(alumnos.map((a) => [a.api.id, a.nombreCompleto])), [alumnos])
  const especialista = (id: number | null) => {
    const p = personal.datos?.find((x) => x.id === id)
    return p ? `${p.firstName} ${p.lastName}` : '—'
  }
  return (
    <Panel titulo='Citas' descripcion={ciclo ? `Ciclo ${ciclo}` : undefined}>
      <EstadoConsulta cargando={citas.cargando} error={citas.error} onReintentar={citas.recargar} />
      {!citas.cargando && !citas.error ? (
        <Tabla
          columnas={[
            { titulo: 'Fecha', celda: (c: ApiAppointment) => formatearFechaHora(c.scheduledAt) },
            { titulo: 'Alumnos', celda: (c: ApiAppointment) => c.studentIds.map((id) => nombres.get(id) ?? `#${id}`).join(', ') },
            { titulo: 'Especialista', celda: (c: ApiAppointment) => especialista(c.technicalStaffId) },
            { titulo: 'Motivo', celda: (c: ApiAppointment) => c.reason ?? '—' },
            {
              titulo: 'Estado',
              celda: (c: ApiAppointment) => (
                <Insignia tono={c.status === 'COMPLETED' ? 'verde' : c.status === 'CANCELLED' ? 'rojo' : 'azul'}>{etiquetasEstadoCita[c.status] ?? c.status}</Insignia>
              ),
            },
          ]}
          filas={(citas.datos ?? []).slice().sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt))}
          clave={(c) => c.id}
          vacio='No hay citas.'
        />
      ) : null}
    </Panel>
  )
}

export function PedirCita({ onCreada }: { onCreada: () => void }) {
  const { activo } = useCicloEscolar()
  const personal = useConsulta(() => obtenerPersonalTecnico(), [])
  const { alumnos } = useAlumnos()
  const [fecha, setFecha] = useState('')
  const [especialista, setEspecialista] = useState('')
  const [seleccion, setSeleccion] = useState<number[]>([])
  const [candidato, setCandidato] = useState<number | null>(null)
  const [motivo, setMotivo] = useState('')
  const accion = useAccion()
  const nombre = (id: number) => alumnos.find((a) => a.api.id === id)?.nombreCompleto ?? `#${id}`

  const pedir = async () => {
    const faltan = [!fecha && 'scheduledAt', !especialista && 'technicalStaffId', !seleccion.length && 'studentIds'].filter(Boolean) as string[]
    if (faltan.length) return accion.marcarError('Falta llenar los campos marcados.', faltan)
    const creada = await accion.ejecutar(
      () =>
        appointmentsApi.create({
          scheduledAt: aFechaHoraApi(fecha),
          technicalStaffId: Number(especialista),
          studentIds: seleccion,
          reason: motivo.trim() || null,
        }),
      'Cita solicitada.'
    )
    if (creada) {
      setFecha('')
      setMotivo('')
      setSeleccion([])
      onCreada()
    }
  }

  return (
    <Panel titulo='Pedir cita a psicología'>
      <form
        className='flex flex-col gap-4'
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void pedir()
        }}
      >
        <CampoTexto
          etiqueta='Fecha y hora'
          type='datetime-local'
          requerido
          min={ahoraLocalIso()}
          max={activo ? `${activo.lastDay}T23:59` : undefined}
          value={fecha}
          error={accion.tieneError('scheduledAt')}
          onChange={(e) => setFecha(e.target.value)}
        />
        <CampoSelect
          etiqueta='Especialista'
          requerido
          value={especialista}
          error={accion.tieneError('technicalStaffId')}
          ayuda={personal.datos && personal.datos.length === 0 ? 'No hay personal técnico registrado. Pide a Servicios Académicos que lo registre.' : undefined}
          onChange={(e) => setEspecialista(e.target.value)}
        >
          <option value=''>{personal.cargando ? 'Cargando…' : 'Seleccione'}</option>
          {(personal.datos ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {`${p.firstName} ${p.lastName} · ${p.jobTitle}`}
            </option>
          ))}
        </CampoSelect>
        <SelectorAlumno
          valor={candidato}
          alumnos={alumnos}
          etiqueta='Agregar alumno'
          requerido
          error={accion.tieneError('studentIds')}
          onCambiar={(id) => {
            if (id && !seleccion.includes(id)) setSeleccion((p) => [...p, id])
            setCandidato(null)
          }}
        />
        {seleccion.length ? (
          <ul className='flex flex-wrap gap-2'>
            {seleccion.map((id) => (
              <li key={id} className='inline-flex items-center gap-2 rounded-full bg-[var(--sa-field)] px-3 py-1 text-sm font-semibold'>
                {nombre(id)}
                <button type='button' aria-label={`Quitar a ${nombre(id)}`} className='font-extrabold text-[#C62828]' onClick={() => setSeleccion((p) => p.filter((x) => x !== id))}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <CampoArea etiqueta='Motivo' value={motivo} onChange={(e) => setMotivo(e.target.value)} />
        <Aviso tono='error'>{accion.error}</Aviso>
        <Aviso tono='exito'>{accion.exito}</Aviso>
        <Boton type='submit' icono='calendar' cargando={accion.enviando} className='w-fit'>
          Pedir cita
        </Boton>
      </form>
    </Panel>
  )
}
