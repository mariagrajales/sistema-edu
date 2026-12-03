import { useState } from 'react'
import { supportContactsApi, type ApiSupportContact } from '../utils/services/sigeanApi'
import { useAccion, useConsulta } from '../utils/ui/useConsulta'
import { Aviso, Boton, CampoTexto, EstadoConsulta, Panel, Tabla } from '../utils/ui/componentes'

export function DirectorioApoyo({ editable = false }: { editable?: boolean }) {
  const contactos = useConsulta((signal) => supportContactsApi.list(signal), [])
  const [fullName, setFullName] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [phone, setPhone] = useState('')
  const [extension, setExtension] = useState('')
  const accion = useAccion()
  const ocultar = useAccion()

  const activos = (contactos.datos ?? []).filter((c) => c.active)

  const agregar = async () => {
    const faltan = [!fullName.trim() && 'fullName', !jobTitle.trim() && 'jobTitle'].filter(Boolean) as string[]
    if (!phone.trim() && !extension.trim()) faltan.push('phone', 'extension')
    if (faltan.length) return accion.marcarError('Falta llenar nombre, puesto y teléfono o extensión.', faltan)
    const creado = await accion.ejecutar(
      () =>
        supportContactsApi.create({
          fullName: fullName.trim(),
          jobTitle: jobTitle.trim(),
          phone: phone.trim() || null,
          extension: extension.trim() || null,
        }),
      'Contacto agregado.'
    )
    if (creado) {
      setFullName('')
      setJobTitle('')
      setPhone('')
      setExtension('')
      contactos.recargar()
    }
  }

  const desactivar = async (contacto: ApiSupportContact) => {
    if (!window.confirm(`¿Ocultar a ${contacto.fullName} del directorio?`)) return
    const ok = await ocultar.ejecutar(() => supportContactsApi.deactivate(contacto.id))
    if (ok) contactos.recargar()
  }

  return (
    <div className={editable ? 'grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,380px)]' : 'flex flex-col gap-5'}>
      <Panel titulo='Contactos de apoyo'>
        <EstadoConsulta cargando={contactos.cargando} error={contactos.error} onReintentar={contactos.recargar} />
        <Aviso tono='error'>{ocultar.error}</Aviso>
        {!contactos.cargando && !contactos.error ? (
          <Tabla
            columnas={[
              { titulo: 'Nombre', celda: (c: ApiSupportContact) => <span className='font-bold'>{c.fullName}</span> },
              { titulo: 'Puesto', celda: (c: ApiSupportContact) => c.jobTitle },
              { titulo: 'Teléfono', celda: (c: ApiSupportContact) => (c.phone ? <a className='underline' href={`tel:${c.phone}`}>{c.phone}</a> : '—') },
              { titulo: 'Extensión', celda: (c: ApiSupportContact) => c.extension ?? '—' },
              ...(editable
                ? [
                    {
                      titulo: 'Acciones',
                      celda: (c: ApiSupportContact) => (
                        <Boton variante='peligro' onClick={() => void desactivar(c)} disabled={ocultar.enviando}>
                          Ocultar
                        </Boton>
                      ),
                    },
                  ]
                : []),
            ]}
            filas={activos}
            clave={(c) => c.id}
            vacio='No hay contactos registrados.'
          />
        ) : null}
      </Panel>
      {editable ? (
        <Panel titulo='Agregar contacto'>
          <form
            className='flex flex-col gap-4'
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              void agregar()
            }}
          >
            <CampoTexto etiqueta='Nombre completo' requerido value={fullName} error={accion.tieneError('fullName')} onChange={(e) => setFullName(e.target.value)} />
            <CampoTexto etiqueta='Puesto' requerido value={jobTitle} error={accion.tieneError('jobTitle')} onChange={(e) => setJobTitle(e.target.value)} />
            <CampoTexto etiqueta='Teléfono' type='tel' value={phone} error={accion.tieneError('phone')} onChange={(e) => setPhone(e.target.value)} />
            <CampoTexto etiqueta='Extensión' inputMode='numeric' value={extension} error={accion.tieneError('extension')} onChange={(e) => setExtension(e.target.value.replace(/\D/g, ''))} ayuda='Teléfono o extensión: al menos uno.' />
            <Aviso tono='error'>{accion.error}</Aviso>
            <Aviso tono='exito'>{accion.exito}</Aviso>
            <Boton type='submit' icono='plus' cargando={accion.enviando} className='w-fit'>
              Agregar
            </Boton>
          </form>
        </Panel>
      ) : null}
    </div>
  )
}
