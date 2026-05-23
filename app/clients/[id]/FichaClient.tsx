'use client'

import { useState, useRef, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  IconChevronLeft,
  IconBrandWhatsapp,
  IconLink,
  IconCopy,
  IconCheck,
  IconTruck,
  IconPlayerPause,
  IconPlayerPlay,
  IconX,
  IconRefresh,
  IconEdit,
  IconCreditCard,
  IconPackage,
  IconCircleCheck,
  IconAlertCircle,
  IconClock,
  IconExternalLink,
  IconTrash,
} from '@tabler/icons-react'
import { createClient } from '@/lib/supabase/client'
import {
  fmtMoney,
  fmtDate,
  fmtDateLong,
  initials,
  MOLIENDA_LABELS,
  statusLabel,
  whatsappUrl,
  whatsappMsgLink,
  whatsappDeliveredMsg,
  whatsappPickupReadyMsg,
  planLabel,
  PAYMENT_METHOD_LABELS,
} from '@/lib/helpers'
import type { ClientWithSubscription, Payment, Shipment } from '@/lib/types'
import TrackingModal from '@/components/TrackingModal'
import WhatsAppConfirmModal from '@/components/WhatsAppConfirmModal'
import Toast from '@/components/Toast'
import FichaLeft from '@/components/FichaLeft'
import FichaRight from '@/components/FichaRight'
import Badge from '@/components/Badge'

interface Props {
  client: ClientWithSubscription
  payments: Payment[]
  shipments: Shipment[]
  backHref?: string
}

export default function FichaClient({ client, payments, shipments, backHref = '/clients' }: Props) {
  const router = useRouter()
  const sub = client.subscriptions[0]
  const [mpLink, setMpLink] = useState<string | null>(sub?.mp_link ?? null)
  const [notes, setNotes] = useState(client.internal_notes ?? '')
  const [savedAt, setSavedAt] = useState<Date | null>(null)
  const [showTracking, setShowTracking] = useState(false)
  const [toast, setToast] = useState<string | { message: string; type?: 'success' | 'error'; traceId?: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const [generatingLink, setGeneratingLink] = useState(false)
  const [pausing, setPausing] = useState(false)
  const [reactivating, setReactivating] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [retrying, setRetrying] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [editForm, setEditForm] = useState({
    name: client.name,
    email: client.email,
    phone: client.phone ?? '',
    street: client.street ?? '',
    neighborhood: client.neighborhood ?? '',
    city: client.city ?? '',
    postal_code: client.postal_code ?? '',
    delivery_notes: client.delivery_notes ?? '',
  })
  const [editSaving, setEditSaving] = useState(false)
  const [localClient, setLocalClient] = useState(client)
  const [localSub, setLocalSub] = useState(sub)
  const [localShipments, setLocalShipments] = useState(shipments)
  const [deliveringId, setDeliveringId] = useState<string | null>(null)
  const [waConfirm, setWaConfirm] = useState<{ title: string; message: string } | null>(null)
  const [registeringPayment, setRegisteringPayment] = useState(false)
  const [localPayments, setLocalPayments] = useState(payments)
  const [deleting, setDeleting] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  async function eliminarCliente() {
    if (!confirm(`¿Eliminar a ${localClient.name}? Podés restaurarlo desde Auditoría.`)) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/clients/${client.id}`, { method: 'DELETE' })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || 'Error del servidor al eliminar')
      }
      router.push('/clients')
    } catch (err: any) {
      setDeleting(false)
      const trace = 'tr-del-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: `No se pudo eliminar el cliente: ${err.message || 'Error de red'}.`,
        type: 'error',
        traceId: trace
      })
    }
  }

  async function markDelivered(shipment: Shipment) {
    setDeliveringId(shipment.id)
    try {
      const res = await fetch(`/api/shipments/${shipment.id}`, { method: 'PATCH' })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || 'Error al actualizar el envío')
      }
      const { shipment: updated } = await res.json()
      if (updated) {
        setLocalShipments(prev => prev.map(s => s.id === updated.id ? updated : s))
        setToast('Envío marcado como entregado')
        if (localClient.phone && localSub) {
          const plan = planLabel(localSub.weight, localSub.grind_type, localSub.frequency)
          let msg = ''
          const isPickup = shipment.carrier === 'Punto de retiro'
          if (isPickup && shipment.pickup_points) {
            const pt = shipment.pickup_points
            msg = whatsappPickupReadyMsg(localClient.name, plan, pt.name, pt.address, pt.hours)
          } else {
            msg = whatsappDeliveredMsg(localClient.name, plan)
          }
          if (msg) setWaConfirm({ title: isPickup ? 'Listo para retirar' : 'Entrega registrada', message: msg })
        }
      } else {
        throw new Error('No se recibió la actualización del envío')
      }
    } catch (err: any) {
      const trace = 'tr-sh-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: `No se pudo marcar como entregado: ${err.message || 'Error de red'}.`,
        type: 'error',
        traceId: trace
      })
    } finally {
      setDeliveringId(null)
    }
  }

  async function generateLink() {
    if (!sub) return
    setGeneratingLink(true)
    try {
      const res = await fetch('/api/mp/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: client.id, subscription_id: sub.id }),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || 'Error al conectar con MercadoPago')
      }
      const data = await res.json()
      if (data.mp_link) {
        setMpLink(data.mp_link)
        setToast('Link de MercadoPago generado')
      } else {
        throw new Error('La respuesta de MercadoPago no contiene el enlace')
      }
    } catch (err: any) {
      const trace = 'tr-mpg-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: `No se pudo generar el enlace: ${err.message || 'Error de red'}.`,
        type: 'error',
        traceId: trace
      })
    } finally {
      setGeneratingLink(false)
    }
  }

  async function copyLink() {
    if (!mpLink) return
    await navigator.clipboard.writeText(mpLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    setToast('Link copiado al portapapeles')
  }

  async function callUpdateSub(action: 'pause' | 'resume' | 'cancel') {
    if (!sub) return
    const res = await fetch('/api/mp/update-subscription', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription_id: sub.id, action }),
    })
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}))
      throw new Error(errData.error || `Fallo al ejecutar acción ${action}`)
    }
    const data = await res.json()
    return data.status as string | undefined
  }

  async function pausar() {
    if (!sub || !localSub) return
    setPausing(true)
    try {
      const newStatus = await callUpdateSub('pause')
      if (newStatus) {
        setLocalSub(prev => prev ? { ...prev, status: newStatus as typeof prev.status } : prev)
        setToast('Suscripción pausada')
      } else {
        throw new Error('No se recibió la actualización del estado')
      }
    } catch (err: any) {
      const trace = 'tr-pau-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: `No se pudo pausar la suscripción: ${err.message || 'Error desconocido'}.`,
        type: 'error',
        traceId: trace
      })
    } finally {
      setPausing(false)
    }
  }

  async function reactivar() {
    if (!sub || !localSub) return
    setReactivating(true)
    try {
      const newStatus = await callUpdateSub('resume')
      if (newStatus) {
        setLocalSub(prev => prev ? { ...prev, status: newStatus as typeof prev.status } : prev)
        setToast('Suscripción reactivada')
      } else {
        throw new Error('No se recibió la actualización del estado')
      }
    } catch (err: any) {
      const trace = 'tr-rea-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: `No se pudo reactivar la suscripción: ${err.message || 'Error de red'}.`,
        type: 'error',
        traceId: trace
      })
    } finally {
      setReactivating(false)
    }
  }

  async function cancelar() {
    if (!sub || !localSub) return
    if (!confirm('¿Cancelar la suscripción? Esta acción no se puede deshacer.')) return
    setCancelling(true)
    try {
      const newStatus = await callUpdateSub('cancel')
      if (newStatus) {
        setLocalSub(prev => prev ? { ...prev, status: newStatus as typeof prev.status } : prev)
        setToast('Suscripción cancelada')
      } else {
        throw new Error('No se recibió la actualización del estado')
      }
    } catch (err: any) {
      const trace = 'tr-can-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: `No se pudo cancelar la suscripción: ${err.message || 'Error de red'}.`,
        type: 'error',
        traceId: trace
      })
    } finally {
      setCancelling(false)
    }
  }

  async function retryPayment() {
    if (!sub) return
    setRetrying(true)
    try {
      const res = await fetch('/api/mp/create-subscription?force_renew=true', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: client.id, subscription_id: sub.id }),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || 'Error al generar nuevo link de pago')
      }
      const data = await res.json()
      if (data.mp_link) {
        setMpLink(data.mp_link)
        setLocalSub(prev => prev ? { ...prev, mp_link: data.mp_link } : prev)
        setToast('Nuevo link de pago generado')
        await fetch('/api/dunning', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subscription_id: sub.id, channel: 'whatsapp' }),
        })
      } else {
        throw new Error('La respuesta de MercadoPago no contiene el enlace')
      }
    } catch (err: any) {
      const trace = 'tr-ret-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: `No se pudo generar nuevo link: ${err.message || 'Error de red'}.`,
        type: 'error',
        traceId: trace
      })
    } finally {
      setRetrying(false)
    }
  }

  async function registerManualPayment() {
    if (!localSub) return
    setRegisteringPayment(true)
    try {
      const res = await fetch('/api/payments/manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription_id: localSub.id, amount: localSub.price }),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || 'Error al registrar pago manual')
      }
      const data = await res.json()
      if (data.payment) {
        setLocalPayments(prev => [data.payment, ...prev])
        setLocalSub(prev => prev ? { ...prev, status: 'active' } : prev)
        setToast('Pago registrado correctamente')
      } else {
        throw new Error('La respuesta no contiene el pago registrado')
      }
    } catch (err: any) {
      const trace = 'tr-man-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: `No se pudo registrar el pago: ${err.message || 'Error de red'}.`,
        type: 'error',
        traceId: trace
      })
    } finally {
      setRegisteringPayment(false)
    }
  }

  async function saveEdit() {
    setEditSaving(true)
    try {
      const res = await fetch(`/api/clients/${client.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || 'Error al guardar los cambios del cliente')
      }
      const data = await res.json()
      if (data.client) {
        setLocalClient(data.client)
        setToast('Datos actualizados')
        setShowEdit(false)
      } else {
        throw new Error('La respuesta no contiene los datos del cliente actualizados')
      }
    } catch (err: any) {
      const trace = 'tr-sav-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: `No se pudieron guardar los cambios: ${err.message || 'Error de red'}.`,
        type: 'error',
        traceId: trace
      })
    } finally {
      setEditSaving(false)
    }
  }

  const handleNotesChange = useCallback((val: string) => {
    setNotes(val)
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      const supabase = createClient()
      await supabase.from('clients').update({ internal_notes: val }).eq('id', client.id)
      setSavedAt(new Date())
    }, 1500)
  }, [client.id])

  const status = localSub?.status ?? 'pending'
  const waLinkMsg = whatsappMsgLink(client.name, mpLink ?? '[link]', localSub?.weight ?? '', localSub?.grind_type ?? '')

  const shipmentStatusDot = (s: Shipment) => {
    if (s.status === 'delivered') return 'ok'
    if (s.status === 'shipped') return 'info'
    return 'warn'
  }

  const paymentDot = (p: Payment) => {
    if (p.status === 'paid') return 'ok'
    if (p.status === 'failed') return 'fail'
    return 'warn'
  }

  return (
    <>
      <div className="topbar">
        <div>
          <div className="crumb">
            <Link href={backHref}>Clientes</Link>
            <span>/</span>
            <span>{client.name}</span>
          </div>
          <h1 className="serif" style={{ fontSize: 24, marginTop: 2 }}>Ficha de cliente</h1>
        </div>
        <div className="topbar-actions">
          <Link href={backHref} className="btn ghost">
            <IconChevronLeft size={16} />
            Volver
          </Link>
          <button className="btn ghost" onClick={() => setShowEdit(true)}>
            <IconEdit size={16} />
            Editar
          </button>
        </div>
      </div>

      <div className="content">
        {/* Header */}
        <div className="ficha-head fade-in">
          <div className="avatar" style={{ width: 60, height: 60, fontSize: 18 }}>
            {initials(client.name)}
          </div>
          <div>
            <h1>{client.name}</h1>
            <div className="sub">
              <Badge status={status} label={statusLabel(status)} />
              <span>cliente desde {fmtDateLong(client.created_at)}</span>
            </div>
          </div>
        </div>

        <div className="ficha-grid">
          <FichaLeft>
            {/* Personal data */}
            <div className="card card-pad data-block" style={{ marginBottom: 18 }}>
              <p className="section-title">Datos personales</p>
              <div className="data-row">
                <span className="label">Email</span>
                <span className="val">{localClient.email}</span>
              </div>
              <div className="data-row">
                <span className="label">Teléfono</span>
                <span className="val">{localClient.phone ?? '—'}</span>
              </div>
              <div className="data-row">
                <span className="label">Dirección</span>
                <span className="val">
                  {localClient.street ?? '—'}
                  {localClient.neighborhood && <span className="muted">{localClient.neighborhood}, {localClient.city}</span>}
                </span>
              </div>
              {localClient.delivery_notes && (
                <div className="data-row">
                  <span className="label">Notas envío</span>
                  <span className="val" style={{ color: 'var(--text-2)' }}>{localClient.delivery_notes}</span>
                </div>
              )}
            </div>

            {/* Plan summary */}
            {localSub && (
              <div className="plan-summary">
                <div className="top-line">
                  <span className="plan-name serif">
                    {localSub.weight} · {MOLIENDA_LABELS[localSub.grind_type] ?? localSub.grind_type}
                  </span>
                  <span className="price">{fmtMoney(localSub.price)}<span style={{ fontFamily: 'inherit', fontSize: 12, color: 'var(--text-3)' }}>/mes</span></span>
                </div>
                {localSub.payment_method && (
                  <div style={{ fontSize: 12, color: 'var(--text-2)', marginBottom: 6 }}>
                    Método de pago: <strong>{PAYMENT_METHOD_LABELS[localSub.payment_method] ?? localSub.payment_method}</strong>
                  </div>
                )}
                <div className="next">
                  <div>
                    <label>Próximo cobro</label>
                    <span className="v">
                      {localSub.status === 'pending'
                        ? <span style={{ color: 'var(--warning)', fontSize: 12 }}>Al confirmar pago</span>
                        : fmtDate(localSub.next_payment_date)}
                    </span>
                  </div>
                  <div>
                    <label>Próximo envío</label>
                    <span className="v">
                      {localSub.status === 'pending'
                        ? <span style={{ color: 'var(--warning)', fontSize: 12 }}>Al confirmar pago</span>
                        : fmtDate(localSub.next_shipping_date)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="action-stack">
              {/* MercadoPago actions - only for MP subscriptions */}
              {localSub && localSub.payment_method !== 'transferencia' && (
                <button
                  className="btn btn-block"
                  onClick={generateLink}
                  disabled={generatingLink}
                >
                  <IconLink size={16} />
                  {generatingLink ? 'Generando…' : 'Generar link MercadoPago'}
                </button>
              )}

              {/* Transfer actions - register manual payment */}
              {localSub && localSub.payment_method === 'transferencia' && localSub.status !== 'active' && (
                <button
                  className="btn primary btn-block"
                  onClick={registerManualPayment}
                  disabled={registeringPayment}
                >
                  <IconCreditCard size={16} />
                  {registeringPayment ? 'Registrando…' : 'Registrar pago de transferencia'}
                </button>
              )}

              {mpLink && (
                <div className="mp-link-box">
                  <span className="url">{mpLink}</span>
                  <button className="btn btn-sm" onClick={copyLink}>
                    {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                    {copied ? 'Copiado' : 'Copiar'}
                  </button>
                </div>
              )}

              {mpLink && (
                <a
                  href={whatsappUrl(client.phone ?? '', waLinkMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn whatsapp btn-block"
                >
                  <IconBrandWhatsapp size={16} />
                  Enviar link por WhatsApp
                </a>
              )}

              {localSub && (
                <button className="btn btn-block" onClick={() => setShowTracking(true)}>
                  <IconTruck size={16} />
                  Marcar como enviado
                </button>
              )}

              {localSub && localSub.status === 'failed' && localSub.payment_method !== 'transferencia' && (
                <button className="btn primary btn-block" onClick={retryPayment} disabled={retrying}>
                  <IconRefresh size={16} />
                  {retrying ? 'Generando…' : 'Generar nuevo link de pago'}
                </button>
              )}

              {localSub && localSub.status === 'active' && (
                <button className="btn ghost btn-block" onClick={pausar} disabled={pausing}>
                  <IconPlayerPause size={16} />
                  {pausing ? 'Pausando…' : 'Pausar suscripción'}
                </button>
              )}

              {localSub && (localSub.status === 'paused' || localSub.status === 'failed') && (
                <button className="btn primary btn-block" onClick={reactivar} disabled={reactivating}>
                  <IconPlayerPlay size={16} />
                  {reactivating ? 'Reactivando…' : 'Reactivar suscripción'}
                </button>
              )}

              {localSub && localSub.status !== 'cancelled' && (
                <button className="btn danger btn-block" onClick={cancelar} disabled={cancelling}>
                  <IconX size={16} />
                  {cancelling ? 'Cancelando…' : 'Cancelar suscripción'}
                </button>
              )}

              <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                <button
                  className="btn ghost btn-block"
                  style={{ color: 'var(--danger, #e53e3e)', borderColor: 'var(--danger, #e53e3e)', opacity: 0.8 }}
                  onClick={eliminarCliente}
                  disabled={deleting}
                >
                  <IconTrash size={15} />
                  {deleting ? 'Eliminando…' : 'Eliminar cliente'}
                </button>
                <p style={{ fontSize: 11, color: 'var(--text-3)', textAlign: 'center', marginTop: 5 }}>
                  Podés restaurarlo desde Auditoría
                </p>
              </div>
            </div>
          </FichaLeft>

          <FichaRight>
            {/* Payments */}
            <p className="section-title">Historial de pagos</p>
            <div className="history-list" style={{ marginBottom: 22 }}>
              {localPayments.length === 0 ? (
                <div className="empty-mini">Sin pagos registrados</div>
              ) : (
                localPayments.map(p => (
                  <div key={p.id} className="history-row">
                    <div className={`dot ${paymentDot(p)}`}>
                      {p.status === 'paid' && <IconCircleCheck size={14} />}
                      {p.status === 'failed' && <IconAlertCircle size={14} />}
                      {p.status === 'pending' && <IconClock size={14} />}
                    </div>
                    <div>
                      <div>{fmtDate(p.payment_date)}</div>
                      {p.card_last_four && (
                        <div className="sub">
                          <IconCreditCard size={11} style={{ display: 'inline', marginRight: 3 }} />
                          •••• {p.card_last_four}
                        </div>
                      )}
                    </div>
                    <div className="amt">{fmtMoney(p.amount)}</div>
                    <span className={`badge-pill ${p.status === 'paid' ? 'active' : p.status === 'failed' ? 'failed' : 'pending'}`} style={{ fontSize: 10.5 }}>
                      {p.status === 'paid' ? 'pagado' : p.status === 'failed' ? 'fallido' : 'pendiente'}
                    </span>
                    {p.mp_payment_id && (
                      <a
                        href={`https://www.mercadopago.com.ar/activities/payments/${p.mp_payment_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Ver en MercadoPago"
                        style={{ color: 'var(--muted)', lineHeight: 1 }}
                      >
                        <IconExternalLink size={13} />
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Shipments */}
            <p className="section-title">Historial de envíos</p>
            <div className="history-list" style={{ marginBottom: 22 }}>
              {localShipments.length === 0 ? (
                <div className="empty-mini">Sin envíos registrados</div>
              ) : (
                localShipments.map(s => (
                  <div key={s.id} className="history-row">
                    <div className={`dot ${shipmentStatusDot(s)}`}>
                      {s.status === 'delivered' && <IconCircleCheck size={14} />}
                      {s.status === 'shipped' && <IconTruck size={14} />}
                      {s.status === 'preparing' && <IconPackage size={14} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div>{fmtDate(s.shipped_at ?? s.created_at)}</div>
                      {s.carrier && (
                        <div className="sub" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          {s.carrier}{s.pickup_points ? ` · ${s.pickup_points.name}` : ''}
                          {s.tracking_number && <span className="track">{s.tracking_number}</span>}
                        </div>
                      )}
                    </div>
                    <span className={`badge-pill ${s.status === 'delivered' ? 'active' : s.status === 'shipped' ? 'pending' : 'paused'}`} style={{ fontSize: 10.5 }}>
                      {s.status === 'delivered' ? 'entregado' : s.status === 'shipped' ? 'en camino' : 'preparando'}
                    </span>
                    {s.status === 'shipped' && (
                      <button
                        className="btn ghost btn-sm"
                        style={{ fontSize: 11.5, padding: '3px 8px', whiteSpace: 'nowrap' }}
                        disabled={deliveringId === s.id}
                        onClick={() => markDelivered(s)}
                      >
                        <IconCircleCheck size={12} />
                        {deliveringId === s.id ? '…' : s.carrier === 'Punto de retiro' ? 'Listo para retirar' : 'Marcar entregado'}
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Internal notes */}
            <p className="section-title">Notas internas</p>
            <div className="notes-card">
              <textarea
                className="textarea-input"
                placeholder="Notas del equipo sobre este cliente…"
                value={notes}
                onChange={e => handleNotesChange(e.target.value)}
                rows={4}
              />
              <div className="foot">
                <span>Solo visible para el equipo interno</span>
                {savedAt && <span className="saved">✓ Guardado {fmtDate(savedAt.toISOString())}</span>}
              </div>
            </div>
          </FichaRight>
        </div>
      </div>

      {showEdit && (
        <div className="modal-backdrop" onClick={() => setShowEdit(false)}>
          <div className="modal" style={{ maxWidth: 520 }} onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <div className="spread">
                <h3>Editar cliente</h3>
                <button className="btn ghost btn-icon" onClick={() => setShowEdit(false)}><IconX size={18} /></button>
              </div>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { key: 'name', label: 'Nombre' },
                { key: 'email', label: 'Email' },
                { key: 'phone', label: 'Teléfono' },
                { key: 'street', label: 'Calle y número' },
                { key: 'neighborhood', label: 'Barrio' },
                { key: 'city', label: 'Ciudad' },
                { key: 'postal_code', label: 'Código postal' },
                { key: 'delivery_notes', label: 'Notas de entrega' },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label style={{ fontSize: 12, color: 'var(--text-2)', display: 'block', marginBottom: 3 }}>{label}</label>
                  <input
                    className="input"
                    style={{ width: '100%' }}
                    value={editForm[key as keyof typeof editForm]}
                    onChange={e => setEditForm(prev => ({ ...prev, [key]: e.target.value }))}
                  />
                </div>
              ))}
            </div>
            <div className="modal-foot">
              <button className="btn" onClick={() => setShowEdit(false)}>Cancelar</button>
              <button className="btn primary" onClick={saveEdit} disabled={editSaving}>
                {editSaving ? 'Guardando…' : 'Guardar cambios'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showTracking && localSub && (
        <TrackingModal
          subscriptionId={localSub.id}
          clientName={client.name}
          clientPhone={client.phone}
          clientEmail={client.email}
          weight={localSub.weight}
          grindType={localSub.grind_type}
          frequency={localSub.frequency}
          deliveryPreference={localSub.delivery_preference}
          preferredPickupPointId={localSub.preferred_pickup_point_id}
          onClose={() => setShowTracking(false)}
          onSuccess={(shipment) => {
            if (shipment) {
              setLocalShipments(prev => [shipment as Shipment, ...prev])
            }
            setShowTracking(false)
            setToast('Envío registrado correctamente')
          }}
        />
      )}

      {waConfirm && localClient.phone && (
        <WhatsAppConfirmModal
          title={waConfirm.title}
          clientName={localClient.name}
          phone={localClient.phone}
          message={waConfirm.message}
          onClose={() => setWaConfirm(null)}
        />
      )}

      {toast && (
        <Toast
          message={typeof toast === 'string' ? toast : toast.message}
          type={typeof toast === 'string' ? 'success' : toast.type}
          traceId={typeof toast === 'string' ? undefined : toast.traceId}
          onDone={() => setToast(null)}
        />
      )}
    </>
  )
}
