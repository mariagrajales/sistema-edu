import { useState } from 'react'
import { classroomGuideApi, duaGuidelinesApi, type ApiDuaArea, type ApiDuaGuideline, type ApiGuideContent } from '../../utils/services/sigeanApi'
import { guardarArchivo } from '../../utils/services/apiClient'
import { etiquetasAreaDua } from '../../utils/services/etiquetas'
import { useAccion, useConsulta } from '../../utils/ui/useConsulta'
import { useAlumnoHash } from '../../utils/ui/hash'
import { Aviso, Boton, CampoSelect, Casilla, Encabezado, EstadoConsulta, Panel, Vacio } from '../../utils/ui/componentes'
import { SelectorAlumno } from '../../utils/ui/SelectorAlumno'
import { ApoyosAlumno, RecomendacionesAlumno } from '../../Compartido/DatosAlumno'

export function PautasDua({ studentId, titulo = 'Pautas DUA' }: { studentId: number; titulo?: string }) {
  const [area, setArea] = useState<ApiDuaArea | ''>('')
  const pautas = useConsulta((signal) => duaGuidelinesApi.list(studentId, area || undefined, signal), [studentId, area])
  const porArea = (pautas.datos ?? []).reduce<Record<string, ApiDuaGuideline[]>>((acc, p) => {
    ;(acc[p.area] ??= []).push(p)
    return acc
  }, {})
  return (
    <Panel
      titulo={titulo}
      acciones={
        <CampoSelect etiqueta='Área' value={area} onChange={(e) => setArea(e.target.value as ApiDuaArea | '')}>
          <option value=''>Todas</option>
          {(Object.keys(etiquetasAreaDua) as ApiDuaArea[]).map((a) => (
            <option key={a} value={a}>
              {etiquetasAreaDua[a]}
            </option>
          ))}
        </CampoSelect>
      }
    >
      <EstadoConsulta cargando={pautas.cargando} error={pautas.error} onReintentar={pautas.recargar} />
      {pautas.datos && pautas.datos.length === 0 ? <Vacio>Psicología aún no registra pautas para este alumno.</Vacio> : null}
      {(Object.keys(porArea) as ApiDuaArea[]).map((a) => (
        <section key={a} className='flex flex-col gap-2'>
          <h3 className='text-sm font-extrabold tracking-wide text-[var(--color-forest)] uppercase'>{etiquetasAreaDua[a]}</h3>
          <ul className='flex flex-col gap-2'>
            {porArea[a]
              .slice()
              .sort((x, y) => (x.displayOrder ?? 0) - (y.displayOrder ?? 0))
              .map((p, i) => (
                <li key={p.id ?? i} className='rounded-xl border border-[var(--sa-border)] bg-[var(--sa-pauta-bg,var(--sa-field))] p-3'>
                  <p className='font-bold'>{p.title}</p>
                  <p className='text-sm leading-relaxed whitespace-pre-line'>{p.description}</p>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </Panel>
  )
}

export function ImprimirGuia({ studentId }: { studentId: number }) {
  const [contenido, setContenido] = useState<ApiGuideContent>('FULL')
  const [letraGrande, setLetraGrande] = useState(false)
  const accion = useAccion()
  const descargar = async () => {
    const archivo = await accion.ejecutar(() => classroomGuideApi.document(studentId, contenido, letraGrande))
    if (archivo) guardarArchivo(archivo, `guia-aula-${studentId}.pdf`)
  }
  return (
    <Panel titulo='Imprimir ficha'>
      <div className='flex flex-wrap items-end gap-3'>
        <CampoSelect etiqueta='Contenido' value={contenido} onChange={(e) => setContenido(e.target.value as ApiGuideContent)}>
          <option value='FULL'>Pautas y bitácora</option>
          <option value='GUIDELINES'>Solo pautas</option>
          <option value='LOG'>Solo bitácora</option>
        </CampoSelect>
        <Casilla etiqueta='Letra grande' checked={letraGrande} onChange={setLetraGrande} />
        <Boton icono='printer' cargando={accion.enviando} onClick={() => void descargar()}>
          Descargar PDF
        </Boton>
      </div>
      <Aviso tono='error'>{accion.error}</Aviso>
    </Panel>
  )
}

export function FichaDuaPage() {
  const [alumnoId, setAlumnoId] = useAlumnoHash()
  return (
    <div className='mx-auto flex w-full max-w-[1400px] flex-col gap-5'>
      <Encabezado titulo='Ficha de adaptaciones DUA' icono='book-open' descripcion='Apoyos, pautas y recomendaciones vigentes del alumno.' />
      <Panel titulo='Alumno'>
        <SelectorAlumno valor={alumnoId} onCambiar={(id) => setAlumnoId(id)} />
      </Panel>
      {alumnoId ? (
        <div key={alumnoId} className='flex flex-col gap-5'>
          <div className='flex flex-wrap gap-2'>
            <Boton variante='secundario' icono='clipboard' onClick={() => (window.location.hash = `#maestros/bitacora?alumno=${alumnoId}`)}>
              Ver bitácora
            </Boton>
            <Boton variante='secundario' icono='pen' onClick={() => (window.location.hash = `#maestros/observacion?alumno=${alumnoId}`)}>
              Registrar observación
            </Boton>
            <Boton variante='secundario' icono='history' onClick={() => (window.location.hash = `#maestros/linea-tiempo?alumno=${alumnoId}`)}>
              Línea de tiempo
            </Boton>
          </div>
          <div className='grid grid-cols-1 gap-5 xl:grid-cols-2'>
            <ApoyosAlumno studentId={alumnoId} />
            <RecomendacionesAlumno studentId={alumnoId} />
          </div>
          <PautasDua studentId={alumnoId} />
          <ImprimirGuia studentId={alumnoId} />
        </div>
      ) : null}
    </div>
  )
}
