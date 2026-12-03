import { useState } from 'react'
import { PaginaRol } from '../../../Portal/shared/templates/PaginaRol'
import { caseReportsApi, type ApiCaseReport } from '../../../utils/services/sigeanApi'
import { obtenerCatalogos, obtenerCondiciones } from '../../../utils/services/catalogosApi'
import { useCicloEscolar } from '../../../utils/services/cicloEscolar'
import { formatearFecha } from '../../../utils/services/formato'
import { useAccion, useConsulta } from '../../../utils/ui/useConsulta'
import { Aviso, Boton, CampoSelect, CampoTexto, Encabezado, Metrica, Panel } from '../../../utils/ui/componentes'
import { GraficaBarras } from '../../../utils/ui/GraficaBarras'

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

function etiquetaMes(mes: string | [number, number]): string {
  const [anio, numero] = Array.isArray(mes) ? mes : mes.split('-').map(Number)
  return `${MESES[(numero ?? 1) - 1] ?? numero} ${anio}`
}

export function EstadisticasPage() {
  const { ciclos, seleccionado } = useCicloEscolar()
  const ciclo = ciclos.find((c) => c.label === seleccionado)
  const catalogos = useConsulta(() => obtenerCatalogos(), [])
  const condiciones = useConsulta(() => obtenerCondiciones(), [])
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [grado, setGrado] = useState('')
  const [grupo, setGrupo] = useState('')
  const [condicion, setCondicion] = useState('')
  const [reporte, setReporte] = useState<ApiCaseReport | null>(null)
  const accion = useAccion()

  const from = desde || ciclo?.firstDay || ''
  const to = hasta || ciclo?.lastDay || ''

  const consultar = async () => {
    const faltan = [!from && 'from', !to && 'to'].filter(Boolean) as string[]
    if (faltan.length) return accion.marcarError('Indica el periodo (desde y hasta).', faltan)
    const resultado = await accion.ejecutar(() =>
      caseReportsApi.get({
        from,
        to,
        gradeId: grado ? Number(grado) : undefined,
        schoolGroupId: grupo ? Number(grupo) : undefined,
        conditionId: condicion ? Number(condicion) : undefined,
      })
    )
    if (resultado) setReporte(resultado)
  }

  return (
    <PaginaRol roleKey='servicios_academicos' vista='ESTADÍSTICAS ESCOLARES' activeKey='estadisticas'>
      <Encabezado titulo='Reporte de casos para el CTE' icono='trending-up' descripcion='Casos por etapa, por condición y por mes en el periodo elegido.' />
      <Panel>
        <form
          className='grid grid-cols-1 gap-3 md:grid-cols-3 xl:grid-cols-6'
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            void consultar()
          }}
        >
          <CampoTexto etiqueta='Desde' type='date' requerido value={from} error={accion.tieneError('from')} onChange={(e) => setDesde(e.target.value)} />
          <CampoTexto etiqueta='Hasta' type='date' requerido value={to} error={accion.tieneError('to')} onChange={(e) => setHasta(e.target.value)} />
          <CampoSelect etiqueta='Grado' value={grado} onChange={(e) => setGrado(e.target.value)}>
            <option value=''>Todos</option>
            {(catalogos.datos?.grados ?? []).map((g) => (
              <option key={g.id} value={g.id}>
                {g.gradeNumber}°
              </option>
            ))}
          </CampoSelect>
          <CampoSelect etiqueta='Grupo' value={grupo} onChange={(e) => setGrupo(e.target.value)}>
            <option value=''>Todos</option>
            {(catalogos.datos?.grupos ?? []).map((g) => (
              <option key={g.id} value={g.id}>
                {g.letter}
              </option>
            ))}
          </CampoSelect>
          <CampoSelect etiqueta='Condición' value={condicion} onChange={(e) => setCondicion(e.target.value)}>
            <option value=''>Todas</option>
            {(condiciones.datos ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </CampoSelect>
          <div className='flex items-end'>
            <Boton type='submit' icono='search' cargando={accion.enviando}>
              Consultar
            </Boton>
          </div>
        </form>
        <Aviso tono='error'>{accion.error}</Aviso>
      </Panel>
      {reporte ? (
        <>
          <div className='grid grid-cols-1 gap-3 md:grid-cols-3'>
            <Metrica etiqueta='Casos en el periodo' valor={reporte.totalCases} icono='folder' />
            <Metrica etiqueta='Sin condición registrada' valor={reporte.casesWithoutCondition} icono='help-circle' />
            <Metrica etiqueta='Periodo' valor={<span className='text-base'>{`${formatearFecha(reporte.from)} – ${formatearFecha(reporte.to)}`}</span>} icono='calendar' />
          </div>
          <div className='grid grid-cols-1 gap-5 xl:grid-cols-2'>
            <Panel>
              <GraficaBarras
                titulo='Casos por etapa'
                datos={reporte.casesByStage
                  .slice()
                  .sort((a, b) => a.stageOrder - b.stageOrder)
                  .map((s) => ({ etiqueta: `${s.stageOrder}. ${s.stageName}`, valor: s.cases }))}
              />
            </Panel>
            <Panel>
              <GraficaBarras titulo='Casos por mes' datos={reporte.casesByMonth.map((m) => ({ etiqueta: etiquetaMes(m.month), valor: m.cases }))} />
            </Panel>
            <Panel className='xl:col-span-2'>
              <GraficaBarras
                titulo='Casos por condición'
                datos={reporte.casesByCondition.slice().sort((a, b) => b.cases - a.cases).map((c) => ({ etiqueta: c.conditionName, valor: c.cases }))}
              />
            </Panel>
          </div>
        </>
      ) : null}
    </PaginaRol>
  )
}
