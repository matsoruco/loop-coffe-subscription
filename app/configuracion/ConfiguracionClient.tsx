'use client'

import { useState } from 'react'
import { IconCurrencyDollar, IconMapPin, IconBuildingBank, IconBuildingStore } from '@tabler/icons-react'
import PreciosClient from './PreciosClient'
import PuntosRetiroClient from './PuntosRetiroClient'
import BankConfigClient from './BankConfigClient'
import NegocioClient from './NegocioClient'
import type { PickupPoint, BankConfig, BusinessConfig } from '@/lib/types'

type Tab = 'negocio' | 'precios' | 'pickup-points' | 'bank'

interface Props {
  initialPrices: Record<string, number>
  initialPickupPoints: PickupPoint[]
  initialBankConfig: BankConfig | null
  initialBusinessConfig: BusinessConfig | null
}

const TABS: { id: Tab; label: string; desc: string; icon: React.ReactNode }[] = [
  {
    id: 'negocio',
    label: 'Negocio',
    desc: 'Nombre, logo y contacto',
    icon: <IconBuildingStore size={16} />,
  },
  {
    id: 'bank',
    label: 'Datos bancarios',
    desc: 'Cuenta para transferencias',
    icon: <IconBuildingBank size={16} />,
  },
  {
    id: 'precios',
    label: 'Precios',
    desc: 'Precios por peso de plan',
    icon: <IconCurrencyDollar size={16} />,
  },
  {
    id: 'pickup-points',
    label: 'Pickup points',
    desc: 'Comercios para retiro',
    icon: <IconMapPin size={16} />,
  },
]

export default function ConfiguracionClient({ initialPrices, initialPickupPoints, initialBankConfig, initialBusinessConfig }: Props) {
  const [tab, setTab] = useState<Tab>('negocio')

  return (
    <div className="content config-content">
      <div className="config-layout">

        {/* Nav lateral */}
        <div className="card config-sidenav">
          {TABS.map(t => (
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
          {tab === 'precios' && <PreciosClient initialPrices={initialPrices} />}
          {tab === 'pickup-points' && <PuntosRetiroClient initial={initialPickupPoints} />}
          {tab === 'bank' && <BankConfigClient initial={initialBankConfig} />}
        </div>

      </div>
    </div>
  )
}
