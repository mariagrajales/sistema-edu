import { useEffect, useState } from 'react'
import { PaginaRol } from '../../Portal/shared/templates/PaginaRol'
import { duaGuidelinesApi, duaProfilesApi, recommendationsApi, type ApiDuaArea, type ApiDuaGuideline } from '../../utils/services/sigeanApi'
import { obtenerCondiciones } from '../../utils/services/catalogosApi'
import { etiquetasAreaDua } from '../../utils/services/etiquetas'
import { formatearFechaHora } from '../../utils/services/formato'
import { useAccion, useConsulta } from '../../utils/ui/useConsulta'
import { useAlumnoHash } from '../../utils/ui/hash'
import { Aviso, Boton, CampoArea, CampoSelect, CampoTexto, Casilla, Dato, Encabezado, EstadoConsulta, Panel } from '../../utils/ui/componentes'
import { SelectorAlumno } from '../../utils/ui/SelectorAlumno'
import { RecomendacionesAlumno } from '../../Compartido/DatosAlumno'
import { ImprimirGuia } from '../../Maestros/Paginas/FichaDuaPage'

export function DuaPage() {
  const [alumnoId, setAlumnoId] = useAlumnoHash()
  return (
    <PaginaRol roleKey='psicologia' vista='FICHA DUA Y PAUTAS' activeKey='dua'>
      <Encabezado titulo='Ficha DUA, pautas y recomendaciones' icono='book-open' descripcion='Lo que registres aquí es lo que ven maestros y prefectura (sin el diagnóstico).' />
      <Panel titulo='Alumno'>
        <SelectorAlumno valor={alumnoId} onCambiar={(id) => setAlumnoId(id)} />
      </Panel>
      {alumnoId ? (
        <div key={alumnoId} className='flex flex-col gap-5'>
          <FichaDua studentId={alumnoId} />
          <EditorPautas studentId={alumnoId} />
          <NuevaRecomendacion studentId={alumnoId} />
          <ImprimirGuia studentId={alumnoId} />
        </div>
      ) : null}
    </PaginaRol>
  )
}

function FichaDua({ studentId }: { studentId: number }) {
  const ficha = useConsulta((signal) => duaProfilesApi.get(studentId, signal), [studentId])
  const condiciones = useConsulta(() => obtenerCondiciones(), [])
  const [diagnostico, setDiagnostico] = useState('')
  const [apoyos, setApoyos] = useState('')
  const [seleccion, setSeleccion] = useState<number[]>([])
  const accion = useAccion()
  const sinFicha = ficha.estado === 404

  const crear = async () => {
    const faltan = [!diagnostico.trim() && 'diagnosis', !seleccion.length && 'conditionIds', !apoyos.trim() && 'supports'].filter(Boolean) as string[]
    if (faltan.length) return accion.marcarError('Falta llenar los campos marcados.', faltan)
    const creada = await accion.ejecutar(
      () => duaProfilesApi.create({ studentId, diagnosis: diagnostico.trim(), conditionIds: seleccion, supports: apoyos.trim() }),
      'Ficha DUA creada.'
    )
    if (creada) ficha.setDatos(creada)
  }

  if (ficha.cargando || (ficha.error && !sinFicha)) return <EstadoConsulta cargando={ficha.cargando} error={ficha.error} onReintentar={ficha.recargar} />

  if (ficha.datos) {
    const nombres = ficha.datos.conditionIds.map((id) => condiciones.datos?.find((c) => c.id === id)?.name ?? `#${id}`)
    return (
      <Panel titulo='Ficha DUA' descripcion={`Creada ${formatearFechaHora(ficha.datos.createdAt)}`}>
        <Aviso tono='exito'>{accion.exito}</Aviso>
        <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
          <Dato etiqueta='Diagnóstico'>
            <span className='whitespace-pre-line'>{ficha.datos.diagnosis}</span>
          </Dato>
          <Dato etiqueta='Condiciones'>{nombres.join(', ')}</Dato>
        </div>
        <Dato etiqueta='Apoyos (visibles para maestros y prefectura)'>
          <span className='whitespace-pre-line'>{ficha.datos.supports}</span>
        </Dato>
      </Panel>
    )
  }

  return (
    <Panel titulo='Crear ficha DUA'>
      <CampoArea etiqueta='Diagnóstico' requerido value={diagnostico} error={accion.tieneError('diagnosis')} onChange={(e) => setDiagnostico(e.target.value)} />
      <fieldset className={`flex flex-col gap-1 rounded-xl border p-3 ${accion.tieneError('conditionIds') ? 'border-[#C62828]' : 'border-[var(--sa-border)]'}`}>
        <legend className='px-1 text-sm font-bold'>
          Condiciones <span className='text-[#C62828]'>*</span>
        </legend>
        <div className='grid grid-cols-1 md:grid-cols-2'>
          {(condiciones.datos ?? []).map((c) => (
            <Casilla
              key={c.id}
              etiqueta={c.name}
              checked={seleccion.includes(c.id)}
              onChange={(v) => setSeleccion((p) => (v ? [...p, c.id] : p.filter((x) => x !== c.id)))}
            />
          ))}
        </div>
      </fieldset>
      <CampoArea etiqueta='Apoyos' requerido ayuda='Los verán maestros y prefectura.' value={apoyos} error={accion.tieneError('supports')} onChange={(e) => setApoyos(e.target.value)} />
      <Aviso tono='error'>{accion.error}</Aviso>
      <Boton icono='save' cargando={accion.enviando} onClick={() => void crear()} className='w-fit'>
        Crear ficha DUA
      </Boton>
    </Panel>
  )
}

function EditorPautas({ studentId }: { studentId: number }) {
  const pautas = useConsulta((signal) => duaGuidelinesApi.list(studentId, undefined, signal), [studentId])
  const [lista, setLista] = useState<ApiDuaGuideline[]>([])
  const accion = useAccion()

  useEffect(() => {
    if (pautas.datos) setLista(pautas.datos.slice().sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)))
  }, [pautas.datos])

  const actualizar = (i: number, cambio: Partial<ApiDuaGuideline>) => setLista((p) => p.map((x, j) => (j === i ? { ...x, ...cambio } : x)))

  const guardar = async () => {
    const faltan: string[] = []
    lista.forEach((p, i) => {
      if (!p.title.trim()) faltan.push(`[${i}].title`)
      if (!p.description.trim()) faltan.push(`[${i}].description`)
    })
    if (faltan.length) return accion.marcarError('Cada pauta necesita título y descripción.', faltan)
    const resultado = await accion.ejecutar(
      () => duaGuidelinesApi.replace(studentId, lista.map((p) => ({ area: p.area, title: p.title.trim(), description: p.description.trim() }))),
      'Pautas guardadas.'
    )
    if (resultado) pautas.setDatos(resultado)
  }

  return (
    <Panel
      titulo='Pautas DUA'
      descripcion='Al guardar se reemplaza la lista completa.'
      acciones={
        <Boton variante='secundario' icono='plus' onClick={() => setLista((p) => [...p, { area: 'INSTRUCTION_AND_TASKS', title: '', description: '' }])}>
          Agregar pauta
        </Boton>
      }
    >
      <EstadoConsulta cargando={pautas.cargando} error={pautas.error} onReintentar={pautas.recargar} />
      {lista.map((p, i) => (
        <div key={i} className='grid grid-cols-1 gap-3 rounded-xl border border-[var(--sa-border)] p-3 md:grid-cols-[220px_minmax(0,1fr)]'>
          <CampoSelect etiqueta='Área' requerido value={p.area} onChange={(e) => actualizar(i, { area: e.target.value as ApiDuaArea })}>
            {(Object.keys(etiquetasAreaDua) as ApiDuaArea[]).map((a) => (
              <option key={a} value={a}>
                {etiquetasAreaDua[a]}
              </option>
            ))}
          </CampoSelect>
          <CampoTexto etiqueta='Título' requerido value={p.title} error={accion.tieneError(`[${i}].title`)} onChange={(e) => actualizar(i, { title: e.target.value })} />
          <CampoArea className='md:col-span-2' etiqueta='Descripción' requerido value={p.description} error={accion.tieneError(`[${i}].description`)} onChange={(e) => actualizar(i, { description: e.target.value })} />
          <div className='flex gap-2 md:col-span-2'>
            <Boton variante='secundario' disabled={i === 0} onClick={() => setLista((l) => { const c = l.slice(); [c[i - 1], c[i]] = [c[i], c[i - 1]]; return c })}>
              Subir
            </Boton>
            <Boton variante='peligro' onClick={() => setLista((l) => l.filter((_, j) => j !== i))}>
              Quitar
            </Boton>
          </div>
        </div>
      ))}
      {!pautas.cargando && lista.length === 0 ? <p className='text-sm text-[var(--sa-muted)]'>Sin pautas.</p> : null}
      <Aviso tono='error'>{accion.error}</Aviso>
      <Aviso tono='exito'>{accion.exito}</Aviso>
      <Boton icono='save' cargando={accion.enviando} onClick={() => void guardar()} className='w-fit'>
        Guardar pautas
      </Boton>
    </Panel>
  )
}

function NuevaRecomendacion({ studentId }: { studentId: number }) {
  const [contenido, setContenido] = useState('')
  const [version, setVersion] = useState(0)
  const accion = useAccion()
  const guardar = async () => {
    if (!contenido.trim()) return accion.marcarError('Escribe la recomendación.', ['content'])
    const ok = await accion.ejecutar(() => recommendationsApi.create(studentId, contenido.trim()), 'Recomendación registrada; queda como vigente.')
    if (ok) {
      setContenido('')
      setVersion((v) => v + 1)
    }
  }
  return (
    <div className='grid grid-cols-1 gap-5 xl:grid-cols-2'>
      <Panel titulo='Nueva recomendación'>
        <CampoArea etiqueta='Recomendación' requerido rows={5} value={contenido} error={accion.tieneError('content')} onChange={(e) => setContenido(e.target.value)} />
        <Aviso tono='error'>{accion.error}</Aviso>
        <Aviso tono='exito'>{accion.exito}</Aviso>
        <Boton icono='save' cargando={accion.enviando} onClick={() => void guardar()} className='w-fit'>
          Registrar recomendación
        </Boton>
      </Panel>
      <RecomendacionesAlumno studentId={studentId} version={version} />
    </div>
  )
}
