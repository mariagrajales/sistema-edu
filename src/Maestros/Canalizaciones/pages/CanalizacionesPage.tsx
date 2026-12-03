import { useMemo, useState } from 'react'
import { CanalizacionesForm, type CanalizacionBorrador, type CanalizacionEnvio } from '../organisms/CanalizacionesForm'
import { getSession } from '../../../Login/services/authService'
import {
  referralDraftsApi,
  referralsApi,
  type ApiManifestation,
  type ApiPriority,
  type ApiReferral,
  type ApiReferralDraft,
  type ApiReferralDraftRequest,
} from '../../../utils/services/sigeanApi'
import { etiquetasEstadoCanalizacion, etiquetasPrioridad } from '../../../utils/services/etiquetas'
import { formatearFecha, formatearFechaHora, hoyIso } from '../../../utils/services/formato'
import { useCicloEscolar } from '../../../utils/services/cicloEscolar'
import { useAccion, useConsulta } from '../../../utils/ui/useConsulta'
import { Aviso, Boton, EstadoConsulta, Insignia, Panel, Pestanas, Tabla } from '../../../utils/ui/componentes'
import { useAlumnos } from '../../../utils/ui/SelectorAlumno'
import { etiquetaAlumno } from '../../../utils/services/catalogosApi'
import type { ManifestacionId, PrioridadId } from '../types'

const manifestacionesApi: Record<ManifestacionId, ApiManifestation> = {
  desregulacion: 'SENSORY_DYSREGULATION',
  consignas: 'DIFFICULTY_FOLLOWING_INSTRUCTIONS',
  aislamiento: 'SOCIAL_ISOLATION',
  'lectura-calculo': 'READING_OR_MATH_DIFFICULTY',
}

const manifestacionesFront = Object.fromEntries(Object.entries(manifestacionesApi).map(([k, v]) => [v, k])) as Record<ApiManifestation, ManifestacionId>

const prioridadesApi: Record<Exclude<PrioridadId, null>, ApiPriority> = {
  ordinaria: 'ORDINARY',
  prioritaria: 'EXPEDITED',
  urgente: 'URGENT',
}

const prioridadesFront = Object.fromEntries(Object.entries(prioridadesApi).map(([k, v]) => [v, k])) as Record<ApiPriority, Exclude<PrioridadId, null>>

type Vista = 'nueva' | 'borradores' | 'enviadas'

function aBorradorFront(d: ApiReferralDraft): CanalizacionBorrador {
  return {
    alumnoId: d.studentId,
    asignatura: d.teacherSubject ?? '',
    afectaAprendizaje: d.affectsAcademicPerformance,
    manifestaciones: (d.manifestations ?? []).map((m) => manifestacionesFront[m]).filter(Boolean),
    descripcion: d.situationDescription ?? '',
    motivo: d.reasonForReferral ?? '',
    prioridad: d.priority ? prioridadesFront[d.priority] : null,
  }
}

export function CanalizacionesPage() {
  const session = getSession()
  const esPrefecto = session?.user.role === 'PREFECT'
  const { alumnos } = useAlumnos()
  const { seleccionado: ciclo } = useCicloEscolar()
  const [vista, setVista] = useState<Vista>('nueva')
  const [borradorId, setBorradorId] = useState<number | null>(null)
  const [inicial, setInicial] = useState<CanalizacionBorrador | null>(null)
  const [formKey, setFormKey] = useState(0)
  const [folio, setFolio] = useState<string | null>(null)
  const envio = useAccion()
  const guardado = useAccion()

  const borradores = useConsulta((signal) => referralDraftsApi.list(signal), [formKey])
  const enviadas = useConsulta((signal) => referralsApi.list({ schoolYear: ciclo }, signal), [ciclo, formKey])

  const opciones = useMemo(() => alumnos.map((alumno) => ({ id: alumno.api.id, etiqueta: etiquetaAlumno(alumno) })), [alumnos])
  const nombreAlumno = (id: number) => alumnos.find((a) => a.api.id === id)?.nombreCompleto ?? `Alumno #${id}`

  const comunes = () => ({
    informationSource: esPrefecto ? ('PREFECT' as const) : ('TEACHER' as const),
    evaluatorName: session?.user.fullName ?? '',
    referralDate: hoyIso(),
  })

  const aCuerpoBorrador = (datos: CanalizacionBorrador): ApiReferralDraftRequest => ({
    studentId: datos.alumnoId as number,
    ...comunes(),
    teacherSubject: datos.asignatura || null,
    affectsAcademicPerformance: datos.afectaAprendizaje,
    situationDescription: datos.descripcion || null,
    reasonForReferral: datos.motivo || null,
    priority: datos.prioridad ? prioridadesApi[datos.prioridad] : null,
    manifestations: datos.manifestaciones.map((id) => manifestacionesApi[id]),
  })

  const reiniciar = () => {
    setBorradorId(null)
    setInicial(null)
    setFormKey((v) => v + 1)
  }

  const handleEnviar = async (datos: CanalizacionEnvio) => {
    setFolio(null)
    guardado.limpiar()
    const cuerpo = aCuerpoBorrador({ ...datos, afectaAprendizaje: datos.afectaAprendizaje })
    const resultado = await envio.ejecutar(async () => {
      if (borradorId) {
        await referralDraftsApi.update(borradorId, cuerpo)
        const enviado = await referralDraftsApi.submit(borradorId)
        return enviado.folio ?? String(enviado.id)
      }
      const creada = await referralsApi.create({
        ...comunes(),
        studentId: datos.alumnoId,
        teacherSubject: datos.asignatura || null,
        affectsAcademicPerformance: datos.afectaAprendizaje,
        situationDescription: datos.descripcion || null,
        reasonForReferral: datos.motivo || null,
        priority: datos.prioridad ? prioridadesApi[datos.prioridad] : null,
        manifestations: datos.manifestaciones.map((id) => manifestacionesApi[id]),
      })
      return creada.folio ?? String(creada.id)
    })
    if (resultado) {
      setFolio(resultado)
      reiniciar()
    }
  }

  const handleGuardar = async (datos: CanalizacionBorrador) => {
    envio.limpiar()
    const cuerpo = aCuerpoBorrador(datos)
    const resultado = await guardado.ejecutar(
      () => (borradorId ? referralDraftsApi.update(borradorId, cuerpo) : referralDraftsApi.create(cuerpo)),
      'Borrador guardado.'
    )
    if (resultado) {
      setBorradorId(resultado.id)
      borradores.recargar()
    }
  }

  const retomar = (d: ApiReferralDraft) => {
    envio.limpiar()
    guardado.limpiar()
    setFolio(null)
    setBorradorId(d.id)
    setInicial(aBorradorFront(d))
    setFormKey((v) => v + 1)
    setVista('nueva')
  }

  const descartar = async (d: ApiReferralDraft) => {
    if (!window.confirm('¿Descartar este borrador?')) return
    const ok = await guardado.ejecutar(() => referralDraftsApi.discard(d.id).then(() => true), 'Borrador descartado.')
    if (ok) {
      if (borradorId === d.id) reiniciar()
      borradores.recargar()
    }
  }

  return (
    <div className='mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-[15px] py-5'>
      <Pestanas<Vista>
        opciones={[
          { id: 'nueva', etiqueta: borradorId ? 'Borrador en edición' : 'Nueva canalización' },
          { id: 'borradores', etiqueta: `Mis borradores${borradores.datos ? ` (${borradores.datos.length})` : ''}` },
          { id: 'enviadas', etiqueta: 'Canalizaciones enviadas' },
        ]}
        valor={vista}
        onCambiar={setVista}
      />
      {folio ? <Aviso tono='exito'>Canalización enviada correctamente. Folio: {folio}</Aviso> : null}
      <Aviso tono='exito'>{guardado.exito}</Aviso>
      <Aviso tono='error'>{guardado.error}</Aviso>
      {vista === 'nueva' ? (
        <>
          {borradorId ? (
            <Aviso tono='info'>
              Editando borrador #{borradorId}.{' '}
              <button type='button' className='font-bold underline' onClick={reiniciar}>
                Empezar una nueva
              </button>
            </Aviso>
          ) : null}
          <CanalizacionesForm
            key={formKey}
            alumnos={opciones}
            inicial={inicial}
            enviando={envio.enviando}
            guardando={guardado.enviando}
            errorEnvio={envio.error}
            camposError={[...envio.campos, ...guardado.campos]}
            onEnviar={(datos) => void handleEnviar(datos)}
            onGuardarBorrador={(datos) => void handleGuardar(datos)}
            onCancelar={() => (window.location.hash = esPrefecto ? '#prefectura' : '#maestros')}
          />
        </>
      ) : vista === 'borradores' ? (
        <Panel titulo='Mis borradores'>
          <EstadoConsulta cargando={borradores.cargando} error={borradores.error} onReintentar={borradores.recargar} />
          {!borradores.cargando && !borradores.error ? (
            <Tabla
              columnas={[
                { titulo: 'Alumno', celda: (d: ApiReferralDraft) => <span className='font-bold'>{nombreAlumno(d.studentId)}</span> },
                { titulo: 'Asignatura', celda: (d: ApiReferralDraft) => d.teacherSubject ?? '—' },
                { titulo: 'Actualizado', celda: (d: ApiReferralDraft) => formatearFechaHora(d.updatedAt ?? d.createdAt) },
                {
                  titulo: '',
                  celda: (d: ApiReferralDraft) => (
                    <div className='flex flex-wrap gap-2'>
                      <Boton variante='secundario' onClick={() => retomar(d)}>
                        Retomar
                      </Boton>
                      <Boton variante='peligro' disabled={guardado.enviando} onClick={() => void descartar(d)}>
                        Descartar
                      </Boton>
                    </div>
                  ),
                },
              ]}
              filas={borradores.datos ?? []}
              clave={(d) => d.id}
              vacio='No tienes borradores.'
            />
          ) : null}
        </Panel>
      ) : (
        <Panel titulo='Canalizaciones enviadas' descripcion={ciclo ? `Ciclo ${ciclo}` : undefined}>
          <EstadoConsulta cargando={enviadas.cargando} error={enviadas.error} onReintentar={enviadas.recargar} />
          {!enviadas.cargando && !enviadas.error ? (
            <Tabla
              columnas={[
                { titulo: 'Folio', celda: (r: ApiReferral) => r.folio ?? '—' },
                { titulo: 'Fecha', celda: (r: ApiReferral) => formatearFecha(r.referralDate) },
                { titulo: 'Alumno', celda: (r: ApiReferral) => nombreAlumno(r.studentId) },
                { titulo: 'Prioridad', celda: (r: ApiReferral) => (r.priority ? etiquetasPrioridad[r.priority] : '—') },
                { titulo: 'Motivo', celda: (r: ApiReferral) => r.reasonForReferral ?? <span className='text-[var(--sa-muted)]'>Confidencial</span> },
                {
                  titulo: 'Estado',
                  celda: (r: ApiReferral) => <Insignia tono={r.status === 'RECEIVED' ? 'verde' : 'ambar'}>{etiquetasEstadoCanalizacion[r.status]}</Insignia>,
                },
              ]}
              filas={(enviadas.datos ?? []).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt))}
              clave={(r) => r.id}
              vacio='No hay canalizaciones en este ciclo.'
            />
          ) : null}
        </Panel>
      )}
    </div>
  )
}
