import { useEffect, useMemo, useState } from 'react'
import { obtenerCatalogos, detallarEstudiante, listarEstudiantesApi, etiquetaAlumno, type EstudianteApiDetalle } from '../services/catalogosApi'
import { studentRecordsApi, studentsApi } from '../services/sigeanApi'
import { mensajeError } from '../services/errores'
import { CampoSelect, CampoTexto } from './componentes'

export function useAlumnos(activo = true) {
  const [alumnos, setAlumnos] = useState<EstudianteApiDetalle[]>([])
  const [cargando, setCargando] = useState(activo)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)
  useEffect(() => {
    if (!activo) return
    const controller = new AbortController()
    setCargando(true)
    setError(null)
    listarEstudiantesApi(controller.signal)
      .then((lista) => {
        if (!controller.signal.aborted) setAlumnos(lista.sort((a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto)))
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(mensajeError(err))
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false)
      })
    return () => controller.abort()
  }, [activo, version])
  return { alumnos, cargando, error, recargar: () => setVersion((v) => v + 1) }
}

export function SelectorAlumno({
  valor,
  onCambiar,
  etiqueta = 'Alumno',
  requerido,
  error,
  alumnos: alumnosExternos,
}: {
  valor: number | null
  onCambiar: (id: number | null, alumno?: EstudianteApiDetalle) => void
  etiqueta?: string
  requerido?: boolean
  error?: boolean
  alumnos?: EstudianteApiDetalle[]
}) {
  const propios = useAlumnos(!alumnosExternos)
  const alumnos = alumnosExternos ?? propios.alumnos
  const [filtro, setFiltro] = useState('')
  const visibles = useMemo(() => {
    const texto = filtro.trim().toLowerCase()
    if (!texto) return alumnos
    return alumnos.filter(
      (a) => a.nombreCompleto.toLowerCase().includes(texto) || a.api.enrollmentNumber.toLowerCase().includes(texto) || a.api.id === valor
    )
  }, [alumnos, filtro, valor])

  return (
    <div className='grid min-w-0 grid-cols-1 gap-3 md:grid-cols-[minmax(0,220px)_minmax(0,1fr)]'>
      <CampoTexto etiqueta='Filtrar' placeholder='Nombre o matrícula' value={filtro} onChange={(e) => setFiltro(e.target.value)} />
      <CampoSelect
        etiqueta={etiqueta}
        requerido={requerido}
        error={error}
        value={valor ?? ''}
        onChange={(e) => {
          const id = e.target.value ? Number(e.target.value) : null
          onCambiar(id, alumnos.find((a) => a.api.id === id))
        }}
        ayuda={!alumnosExternos && propios.error ? propios.error : undefined}
      >
        <option value=''>{!alumnosExternos && propios.cargando ? 'Cargando alumnos…' : alumnos.length ? 'Seleccione un alumno' : 'Sin alumnos disponibles'}</option>
        {visibles.map((alumno) => (
          <option key={alumno.api.id} value={alumno.api.id}>
            {etiquetaAlumno(alumno)}
          </option>
        ))}
      </CampoSelect>
    </div>
  )
}

export function BuscadorAlumno({
  onSeleccionar,
  modo = 'alumnos',
  etiqueta = 'Buscar alumno',
}: {
  onSeleccionar: (alumno: EstudianteApiDetalle) => void
  modo?: 'alumnos' | 'expedientes'
  etiqueta?: string
}) {
  const [texto, setTexto] = useState('')
  const [resultados, setResultados] = useState<EstudianteApiDetalle[]>([])
  const [buscando, setBuscando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [buscado, setBuscado] = useState(false)

  const buscar = async () => {
    const consulta = texto.trim()
    if (!consulta) return
    setBuscando(true)
    setError(null)
    try {
      const datos = await obtenerCatalogos()
      if (modo === 'expedientes') {
        const registros = await studentRecordsApi.search(consulta)
        setResultados(
          registros.map((r) =>
            detallarEstudiante(datos, {
              id: r.studentId,
              enrollmentNumber: r.enrollmentNumber,
              curp: r.curp,
              firstName: r.firstName,
              lastName: r.lastName,
              gradeId: r.gradeId,
              schoolGroupId: r.schoolGroupId,
              shift: datos.grupos.find((g) => g.id === r.schoolGroupId)?.shift ?? 'MORNING',
              active: true,
            })
          )
        )
      } else {
        const lista = await studentsApi.search(consulta)
        setResultados(lista.map((a) => detallarEstudiante(datos, a)))
      }
      setBuscado(true)
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setBuscando(false)
    }
  }

  return (
    <div className='flex min-w-0 flex-col gap-3'>
      <form
        className='flex flex-wrap items-end gap-2'
        onSubmit={(e) => {
          e.preventDefault()
          void buscar()
        }}
      >
        <CampoTexto className='min-w-[240px] flex-1' etiqueta={etiqueta} placeholder='Nombre, matrícula o CURP' value={texto} onChange={(e) => setTexto(e.target.value)} />
        <button type='submit' disabled={buscando} className='inline-flex min-h-11 items-center rounded-xl bg-[var(--color-forest)] px-4 text-sm font-bold text-[var(--sa-on-accent)] disabled:opacity-60'>
          {buscando ? 'Buscando…' : 'Buscar'}
        </button>
      </form>
      {error ? <p role='alert' className='text-sm font-bold text-[#C62828]'>{error}</p> : null}
      {buscado && resultados.length === 0 && !error ? <p className='text-sm text-[var(--sa-muted)]'>Sin resultados.</p> : null}
      {resultados.length > 0 ? (
        <ul className='flex flex-col divide-y divide-[var(--sa-border)] rounded-xl border border-[var(--sa-border)]'>
          {resultados.map((alumno) => (
            <li key={alumno.api.id}>
              <button type='button' onClick={() => onSeleccionar(alumno)} className='flex w-full flex-wrap items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-[var(--sa-field)]'>
                <span className='font-bold'>{alumno.nombreCompleto}</span>
                <span className='text-[var(--sa-muted)]'>
                  {alumno.grado} {alumno.grupo} · {alumno.turno} · {alumno.api.enrollmentNumber}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
