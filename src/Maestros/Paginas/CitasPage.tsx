import { useState } from 'react'
import { Encabezado } from '../../utils/ui/componentes'
import { ListaCitas, PedirCita } from '../../Compartido/Citas'

export function CitasPage() {
  const [version, setVersion] = useState(0)
  return (
    <div className='mx-auto flex w-full max-w-[1400px] flex-col gap-5'>
      <Encabezado titulo='Citas con psicología' icono='calendar' descripcion='Una cita pedida no se puede cambiar ni cancelar desde aquí.' />
      <div className='grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,440px)_minmax(0,1fr)]'>
        <PedirCita onCreada={() => setVersion((v) => v + 1)} />
        <ListaCitas version={version} />
      </div>
    </div>
  )
}
