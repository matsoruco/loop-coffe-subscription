'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { IconBell, IconPlus, IconMenu2 } from '@tabler/icons-react'

interface TopBarProps {
  title: string
  subtitle?: string
  search?: ReactNode
  actions?: ReactNode
  showDefaultActions?: boolean
  newSubscriptionHref?: string
}

function toggleSidebar() {
  document.querySelector('.sidebar')?.classList.toggle('open')
}

export default function TopBar({ title, subtitle, search, actions, showDefaultActions = true, newSubscriptionHref = '/clients/new' }: TopBarProps) {
  return (
    <div className="topbar">
      <div className="topbar-left">
        <button className="sidebar-toggle" onClick={toggleSidebar} aria-label="Menú">
          <IconMenu2 size={18} />
        </button>
        <div>
          <h1 className="serif">{title}</h1>
          {subtitle && <div className="subtitle">{subtitle}</div>}
        </div>
      </div>

      <div className="topbar-actions">
        {search && <div className="topbar-search-desktop">{search}</div>}
        {actions}
        {showDefaultActions && (
          <>
            <button className="btn ghost btn-icon" aria-label="Notificaciones">
              <IconBell size={16} />
            </button>
            <Link href={newSubscriptionHref} className="btn primary">
              <IconPlus size={16} />
              <span className="btn-text">Nueva suscripción</span>
            </Link>
          </>
        )}
      </div>

      {search && <div className="topbar-search-mobile">{search}</div>}
    </div>
  )
}
