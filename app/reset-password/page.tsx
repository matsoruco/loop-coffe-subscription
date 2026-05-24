'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // Supabase envía el token via hash fragment; el cliente SSR lo intercambia automáticamente
    // Solo necesitamos esperar a que la sesión esté disponible
    const supabase = createClient()
    supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setReady(true)
    })
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password.length < 6) { setError('Poné al menos 6 caracteres'); return }
    if (password !== confirm) { setError('No coinciden. Probemos otra vez.'); return }

    setLoading(true)
    const supabase = createClient()
    const { error: updateError } = await supabase.auth.updateUser({ password })

    if (updateError) {
      setError(updateError.message)
      setLoading(false)
      return
    }

    router.push('/dashboard')
  }

  if (!ready) {
    return (
      <div style={{ textAlign: 'center', padding: '24px 0' }}>
        <p style={{ fontSize: 14, color: 'var(--text-3)' }}>Estamos revisando el link…</p>
      </div>
    )
  }

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      {error && <div className="login-error">{error}</div>}
      <div className="form-field">
        <label htmlFor="password">Tu nueva contraseña</label>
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
          {loading ? 'Guardando…' : 'Guardar y entrar'}
      </button>
    </form>
  )
}

export default function ResetPasswordPage() {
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
            <h1>Ya casi</h1>
            <small>Dejá una contraseña y seguimos</small>
          </div>
        </div>
        <Suspense fallback={<p style={{ fontSize: 14, color: 'var(--text-3)', padding: '16px 0' }}>Cargando…</p>}>
          <ResetPasswordForm />
        </Suspense>
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-3)', marginTop: 16 }}>
          <Link href="/login" style={{ color: 'var(--terracotta)' }}>Volver a entrar</Link>
        </p>
      </div>
    </div>
  )
}
