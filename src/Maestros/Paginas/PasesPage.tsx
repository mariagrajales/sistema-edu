import { useState } from 'react'
import { sensoryPassesApi, type ApiSensoryPass } from '../../utils/services/sigeanApi'
import { etiquetasTipoPase } from '../../utils/services/etiquetas'
import { formatearFechaHora } from '../../utils/services/formato'
import { useAccion } from '../../utils/ui/useConsulta'
import { Aviso, Boton, Encabezado, Panel, Tabla } from '../../utils/ui/componentes'
import { useAlumnos } from '../../utils/ui/SelectorAlumno'
import { DarPase } from '../../Compartido/PasesSensoriales'

export function PasesPage() {
  const [pases, setPases] = useState<ApiSensoryPass[]>([])
  const { alumnos } = useAlumnos()
  const accion = useAccion()
  const nombre = (id: number) => alumnos.find((a) => a.api.id === id)?.nombreCompleto ?? `#${id}`

  const regresar = async (pase: ApiSensoryPass) => {
    const actualizado = await accion.ejecutar(() => sensoryPassesApi.registerReturn(pase.id), 'Regreso registrado.')
    if (actualizado) setPases((lista) => lista.map((p) => (p.id === pase.id ? actualizado : p)))
  }

  return (
    <div className='mx-auto flex w-full max-w-[1400px] flex-col gap-5'>
      <Encabezado titulo='Pases sensoriales' icono='walk' descripcion='Da un pase y registra el regreso del alumno al aula.' />
      <div className='grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,440px)_minmax(0,1fr)]'>
        <DarPase onCreado={(p) => setPases((lista) => [p, ...lista])} />
        <Panel titulo='Pases dados en esta sesión' descripcion='Prefectura ve a todos los alumnos que están fuera del aula.'>
          <Aviso tono='error'>{accion.error}</Aviso>
          <Aviso tono='exito'>{accion.exito}</Aviso>
          <Tabla
            columnas={[
              { titulo: 'Folio', celda: (p: ApiSensoryPass) => <code>{p.folio}</code> },
              { titulo: 'Alumno', celda: (p: ApiSensoryPass) => nombre(p.studentId) },
              { titulo: 'Tipo', celda: (p: ApiSensoryPass) => etiquetasTipoPase[p.passType] },
              { titulo: 'Salida', celda: (p: ApiSensoryPass) => formatearFechaHora(p.departedAt) },
              {
                titulo: 'Regreso',
                celda: (p: ApiSensoryPass) =>
                  p.returnedAt ? (
                    formatearFechaHora(p.returnedAt)
                  ) : (
                    <Boton variante='secundario' disabled={accion.enviando} onClick={() => void regresar(p)}>
                      Registrar regreso
                    </Boton>
                  ),
              },
            ]}
            filas={pases}
            clave={(p) => p.id}
            vacio='Aún no das pases en esta sesión.'
          />
        </Panel>
      </div>
    </div>
  )
}
