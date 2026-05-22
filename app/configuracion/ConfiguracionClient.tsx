'use client'

import { useState } from 'react'
import { IconMapPin, IconBuildingBank, IconBuildingStore, IconPackage, IconKey, IconUsers } from '@tabler/icons-react'
import PlansClient from './PlansClient'
import PuntosRetiroClient from './PuntosRetiroClient'
import BankConfigClient from './BankConfigClient'
import NegocioClient from './NegocioClient'
import MercadoPagoClient from './MercadoPagoClient'
import TeamClient from './TeamClient'
import type { PickupPoint, BankConfig, BusinessConfig } from '@/lib/types'
import type { OrgRole } from '@/lib/org'

type Tab = 'negocio' | 'planes' | 'pickup-points' | 'bank' | 'mercadopago' | 'equipo'

interface TabDef { id: Tab; label: string; desc: string; icon: React.ReactNode; adminOnly: boolean }

const TABS: TabDef[] = [
  { id: 'negocio',      label: 'Negocio',        desc: 'Nombre, logo y contacto',    icon: <IconBuildingStore size={16} />, adminOnly: true },
  { id: 'bank',         label: 'Datos bancarios', desc: 'Cuenta para transferencias', icon: <IconBuildingBank size={16} />,  adminOnly: true },
  { id: 'planes',       label: 'Planes',          desc: 'Productos y precios libres', icon: <IconPackage size={16} />,       adminOnly: true },
  { id: 'pickup-points',label: 'Pickup points',   desc: 'Comercios para retiro',      icon: <IconMapPin size={16} />,        adminOnly: false },
  { id: 'mercadopago',  label: 'MercadoPago',     desc: 'Credenciales y webhook',     icon: <IconKey size={16} />,           adminOnly: true },
  { id: 'equipo',       label: 'Equipo',          desc: 'Usuarios del negocio',       icon: <IconUsers size={16} />,         adminOnly: true },
]

interface Props {
  initialPickupPoints: PickupPoint[]
  initialBankConfig: BankConfig | null
  initialBusinessConfig: BusinessConfig | null
  role: OrgRole
}

export default function ConfiguracionClient({ initialPickupPoints, initialBankConfig, initialBusinessConfig, role }: Props) {
  const visibleTabs = TABS.filter(t => !t.adminOnly || role === 'admin')
  const [tab, setTab] = useState<Tab>(visibleTabs[0]?.id ?? 'pickup-points')

  return (
    <div className="content config-content">
      <div className="config-layout">

        {/* Nav lateral */}
        <div className="card config-sidenav">
          {visibleTabs.map(t => (
            <button
              key={t.id}
              className={`config-nav-btn ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <span className="config-nav-icon">{t.icon}</span>
              <span className="config-nav-text">
                <span className="config-nav-label">{t.label}</span>
                <span className="config-nav-desc">{t.desc}</span>
              </span>
            </button>
          ))}
        </div>

        {/* Contenido */}
        <div className="config-body">
          {tab === 'negocio' && <NegocioClient initial={initialBusinessConfig} />}
          {tab === 'planes' && <PlansClient />}
          {tab === 'pickup-points' && <PuntosRetiroClient initial={initialPickupPoints} />}
          {tab === 'bank' && <BankConfigClient initial={initialBankConfig} />}
          {tab === 'mercadopago' && <MercadoPagoClient />}
          {tab === 'equipo' && <TeamClient />}
        </div>

      </div>
    </div>
  )
}
