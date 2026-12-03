import { useState } from 'react'
import { PaginaRol } from '../../Portal/shared/templates/PaginaRol'
import { psychologyDashboardApi, type ApiPendingReferral, type ApiPriority } from '../../utils/services/sigeanApi'
import { etiquetasPrioridad } from '../../utils/services/etiquetas'
import { formatearFecha } from '../../utils/services/formato'
import { getSession } from '../../Login/services/authService'
import { useConsulta } from '../../utils/ui/useConsulta'
import { Boton, CampoSelect, Encabezado, EstadoConsulta, Insignia, Metrica, Panel, Tabla } from '../../utils/ui/componentes'
import { GraficaBarras } from '../../utils/ui/GraficaBarras'

export const tonoPrioridad = (p: ApiPriority | null) => (p === 'URGENT' ? 'rojo' : p === 'EXPEDITED' ? 'ambar' : 'gris') as 'rojo' | 'ambar' | 'gris'

export function DashboardPage() {
  const tablero = useConsulta((signal) => psychologyDashboardApi.get(signal), [])
  const [prioridad, setPrioridad] = useState<ApiPriority | ''>('')
  const pendientes = useConsulta((signal) => psychologyDashboardApi.pendingReferrals(prioridad || undefined, signal), [prioridad])
  const nombre = getSession()?.user.fullName
  const d = tablero.datos

  return (
    <PaginaRol roleKey='psicologia' vista='TABLERO' activeKey='dashboard'>
      <Encabezado titulo={nombre ? `Hola, ${nombre}` : 'Tablero'} icono='grid' descripcion='Resumen de canalizaciones pendientes y expedientes.' />
      <EstadoConsulta cargando={tablero.cargando} error={tablero.error} onReintentar={tablero.recargar} />
      {d ? (
        <>
          <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
            <Metrica etiqueta='Canalizaciones sin valorar' valor={d.pendingReferrals} icono='clipboard' />
            <Metrica etiqueta='Urgentes' valor={d.urgentPendingReferrals} icono='alert-triangle' />
            <Metrica etiqueta='Alumnos con ficha DUA' valor={d.studentsWithDuaProfile} icono='book-open' />
            <Metrica etiqueta='Expedientes incompletos' valor={d.incompleteCaseFiles} icono='folder' />
          </div>
          <div className='grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'>
            <Panel>
              <GraficaBarras
                titulo='Pendientes por prioridad'
                datos={[
                  { etiqueta: 'Urgente', valor: d.urgentPendingReferrals },
                  { etiqueta: 'Prioritaria', valor: d.expeditedPendingReferrals },
                  { etiqueta: 'Ordinaria', valor: d.ordinaryPendingReferrals },
                  { etiqueta: 'Sin prioridad', valor: d.pendingReferralsWithoutPriority },
                ]}
              />
            </Panel>
            <Panel>
              <GraficaBarras
                titulo='Alumnos por condición'
                unidad='alumnos'
                datos={d.conditions.slice().sort((a, b) => b.students - a.students).map((c) => ({ etiqueta: c.conditionName, valor: c.students }))}
              />
            </Panel>
          </div>
        </>
      ) : null}
      <Panel
        titulo='Canalizaciones sin valorar'
        acciones={
          <CampoSelect etiqueta='Prioridad' value={prioridad} onChange={(e) => setPrioridad(e.target.value as ApiPriority | '')}>
            <option value=''>Todas</option>
            {(Object.keys(etiquetasPrioridad) as ApiPriority[]).map((p) => (
              <option key={p} value={p}>
                {etiquetasPrioridad[p]}
              </option>
            ))}
          </CampoSelect>
        }
      >
        <EstadoConsulta cargando={pendientes.cargando} error={pendientes.error} onReintentar={pendientes.recargar} />
        {!pendientes.cargando && !pendientes.error ? (
          <Tabla
            columnas={[
              { titulo: 'Folio', celda: (r: ApiPendingReferral) => r.folio ?? '—' },
              { titulo: 'Fecha', celda: (r: ApiPendingReferral) => formatearFecha(r.referralDate) },
              { titulo: 'Alumno', celda: (r: ApiPendingReferral) => <span className='font-bold'>{`${r.studentFirstName} ${r.studentLastName}`}</span> },
              { titulo: 'Grupo', celda: (r: ApiPendingReferral) => `${r.gradeNumber ?? ''}° ${r.groupLetter ?? ''}` },
              { titulo: 'Canaliza', celda: (r: ApiPendingReferral) => r.evaluatorName },
              { titulo: 'Prioridad', celda: (r: ApiPendingReferral) => <Insignia tono={tonoPrioridad(r.priority)}>{r.priority ? etiquetasPrioridad[r.priority] : 'Sin prioridad'}</Insignia> },
              { titulo: 'Motivo', celda: (r: ApiPendingReferral) => r.reasonForReferral ?? '—' },
              {
                titulo: '',
                celda: (r: ApiPendingReferral) => (
                  <Boton variante='enlace' onClick={() => (window.location.hash = `#canalizaciones?id=${r.referralId}`)}>
                    Abrir
                  </Boton>
                ),
              },
            ]}
            filas={pendientes.datos ?? []}
            clave={(r) => r.referralId}
            vacio='No hay canalizaciones pendientes.'
          />
        ) : null}
      </Panel>
    </PaginaRol>
  )
}
