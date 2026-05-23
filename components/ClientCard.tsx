'use client'

import Link from 'next/link'
import { IconBrandWhatsapp, IconCalendar, IconChevronRight, IconTruck } from '@tabler/icons-react'
import { fmtDate, fmtMoney, initials, MOLIENDA_LABELS, statusLabel, whatsappUrl } from '@/lib/helpers'
import type { ClientWithSubscription, Subscription } from '@/lib/types'

export default function ClientCard({ client, basePath = '/clients' }: { client: ClientWithSubscription; basePath?: string }) {
  const sub: Subscription | undefined = client.subscriptions[0]
  const status = sub?.status ?? 'pending'
  const waMsg = `¡Hola ${client.name.split(' ')[0]}! Te escribo del equipo.`

  return (
    <div className={`cliente-card ${status === 'failed' ? 'fallido-state' : ''}`}>
      <div className="top">
        <div className="ident">
          <div className="avatar" style={{ width: 42, height: 42, fontSize: 13 }}>{initials(client.name)}</div>
          <div>
            <h3>{client.name}</h3>
            <small>{client.neighborhood ? `${client.neighborhood}, ` : ''}{client.city}</small>
          </div>
        </div>
        <span className={`badge-pill ${status}`}>{statusLabel(status)}</span>
      </div>

      {sub && (
        <div className="plan-line">
          <span className="tag weight">{sub.weight}</span>
          <span className="tag">{MOLIENDA_LABELS[sub.grind_type] ?? sub.grind_type}</span>
          <span className="tag">Mensual</span>
          <span style={{ marginLeft: 'auto', fontFamily: '"JetBrains Mono", monospace', fontSize: 13, color: 'var(--sand)', fontWeight: 500 }}>
            {fmtMoney(sub.price)}
          </span>
        </div>
      )}

      <div className="info-grid">
        <div>
          <div className="field-label"><IconCalendar size={11} />Próximo cobro</div>
          <div className="field-value">{fmtDate(sub?.next_payment_date)}</div>
        </div>
        <div>
          <div className="field-label"><IconTruck size={11} />Próximo envío</div>
          <div className="field-value">{fmtDate(sub?.next_shipping_date)}</div>
        </div>
      </div>

      <div className="actions" onClick={e => e.stopPropagation()}>
        <a href={whatsappUrl(client.phone ?? '', waMsg)} target="_blank" rel="noopener noreferrer" className="btn whatsapp btn-sm">
          <IconBrandWhatsapp size={15} />WhatsApp
        </a>
        <Link href={`${basePath}/${client.id}`} className="btn btn-sm">
          <IconChevronRight size={15} />Ver detalle
        </Link>
      </div>
    </div>
  )
}
