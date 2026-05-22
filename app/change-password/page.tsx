'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { IconLock } from '@tabler/icons-react'

export default function ChangePasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 8) { setError('La contraseña debe tener al menos 8 caracteres'); return }
    if (password !== confirm) { setError('Las contraseñas no coinciden'); return }
    setSaving(true)
    setError(null)

    const supabase = createClient()
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) { setError(updateError.message); setSaving(false); return }

    // Clear force_password_change flag
    await fetch('/api/me/clear-password-flag', { method: 'POST' })
    router.push('/dashboard')
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg)',
      padding: 24,
    }}>
      <div className="card card-pad" style={{ maxWidth: 380, width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <IconLock size={20} style={{ color: 'var(--terracotta)' }} />
          <h1 className="serif" style={{ fontSize: 22, margin: 0 }}>Elegí tu contraseña</h1>
        </div>
        <p style={{ color: 'var(--text-3)', fontSize: 13, marginBottom: 20 }}>
          Es tu primer acceso. Elegí una contraseña para tu cuenta.
        </p>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: 5, fontWeight: 500 }}>
              Nueva contraseña
            </label>
            <input
              className="input"
              style={{ width: '100%' }}
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              autoFocus
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: 5, fontWeight: 500 }}>
              Confirmar contraseña
            </label>
            <input
              className="input"
              style={{ width: '100%' }}
              type="password"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              placeholder="Repetí la contraseña"
            />
          </div>
          {error && <p style={{ fontSize: 12, color: 'var(--danger, #e53e3e)' }}>{error}</p>}
          <button className="btn primary" type="submit" disabled={saving}>
            {saving ? 'Guardando…' : 'Confirmar contraseña'}
          </button>
        </form>
      </div>
    </div>
  )
}
