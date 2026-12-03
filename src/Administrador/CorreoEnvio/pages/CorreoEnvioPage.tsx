import { useEffect, useState } from 'react'
import { PaginaRol } from '../../../Portal/shared/templates/PaginaRol'
import { mailSettingsApi, type ApiMailSettings } from '../../../utils/services/sigeanApi'
import { formatearFechaHora } from '../../../utils/services/formato'
import { useAccion, useConsulta } from '../../../utils/ui/useConsulta'
import { Aviso, Boton, CampoSelect, CampoTexto, Cargando, Encabezado, Panel } from '../../../utils/ui/componentes'

const PUERTOS = [465, 587, 2525]

export function CorreoEnvioPage() {
  const actual = useConsulta((signal) => mailSettingsApi.get(signal), [])
  const [host, setHost] = useState('')
  const [port, setPort] = useState('587')
  const [username, setUsername] = useState('')
  const [senderEmail, setSenderEmail] = useState('')
  const [senderName, setSenderName] = useState('')
  const [password, setPassword] = useState('')
  const accion = useAccion()
  const prueba = useAccion()
  const configurado = actual.datos !== null && !actual.error
  const sinConfigurar = actual.estado === 404

  useEffect(() => {
    if (!actual.datos) return
    setHost(actual.datos.host)
    setPort(String(actual.datos.port))
    setUsername(actual.datos.username)
    setSenderEmail(actual.datos.senderEmail)
    setSenderName(actual.datos.senderName)
  }, [actual.datos])

  const requierePassword = (datos: ApiMailSettings | null) =>
    !datos || !datos.passwordConfigured || datos.host !== host.trim() || String(datos.port) !== port || datos.username !== username.trim()

  const guardar = async () => {
    const faltan = [
      !host.trim() && 'host',
      !port && 'port',
      !username.trim() && 'username',
      !senderEmail.trim() && 'senderEmail',
      !senderName.trim() && 'senderName',
      requierePassword(actual.datos) && !password && 'password',
    ].filter(Boolean) as string[]
    if (faltan.length) return accion.marcarError('Falta llenar los campos marcados.', faltan)
    const resultado = await accion.ejecutar(
      () =>
        mailSettingsApi.save({
          host: host.trim(),
          port: Number(port),
          username: username.trim(),
          senderEmail: senderEmail.trim(),
          senderName: senderName.trim(),
          ...(password ? { password } : {}),
        }),
      'Configuración guardada.'
    )
    if (resultado) {
      setPassword('')
      actual.setDatos(resultado)
    }
  }

  const probar = async () => {
    const resultado = await prueba.ejecutar(() => mailSettingsApi.test())
    if (resultado) prueba.setExito(`Correo de prueba enviado a ${resultado.sentTo}.`)
  }

  return (
    <PaginaRol roleKey='administrador' vista='CORREO DE ENVÍO' activeKey='correo'>
      <Encabezado
        titulo='Correo de envío'
        icono='mail'
        descripcion='Cuenta de correo con la que el sistema envía los códigos de recuperación de contraseña.'
      />
      {actual.cargando ? (
        <Cargando />
      ) : actual.error && !sinConfigurar ? (
        <Aviso tono='error'>{actual.error}</Aviso>
      ) : (
        <div className='grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,380px)]'>
          <Panel titulo='Servidor de correo'>
            {sinConfigurar ? <Aviso tono='info'>Aún no se ha configurado el correo de envío.</Aviso> : null}
            <form
              className='grid grid-cols-1 gap-4 md:grid-cols-2'
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                void guardar()
              }}
            >
              <CampoTexto etiqueta='Servidor (host)' requerido placeholder='smtp.ejemplo.com' value={host} error={accion.tieneError('host')} onChange={(e) => setHost(e.target.value)} />
              <CampoSelect etiqueta='Puerto' requerido value={port} error={accion.tieneError('port')} onChange={(e) => setPort(e.target.value)}>
                {PUERTOS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </CampoSelect>
              <CampoTexto etiqueta='Usuario' requerido autoComplete='off' value={username} error={accion.tieneError('username')} onChange={(e) => setUsername(e.target.value)} />
              <CampoTexto
                etiqueta='Contraseña'
                type='password'
                autoComplete='new-password'
                requerido={requierePassword(actual.datos)}
                value={password}
                error={accion.tieneError('password')}
                ayuda={
                  actual.datos?.passwordConfigured
                    ? 'Ya hay una contraseña guardada. Déjala vacía para conservarla, salvo que cambies servidor, puerto o usuario.'
                    : 'Obligatoria la primera vez.'
                }
                onChange={(e) => setPassword(e.target.value)}
              />
              <CampoTexto etiqueta='Correo remitente' type='email' requerido value={senderEmail} error={accion.tieneError('senderEmail')} onChange={(e) => setSenderEmail(e.target.value)} />
              <CampoTexto etiqueta='Nombre remitente' requerido value={senderName} error={accion.tieneError('senderName')} onChange={(e) => setSenderName(e.target.value)} />
              <div className='flex flex-col gap-3 md:col-span-2'>
                <Aviso tono='error'>{accion.error}</Aviso>
                <Aviso tono='exito'>{accion.exito}</Aviso>
                <Boton type='submit' icono='save' cargando={accion.enviando} className='w-fit'>
                  Guardar configuración
                </Boton>
              </div>
            </form>
          </Panel>
          <Panel titulo='Prueba de envío'>
            {configurado && actual.datos ? (
              <p className='text-sm text-[var(--sa-muted)]'>Última actualización: {formatearFechaHora(actual.datos.updatedAt)}</p>
            ) : null}
            <p className='text-sm'>Envía un correo de prueba a tu propio correo para comprobar la configuración.</p>
            <Aviso tono='error'>{prueba.error}</Aviso>
            <Aviso tono='exito'>{prueba.exito}</Aviso>
            <Boton variante='secundario' icono='mail' cargando={prueba.enviando} disabled={!configurado} onClick={() => void probar()} className='w-fit'>
              Enviar prueba
            </Boton>
          </Panel>
        </div>
      )}
    </PaginaRol>
  )
}
