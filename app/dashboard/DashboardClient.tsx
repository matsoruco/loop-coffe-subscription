'use client'

import { useState, useEffect } from 'react'
import {
  IconUsers,
  IconCurrencyDollar,
  IconTruck,
  IconAlertCircle,
  IconChartBar,
} from '@tabler/icons-react'
import { fmtMoney } from '@/lib/helpers'
import type { ClientWithSubscription, SubscriptionWithClient } from '@/lib/types'
import TrackingModal from '@/components/TrackingModal'
import Toast from '@/components/Toast'
import TopBar from '@/components/TopBar'
import MetricCard from '@/components/MetricCard'
import AlertBanner from '@/components/AlertBanner'
import ShipmentChecklist from '@/components/ShipmentChecklist'
import { addMonths, fmtDateFull } from '@/lib/helpers'

interface Props {
  clients: ClientWithSubscription[]
  weekShipments: SubscriptionWithClient[]
  upcomingPayments: SubscriptionWithClient[]
}

export default function DashboardClient({ clients, weekShipments, upcomingPayments }: Props) {
  const [envChecks, setEnvChecks] = useState<Record<string, boolean>>({})
  const [trackingSub, setTrackingSub] = useState<SubscriptionWithClient | null>(null)
  const [toast, setToast] = useState('')
  const [currentDate, setCurrentDate] = useState('')

  useEffect(() => {
    setCurrentDate(new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))
  }, [])

  // Metrics
  const allSubs = clients.flatMap(c => c.subscriptions)
  const activeSubs = allSubs.filter(s => s.status === 'active')
  const failedSubs = allSubs.filter(s => s.status === 'failed')
  const ingresoMes = activeSubs.reduce((sum, s) => sum + s.price, 0)
  const ingresoProyectado = ingresoMes + allSubs.filter(s => s.status === 'pending').reduce((sum, s) => sum + s.price, 0)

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
        <AlertBanner
          count={failedSubs.length}
          names={clients
            .filter(c => c.subscriptions.some(s => s.status === 'failed'))
            .map(c => c.name)
            .join(', ')}
          resolveHref={failedSubs.length > 0 ? `/clients/${clients.find(c => c.subscriptions.some(s => s.status === 'failed'))?.id}` : '/clients'}
        />

        {/* Metrics */}
        <div className="metrics">
          <MetricCard label="Suscriptores" icon={<IconUsers size={14} />} value={<>{activeSubs.length}<small>/ {allSubs.length} total</small></>} foot="activos este mes" />
          <MetricCard label="Ingreso del mes" icon={<IconCurrencyDollar size={14} />} value={<span className="mono">{fmtMoney(ingresoMes)}</span>} foot="suscripciones activas" />
          <MetricCard label="Ingreso proyectado" icon={<IconChartBar size={14} />} value={<span className="mono">{fmtMoney(ingresoProyectado)}</span>} foot="incluyendo pendientes" />
          <MetricCard label="Envíos esta semana" icon={<IconTruck size={14} />} value={<>{weekShipments.length}<small>{checkedCount > 0 ? `${checkedCount} listos` : 'pendientes'}</small></>} foot="próximos 7 días" />
          <MetricCard label="Pagos fallidos" icon={<IconAlertCircle size={14} />} value={failedSubs.length} foot={failedSubs.length > 0 ? 'requieren atención' : 'todo en orden'} alert={failedSubs.length > 0} down={failedSubs.length > 0} />
        </div>

        <ShipmentChecklist weekShipments={weekShipments} checks={envChecks} onToggle={toggleCheck} onTracking={setTrackingSub} weekLabel={weekLabel} />
      </div>

      {trackingSub && (
        <TrackingModal
          subscriptionId={trackingSub.id}
          clientName={trackingSub.clients.name}
          clientPhone={trackingSub.clients.phone}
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
