import type { ReactNode } from 'react'
import Link from 'next/link'
import { IconBell, IconPlus } from '@tabler/icons-react'

interface TopBarProps {
  title: string
  subtitle?: string
  actions?: ReactNode
  showDefaultActions?: boolean
}

export default function TopBar({ title, subtitle, actions, showDefaultActions = true }: TopBarProps) {
  return (
    <div className="topbar">
      <div>
        <h1 className="serif">{title}</h1>
        {subtitle && <div className="subtitle">{subtitle}</div>}
      </div>
      <div className="topbar-actions">
        {actions}
        {showDefaultActions && (
          <>
            <button className="btn ghost btn-icon" aria-label="Notificaciones">
              <IconBell size={16} />
            </button>
            <Link href="/clients/new" className="btn primary">
              <IconPlus size={16} />
              Nueva suscripción
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
