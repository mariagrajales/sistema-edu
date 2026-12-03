import { useCallback, useSyncExternalStore } from 'react'

const STORAGE_KEY = 'nexusedu:tamano-texto'
export const TAMANOS_TEXTO = [100, 112, 125, 140] as const

function leerInicial(): number {
  if (typeof window === 'undefined') return 100
  const guardado = Number(window.localStorage.getItem(STORAGE_KEY))
  return (TAMANOS_TEXTO as readonly number[]).includes(guardado) ? guardado : 100
}

let tamano = leerInicial()
const oyentes = new Set<() => void>()

function aplicar(siguiente: number) {
  tamano = siguiente
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--escala-texto', String(siguiente / 100))
    document.documentElement.dataset.tamanoTexto = String(siguiente)
  }
  if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, String(siguiente))
  oyentes.forEach((notificar) => notificar())
}

if (typeof window !== 'undefined') aplicar(tamano)

function subscribe(notificar: () => void) {
  oyentes.add(notificar)
  return () => {
    oyentes.delete(notificar)
  }
}

function snapshot() {
  return tamano
}

export function useTamanoTexto() {
  const actual = useSyncExternalStore(subscribe, snapshot, snapshot)
  const indice = (TAMANOS_TEXTO as readonly number[]).indexOf(actual)
  const aumentar = useCallback(() => {
    const i = (TAMANOS_TEXTO as readonly number[]).indexOf(tamano)
    if (i < TAMANOS_TEXTO.length - 1) aplicar(TAMANOS_TEXTO[i + 1])
  }, [])
  const disminuir = useCallback(() => {
    const i = (TAMANOS_TEXTO as readonly number[]).indexOf(tamano)
    if (i > 0) aplicar(TAMANOS_TEXTO[i - 1])
  }, [])
  const restablecer = useCallback(() => aplicar(100), [])
  return {
    tamano: actual,
    puedeAumentar: indice < TAMANOS_TEXTO.length - 1,
    puedeDisminuir: indice > 0,
    aumentar,
    disminuir,
    restablecer,
  }
}
