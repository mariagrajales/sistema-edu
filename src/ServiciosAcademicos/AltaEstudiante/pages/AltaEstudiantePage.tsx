import { useEffect, useMemo, useState } from 'react'
import { PaginaRol } from '../../../Portal/shared/templates/PaginaRol'
import {
  enrollmentsApi,
  studentsApi,
  type ApiDiagnosisStatus,
  type ApiEnrollmentDraft,
  type ApiGuardian,
  type ApiMedicalService,
  type ApiRelationship,
} from '../../../utils/services/sigeanApi'
import { obtenerCatalogos, obtenerCondiciones, obtenerPersonalTecnico, etiquetaGrado, etiquetaGrupo } from '../../../utils/services/catalogosApi'
import {
  etiquetasEstadoDiagnostico,
  etiquetasParentesco,
  etiquetasRequisitoAlta,
  etiquetasServicioMedico,
  etiquetasTurno,
} from '../../../utils/services/etiquetas'
import { formatearFechaHora } from '../../../utils/services/formato'
import { ApiError } from '../../../utils/services/apiClient'
import { useAccion, useConsulta } from '../../../utils/ui/useConsulta'
import { useAlumnoHash } from '../../../utils/ui/hash'
import { Aviso, Boton, CampoArea, CampoSelect, CampoTexto, Casilla, Encabezado, EstadoConsulta, Insignia, Panel, Pestanas, Tabla } from '../../../utils/ui/componentes'
import { ChecklistIngreso } from '../../shared/organisms/ChecklistIngreso'

type Paso = '1' | '2' | '3' | '4'

const CURP_REGEX = /^[A-Z]{4}[0-9]{6}[HMX][A-Z]{5}[A-Z0-9][0-9]$/

export function AltaEstudiantePage() {
  const [alumnoId, setAlumnoId] = useAlumnoHash()
  const [nueva, setNueva] = useState(false)
  const enCaptura = nueva || alumnoId !== null

  return (
    <PaginaRol roleKey='servicios_academicos' vista='ALTA DE ESTUDIANTE' activeKey='alta'>
      <Encabezado
        titulo='Alta de estudiante'
        icono='plus-circle'
        descripcion='Se guarda por pasos. El alumno queda inactivo hasta que se finaliza el alta.'
        acciones={
          enCaptura ? (
            <Boton
              variante='secundario'
              icono='arrow-left'
              onClick={() => {
                setNueva(false)
                setAlumnoId(null)
              }}
            >
              Altas sin terminar
            </Boton>
          ) : (
            <Boton icono='plus' onClick={() => setNueva(true)}>
              Nueva alta
            </Boton>
          )
        }
      />
      {enCaptura ? (
        <AsistenteAlta
          key={alumnoId ?? 'nueva'}
          studentId={alumnoId}
          onCreado={(id) => {
            setNueva(false)
            setAlumnoId(id)
          }}
          onTerminado={() => {
            setNueva(false)
          }}
        />
      ) : (
        <AltasPendientes onRetomar={(id) => setAlumnoId(id)} />
      )}
    </PaginaRol>
  )
}

function AltasPendientes({ onRetomar }: { onRetomar: (id: number) => void }) {
  const pendientes = useConsulta((signal) => enrollmentsApi.list(signal), [])
  const catalogos = useConsulta(() => obtenerCatalogos(), [])
  return (
    <Panel titulo='Altas sin terminar'>
      <EstadoConsulta cargando={pendientes.cargando} error={pendientes.error} onReintentar={pendientes.recargar} />
      {!pendientes.cargando && !pendientes.error ? (
        <Tabla
          columnas={[
            { titulo: 'Matrícula', celda: (d: ApiEnrollmentDraft) => d.enrollmentNumber },
            { titulo: 'Alumno', celda: (d: ApiEnrollmentDraft) => <span className='font-bold'>{`${d.firstName} ${d.lastName}`}</span> },
            {
              titulo: 'Grupo',
              celda: (d: ApiEnrollmentDraft) =>
                catalogos.datos ? `${etiquetaGrado(catalogos.datos, d.gradeId)} ${etiquetaGrupo(catalogos.datos, d.schoolGroupId)} · ${etiquetasTurno[d.shift]}` : '',
            },
            { titulo: 'Último paso', celda: (d: ApiEnrollmentDraft) => d.lastCapturedStep },
            {
              titulo: 'Falta',
              celda: (d: ApiEnrollmentDraft) =>
                d.missingRequirements.length ? (
                  <div className='flex flex-wrap gap-1'>
                    {d.missingRequirements.map((r) => (
                      <Insignia key={r} tono='ambar'>
                        {etiquetasRequisitoAlta[r]}
                      </Insignia>
                    ))}
                  </div>
                ) : (
                  <Insignia tono='verde'>Listo para finalizar</Insignia>
                ),
            },
            { titulo: 'Creada', celda: (d: ApiEnrollmentDraft) => formatearFechaHora(d.createdAt) },
            { titulo: '', celda: (d: ApiEnrollmentDraft) => <Boton variante='secundario' onClick={() => onRetomar(d.studentId)}>Retomar</Boton> },
          ]}
          filas={pendientes.datos ?? []}
          clave={(d) => d.studentId}
          vacio='No hay altas sin terminar.'
        />
      ) : null}
    </Panel>
  )
}

function AsistenteAlta({ studentId, onCreado, onTerminado }: { studentId: number | null; onCreado: (id: number) => void; onTerminado: () => void }) {
  const borrador = useConsulta(studentId ? (signal) => enrollmentsApi.get(studentId, signal) : null, [studentId])
  const [paso, setPaso] = useState<Paso>('1')
  const [terminado, setTerminado] = useState<string | null>(null)

  useEffect(() => {
    if (borrador.datos) setPaso(String(Math.min(4, Math.max(1, borrador.datos.lastCapturedStep + 1))) as Paso)
  }, [borrador.datos?.studentId])

  if (terminado) {
    return (
      <Panel titulo='Alta finalizada'>
        <Aviso tono='exito'>{terminado}</Aviso>
        <div className='flex flex-wrap gap-2'>
          <Boton icono='users' onClick={() => (window.location.hash = '#servicios-academicos/padron')}>
            Ir al padrón
          </Boton>
          <Boton variante='secundario' icono='plus' onClick={onTerminado}>
            Otra alta
          </Boton>
        </div>
      </Panel>
    )
  }

  if (studentId && borrador.cargando) return <EstadoConsulta cargando error={null} />
  if (studentId && borrador.error) return <EstadoConsulta cargando={false} error={borrador.error} onReintentar={borrador.recargar} />

  const pasos: { id: Paso; etiqueta: string }[] = [
    { id: '1', etiqueta: '1. Identificación' },
    { id: '2', etiqueta: '2. Familia y salud' },
    { id: '3', etiqueta: '3. Diagnóstico' },
    { id: '4', etiqueta: '4. Documentos y finalizar' },
  ]

  return (
    <div className='flex flex-col gap-5'>
      {studentId ? (
        <Pestanas opciones={pasos} valor={paso} onCambiar={setPaso} />
      ) : (
        <Aviso tono='info'>Guarda el paso 1 para continuar con los demás.</Aviso>
      )}
      {paso === '1' || !studentId ? (
        <Paso1
          borrador={borrador.datos}
          onGuardado={(draft) => {
            if (!studentId) onCreado(draft.studentId)
            else {
              borrador.setDatos(draft)
              setPaso('2')
            }
          }}
        />
      ) : paso === '2' ? (
        <Paso2 studentId={studentId} onGuardado={() => setPaso('3')} />
      ) : paso === '3' ? (
        <Paso3 studentId={studentId} onGuardado={() => setPaso('4')} />
      ) : (
        <Paso4 studentId={studentId} onFinalizado={setTerminado} />
      )}
    </div>
  )
}

function Paso1({ borrador, onGuardado }: { borrador: ApiEnrollmentDraft | null; onGuardado: (d: ApiEnrollmentDraft) => void }) {
  const catalogos = useConsulta(() => obtenerCatalogos(), [])
  const [matricula, setMatricula] = useState(borrador?.enrollmentNumber ?? '')
  const [nombre, setNombre] = useState(borrador?.firstName ?? '')
  const [apellidos, setApellidos] = useState(borrador?.lastName ?? '')
  const [gradoId, setGradoId] = useState(borrador ? String(borrador.gradeId) : '')
  const [grupoId, setGrupoId] = useState(borrador ? String(borrador.schoolGroupId) : '')
  const [curp, setCurp] = useState(borrador?.curp ?? '')
  const accion = useAccion()

  const grupo = catalogos.datos?.grupos.find((g) => String(g.id) === grupoId)
  const grupos = useMemo(
    () => (catalogos.datos?.grupos ?? []).slice().sort((a, b) => a.letter.localeCompare(b.letter)),
    [catalogos.datos]
  )

  const guardar = async () => {
    const curpLimpia = curp.trim().toUpperCase()
    const faltan = [
      !matricula.trim() && 'enrollmentNumber',
      !nombre.trim() && 'firstName',
      !apellidos.trim() && 'lastName',
      !gradoId && 'gradeId',
      !grupoId && 'schoolGroupId',
    ].filter(Boolean) as string[]
    if (faltan.length) return accion.marcarError('Falta llenar los campos marcados.', faltan)
    if (curpLimpia && !CURP_REGEX.test(curpLimpia)) return accion.marcarError('La CURP no tiene un formato válido.', ['curp'])
    if (!grupo) return accion.marcarError('Selecciona un grupo.', ['schoolGroupId'])
    const cuerpo = {
      enrollmentNumber: matricula.trim(),
      firstName: nombre.trim(),
      lastName: apellidos.trim(),
      gradeId: Number(gradoId),
      schoolGroupId: grupo.id,
      shift: grupo.shift,
      curp: curpLimpia || null,
    }
    const resultado = await accion.ejecutar(() => (borrador ? enrollmentsApi.update(borrador.studentId, cuerpo) : enrollmentsApi.start(cuerpo)))
    if (resultado) onGuardado(resultado)
  }

  return (
    <Panel titulo='Paso 1 · Identificación' descripcion='La matrícula la escribe quien registra.'>
      <EstadoConsulta cargando={catalogos.cargando} error={catalogos.error} onReintentar={catalogos.recargar} />
      <form
        className='grid grid-cols-1 gap-4 md:grid-cols-2'
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void guardar()
        }}
      >
        <CampoTexto etiqueta='Matrícula' requerido value={matricula} error={accion.tieneError('enrollmentNumber')} onChange={(e) => setMatricula(e.target.value)} />
        <CampoTexto
          etiqueta='CURP'
          value={curp}
          maxLength={18}
          error={accion.tieneError('curp')}
          ayuda='Opcional. Solo se revisa el formato y que no esté repetida.'
          onChange={(e) => setCurp(e.target.value.toUpperCase().replace(/\s/g, ''))}
        />
        <CampoTexto etiqueta='Nombre(s)' requerido value={nombre} error={accion.tieneError('firstName')} onChange={(e) => setNombre(e.target.value)} />
        <CampoTexto etiqueta='Apellidos' requerido value={apellidos} error={accion.tieneError('lastName')} onChange={(e) => setApellidos(e.target.value)} />
        <CampoSelect etiqueta='Grado' requerido value={gradoId} error={accion.tieneError('gradeId')} onChange={(e) => setGradoId(e.target.value)}>
          <option value=''>Seleccione</option>
          {(catalogos.datos?.grados ?? []).map((g) => (
            <option key={g.id} value={g.id}>
              {g.gradeNumber}°
            </option>
          ))}
        </CampoSelect>
        <CampoSelect
          etiqueta='Grupo'
          requerido
          value={grupoId}
          error={accion.tieneError('schoolGroupId') || accion.tieneError('shift')}
          ayuda={grupo ? `Turno ${etiquetasTurno[grupo.shift].toLowerCase()}` : 'El turno se toma del grupo.'}
          onChange={(e) => setGrupoId(e.target.value)}
        >
          <option value=''>Seleccione</option>
          {grupos.map((g) => (
            <option key={g.id} value={g.id}>
              {g.letter} · {etiquetasTurno[g.shift]}
            </option>
          ))}
        </CampoSelect>
        <div className='flex flex-col gap-3 md:col-span-2'>
          <Aviso tono='error'>{accion.error}</Aviso>
          <Boton type='submit' icono='save' cargando={accion.enviando} className='w-fit'>
            {borrador ? 'Guardar cambios y continuar' : 'Guardar paso 1'}
          </Boton>
        </div>
      </form>
    </Panel>
  )
}

const tutorVacio: ApiGuardian = { firstName: '', lastName: '', relationship: 'MOTHER', phone: '', email: '', address: '' }

function Paso2({ studentId, onGuardado }: { studentId: number; onGuardado: () => void }) {
  const tutoresPrevios = useConsulta((signal) => studentsApi.guardians(studentId, signal), [studentId])
  const saludPrevia = useConsulta((signal) => studentsApi.health(studentId, signal), [studentId])
  const [tutores, setTutores] = useState<ApiGuardian[]>([{ ...tutorVacio }])
  const [servicio, setServicio] = useState<ApiMedicalService>('NONE')
  const [afiliacion, setAfiliacion] = useState('')
  const [clinica, setClinica] = useState('')
  const [emergencia, setEmergencia] = useState(false)
  const [detalle, setDetalle] = useState('')
  const accion = useAccion()

  useEffect(() => {
    if (tutoresPrevios.datos && tutoresPrevios.datos.length) setTutores(tutoresPrevios.datos.map((t) => ({ ...t, phone: t.phone ?? '', email: t.email ?? '', address: t.address ?? '' })))
  }, [tutoresPrevios.datos])

  useEffect(() => {
    const s = saludPrevia.datos
    if (!s) return
    setServicio(s.medicalService)
    setAfiliacion(s.affiliationNumber ?? '')
    setClinica(s.clinic ?? '')
    setEmergencia(s.emergencyCondition)
    setDetalle(s.emergencyConditionDetails ?? '')
  }, [saludPrevia.datos])

  const actualizar = (i: number, cambio: Partial<ApiGuardian>) => setTutores((prev) => prev.map((t, j) => (j === i ? { ...t, ...cambio } : t)))

  const guardar = async () => {
    const faltan: string[] = []
    tutores.forEach((t, i) => {
      if (!t.firstName.trim()) faltan.push(`[${i}].firstName`)
      if (!t.lastName.trim()) faltan.push(`[${i}].lastName`)
      if (t.phone && !/^\d{10}$/.test(t.phone)) faltan.push(`[${i}].phone`)
    })
    if (!tutores.some((t) => /^\d{10}$/.test(t.phone ?? ''))) faltan.push('[0].phone')
    if (servicio !== 'NONE' && !afiliacion.trim()) faltan.push('affiliationNumber')
    if (emergencia && !detalle.trim()) faltan.push('emergencyConditionDetails')
    if (faltan.length) return accion.marcarError('Revisa los campos marcados. Al menos un tutor debe tener teléfono de 10 dígitos.', faltan)
    const ok = await accion.ejecutar(async () => {
      await studentsApi.replaceGuardians(
        studentId,
        tutores.map((t) => ({
          firstName: t.firstName.trim(),
          lastName: t.lastName.trim(),
          relationship: t.relationship,
          phone: t.phone?.trim() || null,
          email: t.email?.trim() || null,
          address: t.address?.trim() || null,
        }))
      )
      try {
        await studentsApi.saveHealth(studentId, {
          medicalService: servicio,
          affiliationNumber: afiliacion.trim() || null,
          clinic: clinica.trim() || null,
          emergencyCondition: emergencia,
          emergencyConditionDetails: emergencia ? detalle.trim() : null,
        })
      } catch (err) {
        if (err instanceof ApiError) throw new ApiError(`Tutores guardados. Salud: ${err.message}`, err.status, err.code, err.fields)
        throw err
      }
      return true
    })
    if (ok) onGuardado()
  }

  const err = (i: number, campo: string) => accion.tieneError(`[${i}].${campo}`)

  return (
    <div className='flex flex-col gap-5'>
      <Panel
        titulo='Paso 2 · Tutores'
        descripcion='Al menos uno con teléfono de 10 dígitos. Al guardar se reemplaza la lista.'
        acciones={
          <Boton variante='secundario' icono='plus' onClick={() => setTutores((p) => [...p, { ...tutorVacio }])}>
            Agregar tutor
          </Boton>
        }
      >
        <EstadoConsulta cargando={tutoresPrevios.cargando} error={tutoresPrevios.estado === 404 ? null : tutoresPrevios.error} />
        {tutores.map((t, i) => (
          <fieldset key={i} className='grid grid-cols-1 gap-3 rounded-xl border border-[var(--sa-border)] p-3 md:grid-cols-3'>
            <legend className='px-1 text-sm font-extrabold'>Tutor {i + 1}</legend>
            <CampoTexto etiqueta='Nombre(s)' requerido value={t.firstName} error={err(i, 'firstName')} onChange={(e) => actualizar(i, { firstName: e.target.value })} />
            <CampoTexto etiqueta='Apellidos' requerido value={t.lastName} error={err(i, 'lastName')} onChange={(e) => actualizar(i, { lastName: e.target.value })} />
            <CampoSelect etiqueta='Parentesco' requerido value={t.relationship} error={err(i, 'relationship')} onChange={(e) => actualizar(i, { relationship: e.target.value as ApiRelationship })}>
              {(Object.keys(etiquetasParentesco) as ApiRelationship[]).map((r) => (
                <option key={r} value={r}>
                  {etiquetasParentesco[r]}
                </option>
              ))}
            </CampoSelect>
            <CampoTexto etiqueta='Teléfono' inputMode='numeric' maxLength={10} value={t.phone ?? ''} error={err(i, 'phone')} onChange={(e) => actualizar(i, { phone: e.target.value.replace(/\D/g, '') })} />
            <CampoTexto etiqueta='Correo' type='email' value={t.email ?? ''} error={err(i, 'email')} onChange={(e) => actualizar(i, { email: e.target.value })} />
            <CampoTexto etiqueta='Domicilio' value={t.address ?? ''} error={err(i, 'address')} onChange={(e) => actualizar(i, { address: e.target.value })} />
            {tutores.length > 1 ? (
              <Boton variante='peligro' className='w-fit' onClick={() => setTutores((p) => p.filter((_, j) => j !== i))}>
                Quitar tutor
              </Boton>
            ) : null}
          </fieldset>
        ))}
      </Panel>
      <Panel titulo='Paso 2 · Salud'>
        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          <CampoSelect etiqueta='Servicio médico' requerido value={servicio} error={accion.tieneError('medicalService')} onChange={(e) => setServicio(e.target.value as ApiMedicalService)}>
            {(Object.keys(etiquetasServicioMedico) as ApiMedicalService[]).map((s) => (
              <option key={s} value={s}>
                {etiquetasServicioMedico[s]}
              </option>
            ))}
          </CampoSelect>
          <CampoTexto etiqueta='Número de afiliación' requerido={servicio !== 'NONE'} value={afiliacion} error={accion.tieneError('affiliationNumber')} onChange={(e) => setAfiliacion(e.target.value)} />
          <CampoTexto etiqueta='Clínica' value={clinica} error={accion.tieneError('clinic')} onChange={(e) => setClinica(e.target.value)} />
          <div className='flex items-end'>
            <Casilla etiqueta='Tiene una condición de emergencia' checked={emergencia} onChange={setEmergencia} />
          </div>
          {emergencia ? (
            <CampoArea className='md:col-span-2' etiqueta='Detalle de la condición' requerido value={detalle} error={accion.tieneError('emergencyConditionDetails')} onChange={(e) => setDetalle(e.target.value)} />
          ) : null}
        </div>
        <Aviso tono='error'>{accion.error}</Aviso>
        <Boton icono='save' cargando={accion.enviando} onClick={() => void guardar()} className='w-fit'>
          Guardar paso 2 y continuar
        </Boton>
      </Panel>
    </div>
  )
}

function Paso3({ studentId, onGuardado }: { studentId: number; onGuardado: () => void }) {
  const previo = useConsulta((signal) => studentsApi.diagnosis(studentId, signal), [studentId])
  const condiciones = useConsulta(() => obtenerCondiciones(), [])
  const personal = useConsulta(() => obtenerPersonalTecnico(), [])
  const [estado, setEstado] = useState<ApiDiagnosisStatus>('UNDER_EVALUATION')
  const [condicion, setCondicion] = useState('')
  const [especialista, setEspecialista] = useState('')
  const [barreras, setBarreras] = useState('')
  const [notas, setNotas] = useState('')
  const [asignado, setAsignado] = useState('')
  const accion = useAccion()

  useEffect(() => {
    const d = previo.datos
    if (!d) return
    setEstado(d.status)
    setCondicion(d.mainConditionId ? String(d.mainConditionId) : '')
    setEspecialista(d.issuingSpecialist ?? '')
    setBarreras(d.learningBarriers ?? '')
    setNotas(d.attentionNotes ?? '')
    setAsignado(d.assignedStaffId ? String(d.assignedStaffId) : '')
  }, [previo.datos])

  const guardar = async () => {
    if (estado === 'OFFICIAL_DIAGNOSIS' && !especialista.trim()) return accion.marcarError('Con diagnóstico oficial hace falta el especialista que lo emite.', ['issuingSpecialist'])
    const ok = await accion.ejecutar(() =>
      studentsApi.saveDiagnosis(studentId, {
        status: estado,
        mainConditionId: condicion ? Number(condicion) : null,
        issuingSpecialist: especialista.trim() || null,
        learningBarriers: barreras.trim() || null,
        attentionNotes: notas.trim() || null,
        assignedStaffId: asignado ? Number(asignado) : null,
      })
    )
    if (ok) onGuardado()
  }

  return (
    <Panel titulo='Paso 3 · Diagnóstico y BAP'>
      <EstadoConsulta cargando={previo.cargando} error={previo.estado === 404 ? null : previo.error} />
      <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
        <CampoSelect etiqueta='Estado del diagnóstico' requerido value={estado} error={accion.tieneError('status')} onChange={(e) => setEstado(e.target.value as ApiDiagnosisStatus)}>
          {(Object.keys(etiquetasEstadoDiagnostico) as ApiDiagnosisStatus[]).map((s) => (
            <option key={s} value={s}>
              {etiquetasEstadoDiagnostico[s]}
            </option>
          ))}
        </CampoSelect>
        <CampoSelect etiqueta='Condición principal' value={condicion} error={accion.tieneError('mainConditionId')} onChange={(e) => setCondicion(e.target.value)}>
          <option value=''>Sin condición</option>
          {(condiciones.datos ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </CampoSelect>
        <CampoTexto etiqueta='Especialista que emite' requerido={estado === 'OFFICIAL_DIAGNOSIS'} value={especialista} error={accion.tieneError('issuingSpecialist')} onChange={(e) => setEspecialista(e.target.value)} />
        <CampoSelect etiqueta='Personal asignado' value={asignado} error={accion.tieneError('assignedStaffId')} onChange={(e) => setAsignado(e.target.value)}>
          <option value=''>Sin asignar</option>
          {(personal.datos ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {`${p.firstName} ${p.lastName} · ${p.jobTitle}`}
            </option>
          ))}
        </CampoSelect>
        <CampoArea etiqueta='Barreras para el aprendizaje (BAP)' value={barreras} error={accion.tieneError('learningBarriers')} onChange={(e) => setBarreras(e.target.value)} />
        <CampoArea etiqueta='Notas de atención' value={notas} error={accion.tieneError('attentionNotes')} onChange={(e) => setNotas(e.target.value)} />
      </div>
      <Aviso tono='error'>{accion.error}</Aviso>
      <Boton icono='save' cargando={accion.enviando} onClick={() => void guardar()} className='w-fit'>
        Guardar paso 3 y continuar
      </Boton>
    </Panel>
  )
}

function Paso4({ studentId, onFinalizado }: { studentId: number; onFinalizado: (mensaje: string) => void }) {
  const estado = useConsulta((signal) => enrollmentsApi.get(studentId, signal), [studentId])
  const accion = useAccion()
  const faltantes = estado.datos?.missingRequirements ?? []

  const finalizar = async () => {
    const resultado = await accion.ejecutar(() => enrollmentsApi.complete(studentId))
    if (resultado) onFinalizado(`El alumno con matrícula ${resultado.enrollmentNumber} quedó activo.`)
    else estado.recargar()
  }

  return (
    <div className='flex flex-col gap-5'>
      <ChecklistIngreso studentId={studentId} />
      <Panel titulo='Finalizar alta'>
        <EstadoConsulta cargando={estado.cargando} error={estado.error} onReintentar={estado.recargar} />
        {faltantes.length ? (
          <Aviso tono='alerta'>Falta capturar: {faltantes.map((r) => etiquetasRequisitoAlta[r]).join(', ')}.</Aviso>
        ) : estado.datos ? (
          <Aviso tono='exito'>Todos los pasos están capturados.</Aviso>
        ) : null}
        <Aviso tono='error'>{accion.error}</Aviso>
        <Boton icono='circle-check' cargando={accion.enviando} onClick={() => void finalizar()} className='w-fit'>
          Finalizar alta
        </Boton>
      </Panel>
    </div>
  )
}
