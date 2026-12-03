import { useState } from 'react'
import { clearSession, getSession, rutaInicioPorRol } from '../../Login/services/authService'
import { usersApi } from '../../utils/services/sigeanApi'
import { useAccion } from '../../utils/ui/useConsulta'
import { Aviso, Boton, CampoTexto, Panel } from '../../utils/ui/componentes'

export function CambiarContrasenaPage() {
  const session = getSession()
  const obligatorio = session?.user.mustChangePassword === true
  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [listo, setListo] = useState(false)
  const accion = useAccion()

  const enviar = async () => {
    const faltan: string[] = []
    if (!actual) faltan.push('currentPassword')
    if (!nueva) faltan.push('newPassword')
    if (faltan.length) return accion.marcarError('Falta llenar los campos marcados.', faltan)
    if (nueva.length < 8) return accion.marcarError('La nueva contraseña debe tener al menos 8 caracteres.', ['newPassword'])
    if (nueva !== confirmacion) return accion.marcarError('La confirmación no coincide con la nueva contraseña.', ['confirmacion'])
    const ok = await accion.ejecutar(() => usersApi.changeOwnPassword(actual, nueva).then(() => true))
    if (ok) {
      setListo(true)
      window.setTimeout(() => {
        clearSession()
        window.location.hash = '#login'
      }, 2500)
    }
  }

  return (
    <main className='sa-app flex min-h-screen items-center justify-center bg-[var(--sa-bg)] p-4 text-[var(--color-text-primary)]'>
      <div className='w-full max-w-[520px]'>
        <Panel
          titulo='Cambiar contraseña'
          descripcion={
            obligatorio
              ? 'Tu cuenta tiene una contraseña temporal. Debes cambiarla para continuar.'
              : 'Después de cambiarla deberás iniciar sesión otra vez.'
          }
        >
          {listo ? (
            <Aviso tono='exito'>Contraseña actualizada. Inicia sesión con tu nueva contraseña.</Aviso>
          ) : (
            <form
              className='flex flex-col gap-4'
              onSubmit={(e) => {
                e.preventDefault()
                void enviar()
              }}
              noValidate
            >
              <CampoTexto
                etiqueta={obligatorio ? 'Contraseña temporal' : 'Contraseña actual'}
                type='password'
                autoComplete='current-password'
                requerido
                value={actual}
                error={accion.tieneError('currentPassword')}
                onChange={(e) => setActual(e.target.value)}
              />
              <CampoTexto
                etiqueta='Nueva contraseña'
                type='password'
                autoComplete='new-password'
                requerido
                value={nueva}
                error={accion.tieneError('newPassword')}
                ayuda='Mínimo 8 caracteres.'
                onChange={(e) => setNueva(e.target.value)}
              />
              <CampoTexto
                etiqueta='Confirmar nueva contraseña'
                type='password'
                autoComplete='new-password'
                requerido
                value={confirmacion}
                error={accion.tieneError('confirmacion')}
                onChange={(e) => setConfirmacion(e.target.value)}
              />
              <Aviso tono='error'>{accion.error}</Aviso>
              <div className='flex flex-wrap gap-2'>
                <Boton type='submit' icono='key' cargando={accion.enviando}>
                  Cambiar contraseña
                </Boton>
                {obligatorio ? (
                  <Boton
                    variante='secundario'
                    onClick={() => {
                      clearSession()
                      window.location.hash = '#login'
                    }}
                  >
                    Salir
                  </Boton>
                ) : session ? (
                  <Boton variante='secundario' onClick={() => (window.location.hash = rutaInicioPorRol(session.user.role))}>
                    Volver
                  </Boton>
                ) : null}
              </div>
            </form>
          )}
        </Panel>
      </div>
    </main>
  )
}
