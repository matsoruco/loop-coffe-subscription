'use client'

import { useState } from 'react'

type Plan = { id: string; label: string; price: number; sort_order: number }

const GRIND_OPTIONS = [
  { value: 'grano', label: 'En grano' },
  { value: 'espresso', label: 'Espresso' },
  { value: 'filtro', label: 'Filtro' },
  { value: 'aeropress', label: 'Aeropress' },
  { value: 'prensa', label: 'Prensa francesa' },
]

function formatPrice(n: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n)
}

export default function PublicSubscribeForm({
  slug,
  businessName,
  logoUrl,
  plans,
}: {
  slug: string
  businessName: string
  logoUrl: string | null
  plans: Plan[]
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [verifiedToken, setVerifiedToken] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [street, setStreet] = useState('')
  const [city, setCity] = useState('')
  const [province, setProvince] = useState('')
  const [deliveryNotes, setDeliveryNotes] = useState('')
  const [planId, setPlanId] = useState(plans[0]?.id ?? '')
  const [grind, setGrind] = useState('grano')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleRequestCode(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/public/signup/request-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, email }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) { setError(data.error ?? 'Error al enviar el código.'); return }
      setStep(2)
    } catch {
      setError('No pudimos conectar. Revisá tu conexión e intentá de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/public/signup/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, email, code }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) { setError(data.error ?? 'Código inválido.'); return }
      setVerifiedToken(data.verified_token)
      setStep(3)
    } catch {
      setError('No pudimos conectar. Revisá tu conexión e intentá de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/public/signup/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          verified_token: verifiedToken,
          client: { name, phone, street, city, province: province || undefined, delivery_notes: deliveryNotes || undefined },
          subscription: { plan_id: planId, grind_type: grind },
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.mp_link) { setError(data.error ?? 'Error al procesar la suscripción.'); return }
      window.location.href = data.mp_link
    } catch {
      setError('No pudimos conectar. Revisá tu conexión e intentá de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  const selectedPlan = plans.find(p => p.id === planId)

  return (
    <div className="login-page">
      <div className="login-card fade-in" style={{ width: 'min(440px, 100%)' }}>
        <div className="login-brand">
          {logoUrl
            ? <div style={{ width: 64, height: 64, borderRadius: 14, overflow: 'hidden', flexShrink: 0 }}>
                <img src={logoUrl} alt={businessName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            : <div className="brand-mark" style={{ width: 64, height: 64, borderRadius: 14, fontSize: 36 }}>
                {businessName.charAt(0).toLowerCase()}
              </div>
          }
          <h1 style={{ fontFamily: 'var(--font-sans)', fontWeight: 600 }}>{businessName}</h1>
          <small style={{ color: 'var(--text-3)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            {step === 1 ? 'Ingresá tu email para comenzar' : step === 2 ? 'Verificá tu email' : 'Completá tu suscripción'}
          </small>
        </div>

        {/* Stepper */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 24 }}>
          {[1, 2, 3].map(s => (
            <div key={s} style={{
              flex: 1, height: 3, borderRadius: 3,
              background: s <= step ? '#2E3DAE' : 'var(--border)',
              transition: 'background 0.3s',
            }} />
          ))}
        </div>

        {error && <div className="login-error" style={{ marginBottom: 16 }}>{error}</div>}

        {step === 1 && (
          <form className="login-form" onSubmit={handleRequestCode}>
            <label style={{ fontSize: 13, color: 'var(--text-2)', fontWeight: 500 }}>
              Email
              <input
                className="input"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="vos@ejemplo.com"
                required
                autoFocus
                style={{ marginTop: 6, width: '100%' }}
              />
            </label>
            <button className="btn primary btn-block btn-lg" type="submit" disabled={loading}>
              {loading ? 'Enviando…' : 'Continuar'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form className="login-form" onSubmit={handleVerifyCode}>
            <p style={{ fontSize: 14, color: 'var(--text-2)', margin: '0 0 4px', textAlign: 'center' }}>
              Enviamos un código a <strong>{email}</strong>
            </p>
            <label style={{ fontSize: 13, color: 'var(--text-2)', fontWeight: 500 }}>
              Código de 6 dígitos
              <input
                className="input"
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                required
                autoFocus
                style={{ marginTop: 6, width: '100%', fontSize: 24, textAlign: 'center', letterSpacing: 8, fontFamily: 'var(--font-mono)' }}
              />
            </label>
            <button className="btn primary btn-block btn-lg" type="submit" disabled={loading || code.length < 6}>
              {loading ? 'Verificando…' : 'Verificar'}
            </button>
            <button
              type="button"
              className="btn ghost btn-block"
              style={{ fontSize: 13 }}
              onClick={() => { setStep(1); setCode(''); setError('') }}
            >
              Cambiar email
            </button>
          </form>
        )}

        {step === 3 && (
          <form className="login-form" onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gap: 12 }}>

              <label style={{ fontSize: 13, color: 'var(--text-2)', fontWeight: 500 }}>
                Nombre completo
                <input className="input" type="text" value={name} onChange={e => setName(e.target.value)}
                  placeholder="Juan García" required autoFocus style={{ marginTop: 6, width: '100%' }} />
              </label>

              <label style={{ fontSize: 13, color: 'var(--text-2)', fontWeight: 500 }}>
                Teléfono
                <input className="input" type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                  placeholder="+54 9 11 1234 5678" required style={{ marginTop: 6, width: '100%' }} />
              </label>

              <label style={{ fontSize: 13, color: 'var(--text-2)', fontWeight: 500 }}>
                Dirección
                <input className="input" type="text" value={street} onChange={e => setStreet(e.target.value)}
                  placeholder="Av. Corrientes 1234, CABA" required style={{ marginTop: 6, width: '100%' }} />
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <label style={{ fontSize: 13, color: 'var(--text-2)', fontWeight: 500 }}>
                  Ciudad
                  <input className="input" type="text" value={city} onChange={e => setCity(e.target.value)}
                    placeholder="Buenos Aires" required style={{ marginTop: 6, width: '100%' }} />
                </label>
                <label style={{ fontSize: 13, color: 'var(--text-2)', fontWeight: 500 }}>
                  Provincia
                  <input className="input" type="text" value={province} onChange={e => setProvince(e.target.value)}
                    placeholder="CABA" style={{ marginTop: 6, width: '100%' }} />
                </label>
              </div>

              <label style={{ fontSize: 13, color: 'var(--text-2)', fontWeight: 500 }}>
                Notas para la entrega
                <input className="input" type="text" value={deliveryNotes} onChange={e => setDeliveryNotes(e.target.value)}
                  placeholder="Dpto 4B, timbre Juan" style={{ marginTop: 6, width: '100%' }} />
              </label>

              <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '4px 0' }} />

              <label style={{ fontSize: 13, color: 'var(--text-2)', fontWeight: 500 }}>
                Plan
                <select className="select" value={planId} onChange={e => setPlanId(e.target.value)}
                  required style={{ marginTop: 6, width: '100%', height: 38 }}>
                  {plans.map(p => (
                    <option key={p.id} value={p.id}>{p.label} — {formatPrice(p.price)}/mes</option>
                  ))}
                </select>
              </label>

              <label style={{ fontSize: 13, color: 'var(--text-2)', fontWeight: 500 }}>
                Molienda
                <select className="select" value={grind} onChange={e => setGrind(e.target.value)}
                  required style={{ marginTop: 6, width: '100%', height: 38 }}>
                  {GRIND_OPTIONS.map(g => (
                    <option key={g.value} value={g.value}>{g.label}</option>
                  ))}
                </select>
              </label>
            </div>

            {selectedPlan && (
              <div style={{ background: 'var(--surface-2)', borderRadius: 8, padding: '12px 14px', fontSize: 13, color: 'var(--text-2)', textAlign: 'center' }}>
                <strong style={{ fontSize: 18, color: 'var(--text)' }}>{formatPrice(selectedPlan.price)}</strong>
                <span style={{ color: 'var(--text-3)' }}>/mes</span>
                <span style={{ margin: '0 8px', color: 'var(--border-strong)' }}>·</span>
                {selectedPlan.label} · {GRIND_OPTIONS.find(g => g.value === grind)?.label}
              </div>
            )}

            <button className="btn primary btn-block btn-lg" type="submit" disabled={loading}>
              {loading ? 'Procesando…' : 'Ir a pagar con MercadoPago'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
