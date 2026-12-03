import { useAlumnoHash } from '../../utils/ui/hash'
import { Encabezado, Panel } from '../../utils/ui/componentes'
import { SelectorAlumno } from '../../utils/ui/SelectorAlumno'
import { LineaTiempo } from '../../Compartido/LineaTiempo'

export function LineaTiempoPage() {
  const [alumnoId, setAlumnoId] = useAlumnoHash()
  return (
    <div className='mx-auto flex w-full max-w-[1200px] flex-col gap-5'>
      <Encabezado titulo='Línea de tiempo del alumno' icono='history' descripcion='Observaciones, canalizaciones y citas del ciclo elegido.' />
      <Panel titulo='Alumno'>
        <SelectorAlumno valor={alumnoId} onCambiar={(id) => setAlumnoId(id)} />
      </Panel>
      {alumnoId ? <LineaTiempo key={alumnoId} studentId={alumnoId} /> : null}
    </div>
  )
}
