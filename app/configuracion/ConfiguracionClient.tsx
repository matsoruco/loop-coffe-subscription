'use client'

import { useState, useEffect } from 'react'
import { IconMapPin, IconBuildingBank, IconBuildingStore, IconPackage, IconKey, IconUsers, IconWorld } from '@tabler/icons-react'
import PlansClient from './PlansClient'
import PuntosRetiroClient from './PuntosRetiroClient'
import BankConfigClient from './BankConfigClient'
import NegocioClient from './NegocioClient'
import MercadoPagoClient from './MercadoPagoClient'
import TeamClient from './TeamClient'
import PaginaPublicaClient from './PaginaPublicaClient'
import type { PickupPoint, BankConfig, BusinessConfig } from '@/lib/types'
import type { OrgRole } from '@/lib/org'
import Link from 'next/link'

type Tab = 'negocio' | 'planes' | 'pickup-points' | 'bank' | 'mercadopago' | 'equipo' | 'pagina-publica'

interface TabDef { id: Tab; label: string; desc: string; icon: React.ReactNode; adminOnly: boolean }

const TABS: TabDef[] = [
  { id: 'negocio',      label: 'Negocio',        desc: 'Nombre, logo y contacto',    icon: <IconBuildingStore size={16} />, adminOnly: true },
  { id: 'bank',         label: 'Datos bancarios', desc: 'Cuenta para transferencias', icon: <IconBuildingBank size={16} />,  adminOnly: true },
  { id: 'planes',       label: 'Planes',          desc: 'Productos y precios libres', icon: <IconPackage size={16} />,       adminOnly: true },
  { id: 'pickup-points',label: 'Pickup points',   desc: 'Comercios para retiro',      icon: <IconMapPin size={16} />,        adminOnly: false },
  { id: 'mercadopago',  label: 'MercadoPago',     desc: 'Credenciales y webhook',     icon: <IconKey size={16} />,           adminOnly: true },
  { id: 'pagina-publica', label: 'Página pública', desc: 'Link de auto-suscripción', icon: <IconWorld size={16} />,         adminOnly: true },
  { id: 'equipo',       label: 'Equipo',          desc: 'Usuarios del negocio',       icon: <IconUsers size={16} />,         adminOnly: true },
]

interface Props {
  initialPickupPoints: PickupPoint[]
  initialBankConfig: BankConfig | null
  initialBusinessConfig: BusinessConfig | null
  role: OrgRole
  orgSlug: string
  hasMp: boolean
}

export default function ConfiguracionClient({ initialPickupPoints, initialBankConfig, initialBusinessConfig, role, orgSlug, hasMp }: Props) {
  const visibleTabs = TABS.filter(t => !t.adminOnly || role === 'admin')
  const [tab, setTab] = useState<Tab>(visibleTabs[0]?.id ?? 'pickup-points')
  const [plan, setPlan] = useState<'mini' | 'grow' | 'pro' | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const cached = window.sessionStorage.getItem('sidebar:plan')
      if (cached === 'mini' || cached === 'grow' || cached === 'pro') {
        setPlan(cached)
      }
    }
    fetch('/api/me/role')
      .then(r => r.json())
      .then(({ plan: p }) => {
        if (p) {
          setPlan(p)
          try { window.sessionStorage.setItem('sidebar:plan', p) } catch {}
        }
      })
      .catch(() => {})
  }, [])

  return (
    <div className="content config-content">
      <div className="config-layout">

        {/* Nav lateral */}
        <div className="card config-sidenav">
          {visibleTabs.map(t => {
            return (
              <button
                key={t.id}
                className={`config-nav-btn ${tab === t.id ? 'active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                <span className="config-nav-icon">
                  {t.icon}
                </span>
                <span className="config-nav-text" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <span style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                    <span className="config-nav-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {t.label}
                    </span>
                    <span className="config-nav-desc">{t.desc}</span>
                  </span>
                </span>
              </button>
            )
          })}
        </div>

        {/* Contenido */}
        <div className="config-body">
          {tab === 'negocio' && <NegocioClient initial={initialBusinessConfig} />}
          {tab === 'planes' && <PlansClient />}
          {tab === 'pickup-points' && <PuntosRetiroClient initial={initialPickupPoints} />}
          {tab === 'bank' && <BankConfigClient initial={initialBankConfig} />}
          {tab === 'mercadopago' && <MercadoPagoClient />}
          {tab === 'pagina-publica' && <PaginaPublicaClient initial={initialBusinessConfig} slug={orgSlug} hasMp={hasMp} />}
          {tab === 'equipo' && <TeamClient />}
        </div>

      </div>
    </div>
  )
}
