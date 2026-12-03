import { useState } from 'react'
import { passwordRecoveryApi } from '../../utils/services/sigeanApi'
import { useAccion, useConsulta } from '../../utils/ui/useConsulta'
import { Aviso, Boton, CampoTexto, Cargando, Panel } from '../../utils/ui/componentes'

type Paso = 'correo' | 'codigo' | 'listo'

export function RecuperarContrasenaPage() {
  const disponibilidad = useConsulta((signal) => passwordRecoveryApi.availability(signal), [])
  const [paso, setPaso] = useState<Paso>('correo')
  const [email, setEmail] = useState('')
  const [codigo, setCodigo] = useState('')
  const [nueva, setNueva] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const accion = useAccion()

  const pedirCodigo = async () => {
    const correo = email.trim().toLowerCase()
    if (!correo) return accion.marcarError('Escribe tu correo.', ['email'])
    const ok = await accion.ejecutar(() => passwordRecoveryApi.request(correo).then(() => true))
    if (ok) setPaso('codigo')
  }

  const confirmar = async () => {
    const faltan: string[] = []
    if (!/^\d{6}$/.test(codigo.trim())) faltan.push('code')
    if (nueva.length < 8) faltan.push('newPassword')
    if (faltan.length) return accion.marcarError('Revisa el código de 6 dígitos y que la contraseña tenga al menos 8 caracteres.', faltan)
    if (nueva !== confirmacion) return accion.marcarError('La confirmación no coincide.', ['confirmacion'])
    const ok = await accion.ejecutar(() => passwordRecoveryApi.confirm(email.trim().toLowerCase(), codigo.trim(), nueva).then(() => true))
    if (ok) setPaso('listo')
  }

  return (
    <main className='sa-app flex min-h-screen items-center justify-center bg-[var(--sa-bg)] p-4 text-[var(--color-text-primary)]'>
      <div className='w-full max-w-[520px]'>
        <Panel titulo='¿Olvidó su contraseña?'>
          {disponibilidad.cargando ? (
            <Cargando />
          ) : disponibilidad.error ? (
            <Aviso tono='error'>{disponibilidad.error}</Aviso>
          ) : !disponibilidad.datos?.available ? (
            <Aviso tono='info'>La recuperación por correo no está disponible. Acude a Servicios Académicos para que te asignen una contraseña temporal.</Aviso>
          ) : paso === 'correo' ? (
            <form
              className='flex flex-col gap-4'
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                void pedirCodigo()
              }}
            >
              <p className='text-sm text-[var(--sa-muted)]'>Escribe el correo de tu cuenta. Te enviaremos un código de 6 dígitos que dura 15 minutos.</p>
              <CampoTexto etiqueta='Correo' type='email' autoComplete='username' requerido value={email} error={accion.tieneError('email')} onChange={(e) => setEmail(e.target.value)} />
              <Aviso tono='error'>{accion.error}</Aviso>
              <Boton type='submit' icono='mail' cargando={accion.enviando}>
                Enviar código
              </Boton>
            </form>
          ) : paso === 'codigo' ? (
            <form
              className='flex flex-col gap-4'
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                void confirmar()
              }}
            >
              <Aviso tono='exito'>Si el correo está registrado, te llegará un código.</Aviso>
              <CampoTexto
                etiqueta='Código'
                inputMode='numeric'
                maxLength={6}
                requerido
                value={codigo}
                error={accion.tieneError('code')}
                onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))}
              />
              <CampoTexto etiqueta='Nueva contraseña' type='password' autoComplete='new-password' requerido value={nueva} error={accion.tieneError('newPassword')} ayuda='Mínimo 8 caracteres.' onChange={(e) => setNueva(e.target.value)} />
              <CampoTexto etiqueta='Confirmar nueva contraseña' type='password' autoComplete='new-password' requerido value={confirmacion} error={accion.tieneError('confirmacion')} onChange={(e) => setConfirmacion(e.target.value)} />
              <Aviso tono='error'>{accion.error}</Aviso>
              <div className='flex flex-wrap gap-2'>
                <Boton type='submit' icono='key' cargando={accion.enviando}>
                  Cambiar contraseña
                </Boton>
                <Boton variante='secundario' onClick={() => void pedirCodigo()} disabled={accion.enviando}>
                  Reenviar código
                </Boton>
              </div>
            </form>
          ) : (
            <Aviso tono='exito'>Tu contraseña se cambió. Ya puedes iniciar sesión.</Aviso>
          )}
          <a href='#login' className='text-sm font-bold text-[var(--color-forest)] hover:underline'>
            Volver al inicio de sesión
          </a>
        </Panel>
      </div>
    </main>
  )
}
