'use client'

import { useState } from 'react'
import Link from 'next/link'
import { IconCheck, IconTruck, IconChevronDown, IconChevronRight } from '@tabler/icons-react'
import { fmtDate } from '@/lib/helpers'
import type { SubscriptionWithClient } from '@/lib/types'

interface ShipmentChecklistProps {
  weekShipments: SubscriptionWithClient[]
  checks: Record<string, boolean>
  onToggle: (id: string) => void
  onTracking: (sub: SubscriptionWithClient) => void
  weekLabel: string
}

function groupByCity(subs: SubscriptionWithClient[]): Record<string, SubscriptionWithClient[]> {
  const groups: Record<string, SubscriptionWithClient[]> = {}
  for (const sub of subs) {
    const city = sub.clients.city ?? 'Sin ciudad'
    if (!groups[city]) groups[city] = []
    groups[city].push(sub)
  }
  const sorted: Record<string, SubscriptionWithClient[]> = {}
  const keys = Object.keys(groups).sort((a, b) => {
    if (a.toLowerCase().includes('córdoba') || a.toLowerCase().includes('cordoba')) return -1
    if (b.toLowerCase().includes('córdoba') || b.toLowerCase().includes('cordoba')) return 1
    return a.localeCompare(b, 'es')
  })
  for (const k of keys) sorted[k] = groups[k]
  return sorted
}

export default function ShipmentChecklist({ weekShipments, checks, onToggle, onTracking, weekLabel }: ShipmentChecklistProps) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})

  if (weekShipments.length === 0) {
    return (
      <div className="envios-card">
        <div className="envios-card-head">
          <div>
            <div className="title">Envios a preparar</div>
            <div className="muted">Marca cada cliente al armar el paquete y luego carga el tracking</div>
          </div>
        </div>
        <div style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--text-3)' }}>
          <IconTruck size={24} style={{ marginBottom: 8, opacity: 0.4 }} />
          <div>No hay envios programados para esta semana.</div>
        </div>
      </div>
    )
  }

  const checkedCount = weekShipments.filter(s => checks[s.id]).length
  const progress = (checkedCount / weekShipments.length) * 100
  const groups = groupByCity(weekShipments)

  return (
    <div className="envios-card">
      <div className="envios-card-head">
        <div>
          <div className="title">Envios a preparar &mdash; {weekLabel}</div>
          <div className="muted">Marca cada cliente al armar el paquete y luego carga el tracking</div>
        </div>
        <div className="progress">
          <span className="mono" style={{ fontSize: 14 }}>{checkedCount} / {weekShipments.length}</span>
          <div className="progress-bar"><div style={{ width: `${progress}%` }} /></div>
        </div>
      </div>

      {Object.entries(groups).map(([city, subs]) => {
        const isCollapsed = collapsed[city]
        const cityChecked = subs.filter(s => checks[s.id]).length
        return (
          <div key={city}>
            <button
              className="zone-header"
              onClick={() => setCollapsed(prev => ({ ...prev, [city]: !prev[city] }))}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                width: '100%', textAlign: 'left',
                padding: '6px 12px', background: 'var(--bg-2)',
                border: 'none', cursor: 'pointer', fontSize: 12,
                fontWeight: 600, color: 'var(--text-2)',
                borderTop: '1px solid var(--border)',
              }}
            >
              {isCollapsed ? <IconChevronRight size={14} /> : <IconChevronDown size={14} />}
              {city}
              <span style={{ marginLeft: 'auto', fontWeight: 400 }}>{cityChecked}/{subs.length}</span>
            </button>

            {!isCollapsed && subs.map(sub => {
              const checked = !!checks[sub.id]
              return (
                <div key={sub.id} className={`envio-row ${checked ? 'checked' : ''}`}>
                  <button
                    className={`checkbox ${checked ? 'checked' : ''}`}
                    onClick={() => onToggle(sub.id)}
                    aria-label={checked ? 'Desmarcar' : 'Marcar'}
                  >
                    {checked && <IconCheck size={14} />}
                  </button>
                  <div className="envio-name">
                    <strong>{sub.clients.name}</strong>
                    <small>{sub.clients.phone}</small>
                  </div>
                  <div className="envio-plan">
                    <span className="tag weight">{sub.weight}</span>
                    <span className="tag">{sub.grind_type}</span>
                  </div>
                  <div className="envio-addr">
                    {sub.clients.street}
                    <small>{sub.clients.neighborhood}, {sub.clients.city}</small>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-3)', fontVariantNumeric: 'tabular-nums' }}>
                    {fmtDate(sub.next_shipping_date)}
                  </div>
                  {checked ? (
                    <button className="btn btn-sm" onClick={() => onTracking(sub)}>
                      <IconTruck size={14} />Cargar tracking
                    </button>
                  ) : (
                    <Link href={`/clients/${sub.clients.id}`} className="btn btn-sm">Ficha</Link>
                  )}
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
