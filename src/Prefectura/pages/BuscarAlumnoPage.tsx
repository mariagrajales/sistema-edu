import { useState } from 'react'
import { PaginaRol } from '../../Portal/shared/templates/PaginaRol'
import { Boton, Encabezado, Panel } from '../../utils/ui/componentes'
import { BuscadorAlumno } from '../../utils/ui/SelectorAlumno'
import type { EstudianteApiDetalle } from '../../utils/services/catalogosApi'
import { ApoyosAlumno, RecomendacionesAlumno, SaludAlumno, TutoresAlumno } from '../../Compartido/DatosAlumno'

export function BuscarAlumnoPage() {
  const [alumno, setAlumno] = useState<EstudianteApiDetalle | null>(null)
  const ir = (ruta: string) => () => alumno && (window.location.hash = `#prefectura/${ruta}?alumno=${alumno.api.id}`)
  return (
    <PaginaRol roleKey='prefectura' vista='BUSCAR ALUMNO' activeKey='buscar'>
      <Encabezado titulo='Buscar alumno' icono='search' descripcion='Busca por nombre o matrícula para ver sus datos de contacto, salud y apoyos.' />
      <Panel>
        <BuscadorAlumno onSeleccionar={setAlumno} />
      </Panel>
      {alumno ? (
        <div key={alumno.api.id} className='flex flex-col gap-5'>
          <Panel
            titulo={alumno.nombreCompleto}
            descripcion={`${alumno.grado} ${alumno.grupo} · ${alumno.turno} · Matrícula ${alumno.api.enrollmentNumber}`}
            acciones={
              <>
                <Boton variante='secundario' icono='walk' onClick={ir('pases')}>Dar pase</Boton>
                <Boton variante='secundario' icono='flag' onClick={ir('intervenciones')}>Registrar intervención</Boton>
                <Boton variante='secundario' icono='handshake' onClick={ir('apoyo')}>Pedir apoyo</Boton>
                <Boton variante='secundario' icono='link' onClick={ir('canalizar')}>Canalizar</Boton>
              </>
            }
          >
            <span />
          </Panel>
          <div className='grid grid-cols-1 gap-5 xl:grid-cols-2'>
            <TutoresAlumno studentId={alumno.api.id} />
            <SaludAlumno studentId={alumno.api.id} />
            <ApoyosAlumno studentId={alumno.api.id} />
            <RecomendacionesAlumno studentId={alumno.api.id} />
          </div>
        </div>
      ) : null}
    </PaginaRol>
  )
}
