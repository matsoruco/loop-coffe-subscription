'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { hasSupabaseEnv } from '@/lib/supabase/config'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [brand, setBrand] = useState<{ business_name: string; logo_url: string | null } | null>(null)

  useEffect(() => {
    fetch('/api/config/business')
      .then(r => r.json())
      .then(({ business }) => {
        if (business) setBrand({ business_name: business.business_name, logo_url: business.logo_url })
      })
      .catch(() => {})
  }, [])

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

    router.push('/dashboard')
  }

  return (
    <div className="login-page">
      <div className="login-card fade-in">
        <div className="login-brand">
          {brand?.logo_url ? (
            <img
              src={brand.logo_url}
              alt={brand.business_name}
              className="brand-mark"
              style={{ objectFit: 'contain', borderRadius: 6, background: 'transparent' }}
            />
          ) : (
            <div className="brand-mark">{brand ? brand.business_name.charAt(0).toLowerCase() : '·'}</div>
          )}
          <div>
            {brand && <h1>{brand.business_name}</h1>}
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
        </form>
      </div>
    </div>
  )
}
