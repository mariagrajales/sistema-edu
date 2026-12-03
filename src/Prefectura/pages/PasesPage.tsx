import { useState } from 'react'
import { PaginaRol } from '../../Portal/shared/templates/PaginaRol'
import { Encabezado } from '../../utils/ui/componentes'
import { AlumnosFuera, DarPase } from '../../Compartido/PasesSensoriales'

export function PasesPage() {
  const [version, setVersion] = useState(0)
  return (
    <PaginaRol roleKey='prefectura' vista='PASES Y ALUMNOS FUERA' activeKey='pases'>
      <Encabezado titulo='Pases y alumnos fuera del aula' icono='walk' />
      <div className='grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]'>
        <DarPase onCreado={() => setVersion((v) => v + 1)} />
        <AlumnosFuera version={version} />
      </div>
    </PaginaRol>
  )
}
