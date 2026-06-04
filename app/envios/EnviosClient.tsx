'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  IconTruck,
  IconPackage,
  IconCircleCheck,
  IconChevronDown,
  IconChevronRight,
  IconClock,
  IconX,
} from '@tabler/icons-react'
import { fmtDate, fmtMoney, planLabel } from '@/lib/helpers'
import type { SubscriptionWithClient, Shipment, Payment } from '@/lib/types'
import TrackingModal from '@/components/TrackingModal'
import WhatsAppConfirmModal from '@/components/WhatsAppConfirmModal'
import Modal from '@/components/Modal'
import Toast from '@/components/Toast'
import TopBar from '@/components/TopBar'
import { whatsappDeliveredMsg, whatsappPickupReadyMsg } from '@/lib/helpers'

interface PendingShipment {
  subscription: SubscriptionWithClient
  client: {
    id: string
    name: string
    phone: string | null
    street: string | null
    neighborhood: string | null
    city: string | null
  }
  lastPayment: Payment | null
}

interface ShipmentWithSub extends Shipment {
  subscription: SubscriptionWithClient
}

interface Props {
  pendingShipments: PendingShipment[]
  inTransitShipments: ShipmentWithSub[]
  deliveredShipments: ShipmentWithSub[]
}

type Tab = 'pending' | 'transit' | 'delivered'

export default function EnviosClient({ pendingShipments, inTransitShipments, deliveredShipments }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('pending')
  const [trackingSub, setTrackingSub] = useState<SubscriptionWithClient | null>(null)
  const [toast, setToast] = useState('')
  const [deliveringId, setDeliveringId] = useState<string | null>(null)
  const [waConfirm, setWaConfirm] = useState<{ title: string; message: string; clientName: string; phone: string } | null>(null)
  const [localInTransit, setLocalInTransit] = useState(inTransitShipments)
  const [localPending, setLocalPending] = useState(pendingShipments)
  const [cancelTarget, setCancelTarget] = useState<ShipmentWithSub | null>(null)
  const [cancelling, setCancelling] = useState(false)

  const tabs: { id: Tab; label: string; short: string; count: number; icon: React.ReactNode }[] = [
    { id: 'pending', label: 'Pendiente de envío', short: 'Pendientes', count: localPending.length, icon: <IconClock size={15} /> },
    { id: 'transit', label: 'En camino', short: 'En camino', count: localInTransit.length, icon: <IconTruck size={15} /> },
    { id: 'delivered', label: 'Entregados', short: 'Entregados', count: deliveredShipments.length, icon: <IconCircleCheck size={15} /> },
  ]

  async function markDelivered(shipment: ShipmentWithSub) {
    setDeliveringId(shipment.id)
    try {
      const res = await fetch(`/api/shipments/${shipment.id}`, { method: 'PATCH' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.shipment) {
        throw new Error(data.error || 'No se pudo marcar como entregado.')
      }

      setLocalInTransit(prev => prev.filter(s => s.id !== shipment.id))
      setToast('Listo, quedó como entregado')

      const sub = shipment.subscription
      const client = sub.clients
      if (client.phone) {
        const plan = planLabel(sub.weight, sub.grind_type, sub.frequency)
        let msg = ''
        const isPickup = shipment.carrier === 'Punto de retiro'
        if (isPickup && shipment.pickup_points) {
          msg = whatsappPickupReadyMsg(client.name, plan, shipment.pickup_points.name, shipment.pickup_points.address, shipment.pickup_points.hours)
        } else {
          msg = whatsappDeliveredMsg(client.name, plan)
        }
        if (msg) {
          setWaConfirm({ title: isPickup ? 'Ya se puede retirar' : 'Ya llegó', message: msg, clientName: client.name, phone: client.phone })
        }
      }
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'No se pudo marcar como entregado.')
    } finally {
      setDeliveringId(null)
    }
  }

  async function cancelShipment(shipment: ShipmentWithSub) {
    setCancelling(true)
    try {
      const res = await fetch(`/api/shipments/${shipment.id}`, { method: 'DELETE' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'No se pudo cancelar el envío.')
      }
      setLocalInTransit(prev => prev.filter(s => s.id !== shipment.id))
      setCancelTarget(null)
      setToast('Envío cancelado, volvió a pendientes')
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'No se pudo cancelar el envío.')
    } finally {
      setCancelling(false)
    }
  }

  function handleTrackingSuccess() {
    setTrackingSub(null)
    setToast('Listo, el envío quedó cargado')
    // Remove from pending (will show in transit on next reload)
    if (trackingSub) {
      setLocalPending(prev => prev.filter(p => p.subscription.id !== trackingSub.id))
    }
  }

  return (
    <>
      <TopBar title="Envíos" />

      <div className="content">
        {/* Tabs */}
        <div className="envios-tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`envios-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              <span className="tab-label-full">{tab.label}</span>
              <span className="tab-label-short">{tab.short}</span>
              <span className="envios-tab-count">{tab.count}</span>
            </button>
          ))}
        </div>

        {/* Pending shipments */}
        {activeTab === 'pending' && (
          <div className="envios-section">
            {localPending.length === 0 ? (
              <div className="card card-pad" style={{ textAlign: 'center', color: 'var(--text-3)' }}>
                <IconPackage size={24} style={{ marginBottom: 8, opacity: 0.4 }} />
                <div>No hay nada para despachar. Bien ahí.</div>
              </div>
            ) : (
              <div className="envios-list">
                {localPending.map(item => (
                  <div key={item.subscription.id} className="envio-card">
                    <div className="envio-card-header">
                      <div className="envio-card-client">
                        <strong>{item.client.name}</strong>
                        {item.client.phone && <small>{item.client.phone}</small>}
                      </div>
                      <span className="badge-pill pending">Pendiente</span>
                    </div>
                    <div className="envio-card-details">
                      <div className="envio-card-plan">
                        <span className="tag weight">{item.subscription.weight}</span>
                        <span className="tag">{item.subscription.grind_type}</span>
                      </div>
                      <div className="envio-card-addr">
                        {item.client.street && <span>{item.client.street}</span>}
                        {item.client.neighborhood && <small>{item.client.neighborhood}, {item.client.city}</small>}
                      </div>
                      {item.lastPayment && (
                        <div className="envio-card-payment">
                          <IconCircleCheck size={12} style={{ color: 'var(--success)' }} />
                          <span>Pagó {fmtDate(item.lastPayment.payment_date)} · {fmtMoney(item.lastPayment.amount)}</span>
                        </div>
                      )}
                    </div>
                    <div className="envio-card-actions">
                      <Link href={`/clients/${item.client.id}`} className="btn btn-sm ghost">Ficha →</Link>
                      <button className="btn btn-sm primary" onClick={() => setTrackingSub(item.subscription)}>
                        <IconTruck size={14} />
                        Cargar envío
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* In transit */}
        {activeTab === 'transit' && (
          <div className="envios-section">
            {localInTransit.length === 0 ? (
              <div className="card card-pad" style={{ textAlign: 'center', color: 'var(--text-3)' }}>
                <IconTruck size={24} style={{ marginBottom: 8, opacity: 0.4 }} />
                <div>No hay envíos dando vueltas ahora.</div>
              </div>
            ) : (
              <div className="envios-list">
                {localInTransit.map(shipment => (
                  <div key={shipment.id} className="envio-card">
                    <div className="envio-card-header">
                      <div className="envio-card-client">
                        <strong>{shipment.subscription.clients.name}</strong>
                        {shipment.subscription.clients.phone && <small>{shipment.subscription.clients.phone}</small>}
                      </div>
                      <span className="badge-pill pending">En camino</span>
                    </div>
                    <div className="envio-card-details">
                      <div className="envio-card-plan">
                        <span className="tag weight">{shipment.subscription.weight}</span>
                        <span className="tag">{shipment.subscription.grind_type}</span>
                      </div>
                      {shipment.carrier && (
                        <div className="envio-card-carrier">
                          <IconTruck size={12} />
                          <span>{shipment.carrier}</span>
                          {shipment.tracking_number && <span className="track">{shipment.tracking_number}</span>}
                          {shipment.pickup_points && <span> · {shipment.pickup_points.name}</span>}
                        </div>
                      )}
                      <div className="envio-card-payment">
                        <IconClock size={12} />
                        <span>Enviado {fmtDate(shipment.shipped_at)}</span>
                      </div>
                    </div>
                    <div className="envio-card-actions">
                      <Link href={`/clients/${shipment.subscription.clients.id}`} className="btn btn-sm ghost">Ficha →</Link>
                      <button
                        className="btn btn-sm ghost"
                        disabled={deliveringId === shipment.id}
                        onClick={() => setCancelTarget(shipment)}
                      >
                        <IconX size={14} />
                        Cancelar
                      </button>
                      <button
                        className="btn btn-sm primary"
                        disabled={deliveringId === shipment.id}
                        onClick={() => markDelivered(shipment)}
                      >
                        <IconCircleCheck size={14} />
                        {deliveringId === shipment.id ? '…' : shipment.carrier === 'Punto de retiro' ? 'Avisar retiro' : 'Marcar entrega'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Delivered */}
        {activeTab === 'delivered' && (
          <div className="envios-section">
            {deliveredShipments.length === 0 ? (
              <div className="card card-pad" style={{ textAlign: 'center', color: 'var(--text-3)' }}>
                <IconCircleCheck size={24} style={{ marginBottom: 8, opacity: 0.4 }} />
                <div>No hubo entregas en los últimos 30 días.</div>
              </div>
            ) : (
              <div className="envios-list">
                {deliveredShipments.map(shipment => (
                  <div key={shipment.id} className="envio-card delivered">
                    <div className="envio-card-header">
                      <div className="envio-card-client">
                        <strong>{shipment.subscription.clients.name}</strong>
                      </div>
                      <span className="badge-pill active">Entregado</span>
                    </div>
                    <div className="envio-card-details">
                      <div className="envio-card-plan">
                        <span className="tag weight">{shipment.subscription.weight}</span>
                        <span className="tag">{shipment.subscription.grind_type}</span>
                      </div>
                      <div className="envio-card-payment">
                        <IconCircleCheck size={12} style={{ color: 'var(--success)' }} />
                        <span>Entregado {fmtDate(shipment.delivered_at)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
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
          onSuccess={handleTrackingSuccess}
        />
      )}

      {cancelTarget && (
        <Modal onClose={() => !cancelling && setCancelTarget(null)} maxWidth={420}>
          <div className="modal-head">
            <strong>Cancelar envío</strong>
            <button className="btn ghost btn-icon" onClick={() => !cancelling && setCancelTarget(null)}><IconX size={18} /></button>
          </div>
          <div className="modal-body">
            <p style={{ margin: 0 }}>
              Se va a cancelar el envío de <strong>{cancelTarget.subscription.clients.name}</strong>. Se repone el stock
              descontado y la suscripción vuelve a <strong>Pendiente de envío</strong>.
            </p>
          </div>
          <div className="modal-foot">
            <button className="btn ghost" onClick={() => setCancelTarget(null)} disabled={cancelling}>Volver</button>
            <button className="btn primary" onClick={() => cancelShipment(cancelTarget)} disabled={cancelling}>
              {cancelling ? '…' : 'Cancelar envío'}
            </button>
          </div>
        </Modal>
      )}

      {waConfirm && (
        <WhatsAppConfirmModal
          title={waConfirm.title}
          clientName={waConfirm.clientName}
          phone={waConfirm.phone}
          message={waConfirm.message}
          onClose={() => setWaConfirm(null)}
        />
      )}

      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </>
  )
}
