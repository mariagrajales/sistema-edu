import { useEffect, useSyncExternalStore } from 'react'
import { schoolYearsApi, type ApiSchoolYear } from './sigeanApi'

const STORAGE_KEY = 'nexusedu:ciclo-escolar'

interface EstadoCiclo {
  ciclos: ApiSchoolYear[]
  seleccionado: string
}

let estado: EstadoCiclo = {
  ciclos: [],
  seleccionado: typeof window === 'undefined' ? '' : window.localStorage.getItem(STORAGE_KEY) ?? '',
}
let cargaPromesa: Promise<void> | null = null
const oyentes = new Set<() => void>()

function emitir(siguiente: EstadoCiclo) {
  estado = siguiente
  oyentes.forEach((notificar) => notificar())
}

export function seleccionarCiclo(label: string) {
  window.localStorage.setItem(STORAGE_KEY, label)
  emitir({ ...estado, seleccionado: label })
}

export function cicloSeleccionado(): string | undefined {
  return estado.seleccionado || undefined
}

export function cargarCiclos(): Promise<void> {
  if (!cargaPromesa) {
    cargaPromesa = schoolYearsApi
      .list()
      .then((ciclos) => {
        const guardado = estado.seleccionado
        const valido = ciclos.some((ciclo) => ciclo.label === guardado)
        const activo = ciclos.find((ciclo) => ciclo.active)?.label ?? ciclos[0]?.label ?? ''
        const seleccionado = valido ? guardado : activo
        if (seleccionado) window.localStorage.setItem(STORAGE_KEY, seleccionado)
        emitir({ ciclos, seleccionado })
      })
      .catch(() => {
        cargaPromesa = null
      })
  }
  return cargaPromesa
}

function subscribe(notificar: () => void) {
  oyentes.add(notificar)
  return () => {
    oyentes.delete(notificar)
  }
}

function snapshot() {
  return estado
}

export function useCicloEscolar() {
  const actual = useSyncExternalStore(subscribe, snapshot, snapshot)
  useEffect(() => {
    void cargarCiclos()
  }, [])
  const activo = actual.ciclos.find((ciclo) => ciclo.active)
  return {
    ciclos: actual.ciclos,
    seleccionado: actual.seleccionado || undefined,
    activo,
    seleccionar: seleccionarCiclo,
  }
}
