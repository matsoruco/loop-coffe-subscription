'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Fragment, useEffect, useState } from 'react'
import {
  IconLayoutDashboard,
  IconUsers,
  IconFlame,
  IconCreditCard,
  IconChartBar,
  IconSettings,
  IconLogout,
  IconTruck,
  IconShieldCheck,
} from '@tabler/icons-react'
import { createClient } from '@/lib/supabase/client'
import type { OrgRole } from '@/lib/org'

interface SidebarProps {
  userEmail?: string
  failedCount?: number
  clientsCount?: number
  pendingShipmentsCount?: number
}

interface BrandState {
  business_name: string
  logo_url: string | null
}

const ROLE_CACHE_KEY = 'sidebar:role'
const BRAND_CACHE_KEY = 'sidebar:brand'
const PLAN_CACHE_KEY = 'sidebar:plan'

function readCachedRole(): OrgRole | null {
  if (typeof window === 'undefined') return null
  const v = window.sessionStorage.getItem(ROLE_CACHE_KEY)
  return v === 'admin' || v === 'usuario' ? v : null
}

function readCachedPlan(): 'mini' | 'grow' | 'pro' | null {
  if (typeof window === 'undefined') return null
  const v = window.sessionStorage.getItem(PLAN_CACHE_KEY)
  return v === 'mini' || v === 'grow' || v === 'pro' ? v : null
}

function readCachedBrand(): BrandState {
  if (typeof window === 'undefined') return { business_name: '', logo_url: null }
  try {
    const raw = window.sessionStorage.getItem(BRAND_CACHE_KEY)
    if (!raw) return { business_name: '', logo_url: null }
    const parsed = JSON.parse(raw)
    return { business_name: parsed.business_name ?? '', logo_url: parsed.logo_url ?? null }
  } catch {
    return { business_name: '', logo_url: null }
  }
}

function getPlanBadgeStyle(p: 'mini' | 'grow' | 'pro'): React.CSSProperties {
  const common: React.CSSProperties = {
    fontSize: '9.5px',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    padding: '1px 6px',
    borderRadius: '4px',
    display: 'inline-block',
    width: 'fit-content',
    marginTop: '2px',
  }
  if (p === 'mini') {
    return { ...common, color: '#64748b', background: '#f1f5f9', border: '1px solid #e2e8f0' }
  }
  if (p === 'grow') {
    return { ...common, color: '#312e81', background: '#e0e7ff', border: '1px solid #c7d2fe' }
  }
  return {
    ...common,
    color: '#78350f',
    background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
    border: '1px solid #fcd34d',
    boxShadow: '0 1px 2px rgba(217, 119, 6, 0.1)',
  }
}

export default function Sidebar({ userEmail, failedCount = 0, clientsCount = 0, pendingShipmentsCount = 0 }: SidebarProps) {
  const pathname = usePathname()
  const [brand, setBrand] = useState<BrandState>({ business_name: '', logo_url: null })
  const [role, setRole] = useState<OrgRole | null>(null)
  const [plan, setPlan] = useState<'mini' | 'grow' | 'pro' | null>(null)

  useEffect(() => {
    const cachedRole = readCachedRole()
    if (cachedRole) setRole(cachedRole)

    const cachedPlan = readCachedPlan()
    if (cachedPlan) setPlan(cachedPlan)

    const cachedBrand = readCachedBrand()
    if (cachedBrand.business_name) setBrand(cachedBrand)

    fetch('/api/config/business')
      .then(r => r.json())
      .then(({ business }) => {
        if (business) {
          const next = { business_name: business.business_name, logo_url: business.logo_url }
          setBrand(next)
          try { window.sessionStorage.setItem(BRAND_CACHE_KEY, JSON.stringify(next)) } catch {}
        }
      })
      .catch(() => {})
    fetch('/api/me/role')
      .then(r => r.json())
      .then(({ role: r, plan: p }) => {
        if (r) {
          setRole(r)
          try { window.sessionStorage.setItem(ROLE_CACHE_KEY, r) } catch {}
        }
        if (p) {
          setPlan(p)
          try { window.sessionStorage.setItem(PLAN_CACHE_KEY, p) } catch {}
        }
      })
      .catch(() => {})
  }, [])

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const initials = userEmail ? userEmail.slice(0, 2).toUpperCase() : 'MO'
  const isActive = (path: string) =>
    path === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(path)
  // null = cargando, ocultamos items restringidos hasta saber el rol
  const isAdmin = role === 'admin'
  const roleKnown = role !== null

  function close() {
    const el = document.querySelector('.sidebar')
    el?.classList.remove('open')
  }

  return (
    <Fragment>
    <div className="sidebar-overlay" onClick={close} aria-hidden="true" />
    <aside className="sidebar">
      <div className="brand" style={{ paddingBottom: '16px', borderBottom: '1px solid var(--border)', marginBottom: '16px' }}>
        {brand.logo_url ? (
          <img
            src={brand.logo_url}
            alt={brand.business_name}
            className="brand-mark"
            style={{ objectFit: 'contain', borderRadius: 6, background: 'transparent' }}
          />
        ) : (
          <div className="brand-mark">{brand.business_name.charAt(0).toLowerCase()}</div>
        )}
        <div className="brand-name" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{ fontWeight: 600, fontSize: '14px', lineHeight: '1.2' }}>{brand.business_name || 'Mi Tostaduría'}</span>
          {plan && (
            <span style={getPlanBadgeStyle(plan)}>
              {plan === 'pro' ? '★ Plan Pro' : plan === 'grow' ? 'Plan Grow' : 'Plan Mini'}
            </span>
          )}
        </div>
      </div>

      <span className="nav-section">Operaciones</span>

      <Link href="/dashboard" className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}>
        <IconLayoutDashboard size={18} />
        Dashboard
        {failedCount > 0 && <span className="badge">{failedCount}</span>}
      </Link>

      <Link href="/clients" className={`nav-item ${isActive('/clients') ? 'active' : ''}`}>
        <IconUsers size={18} />
        Clientes
        <span className="badge">{clientsCount}</span>
      </Link>

      <Link href="/envios" className={`nav-item ${isActive('/envios') ? 'active' : ''}`}>
        <IconTruck size={18} />
        Envíos
        {pendingShipmentsCount > 0 && <span className="badge">{pendingShipmentsCount}</span>}
      </Link>

      <span className="nav-section">Más</span>

      <Link href="/inventario" className={`nav-item ${isActive('/inventario') ? 'active' : ''}`}>
        <IconFlame size={18} />
        Inventario
      </Link>

      <Link href="/pagos" className={`nav-item ${isActive('/pagos') ? 'active' : ''}`}>
        <IconCreditCard size={18} />
        Pagos
      </Link>

      {roleKnown && isAdmin && (
        <Link href="/reportes" className={`nav-item ${isActive('/reportes') ? 'active' : ''}`}>
          <IconChartBar size={18} />
          Reportes
        </Link>
      )}

      {roleKnown && isAdmin && (
        <Link href="/auditoria" className={`nav-item ${isActive('/auditoria') ? 'active' : ''}`}>
          <IconShieldCheck size={18} />
          Auditoría
        </Link>
      )}

      <Link href="/configuracion" className={`nav-item ${isActive('/configuracion') ? 'active' : ''}`}>
        <IconSettings size={18} />
        Configuración
      </Link>

      <div className="sidebar-foot">
        <div className="avatar">{initials}</div>
        <div className="user-meta">
          <span>{userEmail?.split('@')[0]}</span>
          <small>{!roleKnown ? '' : isAdmin ? 'Admin' : 'Usuario'}</small>
        </div>
        <button
          onClick={handleLogout}
          className="btn ghost btn-icon"
          style={{ marginLeft: 'auto' }}
          title="Cerrar sesión"
        >
          <IconLogout size={16} />
        </button>
      </div>
    </aside>
    </Fragment>
  )
}
