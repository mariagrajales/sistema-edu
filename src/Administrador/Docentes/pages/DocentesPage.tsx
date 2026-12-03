import { useEffect, useMemo, useState } from 'react'
import { PaginaRol } from '../../../Portal/shared/templates/PaginaRol'
import { teachersApi, type ApiTeacher, type ApiTeacherGroup } from '../../../utils/services/sigeanApi'
import { obtenerCatalogos, type Catalogos } from '../../../utils/services/catalogosApi'
import { etiquetasTurno } from '../../../utils/services/etiquetas'
import { useAccion, useConsulta } from '../../../utils/ui/useConsulta'
import { Aviso, Boton, CampoTexto, Casilla, Encabezado, EstadoConsulta, Panel, Tabla } from '../../../utils/ui/componentes'

function claveGrupo(g: ApiTeacherGroup) {
  return `${g.gradeId}-${g.schoolGroupId}`
}

export function DocentesPage() {
  const docentes = useConsulta((signal) => teachersApi.list(signal), [])
  const catalogos = useConsulta(() => obtenerCatalogos(), [])
  const [seleccionado, setSeleccionado] = useState<ApiTeacher | null>(null)
  const [nombre, setNombre] = useState('')
  const [apellidos, setApellidos] = useState('')
  const accion = useAccion()

  const lista = useMemo(
    () => (docentes.datos ?? []).slice().sort((a, b) => `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`)),
    [docentes.datos]
  )

  const editar = (docente: ApiTeacher | null) => {
    accion.limpiar()
    setSeleccionado(docente)
    setNombre(docente?.firstName ?? '')
    setApellidos(docente?.lastName ?? '')
  }

  const guardar = async () => {
    const faltan = [!nombre.trim() && 'firstName', !apellidos.trim() && 'lastName'].filter(Boolean) as string[]
    if (faltan.length) return accion.marcarError('Falta llenar: nombre, apellidos.', faltan)
    const cuerpo = { firstName: nombre.trim(), lastName: apellidos.trim() }
    const resultado = await accion.ejecutar(
      () => (seleccionado ? teachersApi.update(seleccionado.id, cuerpo) : teachersApi.create(cuerpo)),
      seleccionado ? 'Docente actualizado.' : 'Docente registrado. Ahora asígnale sus grupos.'
    )
    if (resultado) {
      setSeleccionado(resultado)
      docentes.recargar()
    }
  }

  return (
    <PaginaRol roleKey='administrador' vista='DOCENTES Y GRUPOS' activeKey='docentes'>
      <Encabezado
        titulo='Docentes y grupos'
        icono='graduation-cap'
        descripcion='Para dar de alta a un maestro: regístralo aquí, asígnale sus grupos y después crea su cuenta en el Directorio de Personal con este docente vinculado. Sin grupos no ve a ningún alumno.'
        acciones={
          <Boton icono='plus' onClick={() => editar(null)}>
            Nuevo docente
          </Boton>
        }
      />
      <div className='grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'>
        <Panel titulo='Docentes registrados'>
          <EstadoConsulta cargando={docentes.cargando} error={docentes.error} onReintentar={docentes.recargar} />
          {!docentes.cargando && !docentes.error ? (
            <Tabla
              columnas={[
                { titulo: 'Apellidos', celda: (d: ApiTeacher) => d.lastName },
                { titulo: 'Nombre', celda: (d: ApiTeacher) => d.firstName },
                { titulo: 'ID', celda: (d: ApiTeacher) => d.id },
              ]}
              filas={lista}
              clave={(d) => d.id}
              seleccionada={seleccionado?.id ?? null}
              onSeleccionar={editar}
              vacio='No hay docentes registrados.'
            />
          ) : null}
        </Panel>
        <div className='flex min-w-0 flex-col gap-5'>
          <Panel titulo={seleccionado ? 'Corregir docente' : 'Registrar docente'}>
            <form
              className='flex flex-col gap-4'
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                void guardar()
              }}
            >
              <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                <CampoTexto etiqueta='Nombre(s)' requerido value={nombre} error={accion.tieneError('firstName')} onChange={(e) => setNombre(e.target.value)} />
                <CampoTexto etiqueta='Apellidos' requerido value={apellidos} error={accion.tieneError('lastName')} onChange={(e) => setApellidos(e.target.value)} />
              </div>
              <Aviso tono='error'>{accion.error}</Aviso>
              <Aviso tono='exito'>{accion.exito}</Aviso>
              <div className='flex flex-wrap gap-2'>
                <Boton type='submit' icono='save' cargando={accion.enviando}>
                  {seleccionado ? 'Guardar cambios' : 'Registrar docente'}
                </Boton>
                {seleccionado ? (
                  <Boton variante='secundario' onClick={() => editar(null)}>
                    Cancelar
                  </Boton>
                ) : null}
              </div>
            </form>
          </Panel>
          {seleccionado && catalogos.datos ? <GruposDocente docente={seleccionado} catalogos={catalogos.datos} /> : null}
          {catalogos.error ? <Aviso tono='error'>{catalogos.error}</Aviso> : null}
        </div>
      </div>
    </PaginaRol>
  )
}

function GruposDocente({ docente, catalogos }: { docente: ApiTeacher; catalogos: Catalogos }) {
  const asignados = useConsulta((signal) => teachersApi.groups(docente.id, signal), [docente.id])
  const [marcados, setMarcados] = useState<Set<string>>(new Set())
  const accion = useAccion()

  useEffect(() => {
    setMarcados(new Set((asignados.datos ?? []).map(claveGrupo)))
  }, [asignados.datos])

  const grados = catalogos.grados.slice().sort((a, b) => a.gradeNumber - b.gradeNumber)
  const grupos = catalogos.grupos.slice().sort((a, b) => a.letter.localeCompare(b.letter))

  const alternar = (clave: string, valor: boolean) => {
    setMarcados((previo) => {
      const siguiente = new Set(previo)
      if (valor) siguiente.add(clave)
      else siguiente.delete(clave)
      return siguiente
    })
  }

  const guardar = async () => {
    const cuerpo = Array.from(marcados).map((clave) => {
      const [gradeId, schoolGroupId] = clave.split('-').map(Number)
      return { gradeId, schoolGroupId }
    })
    const resultado = await accion.ejecutar(() => teachersApi.replaceGroups(docente.id, cuerpo), 'Grupos asignados.')
    if (resultado) asignados.setDatos(resultado)
  }

  return (
    <Panel titulo={`Grupos de ${docente.firstName} ${docente.lastName}`} descripcion='Marca los grupos que atiende. Al guardar se reemplaza la lista completa.'>
      <EstadoConsulta cargando={asignados.cargando} error={asignados.error} onReintentar={asignados.recargar} />
      {!asignados.cargando && !asignados.error ? (
        <div className='flex flex-col gap-4'>
          {grados.map((grado) => (
            <fieldset key={grado.id} className='flex flex-col gap-1'>
              <legend className='text-sm font-extrabold'>{grado.gradeNumber}° grado</legend>
              <div className='flex flex-wrap gap-x-4'>
                {grupos.map((grupo) => {
                  const clave = `${grado.id}-${grupo.id}`
                  return (
                    <Casilla
                      key={clave}
                      etiqueta={`${grupo.letter} (${etiquetasTurno[grupo.shift]})`}
                      checked={marcados.has(clave)}
                      onChange={(valor) => alternar(clave, valor)}
                    />
                  )
                })}
              </div>
            </fieldset>
          ))}
          <Aviso tono='error'>{accion.error}</Aviso>
          <Aviso tono='exito'>{accion.exito}</Aviso>
          <Boton icono='save' cargando={accion.enviando} onClick={() => void guardar()} className='w-fit'>
            Guardar grupos
          </Boton>
        </div>
      ) : null}
    </Panel>
  )
}
