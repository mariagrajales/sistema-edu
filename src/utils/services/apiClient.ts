export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  readonly fields: string[]

  constructor(message: string, status: number, code?: string, fields: string[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
  }
}

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'

export const SESSION_STORAGE_KEY = 'nexusedu:session'
export const SESSION_EXPIRED_EVENT = 'nexusedu:session-expired'
export const PASSWORD_CHANGE_REQUIRED_EVENT = 'nexusedu:password-change-required'

export function leerToken(): string | null {
  if (typeof window === 'undefined') return null
  const raw =
    window.localStorage.getItem(SESSION_STORAGE_KEY) ??
    window.sessionStorage.getItem(SESSION_STORAGE_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as { token?: unknown }
    return typeof parsed.token === 'string' ? parsed.token : null
  } catch {
    return null
  }
}

export const REQUEST_TIMEOUT_MS = 15000
export const UPLOAD_TIMEOUT_MS = 120000
export const DOWNLOAD_TIMEOUT_MS = 60000

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

interface RequestOptions {
  method?: Method
  body?: unknown
  signal?: AbortSignal
  headers?: Record<string, string>
  auth?: boolean
  timeoutMs?: number
}

interface ApiErrorBody {
  message?: string
  error?: string
  code?: string
  fields?: unknown
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

async function ejecutar(
  path: string,
  options: RequestOptions,
  accept: string
): Promise<{ response: Response; token: string | null; clear: () => void }> {
  const { method = 'GET', body, signal, headers, auth = true, timeoutMs = REQUEST_TIMEOUT_MS } = options
  const token = auth ? leerToken() : null

  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => {
    controller.abort(new DOMException('Tiempo de espera agotado', 'TimeoutError'))
  }, timeoutMs)

  if (signal) {
    if (signal.aborted) {
      controller.abort(signal.reason)
    } else {
      signal.addEventListener('abort', () => controller.abort(signal.reason), { once: true })
    }
  }

  const esFormData = typeof FormData !== 'undefined' && body instanceof FormData

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        Accept: accept,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body === undefined || esFormData ? {} : { 'Content-Type': 'application/json' }),
        ...headers,
      },
      body: body === undefined ? undefined : esFormData ? (body as FormData) : JSON.stringify(body),
    })
    return { response, token, clear: () => window.clearTimeout(timeoutId) }
  } catch (error) {
    window.clearTimeout(timeoutId)
    throw error
  }
}

async function leerJson(response: Response): Promise<unknown> {
  const contentType = response.headers.get('content-type') ?? ''
  return contentType.includes('json') ? await response.json().catch(() => null) : null
}

function manejarError(response: Response, payload: unknown, token: string | null): never {
  if (response.status === 401 && token) {
    window.localStorage.removeItem(SESSION_STORAGE_KEY)
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
    window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT))
  }
  const errorBody = (isRecord(payload) ? payload : {}) as ApiErrorBody
  const fields = Array.isArray(errorBody.fields)
    ? errorBody.fields.filter((campo): campo is string => typeof campo === 'string')
    : []
  if (response.status === 403 && token && errorBody.message?.toLowerCase().includes('cambia tu contraseña')) {
    window.dispatchEvent(new CustomEvent(PASSWORD_CHANGE_REQUIRED_EVENT))
  }
  const message = errorBody.message ?? errorBody.error ?? `La solicitud falló (${response.status}).`
  throw new ApiError(message, response.status, errorBody.code, fields)
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { response, token, clear } = await ejecutar(path, options, 'application/json')
  try {
    const payload = await leerJson(response)
    if (!response.ok) manejarError(response, payload, token)
    return payload as T
  } finally {
    clear()
  }
}

export interface ArchivoDescargado {
  blob: Blob
  nombre: string | null
}

function nombreDesdeEncabezado(valor: string | null): string | null {
  if (!valor) return null
  const utf = /filename\*=UTF-8''([^;]+)/i.exec(valor)
  if (utf) {
    try {
      return decodeURIComponent(utf[1].replace(/"/g, ''))
    } catch {
      return utf[1]
    }
  }
  const simple = /filename="?([^";]+)"?/i.exec(valor)
  return simple ? simple[1] : null
}

export async function apiBlob(path: string, options: RequestOptions = {}): Promise<ArchivoDescargado> {
  const { response, token, clear } = await ejecutar(
    path,
    { timeoutMs: DOWNLOAD_TIMEOUT_MS, ...options },
    'application/pdf, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/octet-stream, application/json'
  )
  try {
    if (!response.ok) {
      const payload = await leerJson(response)
      manejarError(response, payload, token)
    }
    const blob = await response.blob()
    return { blob, nombre: nombreDesdeEncabezado(response.headers.get('content-disposition')) }
  } finally {
    clear()
  }
}

export function guardarArchivo(archivo: ArchivoDescargado, nombrePorDefecto: string): void {
  const url = URL.createObjectURL(archivo.blob)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = archivo.nombre ?? nombrePorDefecto
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function abrirArchivo(archivo: ArchivoDescargado): void {
  const url = URL.createObjectURL(archivo.blob)
  window.open(url, '_blank', 'noopener')
  window.setTimeout(() => URL.revokeObjectURL(url), 60000)
}
