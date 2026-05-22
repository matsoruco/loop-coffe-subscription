'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

function ConfirmForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token') ?? ''

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) setError('Link inválido. Solicitá un nuevo registro.')
  }, [token])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password.length < 6) { setError('Mínimo 6 caracteres'); return }
    if (password !== confirm) { setError('Las contraseñas no coinciden'); return }

    setLoading(true)

    const res = await fetch('/api/signup/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    })

    const body = await res.json()

    if (!res.ok) {
      setError(body.error ?? 'Error al crear la cuenta')
      setLoading(false)
      return
    }

    // Auto-login — necesitamos email; lo obtenemos del token (confíamos en el servidor)
    // El servidor ya creó el user; hacemos signIn con la password recién elegida
    // Pero no tenemos el email aquí. Usamos la ruta /api/signup/confirm que puede devolverlo
    if (body.email) {
      const supabase = createClient()
      await supabase.auth.signInWithPassword({ email: body.email, password })
    }

    router.push('/configuracion')
  }

  if (!token) {
    return (
      <div style={{ textAlign: 'center', padding: '16px 0' }}>
        <p style={{ fontSize: 14, color: 'var(--error, #dc2626)', marginBottom: 16 }}>Link inválido o expirado.</p>
        <Link href="/signup" style={{ color: 'var(--terracotta)', fontSize: 13 }}>Crear una nueva cuenta</Link>
      </div>
    )
  }

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      {error && <div className="login-error">{error}</div>}
      <p style={{ fontSize: 13, color: 'var(--text-3)', marginBottom: 16, marginTop: -4 }}>
        Elegí una contraseña para acceder a tu cuenta.
      </p>
      <div className="form-field">
        <label htmlFor="password">Contraseña</label>
        <input
          id="password"
          type="password"
          className="input"
          placeholder="Mínimo 6 caracteres"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          autoFocus
          minLength={6}
          autoComplete="new-password"
        />
      </div>
      <div className="form-field">
        <label htmlFor="confirm">Confirmar contraseña</label>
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
        {loading ? 'Creando cuenta…' : 'Crear cuenta'}
      </button>
    </form>
  )
}

export default function SignupConfirmPage() {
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
            <h1>Crear cuenta</h1>
            <small>Email confirmado</small>
          </div>
        </div>
        <Suspense fallback={<p style={{ fontSize: 14, color: 'var(--text-3)', padding: '16px 0' }}>Cargando…</p>}>
          <ConfirmForm />
        </Suspense>
      </div>
    </div>
  )
}
