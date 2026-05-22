'use client'

import { useState, useEffect } from 'react'
import { IconCheck, IconCopy, IconExternalLink } from '@tabler/icons-react'
import Toast from '@/components/Toast'

interface MpStatus {
  has_mp_access_token: boolean
  has_mp_webhook_secret: boolean
  webhook_url: string
}

export default function MercadoPagoClient() {
  const [status, setStatus] = useState<MpStatus | null>(null)
  const [form, setForm] = useState({ mp_access_token: '', mp_webhook_secret: '' })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | { message: string; type?: 'success' | 'error'; traceId?: string } | null>(null)

  useEffect(() => {
    fetch('/api/config/mp-credentials')
      .then(r => r.json())
      .then(data => {
        if (data.webhook_url) setStatus(data)
      })
      .catch(() => {})
  }, [])

  async function handleSave() {
    if (!form.mp_access_token.trim() || !form.mp_webhook_secret.trim()) {
      setError('Completá ambos campos')
      return
    }
    setSaving(true)
    setError(null)
    setSaved(false)
    try {
      const res = await fetch('/api/config/mp-credentials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Error al guardar credenciales')
      }
      setSaved(true)
      setStatus(prev => prev ? { ...prev, has_mp_access_token: true, has_mp_webhook_secret: true } : prev)
      setForm({ mp_access_token: '', mp_webhook_secret: '' })
      setToast('Credenciales guardadas correctamente')
      setTimeout(() => setSaved(false), 3000)
    } catch (err: any) {
      console.error('Error al guardar credenciales de MercadoPago:', err)
      const trace = 'tr-mpc-' + Math.random().toString(36).substring(2, 8).toUpperCase()
      setToast({
        message: 'ops! tuvimos un error, en caso de persistir,',
        type: 'error',
        traceId: trace
      })
    } finally {
      setSaving(false)
    }
  }

  async function copyWebhookUrl() {
    if (!status?.webhook_url) return
    await navigator.clipboard.writeText(status.webhook_url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div>
      <h2 className="serif" style={{ fontSize: 22, margin: '0 0 4px', letterSpacing: '-0.01em' }}>
        MercadoPago
      </h2>
      <p style={{ color: 'var(--text-3)', fontSize: 13, marginBottom: 20 }}>
        Credenciales para procesar suscripciones con MercadoPago.
      </p>

      {/* Estado actual */}
      {status && (
        <div className="card card-pad" style={{ maxWidth: 520, marginBottom: 16 }}>
          <p style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', fontWeight: 500, marginBottom: 12 }}>
            Estado de credenciales
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <span style={{
                width: 8, height: 8, borderRadius: '50%',
                background: status.has_mp_access_token ? 'var(--success)' : 'var(--text-3)',
                flexShrink: 0,
              }} />
              <span>Access Token {status.has_mp_access_token ? 'configurado' : 'no configurado'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <span style={{
                width: 8, height: 8, borderRadius: '50%',
                background: status.has_mp_webhook_secret ? 'var(--success)' : 'var(--text-3)',
                flexShrink: 0,
              }} />
              <span>Webhook Secret {status.has_mp_webhook_secret ? 'configurado' : 'no configurado'}</span>
            </div>
          </div>
        </div>
      )}

      {/* URL del webhook */}
      {status?.webhook_url && (
        <div className="card card-pad" style={{ maxWidth: 520, marginBottom: 16 }}>
          <p style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', fontWeight: 500, marginBottom: 8 }}>
            URL del Webhook
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 10, lineHeight: 1.5 }}>
            Configurá esta URL en tu panel de MercadoPago → Tu negocio → Webhooks.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <code style={{
              flex: 1, fontSize: 11.5, padding: '8px 10px',
              background: 'var(--bg-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)', overflowX: 'auto',
              whiteSpace: 'nowrap', color: 'var(--text-2)',
            }}>
              {status.webhook_url}
            </code>
            <button className="btn" style={{ padding: '6px 10px', flexShrink: 0 }} onClick={copyWebhookUrl}>
              {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
            </button>
            <a
              href="https://www.mercadopago.com.ar/developers/panel/app"
              target="_blank"
              rel="noopener noreferrer"
              className="btn ghost"
              style={{ padding: '6px 10px', flexShrink: 0 }}
              title="Abrir panel de MercadoPago"
            >
              <IconExternalLink size={14} />
            </a>
          </div>
        </div>
      )}

      {/* Formulario para actualizar credenciales */}
      <div className="card card-pad" style={{ maxWidth: 520 }}>
        <p style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', fontWeight: 500, marginBottom: 14 }}>
          {status?.has_mp_access_token ? 'Actualizar credenciales' : 'Configurar credenciales'}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: 5, fontWeight: 500 }}>
              Access Token
            </label>
            <input
              className="input"
              style={{ width: '100%' }}
              type="password"
              placeholder="APP_USR-..."
              value={form.mp_access_token}
              onChange={e => setForm(prev => ({ ...prev, mp_access_token: e.target.value }))}
              autoComplete="off"
            />
            <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4 }}>
              Encontralo en MercadoPago → Credenciales de producción
            </p>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: 5, fontWeight: 500 }}>
              Webhook Secret
            </label>
            <input
              className="input"
              style={{ width: '100%' }}
              type="password"
              placeholder="Secret del webhook..."
              value={form.mp_webhook_secret}
              onChange={e => setForm(prev => ({ ...prev, mp_webhook_secret: e.target.value }))}
              autoComplete="off"
            />
            <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4 }}>
              Encontralo en MercadoPago → Webhooks → Clave secreta
            </p>
          </div>
        </div>

        {error && (
          <p style={{ fontSize: 12, color: 'var(--danger, #e53e3e)', marginTop: 12 }}>{error}</p>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
          {saved && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--success)' }}>
              <IconCheck size={14} /> Guardado
            </span>
          )}
          <button
            className="btn primary"
            onClick={handleSave}
            disabled={saving || !form.mp_access_token.trim() || !form.mp_webhook_secret.trim()}
          >
            {saving ? 'Guardando…' : 'Guardar credenciales'}
          </button>
        </div>
      </div>
      {toast && (
        <Toast
          message={typeof toast === 'string' ? toast : toast.message}
          type={typeof toast === 'string' ? 'success' : toast.type}
          traceId={typeof toast === 'string' ? undefined : toast.traceId}
          onDone={() => setToast(null)}
        />
      )}
    </div>
  )
}
