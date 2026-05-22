'use client'

import { type ReactNode, useState, useEffect } from 'react'
import Link from 'next/link'
import { IconBrandWhatsapp, IconCheck, IconCopy, IconTruck, IconBuildingStore, IconCreditCard, IconBuildingBank } from '@tabler/icons-react'
import { createClient } from '@/lib/supabase/client'
import { fmtMoney, MOLIENDAS, MOLIENDA_LABELS, FRECUENCIA_LABELS, whatsappMsgLink, whatsappUrl, whatsappTransferMsg, planLabel, PAYMENT_METHOD_LABELS } from '@/lib/helpers'
import TopBar from '@/components/TopBar'
import type { PickupPoint, BankConfig } from '@/lib/types'

interface Plan { id: string; label: string; price: number }

const BLANK = {
  name: '', email: '', phone: '',
  street: '', neighborhood: '', city: '', province: '', postal_code: '', delivery_notes: '',
  internal_notes: '',
  weight: '',
  grind_type: 'espresso',
  frequency: 'monthly' as const,
  start_mode: 'express' as 'express' | 'batch',
  delivery_preference: 'envio' as 'envio' | 'retiro',
  preferred_pickup_point_id: '',
  payment_method: 'mercadopago' as 'mercadopago' | 'transferencia',
  already_paid: false,
}

const CITIES = ['Córdoba Capital', 'Gran Córdoba', 'Villa Carlos Paz', 'Río Cuarto', 'Otra']

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <div className="nsub-field">
      <label className="nsub-label">{label}</label>
      {children}
      {error && <span className="error-line">{error}</span>}
    </div>
  )
}

export default function NewSubscriptionPageClient() {
  const [step, setStep] = useState(1)
  const [plans, setPlans] = useState<Plan[]>([])
  const [pickupPoints, setPickupPoints] = useState<PickupPoint[]>([])
  const [bankConfig, setBankConfig] = useState<BankConfig | null>(null)

  useEffect(() => {
    fetch('/api/config/plans')
      .then(r => r.json())
      .then(({ plans: data }) => {
        if (Array.isArray(data) && data.length > 0) {
          setPlans(data)
          setForm(prev => prev.weight ? prev : { ...prev, weight: data[0].label })
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    fetch('/api/pickup-points')
      .then(r => r.json())
      .then(({ points }) => { if (Array.isArray(points)) setPickupPoints(points) })
      .catch(() => {})
  }, [])

  useEffect(() => {
    fetch('/api/config/bank')
      .then(r => r.json())
      .then(({ bank }) => { if (bank) setBankConfig(bank) })
      .catch(() => {})
  }, [])
  const [form, setForm] = useState(BLANK)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [createdClient, setCreatedClient] = useState<{ id: string; name: string; email: string; phone: string | null } | null>(null)
  const [mpLink, setMpLink] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const precio = plans.find(p => p.label === form.weight)?.price ?? 0

  function set(key: string, val: string) {
    setForm(prev => ({ ...prev, [key]: val }))
    if (errors[key]) setErrors(prev => { const n = { ...prev }; delete n[key]; return n })
  }

  function validate() {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Requerido'
    if (!form.email.trim() || !form.email.includes('@')) e.email = 'Email inválido'
    if (form.delivery_preference === 'envio') {
      if (!form.street.trim()) e.street = 'Requerido'
      if (!form.city.trim()) e.city = 'Requerido'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit() {
    if (!validate()) return
    setLoading(true)
    const supabase = createClient()

    const { data: clientData, error: clientErr } = await supabase
      .from('clients')
      .insert({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        street: form.street.trim() || null,
        neighborhood: form.neighborhood.trim() || null,
        city: form.city.trim() || null,
        province: form.province.trim() || null,
        postal_code: form.postal_code.trim() || null,
        delivery_notes: form.delivery_notes.trim() || null,
        internal_notes: form.internal_notes.trim() || null,
      })
      .select('id, name, email, phone')
      .single()

    if (clientErr || !clientData) { setLoading(false); return }

    const { data: subData } = await supabase
      .from('subscriptions')
      .insert({
        client_id: clientData.id,
        weight: form.weight,
        grind_type: form.grind_type,
        frequency: form.frequency,
        start_mode: form.start_mode,
        price: precio,
        status: form.payment_method === 'transferencia' && form.already_paid ? 'active' : 'pending',
        payment_method: form.payment_method,
        delivery_preference: form.delivery_preference,
        preferred_pickup_point_id: form.delivery_preference === 'retiro' && form.preferred_pickup_point_id ? form.preferred_pickup_point_id : null,
      })
      .select('id')
      .single()

    if (subData) {
      if (form.payment_method === 'mercadopago') {
        // MercadoPago flow: generate preapproval link
        const res = await fetch('/api/mp/create-subscription', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ client_id: clientData.id, subscription_id: subData.id }),
        })
        const mpData = await res.json()
        setMpLink(mpData.mp_link ?? null)
      } else if (form.payment_method === 'transferencia' && form.already_paid) {
        // Transfer with already paid: register manual payment
        await fetch('/api/payments/manual', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subscription_id: subData.id, amount: precio }),
        })
      }
    }

    setCreatedClient(clientData)
    setLoading(false)
    setStep(2)
  }

  async function copyLink() {
    if (!mpLink) return
    await navigator.clipboard.writeText(mpLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const waMsg = mpLink && createdClient
    ? whatsappMsgLink(createdClient.name, mpLink, form.weight, form.grind_type)
    : ''

  const waTransferMsg = createdClient && bankConfig && form.payment_method === 'transferencia'
    ? whatsappTransferMsg(
        createdClient.name,
        planLabel(form.weight, form.grind_type, form.frequency),
        precio,
        bankConfig
      )
    : ''

  return (
    <>
      <TopBar title="Nueva suscripción" subtitle="Alta de cliente, plan y frecuencia" />
      <div className="content nsub-content">
        <div className="crumb" style={{ marginBottom: 10 }}>
          <Link href="/clients">Clientes</Link><span>/</span><span>Nueva suscripción</span>
        </div>

        <div className="card nsub-card">
          {/* Header */}
          <div className="nsub-head">
            <div className="steps">
              <div className={`dot ${step >= 1 ? 'on' : ''}`} />
              <div className={`dot ${step >= 2 ? 'on' : ''}`} />
              <span>Paso {step} de 2</span>
            </div>
            <h2 className="serif" style={{ margin: '2px 0 0', fontSize: 20 }}>
              {step === 1 ? 'Nueva suscripción' : '¡Suscripción creada!'}
            </h2>
          </div>

          {/* Body */}
          <div className="nsub-body">
            {step === 1 ? (
              <div className="nsub-panels">
                {/* LEFT — datos personales + dirección */}
                <div className="nsub-panel">
                  <p className="nsub-section-label">Datos personales</p>
                  <div className="nsub-grid-3">
                    <Field label="Nombre completo *" error={errors.name}>
                      <input className={`input ${errors.name ? 'invalid' : ''}`} value={form.name} onChange={e => set('name', e.target.value)} placeholder="Camila Rodríguez" />
                    </Field>
                    <Field label="Email *" error={errors.email}>
                      <input className={`input ${errors.email ? 'invalid' : ''}`} value={form.email} onChange={e => set('email', e.target.value)} placeholder="cami@gmail.com" />
                    </Field>
                    <Field label="Teléfono">
                      <input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+54 9 11 5555-5555" />
                    </Field>
                  </div>

                  <p className="nsub-section-label" style={{ marginTop: 12 }}>Modalidad de entrega</p>
                  <div className="carrier-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 12 }}>
                    <button
                      type="button"
                      className={`carrier-opt ${form.delivery_preference === 'envio' ? 'active' : ''}`}
                      onClick={() => set('delivery_preference', 'envio')}
                    >
                      <IconTruck size={18} style={{ marginBottom: 2 }} />
                      Envío a domicilio
                    </button>
                    <button
                      type="button"
                      className={`carrier-opt ${form.delivery_preference === 'retiro' ? 'active' : ''}`}
                      onClick={() => set('delivery_preference', 'retiro')}
                    >
                      <IconBuildingStore size={18} style={{ marginBottom: 2 }} />
                      Punto de retiro
                    </button>
                  </div>

                  {form.delivery_preference === 'retiro' ? (
                    <>
                      {pickupPoints.length === 0 ? (
                        <p style={{ fontSize: 13, color: 'var(--text-3)', padding: '4px 0 8px' }}>
                          No hay puntos configurados.{' '}
                          <a href="/configuracion" target="_blank" style={{ color: 'var(--terracotta)' }}>Agregar en Configuración →</a>
                        </p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                          {pickupPoints.map(pt => (
                            <button
                              key={pt.id}
                              type="button"
                              className={`carrier-opt ${form.preferred_pickup_point_id === pt.id ? 'active' : ''}`}
                              style={{ textAlign: 'left', alignItems: 'flex-start' }}
                              onClick={() => set('preferred_pickup_point_id', pt.id)}
                            >
                              <strong style={{ fontSize: 13 }}>{pt.name}</strong>
                              <small style={{ marginTop: 2 }}>{pt.address}</small>
                              {pt.hours && <small style={{ color: 'var(--text-3)' }}>{pt.hours}</small>}
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <p className="nsub-section-label">Dirección de envío</p>
                      <div className="nsub-grid-3">
                        <div style={{ gridColumn: '1 / -1' }}>
                          <Field label="Calle y número *" error={errors.street}>
                            <input className={`input ${errors.street ? 'invalid' : ''}`} value={form.street} onChange={e => set('street', e.target.value)} placeholder="Av. Olmos 359, 3°B" />
                          </Field>
                        </div>
                        <Field label="Barrio">
                          <input className="input" value={form.neighborhood} onChange={e => set('neighborhood', e.target.value)} placeholder="Nueva Córdoba" />
                        </Field>
                        <Field label="Ciudad *" error={errors.city}>
                          <select className={`select-input ${errors.city ? 'invalid' : ''}`} value={form.city} onChange={e => set('city', e.target.value)} style={{ width: '100%', height: 34 }}>
                            <option value="">Seleccionar…</option>
                            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </Field>
                        <Field label="CP">
                          <input className="input" value={form.postal_code} onChange={e => set('postal_code', e.target.value)} placeholder="X5000" />
                        </Field>
                        <div style={{ gridColumn: '1 / -1' }}>
                          <Field label="Notas de entrega">
                            <input className="input" value={form.delivery_notes} onChange={e => set('delivery_notes', e.target.value)} placeholder="Timbre 4B, portero hasta las 20 hs." />
                          </Field>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* RIGHT — plan */}
                <div className="nsub-panel nsub-panel-right">
                  <p className="nsub-section-label">Plan</p>

                  <div className="weight-picker" style={{ marginBottom: 12 }}>
                    {plans.length === 0 ? (
                      <p style={{ fontSize: 13, color: 'var(--text-3)', padding: '4px 0 8px' }}>
                        No hay planes configurados.{' '}
                        <a href="/configuracion" target="_blank" style={{ color: 'var(--terracotta)' }}>Agregar en Configuración →</a>
                      </p>
                    ) : plans.map(p => (
                      <button key={p.id} type="button"
                        className={`weight-opt ${form.weight === p.label ? 'active' : ''}`}
                        onClick={() => set('weight', p.label)}
                        style={{ padding: '8px 6px' }}
                      >
                        <div className="w" style={{ fontSize: 16 }}>{p.label}</div>
                        <div className="p">{fmtMoney(p.price)}</div>
                      </button>
                    ))}
                  </div>

                  <div className="nsub-grid-2" style={{ marginBottom: 10 }}>
                    <Field label="Molienda">
                      <select className="select-input" value={form.grind_type} onChange={e => set('grind_type', e.target.value)} style={{ width: '100%', height: 34 }}>
                        {MOLIENDAS.map(m => <option key={m} value={m}>{MOLIENDA_LABELS[m]}</option>)}
                      </select>
                    </Field>
                  </div>

                  <p className="nsub-section-label" style={{ marginTop: 4 }}>Inicio de suscripción</p>
                  <div className="carrier-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 12 }}>
                    <button
                      type="button"
                      className={`carrier-opt ${form.start_mode === 'express' ? 'active' : ''}`}
                      onClick={() => set('start_mode', 'express')}
                    >
                      Arrancar ya
                      <small>Cobramos y enviamos hoy. Próximo cobro: 1° del mes siguiente.</small>
                    </button>
                    <button
                      type="button"
                      className={`carrier-opt ${form.start_mode === 'batch' ? 'active' : ''}`}
                      onClick={() => set('start_mode', 'batch')}
                    >
                      Próxima tanda
                      <small>El primer cobro es el 1° del mes siguiente. Envío en la primera semana.</small>
                    </button>
                  </div>

                  <p className="nsub-section-label" style={{ marginTop: 14 }}>Método de pago</p>
                  <div className="carrier-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 12 }}>
                    <button
                      type="button"
                      className={`carrier-opt ${form.payment_method === 'mercadopago' ? 'active' : ''}`}
                      onClick={() => set('payment_method', 'mercadopago')}
                    >
                      <IconCreditCard size={18} style={{ marginBottom: 2 }} />
                      MercadoPago
                      <small>Tarjeta de crédito/débito</small>
                    </button>
                    <button
                      type="button"
                      className={`carrier-opt ${form.payment_method === 'transferencia' ? 'active' : ''}`}
                      onClick={() => set('payment_method', 'transferencia')}
                    >
                      <IconBuildingBank size={18} style={{ marginBottom: 2 }} />
                      Transferencia
                      <small>Pago manual mensual</small>
                    </button>
                  </div>

                  {form.payment_method === 'transferencia' && (
                    <div style={{ marginBottom: 10 }}>
                      {bankConfig ? (
                        <div style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '10px 12px', fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 10 }}>
                          <div><strong>{bankConfig.nombre_cuenta}</strong></div>
                          <div>Cuenta: {bankConfig.numero_cuenta}</div>
                          <div>CBU: {bankConfig.cbu}</div>
                          <div>CUIT: {bankConfig.cuit}</div>
                        </div>
                      ) : (
                        <p style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 8 }}>
                          No hay datos bancarios configurados.{' '}
                          <a href="/configuracion" target="_blank" style={{ color: 'var(--terracotta)' }}>Configurar →</a>
                        </p>
                      )}
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={form.already_paid}
                          onChange={e => setForm(prev => ({ ...prev, already_paid: e.target.checked }))}
                          style={{ accentColor: 'var(--terracotta)' }}
                        />
                        Ya realizó el pago
                      </label>
                      {form.already_paid && (
                        <div className="notice-line" style={{ marginTop: 8, fontSize: 12 }}>
                          Se creará como suscripción activa y aparecerá en envíos pendientes.
                        </div>
                      )}
                    </div>
                  )}

                  <Field label="Notas internas (opcional)">
                    <textarea className="textarea-input" rows={3} value={form.internal_notes} onChange={e => set('internal_notes', e.target.value)} placeholder="Preferencias, equipamiento, cómo llegó…" style={{ width: '100%' }} />
                  </Field>

                  <div style={{ paddingTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
                    <button className="btn primary" onClick={handleSubmit} disabled={loading}>
                      {loading ? 'Creando…' : form.payment_method === 'transferencia'
                        ? `Crear suscripción · ${fmtMoney(precio)}`
                        : `Crear y generar link · ${fmtMoney(precio)}`}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Step 2 */
              <div className="nsub-success">
                <div className="success-banner" style={{ marginBottom: 14 }}>
                  <div className="icon"><IconCheck size={18} /></div>
                  <div className="body">
                    <strong>{createdClient?.name} fue agregado{form.payment_method === 'transferencia' && form.already_paid ? ' como suscripción activa' : ' como suscripción pendiente'}.</strong>
                    <span>
                      {form.payment_method === 'transferencia' && form.already_paid
                        ? ' Ya aparece en envíos pendientes para esta semana.'
                        : form.payment_method === 'transferencia'
                        ? ' Enviále los datos bancarios para que confirme el pago.'
                        : ' Compartile el link para confirmar el primer pago.'}
                    </span>
                  </div>
                </div>

                <div style={{ marginBottom: 12 }}>
                  <div className="summary-row"><span className="l">Plan</span><span className="v">{form.weight} · {MOLIENDA_LABELS[form.grind_type]} · {FRECUENCIA_LABELS[form.frequency]}</span></div>
                  <div className="summary-row"><span className="l">Inicio</span><span className="v">{form.start_mode === 'express' ? 'Arrancar ya' : 'Próxima tanda (1° del mes)'}</span></div>
                  <div className="summary-row"><span className="l">Método de pago</span><span className="v">{PAYMENT_METHOD_LABELS[form.payment_method]}</span></div>
                  <div className="summary-row"><span className="l">{form.payment_method === 'transferencia' && form.already_paid ? 'Pago registrado' : 'Primer pago'}</span><span className="v mono">{fmtMoney(precio)}</span></div>
                </div>

                {/* MercadoPago link */}
                {form.payment_method === 'mercadopago' && mpLink && (
                  <>
                    <div className="mp-link-box" style={{ marginBottom: 10 }}>
                      <span className="url">{mpLink}</span>
                      <button className="btn btn-sm" onClick={copyLink}>
                        {copied ? <IconCheck size={13} /> : <IconCopy size={13} />}
                        {copied ? 'Copiado' : 'Copiar'}
                      </button>
                    </div>
                    <a
                      href={whatsappUrl(createdClient?.phone ?? '', waMsg)}
                      target="_blank" rel="noopener noreferrer"
                      className="btn whatsapp btn-block"
                    >
                      <IconBrandWhatsapp size={16} />
                      Enviar link por WhatsApp a {createdClient?.name.split(' ')[0]}
                    </a>
                  </>
                )}

                {/* Transfer - send bank details via WhatsApp */}
                {form.payment_method === 'transferencia' && !form.already_paid && createdClient?.phone && bankConfig && (
                  <a
                    href={whatsappUrl(createdClient.phone, waTransferMsg)}
                    target="_blank" rel="noopener noreferrer"
                    className="btn whatsapp btn-block"
                    style={{ marginBottom: 10 }}
                  >
                    <IconBrandWhatsapp size={16} />
                    Enviar datos bancarios a {createdClient.name.split(' ')[0]}
                  </a>
                )}

                {/* Transfer already paid */}
                {form.payment_method === 'transferencia' && form.already_paid && (
                  <div className="notice-line" style={{ fontSize: 12, marginBottom: 10 }}>
                    ✅ Pago registrado. El envío aparecerá en la sección de envíos pendientes.
                  </div>
                )}

                <div className="nsub-actions">
                  <Link href="/clients" className="btn ghost">Ver en clientes</Link>
                  <Link href="/envios" className="btn ghost">Ver envíos</Link>
                  <button className="btn primary" onClick={() => { setStep(1); setForm(BLANK); setErrors({}) }}>
                    Crear otra suscripción
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
