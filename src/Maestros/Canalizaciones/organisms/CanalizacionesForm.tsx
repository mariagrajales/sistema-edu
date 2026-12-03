import { useState } from 'react'
import { Icon } from '../../../utils/atoms/Icon'
import { canalizacionContent, manifestaciones as manifestacionesIniciales, prioridades } from '../constants/canalizacion'
import { StepCard } from '../molecules/StepCard'
import { RadioOption } from '../molecules/RadioOption'
import { CheckboxCard } from '../molecules/CheckboxCard'
import { ActionCard } from '../atoms/ActionCard'
import type { AfectaAprendizaje, CanalizacionStep, Manifestacion, PrioridadId } from '../types'

export interface CanalizacionEnvio {
  alumnoId: number
  asignatura: string
  afectaAprendizaje: boolean
  manifestaciones: Manifestacion['id'][]
  descripcion: string
  motivo: string
  prioridad: PrioridadId
}

export interface CanalizacionBorrador {
  alumnoId: number | null
  asignatura: string
  afectaAprendizaje: boolean | null
  manifestaciones: Manifestacion['id'][]
  descripcion: string
  motivo: string
  prioridad: PrioridadId
}

export interface AlumnoOpcion {
  id: number
  etiqueta: string
}

interface CanalizacionesFormProps {
  alumnos?: AlumnoOpcion[]
  enviando?: boolean
  errorEnvio?: string | null
  onEnviar?: (datos: CanalizacionEnvio) => void
  onGuardarBorrador?: (datos: CanalizacionBorrador) => void
  onCancelar?: () => void
  inicial?: CanalizacionBorrador | null
  guardando?: boolean
  camposError?: string[]
}

export function CanalizacionesForm({
  alumnos = [],
  enviando = false,
  errorEnvio = null,
  onEnviar,
  onGuardarBorrador,
  onCancelar,
  inicial = null,
  guardando = false,
  camposError = [],
}: CanalizacionesFormProps) {
  const [step, setStep] = useState<CanalizacionStep>('paso1')
  const [alumnoId, setAlumnoId] = useState(inicial?.alumnoId ? String(inicial.alumnoId) : '')
  const [asignatura, setAsignatura] = useState(inicial?.asignatura ?? '')
  const [afecta, setAfecta] = useState<AfectaAprendizaje>(
    inicial?.afectaAprendizaje === true ? 'si' : inicial?.afectaAprendizaje === false ? 'no' : null
  )
  const [manifestaciones, setManifestaciones] = useState<Manifestacion[]>(() =>
    manifestacionesIniciales.map((m) => ({ ...m, checked: inicial ? inicial.manifestaciones.includes(m.id) : m.checked }))
  )
  const [descripcion, setDescripcion] = useState(inicial?.descripcion ?? '')
  const [motivo, setMotivo] = useState(inicial?.motivo ?? '')
  const [prioridad, setPrioridad] = useState<PrioridadId>(inicial?.prioridad ?? null)
  const [errores, setErrores] = useState<string[]>([])
  const conError = (campo: string) => camposError.includes(campo)
  const marcoError = (campo: string) => (conError(campo) ? ' ring-2 ring-[#C62828] border-[#C62828]' : '')

  const datosBorrador = (): CanalizacionBorrador => ({
    alumnoId: alumnoId ? Number(alumnoId) : null,
    asignatura: asignatura.trim(),
    afectaAprendizaje: afecta === null ? null : afecta === 'si',
    manifestaciones: manifestaciones.filter((m) => m.checked).map((m) => m.id),
    descripcion: descripcion.trim(),
    motivo: motivo.trim(),
    prioridad,
  })

  const { header, pasos, seccion1, seccion2, acciones, avisoPrivacidad } = canalizacionContent

  const handleToggleManifestacion = (index: number, checked: boolean) => {
    setManifestaciones((prev) =>
      prev.map((m, i) => (i === index ? { ...m, checked } : m)),
    )
  }

  const handleEnviar = () => {
    const nuevosErrores: string[] = []
    if (!alumnoId) {
      nuevosErrores.push('Debe seleccionar al alumno.')
    }
    if (afecta === null) {
      nuevosErrores.push('Indique si la situación afecta el aprendizaje.')
    }
    if (afecta === 'si' && descripcion.trim().length === 0) {
      nuevosErrores.push('La descripción de la situación observada es obligatoria.')
    }
    if (afecta === 'si' && motivo.trim().length === 0) {
      nuevosErrores.push('El motivo de la canalización es obligatorio.')
    }
    if (afecta === 'si' && prioridad === null) {
      nuevosErrores.push('Debe seleccionar un nivel de prioridad.')
    }
    setErrores(nuevosErrores)
    if (nuevosErrores.length === 0) {
      const datos: CanalizacionEnvio = {
        alumnoId: Number(alumnoId),
        asignatura: asignatura.trim(),
        afectaAprendizaje: afecta === 'si',
        manifestaciones: manifestaciones.filter((m) => m.checked).map((m) => m.id),
        descripcion: descripcion.trim(),
        motivo: motivo.trim(),
        prioridad,
      }
      if (prioridad === 'urgente') {
        if (window.confirm('¿Está seguro de enviar como Urgente Inmediata? Esta acción notifica de inmediato a Dirección y SEE.')) {
          onEnviar?.(datos)
        }
        return
      }
      onEnviar?.(datos)
    }
  }



  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-2xl bg-[var(--sa-field)] p-7 md:p-8">
        <div className="flex flex-col gap-3">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--sa-pill)] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--color-forest)] shadow-[var(--shadow-sm)]">
            <Icon name={header.icon} size={14} color="currentColor" />
            {header.etiqueta}
          </span>
          <h1 className="text-2xl font-extrabold md:text-[28px] md:leading-tight">
            {header.titulo}
          </h1>
          <p className="text-base text-[var(--sa-muted)] md:text-[15px]">
            {header.descripcion}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <StepCard
          activo={step === 'paso1'}
          numero={pasos.paso1.numero}
          etiqueta={pasos.paso1.etiqueta}
          titulo={pasos.paso1.titulo}
          onClick={() => setStep('paso1')}
        />
        <StepCard
          activo={step === 'paso2'}
          numero={pasos.paso2.numero}
          etiqueta={pasos.paso2.etiqueta}
          titulo={pasos.paso2.titulo}
            onClick={() => setStep('paso2')}
        />
      </section>

      {(
        <>
          <section className="rounded-2xl bg-[var(--sa-card)] p-7 shadow-[var(--shadow-sm)] md:p-8">
            <div className="flex items-center gap-3">
              <Icon name={seccion1.icon} size={20} color="var(--color-forest)" />
              <h2 className="text-lg font-extrabold md:text-xl">{seccion1.titulo}</h2>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-base font-bold">{seccion1.alumnoLabel}</label>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sa-field)] px-2.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--sa-muted)]">
                    {seccion1.alumnoTag}
                  </span>
                </div>
 <div className={"flex min-h-[52px] items-center gap-2 rounded-xl border border-[var(--sa-input-border)] bg-[var(--sa-card)] px-3 shadow-[var(--shadow-sm)]" + marcoError('studentId')}>
                  <Icon name="users" size={18} color="var(--sa-accent)" />
                  <select
                    aria-label={seccion1.alumnoLabel}
                    value={alumnoId}
                    onChange={(e) => setAlumnoId(e.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-base focus-visible:outline-none"
                  >
                    <option value="">{alumnos.length ? 'Seleccione al alumno…' : 'Sin alumnos asignados'}</option>
                    {alumnos.map((alumno) => (
                      <option key={alumno.id} value={alumno.id}>
                        {alumno.etiqueta}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-base font-bold">{seccion1.asignaturaLabel}</label>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sa-field)] px-2.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--sa-muted)]">
                    {seccion1.asignaturaTag}
                  </span>
                </div>
                <div className={"flex min-h-[52px] items-center gap-2 rounded-xl border border-[var(--sa-input-border)] bg-[var(--sa-card)] px-3 shadow-[var(--shadow-sm)]" + marcoError('teacherSubject')}>
                  <Icon name="book-open" size={18} color="var(--sa-accent)" />
                  <input
                    aria-label={seccion1.asignaturaLabel}
                    value={asignatura}
                    onChange={(e) => setAsignatura(e.target.value)}
                    placeholder={seccion1.asignaturaValue}
                    maxLength={100}
                    className="min-w-0 flex-1 bg-transparent text-base focus-visible:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-[var(--sa-sky)] p-4">
              <div className="flex gap-3">
                <Icon name={seccion1.info.icon} size={18} color="var(--sa-steel)" />
                <div>
                  <h4 className="text-base font-bold">{seccion1.info.titulo}</h4>
                  <p className="mt-1 text-[13px] leading-snug text-[var(--sa-muted)]">
                    {seccion1.info.texto}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl bg-[var(--sa-card)] p-7 shadow-[var(--shadow-sm)] md:p-8">
            <div className="flex items-center gap-3">
              <Icon name={seccion2.icon} size={20} color="var(--color-forest)" />
              <h2 className="text-lg font-extrabold md:text-xl">{seccion2.titulo}</h2>
            </div>

            <fieldset className="mt-6">
              <legend className="text-base font-bold">
                {seccion2.preguntaAfecta} <span className="text-[#C62828]">*</span>
              </legend>
              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                <RadioOption
                  id="afecta-si"
                  name="afecta"
                  label={seccion2.siLabel}
                  checked={afecta === 'si'}
                  onSelect={() => setAfecta('si')}
                  selectedClass="border-[var(--color-forest)] bg-[var(--sa-menta)]"
                  unselectedClass="border-[var(--sa-border)] bg-[var(--sa-field)]"
                />
                <RadioOption
                  id="afecta-no"
                  name="afecta"
                  label={seccion2.noLabel}
                  checked={afecta === 'no'}
                  onSelect={() => setAfecta('no')}
                  selectedClass="border-[var(--sa-border)] bg-[var(--sa-menta)]"
                  unselectedClass="border-[var(--sa-border)] bg-[var(--sa-field)]"
                />
              </div>
            </fieldset>

            <div className="mt-6">
              <h3 className="text-base font-bold">{seccion2.manifestacionesTitulo}</h3>
              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                {manifestaciones.map((m, i) => (
                  <CheckboxCard
                    key={m.id}
                    icon={m.icon as any}
                    label={m.label}
                    checked={m.checked}
                    onChange={(c) => handleToggleManifestacion(i, c)}
                  />
                ))}
              </div>
            </div>

            <div className="mt-6">
              <label htmlFor="descripcion" className="text-base font-bold">
                {seccion2.descripcionLabel} {afecta === 'si' ? <span className="text-[#C62828]">*</span> : null}
              </label>
              <textarea
                id="descripcion"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                className={"mt-2 min-h-[140px] w-full" + marcoError('situationDescription') + "  resize-y rounded-xl border border-[var(--sa-input-border)] bg-[var(--sa-field)] px-4 py-3 text-base leading-relaxed text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sa-accent)]"}
                maxLength={seccion2.maxCaracteres}
                aria-required={afecta === 'si'}
                aria-invalid={conError('situationDescription') || undefined}
              />
              <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-base text-[var(--sa-muted)]">
                  {seccion2.ayudaRedaccion}
                </span>
                <span className="text-base font-bold text-[var(--color-text-primary)]">
                  {descripcion.length} / {seccion2.maxCaracteres} caracteres
                </span>
              </div>
            </div>

            <div className="mt-6">
              <label htmlFor="motivo" className="text-base font-bold">
                {seccion2.motivoLabel} {afecta === 'si' ? <span className="text-[#C62828]">*</span> : null}
              </label>
              <textarea
                id="motivo"
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                className={"mt-2 min-h-[100px] w-full" + marcoError('reasonForReferral') + "  resize-y rounded-xl border border-[var(--sa-input-border)] bg-[var(--sa-field)] px-4 py-3 text-base leading-relaxed text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sa-accent)]"}
                maxLength={seccion2.maxCaracteres}
                aria-required={afecta === 'si'}
                aria-invalid={conError('reasonForReferral') || undefined}
              />
              <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-base text-[var(--sa-muted)]">
                  {seccion2.motivoAyuda}
                </span>
                <span className="text-base font-bold text-[var(--color-text-primary)]">
                  {motivo.length} / {seccion2.maxCaracteres} caracteres
                </span>
              </div>
            </div>

            <fieldset className="mt-6">
              <legend className="text-base font-bold">
                {seccion2.prioridadTitulo} {afecta === 'si' ? <span className="text-[#C62828]">*</span> : null}
              </legend>
              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                {prioridades.map((p) => (
                  <ActionCard
                    key={p.id}
                    icon={p.icon as any}
                    title={p.title}
                    description={p.description}
                    selected={prioridad === p.id}
                    onSelect={() => setPrioridad(p.id as PrioridadId)}
                    variant={p.id as any}
                  />
                ))}
              </div>
            </fieldset>

            {(errores.length > 0 || errorEnvio) && (
              <div role="alert" className="mt-4 rounded-xl border border-[#C62828] bg-[#FFF4F4] p-3">
                {[...errores, ...(errorEnvio ? [errorEnvio] : [])].map((e, i) => (
                  <p key={i} className="text-base font-bold text-[#C62828]">
                    {e}
                  </p>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <section className="rounded-2xl bg-[var(--sa-card)] p-4 shadow-[var(--shadow-sm)] md:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <button
            type="button"
            onClick={onCancelar}
            className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-xl border border-[var(--sa-border)] bg-[var(--sa-field)] px-5 text-base font-bold hover:brightness-95 md:order-1"
          >
            {acciones.cancelar}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!alumnoId) {
                setErrores(['Para guardar el borrador seleccione al alumno.'])
                return
              }
              setErrores([])
              onGuardarBorrador?.(datosBorrador())
            }}
            disabled={guardando}
            className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-xl border border-[var(--sa-border)] bg-[var(--sa-field)] px-5 text-base font-bold hover:brightness-95 md:order-2"
          >
            <Icon name="bookmark" size={18} color="currentColor" />
            {guardando ? 'Guardando…' : acciones.guardar}
          </button>
          <button
            type="button"
            onClick={handleEnviar}
            disabled={enviando}
            className="inline-flex disabled:cursor-not-allowed disabled:opacity-60 min-h-[56px] items-center justify-center gap-2 rounded-xl bg-[var(--color-forest)] px-5 text-base font-bold text-[var(--sa-on-accent)] shadow-[var(--shadow-sm)] hover:brightness-95 md:order-3 md:ml-auto md:w-auto"
          >
            <Icon name="share" size={18} color="currentColor" />
            {enviando ? 'Enviando…' : acciones.enviar}
          </button>
        </div>
      </section>

      <div className="flex flex-col gap-2 px-1 text-[11px] text-[var(--sa-muted)] sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-2">
          <Icon name={avisoPrivacidad.icon} size={14} color="currentColor" />
          <span className="font-bold uppercase tracking-widest">{avisoPrivacidad.titulo}</span>
        </div>
        <p className="leading-snug sm:text-right">{avisoPrivacidad.texto}</p>
      </div>
    </div>
  )
}

