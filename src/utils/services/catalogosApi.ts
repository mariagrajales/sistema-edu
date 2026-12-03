import {
  gradesApi,
  progressStagesApi,
  schoolGroupsApi,
  specialConditionsApi,
  studentsApi,
  technicalStaffApi,
  type ApiGrade,
  type ApiProgressStage,
  type ApiSchoolGroup,
  type ApiShift,
  type ApiSpecialCondition,
  type ApiStudent,
  type ApiTechnicalStaff,
} from './sigeanApi'
import { etiquetasTurno } from './etiquetas'

export interface Catalogos {
  grados: ApiGrade[]
  grupos: ApiSchoolGroup[]
}

function memorizar<T>(cargar: () => Promise<T>): { obtener: () => Promise<T>; invalidar: () => void } {
  let promesa: Promise<T> | null = null
  return {
    obtener: () => {
      if (!promesa) {
        promesa = cargar().catch((error) => {
          promesa = null
          throw error
        })
      }
      return promesa
    },
    invalidar: () => {
      promesa = null
    },
  }
}

const catalogos = memorizar(() =>
  Promise.all([gradesApi.list(), schoolGroupsApi.list()]).then(([grados, grupos]) => ({ grados, grupos }))
)
const condiciones = memorizar(() => specialConditionsApi.list())
const etapas = memorizar(() => progressStagesApi.list().then((lista) => lista.slice().sort((a, b) => a.stageOrder - b.stageOrder)))
const personalTecnico = memorizar(() => technicalStaffApi.list())

export const obtenerCatalogos = catalogos.obtener
export const obtenerCondiciones: () => Promise<ApiSpecialCondition[]> = condiciones.obtener
export const obtenerEtapas: () => Promise<ApiProgressStage[]> = etapas.obtener
export const obtenerPersonalTecnico: () => Promise<ApiTechnicalStaff[]> = personalTecnico.obtener
export const invalidarPersonalTecnico = personalTecnico.invalidar

export function etiquetaGrado(datos: Catalogos, gradeId: number): string {
  const grado = datos.grados.find((item) => item.id === gradeId)
  return grado ? `${grado.gradeNumber}°` : ''
}

export function etiquetaGrupo(datos: Catalogos, schoolGroupId: number): string {
  return datos.grupos.find((item) => item.id === schoolGroupId)?.letter ?? ''
}

export function turnoDeGrupo(datos: Catalogos, schoolGroupId: number): ApiShift | undefined {
  return datos.grupos.find((item) => item.id === schoolGroupId)?.shift
}

export function idGrado(datos: Catalogos, etiqueta: string): number | undefined {
  const numero = Number.parseInt(etiqueta, 10)
  return datos.grados.find((item) => item.gradeNumber === numero)?.id
}

export function idGrupo(datos: Catalogos, letra: string): number | undefined {
  const normalizada = letra.trim().toUpperCase()
  return datos.grupos.find((item) => item.letter.toUpperCase() === normalizada)?.id
}

export function turnoDesdeApi(shift: ApiShift): string {
  return etiquetasTurno[shift] ?? shift
}

export interface EstudianteApiDetalle {
  api: ApiStudent
  grado: string
  grupo: string
  turno: string
  nombreCompleto: string
}

export function detallarEstudiante(datos: Catalogos, api: ApiStudent): EstudianteApiDetalle {
  return {
    api,
    grado: etiquetaGrado(datos, api.gradeId),
    grupo: etiquetaGrupo(datos, api.schoolGroupId),
    turno: turnoDesdeApi(api.shift),
    nombreCompleto: `${api.firstName} ${api.lastName}`.trim(),
  }
}

export async function listarEstudiantesApi(signal?: AbortSignal): Promise<EstudianteApiDetalle[]> {
  const [datos, estudiantes] = await Promise.all([obtenerCatalogos(), studentsApi.list({}, signal)])
  return estudiantes.map((api) => detallarEstudiante(datos, api))
}

export function etiquetaAlumno(alumno: EstudianteApiDetalle): string {
  return `${alumno.nombreCompleto} · ${alumno.grado} ${alumno.grupo} · ${alumno.api.enrollmentNumber}`
}
