import { useCallback, useEffect, useRef, useState, type DependencyList } from 'react'
import { mensajeError } from '../services/errores'

export function useConsulta<T>(
  consulta: ((signal: AbortSignal) => Promise<T>) | null,
  deps: DependencyList
) {
  const [datos, setDatos] = useState<T | null>(null)
  const [cargando, setCargando] = useState(consulta !== null)
  const [error, setError] = useState<string | null>(null)
  const [estado, setEstado] = useState<number | null>(null)
  const [version, setVersion] = useState(0)
  const consultaRef = useRef(consulta)
  consultaRef.current = consulta

  useEffect(() => {
    const fn = consultaRef.current
    if (!fn) {
      setDatos(null)
      setCargando(false)
      setError(null)
      return
    }
    const controller = new AbortController()
    setCargando(true)
    setError(null)
    setEstado(null)
    fn(controller.signal)
      .then((resultado) => {
        if (!controller.signal.aborted) setDatos(resultado)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setDatos(null)
        setError(mensajeError(err))
        setEstado(typeof err === 'object' && err !== null && 'status' in err ? Number((err as { status: number }).status) : null)
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false)
      })
    return () => controller.abort()
  }, [...deps, version])

  const recargar = useCallback(() => setVersion((v) => v + 1), [])

  return { datos, cargando, error, estado, recargar, setDatos }
}

export function useAccion() {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [campos, setCampos] = useState<string[]>([])
  const [exito, setExito] = useState<string | null>(null)

  const ejecutar = useCallback(async <R,>(fn: () => Promise<R>, mensajeExito?: string): Promise<R | undefined> => {
    setEnviando(true)
    setError(null)
    setCampos([])
    setExito(null)
    try {
      const resultado = await fn()
      if (mensajeExito) setExito(mensajeExito)
      return resultado
    } catch (err) {
      setError(mensajeError(err))
      const fields = typeof err === 'object' && err !== null && 'fields' in err ? (err as { fields: string[] }).fields : []
      setCampos(Array.isArray(fields) ? fields : [])
      return undefined
    } finally {
      setEnviando(false)
    }
  }, [])

  const limpiar = useCallback(() => {
    setError(null)
    setCampos([])
    setExito(null)
  }, [])

  const marcarError = useCallback((mensaje: string, camposError: string[] = []) => {
    setError(mensaje)
    setCampos(camposError)
    setExito(null)
  }, [])

  const tieneError = useCallback(
    (campo: string) => campos.some((c) => c === campo || c.endsWith(`.${campo}`) || c.startsWith(`${campo}[`) || c.startsWith(`${campo}.`)),
    [campos]
  )

  return { enviando, error, campos, exito, ejecutar, limpiar, marcarError, tieneError, setExito }
}
