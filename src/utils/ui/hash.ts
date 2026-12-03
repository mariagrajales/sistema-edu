import { useEffect, useState } from 'react'

export function leerParametroHash(nombre: string): string | null {
  const hash = window.location.hash.replace(/^#/, '')
  const indice = hash.indexOf('?')
  if (indice < 0) return null
  return new URLSearchParams(hash.slice(indice + 1)).get(nombre)
}

export function useParametroHash(nombre: string): string | null {
  const [valor, setValor] = useState(() => leerParametroHash(nombre))
  useEffect(() => {
    const actualizar = () => setValor(leerParametroHash(nombre))
    window.addEventListener('hashchange', actualizar)
    return () => window.removeEventListener('hashchange', actualizar)
  }, [nombre])
  return valor
}

export function useAlumnoHash(): [number | null, (id: number | null) => void] {
  const valor = useParametroHash('alumno')
  const id = valor && /^\d+$/.test(valor) ? Number(valor) : null
  const cambiar = (nuevo: number | null) => {
    const hash = window.location.hash.replace(/^#/, '')
    const base = hash.split('?')[0]
    window.location.hash = nuevo ? `#${base}?alumno=${nuevo}` : `#${base}`
  }
  return [id, cambiar]
}
