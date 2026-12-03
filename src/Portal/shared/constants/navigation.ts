import { roles } from './roles'
import type { RoleKey, SidebarKey } from '../types'

export function destinoSidebar(key: SidebarKey, roleKey: RoleKey = 'psicologia'): string {
  const item = roles[roleKey].navItems.find((modulo) => modulo.key === key)
  return item ? item.hash.replace('#', '') : key
}

export function navegarRol(roleKey: RoleKey) {
  return (key: SidebarKey) => {
    const item = roles[roleKey].navItems.find((modulo) => modulo.key === key)
    if (item) window.location.hash = item.hash
  }
}
