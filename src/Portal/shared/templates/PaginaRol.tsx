import type { ReactNode } from 'react'
import { PortalTemplate } from './PortalTemplate'
import { navegarRol } from '../constants/navigation'
import type { RoleKey, SidebarKey } from '../types'

export function PaginaRol({
  roleKey,
  vista,
  activeKey,
  children,
}: {
  roleKey: RoleKey
  vista: string
  activeKey: SidebarKey
  children: ReactNode
}) {
  return (
    <PortalTemplate roleKey={roleKey} vista={vista} activeKey={activeKey} onNavigate={navegarRol(roleKey)} mostrarBusqueda={false}>
      <div className='mx-auto flex w-full max-w-[1400px] min-w-0 flex-col gap-5'>{children}</div>
    </PortalTemplate>
  )
}
