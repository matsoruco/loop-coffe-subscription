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
    <div className="content" style={{ paddingTop: 20 }}>
      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>

        {/* Nav lateral */}
        <div className="card" style={{ width: 200, flexShrink: 0, padding: '8px 0', position: 'sticky', top: 24 }}>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '10px 14px',
                background: tab === t.id ? 'rgba(194, 106, 60, 0.08)' : 'none',
                borderLeft: `3px solid ${tab === t.id ? 'var(--terracotta)' : 'transparent'}`,
                borderRight: 'none',
                borderTop: 'none',
                borderBottom: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 120ms',
              }}
            >
              <span style={{ color: tab === t.id ? 'var(--terracotta)' : 'var(--text-3)', marginTop: 1, flexShrink: 0 }}>
                {t.icon}
              </span>
              <span>
                <span style={{ display: 'block', fontSize: 13, fontWeight: 500, color: tab === t.id ? 'var(--text)' : 'var(--text-2)' }}>
                  {t.label}
                </span>
                <span style={{ display: 'block', fontSize: 11.5, color: 'var(--text-3)', marginTop: 1 }}>
                  {t.desc}
                </span>
              </span>
            </button>
          ))}
        </div>

        {/* Contenido */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {tab === 'negocio' && <NegocioClient initial={initialBusinessConfig} />}
          {tab === 'precios' && <PreciosClient initialPrices={initialPrices} />}
          {tab === 'pickup-points' && <PuntosRetiroClient initial={initialPickupPoints} />}
          {tab === 'bank' && <BankConfigClient initial={initialBankConfig} />}
        </div>

      </div>
    </div>
  )
}
