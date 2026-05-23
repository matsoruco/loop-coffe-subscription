'use client'

import { useState } from 'react'
import { IconExternalLink, IconCopy, IconCheck } from '@tabler/icons-react'
import type { BusinessConfig } from '@/lib/types'
import { RESERVED_SUBPATHS } from '@/lib/reserved-slugs'
import Toast from '@/components/Toast'

interface Props {
  initial: BusinessConfig | null
  slug: string
  hasMp: boolean
}

function buildUrl(slug: string, subpath: string | null) {
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://looproasters.com'
  return subpath ? `${base}/${slug}/${subpath}` : `${base}/${slug}`
}

export default function PaginaPublicaClient({ initial, slug, hasMp }: Props) {
  const [enabled, setEnabled] = useState(initial?.public_subscription_enabled ?? false)
  const [useSubpath, setUseSubpath] = useState(initial?.public_subscription_path != null)
  const [subpath, setSubpath] = useState(initial?.public_subscription_path ?? '')
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const resolvedPath = useSubpath ? subpath.trim() || null : null
  const publicUrl = buildUrl(slug, resolvedPath)

  function validateSubpath(val: string) {
    if (!val) return 'Ingresá un nombre para la URL.'
    if (!/^[a-z0-9-]+$/.test(val)) return 'Solo letras minúsculas, números y guiones.'
    if (val.length < 2 || val.length > 30) return 'Entre 2 y 30 caracteres.'
    if (RESERVED_SUBPATHS.has(val)) return `"${val}" está reservado. Elegí otro.`
    return null
  }

  const subpathError = useSubpath ? validateSubpath(subpath.trim()) : null

  async function handleSave() {
    if (subpathError) return
    setSaving(true)
    const res = await fetch('/api/config/public-subscription', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        enabled,
        path: resolvedPath,
      }),
    })
    setSaving(false)
    if (res.ok) {
      setToast('Configuración guardada.')
    } else {
      const d = await res.json()
      setToast(d.error ?? 'Error al guardar.')
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(publicUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="module-card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {toast && <Toast message={toast} onDone={() => setToast(null)} />}

      <div>
        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Página pública de suscripción</h2>
        <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--text-3)' }}>
          Compartí un link para que clientes se suscriban directamente.
        </p>
      </div>

      {!hasMp && (
        <div style={{ background: 'var(--warning-bg, #fef9ec)', border: '1px solid rgba(184,134,11,0.3)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--warning, #b8860b)' }}>
          Primero configurá MercadoPago para habilitar esta función.
        </div>
      )}

      {/* Toggle habilitado */}
      <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: hasMp ? 'pointer' : 'not-allowed', opacity: hasMp ? 1 : 0.5 }}>
        <span style={{ fontSize: 14, fontWeight: 500 }}>Habilitar suscripción pública</span>
        <div
          onClick={() => hasMp && setEnabled(v => !v)}
          style={{
            width: 42, height: 24, borderRadius: 12,
            background: enabled && hasMp ? '#2E3DAE' : 'var(--border-strong)',
            position: 'relative', transition: 'background 0.2s', cursor: hasMp ? 'pointer' : 'not-allowed',
          }}
        >
          <div style={{
            position: 'absolute', top: 3, left: enabled && hasMp ? 21 : 3,
            width: 18, height: 18, borderRadius: '50%', background: '#fff',
            transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
          }} />
        </div>
      </label>

      {/* Selector URL */}
      <fieldset style={{ border: 'none', padding: 0, margin: 0, opacity: enabled && hasMp ? 1 : 0.4, pointerEvents: enabled && hasMp ? 'auto' : 'none' }}>
        <legend style={{ fontSize: 13, fontWeight: 500, marginBottom: 10, color: 'var(--text-2)' }}>URL de la página</legend>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 14 }}>
            <input type="radio" name="url-mode" checked={!useSubpath} onChange={() => setUseSubpath(false)} />
            <span>
              Usar URL del negocio: <code style={{ fontSize: 12, background: 'var(--surface-2)', padding: '2px 6px', borderRadius: 4 }}>looproasters.com/{slug}</code>
            </span>
          </label>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', fontSize: 14 }}>
            <input type="radio" name="url-mode" checked={useSubpath} onChange={() => setUseSubpath(true)} style={{ marginTop: 3 }} />
            <div style={{ flex: 1 }}>
              <span>URL personalizada:</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                <code style={{ fontSize: 12, color: 'var(--text-3)' }}>looproasters.com/{slug}/</code>
                <input
                  className={`input${subpathError ? ' invalid' : ''}`}
                  type="text"
                  value={subpath}
                  onChange={e => setSubpath(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  placeholder="sumate"
                  maxLength={30}
                  disabled={!useSubpath}
                  style={{ width: 140 }}
                />
              </div>
              {subpathError && <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--danger)' }}>{subpathError}</p>}
            </div>
          </label>
        </div>
      </fieldset>

      {/* Preview URL */}
      {enabled && hasMp && (
        <div style={{ background: 'var(--surface-2)', borderRadius: 8, padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <span style={{ fontSize: 13, color: 'var(--text-2)', wordBreak: 'break-all' }}>{publicUrl}</span>
          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            <button className="btn btn-icon btn-sm" onClick={handleCopy} title="Copiar URL">
              {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
            </button>
            <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="btn btn-icon btn-sm" title="Abrir en nueva pestaña">
              <IconExternalLink size={14} />
            </a>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          className="btn primary"
          onClick={handleSave}
          disabled={saving || !!subpathError}
        >
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
      </div>
    </div>
  )
}
