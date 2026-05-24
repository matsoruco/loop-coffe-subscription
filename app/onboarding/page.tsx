'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50)
}

export default function OnboardingPage() {
  const router = useRouter()
  const [businessName, setBusinessName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!businessName.trim()) { setError('Nos falta el nombre.'); return }

    setLoading(true)
    const slug = slugify(businessName) || `negocio-${Date.now()}`

    const res = await fetch('/api/onboarding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ business_name: businessName, slug }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error ?? 'No lo pudimos dejar listo. Probemos de nuevo.')
      setLoading(false)
      return
    }

    router.push('/configuracion')
  }

  return (
    <div className="login-page">
      <div className="login-card fade-in">
        <div className="login-brand">
          <div className="brand-mark">·</div>
          <div>
            <h1>Dejemos esto listo</h1>
            <small>Un paso más y salís de Excel</small>
          </div>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="login-error">{error}</div>}

          <div className="form-field">
              <label htmlFor="business-name">Nombre</label>
            <input
              id="business-name"
              type="text"
              className="input"
                placeholder="Ej: Fuego Tostadores"
              value={businessName}
              onChange={e => setBusinessName(e.target.value)}
              required
              autoFocus
              autoComplete="organization"
            />
          </div>

          <button type="submit" className="btn primary btn-lg btn-block" disabled={loading}>
            {loading ? 'Dejándolo listo…' : 'Seguir'}
          </button>
        </form>
      </div>
    </div>
  )
}
