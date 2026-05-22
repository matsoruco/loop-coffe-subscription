'use client'

import { useState } from 'react'
import Link from 'next/link'

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50)
}

export default function SignupPage() {
  const [businessName, setBusinessName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!businessName.trim()) { setError('El nombre del negocio es requerido'); return }
    if (!email.trim() || !email.includes('@')) { setError('Email inválido'); return }

    setLoading(true)

    const slug = slugify(businessName) || `negocio-${Date.now()}`
    const res = await fetch('/api/signup/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, business_name: businessName, slug }),
    })

    const data = await res.json()

    if (!res.ok) {
      setError(data.error ?? 'Error al procesar el registro')
      setLoading(false)
      return
    }

    setSent(true)
    setLoading(false)
  }

  return (
    <div className="login-page">
      <div className="login-card fade-in">
        <div className="login-brand">
          <div
            className="brand-mark"
            style={{ background: '#2E3DAE', color: '#FFFFFF' }}
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ width: '70%', height: '70%' }}
            >
              <path d="M5 9.5 Q 7.5 13.6 10 9.5" />
              <path d="M14 9.5 Q 16.5 13.6 19 9.5" />
              <path d="M7 15 Q 12 21 17 15" />
            </svg>
          </div>
          <div>
            <h1>Crear cuenta</h1>
            <small>Registrá tu negocio</small>
          </div>
        </div>

        {sent ? (
          <div style={{ padding: '8px 0 16px' }}>
            <div style={{
              background: 'var(--bg-2, #f5f5f0)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm, 8px)',
              padding: '16px 18px',
              marginBottom: 20,
            }}>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: 'var(--text-2)' }}>
                Te enviamos un link de confirmación a <strong>{email}</strong>.<br />
                Hacé click en el link para elegir tu contraseña y crear la cuenta.
              </p>
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--text-3)', marginBottom: 0 }}>
              ¿No llegó? Revisá la carpeta de spam o{' '}
              <button
                className="btn ghost"
                style={{ display: 'inline', padding: 0, fontSize: 12.5, color: 'var(--terracotta)', textDecoration: 'underline' }}
                onClick={() => { setSent(false) }}
              >
                volvé a intentarlo
              </button>.
            </p>
          </div>
        ) : (
          <form className="login-form" onSubmit={handleSubmit}>
            {error && <div className="login-error">{error}</div>}

            <div className="form-field">
              <label htmlFor="business-name">Nombre del negocio</label>
              <input
                id="business-name"
                type="text"
                className="input"
                placeholder="Ej: Café de Especialidad"
                value={businessName}
                onChange={e => setBusinessName(e.target.value)}
                required
                autoComplete="organization"
              />
            </div>

            <div className="form-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="input"
                placeholder="usuario@ejemplo.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <button type="submit" className="btn primary btn-lg btn-block" disabled={loading}>
              {loading ? 'Enviando…' : 'Continuar'}
            </button>
          </form>
        )}

        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-3)', marginTop: 16 }}>
          ¿Ya tenés cuenta?{' '}
          <Link href="/login" style={{ color: 'var(--terracotta)' }}>Iniciá sesión</Link>
        </p>
      </div>
    </div>
  )
}
