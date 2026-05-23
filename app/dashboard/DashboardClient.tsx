'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  IconUsers,
  IconCurrencyDollar,
  IconTruck,
  IconAlertCircle,
  IconChartBar,
  IconBrandWhatsapp,
  IconRefresh,
  IconLock,
  IconTrendingDown,
  IconTrendingUp,
} from '@tabler/icons-react'
import { fmtMoney, fmtDate, whatsappUrl, whatsappMsgLink, planLabel } from '@/lib/helpers'
import type { ClientWithSubscription, SubscriptionWithClient } from '@/lib/types'
import TrackingModal from '@/components/TrackingModal'
import Toast from '@/components/Toast'
import TopBar from '@/components/TopBar'
import MetricCard from '@/components/MetricCard'
import AlertBanner from '@/components/AlertBanner'
import ShipmentChecklist from '@/components/ShipmentChecklist'
import { addMonths, fmtDateFull } from '@/lib/helpers'

type FailedWithDunning = SubscriptionWithClient & {
  lastDunning: { sent_at: string; attempt_number: number } | null
}

interface Props {
  clients: ClientWithSubscription[]
  weekShipments: SubscriptionWithClient[]
  upcomingPayments: SubscriptionWithClient[]
  upcomingNext7: SubscriptionWithClient[]
  failedWithDunning: FailedWithDunning[]
}

export default function DashboardClient({ clients, weekShipments, upcomingPayments, upcomingNext7, failedWithDunning }: Props) {
  const [envChecks, setEnvChecks] = useState<Record<string, boolean>>({})
  const [trackingSub, setTrackingSub] = useState<SubscriptionWithClient | null>(null)
  const [toast, setToast] = useState('')
  const [currentDate] = useState(() =>
    new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  )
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

  // Metrics
  const allSubs = clients.flatMap(c => c.subscriptions)
  const activeSubs = allSubs.filter(s => s.status === 'active')
  const ingresoMes = activeSubs.reduce((sum, s) => sum + s.price, 0)
  const ingresoProyectado = ingresoMes + allSubs.filter(s => s.status === 'pending').reduce((sum, s) => sum + s.price, 0)

  const cancelledSubs = allSubs.filter(s => s.status === 'cancelled')
  const nonPendingSubs = allSubs.filter(s => s.status !== 'pending')
  const churnRate = nonPendingSubs.length > 0
    ? Math.round(cancelledSubs.length / nonPendingSubs.length * 100)
    : 0

  const monthMs = 1000 * 60 * 60 * 24 * 30
  const now = Date.now()
  const avgMonths = activeSubs.length > 0
    ? activeSubs.reduce((sum, s) => sum + (now - new Date(s.created_at).getTime()) / monthMs, 0) / activeSubs.length
    : 0
  const avgPrice = activeSubs.length > 0 ? ingresoMes / activeSubs.length : 0
  const ltv = Math.round(avgPrice * Math.max(avgMonths, 1))

  const checkedCount = weekShipments.filter(s => envChecks[s.id]).length
  const weekLabel = weekShipments.length > 0
    ? `${fmtDateFull(weekShipments[0].next_shipping_date)} - ${fmtDateFull(addMonths(new Date(weekShipments[0].next_shipping_date ?? new Date().toISOString()), 6).toISOString())}`
    : 'esta semana'

  function toggleCheck(id: string) {
    setEnvChecks(prev => ({ ...prev, [id]: !prev[id] }))
  }

  function showToast(msg: string) {
    setToast(msg)
  }

  return (
    <>
      <TopBar
        title="Dashboard"
        subtitle={`Vista general · ${currentDate}`}
      />

      <div className="content">
        {/* Alert banner for upcoming payments (warning) */}
        <AlertBanner
          count={upcomingPayments.length}
          names={upcomingPayments.map(s => s.clients.name).join(', ')}
          resolveHref="/clients"
          variant="warning"
        />

        {/* Alert banner for failed payments (danger) */}
        {failedWithDunning.length > 0 && (
          <AlertBanner
            count={failedWithDunning.length}
            names={failedWithDunning.map(s => s.clients.name).join(', ')}
            resolveHref="/clients"
          />
        )}

        {/* Tabla detallada de cobros fallidos */}
        {failedWithDunning.length > 0 && (
          <div className="card card-pad" style={{ marginBottom: 18 }}>
            <p className="section-title" style={{ marginBottom: 10 }}>Cobros fallidos — acción requerida</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {failedWithDunning.map(s => {
                const diasDesde = s.next_payment_date
                  ? Math.floor((Date.now() - new Date(s.next_payment_date).getTime()) / 86400000)
                  : null
                const plan = planLabel(s.weight, s.grind_type, s.frequency)
                const waMsg = whatsappMsgLink(s.clients.name, '[link]', s.weight, s.grind_type)
                return (
                  <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Link href={`/clients/${s.client_id}`} className="link-subtle" style={{ fontWeight: 600, fontSize: 14 }}>
                        {s.clients.name}
                      </Link>
                      <div style={{ fontSize: 12, color: 'var(--text-2)' }}>{plan} · {fmtMoney(s.price)}</div>
                    </div>
                    <div style={{ fontSize: 12, color: diasDesde && diasDesde > 3 ? 'var(--danger)' : 'var(--text-2)', whiteSpace: 'nowrap' }}>
                      {diasDesde !== null ? `hace ${diasDesde}d` : '—'}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-3)', whiteSpace: 'nowrap' }}>
                      {s.lastDunning
                        ? `Intento ${s.lastDunning.attempt_number} · ${fmtDate(s.lastDunning.sent_at)}`
                        : 'Sin intentos'}
                    </div>
                    {s.clients.phone && (
                      <a
                        href={whatsappUrl(s.clients.phone, waMsg)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn ghost btn-sm"
                        style={{ whiteSpace: 'nowrap' }}
                        title="Enviar link por WhatsApp"
                      >
                        <IconBrandWhatsapp size={14} />
                      </a>
                    )}
                    <Link href={`/clients/${s.client_id}`} className="btn ghost btn-sm" style={{ whiteSpace: 'nowrap' }}>
                      <IconRefresh size={14} />
                      Reintentar
                    </Link>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Metrics */}
        <div className="metrics">
          <MetricCard label="Suscriptores" icon={<IconUsers size={14} />} value={<>{activeSubs.length}<small>/ {allSubs.length} total</small></>} foot="activos este mes" />
          <MetricCard label="Ingreso del mes" icon={<IconCurrencyDollar size={14} />} value={<span className="mono">{fmtMoney(ingresoMes)}</span>} foot="suscripciones activas" />
          <MetricCard label="Ingreso proyectado" icon={<IconChartBar size={14} />} value={<span className="mono">{fmtMoney(ingresoProyectado)}</span>} foot="incluyendo pendientes" />
          <MetricCard label="Envíos esta semana" icon={<IconTruck size={14} />} value={<>{weekShipments.length}<small>{checkedCount > 0 ? `${checkedCount} listos` : 'pendientes'}</small></>} foot="próximos 7 días" />
          <MetricCard label="Pagos fallidos" icon={<IconAlertCircle size={14} />} value={failedWithDunning.length} foot={failedWithDunning.length > 0 ? 'requieren atención' : 'todo en orden'} alert={failedWithDunning.length > 0} down={failedWithDunning.length > 0} />
          <MetricCard label="Churn" icon={<IconTrendingDown size={14} />} value={`${churnRate}%`} foot="canceladas del total" down={churnRate > 10} />
          <MetricCard label="LTV estimado" icon={<IconTrendingUp size={14} />} value={<span className="mono">{ltv > 0 ? fmtMoney(ltv) : '—'}</span>} foot="valor por suscriptor" />
        </div>

        {/* Forecast próximos 7 días */}
        {upcomingNext7.length > 0 && (
          <div className="card card-pad" style={{ marginBottom: 18 }}>
            <p className="section-title" style={{ marginBottom: 10 }}>Próximos cobros — 7 días</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {upcomingNext7.map(s => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                  <Link href={`/clients/${s.client_id}`} className="link-subtle" style={{ flex: 1, fontWeight: 600, fontSize: 13 }}>
                    {s.clients.name}
                  </Link>
                  <span style={{ fontSize: 12, color: 'var(--text-2)' }}>{planLabel(s.weight, s.grind_type, s.frequency)}</span>
                  <span style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>{fmtMoney(s.price)}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-3)', whiteSpace: 'nowrap' }}>{fmtDate(s.next_payment_date)}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-2)', borderTop: '1px solid var(--border)', paddingTop: 8 }}>
              Total esperado: <strong>{fmtMoney(upcomingNext7.reduce((sum, s) => sum + s.price, 0))}</strong>
            </div>
          </div>
        )}

        <ShipmentChecklist weekShipments={weekShipments} checks={envChecks} onToggle={toggleCheck} onTracking={setTrackingSub} weekLabel={weekLabel} />
      </div>

      {trackingSub && (
        <TrackingModal
          subscriptionId={trackingSub.id}
          clientName={trackingSub.clients.name}
          clientPhone={trackingSub.clients.phone}
          clientEmail={trackingSub.clients.email}
          weight={trackingSub.weight}
          grindType={trackingSub.grind_type}
          frequency={trackingSub.frequency}
          deliveryPreference={trackingSub.delivery_preference}
          preferredPickupPointId={trackingSub.preferred_pickup_point_id}
          onClose={() => setTrackingSub(null)}
          onSuccess={() => {
            setTrackingSub(null)
            setEnvChecks(prev => ({ ...prev, [trackingSub.id]: true }))
            showToast('Envío marcado correctamente')
          }}
        />
      )}

      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </>
  )
}
