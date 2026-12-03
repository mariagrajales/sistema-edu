import { useState } from 'react'
import { PaginaRol } from '../../../Portal/shared/templates/PaginaRol'
import { auditEntriesApi, usersApi, type ApiAuditAction, type ApiAuditEntry } from '../../../utils/services/sigeanApi'
import { etiquetasAccionAuditoria, etiquetasRol } from '../../../utils/services/etiquetas'
import { formatearFechaHora } from '../../../utils/services/formato'
import { useConsulta } from '../../../utils/ui/useConsulta'
import { Boton, CampoSelect, CampoTexto, Encabezado, EstadoConsulta, Insignia, Panel, Tabla } from '../../../utils/ui/componentes'

const TAMANO_PAGINA = 50

interface Filtros {
  from: string
  to: string
  userId: string
  studentId: string
  action: ApiAuditAction | ''
}

const filtrosVacios: Filtros = { from: '', to: '', userId: '', studentId: '', action: '' }

export function BitacoraAuditoriaPage() {
  const usuarios = useConsulta((signal) => usersApi.list(signal), [])
  const [borrador, setBorrador] = useState<Filtros>(filtrosVacios)
  const [filtros, setFiltros] = useState<Filtros>(filtrosVacios)
  const [pagina, setPagina] = useState(0)

  const historial = useConsulta(
    (signal) =>
      auditEntriesApi.search(
        {
          from: filtros.from || undefined,
          to: filtros.to || undefined,
          userId: filtros.userId ? Number(filtros.userId) : undefined,
          studentId: filtros.studentId ? Number(filtros.studentId) : undefined,
          action: filtros.action || undefined,
          page: pagina,
          size: TAMANO_PAGINA,
        },
        signal
      ),
    [filtros, pagina]
  )

  const total = historial.datos?.totalEntries ?? 0
  const paginas = Math.max(1, Math.ceil(total / TAMANO_PAGINA))

  return (
    <PaginaRol roleKey='administrador' vista='BITÁCORA DE ACCESOS' activeKey='bitacora'>
      <Encabezado titulo='Bitácora de accesos' icono='file-text' descripcion='Historial de acciones registradas por el sistema.' />
      <Panel titulo='Filtros'>
        <form
          className='grid grid-cols-1 gap-3 md:grid-cols-3 xl:grid-cols-6'
          onSubmit={(e) => {
            e.preventDefault()
            setPagina(0)
            setFiltros(borrador)
          }}
        >
          <CampoTexto etiqueta='Desde' type='date' value={borrador.from} onChange={(e) => setBorrador({ ...borrador, from: e.target.value })} />
          <CampoTexto etiqueta='Hasta' type='date' value={borrador.to} onChange={(e) => setBorrador({ ...borrador, to: e.target.value })} />
          <CampoSelect etiqueta='Usuario' value={borrador.userId} onChange={(e) => setBorrador({ ...borrador, userId: e.target.value })}>
            <option value=''>Todos</option>
            {(usuarios.datos ?? []).map((u) => (
              <option key={u.id} value={u.id}>
                {u.fullName ?? u.username}
              </option>
            ))}
          </CampoSelect>
          <CampoTexto etiqueta='ID de alumno' inputMode='numeric' value={borrador.studentId} onChange={(e) => setBorrador({ ...borrador, studentId: e.target.value.replace(/\D/g, '') })} />
          <CampoSelect etiqueta='Acción' value={borrador.action} onChange={(e) => setBorrador({ ...borrador, action: e.target.value as ApiAuditAction | '' })}>
            <option value=''>Todas</option>
            {(Object.keys(etiquetasAccionAuditoria) as ApiAuditAction[]).map((a) => (
              <option key={a} value={a}>
                {etiquetasAccionAuditoria[a]}
              </option>
            ))}
          </CampoSelect>
          <div className='flex items-end gap-2'>
            <Boton type='submit' icono='search'>
              Filtrar
            </Boton>
            <Boton
              variante='secundario'
              onClick={() => {
                setBorrador(filtrosVacios)
                setFiltros(filtrosVacios)
                setPagina(0)
              }}
            >
              Limpiar
            </Boton>
          </div>
        </form>
      </Panel>
      <Panel titulo={`Registros (${total})`}>
        <EstadoConsulta cargando={historial.cargando} error={historial.error} onReintentar={historial.recargar} />
        {!historial.cargando && !historial.error ? (
          <>
            <Tabla
              columnas={[
                { titulo: 'Fecha', celda: (e: ApiAuditEntry) => formatearFechaHora(e.occurredAt) },
                { titulo: 'Usuario', celda: (e: ApiAuditEntry) => e.userFullName ?? (e.userId ? `#${e.userId}` : '—') },
                { titulo: 'Rol', celda: (e: ApiAuditEntry) => (e.userRole ? etiquetasRol[e.userRole] : '—') },
                {
                  titulo: 'Acción',
                  celda: (e: ApiAuditEntry) => (
                    <Insignia tono={e.action === 'DENIED_ACCESS' ? 'rojo' : e.action === 'DELETE' ? 'ambar' : 'azul'}>
                      {etiquetasAccionAuditoria[e.action] ?? e.action}
                    </Insignia>
                  ),
                },
                { titulo: 'Recurso', celda: (e: ApiAuditEntry) => <code className='text-xs'>{`${e.httpMethod} ${e.resourcePath}`}</code> },
                { titulo: 'Alumno', celda: (e: ApiAuditEntry) => e.studentId ?? '—' },
              ]}
              filas={historial.datos?.entries ?? []}
              clave={(e) => e.id}
              vacio='No hay registros con esos filtros.'
            />
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <span className='text-sm text-[var(--sa-muted)]'>
                Página {pagina + 1} de {paginas}
              </span>
              <div className='flex gap-2'>
                <Boton variante='secundario' icono='chevron-left' disabled={pagina === 0} onClick={() => setPagina((p) => p - 1)}>
                  Anterior
                </Boton>
                <Boton variante='secundario' disabled={pagina + 1 >= paginas} onClick={() => setPagina((p) => p + 1)}>
                  Siguiente
                </Boton>
              </div>
            </div>
          </>
        ) : null}
      </Panel>
    </PaginaRol>
  )
}
