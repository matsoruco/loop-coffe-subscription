'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { hasSupabaseEnv } from '@/lib/supabase/config'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!hasSupabaseEnv()) {
      router.push('/dashboard')
      return
    }

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })

    if (authError) {
      setError('Email o contraseña incorrectos')
      setLoading(false)
      return
    }

    // Server decide a dónde ir: /admin si es platform admin, /dashboard si es org member.
    const meRes = await fetch('/api/auth/me', { cache: 'no-store' })
    if (!meRes.ok) {
      await supabase.auth.signOut()
      setError('Usuario sin acceso al sistema')
      setLoading(false)
      return
    }
    const { destination } = await meRes.json() as { destination: string }
    router.push(destination ?? '/dashboard')
    router.refresh()
  }

  return (
    <div className="login-page">
      <div className="login-card fade-in">
        <div className="login-brand">
          <div className="brand-mark">l</div>
          <div>
            <h1>Loop</h1>
            <small>Backoffice</small>
          </div>
        </div>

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
              autoComplete="email"
            />
          </div>

          <div className="form-field">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="btn primary btn-lg btn-block" disabled={loading}>
            {loading ? 'Ingresando…' : 'Ingresar'}
          </button>
          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-3)', marginTop: 12 }}>
            <Link href="/forgot-password" style={{ color: 'var(--terracotta)' }}>Olvidé mi contraseña</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
