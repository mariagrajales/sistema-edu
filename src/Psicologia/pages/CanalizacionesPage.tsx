import { useMemo, useState } from 'react'
import { PaginaRol } from '../../Portal/shared/templates/PaginaRol'
import { referralsApi, transfersApi, type ApiReferral, type ApiTransfer, type ApiTransferStatus } from '../../utils/services/sigeanApi'
import {
  etiquetasEstadoCanalizacion,
  etiquetasManifestacion,
  etiquetasOrigen,
  etiquetasPrioridad,
} from '../../utils/services/etiquetas'
import { formatearFecha, formatearFechaHora } from '../../utils/services/formato'
import { useCicloEscolar } from '../../utils/services/cicloEscolar'
import { useAccion, useConsulta } from '../../utils/ui/useConsulta'
import { useParametroHash } from '../../utils/ui/hash'
import { Aviso, Boton, CampoSelect, Dato, Encabezado, EstadoConsulta, Insignia, Metrica, Panel, Pestanas, Tabla } from '../../utils/ui/componentes'
import { useAlumnos } from '../../utils/ui/SelectorAlumno'
import type { EstudianteApiDetalle } from '../../utils/services/catalogosApi'
import { tonoPrioridad } from './DashboardPage'

type Vista = 'canalizaciones' | 'transferencias'

export function CanalizacionesPage() {
  const idHash = useParametroHash('id')
  const [vista, setVista] = useState<Vista>('canalizaciones')
  const { alumnos } = useAlumnos()
  const nombres = useMemo(() => new Map(alumnos.map((a) => [a.api.id, a])), [alumnos])
  return (
    <PaginaRol roleKey='psicologia' vista='CANALIZACIONES Y TRANSFERENCIAS' activeKey='canalizaciones'>
      <Encabezado titulo='Canalizaciones y transferencias' icono='clipboard' />
      <Pestanas<Vista>
        opciones={[
          { id: 'canalizaciones', etiqueta: 'Canalizaciones' },
          { id: 'transferencias', etiqueta: 'Transferencias de Servicios Académicos' },
        ]}
        valor={vista}
        onCambiar={setVista}
      />
      {vista === 'canalizaciones' ? (
        <Canalizaciones idInicial={idHash ? Number(idHash) : null} nombre={(id) => nombres.get(id)} />
      ) : (
        <Transferencias nombre={(id) => nombres.get(id)?.nombreCompleto ?? `Alumno #${id}`} />
      )}
    </PaginaRol>
  )
}

function Canalizaciones({ idInicial, nombre }: { idInicial: number | null; nombre: (id: number) => EstudianteApiDetalle | undefined }) {
  const { seleccionado: ciclo } = useCicloEscolar()
  const lista = useConsulta((signal) => referralsApi.list({ schoolYear: ciclo }, signal), [ciclo])
  const [seleccionado, setSeleccionado] = useState<number | null>(idInicial)
  const registros = useMemo(() => (lista.datos ?? []).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [lista.datos])
  const total = registros.length
  const pendientes = registros.filter((r) => r.status === 'PENDING').length
  const afectan = registros.filter((r) => r.affectsAcademicPerformance).length
  const urgentes = registros.filter((r) => r.priority === 'URGENT' && r.status === 'PENDING').length

  return (
    <>
      <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
        <Metrica etiqueta='Total en el ciclo' valor={lista.cargando ? '…' : total} icono='clipboard' />
        <Metrica etiqueta='Pendientes' valor={lista.cargando ? '…' : pendientes} icono='clock' />
        <Metrica etiqueta='Afectan el desempeño' valor={lista.cargando ? '…' : afectan} icono='circle-x' />
        <Metrica etiqueta='Urgentes pendientes' valor={lista.cargando ? '…' : urgentes} icono='alert-triangle' />
      </div>
      <div className='grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)]'>
        <Panel titulo='Canalizaciones' descripcion={ciclo ? `Ciclo ${ciclo}` : undefined}>
          <EstadoConsulta cargando={lista.cargando} error={lista.error} onReintentar={lista.recargar} />
          {!lista.cargando && !lista.error ? (
            <Tabla
              columnas={[
                { titulo: 'Folio', celda: (r: ApiReferral) => r.folio ?? '—' },
                { titulo: 'Fecha', celda: (r: ApiReferral) => formatearFecha(r.referralDate) },
                { titulo: 'Alumno', celda: (r: ApiReferral) => <span className='font-bold'>{nombre(r.studentId)?.nombreCompleto ?? `Alumno #${r.studentId}`}</span> },
                { titulo: 'Origen', celda: (r: ApiReferral) => etiquetasOrigen[r.informationSource] ?? r.informationSource },
                { titulo: 'Prioridad', celda: (r: ApiReferral) => <Insignia tono={tonoPrioridad(r.priority)}>{r.priority ? etiquetasPrioridad[r.priority] : 'Sin prioridad'}</Insignia> },
                { titulo: 'Estado', celda: (r: ApiReferral) => <Insignia tono={r.status === 'RECEIVED' ? 'verde' : 'ambar'}>{etiquetasEstadoCanalizacion[r.status]}</Insignia> },
              ]}
              filas={registros}
              clave={(r) => r.id}
              seleccionada={seleccionado}
              onSeleccionar={(r) => setSeleccionado(r.id)}
              vacio='No hay canalizaciones en este ciclo.'
            />
          ) : null}
        </Panel>
        {seleccionado ? (
          <DetalleCanalizacion key={seleccionado} id={seleccionado} nombre={nombre} onRecibida={lista.recargar} />
        ) : (
          <Panel titulo='Detalle'>
            <p className='text-sm text-[var(--sa-muted)]'>Selecciona una canalización.</p>
          </Panel>
        )}
      </div>
    </>
  )
}

function DetalleCanalizacion({ id, nombre, onRecibida }: { id: number; nombre: (id: number) => EstudianteApiDetalle | undefined; onRecibida: () => void }) {
  const detalle = useConsulta((signal) => referralsApi.get(id, signal), [id])
  const accion = useAccion()
  const r = detalle.datos
  const alumno = r ? nombre(r.studentId) : undefined

  const recibir = async () => {
    const actualizada = await accion.ejecutar(() => referralsApi.receive(id), 'Canalización marcada como recibida.')
    if (actualizada) {
      detalle.setDatos(actualizada)
      onRecibida()
    }
  }

  return (
    <Panel titulo={r?.folio ? `Canalización ${r.folio}` : 'Canalización'}>
      <EstadoConsulta cargando={detalle.cargando} error={detalle.error} onReintentar={detalle.recargar} />
      {r ? (
        <>
          <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
            <Dato etiqueta='Alumno'>{alumno ? `${alumno.nombreCompleto} · ${alumno.grado} ${alumno.grupo} · ${alumno.turno}` : `Alumno #${r.studentId}`}</Dato>
            <Dato etiqueta='Matrícula'>{alumno?.api.enrollmentNumber}</Dato>
            <Dato etiqueta='Origen'>{etiquetasOrigen[r.informationSource]}</Dato>
            <Dato etiqueta='Canaliza'>{r.evaluatorName}</Dato>
            <Dato etiqueta='Asignatura'>{r.teacherSubject}</Dato>
            <Dato etiqueta='Fecha'>{formatearFecha(r.referralDate)}</Dato>
            <Dato etiqueta='Afecta el desempeño'>{r.affectsAcademicPerformance ? 'Sí' : 'No (preventiva)'}</Dato>
            <Dato etiqueta='Prioridad'>{r.priority ? etiquetasPrioridad[r.priority] : null}</Dato>
          </div>
          <Dato etiqueta='Situación observada'>
            <span className='whitespace-pre-line'>{r.situationDescription}</span>
          </Dato>
          <Dato etiqueta='Motivo de canalización'>
            <span className='whitespace-pre-line'>{r.reasonForReferral}</span>
          </Dato>
          <Dato etiqueta='Manifestaciones'>
            {r.manifestations && r.manifestations.length ? r.manifestations.map((m) => etiquetasManifestacion[m] ?? m).join(', ') : null}
          </Dato>
          <p className='text-xs text-[var(--sa-muted)]'>Registrada {formatearFechaHora(r.createdAt)}</p>
          <Aviso tono='error'>{accion.error}</Aviso>
          <Aviso tono='exito'>{accion.exito}</Aviso>
          <div className='flex flex-wrap gap-2'>
            {r.status === 'PENDING' ? (
              <Boton icono='circle-check' cargando={accion.enviando} onClick={() => void recibir()}>
                Marcar como recibida
              </Boton>
            ) : (
              <Insignia tono='verde'>Recibida</Insignia>
            )}
            <Boton variante='secundario' icono='file-signature' onClick={() => (window.location.hash = `#expediente?alumno=${r.studentId}`)}>
              Valoración
            </Boton>
            <Boton variante='secundario' icono='folder' onClick={() => (window.location.hash = `#documentos?alumno=${r.studentId}`)}>
              Expediente
            </Boton>
          </div>
        </>
      ) : null}
    </Panel>
  )
}

function Transferencias({ nombre }: { nombre: (id: number) => string }) {
  const [estado, setEstado] = useState<ApiTransferStatus | ''>('PENDING')
  const lista = useConsulta((signal) => transfersApi.list({ status: estado || undefined }, signal), [estado])
  const accion = useAccion()
  const recibir = async (t: ApiTransfer) => {
    const ok = await accion.ejecutar(() => transfersApi.receive(t.id), 'Transferencia marcada como recibida.')
    if (ok) lista.recargar()
  }
  return (
    <Panel
      titulo='Transferencias'
      acciones={
        <CampoSelect etiqueta='Estado' value={estado} onChange={(e) => setEstado(e.target.value as ApiTransferStatus | '')}>
          <option value=''>Todas</option>
          <option value='PENDING'>Pendientes</option>
          <option value='RECEIVED'>Recibidas</option>
        </CampoSelect>
      }
    >
      <EstadoConsulta cargando={lista.cargando} error={lista.error} onReintentar={lista.recargar} />
      <Aviso tono='error'>{accion.error}</Aviso>
      <Aviso tono='exito'>{accion.exito}</Aviso>
      {!lista.cargando && !lista.error ? (
        <Tabla
          columnas={[
            { titulo: 'Fecha', celda: (t: ApiTransfer) => formatearFechaHora(t.createdAt) },
            { titulo: 'Alumno', celda: (t: ApiTransfer) => <span className='font-bold'>{nombre(t.studentId)}</span> },
            { titulo: 'Motivo', celda: (t: ApiTransfer) => <span className='whitespace-pre-line'>{t.reason}</span> },
            { titulo: 'Estado', celda: (t: ApiTransfer) => <Insignia tono={t.status === 'RECEIVED' ? 'verde' : 'ambar'}>{etiquetasEstadoCanalizacion[t.status]}</Insignia> },
            {
              titulo: '',
              celda: (t: ApiTransfer) =>
                t.status === 'PENDING' ? (
                  <Boton variante='secundario' disabled={accion.enviando} onClick={() => void recibir(t)}>
                    Recibir
                  </Boton>
                ) : null,
            },
          ]}
          filas={(lista.datos ?? []).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt))}
          clave={(t) => t.id}
          vacio='No hay transferencias.'
        />
      ) : null}
    </Panel>
  )
}
