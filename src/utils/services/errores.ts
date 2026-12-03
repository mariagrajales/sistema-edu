import { ApiError } from './apiClient'
import { etiquetaCampo } from './etiquetas'

export interface ErrorFormulario {
  mensaje: string
  campos: string[]
}

export function mensajeError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.fields.length > 0 && /no es válido/i.test(error.message)) {
      return `Revisa: ${error.fields.map(etiquetaCampo).join(', ')}.`
    }
    return error.message
  }
  if (error instanceof DOMException && error.name === 'TimeoutError') {
    return 'El servidor tardó demasiado en responder. Intente nuevamente.'
  }
  if (error instanceof TypeError) {
    return 'No fue posible conectar con el servidor. Revise su conexión e intente de nuevo.'
  }
  if (error instanceof Error) return error.message
  return 'Ocurrió un error inesperado. Intente nuevamente.'
}

export function errorFormulario(error: unknown): ErrorFormulario {
  return {
    mensaje: mensajeError(error),
    campos: error instanceof ApiError ? error.fields : [],
  }
}

export function esAbortado(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}
