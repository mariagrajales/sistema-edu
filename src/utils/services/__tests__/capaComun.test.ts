import { describe, expect, it } from 'vitest'
import { query } from '../sigeanApi'
import { etiquetaCampo, etiquetasOrigen } from '../etiquetas'
import { ApiError } from '../apiClient'
import { errorFormulario, mensajeError } from '../errores'
import { aFechaHoraApi } from '../formato'

describe('query', () => {
  it('omite valores vacíos', () => {
    expect(query({ studentId: 3, schoolYear: undefined, shift: '' })).toBe('?studentId=3')
    expect(query({})).toBe('')
  })
})

describe('etiquetas', () => {
  it('distingue prefectura de docente', () => {
    expect(etiquetasOrigen.PREFECT).not.toBe(etiquetasOrigen.TEACHER)
    expect(etiquetasOrigen.STUDENT_FILE).not.toBe('SERVICIOS ACADÉMICOS')
  })
  it('traduce campos con posición', () => {
    expect(etiquetaCampo('[1].relationship')).toBe('parentesco (registro 2)')
    expect(etiquetaCampo('enrollmentNumber')).toBe('matrícula')
  })
})

describe('errores', () => {
  it('conserva los fields del backend', () => {
    const error = new ApiError('Falta llenar: matrícula, nombre', 400, undefined, ['enrollmentNumber', 'firstName'])
    expect(errorFormulario(error)).toEqual({ mensaje: 'Falta llenar: matrícula, nombre', campos: ['enrollmentNumber', 'firstName'] })
  })
  it('arma el texto con etiquetas cuando el formato es inválido', () => {
    const error = new ApiError('El valor de priority no es válido', 400, undefined, ['priority'])
    expect(mensajeError(error)).toBe('Revisa: prioridad.')
  })
})

describe('formato', () => {
  it('agrega segundos a fecha y hora local', () => {
    expect(aFechaHoraApi('2026-11-29T10:15')).toBe('2026-11-29T10:15:00')
  })
})
