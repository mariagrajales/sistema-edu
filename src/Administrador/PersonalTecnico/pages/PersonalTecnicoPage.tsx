import { useMemo, useState } from 'react'
import { PaginaRol } from '../../../Portal/shared/templates/PaginaRol'
import { technicalStaffApi, type ApiTechnicalStaff } from '../../../utils/services/sigeanApi'
import { invalidarPersonalTecnico } from '../../../utils/services/catalogosApi'
import { useAccion, useConsulta } from '../../../utils/ui/useConsulta'
import { Aviso, Boton, CampoTexto, Encabezado, EstadoConsulta, Panel, Tabla } from '../../../utils/ui/componentes'

export function PersonalTecnicoPage() {
  const personal = useConsulta((signal) => technicalStaffApi.list(signal), [])
  const [seleccionado, setSeleccionado] = useState<ApiTechnicalStaff | null>(null)
  const [nombre, setNombre] = useState('')
  const [apellidos, setApellidos] = useState('')
  const [puesto, setPuesto] = useState('')
  const accion = useAccion()

  const lista = useMemo(
    () => (personal.datos ?? []).slice().sort((a, b) => `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`)),
    [personal.datos]
  )

  const editar = (registro: ApiTechnicalStaff | null) => {
    accion.limpiar()
    setSeleccionado(registro)
    setNombre(registro?.firstName ?? '')
    setApellidos(registro?.lastName ?? '')
    setPuesto(registro?.jobTitle ?? '')
  }

  const guardar = async () => {
    const faltan = [!nombre.trim() && 'firstName', !apellidos.trim() && 'lastName', !puesto.trim() && 'jobTitle'].filter(Boolean) as string[]
    if (faltan.length) return accion.marcarError('Falta llenar los campos marcados.', faltan)
    const cuerpo = { firstName: nombre.trim(), lastName: apellidos.trim(), jobTitle: puesto.trim() }
    const resultado = await accion.ejecutar(
      () => (seleccionado ? technicalStaffApi.update(seleccionado.id, cuerpo) : technicalStaffApi.create(cuerpo)),
      seleccionado ? 'Registro actualizado.' : 'Registro creado.'
    )
    if (resultado) {
      invalidarPersonalTecnico()
      setSeleccionado(resultado)
      personal.recargar()
    }
  }

  return (
    <PaginaRol roleKey='administrador' vista='PSICÓLOGOS Y PERSONAL TÉCNICO' activeKey='personal-tecnico'>
      <Encabezado
        titulo='Psicólogos y personal técnico'
        icono='brain'
        descripcion='Sin personal técnico registrado no se pueden pedir citas a psicología.'
        acciones={
          <Boton icono='plus' onClick={() => editar(null)}>
            Nuevo registro
          </Boton>
        }
      />
      <div className='grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)]'>
        <Panel titulo='Personal registrado'>
          <EstadoConsulta cargando={personal.cargando} error={personal.error} onReintentar={personal.recargar} />
          {!personal.cargando && !personal.error ? (
            <Tabla
              columnas={[
                { titulo: 'Apellidos', celda: (d: ApiTechnicalStaff) => d.lastName },
                { titulo: 'Nombre', celda: (d: ApiTechnicalStaff) => d.firstName },
                { titulo: 'Puesto', celda: (d: ApiTechnicalStaff) => d.jobTitle },
              ]}
              filas={lista}
              clave={(d) => d.id}
              seleccionada={seleccionado?.id ?? null}
              onSeleccionar={editar}
              vacio='No hay personal técnico registrado.'
            />
          ) : null}
        </Panel>
        <Panel titulo={seleccionado ? 'Corregir registro' : 'Registrar psicólogo o personal técnico'}>
          <form
            className='flex flex-col gap-4'
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              void guardar()
            }}
          >
            <CampoTexto etiqueta='Nombre(s)' requerido value={nombre} error={accion.tieneError('firstName')} onChange={(e) => setNombre(e.target.value)} />
            <CampoTexto etiqueta='Apellidos' requerido value={apellidos} error={accion.tieneError('lastName')} onChange={(e) => setApellidos(e.target.value)} />
            <CampoTexto etiqueta='Puesto' requerido placeholder='Psicóloga, trabajo social…' value={puesto} error={accion.tieneError('jobTitle')} onChange={(e) => setPuesto(e.target.value)} />
            <Aviso tono='error'>{accion.error}</Aviso>
            <Aviso tono='exito'>{accion.exito}</Aviso>
            <div className='flex flex-wrap gap-2'>
              <Boton type='submit' icono='save' cargando={accion.enviando}>
                {seleccionado ? 'Guardar cambios' : 'Registrar'}
              </Boton>
              {seleccionado ? (
                <Boton variante='secundario' onClick={() => editar(null)}>
                  Cancelar
                </Boton>
              ) : null}
            </div>
          </form>
        </Panel>
      </div>
    </PaginaRol>
  )
}
