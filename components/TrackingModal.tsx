'use client'

import { useState, useEffect } from 'react'
import { IconTruck, IconX, IconBuildingStore, IconMail, IconCheck, IconBrandWhatsapp } from '@tabler/icons-react'
import { planLabel, whatsappShipmentMsg, whatsappPickupShippedMsg, whatsappUrl } from '@/lib/helpers'
import type { PickupPoint } from '@/lib/types'

interface Props {
  subscriptionId: string
  clientName: string
  clientPhone?: string | null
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

export default function TrackingModal({ subscriptionId, clientName, clientPhone, weight, grindType, frequency, deliveryPreference, preferredPickupPointId, onClose, onSuccess }: Props) {
  const [mode, setMode] = useState<Mode>(deliveryPreference === 'retiro' ? 'retiro' : 'correo')
  const [tracking, setTracking] = useState('')
  const [points, setPoints] = useState<PickupPoint[]>([])
  const [selectedPoint, setSelectedPoint] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [pendingMsg, setPendingMsg] = useState<string | null>(null)
  const [pendingShipment, setPendingShipment] = useState<ShipmentResult | null>(null)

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

    const body: Record<string, unknown> = { subscription_id: subscriptionId }

    if (mode === 'correo') {
      body.carrier = 'Correo'
      body.tracking_number = tracking.trim()
    } else {
      body.carrier = 'Punto de retiro'
      body.pickup_point_id = selectedPoint
    }

    const res = await fetch('/api/shipments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = await res.json()

    setLoading(false)

    if (clientPhone) {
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

  function skipWhatsApp() {
    setPendingMsg(null)
    onSuccess(pendingShipment ?? undefined)
  }

  // Pantalla de confirmación WhatsApp
  if (pendingMsg) {
    return (
      <div className="modal-backdrop" onClick={skipWhatsApp}>
        <div className="modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
          <div className="modal-head">
            <div className="spread">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--success-bg)', color: 'var(--success)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <IconCheck size={15} />
                </span>
                <h3 style={{ margin: 0 }}>Envío registrado</h3>
              </div>
              <button className="btn ghost btn-icon" onClick={skipWhatsApp}><IconX size={18} /></button>
            </div>
          </div>
          <div className="modal-body">
            <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 8 }}>
              ¿Querés avisarle a <strong>{clientName.split(' ')[0]}</strong> por WhatsApp? Podés editar el mensaje:
            </p>
            <textarea
              className="textarea-input"
              rows={5}
              value={pendingMsg}
              onChange={e => setPendingMsg(e.target.value)}
              style={{
                width: '100%',
                fontSize: 12.5,
                lineHeight: 1.5,
                resize: 'vertical',
              }}
            />
          </div>
          <div className="modal-foot">
            <button className="btn" onClick={skipWhatsApp}>Omitir</button>
            <button className="btn whatsapp" onClick={sendWhatsApp}>
              <IconBrandWhatsapp size={16} />
              Enviar a {clientName.split(' ')[0]}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div className="spread">
            <h3>Marcar como enviado</h3>
            <button className="btn ghost btn-icon" onClick={onClose}><IconX size={18} /></button>
          </div>
          <p>Registrá el envío para {clientName}</p>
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
              <label>Número de seguimiento</label>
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
                  No hay puntos de retiro configurados.{' '}
                  <a href="/configuracion" target="_blank" style={{ color: 'var(--terracotta)' }}>Agregar en Configuración →</a>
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
              Al confirmar podrás enviarle un mensaje por WhatsApp.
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
            {loading ? 'Guardando…' : 'Confirmar envío'}
          </button>
        </div>
      </div>
    </div>
  )
}
