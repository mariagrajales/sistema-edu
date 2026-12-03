import { useState } from 'react'
import { PaginaRol } from '../../Portal/shared/templates/PaginaRol'
import { hallwayInterventionsApi, supportRequestsApi, type ApiHallwayIntervention } from '../../utils/services/sigeanApi'
import { formatearFechaHora } from '../../utils/services/formato'
import { useAccion, useConsulta } from '../../utils/ui/useConsulta'
import { useAlumnoHash } from '../../utils/ui/hash'
import { Aviso, Boton, CampoArea, CampoTexto, Encabezado, EstadoConsulta, Panel, Tabla } from '../../utils/ui/componentes'
import { SelectorAlumno, useAlumnos } from '../../utils/ui/SelectorAlumno'

export function IntervencionesPage() {
  const [alumnoHash] = useAlumnoHash()
  const alumnos = useAlumnos()
  const [seleccion, setSeleccion] = useState<number[]>(alumnoHash ? [alumnoHash] : [])
  const [candidato, setCandidato] = useState<number | null>(null)
  const [lugar, setLugar] = useState('')
  const [incidente, setIncidente] = useState('')
  const [accionTomada, setAccionTomada] = useState('')
  const [filtroAlumno, setFiltroAlumno] = useState<number | null>(null)
  const [filtroLugar, setFiltroLugar] = useState('')
  const accion = useAccion()
  const apoyo = useAccion()
  const bitacora = useConsulta(
    (signal) => hallwayInterventionsApi.list({ studentId: filtroAlumno ?? undefined, location: filtroLugar.trim() || undefined }, signal),
    [filtroAlumno, filtroLugar]
  )

  const nombre = (id: number) => alumnos.alumnos.find((a) => a.api.id === id)?.nombreCompleto ?? `Alumno #${id}`

  const registrar = async () => {
    const faltan = [!seleccion.length && 'studentIds', !incidente.trim() && 'incidentDescription', !accionTomada.trim() && 'actionTaken'].filter(Boolean) as string[]
    if (faltan.length) return accion.marcarError('Falta llenar los campos marcados.', faltan)
    const creada = await accion.ejecutar(
      () =>
        hallwayInterventionsApi.create({
          studentIds: seleccion,
          incidentDescription: incidente.trim(),
          actionTaken: accionTomada.trim(),
          location: lugar.trim() || null,
        }),
      'Intervención registrada.'
    )
    if (creada) {
      setIncidente('')
      setAccionTomada('')
      setLugar('')
      setSeleccion([])
      bitacora.recargar()
    }
  }

  const pedirApoyo = async (intervencion: ApiHallwayIntervention) => {
    const alumno = intervencion.students[0]
    if (!alumno) return
    const motivo = window.prompt(`Motivo de la solicitud de apoyo para ${alumno.firstName} ${alumno.lastName}:`, intervencion.incidentDescription)
    if (!motivo || !motivo.trim()) return
    await apoyo.ejecutar(
      () => supportRequestsApi.create({ studentId: alumno.id, reason: motivo.trim(), hallwayInterventionId: intervencion.id }),
      'Solicitud de apoyo enviada a psicología.'
    )
  }

  return (
    <PaginaRol roleKey='prefectura' vista='INTERVENCIONES EN PASILLO' activeKey='intervenciones'>
      <Encabezado titulo='Intervenciones en pasillo y áreas comunes' icono='flag' />
      <div className='grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,460px)_minmax(0,1fr)]'>
        <Panel titulo='Registrar intervención'>
          <form
            className='flex flex-col gap-4'
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              void registrar()
            }}
          >
            <SelectorAlumno valor={candidato} alumnos={alumnos.alumnos} etiqueta='Agregar alumno' error={accion.tieneError('studentIds')} onCambiar={(id) => {
              if (id && !seleccion.includes(id)) setSeleccion((p) => [...p, id])
              setCandidato(null)
            }} />
            {seleccion.length ? (
              <ul className='flex flex-wrap gap-2'>
                {seleccion.map((id) => (
                  <li key={id} className='inline-flex items-center gap-2 rounded-full bg-[var(--sa-field)] px-3 py-1 text-sm font-semibold'>
                    {nombre(id)}
                    <button type='button' aria-label={`Quitar a ${nombre(id)}`} onClick={() => setSeleccion((p) => p.filter((x) => x !== id))} className='font-extrabold text-[#C62828]'>
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className='text-xs text-[var(--sa-muted)]'>Agrega uno o más alumnos.</p>
            )}
            <CampoTexto etiqueta='Lugar' placeholder='Patio, pasillo B, baños…' value={lugar} error={accion.tieneError('location')} onChange={(e) => setLugar(e.target.value)} />
            <CampoArea etiqueta='Descripción del incidente' requerido value={incidente} error={accion.tieneError('incidentDescription')} onChange={(e) => setIncidente(e.target.value)} />
            <CampoArea etiqueta='Acción tomada' requerido value={accionTomada} error={accion.tieneError('actionTaken')} onChange={(e) => setAccionTomada(e.target.value)} />
            <Aviso tono='error'>{accion.error}</Aviso>
            <Aviso tono='exito'>{accion.exito}</Aviso>
            <Boton type='submit' icono='save' cargando={accion.enviando} className='w-fit'>
              Registrar
            </Boton>
          </form>
        </Panel>
        <Panel titulo='Bitácora de áreas comunes'>
          <div className='grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,200px)]'>
            <SelectorAlumno valor={filtroAlumno} alumnos={alumnos.alumnos} etiqueta='Filtrar por alumno' onCambiar={setFiltroAlumno} />
            <CampoTexto etiqueta='Lugar' value={filtroLugar} onChange={(e) => setFiltroLugar(e.target.value)} />
          </div>
          <EstadoConsulta cargando={bitacora.cargando} error={bitacora.error} onReintentar={bitacora.recargar} />
          <Aviso tono='error'>{apoyo.error}</Aviso>
          <Aviso tono='exito'>{apoyo.exito}</Aviso>
          {!bitacora.cargando && !bitacora.error ? (
            <Tabla
              columnas={[
                { titulo: 'Fecha', celda: (i: ApiHallwayIntervention) => formatearFechaHora(i.occurredAt) },
                { titulo: 'Alumnos', celda: (i: ApiHallwayIntervention) => i.students.map((s) => `${s.firstName} ${s.lastName}`).join(', ') },
                { titulo: 'Lugar', celda: (i: ApiHallwayIntervention) => i.location ?? '—' },
                { titulo: 'Incidente', celda: (i: ApiHallwayIntervention) => i.incidentDescription },
                { titulo: 'Acción', celda: (i: ApiHallwayIntervention) => i.actionTaken },
                {
                  titulo: '',
                  celda: (i: ApiHallwayIntervention) => (
                    <Boton variante='enlace' disabled={apoyo.enviando} onClick={() => void pedirApoyo(i)}>
                      Pedir apoyo
                    </Boton>
                  ),
                },
              ]}
              filas={(bitacora.datos ?? []).slice().sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))}
              clave={(i) => i.id}
              vacio='Sin intervenciones registradas.'
            />
          ) : null}
        </Panel>
      </div>
    </PaginaRol>
  )
}
