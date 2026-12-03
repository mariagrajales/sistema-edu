import { useState } from 'react'
import { PaginaRol } from '../../../Portal/shared/templates/PaginaRol'
import { teachersApi, usersApi, type ApiRole } from '../../../utils/services/sigeanApi'
import { etiquetasRol } from '../../../utils/services/etiquetas'
import { useAccion, useConsulta } from '../../../utils/ui/useConsulta'
import { Aviso, Boton, CampoSelect, CampoTexto, Encabezado, Panel } from '../../../utils/ui/componentes'

function generarPassword(): string {
  const caracteres = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%*'
  const valores = new Uint32Array(14)
  crypto.getRandomValues(valores)
  return Array.from(valores, (v) => caracteres[v % caracteres.length]).join('')
}

export function AltaColaboradorPage() {
  const docentes = useConsulta((signal) => teachersApi.list(signal), [])
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState(generarPassword)
  const [role, setRole] = useState<ApiRole | ''>('')
  const [teacherId, setTeacherId] = useState('')
  const accion = useAccion()

  const crear = async () => {
    const correo = email.trim().toLowerCase()
    const usuario = (username.trim() || correo.split('@')[0]).toLowerCase()
    const faltan = [
      !fullName.trim() && 'fullName',
      !correo && 'email',
      !usuario && 'username',
      !password && 'password',
      !role && 'role',
      role === 'TEACHER' && !teacherId && 'teacherId',
    ].filter(Boolean) as string[]
    if (faltan.length) return accion.marcarError('Falta llenar los campos marcados.', faltan)
    if (password.length < 8) return accion.marcarError('La contraseña debe tener al menos 8 caracteres.', ['password'])
    const creado = await accion.ejecutar(() =>
      usersApi.register({
        username: usuario,
        email: correo,
        fullName: fullName.trim(),
        password,
        role: role as ApiRole,
        teacherId: role === 'TEACHER' ? Number(teacherId) : null,
      })
    )
    if (creado) {
      accion.setExito(`Cuenta creada para ${creado.fullName ?? creado.username} (${creado.email}). Contraseña inicial: ${password}`)
      setFullName('')
      setEmail('')
      setUsername('')
      setRole('')
      setTeacherId('')
      setPassword(generarPassword())
    }
  }

  return (
    <PaginaRol roleKey='administrador' vista='CREAR CUENTA' activeKey='directorio'>
      <Encabezado
        titulo='Crear cuenta'
        icono='user-cog'
        descripcion='Para un maestro: primero regístralo en Docentes y Grupos, asígnale sus grupos y después crea aquí su cuenta.'
        acciones={
          <Boton variante='secundario' icono='arrow-left' onClick={() => (window.location.hash = '#administrador/directorio')}>
            Volver al directorio
          </Boton>
        }
      />
      <Panel>
        <form
          className='grid grid-cols-1 gap-4 md:grid-cols-2'
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            void crear()
          }}
        >
          <CampoTexto etiqueta='Nombre completo' requerido value={fullName} error={accion.tieneError('fullName')} onChange={(e) => setFullName(e.target.value)} />
          <CampoTexto etiqueta='Correo' type='email' requerido value={email} error={accion.tieneError('email')} onChange={(e) => setEmail(e.target.value)} />
          <CampoTexto
            etiqueta='Usuario'
            requerido
            placeholder={email.includes('@') ? email.split('@')[0].toLowerCase() : ''}
            ayuda='Si lo dejas vacío se usa la parte del correo antes de la @.'
            value={username}
            error={accion.tieneError('username')}
            onChange={(e) => setUsername(e.target.value)}
          />
          <div className='flex items-end gap-2'>
            <CampoTexto
              className='flex-1'
              etiqueta='Contraseña inicial'
              requerido
              autoComplete='off'
              value={password}
              error={accion.tieneError('password')}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Boton variante='secundario' icono='refresh' onClick={() => setPassword(generarPassword())}>
              Generar
            </Boton>
          </div>
          <CampoSelect etiqueta='Rol' requerido value={role} error={accion.tieneError('role')} onChange={(e) => setRole(e.target.value as ApiRole | '')}>
            <option value=''>Seleccione un rol</option>
            {(Object.keys(etiquetasRol) as ApiRole[]).map((r) => (
              <option key={r} value={r}>
                {etiquetasRol[r]}
              </option>
            ))}
          </CampoSelect>
          {role === 'TEACHER' ? (
            <CampoSelect
              etiqueta='Docente vinculado'
              requerido
              value={teacherId}
              error={accion.tieneError('teacherId')}
              onChange={(e) => setTeacherId(e.target.value)}
              ayuda={docentes.error ?? (docentes.datos && docentes.datos.length === 0 ? 'No hay docentes. Regístralos en Docentes y Grupos.' : undefined)}
            >
              <option value=''>{docentes.cargando ? 'Cargando docentes…' : 'Seleccione un docente'}</option>
              {(docentes.datos ?? []).map((d) => (
                <option key={d.id} value={d.id}>
                  {`${d.lastName} ${d.firstName}`}
                </option>
              ))}
            </CampoSelect>
          ) : null}
          <div className='flex flex-col gap-3 md:col-span-2'>
            <Aviso tono='error'>{accion.error}</Aviso>
            <Aviso tono='exito'>{accion.exito}</Aviso>
            <Boton type='submit' icono='save' cargando={accion.enviando} className='w-fit'>
              Crear cuenta
            </Boton>
          </div>
        </form>
      </Panel>
    </PaginaRol>
  )
}
