import { technicalStaffApi, type ApiTechnicalStaff } from '../../utils/services/sigeanApi'
import { useConsulta } from '../../utils/ui/useConsulta'
import { Boton, Encabezado, EstadoConsulta, Panel, Tabla } from '../../utils/ui/componentes'

export function ContactoPage() {
  const personal = useConsulta((signal) => technicalStaffApi.list(signal), [])
  return (
    <div className='mx-auto flex w-full max-w-[1000px] flex-col gap-5'>
      <Encabezado
        titulo='Contacto directo SEE'
        icono='phone'
        descripcion='Psicólogos y personal técnico del plantel.'
        acciones={
          <>
            <Boton variante='secundario' icono='calendar' onClick={() => (window.location.hash = '#maestros/citas')}>
              Pedir cita
            </Boton>
            <Boton icono='link' onClick={() => (window.location.hash = '#maestros/canalizaciones')}>
              Canalizar
            </Boton>
          </>
        }
      />
      <Panel>
        <EstadoConsulta cargando={personal.cargando} error={personal.error} onReintentar={personal.recargar} />
        {!personal.cargando && !personal.error ? (
          <Tabla
            columnas={[
              { titulo: 'Nombre', celda: (p: ApiTechnicalStaff) => <span className='font-bold'>{`${p.firstName} ${p.lastName}`}</span> },
              { titulo: 'Puesto', celda: (p: ApiTechnicalStaff) => p.jobTitle },
            ]}
            filas={personal.datos ?? []}
            clave={(p) => p.id}
            vacio='No hay personal técnico registrado.'
          />
        ) : null}
      </Panel>
    </div>
  )
}
