'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Fragment } from 'react'
import {
  IconLayoutDashboard,
  IconUsers,
  IconFlame,
  IconCreditCard,
  IconChartBar,
  IconSettings,
  IconTruck,
  IconShieldCheck,
  IconArrowRight,
} from '@tabler/icons-react'

export default function DemoSidebar() {
  const pathname = usePathname()
  const isActive = (path: string) =>
    path === '/demo' ? pathname === '/demo' : pathname.startsWith(path)

  return (
    <Fragment>
      <div className="sidebar-overlay" aria-hidden="true" />
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">c</div>
          <div className="brand-name">
            Café Demo
            <small>Backoffice</small>
          </div>
        </div>

        <span className="nav-section">Operaciones</span>

        <Link href="/demo" className={`nav-item ${isActive('/demo') ? 'active' : ''}`}>
          <IconLayoutDashboard size={18} />
          Dashboard
          <span className="badge">1</span>
        </Link>

        <span className="nav-item" style={{ opacity: 0.45, cursor: 'default', pointerEvents: 'none' }}>
          <IconUsers size={18} />
          Clientes
          <span className="badge">8</span>
        </span>

        <span className="nav-item" style={{ opacity: 0.45, cursor: 'default', pointerEvents: 'none' }}>
          <IconTruck size={18} />
          Envíos
        </span>

        <span className="nav-section">Más</span>

        <span className="nav-item" style={{ opacity: 0.45, cursor: 'default', pointerEvents: 'none' }}>
          <IconFlame size={18} />
          Inventario
        </span>

        <span className="nav-item" style={{ opacity: 0.45, cursor: 'default', pointerEvents: 'none' }}>
          <IconCreditCard size={18} />
          Pagos
        </span>

        <span className="nav-item" style={{ opacity: 0.45, cursor: 'default', pointerEvents: 'none' }}>
          <IconChartBar size={18} />
          Reportes
        </span>

        <span className="nav-item" style={{ opacity: 0.45, cursor: 'default', pointerEvents: 'none' }}>
          <IconShieldCheck size={18} />
          Auditoría
        </span>

        <span className="nav-item" style={{ opacity: 0.45, cursor: 'default', pointerEvents: 'none' }}>
          <IconSettings size={18} />
          Configuración
        </span>

        <div className="sidebar-foot">
          <div className="avatar">CD</div>
          <div className="user-meta">
            <span>demo</span>
            <small>Admin</small>
          </div>
          <Link
            href="/signup"
            className="btn ghost btn-icon"
            style={{ marginLeft: 'auto' }}
            title="Crear cuenta"
          >
            <IconArrowRight size={16} />
          </Link>
        </div>
      </aside>
    </Fragment>
  )
}
