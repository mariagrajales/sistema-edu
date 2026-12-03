import { useState } from 'react'
import { PaginaRol } from '../../Portal/shared/templates/PaginaRol'
import { sensoryPassesApi, type ApiSensoryPassValidation, type ApiSensoryPassVerification, type ApiValidationResult } from '../../utils/services/sigeanApi'
import { etiquetasResultadoValidacion, etiquetasTipoPase } from '../../utils/services/etiquetas'
import { formatearFechaHora } from '../../utils/services/formato'
import { useAccion, useConsulta } from '../../utils/ui/useConsulta'
import { Aviso, Boton, CampoTexto, Dato, Encabezado, EstadoConsulta, Insignia, Panel, Tabla } from '../../utils/ui/componentes'

export function ValidarPasePage() {
  const [folio, setFolio] = useState('')
  const [pase, setPase] = useState<ApiSensoryPassVerification | null>(null)
  const busqueda = useAccion()

  const buscar = async () => {
    const valor = folio.trim()
    if (!valor) return busqueda.marcarError('Escribe o escanea el folio del pase.', ['folio'])
    setPase(null)
    const encontrado = await busqueda.ejecutar(() => sensoryPassesApi.byFolio(valor))
    if (encontrado) setPase(encontrado)
  }

  return (
    <PaginaRol roleKey='prefectura' vista='VALIDAR PASE' activeKey='validar'>
      <Encabezado titulo='Validar pase' icono='qr-code' descripcion='Escribe el folio o escanéalo con un lector de QR: el lector escribe el folio en el campo.' />
      <Panel>
        <form
          className='flex flex-wrap items-end gap-2'
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            void buscar()
          }}
        >
          <CampoTexto className='min-w-[260px] flex-1' etiqueta='Folio' autoFocus value={folio} error={busqueda.tieneError('folio')} onChange={(e) => setFolio(e.target.value)} />
          <Boton type='submit' icono='search' cargando={busqueda.enviando}>
            Buscar
          </Boton>
        </form>
        <Aviso tono='error'>{busqueda.error}</Aviso>
      </Panel>
      {pase ? <DetallePase key={pase.id} pase={pase} onActualizar={() => void buscar()} /> : null}
    </PaginaRol>
  )
}

function DetallePase({ pase, onActualizar }: { pase: ApiSensoryPassVerification; onActualizar: () => void }) {
  const historial = useConsulta((signal) => sensoryPassesApi.validations(pase.id, signal), [pase.id])
  const accion = useAccion()
  const validar = async (result: ApiValidationResult) => {
    const ok = await accion.ejecutar(() => sensoryPassesApi.validate(pase.id, result), `Validación registrada: ${etiquetasResultadoValidacion[result]}.`)
    if (ok) {
      historial.recargar()
      onActualizar()
    }
  }
  return (
    <div className='grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2'>
      <Panel titulo={`Pase ${pase.folio}`}>
        <div className='flex flex-wrap gap-2'>
          {pase.active ? <Insignia tono='verde'>Vigente</Insignia> : <Insignia tono='rojo'>Cerrado</Insignia>}
          {pase.alreadyAuthorized ? <Insignia tono='azul'>Ya autorizado</Insignia> : null}
        </div>
        <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
          <Dato etiqueta='Alumno'>{`${pase.studentFirstName} ${pase.studentLastName}`}</Dato>
          <Dato etiqueta='Tipo'>{etiquetasTipoPase[pase.passType]}</Dato>
          <Dato etiqueta='Motivo'>{pase.reason}</Dato>
          <Dato etiqueta='Salida'>{formatearFechaHora(pase.departedAt)}</Dato>
          <Dato etiqueta='Regreso'>{pase.returnedAt ? formatearFechaHora(pase.returnedAt) : null}</Dato>
        </div>
        <div className='flex flex-wrap gap-2'>
          <Boton icono='circle-check' disabled={accion.enviando} onClick={() => void validar('AUTHORIZED')}>
            Autorizado
          </Boton>
          <Boton variante='secundario' icono='clock' disabled={accion.enviando} onClick={() => void validar('EXPIRED')}>
            Vencido
          </Boton>
          <Boton variante='peligro' icono='alert-triangle' disabled={accion.enviando} onClick={() => void validar('REQUIRES_ASSISTANCE')}>
            Requiere asistencia
          </Boton>
        </div>
        <Aviso tono='error'>{accion.error}</Aviso>
        <Aviso tono='exito'>{accion.exito}</Aviso>
      </Panel>
      <Panel titulo='Historial de validaciones'>
        <EstadoConsulta cargando={historial.cargando} error={historial.error} onReintentar={historial.recargar} />
        {!historial.cargando && !historial.error ? (
          <Tabla
            columnas={[
              { titulo: 'Fecha', celda: (v: ApiSensoryPassValidation) => formatearFechaHora(v.validatedAt) },
              { titulo: 'Resultado', celda: (v: ApiSensoryPassValidation) => etiquetasResultadoValidacion[v.result] },
            ]}
            filas={historial.datos ?? []}
            clave={(v) => v.id}
            vacio='Sin validaciones.'
          />
        ) : null}
      </Panel>
    </div>
  )
}
