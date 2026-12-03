import { useMemo, useState } from 'react'
import { PaginaRol } from '../../../Portal/shared/templates/PaginaRol'
import { studentRecordsApi, studentsApi, type ApiShift, type ApiStudentRecord } from '../../../utils/services/sigeanApi'
import { obtenerCatalogos, etiquetaGrado, etiquetaGrupo, type Catalogos } from '../../../utils/services/catalogosApi'
import { etiquetasExpediente, etiquetasTurno } from '../../../utils/services/etiquetas'
import { useAccion, useConsulta } from '../../../utils/ui/useConsulta'
import { Aviso, Boton, CampoSelect, CampoTexto, Encabezado, EstadoConsulta, Insignia, Metrica, Panel, Tabla } from '../../../utils/ui/componentes'

interface Fila {
  studentId: number
  enrollmentNumber: string
  curp: string | null
  nombre: string
  gradeId: number
  schoolGroupId: number
  shift: ApiShift | null
  registro: ApiStudentRecord | null
}

function acciones(id: number) {
  const ir = (ruta: string) => () => (window.location.hash = `#servicios-academicos/${ruta}?alumno=${id}`)
  return (
    <div className='flex flex-wrap gap-1'>
      <Boton variante='enlace' onClick={ir('expediente')}>Expediente</Boton>
      <Boton variante='enlace' onClick={ir('ficha')}>Ficha</Boton>
      <Boton variante='enlace' onClick={ir('cotejo')}>Cotejo</Boton>
      <Boton variante='enlace' onClick={ir('etapas')}>Etapas</Boton>
      <Boton variante='enlace' onClick={ir('transferencias')}>Transferir</Boton>
    </div>
  )
}

export function PadronGeneralPage() {
  const catalogos = useConsulta(() => obtenerCatalogos(), [])
  const [grado, setGrado] = useState('')
  const [grupo, setGrupo] = useState('')
  const [turno, setTurno] = useState<ApiShift | ''>('')
  const [texto, setTexto] = useState('')
  const [busqueda, setBusqueda] = useState('')

  const alumnos = useConsulta(
    (signal) =>
      studentsApi.list(
        { gradeId: grado ? Number(grado) : undefined, schoolGroupId: grupo ? Number(grupo) : undefined, shift: turno || undefined },
        signal
      ),
    [grado, grupo, turno]
  )
  const registros = useConsulta(busqueda ? (signal) => studentRecordsApi.search(busqueda, signal) : null, [busqueda])

  const filas: Fila[] = useMemo(() => {
    if (busqueda) {
      return (registros.datos ?? []).map((r) => ({
        studentId: r.studentId,
        enrollmentNumber: r.enrollmentNumber,
        curp: r.curp,
        nombre: `${r.firstName} ${r.lastName}`,
        gradeId: r.gradeId,
        schoolGroupId: r.schoolGroupId,
        shift: catalogos.datos?.grupos.find((g) => g.id === r.schoolGroupId)?.shift ?? null,
        registro: r,
      }))
    }
    return (alumnos.datos ?? [])
      .map((a) => ({
        studentId: a.id,
        enrollmentNumber: a.enrollmentNumber,
        curp: a.curp,
        nombre: `${a.firstName} ${a.lastName}`,
        gradeId: a.gradeId,
        schoolGroupId: a.schoolGroupId,
        shift: a.shift,
        registro: null,
      }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre))
  }, [busqueda, registros.datos, alumnos.datos, catalogos.datos])

  const consulta = busqueda ? registros : alumnos
  const sinCurp = filas.filter((f) => !f.curp).length

  return (
    <PaginaRol roleKey='servicios_academicos' vista='PADRÓN GENERAL DE ESTUDIANTES' activeKey='padron'>
      <Encabezado
        titulo='Padrón general'
        icono='users'
        descripcion='Alumnos activos. Busca por nombre, CURP o matrícula para ver el estado de su expediente.'
        acciones={
          <Boton icono='plus' onClick={() => (window.location.hash = '#servicios-academicos/alta')}>
            Alta de estudiante
          </Boton>
        }
      />
      <div className='grid grid-cols-1 gap-3 md:grid-cols-3'>
        <Metrica etiqueta={busqueda ? 'Resultados' : 'Alumnos'} valor={consulta.cargando ? '…' : filas.length} icono='users' />
        <Metrica etiqueta='Sin CURP' valor={consulta.cargando ? '…' : sinCurp} icono='id-card' />
        <Metrica
          etiqueta='Expedientes incompletos'
          valor={busqueda && !consulta.cargando ? filas.filter((f) => f.registro?.recordStatus === 'INCOMPLETE').length : '—'}
          icono='folder'
        />
      </div>
      <Panel>
        <form
          className='grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_auto]'
          onSubmit={(e) => {
            e.preventDefault()
            setBusqueda(texto.trim())
          }}
        >
          <CampoTexto etiqueta='Buscar expediente' placeholder='Nombre, CURP o matrícula' value={texto} onChange={(e) => setTexto(e.target.value)} />
          <CampoSelect etiqueta='Grado' value={grado} disabled={Boolean(busqueda)} onChange={(e) => setGrado(e.target.value)}>
            <option value=''>Todos</option>
            {(catalogos.datos?.grados ?? []).map((g) => (
              <option key={g.id} value={g.id}>
                {g.gradeNumber}°
              </option>
            ))}
          </CampoSelect>
          <CampoSelect etiqueta='Grupo' value={grupo} disabled={Boolean(busqueda)} onChange={(e) => setGrupo(e.target.value)}>
            <option value=''>Todos</option>
            {(catalogos.datos?.grupos ?? [])
              .filter((g) => !turno || g.shift === turno)
              .map((g) => (
                <option key={g.id} value={g.id}>
                  {g.letter}
                </option>
              ))}
          </CampoSelect>
          <CampoSelect etiqueta='Turno' value={turno} disabled={Boolean(busqueda)} onChange={(e) => setTurno(e.target.value as ApiShift | '')}>
            <option value=''>Todos</option>
            <option value='MORNING'>{etiquetasTurno.MORNING}</option>
            <option value='AFTERNOON'>{etiquetasTurno.AFTERNOON}</option>
          </CampoSelect>
          <div className='flex items-end gap-2'>
            <Boton type='submit' icono='search'>
              Buscar
            </Boton>
            {busqueda ? (
              <Boton
                variante='secundario'
                onClick={() => {
                  setTexto('')
                  setBusqueda('')
                }}
              >
                Ver todos
              </Boton>
            ) : null}
          </div>
        </form>
      </Panel>
      <Panel titulo={busqueda ? `Resultados para “${busqueda}”` : 'Alumnos'}>
        <EstadoConsulta cargando={consulta.cargando} error={consulta.error} onReintentar={consulta.recargar} />
        {!consulta.cargando && !consulta.error && catalogos.datos ? (
          <TablaPadron filas={filas} catalogos={catalogos.datos} conExpediente={Boolean(busqueda)} onCambio={consulta.recargar} />
        ) : null}
      </Panel>
    </PaginaRol>
  )
}

function TablaPadron({ filas, catalogos, conExpediente, onCambio }: { filas: Fila[]; catalogos: Catalogos; conExpediente: boolean; onCambio: () => void }) {
  const [editando, setEditando] = useState<Fila | null>(null)
  return (
    <>
      {editando ? <EditarAlumno fila={editando} onCerrar={() => setEditando(null)} onGuardado={() => { setEditando(null); onCambio() }} /> : null}
      <Tabla
        columnas={[
          { titulo: 'Matrícula', celda: (f: Fila) => f.enrollmentNumber },
          { titulo: 'Alumno', celda: (f: Fila) => <span className='font-bold'>{f.nombre}</span> },
          { titulo: 'CURP', celda: (f: Fila) => f.curp ?? <Insignia tono='ambar'>Sin CURP</Insignia> },
          { titulo: 'Grupo', celda: (f: Fila) => `${etiquetaGrado(catalogos, f.gradeId)} ${etiquetaGrupo(catalogos, f.schoolGroupId)}` },
          { titulo: 'Turno', celda: (f: Fila) => (f.shift ? etiquetasTurno[f.shift] : '—') },
          ...(conExpediente
            ? [
                { titulo: 'Documentos', celda: (f: Fila) => (f.registro ? `${f.registro.validatedDocuments} / ${f.registro.requiredDocuments}` : '—') },
                {
                  titulo: 'Expediente',
                  celda: (f: Fila) =>
                    f.registro ? (
                      <Insignia tono={f.registro.recordStatus === 'COMPLETE' ? 'verde' : 'ambar'}>{etiquetasExpediente[f.registro.recordStatus]}</Insignia>
                    ) : (
                      '—'
                    ),
                },
              ]
            : []),
          {
            titulo: 'Acciones',
            celda: (f: Fila) => (
              <div className='flex flex-col gap-1'>
                {acciones(f.studentId)}
                <Boton variante='enlace' className='w-fit' onClick={() => setEditando(f)}>
                  Turno / CURP
                </Boton>
              </div>
            ),
          },
        ]}
        filas={filas}
        clave={(f) => f.studentId}
        vacio='No hay alumnos que coincidan.'
      />
    </>
  )
}

function EditarAlumno({ fila, onCerrar, onGuardado }: { fila: Fila; onCerrar: () => void; onGuardado: () => void }) {
  const [turno, setTurno] = useState<ApiShift>(fila.shift ?? 'MORNING')
  const [curp, setCurp] = useState(fila.curp ?? '')
  const accionTurno = useAccion()
  const accionCurp = useAccion()
  return (
    <div className='mb-4 grid grid-cols-1 gap-4 rounded-xl border border-[var(--sa-border)] bg-[var(--sa-field)] p-4 md:grid-cols-2'>
      <p className='font-extrabold md:col-span-2'>{fila.nombre}</p>
      <div className='flex flex-col gap-2'>
        <CampoSelect etiqueta='Turno' value={turno} error={accionTurno.tieneError('shift')} onChange={(e) => setTurno(e.target.value as ApiShift)}>
          <option value='MORNING'>{etiquetasTurno.MORNING}</option>
          <option value='AFTERNOON'>{etiquetasTurno.AFTERNOON}</option>
        </CampoSelect>
        <Aviso tono='error'>{accionTurno.error}</Aviso>
        <Boton
          variante='secundario'
          cargando={accionTurno.enviando}
          className='w-fit'
          onClick={async () => {
            if (await accionTurno.ejecutar(() => studentsApi.changeShift(fila.studentId, turno))) onGuardado()
          }}
        >
          Cambiar turno
        </Boton>
      </div>
      <div className='flex flex-col gap-2'>
        <CampoTexto etiqueta='CURP' maxLength={18} value={curp} error={accionCurp.tieneError('curp')} onChange={(e) => setCurp(e.target.value.toUpperCase().replace(/\s/g, ''))} />
        <Aviso tono='error'>{accionCurp.error}</Aviso>
        <Boton
          variante='secundario'
          cargando={accionCurp.enviando}
          className='w-fit'
          onClick={async () => {
            if (!curp.trim()) return accionCurp.marcarError('Escribe la CURP.', ['curp'])
            if (await accionCurp.ejecutar(() => studentsApi.assignCurp(fila.studentId, curp.trim()))) onGuardado()
          }}
        >
          Guardar CURP
        </Boton>
      </div>
      <Boton variante='enlace' className='w-fit' onClick={onCerrar}>
        Cerrar
      </Boton>
    </div>
  )
}
