'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })

    setLoading(false)
    setSent(true)
  }

  return (
    <div className="login-page">
      <div className="login-card fade-in">
        <div className="login-brand">
          <div className="brand-mark" style={{ background: '#2E3DAE', color: '#fff' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ width: '70%', height: '70%' }}>
              <path d="M5 9.5 Q 7.5 13.6 10 9.5" />
              <path d="M14 9.5 Q 16.5 13.6 19 9.5" />
              <path d="M7 15 Q 12 21 17 15" />
            </svg>
          </div>
          <div>
            <h1>Pasa seguido</h1>
            <small>Te mandamos un link y listo</small>
          </div>
        </div>

        {sent ? (
          <div style={{ textAlign: 'center', padding: '8px 0 16px' }}>
            <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 20 }}>
              Si ese mail existe en Loop, te mandamos un link para cambiar la contraseña. Revisá spam por las dudas.
            </p>
            <Link href="/login" style={{ color: 'var(--terracotta)', fontSize: 13 }}>
              Volver a entrar
            </Link>
          </div>
        ) : (
          <form className="login-form" onSubmit={handleSubmit}>
            {error && <div className="login-error">{error}</div>}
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
                autoFocus
                autoComplete="email"
              />
            </div>
            <button type="submit" className="btn primary btn-lg btn-block" disabled={loading}>
              {loading ? 'Enviando…' : 'Mandarme el link'}
            </button>
            <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-3)', marginTop: 16 }}>
              <Link href="/login" style={{ color: 'var(--terracotta)' }}>Volver a entrar</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
