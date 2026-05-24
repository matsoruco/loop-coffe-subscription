'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

interface InvitationInfo {
  email: string
  role: string
  businessName: string
}

function AcceptForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token') ?? ''

  const [info, setInfo] = useState<InvitationInfo | null>(null)
  const [fetchError, setFetchError] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) { setFetchError('Ese link no nos sirve más.'); return }

    fetch(`/api/team/accept?token=${encodeURIComponent(token)}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) setFetchError(data.error)
        else setInfo(data)
      })
      .catch(() => setFetchError('No pudimos abrir la invitación.'))
  }, [token])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password.length < 6) { setError('Poné al menos 6 caracteres'); return }
    if (password !== confirm) { setError('No coinciden. Probemos otra vez.'); return }

    setLoading(true)

    const res = await fetch('/api/team/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    })

    const body = await res.json()

    if (!res.ok) {
      setError(body.error ?? 'No pudimos aceptar la invitación.')
      setLoading(false)
      return
    }

    if (body.email) {
      const supabase = createClient()
      await supabase.auth.signInWithPassword({ email: body.email, password })
    }

    router.push('/dashboard')
  }

  if (fetchError) {
    return (
      <div style={{ textAlign: 'center', padding: '16px 0' }}>
        <p style={{ fontSize: 14, color: 'var(--error, #dc2626)', marginBottom: 16 }}>{fetchError}</p>
          <Link href="/login" style={{ color: 'var(--terracotta)', fontSize: 13 }}>Ir a entrar</Link>
      </div>
    )
  }

  if (!info) {
    return <p style={{ fontSize: 14, color: 'var(--text-3)', padding: '16px 0' }}>Estamos abriendo la invitación…</p>
  }

  const rolLabel = info.role === 'admin' ? 'Admin' : 'Usuario'

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <div style={{
        background: 'var(--bg-2, #f5f5f0)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm, 8px)',
        padding: '14px 16px',
        marginBottom: 20,
        fontSize: 13.5,
        lineHeight: 1.6,
        color: 'var(--text-2)',
      }}>
        Te invitaron a <strong>{info.businessName}</strong> como <strong>{rolLabel}</strong>.<br />
        <span style={{ fontSize: 12.5, color: 'var(--text-3)' }}>Tu acceso va a quedar en: {info.email}</span>
      </div>

      {error && <div className="login-error">{error}</div>}

      <div className="form-field">
        <label htmlFor="password">Dejá una contraseña</label>
        <input
          id="password"
          type="password"
          className="input"
          placeholder="Poné al menos 6 caracteres"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          autoFocus
          minLength={6}
          autoComplete="new-password"
        />
      </div>
      <div className="form-field">
        <label htmlFor="confirm">Repetila</label>
        <input
          id="confirm"
          type="password"
          className="input"
          placeholder="Repetí la contraseña"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          required
          autoComplete="new-password"
        />
      </div>
      <button type="submit" className="btn primary btn-lg btn-block" disabled={loading}>
        {loading ? 'Entrando…' : 'Entrar al equipo'}
      </button>
    </form>
  )
}

export default function TeamAcceptPage() {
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
            <h1>Te estaban esperando</h1>
            <small>Dejá tu acceso listo</small>
          </div>
        </div>
        <Suspense fallback={<p style={{ fontSize: 14, color: 'var(--text-3)', padding: '16px 0' }}>Cargando…</p>}>
          <AcceptForm />
        </Suspense>
      </div>
    </div>
  )
}
