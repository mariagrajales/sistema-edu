import { useEffect, useState } from 'react'
import { PaginaRol } from '../../Portal/shared/templates/PaginaRol'
import { assessmentsApi, type ApiAssessment } from '../../utils/services/sigeanApi'
import { guardarArchivo } from '../../utils/services/apiClient'
import { etiquetasEstadoValoracion } from '../../utils/services/etiquetas'
import { formatearFechaHora } from '../../utils/services/formato'
import { useAccion, useConsulta } from '../../utils/ui/useConsulta'
import { useAlumnoHash } from '../../utils/ui/hash'
import { Aviso, Boton, CampoArea, Dato, Encabezado, EstadoConsulta, Insignia, Panel, Pestanas, Tabla } from '../../utils/ui/componentes'
import { SelectorAlumno } from '../../utils/ui/SelectorAlumno'
import { DiagnosticoAlumno } from '../../ServiciosAcademicos/Expediente/pages/ExpedienteAdministrativoPage'

const PASOS = [
  { id: '1', etiqueta: '1. Diagnóstico y barreras' },
  { id: '2', etiqueta: '2. Fortalezas' },
  { id: '3', etiqueta: '3. Protocolo de crisis' },
  { id: '4', etiqueta: '4. Acuerdos y dictamen' },
] as const

type PasoId = (typeof PASOS)[number]['id']

export function ValoracionPage() {
  const [alumnoId, setAlumnoId] = useAlumnoHash()
  return (
    <PaginaRol roleKey='psicologia' vista='VALORACIÓN Y DICTAMEN' activeKey='expedientes'>
      <Encabezado titulo='Valoración psicológica y dictamen' icono='file-signature' descripcion='Un alumno solo puede tener una valoración en borrador. Al emitir el dictamen ya no se edita.' />
      <Panel titulo='Alumno'>
        <SelectorAlumno valor={alumnoId} onCambiar={(id) => setAlumnoId(id)} />
      </Panel>
      {alumnoId ? <ValoracionesAlumno key={alumnoId} studentId={alumnoId} /> : null}
    </PaginaRol>
  )
}

function ValoracionesAlumno({ studentId }: { studentId: number }) {
  const lista = useConsulta((signal) => assessmentsApi.listByStudent(studentId, signal), [studentId])
  const [abierta, setAbierta] = useState<number | null>(null)
  const iniciar = useAccion()

  useEffect(() => {
    if (abierta === null && lista.datos) {
      const borrador = lista.datos.find((a) => a.status === 'DRAFT')
      if (borrador) setAbierta(borrador.id)
    }
  }, [lista.datos, abierta])

  const nueva = async () => {
    const creada = await iniciar.ejecutar(() => assessmentsApi.start(studentId))
    if (creada) {
      setAbierta(creada.id)
      lista.recargar()
    }
  }

  return (
    <>
      <DiagnosticoAlumno studentId={studentId} />
      <Panel
        titulo='Valoraciones del alumno'
        acciones={
          <Boton icono='plus' cargando={iniciar.enviando} onClick={() => void nueva()}>
            Iniciar valoración
          </Boton>
        }
      >
        <Aviso tono='error'>{iniciar.error}</Aviso>
        <EstadoConsulta cargando={lista.cargando} error={lista.error} onReintentar={lista.recargar} />
        {!lista.cargando && !lista.error ? (
          <Tabla
            columnas={[
              { titulo: 'Inicio', celda: (a: ApiAssessment) => formatearFechaHora(a.createdAt) },
              { titulo: 'Paso', celda: (a: ApiAssessment) => a.currentStep },
              { titulo: 'Estado', celda: (a: ApiAssessment) => <Insignia tono={a.status === 'APPROVED' ? 'verde' : 'ambar'}>{etiquetasEstadoValoracion[a.status]}</Insignia> },
              { titulo: 'Aprobada', celda: (a: ApiAssessment) => formatearFechaHora(a.approvedAt) },
            ]}
            filas={(lista.datos ?? []).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt))}
            clave={(a) => a.id}
            seleccionada={abierta}
            onSeleccionar={(a) => setAbierta(a.id)}
            vacio='Sin valoraciones.'
          />
        ) : null}
      </Panel>
      {abierta ? <EditorValoracion key={abierta} id={abierta} onCambio={lista.recargar} /> : null}
    </>
  )
}

function EditorValoracion({ id, onCambio }: { id: number; onCambio: () => void }) {
  const valoracion = useConsulta((signal) => assessmentsApi.get(id, signal), [id])
  const [paso, setPaso] = useState<PasoId>('1')
  const [campos, setCampos] = useState({ clinicalSummary: '', learningBarriers: '', strengths: '', crisisProtocol: '', agreements: '' })
  const [conclusiones, setConclusiones] = useState('')
  const guardado = useAccion()
  const dictamen = useAccion()

  useEffect(() => {
    const v = valoracion.datos
    if (!v) return
    setCampos({
      clinicalSummary: v.clinicalSummary ?? '',
      learningBarriers: v.learningBarriers ?? '',
      strengths: v.strengths ?? '',
      crisisProtocol: v.crisisProtocol ?? '',
      agreements: v.agreements ?? '',
    })
    setPaso(String(Math.min(4, Math.max(1, v.currentStep))) as PasoId)
  }, [valoracion.datos?.id])

  if (!valoracion.datos) return <EstadoConsulta cargando={valoracion.cargando} error={valoracion.error} onReintentar={valoracion.recargar} />
  const v = valoracion.datos
  const soloLectura = v.status === 'APPROVED'
  const cambiar = (clave: keyof typeof campos) => (e: { target: { value: string } }) => setCampos((c) => ({ ...c, [clave]: e.target.value }))

  const guardar = async (siguiente?: PasoId) => {
    const pasoGuardar = Number(siguiente ?? paso)
    const resultado = await guardado.ejecutar(
      () =>
        assessmentsApi.save(id, {
          currentStep: Math.max(pasoGuardar, Number(paso)),
          ...Object.fromEntries(Object.entries(campos).map(([k, val]) => [k, val.trim() || null])),
        }),
      'Avance guardado.'
    )
    if (resultado) {
      valoracion.setDatos(resultado)
      if (siguiente) setPaso(siguiente)
      onCambio()
    }
  }

  const emitir = async () => {
    if (!conclusiones.trim()) return dictamen.marcarError('Escribe las conclusiones del dictamen.', ['conclusions'])
    if (!window.confirm('Al aprobar y emitir el dictamen la valoración ya no se podrá editar. ¿Continuar?')) return
    const ok = await dictamen.ejecutar(async () => {
      await assessmentsApi.save(id, {
        currentStep: 4,
        ...Object.fromEntries(Object.entries(campos).map(([k, val]) => [k, val.trim() || null])),
      })
      return assessmentsApi.issueReport(id, conclusiones.trim())
    }, 'Dictamen emitido.')
    if (ok) {
      valoracion.recargar()
      onCambio()
    }
  }

  return (
    <div className='flex flex-col gap-5'>
      <Pestanas opciones={PASOS.map((p) => ({ ...p }))} valor={paso} onCambiar={setPaso} />
      <Panel titulo={PASOS.find((p) => p.id === paso)?.etiqueta} descripcion={soloLectura ? 'Valoración aprobada: solo lectura.' : `Actualizada ${formatearFechaHora(v.updatedAt ?? v.createdAt)}`}>
        {paso === '1' ? (
          <>
            <CampoArea etiqueta='Resumen clínico' rows={6} disabled={soloLectura} value={campos.clinicalSummary} error={guardado.tieneError('clinicalSummary')} onChange={cambiar('clinicalSummary')} />
            <CampoArea etiqueta='Barreras para el aprendizaje y la participación (BAP)' rows={6} disabled={soloLectura} value={campos.learningBarriers} error={guardado.tieneError('learningBarriers')} onChange={cambiar('learningBarriers')} />
          </>
        ) : paso === '2' ? (
          <CampoArea etiqueta='Fortalezas y perfil' rows={8} disabled={soloLectura} value={campos.strengths} error={guardado.tieneError('strengths')} onChange={cambiar('strengths')} />
        ) : paso === '3' ? (
          <CampoArea etiqueta='Protocolo de crisis' rows={8} disabled={soloLectura} value={campos.crisisProtocol} error={guardado.tieneError('crisisProtocol')} onChange={cambiar('crisisProtocol')} />
        ) : (
          <CampoArea etiqueta='Acuerdos' rows={6} disabled={soloLectura} value={campos.agreements} error={guardado.tieneError('agreements')} onChange={cambiar('agreements')} />
        )}
        <Aviso tono='error'>{guardado.error}</Aviso>
        <Aviso tono='exito'>{guardado.exito}</Aviso>
        {!soloLectura ? (
          <div className='flex flex-wrap gap-2'>
            <Boton icono='save' variante='secundario' cargando={guardado.enviando} onClick={() => void guardar()}>
              Guardar avance
            </Boton>
            {paso !== '4' ? (
              <Boton icono='arrow-right' disabled={guardado.enviando} onClick={() => void guardar(String(Number(paso) + 1) as PasoId)}>
                Guardar y continuar
              </Boton>
            ) : null}
          </div>
        ) : null}
      </Panel>
      {paso === '4' ? soloLectura ? <Dictamen id={id} /> : (
        <Panel titulo='Aprobar y emitir dictamen'>
          <CampoArea etiqueta='Conclusiones' requerido rows={6} value={conclusiones} error={dictamen.tieneError('conclusions')} onChange={(e) => setConclusiones(e.target.value)} />
          <Aviso tono='error'>{dictamen.error}</Aviso>
          <Boton icono='stamp' cargando={dictamen.enviando} onClick={() => void emitir()} className='w-fit'>
            Aprobar y emitir dictamen
          </Boton>
        </Panel>
      ) : null}
    </div>
  )
}

function Dictamen({ id }: { id: number }) {
  const reporte = useConsulta((signal) => assessmentsApi.report(id, signal), [id])
  const descarga = useAccion()
  const pdf = async () => {
    const archivo = await descarga.ejecutar(() => assessmentsApi.reportDocument(id))
    if (archivo) guardarArchivo(archivo, `dictamen-${reporte.datos?.folio ?? id}.pdf`)
  }
  return (
    <Panel titulo='Dictamen'>
      <EstadoConsulta cargando={reporte.cargando} error={reporte.error} onReintentar={reporte.recargar} />
      {reporte.datos ? (
        <>
          <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
            <Dato etiqueta='Folio'>{reporte.datos.folio}</Dato>
            <Dato etiqueta='Emitido'>{formatearFechaHora(reporte.datos.issuedAt)}</Dato>
          </div>
          <Dato etiqueta='Conclusiones'>
            <span className='whitespace-pre-line'>{reporte.datos.conclusions}</span>
          </Dato>
          <Aviso tono='error'>{descarga.error}</Aviso>
          <Boton icono='download' cargando={descarga.enviando} onClick={() => void pdf()} className='w-fit'>
            Descargar dictamen en PDF
          </Boton>
        </>
      ) : null}
    </Panel>
  )
}
