'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Fragment } from 'react'
import {
  IconLayoutDashboard,
  IconUsers,
  IconTruck,
  IconFlame,
  IconCreditCard,
  IconChartBar,
  IconSettings,
  IconShieldCheck,
  IconArrowRight,
} from '@tabler/icons-react'

export default function DemoSidebar() {
  const pathname = usePathname()
  const isActive = (path: string) =>
    path === '/demo' ? pathname === '/demo' : pathname.startsWith(path)

  function close() {
    document.querySelector('.sidebar')?.classList.remove('open')
  }

  return (
    <Fragment>
      <div className="sidebar-overlay" onClick={close} aria-hidden="true" />
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">c</div>
          <div className="brand-name">
            Café Demo
            <small>Todo en orden</small>
          </div>
        </div>

        <span className="nav-section">Operaciones</span>

        <Link href="/demo" className={`nav-item ${isActive('/demo') ? 'active' : ''}`}>
          <IconLayoutDashboard size={18} />
          Dashboard
          <span className="badge">1</span>
        </Link>

        <Link href="/demo/clients" className={`nav-item ${isActive('/demo/clients') ? 'active' : ''}`}>
          <IconUsers size={18} />
          Clientes
          <span className="badge">8</span>
        </Link>

        <Link href="/demo/envios" className={`nav-item ${isActive('/demo/envios') ? 'active' : ''}`}>
          <IconTruck size={18} />
          Envíos
        </Link>

        <span className="nav-section">Más</span>

        <Link href="/demo/inventario" className={`nav-item ${isActive('/demo/inventario') ? 'active' : ''}`}>
          <IconFlame size={18} />
          Inventario
        </Link>

        <Link href="/demo/pagos" className={`nav-item ${isActive('/demo/pagos') ? 'active' : ''}`}>
          <IconCreditCard size={18} />
          Pagos
        </Link>

        <Link href="/demo/reportes" className={`nav-item ${isActive('/demo/reportes') ? 'active' : ''}`}>
          <IconChartBar size={18} />
          Reportes
        </Link>

        <Link href="/demo/auditoria" className={`nav-item ${isActive('/demo/auditoria') ? 'active' : ''}`}>
          <IconShieldCheck size={18} />
          Auditoría
        </Link>

        <Link href="/demo/configuracion" className={`nav-item ${isActive('/demo/configuracion') ? 'active' : ''}`}>
          <IconSettings size={18} />
          Configuración
        </Link>

        <div className="sidebar-foot">
          <div className="avatar">CD</div>
          <div className="user-meta">
            <span>demo</span>
            <small>Admin</small>
          </div>
          <Link href="/signup" className="btn ghost btn-icon" style={{ marginLeft: 'auto' }} title="Crear cuenta">
            <IconArrowRight size={16} />
          </Link>
        </div>
      </aside>
    </Fragment>
  )
}
