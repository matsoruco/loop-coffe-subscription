'use client'

import { useState, useEffect } from 'react'
import { IconTruck, IconX, IconBuildingStore, IconMail, IconCheck, IconBrandWhatsapp } from '@tabler/icons-react'
import { planLabel, whatsappShipmentMsg, whatsappPickupShippedMsg, whatsappUrl } from '@/lib/helpers'
import type { PickupPoint } from '@/lib/types'
import Modal from '@/components/Modal'

interface Props {
  subscriptionId: string
  clientName: string
  clientPhone?: string | null
  clientEmail?: string | null
  weight?: string
  grindType?: string
  frequency?: string
  deliveryPreference?: 'envio' | 'retiro'
  preferredPickupPointId?: string | null
  onClose: () => void
  onSuccess: (shipment?: { id: string; status: string; shipped_at?: string | null; created_at?: string | null; carrier?: string | null; tracking_number?: string | null; pickup_point_id?: string | null; pickup_points?: PickupPoint | null }) => void
}

type ShipmentResult = {
  id: string
  status: string
  shipped_at?: string | null
  created_at?: string | null
  carrier?: string | null
  tracking_number?: string | null
  pickup_point_id?: string | null
  pickup_points?: PickupPoint | null
}

type Mode = 'correo' | 'retiro'

export default function TrackingModal({ subscriptionId, clientName, clientPhone, clientEmail, weight, grindType, frequency, deliveryPreference, preferredPickupPointId, onClose, onSuccess }: Props) {
  const [mode, setMode] = useState<Mode>(deliveryPreference === 'retiro' ? 'retiro' : 'correo')
  const [tracking, setTracking] = useState('')
  const [points, setPoints] = useState<PickupPoint[]>([])
  const [selectedPoint, setSelectedPoint] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [sendingEmail, setSendingEmail] = useState(false)
  const [pendingMsg, setPendingMsg] = useState<string | null>(null)
  const [pendingShipment, setPendingShipment] = useState<ShipmentResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/pickup-points')
      .then(r => r.json())
      .then(({ points: pts }) => {
        if (Array.isArray(pts) && pts.length > 0) {
          setPoints(pts)
          const preferred = preferredPickupPointId && pts.find((p: PickupPoint) => p.id === preferredPickupPointId)
          setSelectedPoint(preferred ? preferred.id : pts[0].id)
        }
      })
      .catch(() => {})
  }, [])

  const canConfirm = mode === 'correo' ? tracking.trim().length > 0 : selectedPoint !== ''
  const plan = weight && grindType ? planLabel(weight, grindType, frequency) : ''

  async function handleConfirm() {
    if (!canConfirm) return
    setLoading(true)
    setError(null)

    const body: Record<string, unknown> = { subscription_id: subscriptionId }

    if (mode === 'correo') {
      body.carrier = 'Correo'
      body.tracking_number = tracking.trim()
    } else {
      body.carrier = 'Punto de retiro'
      body.pickup_point_id = selectedPoint
    }

    let data: { shipment?: ShipmentResult; error?: string }
    try {
      const res = await fetch('/api/shipments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      data = await res.json().catch(() => ({}))
      if (!res.ok || !data.shipment) {
        throw new Error(data.error || 'No se pudo guardar el envío.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el envío. Intentá de nuevo.')
      setLoading(false)
      return
    }

    setLoading(false)

    if (clientPhone || clientEmail) {
      let msg = ''
      if (mode === 'correo') {
        msg = whatsappShipmentMsg(clientName, plan, tracking.trim(), 'Correo')
      } else {
        const pt = points.find(p => p.id === selectedPoint)
        if (pt) msg = whatsappPickupShippedMsg(clientName, plan, pt.name)
      }
      if (msg) {
        setPendingShipment(data.shipment)
        setPendingMsg(msg)
        return
      }
    }

    onSuccess(data.shipment)
  }

  function sendWhatsApp() {
    if (clientPhone && pendingMsg) {
      window.open(whatsappUrl(clientPhone, pendingMsg), '_blank', 'noopener,noreferrer')
    }
    setPendingMsg(null)
    onSuccess(pendingShipment ?? undefined)
  }

  async function sendEmail() {
    if (!clientEmail || !pendingShipment) return
    setSendingEmail(true)
    const pt = mode === 'retiro' ? points.find(p => p.id === selectedPoint) : null
    await fetch('/api/email/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: clientEmail,
        clientName,
        plan,
        tracking: mode === 'correo' ? tracking.trim() : undefined,
        carrier: mode === 'correo' ? 'Correo' : undefined,
        pickupPointName: pt?.name,
      }),
    }).catch(() => {})
    setSendingEmail(false)
    setPendingMsg(null)
    onSuccess(pendingShipment)
  }

  function skipNotification() {
    setPendingMsg(null)
    onSuccess(pendingShipment ?? undefined)
  }

  // Pantalla de confirmación: WhatsApp o Email
  if (pendingMsg) {
    const firstName = clientName.split(' ')[0]
    return (
      <Modal onClose={skipNotification} maxWidth={400}>
          <div className="modal-head">
            <div className="spread">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--success-bg)', color: 'var(--success)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <IconCheck size={15} />
                </span>
                <h3 style={{ margin: 0 }}>Ya quedó</h3>
              </div>
              <button className="btn ghost btn-icon" onClick={skipNotification}><IconX size={18} /></button>
            </div>
          </div>
          <div className="modal-body">
            <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 16 }}>
              ¿Le avisamos a <strong>{firstName}</strong>?
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {clientPhone && (
                <button className="btn whatsapp" style={{ justifyContent: 'center' }} onClick={sendWhatsApp}>
                  <IconBrandWhatsapp size={16} />
                  Avisar por WhatsApp
                </button>
              )}
              {clientEmail && (
                <button className="btn primary" style={{ justifyContent: 'center' }} onClick={sendEmail} disabled={sendingEmail}>
                  <IconMail size={16} />
                  {sendingEmail ? 'Enviando…' : 'Avisar por mail'}
                </button>
              )}
            </div>
          </div>
          <div className="modal-foot">
            <button className="btn" onClick={skipNotification}>No avisar ahora</button>
          </div>
      </Modal>
    )
  }

  return (
    <Modal onClose={onClose}>
        <div className="modal-head">
          <div className="spread">
            <h3>Cargar envío</h3>
            <button className="btn ghost btn-icon" onClick={onClose}><IconX size={18} /></button>
          </div>
          <p>Dejá listo el envío de {clientName}</p>
        </div>

        <div className="modal-body">
          <div className="carrier-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 16 }}>
            <button
              className={`carrier-opt ${mode === 'correo' ? 'active' : ''}`}
              onClick={() => setMode('correo')}
            >
              <IconMail size={18} style={{ marginBottom: 2 }} />
              Correo
            </button>
            <button
              className={`carrier-opt ${mode === 'retiro' ? 'active' : ''}`}
              onClick={() => setMode('retiro')}
            >
              <IconBuildingStore size={18} style={{ marginBottom: 2 }} />
              Punto de retiro
              <small>Retira en local</small>
            </button>
          </div>

          {mode === 'correo' && (
            <>
              <label>Tracking</label>
              <input
                className="input"
                style={{ width: '100%' }}
                placeholder="Ej: 33001458920031"
                value={tracking}
                onChange={e => setTracking(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleConfirm()}
                autoFocus
              />
            </>
          )}

          {mode === 'retiro' && (
            <>
              {points.length === 0 ? (
                  <p style={{ fontSize: 13, color: 'var(--text-3)', padding: '8px 0' }}>
                    Todavía no cargaste puntos de retiro.{' '}
                    <a href="/configuracion" target="_blank" style={{ color: 'var(--terracotta)' }}>Lo hacés en Configuración →</a>
                  </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {points.map(pt => (
                    <button
                      key={pt.id}
                      className={`carrier-opt ${selectedPoint === pt.id ? 'active' : ''}`}
                      style={{ gridColumn: 'auto', textAlign: 'left', alignItems: 'flex-start' }}
                      onClick={() => setSelectedPoint(pt.id)}
                    >
                      <strong style={{ fontSize: 13 }}>{pt.name}</strong>
                      <small style={{ marginTop: 2 }}>{pt.address}</small>
                      {pt.hours && <small style={{ color: 'var(--text-3)' }}>{pt.hours}</small>}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {clientPhone && (
            <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 10 }}>
              Cuando lo guardes, le podés avisar por WhatsApp.
            </p>
          )}

          {error && (
            <p style={{ fontSize: 13, color: 'var(--danger, #c0392b)', marginTop: 10 }}>
              {error}
            </p>
          )}
        </div>

        <div className="modal-foot">
          <button className="btn" onClick={onClose}>Cancelar</button>
          <button
            className="btn primary"
            onClick={handleConfirm}
            disabled={!canConfirm || loading}
          >
            <IconTruck size={16} />
            {loading ? 'Guardando…' : 'Guardar envío'}
          </button>
        </div>
    </Modal>
  )
}
