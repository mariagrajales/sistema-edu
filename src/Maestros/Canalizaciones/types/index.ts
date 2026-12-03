export type CanalizacionStep = 'paso1' | 'paso2'

export type AfectaAprendizaje = 'si' | 'no' | null

export type ManifestacionId =
  | 'desregulacion'
  | 'consignas'
  | 'aislamiento'
  | 'lectura-calculo'

export interface Manifestacion {
  id: ManifestacionId
  label: string
  icon: string
  checked: boolean
}

export type PrioridadId = 'ordinaria' | 'prioritaria' | 'urgente' | null

export interface Prioridad {
  id: PrioridadId
  title: string
  description: string
  icon: string
}
