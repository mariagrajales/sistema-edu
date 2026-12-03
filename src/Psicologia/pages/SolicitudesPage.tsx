import { PaginaRol } from '../../Portal/shared/templates/PaginaRol'
import { supportRequestsApi, type ApiSupportRequest } from '../../utils/services/sigeanApi'
import { useAccion, useConsulta } from '../../utils/ui/useConsulta'
import { Aviso, Boton, Encabezado, EstadoConsulta, Panel } from '../../utils/ui/componentes'
import { TablaSolicitudes } from '../../Prefectura/pages/ApoyoPage'

export function SolicitudesPage() {
  const solicitudes = useConsulta((signal) => supportRequestsApi.list(signal), [])
  const accion = useAccion()
  const atender = async (s: ApiSupportRequest) => {
    const ok = await accion.ejecutar(() => supportRequestsApi.attend(s.id), 'Solicitud marcada como atendida.')
    if (ok) solicitudes.recargar()
  }
  const ordenadas = (solicitudes.datos ?? []).slice().sort((a, b) => Number(Boolean(a.attendedAt)) - Number(Boolean(b.attendedAt)) || b.requestedAt.localeCompare(a.requestedAt))
  return (
    <PaginaRol roleKey='psicologia' vista='SOLICITUDES DE PREFECTURA' activeKey='solicitudes'>
      <Encabezado titulo='Solicitudes de apoyo de prefectura' icono='inbox' />
      <Panel>
        <EstadoConsulta cargando={solicitudes.cargando} error={solicitudes.error} onReintentar={solicitudes.recargar} />
        <Aviso tono='error'>{accion.error}</Aviso>
        <Aviso tono='exito'>{accion.exito}</Aviso>
        {!solicitudes.cargando && !solicitudes.error ? (
          <TablaSolicitudes
            filas={ordenadas}
            acciones={(s) =>
              s.attendedAt ? null : (
                <Boton variante='secundario' disabled={accion.enviando} onClick={() => void atender(s)}>
                  Marcar atendida
                </Boton>
              )
            }
          />
        ) : null}
      </Panel>
    </PaginaRol>
  )
}
