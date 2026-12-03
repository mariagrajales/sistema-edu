import { useMemo, useState } from 'react'
import { PaginaRol } from '../../../Portal/shared/templates/PaginaRol'
import { teachersApi, usersApi, type ApiRole, type ApiUser } from '../../../utils/services/sigeanApi'
import { etiquetasRol } from '../../../utils/services/etiquetas'
import { useAccion, useConsulta } from '../../../utils/ui/useConsulta'
import { Aviso, Boton, CampoSelect, CampoTexto, Encabezado, EstadoConsulta, Insignia, Panel, Tabla } from '../../../utils/ui/componentes'

export function DirectorioPersonalPage() {
  const usuarios = useConsulta((signal) => usersApi.list(signal), [])
  const docentes = useConsulta((signal) => teachersApi.list(signal), [])
  const [busqueda, setBusqueda] = useState('')
  const [rol, setRol] = useState<ApiRole | ''>('')
  const [seleccionado, setSeleccionado] = useState<ApiUser | null>(null)

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    return (usuarios.datos ?? [])
      .filter((u) => !rol || u.role === rol)
      .filter(
        (u) =>
          !texto ||
          (u.fullName ?? '').toLowerCase().includes(texto) ||
          u.email.toLowerCase().includes(texto) ||
          u.username.toLowerCase().includes(texto)
      )
      .sort((a, b) => (a.fullName ?? a.username).localeCompare(b.fullName ?? b.username))
  }, [usuarios.datos, busqueda, rol])

  const nombreDocente = (id: number | null) => {
    if (!id) return '—'
    const d = docentes.datos?.find((x) => x.id === id)
    return d ? `${d.firstName} ${d.lastName}` : `#${id}`
  }

  return (
    <PaginaRol roleKey='administrador' vista='DIRECTORIO DE PERSONAL Y CUENTAS' activeKey='directorio'>
      <Encabezado
        titulo='Directorio de personal y cuentas'
        icono='users'
        descripcion='Cuentas con acceso al sistema. Para un maestro, primero regístralo en Docentes y Grupos.'
        acciones={
          <Boton icono='plus' onClick={() => (window.location.hash = '#administrador/alta')}>
            Crear cuenta
          </Boton>
        }
      />
      <div className='grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,400px)]'>
        <Panel titulo='Cuentas'>
          <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
            <CampoTexto etiqueta='Buscar' placeholder='Nombre, usuario o correo' value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
            <CampoSelect etiqueta='Rol' value={rol} onChange={(e) => setRol(e.target.value as ApiRole | '')}>
              <option value=''>Todos</option>
              {(Object.keys(etiquetasRol) as ApiRole[]).map((r) => (
                <option key={r} value={r}>
                  {etiquetasRol[r]}
                </option>
              ))}
            </CampoSelect>
          </div>
          <EstadoConsulta cargando={usuarios.cargando} error={usuarios.error} onReintentar={usuarios.recargar} />
          {!usuarios.cargando && !usuarios.error ? (
            <Tabla
              columnas={[
                { titulo: 'Nombre', celda: (u: ApiUser) => <span className='font-bold'>{u.fullName ?? u.username}</span> },
                { titulo: 'Correo', celda: (u: ApiUser) => u.email },
                { titulo: 'Rol', celda: (u: ApiUser) => etiquetasRol[u.role] ?? u.role },
                { titulo: 'Docente', celda: (u: ApiUser) => (u.role === 'TEACHER' ? nombreDocente(u.teacherId) : '—') },
                {
                  titulo: 'Estado',
                  celda: (u: ApiUser) => (
                    <div className='flex flex-wrap gap-1'>
                      <Insignia tono={u.active ? 'verde' : 'gris'}>{u.active ? 'Activa' : 'Inactiva'}</Insignia>
                      {u.mustChangePassword ? <Insignia tono='ambar'>Contraseña temporal</Insignia> : null}
                    </div>
                  ),
                },
              ]}
              filas={filtrados}
              clave={(u) => u.id}
              seleccionada={seleccionado?.id ?? null}
              onSeleccionar={setSeleccionado}
              vacio='No hay cuentas que coincidan.'
            />
          ) : null}
        </Panel>
        {seleccionado ? (
          <ContrasenaTemporal
            key={seleccionado.id}
            usuario={seleccionado}
            onActualizado={(u) => {
              setSeleccionado(u)
              usuarios.recargar()
            }}
          />
        ) : (
          <Panel titulo='Contraseña temporal'>
            <p className='text-sm text-[var(--sa-muted)]'>Selecciona una cuenta para asignarle una contraseña temporal. La persona deberá cambiarla al entrar.</p>
          </Panel>
        )}
      </div>
    </PaginaRol>
  )
}

function ContrasenaTemporal({ usuario, onActualizado }: { usuario: ApiUser; onActualizado: (u: ApiUser) => void }) {
  const [temporal, setTemporal] = useState('')
  const accion = useAccion()
  const guardar = async () => {
    if (temporal.length < 8) return accion.marcarError('La contraseña temporal debe tener al menos 8 caracteres.', ['temporaryPassword'])
    const resultado = await accion.ejecutar(
      () => usersApi.assignTemporaryPassword(usuario.id, temporal),
      'Contraseña temporal asignada. Entrégala a la persona; deberá cambiarla al iniciar sesión.'
    )
    if (resultado) {
      setTemporal('')
      onActualizado(resultado)
    }
  }
  return (
    <Panel titulo='Contraseña temporal' descripcion={`${usuario.fullName ?? usuario.username} · ${usuario.email}`}>
      <form
        className='flex flex-col gap-4'
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void guardar()
        }}
      >
        <CampoTexto
          etiqueta='Nueva contraseña temporal'
          type='text'
          autoComplete='off'
          requerido
          value={temporal}
          error={accion.tieneError('temporaryPassword')}
          onChange={(e) => setTemporal(e.target.value)}
        />
        <Aviso tono='error'>{accion.error}</Aviso>
        <Aviso tono='exito'>{accion.exito}</Aviso>
        <Boton type='submit' icono='key' cargando={accion.enviando} className='w-fit'>
          Asignar contraseña temporal
        </Boton>
      </form>
    </Panel>
  )
}
